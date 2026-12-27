import type { Locale, NormBinding } from "../types/mtae";

export function ResultScaleGuide({ mode, language }: { mode: NormBinding["t_score_mode"]; language: Locale }) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const empirical = mode === "empirical_norm";
  const tScore = {
    key: "T",
    title: t("T · 常模標準分", "T · Standardized score"),
    text: t(
      "有實測常模時，T 分數表示這個面向相對於參照群體的位置。50 是群體平均，60 比平均高一個標準差，40 比平均低一個標準差。標準差衡量這群人的分數有多分散。",
      "With empirical norms, a T-score describes where the dimension sits relative to a reference group. 50 is the group average. 60 is one standard deviation above it and 40 is one below it. Standard deviation measures how spread out the group’s scores are.",
    ),
  };
  const provisional = {
    key: "approx",
    title: t("≈T · 試行換算分", "≈T · Provisional score"),
    text: t(
      "≈ 表示約略換算。這把試行量尺的範圍是 30 至 70，對齊均值 3.5 換算成 50。對齊均值 4.50／6 會顯示為 58.0 ≈T。參照群體的位置需用實測常模解讀。",
      "The ≈ symbol marks a provisional conversion. This pilot scale runs from 30 to 70. An aligned mean of 3.5 becomes 50, and 4.50 out of 6 becomes 58.0 ≈T. Comparison with a reference group requires empirical norms.",
    ),
  };

  return <section className="surface result-scale-guide" aria-labelledby="result-scale-title">
    <h2 id="result-scale-title">{t("分數和符號怎麼看", "What the numbers and symbols mean")}</h2>
    <dl className="result-scale-definitions">
      {(empirical ? [tScore, provisional] : [provisional, tScore]).map(({ key, title, text }, index) => (
        <div key={key}>
          <dt>{title}{index === 0 && <span className="scale-in-use">{t("本次使用", "Used here")}</span>}</dt>
          <dd>{text}</dd>
        </div>
      ))}
      <div>
        <dt>{t("1–6 · 單題選項和對齊均值", "1–6 · Item choices and aligned means")}</dt>
        <dd>{t(
          "題目旁的 5／6 表示你選了 5。1 是非常不符合，6 是非常符合。對齊均值是各題按計分方向換算後，以已答題目的權重算出的平均。",
          "5/6 beside an item means you chose 5. The options run from 1 (strongly disagree) to 6 (strongly agree). The aligned mean is a weighted average of answered items after applying each item’s scoring direction.",
        )}</dd>
      </div>
      <div>
        <dt>{t("— · 沒有可顯示的數值", "— · No value available")}</dt>
        <dd>{t(
          "面向的分數顯示 —，表示該面向沒有可計分的答案。時間欄顯示 —，表示這次沒有記錄作答時間。",
          "A dash in a dimension’s scores means there were no answers to score for it. A dash in the timing field means no response times were recorded.",
        )}</dd>
      </div>
    </dl>
  </section>;
}
