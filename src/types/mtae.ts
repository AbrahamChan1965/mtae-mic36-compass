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
  readonly id: ItemId;
  readonly module: ModuleId;
  readonly school: `SCH_${string}`;
  readonly prompt: Bilingual;
  readonly polarity: "risk_factor" | "protective_factor";
  readonly reverse_scored: boolean;
  readonly weight: number;
}

export interface AnswerRecord {
  readonly item_id: ItemId;
  readonly raw: Likert;
  readonly response_ms?: number;
}

export interface InstrumentManifest {
  readonly item_bank_version: string;
  readonly checksum_sha256: string;
  readonly psychometric_status: "pilot_provisional";
  readonly invariance_notes: string;
  readonly item_bank_source: "authorized" | "synthetic_demo";
}

export interface NormPack {
  readonly norm_pack_id: string;
  readonly item_bank_checksum_sha256: string;
  readonly cultural_context: CulturalContext;
  readonly empirical_mean_sd_ref: string;
  readonly modules: Readonly<Record<ModuleId, { readonly mean: number; readonly sd: number }>>;
}

export type NormBinding =
  | { norm_pack_id: "NORM_PROVISIONAL_LINEAR_V2"; t_score_mode: "provisional_linear"; empirical_mean_sd_ref: null }
  | { norm_pack_id: string; t_score_mode: "empirical_norm"; empirical_mean_sd_ref: string };

export interface ModuleScore {
  module: ModuleId;
  answered_count: number;
  mean: number | null;
  approx_t_score: number | null;
  empirical_t_score: number | null;
}

export interface CalibrationGap {
  pair_id: PairId;
  items: [ItemId, ItemId];
  gap: number | null;
  flagged: boolean;
  interpretation: "calibration_gap";
  on_flag: "s2_scenario_calibration_review";
}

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

export interface SafetyAudit {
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
  module_scores: ModuleScore[];
  calibration_gaps: CalibrationGap[];
  telemetry_quality: QualityReport;
  safety_audit: SafetyAudit;
  norm_binding: NormBinding;
}

type Immutable<T> = T extends object ? { readonly [K in keyof T]: Immutable<T[K]> } : T;

export type SnapshotV2 = Immutable<Omit<S1EvaluationResult, "safety_audit"> & {
  schema: "MITAE_MIC36_SNAPSHOT_V2_PRO_READY";
  exported_at: string;
  subject_pseudonym_id: string;
  wave_index: number;
  retest_recommended_days: [90, 180];
  stage: "S1";
  language: Locale;
  cultural_context: CulturalContext;
  instrument_manifest: InstrumentManifest;
  safety_audit: SafetyAudit & { funnel_advancement_allowed: boolean };
}>;
