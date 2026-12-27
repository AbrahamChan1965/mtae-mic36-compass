import { MODULE_COPY } from "../data/knowledge";
import type { Locale, ProReadySnapshotV2 } from "../types/mtae";
import { FunnelLockBanner } from "./FunnelLockBanner";
import { ProfileInterpretation } from "./ProfileInterpretation";
import { RadarChart } from "./RadarChart";
import { ResultScaleGuide } from "./ResultScaleGuide";

export function Results({ snapshot, language }: { snapshot: ProReadySnapshotV2; language: Locale }) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const quality = snapshot.telemetry_quality;
  const flags = quality.flags;
  const qualityNotes = [
    flags.missingness && t("超過 15% 的題目未作答", "More than 15% of items were unanswered"),
    flags.straightlining && t("至少 85% 的已答題目使用相同選項", "The same choice was used for at least 85% of answered items"),
    flags.fast_item_ids.length > 0 && t(`${flags.fast_item_ids.length} 題用時少於 1.2 秒`, `${flags.fast_item_ids.length} items answered in under 1.2 seconds`),
    (flags.unknown_item_ids.length > 0 || flags.out_of_range_item_ids.length > 0 ||
      flags.duplicate_item_ids.length > 0 || flags.invalid_timing_item_ids.length > 0 || flags.malformed_count > 0) &&
      t("部分資料需要核對", "Some response records need review"),
  ].filter((note): note is string => Boolean(note));
  const empirical = snapshot.norm_binding.t_score_mode === "empirical_norm";

  return <>
    <FunnelLockBanner audit={snapshot.safety_audit} language={language} />
    <ResultScaleGuide mode={snapshot.norm_binding.t_score_mode} language={language} />
    <ProfileInterpretation snapshot={snapshot} language={language} />
    <section className="surface results-profile" aria-labelledby="profile-title">
      <div>
        <p className="eyebrow">{t("四個覺察面向", "Four areas of reflection")}</p>
        <h2 id="profile-title">{t("你的覺察剖面", "Your reflection profile")}</h2>
        <p className="muted norm-note" data-t-score-mode={snapshot.norm_binding.t_score_mode}>{empirical
          ? t("依已載入的常模換算。工具仍處於試行階段。", "T-scores use the loaded Norm Pack. The instrument remains in pilot.")
          : t("試行／暫定線性換算，等待實證常模。", "Pilot / Provisional — awaiting empirical Norm Pack.")}</p>
        <ul className="score-list">
          {snapshot.module_scores.map((score) => {
            const scaled = empirical ? score.empirical_t_score : score.approx_t_score;
            const mean = score.weighted_risk_mean_1_to_6;
            return <li key={score.module}>
              <span className="score-key">{score.module.at(-1)}</span>
              <span>{MODULE_COPY[score.module].short[language]}<small>{t("對齊均值", "Aligned mean")} {mean === null ? "—" : `${mean.toFixed(2)} / 6`}</small></span>
              <strong>{scaled === null ? "—" : <>{scaled.toFixed(1)} <small>{empirical ? "T" : "≈T"}</small></>}</strong>
            </li>;
          })}
        </ul>
      </div>
      <RadarChart scores={snapshot.module_scores} language={language} />
    </section>
    <div className="result-details">
      <section className="surface detail-card">
        <h2>{t("作答品質", "Response quality")}</h2>
        <dl>
          <div><dt>{t("已作答", "Answered")}</dt><dd>{quality.answered_count} / 36</dd></div>
          <div><dt>{t("未作答比例", "Missing responses")}
            <small>{t("未答題數佔全部 36 題的比例。", "Unanswered items as a share of all 36 items.")}</small></dt>
            <dd>{(quality.missing_rate * 100).toFixed(1)}%</dd></div>
          <div><dt>{t("最常選用的選項比例", "Share of most-used choice")}
            <small>{t("最常選的數字佔已答題目的比例。", "The most common rating as a share of answered items.")}</small></dt>
            <dd>{quality.answered_count === 0 ? "—" : `${(quality.straightlining_ratio * 100).toFixed(1)}%`}</dd></div>
          <div><dt>{t("已記錄的作答時間中位數", "Median recorded response time")}
            <small>{t("把有記錄的作答時間排序後取中間值。1,000 ms（毫秒）等於 1 秒。", "The middle value of the recorded times. 1,000 ms (milliseconds) equals 1 second.")}</small></dt>
            <dd>{quality.median_response_ms === null ? "—" : `${Math.round(quality.median_response_ms)} ms`}</dd></div>
        </dl>
        {qualityNotes.length > 0 && <ul className="quality-notes">{qualityNotes.map((note) => <li key={note}>{note}</li>)}</ul>}
      </section>
      <section className="surface detail-card">
        <h2>{t("情境校準", "Scenario calibration")}</h2>
        <p className="muted">{t("每組比較兩題換算後相差幾分。0 表示兩題的換算分相同。出現「建議回顧」時，可以想想當時想到的情境有何不同。", "Each pair shows how many points apart the two items are after scoring. 0 means the item scores match. When review is suggested, consider the situations you had in mind.")}</p>
        <ul className="gap-list">
          {snapshot.calibration_gaps.map((gap, index) => <li key={gap.pair_id}>
            <span>{t("配對", "Pair")} {String(index + 1).padStart(2, "0")}
              {gap.abs_gap !== null && <small>{t(`差距 ${gap.abs_gap} 分`, `Gap of ${gap.abs_gap} ${gap.abs_gap === 1 ? "point" : "points"}`)}</small>}</span>
            <strong className={gap.flagged ? "flagged" : ""}>
              {gap.flagged ? t("建議回顧", "Review suggested") : gap.abs_gap === null ? t("作答不足", "Incomplete") : t("無校準提示", "No review flag")}
            </strong>
          </li>)}
        </ul>
      </section>
    </div>
  </>;
}
