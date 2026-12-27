import type { Ref } from "react";
import { HumanSupport } from "./HumanSupport";
import { STAGE_COPY } from "../data/knowledge";
import { canAccessStage } from "../engine/scorer";
import { DOWNSTREAM_STAGES, type Locale, type ProReadySnapshotV2 } from "../types/mtae";

export function FunnelLockBanner({ audit, language, headingRef }: {
  audit: ProReadySnapshotV2["safety_audit"];
  language: Locale;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const red = audit.safety_state === "RED_LOCKED";
  const humanReview = audit.route === "human_review";
  const guarded = audit.unaddressed_crisis || audit.unaddressed_relational_rupture;
  const title = red ? t("先取得支持", "Pause and seek support")
    : audit.safety_state === "AMBER" ? t("值得再看一看", "Take a second look")
      : t("繼續自我反思", "Continue reflecting");
  return (
    <section className={`safety-banner safety-${audit.safety_state.toLowerCase()}`} aria-labelledby="safety-title">
      <div>
        <span className="eyebrow safety-status"><i aria-hidden="true" />{audit.safety_state}</span>
        <h2 id="safety-title" ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{title}</h2>
        {red ? <>
          <p>{t("S2 至 S4 已暫停。請先聯絡你信任的人與合格的專業人員，安排由真人協助檢視目前的處境。你可以自行選擇是否分享這份快照。", "Stages S2–S4 are paused. Reach out to someone you trust and a qualified professional for a human review of your situation. You can choose whether to share your snapshot.")}</p>
        </> : humanReview && guarded ? (
          <p>{t("建議先和你信任的人或合格的專業人員談談目前的處境。S3、S4 與 MOD_E 會暫停，直到危機或關係破裂獲得處理。", "Talk with someone you trust or a qualified professional about your current situation. S3, S4 and MOD_E are paused while the crisis or rupture remains unresolved.")}</p>
        ) : humanReview ? (
          <p>{t("你可以和信任的人或合適的專業人員一起回看讓你在意的答案。", "Consider talking with someone you trust or a qualified professional about any responses that concern you.")}</p>
        ) : audit.route === "s2_scenario_calibration_review" ? (
          <p>{t("不同情境可能引出不同答案。可在 S2 與同儕一起回看這些情境。", "Different situations can bring out different answers. Peer dialogue in S2 can help you revisit those situations.")}</p>
        ) : audit.safety_state === "AMBER" ? (
          <p>{t("請查看作答品質提示，並保留情境脈絡來理解結果。", "Review the response quality notes and keep the circumstances of your answers in view.")}</p>
        ) : (
          <p>{t("留意哪些結果呼應你的近況，作為日後反思或對話的起點。", "Notice what resonates with your current experience and use it as a starting point for reflection or conversation.")}</p>
        )}
        {(red || audit.unaddressed_crisis || audit.amber_flags.some(({ source }) => source === "uncorroborated_primary")) &&
          <HumanSupport language={language} />}
      </div>
      <div className="roadmap">
        <h3>{t("後續階段", "Later stages")}</h3>
        <ul>
          {DOWNSTREAM_STAGES.map((stage) => {
            const allowed = canAccessStage(audit, stage);
            return <li key={stage}>
              <span className="stage-id">{stage}</span>
              <span>{STAGE_COPY[stage]?.[language]}</span>
              <span className={allowed ? "route-status" : "route-status locked"}>
                {allowed ? t("路徑預覽", "Roadmap") : t("已鎖定", "Locked")}
              </span>
            </li>;
          })}
        </ul>
        <p className="roadmap-note">
          {t("進入 S3、S4 或 MOD_E 前，須先處理仍在發生的危機或關係破裂。", "Unresolved crises or relationship ruptures must be addressed before S3, S4 or MOD_E.")}
        </p>
      </div>
    </section>
  );
}
