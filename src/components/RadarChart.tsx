import { MODULE_COPY } from "../data/knowledge";
import { MODULES, type Locale, type ModuleScore } from "../types/mtae";

const origin = { x: 150, y: 128 };
const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
function point(axis: number, distance: number) {
  const [x, y] = directions[axis] ?? directions[0];
  return [origin.x + x * distance, origin.y + y * distance] as const;
}

export function RadarChart({ scores, language }: { scores: readonly ModuleScore[]; language: Locale }) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const values = MODULES.map((module, axis) => {
    const mean = scores.find((score) => score.module === module)?.weighted_risk_mean_1_to_6;
    return mean == null ? null : point(axis, ((mean - 1) / 5) * 90);
  });
  const polygon = values.every((value) => value !== null) ? values.join(" ") : null;
  return (
    <figure className="radar">
      <svg viewBox="0 0 300 256" role="img" aria-label={t("四個模組的 1 到 6 分風險對齊均值", "Aligned means on a 1–6 scale across four modules")}>
        <title>{t("四軸雷達圖", "Four-axis radar chart")}</title>
        {[18, 36, 54, 72, 90].map((radius) => (
          <polygon key={radius} points={MODULES.map((_, index) => point(index, radius)).join(" ")} className="radar-grid" />
        ))}
        {MODULES.map((module, axis) => {
          const outside = point(axis, 110);
          const edge = point(axis, 90);
          return <g key={module}>
            <line x1={origin.x} y1={origin.y} x2={edge[0]} y2={edge[1]} className="radar-grid" />
            <text x={outside[0]} y={outside[1]} dominantBaseline="middle" textAnchor="middle">{module.at(-1)}</text>
          </g>;
        })}
        {polygon && <polygon points={polygon} className="radar-value" />}
        {values.map((value, axis) => value && <circle key={axis} cx={value[0]} cy={value[1]} r="4" className="radar-dot" />)}
      </svg>
      <figcaption>{t("對齊均值 · 1–6", "Aligned mean · 1–6")}</figcaption>
      <ul className="sr-only">
        {scores.map(({ module, weighted_risk_mean_1_to_6 }) => <li key={module}>{MODULE_COPY[module]?.short[language]} {weighted_risk_mean_1_to_6?.toFixed(2) ?? "—"}</li>)}
      </ul>
    </figure>
  );
}
