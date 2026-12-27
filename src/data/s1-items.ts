import source from "./s1-authoritative.json" with { type: "json" };
import { CONCEPTS, ITEM_CONCEPTS } from "./concept-bible.ts";
import { deepFreeze, validateItemBank } from "../engine/scorer.ts";
import type { InstrumentManifest, ItemId, ModuleId, PairId, S1Item } from "../types/mtae.ts";

// Editorial wording annotations. These are separate from scoring keys and empirical evidence.
const positiveStems = new Set([
  "S1_SCH04_03", "S1_SCH06_03", "S1_SCH08_03", "S1_SCH09_03", "S1_SCH02_02",
  "S1_SCH01_02", "S1_SCH01_04", "S1_SCH03_01", "S1_SCH07_02", "S1_SCH10_04",
]);

const items: S1Item[] = source.items.map((item) => {
  const binding = ITEM_CONCEPTS[item.item_id];
  if (!binding || CONCEPTS[binding.code].school !== item.school_id) {
    throw new Error(`Missing or mismatched Concept Bible entry for ${item.item_id}`);
  }
  return {
    item_id: item.item_id as ItemId,
    module: item.module as ModuleId,
    school_id: item.school_id as S1Item["school_id"],
    polarity: item.polarity as S1Item["polarity"],
    reverse_scored: item.reverse_scored,
    weight: item.weight,
    stem_direction: positiveStems.has(item.item_id) ? "positive" : "negative",
    extensions: { calibration_pair_id: item.calibration_pair_id as PairId | null, concept_code: binding.code },
    prompt: { "zh-Hant": item.prompt.zh, en: item.prompt.en },
  };
});
validateItemBank(items);
export const S1_ITEMS = deepFreeze(items) as readonly S1Item[];
export const REVERSE_COUNTS = Object.freeze({
  declared: source.reverse_scored_count,
  actual: S1_ITEMS.filter((item) => item.reverse_scored).length,
});

export async function buildInstrumentManifest(): Promise<InstrumentManifest> {
  const canonicalItems = S1_ITEMS.map(({ item_id, module, school_id, polarity, reverse_scored, weight, stem_direction, prompt, extensions, crisis_trigger_rule }) => ({
    item_id, module, school_id, polarity, reverse_scored, weight, stem_direction,
    calibration_pair_id: extensions?.calibration_pair_id ?? null,
    crisis_trigger_rule: crisis_trigger_rule ?? null,
    prompt: { zh: prompt["zh-Hant"], en: prompt.en },
  }));
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(canonicalItems)));
  return {
    item_bank_version: "S1-36-v2.0.0",
    checksum_sha256: Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(""),
    psychometric_status: "pilot_provisional",
    invariance_notes: "EA/WM/HYBRID config invariance pending empirical cohort",
    item_bank_source: "authorized",
    declared_reverse_scored_count: REVERSE_COUNTS.declared,
    actual_reverse_scored_count: REVERSE_COUNTS.actual,
  };
}
