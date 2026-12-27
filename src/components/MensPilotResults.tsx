import type { Ref } from "react";
import { MENS_PILOT_ITEMS, PILOT_CONCEPTS, PILOT_DOMAINS, PILOT_VERSION, type PilotDirection } from "../data/mens-pilot";
import { mensPilotHandbook } from "../data/mens-pilot-handbook";
import { readMensPilotDomains, type MensPilotSnapshot } from "../engine/mens-pilot";
import type { Locale } from "../types/mtae";
import { FunnelLockBanner } from "./FunnelLockBanner";
import { MensPilotRadar } from "./MensPilotRadar";

const handbookDownload = `data:text/markdown;charset=utf-8,${encodeURIComponent(mensPilotHandbook())}`;

export function MensPilotHandbook({ language }: { language: Locale }) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const codes = Object.keys(PILOT_CONCEPTS) as Array<keyof typeof PILOT_CONCEPTS>;
  return <details className="surface concept-handbook" id="mens-pilot-handbook">
    <summary>{t("男版觀念解說手冊", "Men’s pilot Concept Bible")}</summary>
    <p>{t("本文列出概念、原研究可支持的觀點，以及問卷如何運用這些觀點。", "The handbook links each concept to its research basis and its use in the pilot.")}</p>
    <p className="concept-version">{PILOT_VERSION}</p>
    <a className="handbook-download" href={handbookDownload} download="MIC-36-Mens-Pilot-Concept-Bible.md">{t("下載雙語手冊", "Download bilingual handbook")}</a>
    {codes.map((code) => {
      const concept = PILOT_CONCEPTS[code];
      return <details className="handbook-school" key={code}>
        <summary>{concept.label[language]} <code>{code}</code></summary>
        <p>{concept.claim[language]}</p>
        <p>{concept.application[language]}</p>
        <ul className="concept-sources">{concept.sources.map((source) =>
          <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul>
      </details>;
    })}
  </details>;
}

export function MensPilotResults({ snapshot, language, headingRef }: {
  snapshot: MensPilotSnapshot;
  language: Locale;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const directions: Record<PilotDirection, string> = {
    difficulty: t("困擾題", "Difficulty item"),
    resource: t("資源題", "Resource item"),
    context: t("處境題", "Context item"),
  };
  const review = snapshot.safety_audit.unaddressed_crisis || snapshot.safety_audit.safety_state === "RED_LOCKED";
  const prioritySupport = review || snapshot.safety_audit.unaddressed_relational_rupture;
  const readings = readMensPilotDomains(snapshot.answers, snapshot.not_applicable);
  const answered = snapshot.telemetry_quality.answered_count;
  const itemCount = MENS_PILOT_ITEMS.length;
  const skipped = itemCount - answered - snapshot.not_applicable.length;
  const timing = snapshot.recorded_response_ms;
  const median = snapshot.telemetry_quality.median_response_ms;
  return <>
    {prioritySupport && <FunnelLockBanner audit={snapshot.safety_audit} language={language} headingRef={headingRef} />}
    <MensPilotRadar readings={readings} language={language} synthetic={snapshot.synthetic} headingRef={prioritySupport ? undefined : headingRef} />
    <section className="profile-reading" aria-labelledby="profile-reading-title">
      <div className="reading-header">
        <h2 id="profile-reading-title">{t("八個面向的作答解讀", "Eight areas of your reflection")}</h2>
        <a href="#mens-pilot-handbook" onClick={() => {
          const guide = document.getElementById("mens-pilot-handbook");
          if (guide instanceof HTMLDetailsElement) guide.open = true;
        }}>{t("觀念解說手冊", "Concept Bible")}</a>
        <p>{t("每張卡片引用你實際選的答案。1 代表非常不符合，6 代表非常符合。困擾、資源與處境各自解讀。", "Each card cites your own responses. 1 means strongly disagree and 6 means strongly agree. Difficulty, resources and context are read separately.")}</p>
        <p className="muted">{t("八個面向的解讀供自我反思。目前各面向仍待實證驗證。答題數的分母是該面向的原有題數。", "The eight areas are for self-reflection and await empirical validation. The denominator shows the original number of items in each area.")}</p>
        {snapshot.telemetry_quality.flags.straightlining && <p className="muted">{t("這次多題選了相同數字。可以先查看原題，對照分數是否符合當時的意思。", "Many items used the same number. Check the individual statements against what you meant at the time.")}</p>}
      </div>
      <div className="reading-grid">{readings.map(({ domain, count, answered: rated, notApplicableCount, difficulty, resource, examples }, index) => {
        const area = PILOT_DOMAINS[domain];
        const applicable = count - notApplicableCount;
        return <article className="surface reading-card" data-domain={domain} id={`reading-${domain}`} key={domain}>
          <header>
            <h3><span className="score-key">{index + 1}</span> {area.name[language]}</h3>
            <span className="reading-completion">{t(`已答 ${rated}／${count} 題`, `${rated}/${count} rated`)}
              {notApplicableCount > 0 && t(` · ${notApplicableCount} 題不適用`, ` · ${notApplicableCount} not applicable`)}</span>
          </header>
          <p className="reading-pattern">{rated === 0
            ? t("本面向還沒有可供解讀的回答。", "This area has no rated answer to interpret.")
            : rated < Math.ceil(applicable / 2)
              ? t("以下只能從已答的個別題目回看。", "The available items offer individual cues for reflection.")
              : difficulty && resource
                ? t("你同時提到了一種困擾和一項已有的資源。可以回想兩者各在什麼情境出現。", "You marked both a difficulty and a resource as fitting. Consider when each shows up.")
                : difficulty
                  ? t("有一項困擾在這次作答中較貼近你的經驗。", "One difficult experience stood out in your answers.")
                  : resource
                    ? t("有一項做法或資源在這次作答中較貼近你的經驗。", "One practice or resource stood out in your answers.")
                    : t("這些題目讓你從具體情境回看自己的選擇。", "Use these individual situations to reflect on what you chose.")}</p>
          {examples.map(({ item, raw }) => {
            const concept = PILOT_CONCEPTS[item.concept];
            return <section className="reading-concept" key={item.item_id}>
              <h4>{directions[item.direction]} · {raw} / 6 <small>{raw >= 5 ? t("較符合", "Closer fit") : raw <= 2 ? t("較不符合", "Less of a fit") : t("中間選項", "Midrange")}</small></h4>
              <p>{item.prompt[language]}</p>
              <p className="concept-school">{concept.label[language]} <code>{item.concept}</code></p>
              <p>{concept.claim[language]}</p>
              <p>{concept.application[language]}</p>
              <ul className="concept-sources">{concept.sources.map((source) =>
                <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul>
            </section>;
          })}
          {rated > 0 && !review && <div className="reading-reflect">
            <h4>{t("帶回生活想一想", "A question to take with you")}</h4><p>{area.question[language]}</p>
          </div>}
        </article>;
      })}</div>
    </section>
    {!prioritySupport && <FunnelLockBanner audit={snapshot.safety_audit} language={language} />}
    <div className="result-details">
      <section className="surface detail-card">
        <h2>{t("答題紀錄", "Response record")}</h2>
        <dl>
          <div><dt>{t("已作答", "Rated items")}</dt><dd>{answered} / {itemCount}</dd></div>
          <div><dt>{t("標記不適用", "Marked not applicable")}</dt><dd>{snapshot.not_applicable.length}</dd></div>
          <div><dt>{t("未作答", "Unanswered")}</dt><dd>{skipped}</dd></div>
          <div><dt>{t("已記錄的作答時間", "Recorded response time")}</dt><dd>{timing === null ? "—" : t(`${(timing / 1000).toFixed(1)} 秒`, `${(timing / 1000).toFixed(1)} s`)}</dd></div>
          <div><dt>{t("每題用時中位數", "Median recorded time per item")}</dt><dd>{median === null ? "—" : `${Math.round(median)} ms`}</dd></div>
        </dl>
        <p className="muted">{t(`時間合計來自 ${snapshot.timed_item_count} 題的首次選擇。— 代表沒有時間紀錄。1,000 毫秒等於 1 秒。`,
          `The total uses time recorded before the first choice on ${snapshot.timed_item_count} items. A dash signals missing timing data. 1,000 ms is 1 second.`)}</p>
      </section>
      <section className="surface detail-card">
        <h2>{t("情境回顧", "Scenario review")}</h2>
        <p className="muted">{t("配對把困擾與資源題轉成同一方向後比較。差距只提示可以回想兩題各自的情境。", "Paired difficulty and resource responses are compared after orienting them in the same direction. A gap is a prompt to revisit the two situations.")}</p>
        <ul className="gap-list">{snapshot.calibration_gaps.map((gap, index) =>
          <li key={gap.pair_id}>
            <span>{t("配對", "Pair")} {index + 1}</span>
            {gap.abs_gap === null ? <span>{t("作答不足", "Incomplete")}</span> :
              <span>{t(`差距 ${gap.abs_gap} 分`, `Gap: ${gap.abs_gap}`)}{gap.flagged && <small>{t("建議回顧", "Review suggested")}</small>}</span>}
          </li>)}</ul>
      </section>
    </div>
  </>;
}
