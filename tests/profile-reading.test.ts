import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONCEPT_CODES, CONCEPTS, ITEM_CONCEPTS, REFERENCES, RESEARCH_SCHOOLS } from "../src/data/concept-bible";
import { conceptHandbookMarkdown } from "../src/data/concept-manual";
import { S1_ITEMS } from "../src/data/s1-items";
import { buildProfileReadings } from "../src/engine/profile-reading";
import { scoreS1 } from "../src/engine/scorer";
import type { AnswerRecord, ItemId, ModuleId } from "../src/types/mtae";

function responses(module: ModuleId, values: Partial<Record<ItemId, number>>): AnswerRecord[] {
  return S1_ITEMS.filter((item) => item.module === module).map(({ item_id }) => ({
    item_id, raw_score: values[item_id] ?? 4,
  }));
}

describe("MIC-36 Concept Bible", () => {
  it("links every original item to a referenced concept in its own research school", () => {
    expect(Object.keys(ITEM_CONCEPTS).sort()).toEqual(S1_ITEMS.map(({ item_id }) => item_id).sort());
    for (const item of S1_ITEMS) {
      const binding = ITEM_CONCEPTS[item.item_id]!;
      expect(item.extensions?.concept_code).toBe(binding.code);
      expect(CONCEPTS[binding.code].school).toBe(item.school_id);
      expect(binding.cue["zh-Hant"]).toBeTruthy();
      expect(binding.cue.en).toBeTruthy();
    }
    expect(new Set(CONCEPT_CODES.map((code) => CONCEPTS[code].school))).toEqual(new Set(Object.keys(RESEARCH_SCHOOLS)));
    for (const concept of Object.values(CONCEPTS)) {
      for (const id of concept.references) expect(new URL(REFERENCES[id].url).protocol).toBe("https:");
    }
  });

  it("keeps the published bilingual handbook synchronized with the application registry", () => {
    const checkedIn = readFileSync(new URL("../docs/CONCEPT_BIBLE_MIC36.md", import.meta.url), "utf8");
    expect(checkedIn).toBe(conceptHandbookMarkdown());
  });

  it("reads an endorsed resource and an endorsed difficulty in their original wording direction", () => {
    const answers = responses("MOD_A", { S1_SCH04_01: 6, S1_SCH04_03: 5 });
    const reading = buildProfileReadings(S1_ITEMS, answers)[0]!;
    expect(reading.pattern).toBe("strain_and_resource");
    expect(reading.evidence.map(({ item, raw, signal, code }) => [item.item_id, raw, signal, code])).toEqual([
      ["S1_SCH04_01", 6, "strain", "GRC-EXPRESSION"], ["S1_SCH04_03", 5, "resource", "GRC-EXPRESSION"],
    ]);
  });

  it("uses the actual responses to select different concepts even when scores match", () => {
    const first = responses("MOD_C", { S1_SCH01_03: 6 });
    const second = responses("MOD_C", { S1_SCH03_01: 6 });
    expect(scoreS1(S1_ITEMS, first).module_scores[2]).toEqual(scoreS1(S1_ITEMS, second).module_scores[2]);
    expect(buildProfileReadings(S1_ITEMS, first)[2]?.evidence[0]?.code).toBe("JUNG-SHADOW");
    const other = buildProfileReadings(S1_ITEMS, second)[2]!;
    expect(other.evidence[0]?.code).toBe("SST-MEANING");
    expect(other.evidence[0]?.signal).toBe("priority");
  });

  it("gives no personal reading for an empty module and limits claims from sparse answers", () => {
    const readings = buildProfileReadings(S1_ITEMS, [{ item_id: "S1_SCH04_03", raw_score: 2 }]);
    expect(readings[0]).toMatchObject({ answered: 1, total: 9, pattern: "partial", evidence: [{ raw: 2, signal: "less_resource" }] });
    expect(readings[1]).toMatchObject({ answered: 0, pattern: "empty", evidence: [] });
  });
});
