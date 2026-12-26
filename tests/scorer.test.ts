import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import { beforeAll, describe, expect, it } from "vitest";
import schema from "../schemas/mtae-v2-master-index.schema.json";
import { CALIBRATION_PAIRS, knowledgeGraph, RED_RULE } from "../src/data/knowledge";
import { presetAnswers } from "../src/data/presets";
import { buildInstrumentManifest, REVERSE_COUNTS, S1_ITEMS } from "../src/data/s1-items";
import { DEFAULT_QUALITY_CONFIG, RED_RULE as CORE_RED_RULE, alignedRisk, buildProReadySnapshot, buildSnapshot, canAccessStage, evaluateBypassingGuard, scoreS1, validateItemBank, type SnapshotOptions } from "../src/engine/scorer";
import { validateSnapshot } from "../src/engine/storage";
import source from "../src/data/s1-authoritative.json";
import { MODULES, type AnswerRecord, type InstrumentManifest, type ItemId, type Likert, type NormPack, type S1Item } from "../src/types/mtae";

let manifest: InstrumentManifest;
beforeAll(async () => { manifest = await buildInstrumentManifest(); });

function options(overrides: Partial<Omit<SnapshotOptions, "manifest">> = {}): SnapshotOptions & { manifest: InstrumentManifest } {
  return { manifest, culturalContext: "HYBRID", language: "en", subjectPseudonymId: "anon-test",
    submittedAt: "2026-12-26T21:15:00Z", ...overrides };
}

function setRaw(answers: AnswerRecord[], item_id: ItemId, raw_score: Likert) {
  const index = answers.findIndex((answer) => answer.item_id === item_id);
  if (index === -1) throw new Error(`Missing fixture item: ${item_id}`);
  answers[index] = { item_id, raw_score };
}

function normPack(): NormPack {
  return {
    norm_pack_id: "NORM_TEST",
    item_bank_checksum_sha256: manifest.checksum_sha256,
    cultural_context: "HYBRID",
    empirical_mean_sd_ref: "test-only-norms",
    modules: {
      MOD_A: { mean: 3, sd: 1.5 }, MOD_B: { mean: 4, sd: 2 },
      MOD_C: { mean: 3.5, sd: 1 }, MOD_D: { mean: 2.5, sd: 0.5 },
    },
  };
}

function evaluate(records: readonly unknown[], settings: SnapshotOptions = options()) {
  return scoreS1(S1_ITEMS, records, {}, settings);
}

describe("item bank and knowledge graph", () => {
  it("preserves all 36 source rows, their exact scoring keys, and authored wording metadata", () => {
    expect(() => validateItemBank(S1_ITEMS)).not.toThrow();
    expect(S1_ITEMS).toHaveLength(36);
    expect(REVERSE_COUNTS.declared).toBe(source.reverse_scored_count);
    expect(REVERSE_COUNTS.actual).toBe(source.items.filter(({ reverse_scored }) => reverse_scored).length);
    expect(S1_ITEMS.map(({ item_id, module, school_id, polarity, reverse_scored, weight, extensions, prompt }) => ({
      item_id, module, school_id, polarity, reverse_scored, weight, calibration_pair_id: extensions?.calibration_pair_id,
      prompt: { zh: prompt["zh-Hant"], en: prompt.en },
    }))).toEqual(source.items);
    expect(S1_ITEMS.find(({ item_id }) => item_id === "S1_SCH02_01")?.stem_direction).toBe("negative");
    expect(S1_ITEMS.find(({ item_id }) => item_id === "S1_SCH02_02")?.stem_direction).toBe("positive");
    for (const module of MODULES) {
      expect(S1_ITEMS.filter((item) => item.module === module)).toHaveLength(9);
    }
    expect(knowledgeGraph["@graph"].filter((entry) => entry["@id"].startsWith("mtae:SCH_"))).toHaveLength(10);
    expect(CORE_RED_RULE).toEqual(RED_RULE);
    for (const pair of CALIBRATION_PAIRS) {
      const members = S1_ITEMS.filter(({ extensions }) => extensions?.calibration_pair_id === pair.id);
      expect(members.map(({ item_id }) => item_id)).toEqual(expect.arrayContaining(pair.items));
      expect(pair.threshold).toBe(DEFAULT_QUALITY_CONFIG.calibrationGapThreshold);
    }
    expect(manifest.checksum_sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("rejects duplicate IDs and missing governed IDs", () => {
    expect(() => validateItemBank([...S1_ITEMS.slice(1), S1_ITEMS[1]!])).toThrow();
    const withoutPrimary = S1_ITEMS.map((item) => item.item_id === RED_RULE.primary ? { ...item, item_id: "S1_REPLACED" as const } : item);
    expect(() => validateItemBank(withoutPrimary)).toThrow();
  });
});

describe("alignment and norms", () => {
  it.each([
    [false, "risk_load", 2], [true, "risk_load", 5],
    [false, "protective_factor", 5], [true, "protective_factor", 2],
    [false, "neutral_orientation", 2], [true, "neutral_orientation", 5],
  ] as const)("aligns raw 2 with reverse=%s and polarity=%s", (reverse_scored, polarity, result) => {
    expect(alignedRisk(2, { polarity, reverse_scored })).toBe(result);
  });

  it("uses weighted risk means and the provisional linear formula by default", () => {
    const items = S1_ITEMS.filter(({ module }) => module === "MOD_A").slice(0, 2);
    const result = evaluate(items.map(({ item_id }, index) => ({ item_id, raw_score: index === 0 ? 2 : 6 })), options());
    const score = result.module_scores[0]!;
    const total = items.reduce((weight, item) => weight + item.weight, 0);
    const expected = items.reduce((risk, item, index) => risk + alignedRisk(index === 0 ? 2 : 6, item) * item.weight, 0) / total;
    expect(score.weighted_risk_mean_1_to_6).toBeCloseTo(expected);
    expect(score.approx_t_score).toBe(Math.round((50 + (expected - 3.5) * 8) * 10) / 10);
    expect(result.norm_binding).toEqual({ norm_pack_id: "NORM_PROVISIONAL_LINEAR_V2", t_score_mode: "provisional_linear", empirical_mean_sd_ref: null, provisional_notice: "Pilot / Provisional — awaiting empirical Norm Pack" });
    expect(result.module_scores[1]).toMatchObject({ weighted_risk_mean_1_to_6: null, approx_t_score: null, empirical_t_score: null });
  });

  it("replaces provisional scores with empirical scores for a matching context and checksum", () => {
    const pack = normPack();
    const result = evaluate(presetAnswers("balanced"), options({ normPack: pack }));
    expect(result.norm_binding).toEqual({ t_score_mode: "empirical_norm", norm_pack_id: "NORM_TEST", empirical_mean_sd_ref: "test-only-norms" });
    for (const score of result.module_scores) {
      const stats = pack.modules[score.module];
      expect(score.empirical_t_score).toBe(Math.round((50 + 10 * (score.weighted_risk_mean_1_to_6! - stats.mean) / stats.sd) * 10) / 10);
      expect(score.approx_t_score).toBeNull();
    }
  });

  it("uses provisional scores for mismatched or invalid Norm Packs", () => {
    const valid = normPack();
    const invalid = [
      { ...valid, cultural_context: "EA" },
      { ...valid, item_bank_checksum_sha256: "a".repeat(64) },
      { ...valid, modules: { MOD_A: { mean: 3, sd: 1 } } },
      { ...valid, modules: { ...valid.modules, MOD_B: { mean: 4, sd: 0 } } },
      { ...valid, empirical_mean_sd_ref: "" },
    ];
    for (const pack of invalid) {
      expect(evaluate(presetAnswers("balanced"), options({ normPack: pack })).norm_binding.t_score_mode)
        .toBe("provisional_linear");
    }
  });
});

describe("calibration and safety", () => {
  it.each(CALIBRATION_PAIRS)("calculates a non-accusatory gap for $id", ({ id, items }) => {
    const balanced = evaluate(presetAnswers("balanced"), options());
    const armor = evaluate(presetAnswers("armor"), options());
    expect(balanced.calibration_gaps.find((gap) => gap.pair_id === id)).toMatchObject({ abs_gap: 0, flagged: false });
    expect(armor.calibration_gaps.find((gap) => gap.pair_id === id)).toMatchObject({
      items, abs_gap: 5, single_item_reliability_warning: true, flagged: true, interpretation: "calibration_gap", on_flag: "s2_scenario_calibration_review",
    });
    expect(armor.safety_audit).toMatchObject({ safety_state: "GREEN", blocked_stages: [], route: "s2_scenario_calibration_review" });
    const one = evaluate(presetAnswers("armor").filter((answer) => answer.item_id !== items[0]), options());
    expect(one.calibration_gaps.find((gap) => gap.pair_id === id)).toMatchObject({ abs_gap: null, flagged: false });
  });

  it("uses aligned differences and flags gaps of 3 but not 2", () => {
    const pair = CALIBRATION_PAIRS[0]!;
    const [first, second] = pair.items.map((id) => S1_ITEMS.find((item) => item.item_id === id)!);
    function rawFor(item: S1Item, aligned: number): Likert {
      return (alignedRisk(1, item) === 1 ? aligned : 7 - aligned) as Likert;
    }
    for (const difference of [2, 3]) {
      const result = evaluate([{ item_id: first!.item_id, raw_score: rawFor(first!, 1) },
        { item_id: second!.item_id, raw_score: rawFor(second!, 1 + difference) }], options());
      expect(result.calibration_gaps[0]).toMatchObject({ abs_gap: difference, flagged: difference === 3 });
    }
  });

  it.each(RED_RULE.corroboration)("locks all downstream stages with corroboration $item", ({ item, minRaw }) => {
    const answers = presetAnswers("balanced");
    setRaw(answers, RED_RULE.primary, 5);
    setRaw(answers, item, minRaw as Likert);
    const snapshot = buildProReadySnapshot(S1_ITEMS, answers, options({ normPack: normPack() }));
    expect(snapshot.safety_audit).toMatchObject({
      safety_state: "RED_LOCKED", allow_funnel_advancement: false, funnel_advancement_allowed: false,
      blocked_stages: ["S2", "S3", "S4"], corroboration_triggered: true, corroborating_item_ids: [item],
      human_reviewer_clearance: null, spiritual_bypassing_guard_active: true, route: "crisis_and_human_review",
    });
    for (const stage of ["S2", "S3", "S4", "MOD_E"] as const) expect(canAccessStage(snapshot.safety_audit, stage)).toBe(false);
  });

  it("does not fire RED_LOCKED when either side of the raw conjunction is below threshold", () => {
    const answers = presetAnswers("balanced");
    setRaw(answers, RED_RULE.primary, 5);
    setRaw(answers, "S1_SCH08_01", 5);
    setRaw(answers, "S1_SCH02_01", 4);
    setRaw(answers, "S1_SCH05_03", 4);
    const withoutCorroboration = evaluate(answers, options()).safety_audit;
    expect(withoutCorroboration).toMatchObject({ safety_state: "AMBER", corroboration_triggered: false,
      blocked_stages: ["S3", "S4"], route: "human_review", allow_funnel_advancement: true,
      amber_flags: [{ item_id: RED_RULE.primary, raw_score: 5, source: "uncorroborated_primary" }] });
    setRaw(answers, RED_RULE.primary, 4);
    setRaw(answers, "S1_SCH08_01", 6);
    expect(evaluate(answers, options()).safety_audit.safety_state).toBe("GREEN");
  });

  it.each(["unaddressedCrisis", "unaddressedRelationalRupture"] as const)("enforces the bypass guard for %s", (concern) => {
    const audit = evaluate(presetAnswers("balanced"), options({ [concern]: true })).safety_audit;
    expect(canAccessStage(audit, "S2")).toBe(true);
    for (const stage of ["S3", "S4", "MOD_E"] as const) expect(canAccessStage(audit, stage)).toBe(false);
  });

  it("uses an item-level AMBER rule on raw scores without turning a quality or gap flag into a lock", () => {
    const itemBank = S1_ITEMS.map((item) => item.item_id === "S1_SCH02_02" ? {
      ...item, crisis_trigger_rule: { mode: "amber_review_only", min_score_to_flag: 5 } as const,
    } : item);
    const answers = [{ item_id: "S1_SCH02_02", raw_score: 5, response_ms: 100 }];
    expect(scoreS1(itemBank, answers).safety_audit).toMatchObject({
      safety_state: "AMBER", amber_flags: [{ item_id: "S1_SCH02_02", raw_score: 5, source: "amber_review_only" }],
      blocked_stages: [], allow_funnel_advancement: true, route: "human_review",
    });
    expect(scoreS1(S1_ITEMS, answers).safety_audit.safety_state).toBe("GREEN");
  });

  it("keeps unresolved S1 safety findings active through the downstream stub", () => {
    const audit = evaluate(presetAnswers("redlock")).safety_audit;
    expect(evaluateBypassingGuard(audit, { unaddressed_crisis: false, unaddressed_relational_rupture: false }))
      .toEqual({ rule: "blocked_if_unaddressed_red_or_rupture", blocked: true });
    const green = evaluate(presetAnswers("balanced")).safety_audit;
    expect(evaluateBypassingGuard(green).blocked).toBe(false);
    expect(evaluateBypassingGuard(green, { unaddressed_relational_rupture: true }).blocked).toBe(true);
  });

  it("preserves RED_LOCKED when quality checks also fail", () => {
    const [corroboration] = RED_RULE.corroboration;
    const audit = evaluate([
      { item_id: RED_RULE.primary, raw_score: 1 },
      { item_id: RED_RULE.primary, raw_score: 5 },
      { item_id: corroboration!.item, raw_score: corroboration!.minRaw },
    ], options());
    expect(audit.telemetry_quality.quality_gate_pass).toBe(false);
    expect(audit.safety_audit.safety_state).toBe("RED_LOCKED");
  });
});

describe("quality and frozen exports", () => {
  it("uses the exact missingness and straightlining thresholds", () => {
    const items = presetAnswers("balanced");
    expect(evaluate(items.slice(0, 30), options()).telemetry_quality.flags.missingness).toBe(true);
    expect(evaluate(items.slice(0, 31), options()).telemetry_quality.flags.missingness).toBe(false);
    for (const [same, flagged] of [[17, true], [16, false]] as const) {
      const answers = items.slice(0, 20).map((answer, index) => ({ ...answer, raw_score: index < same ? 1 : 2 }));
      expect(evaluate(answers, options()).telemetry_quality.flags.straightlining).toBe(flagged);
    }
  });

  it("emits per-item and aggregate issues with configurable thresholds and six-answer straightlining minimum", () => {
    const records = presetAnswers("balanced").slice(0, 5).map((record) => ({ ...record, raw_score: 2, response_ms: 1000 }));
    const config = { minResponseMsPerItem: 1000, maxMissingRate: 1, maxStraightliningRatio: 1, calibrationGapThreshold: 6 };
    const five = scoreS1(S1_ITEMS, records, config);
    expect(five.validation_issues).toHaveLength(31);
    expect(five.validation_issues.every((issue) => issue.code === "MISSING_ANSWER" && issue.scope === "item")).toBe(true);
    expect(scoreS1(S1_ITEMS, [...records, { ...presetAnswers("balanced")[5]!, raw_score: 2 }], config)
      .validation_issues).toContainEqual({ code: "STRAIGHTLINING_DETECTED", straightlining_ratio: 1 });
    expect(scoreS1(S1_ITEMS, presetAnswers("armor"), config).calibration_gaps.every(({ flagged }) => !flagged)).toBe(true);
    expect(scoreS1(S1_ITEMS, records).validation_issues).toContainEqual({
      code: "MISSING_ANSWER", scope: "aggregate", missing_rate: 31 / 36,
    });
  });

  it("detects fast answers, computes median from measured answers only, and flags invalid input", () => {
    const [first, second, third, fourth] = presetAnswers("balanced");
    const snapshot = buildProReadySnapshot(S1_ITEMS, [
      { ...first, response_ms: 1199 }, { ...second, response_ms: 1200 }, { ...third, response_ms: -1 },
      { ...fourth, raw_score: 7 }, { item_id: "S1_UNKNOWN", raw_score: 1 }, null,
    ], options());
    expect(snapshot.telemetry_quality).toMatchObject({
      answered_count: 3, median_response_ms: 1199.5, quality_gate_pass: false,
      flags: { fast_item_ids: [first!.item_id], out_of_range_item_ids: [fourth!.item_id],
        invalid_timing_item_ids: [third!.item_id], unknown_item_ids: ["S1_UNKNOWN"], malformed_count: 1 },
    });
    expect(snapshot.validation_issues).toEqual(expect.arrayContaining([
      { code: "UNKNOWN_ITEM", item_id: "S1_UNKNOWN" }, { code: "OUT_OF_RANGE_SCORE", item_id: fourth!.item_id },
      { code: "FAST_RESPONSE", item_id: first!.item_id, response_ms: 1199 },
    ]));
    expect(snapshot.answers[0]).toMatchObject({ response_ms: 1199 });
    expect(snapshot.answers[2]).not.toHaveProperty("response_ms");
  });

  it("keeps unavailable preset timings null and evaluates the balanced preset GREEN", () => {
    const snapshot = buildProReadySnapshot(S1_ITEMS, presetAnswers("balanced"), options());
    expect(snapshot.telemetry_quality).toMatchObject({ missing_rate: 0, median_response_ms: null, quality_gate_pass: true });
    expect(snapshot.safety_audit).toMatchObject({ safety_state: "GREEN", blocked_stages: [],
      corroboration_triggered: false, funnel_advancement_allowed: true });
  });

  it("freezes and detaches all snapshot data from draft answers and options", () => {
    const answers = presetAnswers("redlock");
    const settings = { ...options(), manifest: { ...manifest } };
    const snapshot = buildProReadySnapshot(S1_ITEMS, answers, settings);
    const original = JSON.stringify(snapshot);
    setRaw(answers, RED_RULE.primary, 1);
    expect(() => Object.assign(snapshot.safety_audit, { safety_state: "GREEN" })).toThrow();
    expect(() => Object.assign(snapshot.answers[0]!, { raw_score: 6 })).toThrow();
    expect(Object.isFrozen(snapshot.instrument_manifest)).toBe(true);
    expect(JSON.stringify(snapshot)).toBe(original);
  });

  it("validates the exported envelope and Master Index and rejects overwritten RED_LOCKED fields", () => {
    const ajv = new Ajv2020({ strictTypes: false });
    addFormats(ajv, ["date-time"]);
    const validate = ajv.compile(schema);
    const snapshot = buildProReadySnapshot(S1_ITEMS, presetAnswers("redlock"), options({ synthetic: true }));
    const core = buildSnapshot(S1_ITEMS, presetAnswers("balanced"), options());
    expect(core.schema).toBe("MITAE_MIC36_SNAPSHOT_V2");
    expect(validate(core)).toBe(true);
    expect(snapshot).toMatchObject({ synthetic: true, validation_scope: "engineering_state_machine_only", server_audit_hash: null });
    expect(snapshot.schema).toBe("MITAE_MIC36_SNAPSHOT_V2_PRO_READY");
    expect(validate(snapshot), JSON.stringify(validate.errors)).toBe(true);
    expect(validateSnapshot(JSON.parse(JSON.stringify(snapshot)))).toBe(true);
    expect(validate({ schema: "MITAE_V2_MASTER_INDEX", subject_pseudonym_id: snapshot.subject_pseudonym_id,
      snapshots: [{ wave_index: 0, stage: "S1", exported_at: snapshot.exported_at,
        snapshot_ref: "wave-0.json", instrument_manifest: manifest }] }), JSON.stringify(validate.errors)).toBe(true);
    expect(validateSnapshot({ ...snapshot, instrument_manifest: { ...manifest, checksum_sha256: "pending_build_hash" } })).toBe(false);
    expect(validateSnapshot({ ...snapshot, safety_audit: { ...snapshot.safety_audit, blocked_stages: [] } })).toBe(false);
    expect(validateSnapshot({ ...snapshot, safety_audit: { ...snapshot.safety_audit, human_reviewer_clearance: true } })).toBe(false);
  });
});
