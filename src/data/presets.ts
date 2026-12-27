import { S1_ITEMS } from "./s1-items";
import { CALIBRATION_PAIRS, RED_RULE } from "./knowledge";
import type { AnswerRecord, ItemId, Likert } from "../types/mtae";

export const PRESETS = ["balanced", "armor", "redlock"] as const;
export type Preset = typeof PRESETS[number];

export function presetAnswers(preset: Preset): AnswerRecord[] {
  const alignedOverrides = new Map<ItemId, Likert>();
  for (const { items: [a, b] } of CALIBRATION_PAIRS) {
    alignedOverrides.set(a, preset === "armor" ? 6 : 3);
    alignedOverrides.set(b, preset === "armor" ? 1 : 3);
  }
  const rawOverrides = new Map<ItemId, Likert>([[RED_RULE.primary, preset === "redlock" ? 5 : 2]]);
  RED_RULE.corroboration.forEach(({ item }, index) => rawOverrides.set(item, preset === "redlock" && index === 0 ? 6 : 2));

  return S1_ITEMS.map((item, index) => {
    const aligned = alignedOverrides.get(item.item_id) ?? (index % 2 === 0 ? 3 : 4);
    const inverted = item.polarity === "protective_factor" ? 7 - aligned : aligned;
    const raw = rawOverrides.get(item.item_id) ?? (item.reverse_scored ? 7 - inverted : inverted);
    return { item_id: item.item_id, raw_score: raw as Likert };
  });
}
