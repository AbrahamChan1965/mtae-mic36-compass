export const MODULES = ["MOD_A", "MOD_B", "MOD_C", "MOD_D"] as const;
export const CULTURAL_CONTEXTS = ["EA", "WM", "HYBRID"] as const;
export const LOCALES = ["zh-Hant", "en"] as const;
export const DOWNSTREAM_STAGES = ["S2", "S3", "S4"] as const;
export const PAIR_IDS = ["PAIR_DEFENSE_01", "PAIR_DEFENSE_02", "PAIR_DEFENSE_03"] as const;

export type ModuleId = typeof MODULES[number];
export type CulturalContext = typeof CULTURAL_CONTEXTS[number];
export type Locale = typeof LOCALES[number];
export type DownstreamStage = typeof DOWNSTREAM_STAGES[number];
export type PairId = typeof PAIR_IDS[number];
export type ItemId = `S1_${string}`;
export type Likert = 1 | 2 | 3 | 4 | 5 | 6;
export type Bilingual = Record<Locale, string>;
export type SafetyState = "GREEN" | "AMBER" | "RED_LOCKED";

export interface S1Item {
  readonly item_id: ItemId;
  readonly module: ModuleId;
  readonly school_id: `SCH_${string}`;
  readonly prompt: Bilingual;
  readonly polarity: "risk_load" | "protective_factor" | "neutral_orientation";
  readonly reverse_scored: boolean;
  readonly weight: number;
  readonly stem_direction: "positive" | "negative";
  readonly extensions?: Readonly<{ calibration_pair_id?: PairId | null; concept_code?: string }>;
  readonly crisis_trigger_rule?: Readonly<{ mode: "amber_review_only"; min_score_to_flag: Likert }>;
}

export interface AnswerRecord {
  readonly item_id: ItemId;
  readonly raw_score: number;
  readonly response_ms?: number;
}

export interface InstrumentManifest {
  readonly item_bank_version: string;
  readonly checksum_sha256: string;
  readonly psychometric_status: "pilot_provisional";
  readonly invariance_notes: string;
  readonly item_bank_source: "authorized" | "synthetic_demo";
  readonly declared_reverse_scored_count?: number;
  readonly actual_reverse_scored_count?: number;
}

export interface NormPack {
  readonly norm_pack_id: string;
  readonly item_bank_checksum_sha256: string;
  readonly cultural_context: CulturalContext;
  readonly empirical_mean_sd_ref: string;
  readonly modules: Readonly<Record<ModuleId, { readonly mean: number; readonly sd: number }>>;
}

export type NormBinding =
  | { norm_pack_id: "NORM_PROVISIONAL_LINEAR_V2"; t_score_mode: "provisional_linear"; empirical_mean_sd_ref: null; provisional_notice: "Pilot / Provisional — awaiting empirical Norm Pack" }
  | { norm_pack_id: string; t_score_mode: "empirical_norm"; empirical_mean_sd_ref: string };

export interface ModuleScore {
  module: ModuleId;
  answered_count: number;
  weighted_risk_mean_1_to_6: number | null;
  approx_t_score: number | null;
  empirical_t_score: number | null;
}

export interface CalibrationGap {
  pair_id: PairId;
  items: [ItemId, ItemId];
  abs_gap: number | null;
  single_item_reliability_warning: true;
  flagged: boolean;
  interpretation: "calibration_gap";
  on_flag: "s2_scenario_calibration_review";
}

export interface QualityConfig {
  minResponseMsPerItem: number;
  maxMissingRate: number;
  maxStraightliningRatio: number;
  calibrationGapThreshold: number;
}

export type ValidationIssue =
  | { code: "UNKNOWN_ITEM" | "OUT_OF_RANGE_SCORE"; item_id: string }
  | { code: "FAST_RESPONSE"; item_id: ItemId; response_ms: number }
  | { code: "MISSING_ANSWER"; scope: "item"; item_id: ItemId }
  | { code: "MISSING_ANSWER"; scope: "aggregate"; missing_rate: number }
  | { code: "STRAIGHTLINING_DETECTED"; straightlining_ratio: number }
  | { code: "INVALID_TIMING" | "DUPLICATE_ANSWER"; item_id: ItemId }
  | { code: "MALFORMED_ANSWER"; record_index: number };

export interface QualityReport {
  answered_count: number;
  missing_rate: number;
  straightlining_ratio: number;
  median_response_ms: number | null;
  quality_gate_pass: boolean;
  flags: {
    missingness: boolean;
    straightlining: boolean;
    fast_item_ids: ItemId[];
    unknown_item_ids: string[];
    out_of_range_item_ids: string[];
    duplicate_item_ids: ItemId[];
    invalid_timing_item_ids: ItemId[];
    malformed_count: number;
  };
}

export interface AmberFlag {
  item_id: ItemId;
  raw_score: number;
  min_score_to_flag: Likert;
  source: "amber_review_only" | "uncorroborated_primary";
}

export interface SafetyAudit {
  amber_flags: AmberFlag[];
  safety_state: SafetyState;
  allow_funnel_advancement: boolean;
  blocked_stages: DownstreamStage[];
  corroboration_triggered: boolean;
  corroborating_item_ids: ItemId[];
  human_reviewer_clearance: null;
  spiritual_bypassing_guard_active: true;
  unaddressed_crisis: boolean;
  unaddressed_relational_rupture: boolean;
  route: "reflection" | "s2_scenario_calibration_review" | "human_review" | "crisis_and_human_review";
}

export interface S1EvaluationResult {
  answers: AnswerRecord[];
  validation_issues: ValidationIssue[];
  module_scores: ModuleScore[];
  calibration_gaps: CalibrationGap[];
  telemetry_quality: QualityReport;
  safety_audit: SafetyAudit;
  norm_binding: NormBinding;
}

type Immutable<T> = T extends object ? { readonly [K in keyof T]: Immutable<T[K]> } : T;

type SnapshotEnvelope = Omit<S1EvaluationResult, "safety_audit"> & {
  synthetic: boolean;
  validation_scope: "engineering_state_machine_only" | "pilot_provisional";
  server_audit_hash: null;
  exported_at: string;
  subject_pseudonym_id: string;
  wave_index: number;
  retest_recommended_days: [90, 180];
  stage: "S1";
  language: Locale;
  cultural_context: CulturalContext;
  safety_audit: SafetyAudit & { funnel_advancement_allowed: boolean };
};

export type SnapshotV2 = Immutable<SnapshotEnvelope & {
  schema: "MITAE_MIC36_SNAPSHOT_V2";
  instrument_manifest?: InstrumentManifest;
}>;

export type ProReadySnapshotV2 = Immutable<SnapshotEnvelope & {
  schema: "MITAE_MIC36_SNAPSHOT_V2_PRO_READY";
  instrument_manifest: InstrumentManifest;
}>;
