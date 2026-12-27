import { describe, expect, it } from "vitest";
import { buildMensPilotManifest, MENS_PILOT_ITEMS, PILOT_CONCEPTS, PILOT_DOMAIN_KEYS } from "../src/data/mens-pilot";
import { S1_ITEMS } from "../src/data/s1-items";
import { alignedPilotConcern, buildMensPilotSnapshot, mensPilotPreset, readMensPilotDomains } from "../src/engine/mens-pilot";
import { validatePilotSnapshot } from "../src/engine/pilot-storage";
import { PAIR_ITEMS, RED_RULE } from "../src/engine/scorer";
import type { AnswerRecord, ItemId } from "../src/types/mtae";

const manifest = await buildMensPilotManifest();

function snapshot(answers: AnswerRecord[], notApplicable: ItemId[] = [], synthetic = true) {
  return buildMensPilotSnapshot({
    answers, notApplicable, synthetic, manifest,
    language: "zh-Hant", context: "NA", submittedAt: "2026-12-27T04:00:00Z", pseudonym: "test-only",
  });
}

describe("Men’s R1 pilot", () => {
  it("has 36 unique bilingual items linked to sources and preserves the ten anchor stems", () => {
    expect(new Set(MENS_PILOT_ITEMS.map((item) => item.item_id)).size).toBe(36);
    expect(PILOT_DOMAIN_KEYS.map((domain) => MENS_PILOT_ITEMS.filter((item) => item.domain === domain).length))
      .toEqual([4, 5, 5, 4, 4, 5, 4, 5]);
    const anchors = new Set<ItemId>([
      RED_RULE.primary, ...RED_RULE.corroboration.map(({ item }) => item), ...Object.values(PAIR_ITEMS).flat(),
    ]);
    expect(anchors.size).toBe(10);
    MENS_PILOT_ITEMS.forEach((item) => {
      expect(item.prompt.en && item.prompt["zh-Hant"]).toBeTruthy();
      expect(PILOT_CONCEPTS[item.concept].sources.length).toBeGreaterThan(0);
      if (anchors.has(item.item_id)) {
        expect(item.prompt).toEqual(S1_ITEMS.find((original) => original.item_id === item.item_id)?.prompt);
        expect(item.notApplicable).toBeUndefined();
      } else {
        expect(item.item_id).toMatch(/^S1_MR1_/);
      }
    });
  });

  it("aligns each direction once and leaves context out of concern comparisons", () => {
    expect(alignedPilotConcern(6, "resource")).toBe(1);
    expect(alignedPilotConcern(6, "difficulty")).toBe(6);
    expect(alignedPilotConcern(6, "context")).toBeNull();
    const [body] = readMensPilotDomains([
      { item_id: "S1_MR1_BODY_01", raw_score: 5 },
      { item_id: "S1_MR1_BODY_03", raw_score: 6 },
    ], []);
    expect(body).toMatchObject({ domain: "BODY", answered: 2, difficulty: { raw: 5 }, resource: { raw: 6 } });
  });

  it("plots separate raw averages, omitting unanswered and inapplicable values", () => {
    const readings = readMensPilotDomains([
      { item_id: "S1_MR1_BODY_01", raw_score: 2 },
      { item_id: "S1_MR1_BODY_02", raw_score: 6 },
      { item_id: "S1_MR1_BODY_03", raw_score: 6 },
      { item_id: "S1_MR1_MEANING_03", raw_score: 5 },
    ], ["S1_MR1_CLOSE_04"]);
    expect(readings.find(({ domain }) => domain === "BODY")?.profile).toEqual({
      difficulty: { mean: 4, answered: 2, applicable: 2 },
      resource: { mean: 6, answered: 1, applicable: 2 },
    });
    expect(readings.find(({ domain }) => domain === "CLOSE")?.profile.resource).toEqual({ mean: null, answered: 0, applicable: 1 });
    expect(readings.find(({ domain }) => domain === "MEANING")?.profile).toEqual({
      difficulty: { mean: null, answered: 0, applicable: 0 },
      resource: { mean: null, answered: 0, applicable: 3 },
    });
  });

  it("flags three soft gaps in armor and preserves raw safety thresholds in both routes", () => {
    const balanced = snapshot(mensPilotPreset("balanced"));
    const armor = snapshot(mensPilotPreset("armor"));
    const red = snapshot(mensPilotPreset("redlock"));
    const amber = snapshot(mensPilotPreset("redlock").map((answer) =>
      answer.item_id === "S1_SCH08_01" ? { ...answer, raw_score: 5 } : answer));
    expect(balanced.calibration_gaps.map(({ abs_gap }) => abs_gap)).toEqual([0, 0, 0]);
    expect(armor.calibration_gaps.map(({ abs_gap, flagged }) => [abs_gap, flagged])).toEqual([[5, true], [5, true], [5, true]]);
    expect(armor.safety_audit).toMatchObject({ safety_state: "GREEN", route: "s2_scenario_calibration_review" });
    expect(red.safety_audit).toMatchObject({
      safety_state: "RED_LOCKED", blocked_stages: ["S2", "S3", "S4"], corroboration_triggered: true,
      funnel_advancement_allowed: false, human_reviewer_clearance: null, spiritual_bypassing_guard_active: true,
    });
    expect(amber.safety_audit).toMatchObject({ safety_state: "AMBER", route: "human_review", unaddressed_crisis: true });
  });

  it("excludes eligible N/A items from missingness, records timing, and keeps snapshot immutable", () => {
    const result = snapshot([
      { item_id: "S1_MR1_BODY_01", raw_score: 4, response_ms: 1000 },
      { item_id: "S1_MR1_BODY_02", raw_score: 2, response_ms: 1800 },
    ], ["S1_MR1_CLOSE_04", RED_RULE.primary], false);
    expect(result.not_applicable).toEqual(["S1_MR1_CLOSE_04"]);
    expect(result.telemetry_quality.missing_rate).toBeCloseTo(33 / 35, 10);
    expect(result.telemetry_quality.flags.fast_item_ids).toEqual(["S1_MR1_BODY_01"]);
    expect(result.telemetry_quality.median_response_ms).toBe(1400);
    expect(result).toMatchObject({ timed_item_count: 2, recorded_response_ms: 2800, synthetic: false, validation_scope: "descriptive_pilot" });
    expect(Object.isFrozen(result.answers[0])).toBe(true);
    expect(validatePilotSnapshot(JSON.parse(JSON.stringify(result)))).toBe(true);
  });

  it("validates a standalone synthetic export without unsupported scale scores", () => {
    const current = snapshot(mensPilotPreset("balanced"));
    expect(validatePilotSnapshot(current)).toBe(true);
    expect(current).toMatchObject({
      schema: "MITAE_MIC36_MENS_PILOT_R1", synthetic: true, validation_scope: "engineering_state_machine_only",
      recorded_response_ms: null, timed_item_count: 0, server_audit_hash: null,
      instrument_manifest: { version: "MIC36-MEN-R1", psychometric_status: "pilot_provisional" },
    });
    expect(current).not.toHaveProperty("module_scores");
    expect(current.calibration_gaps.every((gap) => gap.single_item_reliability_warning)).toBe(true);
  });
});
