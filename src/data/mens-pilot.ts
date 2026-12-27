import { S1_ITEMS } from "./s1-items.ts";
import { RED_RULE } from "../engine/scorer.ts";
import type { Bilingual, ItemId } from "../types/mtae.ts";

const bi = (zh: string, en: string): Bilingual => ({ "zh-Hant": zh, en });

export const PILOT_VERSION = "MIC36-MEN-R1";
export const PILOT_CONTEXTS = {
  UNSPECIFIED: bi("暫不填", "Prefer not to say"),
  EA: bi("東亞", "East Asia"),
  NA: bi("北美", "North America"),
  HYBRID: bi("跨文化", "Cross-cultural"),
  OTHER: bi("其他", "Other"),
} as const;
export type PilotContext = keyof typeof PILOT_CONTEXTS;

export const PILOT_DOMAINS = {
  BODY: { name: bi("身體與日常自主", "Body & everyday independence"), question: bi("哪一件你在乎的日常活動，最近需要多一點休息或實際協助？", "Which daily activity that matters to you would benefit from rest or practical help?") },
  EMOTION: { name: bi("情緒與壓力", "Emotions & stress"), question: bi("最近一次覺得壓力上來時，你最先注意到什麼？什麼真的幫到你？", "The last time stress rose, what did you notice first and what helped?") },
  ROLES: { name: bi("男性角色與求助", "Men’s roles & seeking help"), question: bi("在什麼人面前，你可以開口請人幫忙而感到自在？", "With whom do you feel comfortable asking for help?") },
  CLOSE: { name: bi("親密關係與界線", "Close relationships & boundaries"), question: bi("想起一段重要關係。什麼條件讓你比較能安心表達自己的需要？", "In a relationship that matters to you, what makes it easier to express a need safely?") },
  SOCIAL: { name: bi("社群連結與歸屬", "Social connection & belonging"), question: bi("你想增加的是見面的機會，還是能說真話的往來？", "Would more chances to meet people help, or would you prefer a connection where you can speak openly?") },
  CHANGE: { name: bi("生活轉折與資源", "Life transitions & resources"), question: bi("近來哪個變化最影響你的日常？什麼資源或節奏可以扶你一把？", "Which change has affected your daily life most, and what resource or routine might help you through it?") },
  MEANING: { name: bi("生命意義與精神安頓", "Meaning & spiritual grounding"), question: bi("最近有哪一刻讓你覺得生活值得投入？那一刻對你有什麼意義？", "What recent moment felt worth showing up for, and what did it mean to you?") },
  CARE: { name: bi("照顧、互惠與傳承", "Care, reciprocity & contribution"), question: bi("哪一份照顧或貢獻讓你感到有意義？你想怎樣安排份量？", "What act of care or contribution feels meaningful, and what amount feels sustainable?") },
} as const;
export type PilotDomain = keyof typeof PILOT_DOMAINS;
export const PILOT_DOMAIN_KEYS = Object.keys(PILOT_DOMAINS) as PilotDomain[];

export const PILOT_CONCEPTS = {
  "BODY-FUNCTION": {
    label: bi("活動功能與環境支持", "Functional ability and support"),
    claim: bi("WHO 的健康老化架構以能否做自己重視的事情理解功能，並考慮環境支持。中國 65 歲以上樣本的研究另外發現，睡眠長度與日常活動受限有關聯。", "WHO defines functional ability around doing what you value in a supportive environment. A Chinese study of adults aged 65 and older separately found an association between sleep duration and functional limitations."),
    application: bi("把身體的感受、當下做得到的事，以及休息與協助分開看。", "Look separately at how your body feels, which activities you can do, and what rest or help is available."),
    sources: [
      { label: "WHO · Healthy ageing and functional ability", url: "https://www.who.int/news-room/questions-and-answers/item/healthy-ageing-and-functional-ability" },
      { label: "Luo et al. (2024) · CHARLS / JMIR Aging", url: "https://aging.jmir.org/2024/1/e53548" },
    ],
  },
  "EMOTION-RESPONSE": {
    label: bi("壓力表達與調適線索", "Distress expression and regulation"),
    claim: bi("男性求助研究指出，某些角色規範會影響壓力的表達。中國中老年追蹤資料顯示，情緒症狀會沿不同軌跡變化。", "Research on men’s help-seeking links some role expectations to how distress is expressed. Longitudinal data from middle-aged and older Chinese adults show different trajectories of emotional symptoms."),
    application: bi("回看察覺壓力的時刻與當時的應對方式。合併敘述只反映整題的選擇，個別症狀仍要分開理解。", "Revisit when you notice stress and how you respond. A rating on a bundled statement applies to the statement as a whole."),
    sources: [
      { label: "Seidler et al. (2016) · Systematic review", url: "https://pubmed.ncbi.nlm.nih.gov/27664823/" },
      { label: "Fang et al. (2025) · CHARLS", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12265113/" },
    ],
  },
  "EMOTION-REFLECTION": {
    label: bi("受指正時的反應", "Responses to feedback"),
    claim: bi("榮格的陰影概念提供一種觀察角度，讓人留意自己平常不易察覺的反應。", "Jung’s concept of the shadow offers a way to examine reactions that are harder to notice in oneself."),
    application: bi("答題時想到的那次指正，適合分辨當時的直覺反應與事後的感受。", "The feedback you had in mind offers a chance to distinguish your immediate reaction from how you felt afterward."),
    sources: [{ label: "Jung · Aion, ch. II, “The Shadow”", url: "https://www.jstor.org/stable/j.ctt5hhqh6" }],
  },
  "MEN-HELP": {
    label: bi("角色期待、開口與支援", "Role expectations, disclosure and support"),
    claim: bi("性別角色衝突研究關注情緒表達受到哪些規範限制。男性氣質研究把這些規範放回具體社會情境。湖州流動長者的調查也區分了向身邊人求助與使用專業服務。", "Gender role conflict research examines restricted emotional expression. Masculinity research places such expectations in their social settings. A survey of older migrants in Huzhou also distinguished informal help-seeking from using professional services."),
    application: bi("回看片刻時，分別問自己擔心別人怎麼看、願意向誰開口，以及哪種協助實際可取得。", "For a particular moment, consider how you feared being seen, whom you could ask, and what help was actually accessible."),
    sources: [
      { label: "O’Neil · UConn Gender Role Conflict framework", url: "https://james-oneil.scholar.uconn.edu/operational-definition-of-grc/" },
      { label: "Connell & Messerschmidt (2005) · Hegemonic Masculinity", url: "https://doi.org/10.1177/0891243205278639" },
      { label: "Li et al. · Older migrants in Huzhou", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12827576/" },
    ],
  },
  "EA-FACE": {
    label: bi("體面與關係義務", "Face and relational obligations"),
    claim: bi("黃光國的人情與面子模型把互惠、親疏與地位放在具體的人際關係中理解。", "Hwang’s face and favor model examines reciprocity, relational closeness and status within specific relationships."),
    application: bi("這題把體面放進一個具體場景。可以想想身體代價與關係期待各是什麼。", "The item puts face in a specific setting. Consider the physical cost and the relationship expectations separately."),
    sources: [{ label: "Hwang (1987) · Face and Favor", url: "https://doi.org/10.1086/228588" }],
  },
  "CLOSE-REPAIR": {
    label: bi("可談的支持與關係修復", "Support you can talk about and repair"),
    claim: bi("中國中老年追蹤研究發現，婚姻品質與情緒困擾隨時間有關聯。美國高齡夫妻研究也觀察到日常社交、伴侶關係品質與情緒福祉的關聯。", "Chinese longitudinal research found associations over time between marital quality and emotional distress. A U.S. study of couples in their eighties also linked daily social contact, relationship quality and emotional well-being."),
    application: bi("問卷讓你從自己重視的人際關係回看能否坦談，以及摩擦後是否有機會修復。", "The pilot uses a relationship that matters to you to consider whether candid conversations and repair after friction are possible."),
    sources: [
      { label: "Fang et al. (2025) · CHARLS marital quality study", url: "https://doi.org/10.3389/fpsyg.2025.1389801" },
      { label: "Waldinger & Schulz (2010) · Harvard Study of Adult Development", url: "https://doi.org/10.1037/a0019087" },
    ],
  },
  "CLOSE-BOUNDARY": {
    label: bi("身體親密與界線", "Physical intimacy and boundaries"),
    claim: bi("中國 SWELL 調查在 50 歲以上樣本中觀察到，較容易與伴侶談性的人，較常回報性生活滿意。", "In the Chinese SWELL survey of adults aged 50 and older, people who found it easier to discuss sex with partners more often reported sexual satisfaction."),
    application: bi("此題留給當下覺得相關的人，讓你回看是否能說出自己的界線。", "This optional item asks whether you can express a boundary if physical intimacy is relevant to you."),
    sources: [{ label: "Wang et al. (2023) · SWELL", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10624984/" }],
  },
  "SOCIAL-TIES": {
    label: bi("人際往來、孤單感與歸屬", "Contact, loneliness and belonging"),
    claim: bi("中國中老年追蹤研究把客觀社會孤立與主觀孤單分開測量，並在男性樣本中分別分析。", "A Chinese longitudinal study measured objective social isolation and subjective loneliness separately and analyzed them separately in men."),
    application: bi("可以分別留意往來的機會、是否感到被理解，以及自己想增加哪一種連結。", "Consider opportunities for contact, feeling understood, and what kind of connection you would like more of."),
    sources: [{ label: "Zhao et al. (2025) · CHARLS", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12273031/" }],
  },
  "SOCIAL-ACTIVITY": {
    label: bi("與同輩一起做事", "Shared activities with peers"),
    claim: bi("Men’s Sheds 系統回顧在共同參與實務活動的場所觀察到社交連結與福祉的線索。納入研究的方法與品質各異。", "A systematic review of Men’s Sheds reports links between social connection and well-being in places for shared practical activity. Study methods and quality varied."),
    application: bi("把想增加的活動機會想具體一點。可以從自己願意參加的事情和頻率出發。", "Think of an activity you might want to do with peers and how often you would enjoy taking part."),
    sources: [{ label: "Foettinger et al. (2022) · Men’s Sheds review", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8928410/" }],
  },
  "CHANGE-ROLE": {
    label: bi("角色轉折與生活節奏", "Role transitions and everyday routines"),
    claim: bi("中國退休研究在所分析樣本中，未觀察到退休對整體身心結果有明確影響，分組估計也有差異。日本高齡者研究則觀察到，退休前後的心理健康變化與社會參與情況有關。", "A Chinese retirement study found no clear overall effect on physical or mental health outcomes in its sample, and subgroup estimates varied. A Japanese study associated changes around retirement with patterns of social participation."),
    application: bi("從本人確實經歷的變化出發，回看有沒有日常節奏和可以取得的資源。", "Start with a transition you actually experienced, then consider your routines and what resources are available."),
    sources: [
      { label: "Wang et al. (2024) · CHARLS retirement study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11520119/" },
      { label: "Shiba et al. (2017) · Retirement and social participation in Japan", url: "https://pubmed.ncbi.nlm.nih.gov/28558670/" },
    ],
  },
  "CHANGE-ADAPT": {
    label: bi("更換做法與轉折後回看", "Adapting methods and reviewing transitions"),
    claim: bi("選擇、最佳化與補償模型關注如何在條件變化時重新安排資源，或用替代手段維持重要的目標。", "The selection, optimization and compensation model considers how people rearrange resources or find alternative means when conditions change."),
    application: bi("分開問你想留住什麼，以及達到那件事的方法能不能改。", "Distinguish what you want to keep from how you might reach it differently."),
    sources: [{ label: "Freund & Baltes (1998) · Selection, optimization, compensation", url: "https://pubmed.ncbi.nlm.nih.gov/9883454/" }],
  },
  "CHANGE-SETBACK": {
    label: bi("挫折後的調適方式", "Coping after setbacks"),
    claim: bi("Vaillant 的成人發展研究把幽默列為在壓力下可能使用的調適方式之一。", "Vaillant’s adult development work included humor as one way people may adapt under pressure."),
    application: bi("用自己想到的一次挫折，分辨題目裡提到的行動與自嘲，哪一項比較貼近你的做法。", "Recall one setback and consider whether action, self-humor, or both better describe your response."),
    sources: [{ label: "Vaillant (2000) · Adaptive Mental Mechanisms", url: "https://pubmed.ncbi.nlm.nih.gov/11392869/" }],
  },
  "MEANING-ROLE": {
    label: bi("外在角色與內在需要", "Social roles and personal needs"),
    claim: bi("榮格的人格面具理論提供一個分辨社會角色與較廣泛自我經驗的角度。", "Jung’s persona offers a theoretical lens for distinguishing social roles from wider experiences of self."),
    application: bi("把在乎的事和別人期待自己做的事各寫一句，再看看它們在哪裡重疊。", "Name one thing you value and one thing others expect of you, then look for overlap."),
    sources: [{ label: "Jung · Two Essays on Analytical Psychology", url: "https://iaap.org/resources/academic-resources/collected-works-abstracts/volume-7-two-essays-analytical-psychology/" }],
  },
  "MEANING-PRIORITIES": {
    label: bi("時間感與有意義的目標", "Time horizons and meaningful goals"),
    claim: bi("社會情緒選擇理論提出，當人感到時間有限，會更重視有情感意義的目標。", "Socioemotional selectivity theory proposes that emotionally meaningful goals take priority when time feels limited."),
    application: bi("想想你此刻希望把時間留給哪段關係或哪件有意義的事，以及這個取捨對你是否合適。", "Consider which relationship or meaningful pursuit you want to give time to now and whether that priority fits your life."),
    sources: [{ label: "Carstensen, Isaacowitz & Charles (1999) · Socioemotional selectivity theory", url: "https://pubmed.ncbi.nlm.nih.gov/10199217/" }],
  },
  "MEANING-GROUND": {
    label: bi("意義、信念與安頓", "Meaning, belief and grounding"),
    claim: bi("中國慢病長者的便利樣本中，意義與目的被列為較突出的靈性需要。", "A convenience sample of older adults with chronic illness in China reported meaning and purpose among their more prominent spiritual needs."),
    application: bi("依自己的理解察看什麼讓你安定。有些人從信仰得到支撐，也有人從人際關係、自然或日常實踐得到意義。", "Consider what helps you feel grounded in your own terms. Faith, relationships, nature and everyday practices are possible sources."),
    sources: [{ label: "Cheng et al. · Spiritual needs in China", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12751557/" }],
  },
  "CARE-RECIPROCITY": {
    label: bi("照顧份量、互惠與貢獻", "Care responsibilities, reciprocity and contribution"),
    claim: bi("中國祖輩照顧研究顯示，照顧強度、城鄉和性別都會影響如何理解照顧與情緒的關聯。", "Chinese research on grandchild care shows why caregiving intensity, rural or urban residence, and gender matter when interpreting its association with mood."),
    application: bi("可以把想給予的貢獻、目前承擔的份量、照顧的選擇權和自己也能得到的支持分開談。", "Distinguish the contribution you want to make, the load you currently carry, how much choice you have, and the support you can receive."),
    sources: [
      { label: "Hong et al. (2023) · Grandchild care in CHARLS", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10435994/" },
      { label: "Ren et al. (2022) · Filial piety and generativity", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9021826/" },
    ],
  },
} as const;
export type PilotConcept = keyof typeof PILOT_CONCEPTS;
export type PilotDirection = "difficulty" | "resource" | "context";

export interface PilotItem {
  readonly item_id: ItemId;
  readonly domain: PilotDomain;
  readonly concept: PilotConcept;
  readonly direction: PilotDirection;
  readonly prompt: Bilingual;
  readonly notApplicable?: true;
}

function fresh(domain: PilotDomain, id: ItemId, concept: PilotConcept, direction: PilotDirection, zh: string, en: string, optional = false): PilotItem {
  return { item_id: id, domain, concept, direction, prompt: bi(zh, en), ...(optional && { notApplicable: true }) };
}

function anchor(domain: PilotDomain, id: ItemId, concept: PilotConcept, direction: PilotDirection): PilotItem {
  const item = S1_ITEMS.find(({ item_id }) => item_id === id);
  if (!item) throw new Error(`Missing pilot anchor: ${id}`);
  return { item_id: id, domain, concept, direction, prompt: item.prompt };
}

export const MENS_PILOT_ITEMS: readonly PilotItem[] = Object.freeze([
  fresh("BODY", "S1_MR1_BODY_01", "BODY-FUNCTION", "difficulty", "起床時，我常覺得睡了一晚卻還沒有恢復精神。", "I often wake up feeling that a night's sleep has not restored my energy."),
  fresh("BODY", "S1_MR1_BODY_02", "BODY-FUNCTION", "difficulty", "身體不適曾妨礙我做自己在乎的日常活動。", "Physical discomfort has kept me from a daily activity that matters to me."),
  fresh("BODY", "S1_MR1_BODY_03", "BODY-FUNCTION", "resource", "我能以適合自己的步調完成重要的日常活動。", "I can do the daily activities that matter to me at a pace that suits me."),
  fresh("BODY", "S1_MR1_BODY_04", "BODY-FUNCTION", "resource", "我能為恢復體力留出休息時間。", "I can make time to rest and recover my energy."),

  anchor("EMOTION", RED_RULE.primary, "EMOTION-RESPONSE", "difficulty"),
  anchor("EMOTION", "S1_SCH05_02", "EMOTION-RESPONSE", "difficulty"),
  anchor("EMOTION", "S1_SCH01_01", "EMOTION-REFLECTION", "difficulty"),
  fresh("EMOTION", "S1_MR1_EMOTION_04", "EMOTION-RESPONSE", "resource", "我能察覺自己什麼時候開始緊繃。", "I can notice when I start to feel tense."),
  fresh("EMOTION", "S1_MR1_EMOTION_05", "EMOTION-RESPONSE", "resource", "情緒很強烈時，我有辦法先讓自己緩下來。", "When an emotion feels intense, I have a way to slow myself down first."),

  anchor("ROLES", "S1_SCH04_01", "MEN-HELP", "difficulty"),
  anchor("ROLES", "S1_SCH08_01", "EA-FACE", "difficulty"),
  fresh("ROLES", "S1_MR1_ROLES_03", "MEN-HELP", "difficulty", "我擔心別人會因為我主動求助而看輕我。", "I worry that others will think less of me if I ask for help first."),
  fresh("ROLES", "S1_MR1_ROLES_04", "MEN-HELP", "resource", "遇到困難時，我能向信任的人說出一件需要幫忙的事。", "When I am struggling, I can tell someone I trust one specific thing I need help with."),
  fresh("ROLES", "S1_MR1_ROLES_05", "MEN-HELP", "resource", "需要外界的支援時，我知道自己可以去哪裡找。", "If I need outside support, I know where I could look for it."),

  anchor("CLOSE", "S1_SCH02_01", "CLOSE-REPAIR", "difficulty"),
  anchor("CLOSE", "S1_SCH05_03", "CLOSE-REPAIR", "difficulty"),
  fresh("CLOSE", "S1_MR1_CLOSE_03", "CLOSE-REPAIR", "resource", "和重要的人發生摩擦後，我通常能找到機會再談這件事。", "After friction with someone important to me, I can usually find a chance to talk about it again."),
  fresh("CLOSE", "S1_MR1_CLOSE_04", "CLOSE-BOUNDARY", "resource", "和別人身體親近時，我能說出自己的界線。", "When I am physically close with someone, I can express my boundaries.", true),

  fresh("SOCIAL", "S1_MR1_SOCIAL_01", "SOCIAL-TIES", "difficulty", "即使身邊有人，我仍常感到孤單。", "I often feel lonely even when other people are around."),
  fresh("SOCIAL", "S1_MR1_SOCIAL_02", "SOCIAL-TIES", "resource", "在職務或照顧責任以外，我有定期往來的人。", "Outside work or caregiving obligations, there are people I keep in regular contact with."),
  fresh("SOCIAL", "S1_MR1_SOCIAL_03", "SOCIAL-TIES", "resource", "我生活中有讓我感到歸屬的群體或地方。", "There is a group or place in my life where I feel I belong."),
  fresh("SOCIAL", "S1_MR1_SOCIAL_04", "SOCIAL-ACTIVITY", "context", "我想增加和同輩一起參與活動的機會。", "I would like more opportunities to take part in activities with peers."),

  anchor("CHANGE", "S1_SCH02_02", "CHANGE-SETBACK", "resource"),
  anchor("CHANGE", "S1_SCH07_05", "CHANGE-ADAPT", "difficulty"),
  fresh("CHANGE", "S1_MR1_CHANGE_03", "CHANGE-ROLE", "resource", "生活角色改變後，我能逐步建立新的日常節奏。", "After a change in my role, I can gradually find a new everyday rhythm.", true),
  fresh("CHANGE", "S1_MR1_CHANGE_04", "CHANGE-ADAPT", "resource", "原來的做法行不通時，我能試一個不同的方法。", "When my usual approach stops working, I can try a different one."),
  fresh("CHANGE", "S1_MR1_CHANGE_05", "CHANGE-ROLE", "difficulty", "最近的生活轉折讓我少了原本可以依靠的支援。", "A recent life transition has reduced the support I used to rely on.", true),

  anchor("MEANING", "S1_SCH01_02", "MEANING-ROLE", "resource"),
  fresh("MEANING", "S1_MR1_MEANING_02", "MEANING-GROUND", "resource", "我每天做的事裡，有些讓我感到生活是值得投入的。", "Some things I do day to day make life feel worth engaging in."),
  fresh("MEANING", "S1_MR1_MEANING_03", "MEANING-PRIORITIES", "context", "我還在摸索這個人生階段有哪些事值得先投入。", "I am still exploring what is worth prioritizing at this stage of life."),
  fresh("MEANING", "S1_MR1_MEANING_04", "MEANING-GROUND", "resource", "我有一種可以讓自己安定下來的做法。", "I have a practice that helps me feel grounded."),

  fresh("CARE", "S1_MR1_CARE_01", "CARE-RECIPROCITY", "resource", "我能為自己承擔的照顧責任設定界線。", "I can set limits on the caregiving responsibilities I take on.", true),
  fresh("CARE", "S1_MR1_CARE_02", "CARE-RECIPROCITY", "difficulty", "照顧責任讓我難以留出自己的休息時間。", "Caregiving responsibilities make it hard to set aside time for my own rest.", true),
  fresh("CARE", "S1_MR1_CARE_03", "CARE-RECIPROCITY", "resource", "需要分擔責任時，我能跟有關的人一起商量。", "When a responsibility needs to be shared, I can discuss it with the people involved.", true),
  fresh("CARE", "S1_MR1_CARE_04", "CARE-RECIPROCITY", "resource", "我有機會把經驗分享給我想幫助的人。", "I have opportunities to share my experience with people I want to help."),
  fresh("CARE", "S1_MR1_CARE_05", "CARE-RECIPROCITY", "context", "我想在這個人生階段保留一種自己願意的貢獻方式。", "At this stage of life, I want to keep a way of contributing that I choose for myself."),
]);

const itemIds = MENS_PILOT_ITEMS.map(({ item_id }) => item_id);
if (itemIds.length !== 36 || new Set(itemIds).size !== itemIds.length) throw new Error("The men’s pilot needs 36 unique items.");

export async function buildMensPilotManifest() {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(MENS_PILOT_ITEMS)));
  return {
    version: PILOT_VERSION,
    item_count: MENS_PILOT_ITEMS.length,
    domain_count: PILOT_DOMAIN_KEYS.length,
    psychometric_status: "pilot_provisional" as const,
    checksum_sha256: Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(""),
  } as const;
}
