import {
  DOWNSTREAM_STAGES, LOCALES, MODULES, PAIR_IDS, type AmberFlag, type AnswerRecord, type CalibrationGap,
  type CulturalContext, type InstrumentManifest, type ItemId, type Likert, type Locale, type ModuleId,
  type NormBinding, type NormPack, type ProReadySnapshotV2, type QualityConfig, type QualityReport,
  type SafetyAudit, type S1EvaluationResult, type S1Item, type SnapshotV2, type ValidationIssue,
} from "../types/mtae.ts";

export const RED_RULE = {
  primary: "S1_SCH05_01",
  minRaw: 5,
  corroboration: [
    { item: "S1_SCH08_01", minRaw: 6 },
    { item: "S1_SCH02_01", minRaw: 5 },
    { item: "S1_SCH05_03", minRaw: 5 },
  ],
} as const;

export const PAIR_ITEMS = {
  PAIR_DEFENSE_01: ["S1_SCH04_01", "S1_SCH01_01"],
  PAIR_DEFENSE_02: ["S1_SCH05_02", "S1_SCH02_02"],
  PAIR_DEFENSE_03: ["S1_SCH01_02", "S1_SCH07_05"],
} as const;

export const DEFAULT_QUALITY_CONFIG: Readonly<QualityConfig> = Object.freeze({
  minResponseMsPerItem: 1200,
  maxMissingRate: 0.15,
  maxStraightliningRatio: 0.85,
  calibrationGapThreshold: 2.5,
});

const PROVISIONAL: NormBinding = {
  norm_pack_id: "NORM_PROVISIONAL_LINEAR_V2", t_score_mode: "provisional_linear", empirical_mean_sd_ref: null,
  provisional_notice: "Pilot / Provisional — awaiting empirical Norm Pack",
};

export function alignedRisk(rawScore: number, item: Pick<S1Item, "reverse_scored" | "polarity">): number {
  const inverted = item.reverse_scored ? 7 - rawScore : rawScore;
  return item.polarity === "protective_factor" ? 7 - inverted : inverted;
}

export function isLikert(value: unknown): value is Likert {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 6;
}

function hasTiming(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function indexItems(items: readonly S1Item[]) {
  if (!Array.isArray(items) || items.length !== 36) throw new Error("S1 requires 36 item definitions.");
  const index = new Map<ItemId, S1Item>();
  const counts = new Map<ModuleId, number>();
  const pairs = new Map<typeof PAIR_IDS[number], ItemId[]>();
  for (const item of items as readonly S1Item[]) {
    if (!item || typeof item.item_id !== "string" || !/^S1_[A-Z0-9_]+$/.test(item.item_id) ||
      index.has(item.item_id) || !MODULES.includes(item.module) || typeof item.school_id !== "string" ||
      !/^SCH_(0[1-9]|10)_[A-Z0-9_]+$/.test(item.school_id) ||
      typeof item.reverse_scored !== "boolean" || !["risk_load", "protective_factor", "neutral_orientation"].includes(item.polarity) ||
      !Number.isFinite(item.weight) || item.weight <= 0 ||
      !["positive", "negative"].includes(item.stem_direction) ||
      !LOCALES.every((language) => typeof item.prompt?.[language] === "string" && item.prompt[language].trim())) {
      throw new Error(`Invalid S1 item definition: ${String(item?.item_id)}`);
    }
    const crisis = item.crisis_trigger_rule;
    if (crisis !== undefined && (crisis?.mode !== "amber_review_only" || !isLikert(crisis.min_score_to_flag))) {
      throw new Error(`Invalid amber rule for ${item.item_id}`);
    }
    const pair = item.extensions?.calibration_pair_id;
    if (pair != null) {
      if (!PAIR_IDS.includes(pair)) throw new Error(`Unknown calibration pair for ${item.item_id}`);
      pairs.set(pair, [...(pairs.get(pair) ?? []), item.item_id]);
    }
    index.set(item.item_id, item);
    counts.set(item.module, (counts.get(item.module) ?? 0) + 1);
  }
  if (!MODULES.every((module) => counts.get(module) === 9)) throw new Error("Each S1 module requires 9 items.");
  if (![RED_RULE.primary, ...RED_RULE.corroboration.map(({ item }) => item)].every((item) => index.has(item))) {
    throw new Error("The S1 bank is missing a circuit-breaker item.");
  }
  const calibrationPairs = PAIR_IDS.map((id) => {
    const members = pairs.get(id);
    const [a, b] = PAIR_ITEMS[id];
    if (members?.length !== 2 || !members.includes(a) || !members.includes(b)) {
      throw new Error(`Invalid S1 calibration membership for ${id}`);
    }
    return { id, items: [a, b] as [ItemId, ItemId] };
  });
  return { index, calibrationPairs };
}

export function validateItemBank(items: readonly S1Item[]): void {
  indexItems(items);
}

function validatedConfig(overrides: Partial<QualityConfig>): QualityConfig {
  const config = { ...DEFAULT_QUALITY_CONFIG, ...overrides };
  if (!hasTiming(config.minResponseMsPerItem) || !hasTiming(config.calibrationGapThreshold) ||
    !hasTiming(config.maxMissingRate) || config.maxMissingRate > 1 ||
    !hasTiming(config.maxStraightliningRatio) || config.maxStraightliningRatio > 1) {
    throw new Error("Invalid S1 quality configuration.");
  }
  return config;
}

function validateAnswers(index: ReadonlyMap<ItemId, Pick<S1Item, "item_id">>, records: readonly unknown[], config: QualityConfig) {
  if (!Array.isArray(records)) throw new Error("S1 answers must be an array.");
  const answers = new Map<ItemId, AnswerRecord>();
  const unknownIds = new Set<string>();
  const outOfRangeIds = new Set<string>();
  const duplicateIds = new Set<ItemId>();
  const invalidTimingIds = new Set<ItemId>();
  const issues: ValidationIssue[] = [];
  let malformedCount = 0;

  for (const [recordIndex, record] of records.entries()) {
    if (!record || typeof record !== "object" || !("item_id" in record) || typeof record.item_id !== "string") {
      malformedCount++;
      issues.push({ code: "MALFORMED_ANSWER", record_index: recordIndex });
      continue;
    }
    const item = index.get(record.item_id as ItemId);
    if (!item) {
      unknownIds.add(record.item_id);
      issues.push({ code: "UNKNOWN_ITEM", item_id: record.item_id });
      continue;
    }
    const id = item.item_id;
    if (!("raw_score" in record) || !isLikert(record.raw_score)) {
      outOfRangeIds.add(id);
      issues.push({ code: "OUT_OF_RANGE_SCORE", item_id: id });
      continue;
    }
    const timing = "response_ms" in record ? record.response_ms : undefined;
    if (timing !== undefined && !hasTiming(timing)) {
      invalidTimingIds.add(id);
      issues.push({ code: "INVALID_TIMING", item_id: id });
    }
    const answer: AnswerRecord = { item_id: id, raw_score: record.raw_score, ...(hasTiming(timing) && { response_ms: timing }) };
    const previous = answers.get(id);
    if (previous) {
      duplicateIds.add(id);
      issues.push({ code: "DUPLICATE_ANSWER", item_id: id });
      // Retain the highest valid raw so a conflicting duplicate cannot suppress a safety signal.
      if (answer.raw_score <= previous.raw_score) continue;
    }
    answers.set(id, answer);
  }

  const orderedAnswers: AnswerRecord[] = [];
  const counts = new Map<number, number>();
  const times: number[] = [];
  const fastIds: ItemId[] = [];
  for (const itemId of index.keys()) {
    const answer = answers.get(itemId);
    if (!answer) {
      issues.push({ code: "MISSING_ANSWER", scope: "item", item_id: itemId });
      continue;
    }
    orderedAnswers.push(answer);
    counts.set(answer.raw_score, (counts.get(answer.raw_score) ?? 0) + 1);
    if (answer.response_ms !== undefined) {
      times.push(answer.response_ms);
      if (answer.response_ms < config.minResponseMsPerItem) {
        fastIds.push(itemId);
        issues.push({ code: "FAST_RESPONSE", item_id: itemId, response_ms: answer.response_ms });
      }
    }
  }

  const answered = orderedAnswers.length;
  const missingRate = (index.size - answered) / index.size;
  const straightliningRatio = answered ? Math.max(...counts.values()) / answered : 0;
  const missingness = missingRate > config.maxMissingRate;
  const straightlining = answered >= 6 && straightliningRatio >= config.maxStraightliningRatio;
  if (missingness) issues.push({ code: "MISSING_ANSWER", scope: "aggregate", missing_rate: missingRate });
  if (straightlining) issues.push({ code: "STRAIGHTLINING_DETECTED", straightlining_ratio: straightliningRatio });

  times.sort((a, b) => a - b);
  const lowerTime = times[Math.floor((times.length - 1) / 2)];
  const upperTime = times[Math.floor(times.length / 2)];
  const flags: QualityReport["flags"] = {
    missingness, straightlining, fast_item_ids: fastIds,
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
  return { answers, orderedAnswers, quality, issues };
}

export function assessAnswerQuality(items: readonly Pick<S1Item, "item_id">[], records: readonly unknown[]) {
  return validateAnswers(new Map(items.map((item) => [item.item_id, item])), records, DEFAULT_QUALITY_CONFIG);
}

export interface EvaluationOptions {
  culturalContext?: CulturalContext;
  manifest?: InstrumentManifest;
  normPack?: unknown;
  unaddressedCrisis?: boolean;
  unaddressedRelationalRupture?: boolean;
}

function matchesNormPack(pack: unknown, options: EvaluationOptions): pack is NormPack {
  if (!pack || typeof pack !== "object") return false;
  const candidate = pack as Partial<NormPack>;
  return typeof candidate.norm_pack_id === "string" && !!candidate.norm_pack_id.trim() &&
    candidate.norm_pack_id !== PROVISIONAL.norm_pack_id &&
    (!options.manifest || candidate.item_bank_checksum_sha256 === options.manifest.checksum_sha256) &&
    (!options.culturalContext || candidate.cultural_context === options.culturalContext) &&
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

export function evaluateSafety(
  items: readonly Pick<S1Item, "item_id" | "crisis_trigger_rule">[], raw: ReadonlyMap<ItemId, AnswerRecord>,
  gaps: readonly CalibrationGap[], options: EvaluationOptions,
): SafetyAudit {
  const primaryRaw = raw.get(RED_RULE.primary)?.raw_score ?? 0;
  const primary = primaryRaw >= RED_RULE.minRaw;
  const corroboratingItems = primary
    ? RED_RULE.corroboration.filter(({ item, minRaw }) => (raw.get(item)?.raw_score ?? 0) >= minRaw).map(({ item }) => item)
    : [];
  const redLocked = corroboratingItems.length > 0;
  const amberFlags: AmberFlag[] = [];
  for (const item of items) {
    const rule = item.crisis_trigger_rule;
    const score = raw.get(item.item_id)?.raw_score;
    if (rule?.mode === "amber_review_only" && score !== undefined && score >= rule.min_score_to_flag) {
      amberFlags.push({ item_id: item.item_id, raw_score: score, min_score_to_flag: rule.min_score_to_flag, source: rule.mode });
    }
  }
  if (primary && !redLocked) {
    amberFlags.push({ item_id: RED_RULE.primary, raw_score: primaryRaw, min_score_to_flag: RED_RULE.minRaw, source: "uncorroborated_primary" });
  }
  const crisis = primary || options.unaddressedCrisis === true;
  const rupture = options.unaddressedRelationalRupture === true;
  const needsCalibration = gaps.some(({ flagged }) => flagged);

  return {
    amber_flags: amberFlags,
    safety_state: redLocked ? "RED_LOCKED" : amberFlags.length ? "AMBER" : "GREEN",
    allow_funnel_advancement: !redLocked,
    blocked_stages: redLocked ? [...DOWNSTREAM_STAGES] : crisis || rupture ? ["S3", "S4"] : [],
    corroboration_triggered: redLocked,
    corroborating_item_ids: corroboratingItems,
    human_reviewer_clearance: null,
    spiritual_bypassing_guard_active: true,
    unaddressed_crisis: crisis,
    unaddressed_relational_rupture: rupture,
    route: redLocked ? "crisis_and_human_review" : crisis || rupture || amberFlags.length ? "human_review"
      : needsCalibration ? "s2_scenario_calibration_review" : "reflection",
  };
}

export interface DownstreamSafetyInputs {
  unaddressed_crisis?: boolean;
  unaddressed_relational_rupture?: boolean;
}

type UpstreamSafety = Pick<SafetyAudit, "safety_state" | "unaddressed_crisis" | "unaddressed_relational_rupture">;

/** Minimal S3/S4/MOD_E integration contract until those modules have a trusted review workflow. */
export function evaluateBypassingGuard(s1State: UpstreamSafety, s3Inputs: DownstreamSafetyInputs = {}) {
  return {
    rule: "blocked_if_unaddressed_red_or_rupture" as const,
    blocked: s1State.safety_state === "RED_LOCKED" ||
      s1State.unaddressed_crisis || s1State.unaddressed_relational_rupture ||
      s3Inputs.unaddressed_crisis === true || s3Inputs.unaddressed_relational_rupture === true,
  };
}

export function canAccessStage(
  audit: Pick<SafetyAudit, "safety_state" | "allow_funnel_advancement" | "unaddressed_crisis" | "unaddressed_relational_rupture"> &
    { blocked_stages: readonly typeof DOWNSTREAM_STAGES[number][] },
  stage: typeof DOWNSTREAM_STAGES[number] | "MOD_E",
): boolean {
  if (audit.safety_state === "RED_LOCKED" || !audit.allow_funnel_advancement) return false;
  if (stage !== "S2" && evaluateBypassingGuard(audit).blocked) return false;
  return stage === "MOD_E" || !audit.blocked_stages.includes(stage);
}

export function scoreS1(
  items: readonly S1Item[], records: readonly unknown[], qualityConfig: Partial<QualityConfig> = {}, options: EvaluationOptions = {},
): S1EvaluationResult {
  const { index, calibrationPairs } = indexItems(items);
  const config = validatedConfig(qualityConfig);
  const { answers, orderedAnswers, quality, issues } = validateAnswers(index, records, config);
  const aligned = new Map<ItemId, number>();
  for (const answer of orderedAnswers) {
    aligned.set(answer.item_id, alignedRisk(answer.raw_score, index.get(answer.item_id)!));
  }
  const calibrationGaps: CalibrationGap[] = calibrationPairs.map(({ id, items: pair }) => {
    const first = aligned.get(pair[0]);
    const second = aligned.get(pair[1]);
    const gap = first === undefined || second === undefined ? null : Math.abs(first - second);
    return {
      pair_id: id, items: pair, abs_gap: gap, flagged: gap !== null && gap >= config.calibrationGapThreshold,
      single_item_reliability_warning: true, interpretation: "calibration_gap", on_flag: "s2_scenario_calibration_review",
    };
  });

  const norm = matchesNormPack(options.normPack, options) ? options.normPack : null;
  const moduleScores = MODULES.map((module) => {
    const moduleItems = items.filter((item) => item.module === module && aligned.has(item.item_id));
    const largestWeight = Math.max(...moduleItems.map(({ weight }) => weight));
    let totalWeight = 0;
    let weightedRisk = 0;
    for (const { item_id, weight } of moduleItems) {
      const scaledWeight = weight / largestWeight;
      totalWeight += scaledWeight;
      weightedRisk += (aligned.get(item_id) ?? 0) * scaledWeight;
    }
    // The min/max only prevent floating-point drift outside the mathematical bounds.
    const mean = totalWeight ? Math.min(6, Math.max(1, weightedRisk / totalWeight)) : null;
    const stats = norm?.modules[module];
    return {
      module, answered_count: moduleItems.length, weighted_risk_mean_1_to_6: mean,
      approx_t_score: mean === null || stats ? null : roundTenths(50 + (mean - 3.5) * 8),
      empirical_t_score: mean !== null && stats ? roundTenths(50 + 10 * ((mean - stats.mean) / stats.sd)) : null,
    };
  });

  return {
    answers: orderedAnswers,
    validation_issues: issues,
    module_scores: moduleScores,
    calibration_gaps: calibrationGaps,
    telemetry_quality: quality,
    safety_audit: evaluateSafety(items, answers, calibrationGaps, options),
    norm_binding: norm ? {
      norm_pack_id: norm.norm_pack_id, t_score_mode: "empirical_norm", empirical_mean_sd_ref: norm.empirical_mean_sd_ref,
    } : { ...PROVISIONAL },
  };
}

export interface SnapshotOptions extends EvaluationOptions {
  subjectPseudonymId: string;
  culturalContext: CulturalContext;
  language: Locale;
  submittedAt: string;
  waveIndex?: number;
  synthetic?: boolean;
}

export function deepFreeze<T extends object>(value: T): Readonly<T> {
  Object.values(value).forEach((child) => {
    if (child !== null && typeof child === "object" && !Object.isFrozen(child)) deepFreeze(child);
  });
  return Object.freeze(value);
}

export function buildSnapshot(
  items: readonly S1Item[], records: readonly unknown[], options: SnapshotOptions, qualityConfig: Partial<QualityConfig> = {},
): SnapshotV2 {
  const result = scoreS1(items, records, qualityConfig, options);
  return deepFreeze<SnapshotV2>({
    ...result,
    schema: "MITAE_MIC36_SNAPSHOT_V2",
    exported_at: options.submittedAt,
    subject_pseudonym_id: options.subjectPseudonymId,
    wave_index: options.waveIndex ?? 0,
    retest_recommended_days: [90, 180],
    stage: "S1",
    language: options.language,
    cultural_context: options.culturalContext,
    synthetic: options.synthetic ?? false,
    validation_scope: options.synthetic ? "engineering_state_machine_only" : "pilot_provisional",
    server_audit_hash: null,
    ...(options.manifest && { instrument_manifest: { ...options.manifest } }),
    safety_audit: { ...result.safety_audit, funnel_advancement_allowed: result.safety_audit.allow_funnel_advancement },
  });
}

export function buildProReadySnapshot(
  items: readonly S1Item[], records: readonly unknown[], options: SnapshotOptions & { manifest: InstrumentManifest },
  qualityConfig: Partial<QualityConfig> = {},
): ProReadySnapshotV2 {
  const snapshot = buildSnapshot(items, records, options, qualityConfig);
  return deepFreeze({ ...snapshot, schema: "MITAE_MIC36_SNAPSHOT_V2_PRO_READY", instrument_manifest: { ...options.manifest } });
}
