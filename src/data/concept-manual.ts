import {
  CONCEPT_BIBLE_VERSION, CONCEPT_CODES, CONCEPTS, itemsForConcept, READING_GUIDE, REFERENCES, RESEARCH_SCHOOLS, SOURCE_TYPES,
} from "./concept-bible.ts";
import { S1_ITEMS } from "./s1-items.ts";

export function conceptHandbookMarkdown(): string {
  const intro = [
    "# 玄關尺 MIC-36 · 觀念解說手冊 / Concept Bible",
    CONCEPT_BIBLE_VERSION,
    READING_GUIDE.overview["zh-Hant"], READING_GUIDE.overview.en,
    READING_GUIDE.scope["zh-Hant"], READING_GUIDE.scope.en,
    "## 如何閱讀結果 / How to read the results",
    "暫定分數 50 對應 1–6 量尺的中點 3.5。四個面向按答題情況各選最多兩條示例。逐題選項 1 表示非常不符合，6 表示非常符合。已答不到半數的面向以個別作答線索呈現。",
    "A provisional score of 50 corresponds to the 1–6 scale midpoint of 3.5. The four readings each show up to two illustrative responses. Item ratings run from 1 (strongly disagree) to 6 (strongly agree). When fewer than half the items in an area were answered, the result presents individual response cues.",
  ];
  const entries = (Object.keys(RESEARCH_SCHOOLS) as Array<keyof typeof RESEARCH_SCHOOLS>).flatMap((school) => [
    `## ${RESEARCH_SCHOOLS[school]["zh-Hant"]} / ${RESEARCH_SCHOOLS[school].en}`,
    ...CONCEPT_CODES.filter((code) => CONCEPTS[code].school === school).flatMap((code) => {
      const concept = CONCEPTS[code];
      const ids = new Set(itemsForConcept(code));
      const itemList = S1_ITEMS.flatMap((item, index) => ids.has(item.item_id) ? [`${index + 1} (${item.item_id})`] : []);
      return [
        `### ${code} · ${concept.name["zh-Hant"]} / ${concept.name.en}`,
        `對應題目 / Linked items · ${itemList.join(" · ")}`,
        "**文獻觀點 / Source claim**", concept.claim["zh-Hant"], concept.claim.en,
        "**問卷應用 / MIC-36 application**", concept.application["zh-Hant"], concept.application.en,
        "**回看提問 / Reflection prompt**", concept.question["zh-Hant"], concept.question.en,
        concept.references.map((id) => {
          const source = REFERENCES[id];
          return `- ${source.label}. ${SOURCE_TYPES[source.type]["zh-Hant"]} / ${SOURCE_TYPES[source.type].en}. [${source.title}](${source.url})`;
        }).join("\n"),
      ];
    }),
  ]);
  return [...intro, ...entries].join("\n\n") + "\n";
}
