import type { Ref } from "react";
import { PILOT_DOMAINS } from "../data/mens-pilot";
import type { readMensPilotDomains } from "../engine/mens-pilot";
import type { Locale } from "../types/mtae";

const center = 160;
const outerRadius = 114;
const ticks = [1, 2, 3, 4, 5, 6];
const series = ["difficulty", "resource"] as const;
const radius = (value: number) => 18 + (value - 1) * (outerRadius - 18) / 5;
function point(axis: number, distance: number, count: number) {
  const angle = 2 * Math.PI * axis / count;
  return [center + Math.sin(angle) * distance, center - Math.cos(angle) * distance] as const;
}

export function MensPilotRadar({ readings, language, synthetic, headingRef }: {
  readings: ReturnType<typeof readMensPilotDomains>;
  language: Locale;
  synthetic: boolean;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const labels = {
    difficulty: t("困擾", "Difficulties"),
    resource: t("資源", "Resources"),
  };
  const count = readings.length;
  const traces = series.map((kind) => ({
    kind,
    points: readings.map(({ profile }, axis) => {
      const { mean } = profile[kind];
      return mean === null ? null : point(axis, radius(mean), count);
    }),
  }));

  return <section className="surface pilot-profile" aria-labelledby="pilot-profile-title">
    <div className="pilot-profile-head">
      <h1 id="pilot-profile-title" ref={headingRef} tabIndex={-1}>{t("八面向覺察剖面", "Your eight-area profile")}</h1>
      {synthetic && <span className="pilot-pill">{t("合成試答", "Synthetic example")}</span>}
    </div>
    <div className="pilot-profile-layout">
      <figure className="pilot-profile-visual">
        <svg className="pilot-profile-plot" viewBox="0 0 320 320" role="img" aria-labelledby="pilot-profile-plot-title">
          <title id="pilot-profile-plot-title">{t("困擾與資源的八軸雷達圖", "Eight-axis radar chart of difficulties and resources")}</title>
          {ticks.map((value) => <polygon key={value} className="pilot-profile-ring" points={
            readings.map((_, axis) => point(axis, radius(value), count).join(",")).join(" ")
          } />)}
          {readings.map(({ domain }, axis) => {
            const [endX, endY] = point(axis, outerRadius, count);
            const [labelX, labelY] = point(axis, 140, count);
            return <g key={domain}>
              <line x1={center} y1={center} x2={endX} y2={endY} className="pilot-profile-spoke" />
              <text className="pilot-profile-axis" x={labelX} y={labelY} textAnchor="middle" dominantBaseline="central">{axis + 1}</text>
            </g>;
          })}
          {traces.map(({ kind, points }) => <g key={kind} className={`pilot-profile-${kind}`}>
            {points.map((current, index) => {
              const next = points[(index + 1) % count];
              return current && next && <line key={index} className="pilot-profile-segment"
                x1={current[0]} y1={current[1]} x2={next[0]} y2={next[1]} />;
            })}
          </g>)}
          {[...traces].reverse().map(({ kind, points }) => <g key={kind} className={`pilot-profile-${kind}`}>
            {points.map((marker, axis) => {
              if (!marker) return null;
              const [x, y] = marker;
              return kind === "difficulty"
                ? <circle key={axis} className="pilot-profile-point" cx={x} cy={y} r={4.2} />
                : <path key={axis} className="pilot-profile-point" d={`M ${x} ${y - 7} l 7 7 -7 7 -7 -7 Z`} />;
            })}
          </g>)}
          {ticks.map((value) => {
            const [x, y] = point(0, radius(value), count);
            return <text key={value} className="pilot-profile-tick" x={x + 10} y={y} dominantBaseline="central">{value}</text>;
          })}
        </svg>
        <div className="pilot-profile-legend">
          <span><i className="pilot-profile-key difficulty" aria-hidden="true" />{labels.difficulty}</span>
          <span><i className="pilot-profile-key resource" aria-hidden="true" />{labels.resource}</span>
        </div>
        <figcaption>
          <p>{t("越靠外，代表該類敘述越符合你的近況。紫色圓點是困擾，金色菱形是資源。兩者可以同時偏高。",
            "Farther out means those statements fit your recent experience more closely. Purple circles show difficulties and gold diamonds show resources. Both can be high at the same time.")}</p>
          <p className="muted">{t("每個點是同一面向、同一類別已答題目的 1–6 選項平均。這是試行作答摘要，供自我反思。", "Each point averages the 1–6 ratings of answered items of that type within the area. This pilot summary is for self-reflection.")}</p>
        </figcaption>
      </figure>
      <div className="pilot-profile-data">
        <table aria-label={t("八面向剖面圖的數值與作答題數", "Eight-area chart values and response counts")} aria-describedby="pilot-profile-data-note">
          <thead><tr><th scope="col">{t("面向", "Area")}</th>{series.map((kind) => <th scope="col" key={kind}>{labels[kind]}</th>)}</tr></thead>
          <tbody>{readings.map(({ domain, profile }, axis) => <tr key={domain}>
            <th scope="row">
              <a href={`#reading-${domain}`}><span className="score-key">{axis + 1}</span>{PILOT_DOMAINS[domain].name[language]}</a>
            </th>
            {series.map((kind) => {
              const { mean, answered, applicable } = profile[kind];
              return <td key={kind}><strong>{mean?.toFixed(1) ?? "—"}</strong><small>{answered}/{applicable}</small></td>;
            })}
          </tr>)}</tbody>
        </table>
        <p id="pilot-profile-data-note" className="muted">{t("小字是已答／適用題數。「—」表示沒有可繪的回答。點選面向可查看解讀。",
          "Small numbers show rated/applicable items. A dash means there was no answer to plot. Select an area to read its interpretation.")}</p>
      </div>
    </div>
  </section>;
}
