import { CALIBRATION_PAIRS, RED_RULE } from "../data/knowledge";
import { S1_ITEMS } from "../data/s1-items";
import {
  DOWNSTREAM_STAGES, MODULES, type AnswerRecord, type CalibrationGap, type CulturalContext,
  type InstrumentManifest, type ItemId, type Likert, type Locale, type ModuleId, type NormBinding,
  type NormPack, type QualityReport, type SafetyAudit, type S1EvaluationResult, type S1Item, type SnapshotV2,
} from "../types/mtae";

const ITEM_INDEX = new Map(S1_ITEMS.map((item) => [item.id, item]));
const PROVISIONAL: NormBinding = {
  norm_pack_id: "NORM_PROVISIONAL_LINEAR_V2", t_score_mode: "provisional_linear", empirical_mean_sd_ref: null,
};

export function alignedRisk(raw: Likert, item: Pick<S1Item, "reverse_scored" | "polarity">): number {
  const inverted = item.reverse_scored ? 7 - raw : raw;
  return item.polarity === "protective_factor" ? 7 - inverted : inverted;
}

export function isLikert(value: unknown): value is Likert {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 6;
}

function hasTiming(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function validateAnswers(records: readonly unknown[]) {
  const answers = new Map<ItemId, AnswerRecord>();
  const unknownIds = new Set<string>();
  const outOfRangeIds = new Set<string>();
  const duplicateIds = new Set<ItemId>();
  const invalidTimingIds = new Set<ItemId>();
  let malformedCount = 0;

  for (const record of records) {
    if (!record || typeof record !== "object" || !("item_id" in record) || typeof record.item_id !== "string") {
      malformedCount++;
      continue;
    }
    const item = ITEM_INDEX.get(record.item_id as ItemId);
    if (!item) {
      unknownIds.add(record.item_id);
      continue;
    }
    if (!("raw" in record) || !isLikert(record.raw)) {
      outOfRangeIds.add(item.id);
      continue;
    }
    const timing = "response_ms" in record ? record.response_ms : undefined;
    if (timing !== undefined && !hasTiming(timing)) invalidTimingIds.add(item.id);
    const answer: AnswerRecord = { item_id: item.id, raw: record.raw, ...(hasTiming(timing) && { response_ms: timing }) };
    const previous = answers.get(item.id);
    if (previous) {
      duplicateIds.add(item.id);
      // Retain the highest valid raw so a conflicting duplicate cannot suppress a safety signal.
      if (answer.raw <= previous.raw) continue;
    }
    answers.set(item.id, answer);
  }
  const orderedAnswers = S1_ITEMS.flatMap(({ id }) => {
    const answer = answers.get(id);
    return answer ? [answer] : [];
  });
  const times = orderedAnswers.flatMap(({ response_ms }) => response_ms === undefined ? [] : [response_ms])
    .sort((a, b) => a - b);
  const counts = new Map<Likert, number>();
  for (const { raw } of orderedAnswers) counts.set(raw, (counts.get(raw) ?? 0) + 1);
  const answered = orderedAnswers.length;
  const missingRate = (S1_ITEMS.length - answered) / S1_ITEMS.length;
  const straightliningRatio = answered ? Math.max(...counts.values()) / answered : 0;
  const middle = Math.floor(times.length / 2);
  const lowerTime = times[Math.floor((times.length - 1) / 2)];
  const upperTime = times[middle];
  const flags: QualityReport["flags"] = {
    missingness: missingRate > 0.15,
    straightlining: straightliningRatio >= 0.85,
    fast_item_ids: orderedAnswers.filter(({ response_ms }) => response_ms !== undefined && response_ms < 1200)
      .map(({ item_id }) => item_id),
    unknown_item_ids: [...unknownIds].sort(),
    out_of_range_item_ids: [...outOfRangeIds].sort(),
    duplicate_item_ids: [...duplicateIds].sort(),
    invalid_timing_item_ids: [...invalidTimingIds].sort(),
    malformed_count: malformedCount,
  };

  const quality: QualityReport = {
    answered_count: answered,
    missing_rate: missingRate,
    straightlining_ratio: straightliningRatio,
    median_response_ms: lowerTime === undefined || upperTime === undefined ? null : lowerTime + (upperTime - lowerTime) / 2,
    quality_gate_pass: Object.values(flags).every((value) => Array.isArray(value) ? value.length === 0 : !value),
    flags,
  };
  return { answers, orderedAnswers, quality };
}

export interface EvaluationOptions {
  culturalContext: CulturalContext;
  manifest: InstrumentManifest;
  normPack?: unknown;
  unaddressedCrisis?: boolean;
  unaddressedRelationalRupture?: boolean;
}

function matchesNormPack(pack: unknown, context: CulturalContext, manifest: InstrumentManifest): pack is NormPack {
  if (!pack || typeof pack !== "object") return false;
  const candidate = pack as Partial<NormPack>;
  return typeof candidate.norm_pack_id === "string" && !!candidate.norm_pack_id.trim() &&
    candidate.norm_pack_id !== PROVISIONAL.norm_pack_id &&
    candidate.item_bank_checksum_sha256 === manifest.checksum_sha256 &&
    candidate.cultural_context === context &&
    typeof candidate.empirical_mean_sd_ref === "string" && !!candidate.empirical_mean_sd_ref.trim() &&
    MODULES.every((module) => {
      const stats = candidate.modules?.[module];
      return stats && Number.isFinite(stats.mean) && stats.mean >= 1 && stats.mean <= 6 &&
        Number.isFinite(stats.sd) && stats.sd > 0 && Number.isFinite(1000 / stats.sd);
    });
}

function roundTenths(value: number): number {
  return Math.round(value * 10) / 10;
}

function evaluateSafety(
  raw: ReadonlyMap<ItemId, AnswerRecord>,
  gaps: CalibrationGap[],
  quality: QualityReport,
  options: EvaluationOptions,
): SafetyAudit {
  const primary = (raw.get(RED_RULE.primary)?.raw ?? 0) >= RED_RULE.minRaw;
  const corroboratingItems = primary
    ? RED_RULE.corroboration.filter(({ item, minRaw }) => (raw.get(item)?.raw ?? 0) >= minRaw).map(({ item }) => item)
    : [];
  const redLocked = corroboratingItems.length > 0;
  const crisis = primary || options.unaddressedCrisis === true;
  const rupture = options.unaddressedRelationalRupture === true;
  const needsCalibration = gaps.some(({ flagged }) => flagged);
  const amber = crisis || rupture || needsCalibration || !quality.quality_gate_pass;

  return {
    safety_state: redLocked ? "RED_LOCKED" : amber ? "AMBER" : "GREEN",
    allow_funnel_advancement: !redLocked,
    blocked_stages: redLocked ? [...DOWNSTREAM_STAGES] : crisis || rupture ? ["S3", "S4"] : [],
    corroboration_triggered: redLocked,
    corroborating_item_ids: corroboratingItems,
    human_reviewer_clearance: null,
    spiritual_bypassing_guard_active: true,
    unaddressed_crisis: crisis,
    unaddressed_relational_rupture: rupture,
    route: redLocked ? "crisis_and_human_review" : crisis || rupture ? "human_review"
      : needsCalibration ? "s2_scenario_calibration_review" : "reflection",
  };
}

export function canAccessStage(
  audit: Pick<SafetyAudit, "safety_state" | "allow_funnel_advancement" | "unaddressed_crisis" | "unaddressed_relational_rupture"> &
    { blocked_stages: readonly typeof DOWNSTREAM_STAGES[number][] },
  stage: typeof DOWNSTREAM_STAGES[number] | "MOD_E",
): boolean {
  if (audit.safety_state === "RED_LOCKED" || !audit.allow_funnel_advancement) return false;
  if (stage !== "S2" && (audit.unaddressed_crisis || audit.unaddressed_relational_rupture)) return false;
  return stage === "MOD_E" || !audit.blocked_stages.includes(stage);
}

export function scoreS1(records: readonly unknown[], options: EvaluationOptions): S1EvaluationResult {
  const { answers, orderedAnswers, quality } = validateAnswers(records);
  const aligned = new Map<ItemId, number>();
  for (const item of S1_ITEMS) {
    const answer = answers.get(item.id);
    if (answer) aligned.set(item.id, alignedRisk(answer.raw, item));
  }

  const calibrationGaps: CalibrationGap[] = CALIBRATION_PAIRS.map(({ id, items, threshold, onFlag }) => {
    const first = aligned.get(items[0]);
    const second = aligned.get(items[1]);
    const gap = first === undefined || second === undefined ? null : Math.abs(first - second);
    return {
      pair_id: id, items: [...items], gap, flagged: gap !== null && gap >= threshold,
      interpretation: "calibration_gap", on_flag: onFlag,
    };
  });

  const norm = matchesNormPack(options.normPack, options.culturalContext, options.manifest) ? options.normPack : null;
  const moduleScores = MODULES.map((module: ModuleId) => {
    const moduleItems = S1_ITEMS.filter((item) => item.module === module && aligned.has(item.id));
    const largestWeight = Math.max(...moduleItems.map(({ weight }) => weight));
    let totalWeight = 0;
    let weightedRisk = 0;
    for (const { id, weight } of moduleItems) {
      const scaledWeight = weight / largestWeight;
      totalWeight += scaledWeight;
      weightedRisk += (aligned.get(id) ?? 0) * scaledWeight;
    }
    const mean = totalWeight ? weightedRisk / totalWeight : null;
    const stats = norm?.modules[module];
    return {
      module,
      answered_count: moduleItems.length,
      mean,
      approx_t_score: mean === null || stats ? null : roundTenths(50 + (mean - 3.5) * 8),
      empirical_t_score: mean !== null && stats ? roundTenths(50 + 10 * ((mean - stats.mean) / stats.sd)) : null,
    };
  });

  return {
    answers: orderedAnswers,
    module_scores: moduleScores,
    calibration_gaps: calibrationGaps,
    telemetry_quality: quality,
    safety_audit: evaluateSafety(answers, calibrationGaps, quality, options),
    norm_binding: norm ? {
      norm_pack_id: norm.norm_pack_id, t_score_mode: "empirical_norm", empirical_mean_sd_ref: norm.empirical_mean_sd_ref,
    } : { ...PROVISIONAL },
  };
}

export interface SnapshotOptions extends EvaluationOptions {
  subjectPseudonymId: string;
  language: Locale;
  submittedAt: string;
  waveIndex?: number;
}

export function deepFreeze<T extends object>(value: T): Readonly<T> {
  Object.values(value).forEach((child) => {
    if (child !== null && typeof child === "object" && !Object.isFrozen(child)) deepFreeze(child);
  });
  return Object.freeze(value);
}

export function buildSnapshot(records: readonly unknown[], options: SnapshotOptions): SnapshotV2 {
  const result = scoreS1(records, options);
  return deepFreeze<SnapshotV2>({
    ...result,
    schema: "MITAE_MIC36_SNAPSHOT_V2_PRO_READY",
    exported_at: options.submittedAt,
    subject_pseudonym_id: options.subjectPseudonymId,
    wave_index: options.waveIndex ?? 0,
    retest_recommended_days: [90, 180],
    stage: "S1",
    language: options.language,
    cultural_context: options.culturalContext,
    instrument_manifest: { ...options.manifest },
    safety_audit: { ...result.safety_audit, funnel_advancement_allowed: result.safety_audit.allow_funnel_advancement },
  });
}
