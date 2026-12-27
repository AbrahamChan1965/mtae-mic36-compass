import type { Locale } from "../types/mtae";

export function HumanSupport({ language }: { language: Locale }) {
  const zh = language === "zh-Hant";
  return (
    <div className="human-support">
      <p>{zh
        ? "若你或他人正面臨立即危險，請立即聯絡當地緊急服務或前往最近的急診。"
        : "If you or someone else is in immediate danger, contact local emergency services or go to the nearest emergency department now."}</p>
      <p>{zh
        ? "你也可以請信任的人陪你，並聯絡所在地的危機支援或合格的專業人員。"
        : "You can also ask someone you trust to stay with you and contact a local crisis service or qualified professional."}</p>
      <p>{zh ? "若你人在美國或其領地，可聯絡 " : "In the United States and its territories, you can contact "}
        <a href="https://988lifeline.org?oai_link_source=model_response_hotline">988 Suicide &amp; Crisis Lifeline</a>{zh ? "。" : "."}</p>
    </div>
  );
}
