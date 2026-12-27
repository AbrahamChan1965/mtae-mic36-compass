import { MENS_PILOT_ITEMS, PILOT_CONCEPTS, PILOT_DOMAINS, PILOT_DOMAIN_KEYS, PILOT_VERSION } from "./mens-pilot.ts";

export function mensPilotHandbook() {
  const parts = [
    "# 玄關尺 · 男版 36 題體驗版觀念手冊 / Men's 36-item pilot handbook",
    PILOT_VERSION,
    "八個面向是內容架構。結果以個別作答解讀困擾、資源和處境，供自我反思。研究的對象、設計與情境各有範圍。",
    "The eight domains organize the content. Results read individual responses for signs of difficulty, resources and context. The studies apply to their own samples, designs and settings.",
    "「不適用」與「未答」分開記錄。三組情境配對使用同向換算的題目比較差距。既有安全題按原文及原始選項的條件處理。",
    "Not applicable and unanswered responses are recorded separately. The three scenario pairs compare ratings oriented in the same direction. The original safety items use their original wording and raw-response rules.",
  ];
  for (const key of PILOT_DOMAIN_KEYS) {
    const domain = PILOT_DOMAINS[key];
    const items = MENS_PILOT_ITEMS.filter((item) => item.domain === key);
    parts.push(`## ${domain.name["zh-Hant"]} / ${domain.name.en}`, domain.question["zh-Hant"], domain.question.en);
    for (const code of new Set(items.map((item) => item.concept))) {
      const concept = PILOT_CONCEPTS[code];
      parts.push(`### ${code} · ${concept.label["zh-Hant"]} / ${concept.label.en}`, concept.claim["zh-Hant"], concept.claim.en,
        concept.application["zh-Hant"], concept.application.en,
        ...items.filter((item) => item.concept === code).map((item) =>
          `- ${MENS_PILOT_ITEMS.indexOf(item) + 1} · ${item.item_id} · ${item.prompt["zh-Hant"]} / ${item.prompt.en}`),
        ...concept.sources.map((source) => `- [${source.label}](${source.url})`));
    }
  }
  return parts.join("\n\n") + "\n";
}
