import {
  CONCEPT_BIBLE_VERSION, CONCEPT_CODES, CONCEPTS, itemsForConcept, READING_GUIDE, REFERENCES, RESEARCH_SCHOOLS, SOURCE_TYPES,
  type ConceptCode,
} from "../data/concept-bible";
import { conceptHandbookMarkdown } from "../data/concept-manual";
import { S1_ITEMS } from "../data/s1-items";
import type { Locale } from "../types/mtae";

const manualDownload = `data:text/markdown;charset=utf-8,${encodeURIComponent(conceptHandbookMarkdown())}`;

export function ConceptSources({ code, language }: { code: ConceptCode; language: Locale }) {
  return <ul className="concept-sources">
    {CONCEPTS[code].references.map((id) => {
      const source = REFERENCES[id];
      return <li key={id}><a href={source.url} target="_blank" rel="noopener noreferrer">
        {source.label}<span className="sr-only"> {source.title}</span>
      </a> <span>· {SOURCE_TYPES[source.type][language]}</span></li>;
    })}
  </ul>;
}

export function ConceptHandbook({ language }: { language: Locale }) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  return <details className="surface concept-handbook" id="concept-bible">
    <summary>{READING_GUIDE.title[language]}</summary>
    <p>{READING_GUIDE.overview[language]}</p>
    <p className="muted">{READING_GUIDE.scope[language]}</p>
    <p className="concept-version">{CONCEPT_BIBLE_VERSION}</p>
    <a href={manualDownload} download="MIC-36-Concept-Bible.md" className="handbook-download">{t("下載雙語手冊", "Download bilingual handbook")}</a>
    {(Object.keys(RESEARCH_SCHOOLS) as Array<keyof typeof RESEARCH_SCHOOLS>).map((school) => (
      <details className="handbook-school" key={school}>
        <summary>{RESEARCH_SCHOOLS[school][language]}</summary>
        {CONCEPT_CODES.filter((code) => CONCEPTS[code].school === school).map((code) => {
          const concept = CONCEPTS[code];
          return <article className="handbook-concept" key={code}>
            <h3>{concept.name[language]} <code>{code}</code></h3>
            <p>{concept.claim[language]}</p>
            <p>{concept.application[language]}</p>
            <p className="handbook-prompt">{concept.question[language]}</p>
            <p className="muted">{t("對應題目", "Linked items")} {itemsForConcept(code).map((id) => S1_ITEMS.findIndex((item) => item.item_id === id) + 1).join(" · ")}</p>
            <ConceptSources code={code} language={language} />
          </article>;
        })}
      </details>
    ))}
  </details>;
}
