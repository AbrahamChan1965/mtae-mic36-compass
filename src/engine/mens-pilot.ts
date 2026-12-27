import { MENS_PILOT_ITEMS, PILOT_DOMAIN_KEYS, PILOT_VERSION, type PilotContext, type PilotItem } from "../data/mens-pilot.ts";
import type { AnswerRecord, CalibrationGap, ItemId, Likert, Locale, QualityReport, SafetyAudit, ValidationIssue } from "../types/mtae.ts";
import { assessAnswerQuality, deepFreeze, DEFAULT_QUALITY_CONFIG, evaluateSafety, isLikert, PAIR_ITEMS, RED_RULE } from "./scorer.ts";

export interface MensPilotManifest {
  readonly version: typeof PILOT_VERSION;
  readonly item_count: number;
  readonly domain_count: number;
  readonly checksum_sha256: string;
  readonly psychometric_status: "pilot_provisional";
}

export interface MensPilotSnapshot {
  readonly schema: "MITAE_MIC36_MENS_PILOT_R1";
  readonly stage: "S1";
  readonly validation_scope: "engineering_state_machine_only" | "descriptive_pilot";
  readonly instrument_manifest: MensPilotManifest;
  readonly exported_at: string;
  readonly subject_pseudonym_id: string;
  readonly server_audit_hash: null;
  readonly cultural_context: PilotContext;
  readonly language: Locale;
  readonly synthetic: boolean;
  readonly answers: readonly AnswerRecord[];
  readonly not_applicable: readonly ItemId[];
  readonly calibration_gaps: readonly CalibrationGap[];
  readonly telemetry_quality: QualityReport;
  readonly validation_issues: readonly ValidationIssue[];
  readonly recorded_response_ms: number | null;
  readonly timed_item_count: number;
  readonly safety_audit: SafetyAudit & { funnel_advancement_allowed: boolean };
}

export function alignedPilotConcern(raw: Likert, direction: PilotItem["direction"]): number | null {
  if (direction === "context") return null;
  return direction === "resource" ? 7 - raw : raw;
}

const itemById = new Map(MENS_PILOT_ITEMS.map((item) => [item.item_id, item]));

export function allowedNotApplicable(values: readonly unknown[], answers: readonly AnswerRecord[]): ItemId[] {
  const answered = new Set(answers.filter(({ raw_score }) => isLikert(raw_score)).map(({ item_id }) => item_id));
  const requested = new Set(values);
  return MENS_PILOT_ITEMS.flatMap((item) =>
    item.notApplicable && requested.has(item.item_id) && !answered.has(item.item_id) ? [item.item_id] : [],
  );
}

interface SnapshotInputs {
  answers: readonly AnswerRecord[];
  notApplicable: readonly ItemId[];
  manifest: MensPilotManifest;
  language: Locale;
  context: PilotContext;
  synthetic: boolean;
  pseudonym: string;
  submittedAt: string;
}

export function buildMensPilotSnapshot(input: SnapshotInputs): MensPilotSnapshot {
  const notApplicable = allowedNotApplicable(input.notApplicable, input.answers);
  const applicable = MENS_PILOT_ITEMS.filter(({ item_id }) => !notApplicable.includes(item_id));
  const evaluated = assessAnswerQuality(applicable, input.answers);
  const align = (id: ItemId) => {
    const raw = evaluated.answers.get(id)?.raw_score;
    return isLikert(raw) ? alignedPilotConcern(raw, itemById.get(id)!.direction) : null;
  };
  const calibration = (Object.entries(PAIR_ITEMS) as Array<[CalibrationGap["pair_id"], readonly [ItemId, ItemId]]>)
    .map(([pair_id, [first, second]]): CalibrationGap => {
      const a = align(first);
      const b = align(second);
      const gap = a === null || b === null ? null : Math.abs(a - b);
      return {
        pair_id, items: [first, second], abs_gap: gap, interpretation: "calibration_gap",
        flagged: gap !== null && gap >= DEFAULT_QUALITY_CONFIG.calibrationGapThreshold,
        on_flag: "s2_scenario_calibration_review", single_item_reliability_warning: true,
      };
    });
  const safety = evaluateSafety(MENS_PILOT_ITEMS, evaluated.answers, calibration, {});
  const timed = evaluated.orderedAnswers.flatMap(({ response_ms }) => response_ms === undefined ? [] : [response_ms]);
  const elapsed = timed.reduce((total, ms) => total + ms, 0);
  return deepFreeze({
    schema: "MITAE_MIC36_MENS_PILOT_R1", stage: "S1",
    validation_scope: input.synthetic ? "engineering_state_machine_only" : "descriptive_pilot",
    instrument_manifest: { ...input.manifest },
    subject_pseudonym_id: input.pseudonym, server_audit_hash: null, exported_at: input.submittedAt, language: input.language,
    cultural_context: input.context, synthetic: input.synthetic, answers: evaluated.orderedAnswers,
    not_applicable: notApplicable, calibration_gaps: calibration, telemetry_quality: evaluated.quality,
    validation_issues: evaluated.issues, recorded_response_ms: timed.length && Number.isFinite(elapsed) ? elapsed : null,
    timed_item_count: timed.length,
    safety_audit: { ...safety, funnel_advancement_allowed: safety.allow_funnel_advancement },
  });
}

export const PILOT_PRESETS = ["balanced", "armor", "redlock"] as const;
export function mensPilotPreset(preset: typeof PILOT_PRESETS[number]): AnswerRecord[] {
  const overrides = new Map<ItemId, Likert>();
  const rawForAlignment = (id: ItemId, value: Likert): Likert =>
    itemById.get(id)?.direction === "resource" ? (7 - value) as Likert : value;
  for (const [first, second] of Object.values(PAIR_ITEMS)) {
    overrides.set(first, rawForAlignment(first, preset === "armor" ? 6 : 3));
    overrides.set(second, rawForAlignment(second, preset === "armor" ? 1 : 3));
  }
  overrides.set(RED_RULE.primary, preset === "redlock" ? 5 : 2);
  RED_RULE.corroboration.forEach(({ item, minRaw }, index) => overrides.set(item, preset === "redlock" && index === 0 ? minRaw : 2));
  return MENS_PILOT_ITEMS.map(({ item_id }, index) => ({ item_id, raw_score: overrides.get(item_id) ?? (index % 2 ? 4 : 3) }));
}

export function readMensPilotDomains(answers: readonly AnswerRecord[], notApplicable: readonly ItemId[]) {
  const ratings = new Map(answers.map(({ item_id, raw_score }) => [item_id, raw_score]));
  const excluded = new Set(allowedNotApplicable(notApplicable, answers));
  return PILOT_DOMAIN_KEYS.map((domain) => {
    const items = MENS_PILOT_ITEMS.filter((item) => item.domain === domain);
    const responses = items.flatMap((item) => {
      const raw = ratings.get(item.item_id);
      return isLikert(raw) ? [{ item, raw }] : [];
    });
    const difficulty = responses.find(({ item, raw }) => item.direction === "difficulty" && raw >= 5);
    const resource = responses.find(({ item, raw }) => item.direction === "resource" && raw >= 5);
    const candidates = [...responses].sort((a, b) => Math.abs(b.raw - 3.5) - Math.abs(a.raw - 3.5));
    const examples = [...new Set([difficulty, resource, ...candidates])].filter((value) => value !== undefined).slice(0, 2);
    function summarize(direction: "difficulty" | "resource") {
      const values = responses.filter(({ item }) => item.direction === direction);
      return {
        mean: values.length ? values.reduce((sum, { raw }) => sum + raw, 0) / values.length : null,
        answered: values.length,
        applicable: items.filter((item) => item.direction === direction && !excluded.has(item.item_id)).length,
      };
    }
    const profile = { difficulty: summarize("difficulty"), resource: summarize("resource") };
    const notApplicableCount = items.filter((item) => excluded.has(item.item_id)).length;
    return { domain, count: items.length, answered: responses.length, notApplicableCount, difficulty, resource, examples, profile };
  });
}
