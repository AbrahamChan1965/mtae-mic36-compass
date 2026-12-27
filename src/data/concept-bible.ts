import type { Bilingual, ItemId, S1Item } from "../types/mtae.ts";

export const CONCEPT_BIBLE_VERSION = "MIC36-CB-1.0.0";

const bi = (zh: string, en: string): Bilingual => ({ "zh-Hant": zh, en });

export const READING_GUIDE = {
  title: bi("觀念解說手冊", "Concept Bible"),
  overview: bi(
    "這份手冊連接 MIC-36 原題、概念代碼與可查閱的文獻。每個概念列出文獻觀點，以及它在本問卷中可用來理解哪些回答。",
    "This handbook connects the original MIC-36 items, concept codes and published sources. Each concept explains the source's claim and which responses MIC-36 uses it to discuss.",
  ),
  scope: bi(
    "理論提供觀察角度，研究結果適用於各自的設計與樣本。題目與觀念的連結是 MIC-36 的試行編排，需由答題者用自己的情境核對。手冊的概念代碼獨立於題庫的計分權重和安全規則。",
    "Theories offer ways to look at experience. Research findings apply within their study designs and samples. The pilot's links from items to concepts are MIC-36 editorial mappings to check against your own circumstances. Concept codes are independent of scoring weights and safety rules.",
  ),
};

export const RESEARCH_SCHOOLS = {
  SCH_01_JUNG_ARCHETYPE: bi("榮格分析心理學", "Jungian analytical psychology"),
  SCH_02_HARVARD_ADULT_DEV: bi("哈佛成人發展研究", "Harvard Study of Adult Development"),
  SCH_03_STANFORD_SST: bi("史丹佛社會情緒選擇理論", "Stanford socioemotional selectivity theory"),
  SCH_04_GRC_PARADIGM: bi("性別角色衝突研究", "Gender role conflict research"),
  SCH_05_COVERT_DEPRESSION: bi("男性壓力表達與求助研究", "Men’s distress expression and help-seeking research"),
  SCH_06_HEGEMONIC_MASCULINITY: bi("霸權式男性氣質研究", "Hegemonic masculinity research"),
  SCH_07_GERMAN_SOC: bi("選擇、最佳化與補償模型", "Selection, optimization and compensation"),
  SCH_08_EA_INDIGENOUS: bi("東亞本土心理學", "East Asian indigenous psychology"),
  SCH_09_JAPAN_AGING: bi("日本老化與社會參與研究", "Japanese aging and social participation research"),
  SCH_10_MENS_SHEDS: bi("Men’s Sheds 與社區公共衛生", "Men’s Sheds and community public health"),
} satisfies Record<S1Item["school_id"], Bilingual>;

type SchoolId = keyof typeof RESEARCH_SCHOOLS;
type StudyType = "theory" | "study" | "review" | "framework";

export const REFERENCES = {
  JUNG_SHADOW: { label: "Jung (1951)", title: "Aion: Researches into the Phenomenology of the Self, ch. II, “The Shadow”", url: "https://www.jstor.org/stable/j.ctt5hhqh6", type: "theory" },
  JUNG_PERSONA: { label: "Jung (Collected Works, vol. 7)", title: "Two Essays on Analytical Psychology, “The Persona as a Segment of the Collective Psyche”", url: "https://iaap.org/resources/academic-resources/collected-works-abstracts/volume-7-two-essays-analytical-psychology/", type: "theory" },
  WALDINGER: { label: "Waldinger & Schulz (2010)", title: "What’s Love Got to Do With It? Social Functioning, Perceived Health, and Daily Happiness in Married Octogenarians", url: "https://doi.org/10.1037/a0019087", type: "study" },
  VAILLANT: { label: "Vaillant (1977)", title: "Adaptation to Life", url: "https://www.hup.harvard.edu/books/9780674004146", type: "framework" },
  VAILLANT_ADAPTIVE: { label: "Vaillant (2000)", title: "Adaptive Mental Mechanisms: Their Role in a Positive Psychology", url: "https://pubmed.ncbi.nlm.nih.gov/11392869/", type: "theory" },
  CARSTENSEN: { label: "Carstensen, Isaacowitz & Charles (1999)", title: "Taking Time Seriously: A Theory of Socioemotional Selectivity", url: "https://pubmed.ncbi.nlm.nih.gov/10199217/", type: "theory" },
  ONEIL: { label: "O’Neil et al. (1986), UConn guide", title: "Operational Definition of Gender Role Conflict and the Gender Role Conflict Scale", url: "https://james-oneil.scholar.uconn.edu/operational-definition-of-grc/", type: "framework" },
  SEIDLER: { label: "Seidler et al. (2016)", title: "The Role of Masculinity in Men’s Help-Seeking for Depression: A Systematic Review", url: "https://pubmed.ncbi.nlm.nih.gov/27664823/", type: "review" },
  MARTIN: { label: "Martin, Neighbors & Griffith (2013)", title: "The Experience of Symptoms of Depression in Men vs Women", url: "https://pubmed.ncbi.nlm.nih.gov/23986338/", type: "study" },
  CONNELL: { label: "Connell & Messerschmidt (2005)", title: "Hegemonic Masculinity: Rethinking the Concept", url: "https://doi.org/10.1177/0891243205278639", type: "theory" },
  HWANG: { label: "Hwang (1987)", title: "Face and Favor: The Chinese Power Game", url: "https://doi.org/10.1086/228588", type: "theory" },
  BEDFORD_YEH: { label: "Bedford & Yeh (2019)", title: "The History and the Future of the Psychology of Filial Piety: Chinese Norms to Contextualized Personality Construct", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6363941/", type: "review" },
  SHIBA: { label: "Shiba et al. (2017)", title: "Retirement and Mental Health: Does Social Participation Mitigate the Association? A Fixed-Effects Longitudinal Analysis", url: "https://pubmed.ncbi.nlm.nih.gov/28558670/", type: "study" },
  FREUND_BALTES: { label: "Freund & Baltes (1998)", title: "Selection, Optimization, and Compensation as Strategies of Life Management", url: "https://pubmed.ncbi.nlm.nih.gov/9883454/", type: "study" },
  FOETTINGER: { label: "Foettinger et al. (2022)", title: "The Role of Community-Based Men’s Sheds in Health Promotion for Older Men: A Mixed-Methods Systematic Review", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8928410/", type: "review" },
} satisfies Record<string, { label: string; title: string; url: string; type: StudyType }>;

export const SOURCE_TYPES: Record<StudyType, Bilingual> = {
  theory: bi("理論", "Theory"),
  study: bi("實證研究", "Empirical study"),
  review: bi("文獻回顧", "Review"),
  framework: bi("研究架構", "Research framework"),
};

interface Concept {
  school: SchoolId;
  name: Bilingual;
  claim: Bilingual;
  application: Bilingual;
  question: Bilingual;
  references: readonly [keyof typeof REFERENCES, ...Array<keyof typeof REFERENCES>];
}

export const CONCEPTS = {
  "GRC-EXPRESSION": {
    school: "SCH_04_GRC_PARADIGM", name: bi("情緒表達與男性之間的親近", "Emotional expression and closeness between men"),
    claim: bi("性別角色衝突架構把限制情緒表達，以及難以對其他男性表達關愛，視為可分別觀察的模式。", "The gender role conflict framework treats restricted emotional expression and difficulty showing affection toward other men as distinct patterns."),
    application: bi("壓下疲憊和向親友說出需要可以同時出現。回看你對誰容易開口，以及哪些感受特別難開口。", "Holding back exhaustion and expressing needs to loved ones can coexist. Consider whom you can speak to and which feelings are harder to share."),
    question: bi("最近一次想讓人知道你累了，當時對方是誰？你最後說了什麼？", "The last time you wanted someone to know you were tired, who was there and what did you end up saying?"),
    references: ["ONEIL"],
  },
  "GRC-COMPETITION": {
    school: "SCH_04_GRC_PARADIGM", name: bi("成功、權力與競爭", "Success, power and competition"),
    claim: bi("性別角色衝突架構把對成功、權力和競爭的重視列為一種模式，並關注它在人際關係中的限制。", "The gender role conflict framework identifies an emphasis on success, power and competition and examines how it can constrain relationships."),
    application: bi("把別人的成就讀成比較，可以用來回看競爭心在哪些場合出現，以及它怎樣影響彼此的互動。", "Seeing someone else's success as a comparison can be a cue to examine when competition comes up and how it affects the interaction."),
    question: bi("最近誰的成就最容易讓你拿自己來比較？那個場合對你有什麼利害？", "Whose recent success most readily led you to compare yourself, and what felt at stake there?"),
    references: ["ONEIL"],
  },
  "HM-STATUS": {
    school: "SCH_06_HEGEMONIC_MASCULINITY", name: bi("地位與角色期待", "Status and role expectations"),
    claim: bi("霸權式男性氣質理論關注特定環境怎樣把某些男性做法和地位置於較高位置。這些期待會隨情境與時間改變。", "Hegemonic masculinity theory examines how settings elevate certain masculine practices and positions. Those expectations vary across settings and over time."),
    application: bi("主導權減少時的不舒服，與離開中心位置後仍感到有價值，是兩條可以分別回看的線索。", "Distress at losing influence and keeping a sense of worth away from the center are two experiences to consider separately."),
    question: bi("少了哪個角色或頭銜時，最容易覺得自己不被尊重？在哪裡仍感到被重視？", "Which role or title feels most tied to being respected? Where do you still feel valued without it?"),
    references: ["CONNELL"],
  },
  "HM-HELP": {
    school: "SCH_06_HEGEMONIC_MASCULINITY", name: bi("自立期待與接受協助", "Self-reliance expectations and receiving help"),
    claim: bi("男性求助研究的系統回顧指出，某些男性角色期待會影響痛苦的表達和求助意願。角色期待要放回具體的社會環境來理解。", "A systematic review links some masculine role expectations to distress expression and help-seeking. Role expectations are understood in their social setting."),
    application: bi("覺得接受建議等於失去掌控，可以拿來分辨什麼協助讓你保有選擇，以及什麼方式讓你感到被評價。", "If accepting advice feels like losing control, distinguish help that leaves you a choice from help that feels evaluative."),
    question: bi("什麼形式的幫忙會讓你仍然有決定權？", "What kind of help would still leave decisions in your hands?"),
    references: ["CONNELL", "SEIDLER"],
  },
  "EA-FACE-DUTY": {
    school: "SCH_08_EA_INDIGENOUS", name: bi("體面、責任與家族期待", "Face, obligation and family expectations"),
    claim: bi("本土心理學把體面放在具體人情關係中理解。雙元孝道模型亦區分基於互惠關愛及基於權威義務的動機。", "Indigenous psychology situates face within concrete relationships. The dual filial piety model distinguishes motives rooted in reciprocal care and in authority and obligation."),
    application: bi("在乎家人、維持體面和感到有義務可以同時存在。可以檢視某項責任對自己和家人各有什麼意義。", "Caring for relatives, preserving face and feeling obligated can coexist. Consider what a specific responsibility means to you and to your family."),
    question: bi("哪一項期待你願意繼續承擔？哪一項需要重新商量分工？", "Which expectation are you willing to keep carrying, and which would you like to renegotiate?"),
    references: ["HWANG", "BEDFORD_YEH"],
  },
  "EA-RECIPROCITY": {
    school: "SCH_08_EA_INDIGENOUS", name: bi("人情互惠與共同分擔", "Reciprocity and sharing hardship"),
    claim: bi("人情與面子模型討論義務、互惠及關係類型如何影響資源的請求與分配。", "The face and favor model describes how obligation, reciprocity and relationship type shape requests and resource-sharing."),
    application: bi("一起承擔困境的經驗，可以幫你找到目前哪些關係有能力提供實際分擔。", "Experiences of sharing hardship can help identify where practical support is currently available."),
    question: bi("上一次有人和你共同承擔一件難事，是怎麼分工的？", "The last time someone shared a difficult responsibility with you, how did you divide it up?"),
    references: ["HWANG", "BEDFORD_YEH"],
  },
  "MEN-DISTRESS": {
    school: "SCH_05_COVERT_DEPRESSION", name: bi("壓力表達與求助", "Distress expression and help-seeking"),
    claim: bi("男性心理健康研究探討較少主動談及的痛苦表達，也發現某些男性角色期待可能影響表達和求助。", "Research on men's mental health examines less readily discussed forms of distress. Reviews find that some masculine role expectations can shape expression and help-seeking."),
    application: bi("睡眠、停下來時的感受與壓力下的關係反應，是不同線索。若一題同時問到幾種感受，單一評分只表示整個敘述的符合程度。", "Sleep, how it feels to slow down and reactions in relationships under stress are distinct cues. A single rating on a bundled question applies to the statement as a whole."),
    question: bi("最近一週，你從哪一個日常變化察覺到壓力？最先可以向誰說起？", "Which change in your daily life first signaled stress this week, and whom could you tell first?"),
    references: ["SEIDLER", "MARTIN"],
  },
  "JP-ROLE-TRANSITION": {
    school: "SCH_09_JAPAN_AGING", name: bi("退休轉折與生活重心", "Retirement transitions and everyday anchors"),
    claim: bi("日本高齡者的追蹤研究觀察到，退休前後心理健康可能出現變化，研究結果也隨職業與社會參與條件而異。", "A longitudinal study of older adults in Japan found that mental health can change around retirement, with findings varying by occupational background and social participation."),
    application: bi("這組題目關注離開職位後什麼可能消失，以及什麼仍能提供生活節奏或投入感。", "These items ask what might disappear after leaving a role and what might still supply structure or interest."),
    question: bi("如果職務少了，你想為每週保留哪一件有意思的小事？", "If work duties eased, which worthwhile activity would you keep on your weekly calendar?"),
    references: ["SHIBA"],
  },
  "JP-SOCIAL-PARTICIPATION": {
    school: "SCH_09_JAPAN_AGING", name: bi("職務之外的社會參與", "Social participation outside work"),
    claim: bi("日本退休研究發現，休閒團體參與與退休後心理健康變化的關聯值得考慮。研究的情境是特定高齡群體。", "Japanese retirement research identified recreational group participation as relevant to changes after retirement in the older population studied."),
    application: bi("職務之外能定期見面的人，讓你檢視目前有哪些聯繫在工作或專案結束後仍有機會延續。", "Regular contact outside work is a cue to look at which connections might continue when a job or project ends."),
    question: bi("離開工作場合，你現在會和誰定期聯絡？", "Outside work settings, whom do you currently keep in regular contact with?"),
    references: ["SHIBA"],
  },
  "ADULT-RELATIONSHIPS": {
    school: "SCH_02_HARVARD_ADULT_DEV", name: bi("關係品質與可談的支持", "Relationship quality and support you can talk about"),
    claim: bi("哈佛成人發展研究中對高齡夫妻的研究，觀察到日常社交、婚姻滿意度與情緒福祉之間的關聯。", "A Harvard adult development study of married adults in their eighties observed links among everyday social contact, marital satisfaction and emotional well-being."),
    application: bi("能否安心說出脆弱，以及關係有裂痕時怎樣重新對話，是本問卷用來回看關係品質的具體情境。", "Being able to speak candidly and what happens after a rupture are specific scenarios MIC-36 uses to explore relationship quality."),
    question: bi("想起一段重要關係。哪件事讓你覺得可以說真話，或讓你想暫時退開？", "Think of a relationship that matters. What makes it easier to speak openly, and what makes you want to pull back?"),
    references: ["WALDINGER"],
  },
  "ADULT-ADAPTATION": {
    school: "SCH_02_HARVARD_ADULT_DEV", name: bi("挫折後的調適", "Adaptation after setbacks"),
    claim: bi("Vaillant 在成人發展追蹤中整理個體如何因應衝突與挫折，並把幽默列為所描述的成熟調適方式之一。", "Vaillant used adult development follow-up to describe ways people adapt to conflict and setbacks, including humor among the adaptive responses he described."),
    application: bi("問卷以挫敗後轉向行動或適度自嘲為一個自我回看線索。這個選項合併幾種反應，可用真實例子進一步分辨。", "MIC-36 uses constructive action or measured self-humor after setbacks as one reflection cue. A concrete example helps separate the reactions combined in the item."),
    question: bi("最近一次挫折過後，你做的哪件事讓你能繼續面對它？", "After your most recent setback, what did you do that helped you stay engaged with it?"),
    references: ["VAILLANT", "VAILLANT_ADAPTIVE"],
  },
  "JUNG-SHADOW": {
    school: "SCH_01_JUNG_ARCHETYPE", name: bi("陰影與不易察覺的反應", "Shadow and hard-to-notice reactions"),
    claim: bi("榮格以「陰影」描述自我較難承認的部分，並把看見自身反應視為分析心理學中的反思工作。", "Jung used ‘shadow’ for parts of the self that are harder to acknowledge and treated awareness of one's reactions as part of analytic reflection."),
    application: bi("收到指正時反駁、很快進入備戰狀態，或在對話中盤算下一步，都是可回看的情境。題目只提示你曾怎樣描述自己的反應。", "Countering feedback, shifting into battle mode or planning the next move during a conversation are situations to revisit. An item records how you described your response."),
    question: bi("想起一次你很快反駁的對話。你當時想保護的是什麼？", "Think of a conversation in which you countered quickly. What did you feel you needed to protect?"),
    references: ["JUNG_SHADOW"],
  },
  "JUNG-PERSONA": {
    school: "SCH_01_JUNG_ARCHETYPE", name: bi("社會角色與內在需要", "Social roles and inner needs"),
    claim: bi("榮格的「人格面具」指人在社會中呈現的角色與適應方式，提供分辨角色和更廣泛自我經驗的一個觀點。", "Jung's persona describes the role or adaptive front people present in social life and offers a lens for distinguishing it from wider experience of self."),
    application: bi("把角色期待、內在需要與交棒時保留多少控制分開看。交棒是本問卷把理論帶進生活情境的一個應用。", "Consider role expectations, personal needs and how much control you keep when passing on responsibility. Handing over responsibility is a MIC-36 application of the lens."),
    question: bi("哪一項責任是你看重的？哪一項主要是因為別人習慣由你承擔？", "Which responsibility matters to you personally, and which do you carry mainly because others expect it?"),
    references: ["JUNG_PERSONA"],
  },
  "SST-TIME": {
    school: "SCH_03_STANFORD_SST", name: bi("時間感與人生優先順序", "Time perspective and priorities"),
    claim: bi("社會情緒選擇理論提出，人對未來時間的感受會影響目標排序。時間被感受為有限時，當下有情感意義的目標更可能受到重視。", "Socioemotional selectivity theory proposes that perceived time shapes goal priorities. When time feels limited, emotionally meaningful goals become more salient."),
    application: bi("可以分開看對時間有限的感受，以及想留下什麼樣的影響。兩者都能用你的實際選擇來核對。", "Distinguish how you feel about limited time from what kind of impact you want to leave. Both can be checked against choices you actually make."),
    question: bi("你想留給哪段關係或哪件有意義的事一些較完整的時間？", "Which relationship or meaningful pursuit would you set aside more uninterrupted time for?"),
    references: ["CARSTENSEN"],
  },
  "SST-MEANING": {
    school: "SCH_03_STANFORD_SST", name: bi("關係取捨與情感意義", "Relationship choices and emotional meaning"),
    claim: bi("社會情緒選擇理論認為，感到時間有限可能使人更重視有情感意義的往來，並更有選擇地投入社交。", "The theory proposes that limited time horizons can make emotionally meaningful contact more important and social investment more selective."),
    application: bi("清楚想跟誰相處，和仍難以退出消耗性的社交場合，可以同時成立。留意哪些承諾出於重視，哪些較像慣性。", "Knowing whom you want to spend time with can coexist with difficulty leaving draining commitments. Notice which ties you value and which you maintain by habit."),
    question: bi("哪次社交讓你覺得值得？哪一場你願意少去一次，把時間留給別人？", "Which recent social contact felt worthwhile, and which engagement might you skip once to make time for someone else?"),
    references: ["CARSTENSEN"],
  },
  "SOC-SELECTION": {
    school: "SCH_07_GERMAN_SOC", name: bi("選擇優先目標", "Selecting priorities"),
    claim: bi("選擇、最佳化與補償模型把「選擇」界定為決定或重新調整目標，特別是在可用資源受到限制時。", "In the selection, optimization and compensation model, selection means choosing or revising goals, especially when resources are constrained."),
    application: bi("題目以能否放下次要承諾、為重要事情留空間，讓你回看限制出現時怎樣做取捨。", "These items use stepping back from secondary commitments to explore how you make trade-offs when resources are limited."),
    question: bi("這一週若要少承擔一件事，你會先放下哪一件，又想把時間留給什麼？", "If you took on one less thing this week, what would you set aside and what would the time go toward?"),
    references: ["FREUND_BALTES"],
  },
  "SOC-OPTIMIZATION": {
    school: "SCH_07_GERMAN_SOC", name: bi("投入資源與調整做法", "Investing resources and refining routines"),
    claim: bi("模型中的「最佳化」指取得、練習與運用資源，以維持或推進已選定的目標。", "Optimization means acquiring, practicing and using resources to maintain or pursue selected goals."),
    application: bi("本問卷以復原節律和轉折後的回顧為例，讓你檢視現有做法是否支持你想長期維持的事。", "MIC-36 uses recovery routines and reflection after changes to ask whether current practices support what you want to sustain."),
    question: bi("你想為哪個目標保留一段固定的休息、練習或回顧時間？", "Which goal would benefit from making time for regular recovery, practice or review?"),
    references: ["FREUND_BALTES"],
  },
  "SOC-COMPENSATION": {
    school: "SCH_07_GERMAN_SOC", name: bi("替代方法與借力", "Alternative means and assistance"),
    claim: bi("模型中的「補償」是在原來的方法或能力受限後，借助替代手段去維持仍重要的目標。", "Compensation means finding alternative means to keep pursuing a valued goal after familiar methods or abilities become less available."),
    application: bi("舊做法變難時，先把想保留的目標和達成目標的方法分開，再想有沒有工具或協作者可用。", "When a familiar method gets harder, separate the goal you want to keep from the method you used. Consider a tool or collaborator that might help."),
    question: bi("哪件你仍看重的事，可以換一個方法來做或和別人分工？", "What still matters that you could approach differently or share with someone else?"),
    references: ["FREUND_BALTES"],
  },
  "SHEDS-ACTIVITY": {
    school: "SCH_10_MENS_SHEDS", name: bi("以共事建立連結", "Connection through shared activity"),
    claim: bi("Men’s Sheds 的混合方法系統回顧報告，共同參與實務活動的空間與參與者的社交連結和福祉有關。納入研究的設計與品質不一。", "A mixed-methods review of Men's Sheds reports links with social connection and well-being in spaces built around shared practical activities. Study quality and design varied."),
    application: bi("對一起動手、團體互助或有限的社群角色的感受，幫你判斷什麼形式的參與較適合自己。", "Your response to practical collaboration, peer groups or a bounded community role can help identify a form of participation that suits you."),
    question: bi("有沒有一件你願意和同輩一起動手的小事？怎樣的參與份量比較舒服？", "What small practical activity would you try with peers, and what level of involvement would feel workable?"),
    references: ["FOETTINGER"],
  },
  "SHEDS-PEERS": {
    school: "SCH_10_MENS_SHEDS", name: bi("同輩互助與交換經驗", "Peer support and exchange of experience"),
    claim: bi("Men’s Sheds 研究回顧指出，這些場所讓參與者有機會在一起做事時接觸同輩、分享經驗與建立聯繫。", "The Men's Sheds review describes opportunities to meet peers, exchange experience and build social ties while doing things together."),
    application: bi("聽同輩說困局、接收不同背景的回饋，是本問卷用來回看同輩交流的情境。", "Hearing peers discuss difficulties and receiving feedback from people with different backgrounds are situations MIC-36 uses to explore peer exchange."),
    question: bi("在什麼同輩場合裡，你比較願意聽別人談困難，或讓他們對你提問？", "In what peer setting are you more comfortable hearing about difficulty or letting others ask you questions?"),
    references: ["FOETTINGER"],
  },
} satisfies Record<string, Concept>;

export type ConceptCode = keyof typeof CONCEPTS;
export const CONCEPT_CODES = Object.keys(CONCEPTS) as ConceptCode[];

const item = (code: ConceptCode, zh: string, en: string) => ({ code, cue: bi(zh, en) });

export const ITEM_CONCEPTS: Readonly<Record<string, { code: ConceptCode; cue: Bilingual }>> = {
  S1_SCH04_01: item("GRC-EXPRESSION", "在親近的人面前壓下疲憊或恐懼", "Holding back exhaustion or fear around people close to you"),
  S1_SCH04_02: item("GRC-COMPETITION", "容易把他人的成就看成競爭", "Experiencing other people's successes as competition"),
  S1_SCH04_03: item("GRC-EXPRESSION", "能向男性朋友或家人表達關心與需要", "Expressing care and needs to male friends or family"),
  S1_SCH06_01: item("HM-STATUS", "主導權減少時容易感到受辱或被虧待", "Feeling humiliated or shortchanged when losing influence"),
  S1_SCH06_02: item("HM-HELP", "接受實質協助時感到掌控權受威脅", "Feeling that accepting help threatens your sense of control"),
  S1_SCH06_03: item("HM-STATUS", "離開中心位置後仍能感到自己有價值", "Feeling valued away from the center of decisions"),
  S1_SCH08_01: item("EA-FACE-DUTY", "為維持群體體面而傾向忍下身體不適", "Enduring physical discomfort to preserve group or family face"),
  S1_SCH08_02: item("EA-FACE-DUTY", "家族期待讓你難以調整人生方向", "Family expectations making it hard to change direction"),
  S1_SCH08_03: item("EA-RECIPROCITY", "家人與身邊的人能互相分擔困境", "Sharing hardships with people in your family or network"),
  S1_SCH05_01: item("MEN-DISTRESS", "近兩週的煩躁、睡眠、麻木與承受感", "Recent experiences of irritability, sleep, numbness and coping"),
  S1_SCH05_02: item("MEN-DISTRESS", "把時間排滿，以免停下來覺得空虛或焦躁", "Keeping busy to avoid emptiness or agitation when slowing down"),
  S1_SCH05_03: item("MEN-DISTRESS", "長期壓力下較容易動怒、疏離或加強控制", "Anger, withdrawal or increased control under prolonged stress"),
  S1_SCH09_01: item("JP-ROLE-TRANSITION", "想到卸下職稱便擔心失去生活重心", "Anticipating a loss of purpose after leaving work titles"),
  S1_SCH09_02: item("JP-SOCIAL-PARTICIPATION", "職務以外較少能定期往來的朋友", "Having few friends you see regularly outside work"),
  S1_SCH09_03: item("JP-ROLE-TRANSITION", "沒有職務肯定時仍能找到生活重心", "Finding daily anchors without external recognition"),
  S1_SCH02_01: item("ADULT-RELATIONSHIPS", "目前少有可以坦談脆弱處境的人", "Having few people with whom you can speak candidly about vulnerability"),
  S1_SCH02_02: item("ADULT-ADAPTATION", "能把挫敗轉成行動或適度的自嘲", "Turning setbacks into action or measured self-humor"),
  S1_SCH02_03: item("ADULT-RELATIONSHIPS", "關係出現裂痕時較常退開或間接補償", "Withdrawing or compensating indirectly when a relationship is strained"),
  S1_SCH01_01: item("JUNG-SHADOW", "被指出盲點時，第一反應較常是防衛或反駁", "Defending or countering first when someone points out a blind spot"),
  S1_SCH01_02: item("JUNG-PERSONA", "能區分外界期待與自己的需要", "Distinguishing outside expectations from your own needs"),
  S1_SCH01_03: item("JUNG-SHADOW", "把問題當作要打贏的局面，較難先聽", "Treating problems as battles and finding it hard to listen first"),
  S1_SCH01_04: item("JUNG-PERSONA", "願意交棒，也願意放掉一部分控制", "Passing on experience without needing to keep control"),
  S1_SCH01_05: item("JUNG-SHADOW", "相處時仍在盤算下一步，較難專注當下", "Planning the next move during time with other people"),
  S1_SCH03_01: item("SST-MEANING", "清楚哪些關係與事情值得先留時間", "Knowing which relationships or pursuits deserve time first"),
  S1_SCH03_02: item("SST-TIME", "想到時間有限時焦慮，傾向加快步調", "Feeling uneasy about limited time and responding by speeding up"),
  S1_SCH03_03: item("SST-MEANING", "不容易離開消耗自己的表層社交", "Finding it hard to leave draining superficial social settings"),
  S1_SCH03_04: item("SST-TIME", "還在摸索想留下什麼樣的人生影響", "Still working out what impact you want to leave"),
  S1_SCH07_01: item("SOC-SELECTION", "精力有限時仍難放下次要事情", "Finding it hard to drop secondary commitments when energy is limited"),
  S1_SCH07_02: item("SOC-SELECTION", "已有取捨清單，能刪減偏離重心的承諾", "Using explicit trade-offs to retire commitments outside your priorities"),
  S1_SCH07_03: item("SOC-OPTIMIZATION", "常到身體有警訊才補上休息或復原", "Letting recovery wait until your body signals a problem"),
  S1_SCH07_04: item("SOC-COMPENSATION", "原有能力或角色改變時較難找到替代方法", "Struggling to find another approach when abilities or roles change"),
  S1_SCH07_05: item("SOC-OPTIMIZATION", "轉折後很快投入下一件事，較少停下回顧", "Moving straight to the next challenge after a change, with little review"),
  S1_SCH10_01: item("SHEDS-ACTIVITY", "對參與同輩共事或互助感到抗拒", "Feeling reluctant to join practical peer or mutual-support activities"),
  S1_SCH10_02: item("SHEDS-PEERS", "在男性同輩之間較少聽人談實際困局", "Feeling less at ease hearing male peers talk about difficulties"),
  S1_SCH10_03: item("SHEDS-PEERS", "收到回饋時先會想到對方不熟悉情況", "First wondering whether the person giving feedback understands your circumstances"),
  S1_SCH10_04: item("SHEDS-ACTIVITY", "願意在小群體裡承擔有界線的實務角色", "Being willing to take a practical, bounded role in a small group"),
};

export function itemsForConcept(code: ConceptCode): ItemId[] {
  return Object.entries(ITEM_CONCEPTS).flatMap(([id, entry]) => entry.code === code ? [id as ItemId] : []);
}
