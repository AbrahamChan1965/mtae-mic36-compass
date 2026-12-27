import { CONCEPTS, RESEARCH_SCHOOLS } from "../data/concept-bible";
import { MODULE_COPY } from "../data/knowledge";
import { S1_ITEMS } from "../data/s1-items";
import { buildProfileReadings, DIMENSION_TOPICS, type ReadingPattern } from "../engine/profile-reading";
import type { Bilingual, Locale, ProReadySnapshotV2 } from "../types/mtae";
import { ConceptSources } from "./ConceptHandbook";

const PATTERNS: Record<ReadingPattern, Bilingual> = {
  empty: {
    "zh-Hant": "這個面向沒有收到作答。本次無法讀出個人線索。",
    en: "There were no responses in this area, so there is no personal reading for it.",
  },
  partial: {
    "zh-Hant": "這個面向答了不到一半。分數只涵蓋已答題目，以下適合當作單題線索。",
    en: "Fewer than half the items in this area were answered. The score covers only those responses, and the items below are individual cues.",
  },
  contrast: {
    "zh-Hant": "對以下情況，你的選擇落在量尺不同兩端。可以分別想想答題時想到的人或場合。",
    en: "Your ratings for the situations below fall on different ends of the scale. Consider which people or settings you had in mind for each.",
  },
  strain_and_resource: {
    "zh-Hant": "你的回答同時指出有壓力的經驗，以及你覺得做得到的事。可以回看這兩者各在哪些情境出現。",
    en: "You endorsed both a difficult experience and something you feel able to do. Look for the situations in which each shows up.",
  },
  strain: {
    "zh-Hant": "你對下方至少一個較吃力的情境選了 5 或 6。可以從那一題想到的一次具體經驗開始理解這個分數。",
    en: "You rated at least one difficult situation below as 5 or 6. Start with a concrete experience you had in mind for that item.",
  },
  resource: {
    "zh-Hant": "你對下方至少一項已能做到的事選了 5 或 6。可以看看當時哪些人、條件或做法幫得上忙。",
    en: "You rated at least one existing ability or practice below as 5 or 6. Consider which people, conditions or actions make it possible.",
  },
  priority: {
    "zh-Hant": "你的回答顯示某些關係或事情值得先投入時間。可以用你實際怎樣安排時間來核對這項選擇。",
    en: "Your response points to relationships or pursuits you want to prioritize. Check that cue against how you actually spend your time.",
  },
  less_strain: {
    "zh-Hant": "下方有較吃力的敘述，你選了 1 或 2。可以想想在哪些具體情境中，那個敘述尤其不符合。",
    en: "You rated at least one difficult scenario below as 1 or 2. Think of a situation in which the statement especially did not fit.",
  },
  less_resource: {
    "zh-Hant": "下方有一項做法或支持，你選了 1 或 2。可以回看對方、場合或可用資源會不會改變你能採取的做法。",
    en: "You rated a practice or source of support below as 1 or 2. Consider whether a different person, setting or available resource changes what you can do.",
  },
  less_clear_priority: {
    "zh-Hant": "你對下方有關關係優先順序的敘述選了 1 或 2。可以從近期最值得保留的一次往來開始想。",
    en: "You rated the statement about knowing your relationship priorities as 1 or 2. Start by considering one recent interaction you would want to keep.",
  },
  midrange: {
    "zh-Hant": "用來解讀的回答落在 3 至 4。可以想想哪些時候較符合，哪些時候較不符合。",
    en: "The responses used here are between 3 and 4. Consider when each statement fits more and when it fits less.",
  },
};

export function ProfileInterpretation({ snapshot, language }: { snapshot: ProReadySnapshotV2; language: Locale }) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const empirical = snapshot.norm_binding.t_score_mode === "empirical_norm";
  const reading = buildProfileReadings(S1_ITEMS, snapshot.answers);
  const supportFirst = snapshot.safety_audit.unaddressed_crisis || snapshot.safety_audit.safety_state === "RED_LOCKED";
  return <section className="profile-reading" aria-labelledby="profile-reading-title">
    <div className="reading-header">
      <h2 id="profile-reading-title">{t("你的四個面向怎麼讀", "How to read your four dimensions")}</h2>
      <a href="#concept-bible" onClick={() => {
        const handbook = document.getElementById("concept-bible");
        if (handbook instanceof HTMLDetailsElement) handbook.open = true;
      }}>{t("觀念解說手冊", "Concept Bible")}</a>
      <p>{empirical
        ? t("T 分數按載入的參照資料換算。這些概念解讀會回到你實際選的答案。", "T-scores use the loaded reference data. The concept readings below start with the answers you actually selected.")
        : t("暫定分數 50 對應量尺中點 3.5。分數彙整各題，下面用你實際選的答案和對應觀念來解讀。", "A provisional score of 50 corresponds to the scale midpoint of 3.5. The scores combine items. The readings below use your actual choices and their linked concepts.")}</p>
      <p className="muted">{t("逐題選項由 1（非常不符合）至 6（非常符合）。", "Item ratings run from 1 (strongly disagree) to 6 (strongly agree).")}</p>
      {snapshot.telemetry_quality.flags.straightlining &&
        <p className="muted">{t("這次多數題目選了同一個數字。可先核對引用原題是否符合你當時想表達的意思。", "Most responses used the same number. Check whether the quoted items match what you meant at the time.")}</p>}
    </div>
    <div className="reading-grid">
      {reading.map(({ module, answered, total, evidence, pattern }) => {
        const score = snapshot.module_scores.find((entry) => entry.module === module);
        const scaled = empirical ? score?.empirical_t_score : score?.approx_t_score;
        const mean = score?.weighted_risk_mean_1_to_6;
        const codes = [...new Set(evidence.map(({ code }) => code))];
        const leading = evidence[0];
        return <article className="surface reading-card" data-module={module} key={module}>
          <header>
            <h3><span className="score-key">{module.at(-1)}</span> {MODULE_COPY[module].short[language]}</h3>
            <span className="reading-completion">{t(`已答 ${answered}／${total} 題`, `${answered}/${total} answered`)}</span>
          </header>
          <p className="reading-topic">{DIMENSION_TOPICS[module][language]}</p>
          {scaled != null && mean != null && <p className="reading-score">
            <strong>{scaled.toFixed(1)}</strong> {empirical ? t("T 分數", "T-score") : t("暫定分數", "provisional score")}
            <span> · {t("對齊均值", "Aligned mean")} {mean.toFixed(2)} / 6</span>
          </p>}
          <p className="reading-pattern">{PATTERNS[pattern][language]}</p>
          {codes.map((code) => {
            const concept = CONCEPTS[code];
            const responses = evidence.filter((entry) => entry.code === code);
            return <section className="reading-concept" key={code} data-concept={code}>
              <h4>{concept.name[language]} <code>{code}</code></h4>
              <ul className="cue-list">{responses.map(({ item, raw, cue }) => (
                <li key={item.item_id}><b>{raw}/6</b><span>{cue[language]} <small>{raw >= 5
                  ? t("較符合", "Closer fit") : raw <= 2 ? t("較不符合", "Less of a fit") : t("中間選項", "Midrange")}</small></span></li>
              ))}</ul>
              <p className="concept-school">{RESEARCH_SCHOOLS[concept.school][language]}</p>
              <p className="concept-claim">{concept.claim[language]}</p>
              <div className="concept-application">
                <p className="concept-school">{t("用在這份作答", "Applied to these responses")}</p>
                <p>{concept.application[language]}</p>
              </div>
              <ConceptSources code={code} language={language} />
              <details className="reading-original">
                <summary>{t("查看原題", "See original items")}</summary>
                <ul>{responses.map(({ item, raw }) => <li key={item.item_id}>
                  {item.prompt[language]} <b>{raw}/6</b>
                </li>)}</ul>
              </details>
            </section>;
          })}
          {leading && !supportFirst && <div className="reading-reflect">
            <h4>{t("帶回生活想一想", "A question to take with you")}</h4>
            <p>{CONCEPTS[leading.code].question[language]}</p>
          </div>}
        </article>;
      })}
    </div>
  </section>;
}
