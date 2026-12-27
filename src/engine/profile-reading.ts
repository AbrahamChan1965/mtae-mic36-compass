import { ITEM_CONCEPTS, type ConceptCode } from "../data/concept-bible.ts";
import { MODULES, type AnswerRecord, type Bilingual, type Likert, type ModuleId, type S1Item } from "../types/mtae.ts";
import { isLikert } from "./scorer.ts";

export const DIMENSION_TOPICS: Record<ModuleId, Bilingual> = {
  MOD_A: {
    "zh-Hant": "面對別人的期待、地位變動和家族責任時，你怎樣保護自己、表達需要或接受協助。",
    en: "How you protect yourself, express needs or accept help around others’ expectations, changes in status and family obligations.",
  },
  MOD_B: {
    "zh-Hant": "壓力在日常和關係裡怎樣出現，以及離開職務後有哪些生活重心、人際往來與支持。",
    en: "How stress shows up in daily life and relationships, and what routines, connections and support you have outside work.",
  },
  MOD_C: {
    "zh-Hant": "你怎樣面對指正、分辨外界角色與內在需要，以及怎樣選擇值得投入時間的關係。",
    en: "How you meet feedback, distinguish role expectations from your needs, and choose relationships worth your time.",
  },
  MOD_D: {
    "zh-Hant": "資源與精力有限時，你怎樣取捨、維持復原節奏、改用其他方法或與同輩合作。",
    en: "How you set priorities, maintain recovery, adapt your approach or work with peers when energy and resources are limited.",
  },
};

type Signal = "strain" | "resource" | "priority" | "less_strain" | "less_resource" | "less_clear_priority" | "midrange";

interface Evidence {
  item: S1Item;
  code: ConceptCode;
  cue: Bilingual;
  raw: Likert;
  signal: Signal;
}

export type ReadingPattern = "empty" | "partial" | "contrast" | "strain_and_resource" |
  "strain" | "resource" | "priority" | "less_strain" | "less_resource" | "less_clear_priority" | "midrange";

function signalFor(item: S1Item, raw: Likert): Signal {
  if (raw === 3 || raw === 4) return "midrange";
  const high = raw >= 5;
  if (item.polarity === "neutral_orientation") return high ? "priority" : "less_clear_priority";
  if (item.stem_direction === "positive") return high ? "resource" : "less_resource";
  return high ? "strain" : "less_strain";
}

function selectEvidence(available: readonly Evidence[]): Evidence[] {
  const ranked = [...available].sort((a, b) =>
    Math.abs(b.raw - 3.5) - Math.abs(a.raw - 3.5) || b.item.weight - a.item.weight,
  );
  const first = ranked.find(({ signal }) => signal === "strain" || signal === "less_resource") ?? ranked[0];
  if (!first) return [];
  const rest = ranked.filter((entry) => entry !== first);
  // Preserve one meaningful counterpoint if present, even when it carries less scoring weight.
  const other = first.signal === "strain" || first.signal === "less_resource"
    ? rest.find(({ signal }) => signal === "resource" || signal === "priority")
      ?? rest.find(({ signal }) => signal === "less_strain")
    : rest.find(({ signal }) => signal !== first.signal && signal !== "midrange");
  const second = other ?? rest.find(({ code }) => code !== first.code) ?? rest[0];
  return second ? [first, second] : [first];
}

export function buildProfileReadings(items: readonly S1Item[], answers: readonly AnswerRecord[]) {
  const ratings = new Map(answers.map(({ item_id, raw_score }) => [item_id, raw_score]));
  return MODULES.map((module) => {
    const moduleItems = items.filter((item) => item.module === module);
    const answered = moduleItems.filter((item) => isLikert(ratings.get(item.item_id)));
    const evidence = selectEvidence(answered.flatMap((item): Evidence[] => {
      const raw = ratings.get(item.item_id);
      const binding = ITEM_CONCEPTS[item.item_id];
      if (!isLikert(raw) || !binding || item.extensions?.concept_code !== binding.code) return [];
      return [{ item, raw, signal: signalFor(item, raw), ...binding }];
    }));
    const [first, second] = evidence;
    let pattern: ReadingPattern = first?.signal ?? "empty";
    if (first && answered.length < Math.ceil(moduleItems.length / 2)) {
      pattern = "partial";
    } else if (first && second) {
      if ((first.signal === "strain" || first.signal === "less_resource") && second.signal === "resource") {
        pattern = "strain_and_resource";
      } else if ((first.raw >= 5 && second.raw <= 2) || (first.raw <= 2 && second.raw >= 5)) {
        pattern = "contrast";
      }
    }
    return { module, answered: answered.length, total: moduleItems.length, evidence, pattern };
  });
}
