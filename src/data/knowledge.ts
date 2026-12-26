import graphJson from "../../kg/mtae-mic36-kg.jsonld?raw";
import { PAIR_IDS, type Bilingual, type ItemId, type ModuleId, type DownstreamStage } from "../types/mtae";

export const knowledgeGraph = JSON.parse(graphJson) as {
  "@graph": Array<{ "@id": string } & Record<string, unknown>>;
};

function node(id: string) {
  const entry = knowledgeGraph["@graph"].find((candidate) => candidate["@id"] === `mtae:${id}`);
  if (!entry) throw new Error(`Missing knowledge graph node: ${id}`);
  return entry;
}

export const RED_RULE = {
  primary: node("rule/red-locked-breaker")["mtae:primaryItem"] as ItemId,
  minRaw: node("rule/red-locked-breaker")["mtae:primaryMinRaw"] as number,
  corroboration: node("rule/red-locked-breaker")["mtae:corroborationAnyOf"] as { item: ItemId; minRaw: number }[],
};

export const CALIBRATION_PAIRS = PAIR_IDS.map((id) => {
  const entry = node(`pair/${id}`);
  return {
    id,
    items: entry["mtae:compares"] as [ItemId, ItemId],
    threshold: entry["mtae:gapThreshold"] as number,
    onFlag: entry["mtae:onFlag"] as "s2_scenario_calibration_review",
  };
});

export const MODULE_COPY: Record<ModuleId, { title: Bilingual; short: Bilingual }> = {
  MOD_A: { title: { "zh-Hant": "外殼與面具檢測", en: "Armor & Masks" }, short: { "zh-Hant": "外殼與面具", en: "Armor & Masks" } },
  MOD_B: { title: { "zh-Hant": "隱性耗竭與孤立掃描", en: "Hidden Exhaustion & Isolation" }, short: { "zh-Hant": "耗竭與孤立", en: "Exhaustion & Isolation" } },
  MOD_C: { title: { "zh-Hant": "陰影整合與原型轉型", en: "Shadow & Archetypal Change" }, short: { "zh-Hant": "陰影與轉型", en: "Shadow & Change" } },
  MOD_D: { title: { "zh-Hant": "重建處方與行動路徑", en: "Rebuilding & Action" }, short: { "zh-Hant": "重建與行動", en: "Rebuilding & Action" } },
};

export const STAGE_COPY: Record<"S1" | DownstreamStage, Bilingual> = {
  S1: { "zh-Hant": "自我覺察", en: "Self-Awareness" },
  S2: { "zh-Hant": "線上同儕對話", en: "Online Peer Dialogue" },
  S3: { "zh-Hant": "週末退修", en: "Weekend Retreat" },
  S4: { "zh-Hant": "超越與更新", en: "Transcendence & Renewal" },
};
