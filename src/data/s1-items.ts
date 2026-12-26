import { CALIBRATION_PAIRS, RED_RULE } from "./knowledge";
import { LOCALES, MODULES, type Bilingual, type InstrumentManifest, type ItemId, type ModuleId, type S1Item } from "../types/mtae";

type DemoRow = readonly [ItemId, S1Item["school"], boolean, S1Item["polarity"], string, string];

// Synthetic interaction fixtures. Only the IDs named in the submitted rules are carried over.
const demoRows: Record<ModuleId, readonly DemoRow[]> = {
  MOD_A: [
    ["S1_SCH04_01", "SCH_04_GRC_PARADIGM", false, "risk_factor", "即使感到吃力，我也習慣讓身邊的人覺得我能獨自處理。", "Even when I am struggling, I tend to let people think I can handle things alone."],
    ["S1_DEMO_A02", "SCH_04_GRC_PARADIGM", true, "risk_factor", "我可以讓信任的人看見我不確定的一面。", "I can let someone I trust see when I feel unsure."],
    ["S1_DEMO_A03", "SCH_06_HEGEMONIC_MASCULINITY", false, "risk_factor", "我常用自己能承擔多少來衡量自身價值。", "I often measure my worth by how much I can take on."],
    ["S1_DEMO_A04", "SCH_06_HEGEMONIC_MASCULINITY", true, "risk_factor", "需要協助時，我能開口提出具體請求。", "When I need help, I can make a specific request."],
    ["S1_DEMO_A05", "SCH_08_EA_INDIGENOUS", false, "risk_factor", "家人的期待和我的需要不同時，我很難說出自己的需要。", "When family expectations differ from my needs, I find it hard to name those needs."],
    ["S1_SCH08_01", "SCH_08_EA_INDIGENOUS", false, "risk_factor", "需要支持時，我會擔心給家人添麻煩。", "When I need support, I worry about burdening my family."],
    ["S1_DEMO_A07", "SCH_08_EA_INDIGENOUS", true, "risk_factor", "我能和家人討論哪些責任可以一起分擔。", "I can talk with family about which responsibilities we could share."],
    ["S1_DEMO_A08", "SCH_06_HEGEMONIC_MASCULINITY", false, "risk_factor", "當我無法扮演可靠的角色時，我很難安心休息。", "I find it hard to rest when I cannot be the dependable one."],
    ["S1_DEMO_A09", "SCH_04_GRC_PARADIGM", true, "risk_factor", "即使被倚賴，我仍能說明自己目前的界線。", "Even when others rely on me, I can explain my current limits."],
  ],
  MOD_B: [
    ["S1_SCH05_01", "SCH_05_COVERT_DEPRESSION", false, "risk_factor", "當壓力逐漸累積時，我很難找到可以安心說話的人。", "When pressure builds, I find it hard to find someone I feel safe talking to."],
    ["S1_SCH05_02", "SCH_05_COVERT_DEPRESSION", false, "risk_factor", "我有時會用忙碌填滿原本能休息的時間。", "I sometimes fill time I could use to rest by keeping busy."],
    ["S1_SCH05_03", "SCH_05_COVERT_DEPRESSION", false, "risk_factor", "我感到耗盡時，通常會先把感受擱在一旁。", "When I feel depleted, I usually set those feelings aside."],
    ["S1_SCH02_01", "SCH_02_HARVARD_ADULT_DEV", false, "risk_factor", "生活有重大變動時，我常獨自面對。", "When life changes significantly, I often face it alone."],
    ["S1_SCH02_02", "SCH_02_HARVARD_ADULT_DEV", false, "protective_factor", "我能定期和讓我感到自在的人保持聯繫。", "I can stay in regular touch with people I feel at ease with."],
    ["S1_DEMO_B06", "SCH_09_JAPAN_AGING", true, "risk_factor", "日常角色改變之後，我仍能找到與人相聚的機會。", "When my daily roles change, I can still find opportunities to spend time with others."],
    ["S1_DEMO_B07", "SCH_09_JAPAN_AGING", true, "risk_factor", "我能察覺自己何時需要放慢步調。", "I can notice when I need to slow down."],
    ["S1_DEMO_B08", "SCH_02_HARVARD_ADULT_DEV", true, "risk_factor", "我會主動安排時間與在意的人見面。", "I set aside time to see people I care about."],
    ["S1_DEMO_B09", "SCH_05_COVERT_DEPRESSION", false, "risk_factor", "最近我常在忙完一天後仍覺得肩上有重擔。", "Lately, I often still feel weighed down at the end of a busy day."],
  ],
  MOD_C: [
    ["S1_SCH01_01", "SCH_01_JUNG_ARCHETYPE", true, "risk_factor", "我願意看看自己平常不太想面對的感受。", "I am willing to look at feelings I usually avoid."],
    ["S1_SCH01_02", "SCH_01_JUNG_ARCHETYPE", false, "protective_factor", "我能把人生轉折當作重新理解自己的機會。", "I can use a turning point to understand myself differently."],
    ["S1_DEMO_C03", "SCH_01_JUNG_ARCHETYPE", true, "risk_factor", "我能以好奇心面對自己反應強烈的時刻。", "I can bring curiosity to moments when I react strongly."],
    ["S1_DEMO_C04", "SCH_01_JUNG_ARCHETYPE", false, "risk_factor", "我的角色改變時，我很難想像新的生活方向。", "When my role changes, I find it hard to imagine a new direction."],
    ["S1_DEMO_C05", "SCH_03_STANFORD_SST", false, "protective_factor", "我願意把時間留給對我有意義的關係。", "I am willing to make time for relationships that matter to me."],
    ["S1_DEMO_C06", "SCH_03_STANFORD_SST", true, "risk_factor", "我能分辨哪些期待仍值得我投入。", "I can distinguish which expectations are still worth my effort."],
    ["S1_DEMO_C07", "SCH_01_JUNG_ARCHETYPE", false, "risk_factor", "我很難把不同人生階段的自己連在一起理解。", "I find it hard to connect who I have been at different stages of my life."],
    ["S1_DEMO_C08", "SCH_03_STANFORD_SST", false, "protective_factor", "我會定期察看目前的做法是否符合自己的價值。", "I revisit whether the way I spend my time reflects my values."],
    ["S1_DEMO_C09", "SCH_01_JUNG_ARCHETYPE", true, "risk_factor", "我能接受自己同時有互相矛盾的感受。", "I can accept having conflicting feelings at the same time."],
  ],
  MOD_D: [
    ["S1_SCH07_05", "SCH_07_GERMAN_SOC", false, "protective_factor", "面對改變時，我能選擇一個今天可以嘗試的小步驟。", "When facing change, I can choose one small step to try today."],
    ["S1_DEMO_D02", "SCH_07_GERMAN_SOC", true, "risk_factor", "原本的做法不再適用時，我能調整我的計畫。", "When my usual approach stops working, I can adapt my plan."],
    ["S1_DEMO_D03", "SCH_10_MENS_SHEDS", false, "protective_factor", "我願意在共同動手做事時認識新朋友。", "I am open to meeting new people through shared practical activities."],
    ["S1_DEMO_D04", "SCH_07_GERMAN_SOC", false, "risk_factor", "事情太多時，我很難決定先做哪一件。", "When there is too much to do, I find it hard to choose what comes first."],
    ["S1_DEMO_D05", "SCH_10_MENS_SHEDS", true, "risk_factor", "我能找到機會和他人交換實際技能。", "I can find opportunities to share practical skills with others."],
    ["S1_DEMO_D06", "SCH_07_GERMAN_SOC", false, "protective_factor", "我會在需要時改用更適合自己的工具。", "When I need to, I switch to tools better suited to me."],
    ["S1_DEMO_D07", "SCH_10_MENS_SHEDS", false, "protective_factor", "我知道有哪些地方能讓我參與社區活動。", "I know where I could take part in community activities."],
    ["S1_DEMO_D08", "SCH_07_GERMAN_SOC", false, "risk_factor", "當時間有限時，我仍試著維持所有原有的承諾。", "When time is limited, I still try to keep every existing commitment."],
    ["S1_DEMO_D09", "SCH_10_MENS_SHEDS", true, "risk_factor", "我能透過定期參與小組活動維持與人的連結。", "I can stay connected with others through a regular group activity."],
  ],
};

const demoItems = MODULES.flatMap((module): S1Item[] =>
  demoRows[module].map(([id, school, reverse_scored, polarity, zh, en]) => ({
    id, module, school, reverse_scored, polarity, weight: 1, prompt: { "zh-Hant": zh, en },
  })),
);

export function validateItemBank(value: unknown): asserts value is readonly S1Item[] {
  if (!Array.isArray(value) || value.length !== 36) throw new Error("The item bank must contain 36 items.");
  const ids = new Set<string>();
  const moduleCounts = new Map<ModuleId, number>();
  let reverseCount = 0;

  for (const item of value) {
    if (!item || typeof item.id !== "string" || !/^S1_[A-Z0-9_]+$/.test(item.id) || ids.has(item.id) ||
      !MODULES.includes(item.module) || typeof item.school !== "string" || !/^SCH_(0[1-9]|10)_[A-Z0-9_]+$/.test(item.school) ||
      typeof item.reverse_scored !== "boolean" || !["risk_factor", "protective_factor"].includes(item.polarity) ||
      !Number.isFinite(item.weight) || item.weight <= 0 ||
      !LOCALES.every((language) => typeof item.prompt?.[language] === "string" && item.prompt[language].trim())) {
      throw new Error(`Invalid item bank entry: ${String(item?.id)}`);
    }
    ids.add(item.id);
    moduleCounts.set(item.module, (moduleCounts.get(item.module) ?? 0) + 1);
    reverseCount += Number(item.reverse_scored);
  }
  const governedIds = [RED_RULE.primary, ...RED_RULE.corroboration.map(({ item }) => item),
    ...CALIBRATION_PAIRS.flatMap(({ items }) => items)];
  if (reverseCount !== 14 || !MODULES.every((module) => moduleCounts.get(module) === 9) ||
    !governedIds.every((id) => ids.has(id))) {
    throw new Error("The bank must preserve module quotas, 14 reverse keys and all governed item IDs.");
  }
}

const authorizedImports = import.meta.glob<unknown>("./s1-authoritative.json", { eager: true, import: "default" });
const authorizedItems = authorizedImports["./s1-authoritative.json"];
const items = authorizedItems ?? demoItems;
validateItemBank(items);
if (authorizedItems !== undefined && items.some((item) => item.id.startsWith("S1_DEMO_"))) {
  throw new Error("An authorized bank cannot include synthetic IDs.");
}

export const S1_ITEMS = Object.freeze(items.map((item) => Object.freeze({ ...item, prompt: Object.freeze({ ...item.prompt }) })));
export const ITEM_BANK_SOURCE = authorizedItems === undefined ? "synthetic_demo" : "authorized";
export const ITEM_BANK_VERSION = ITEM_BANK_SOURCE === "authorized" ? "S1-36-v2.0.0" : "S1-36-v2.0.0-DEMO";

export async function buildInstrumentManifest(): Promise<InstrumentManifest> {
  const canonicalItems = S1_ITEMS.map(({ id, module, school, polarity, reverse_scored, weight, prompt }) => ({
    id, module, school, polarity, reverse_scored, weight,
    prompt: { "zh-Hant": prompt["zh-Hant"], en: prompt.en } satisfies Bilingual,
  }));
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(canonicalItems)));
  return {
    item_bank_version: ITEM_BANK_VERSION,
    checksum_sha256: Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(""),
    psychometric_status: "pilot_provisional",
    invariance_notes: "EA/WM/HYBRID config invariance pending empirical cohort",
    item_bank_source: ITEM_BANK_SOURCE,
  };
}
