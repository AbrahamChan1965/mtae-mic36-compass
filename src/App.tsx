import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { HumanSupport } from "./components/HumanSupport";
import { MensPilotHandbook, MensPilotResults } from "./components/MensPilotResults";
import { MENS_PILOT_ITEMS, PILOT_CONTEXTS, PILOT_DOMAINS, PILOT_DOMAIN_KEYS, type PilotContext } from "./data/mens-pilot";
import { S1_ITEMS } from "./data/s1-items";
import { buildMensPilotSnapshot, mensPilotPreset, PILOT_PRESETS, type MensPilotManifest } from "./engine/mens-pilot";
import { newPilotSession, PILOT_DRAFT_KEY, PILOT_SNAPSHOT_KEY, readPilotSession, readPilotSubmitted, validatePilotSnapshot } from "./engine/pilot-storage";
import { readSession as readLegacySession } from "./engine/storage";
import type { Likert, Locale } from "./types/mtae";

const CHOICES = [1, 2, 3, 4, 5, 6] as const;
declare const __MIC36_MEN_MANIFEST__: MensPilotManifest;
const manifest = Object.freeze(__MIC36_MEN_MANIFEST__);
const numberLabel = (number: number) => String(number).padStart(2, "0");

function downloadJson(value: unknown, filename: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2) + "\n"], { type: "application/json" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function CompassMark({ className = "" }: { className?: string }) {
  return <div className={`compass-mark ${className}`} aria-hidden="true"><i /><i /><i /><i /></div>;
}

async function saveWithSnapshotLock(save: () => void) {
  let started = false;
  try {
    const locks = navigator.locks;
    if (locks) {
      await locks.request(PILOT_SNAPSHOT_KEY, () => {
        started = true;
        save();
      });
      return;
    }
  } catch (error) {
    // Some embedded browsers deny Web Locks. Distinguish that denial from a failed save.
    if (started || !(error instanceof DOMException) || !["SecurityError", "NotAllowedError"].includes(error.name)) throw error;
  }
  save();
}

export function App() {
  const [session, setSession] = useState(() => readPilotSession(manifest.checksum_sha256));
  const [legacy] = useState(readLegacySession);
  const [storageWarning, setStorageWarning] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmPartial, setConfirmPartial] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef(0);
  const visibleMs = useRef(0);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef(false);

  const { language, context, snapshot, current, answers } = session;
  const synthetic = snapshot?.synthetic ?? session.synthetic;
  const t = (zh: string, en: string) => language === "zh-Hant" ? zh : en;
  const question = MENS_PILOT_ITEMS[current] ?? MENS_PILOT_ITEMS[0]!;
  const draftAnswers = answers;
  const activeAnswers = snapshot?.answers ?? draftAnswers;
  const selected = activeAnswers.find(({ item_id }) => item_id === question.item_id);
  const notApplicable = snapshot?.not_applicable ?? session.notApplicable;
  const marked = new Set([...activeAnswers.map(({ item_id }) => item_id), ...notApplicable]);
  const remaining = MENS_PILOT_ITEMS.length - marked.size;
  const completion = marked.size / MENS_PILOT_ITEMS.length;
  const selectedContext = snapshot?.cultural_context ?? context;
  const atLastQuestion = current === MENS_PILOT_ITEMS.length - 1;
  const legacyAnswers = legacy.snapshot?.answers ?? legacy.answers;

  useEffect(() => { document.documentElement.lang = language; }, [language]);
  useEffect(() => {
    if (snapshot) return;
    try {
      const { snapshot: frozen, ...draft } = session;
      localStorage.setItem(PILOT_DRAFT_KEY, JSON.stringify(draft));
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }, [session, snapshot]);

  useEffect(() => {
    function checkSnapshot(event: StorageEvent) {
      if (event.key !== PILOT_SNAPSHOT_KEY && event.key !== null) return;
      const latest = readPilotSession(manifest.checksum_sha256);
      setSession((previous) => latest.snapshot ? { ...previous, snapshot: latest.snapshot }
        : { ...latest, language: previous.language, context: previous.context, bankChecksum: previous.bankChecksum });
    }
    window.addEventListener("storage", checkSnapshot);
    return () => window.removeEventListener("storage", checkSnapshot);
  }, []);

  useEffect(() => {
    visibleMs.current = 0;
    startedAt.current = document.hidden || snapshot ? 0 : performance.now();
    function onVisibility() {
      const now = performance.now();
      if (startedAt.current) visibleMs.current += now - startedAt.current;
      startedAt.current = document.hidden || snapshot ? 0 : now;
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [question.item_id, snapshot]);

  useEffect(() => {
    if (snapshot) {
      if (pendingFocus.current) resultHeading.current?.focus();
    } else if (pendingFocus.current) {
      questionHeading.current?.focus();
    }
    pendingFocus.current = false;
  }, [current, snapshot]);

  function goTo(index: number) {
    if (snapshot || submitting || index === current || index < 0 || index >= MENS_PILOT_ITEMS.length) return;
    pendingFocus.current = true;
    setConfirmPartial(false);
    setSession((old) => ({ ...old, current: index }));
  }

  function changeLanguage(next: Locale) {
    setSession((old) => ({ ...old, language: next }));
  }

  function changeContext(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value as PilotContext;
    if (!snapshot && Object.hasOwn(PILOT_CONTEXTS, value)) setSession((old) => ({ ...old, context: value }));
  }

  function record(raw: Likert) {
    if (snapshot || submitting) return;
    const elapsed = visibleMs.current + (startedAt.current ? performance.now() - startedAt.current : 0);
    const responseMs = selected?.response_ms ?? Math.max(0, Math.round(elapsed));
    setSession((old) => ({
      ...old,
      notApplicable: old.notApplicable.filter((id) => id !== question.item_id),
      answers: [...old.answers.filter(({ item_id }) => item_id !== question.item_id),
        { item_id: question.item_id, raw_score: raw, response_ms: responseMs }],
    }));
  }

  function toggleNotApplicable() {
    if (snapshot || submitting || !question.notApplicable) return;
    setConfirmPartial(false);
    setSession((old) => ({
      ...old,
      answers: old.answers.filter(({ item_id }) => item_id !== question.item_id),
      notApplicable: old.notApplicable.includes(question.item_id)
        ? old.notApplicable.filter((id) => id !== question.item_id)
        : [...old.notApplicable, question.item_id],
    }));
  }

  function applyPreset(preset: typeof PILOT_PRESETS[number]) {
    if (snapshot || submitting) return;
    setConfirmPartial(false);
    setSession((old) => ({ ...old, answers: mensPilotPreset(preset), notApplicable: [], synthetic: true, current: 0 }));
  }

  async function submit() {
    if (snapshot || submitting || !activeAnswers.length) return;
    setSubmitting(true);
    setSubmitError(false);
    const currentTime = new Date().toISOString();
    function save() {
      let existing = null;
      try {
        existing = readPilotSubmitted(manifest.checksum_sha256);
      } catch {
        setStorageWarning(true);
      }
      const final = existing ?? buildMensPilotSnapshot({
        answers: draftAnswers, notApplicable: session.notApplicable, manifest, language, context,
        pseudonym: crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)),
          (byte) => byte.toString(16).padStart(2, "0")).join(""),
        submittedAt: currentTime, synthetic: session.synthetic,
      });
      if (!validatePilotSnapshot(final)) throw new Error("The snapshot failed schema validation.");
      if (!existing) {
        try {
          localStorage.setItem(PILOT_SNAPSHOT_KEY, JSON.stringify(final));
        } catch {
          setStorageWarning(true);
        }
      }
      pendingFocus.current = true;
      setSession((old) => ({ ...old, snapshot: final }));
      setConfirmPartial(false);
    }
    try {
      await saveWithSnapshotLock(save);
    } catch {
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  }

  function clear() {
    try {
      localStorage.removeItem(PILOT_DRAFT_KEY);
      localStorage.removeItem(PILOT_SNAPSHOT_KEY);
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
      return;
    }
    pendingFocus.current = true;
    setSession({ ...newPilotSession(manifest.checksum_sha256), language, context });
    setConfirmClear(false);
    setConfirmPartial(false);
  }

  const clearConfirmation = confirmClear && <div className="surface confirm-box">
    <p>{t("這會清除此瀏覽器中的男版修訂稿與結果。", "This clears the revised men’s pilot draft and result from this browser.")}</p>
    <button className="secondary-button" onClick={() => setConfirmClear(false)}>{t("取消", "Cancel")}</button>
    <button className="primary-button" onClick={clear}>{t("確認清除", "Confirm clear")}</button>
  </div>;

  return (
    <>
      <a className="skip-link" href="#main-content">{t("跳至主要內容", "Skip to main content")}</a>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="branding">
            <CompassMark />
            <div><strong>玄關尺</strong><span>Men’s Individuation Compass</span></div>
          </div>
          <div className="header-actions">
            <span className="pilot-pill" title={t("36 題男版修訂試行", "Revised 36-item men’s pilot")}><i />{t("男版試行", "Men’s pilot")}</span>
            <div className="language-toggle" role="group" aria-label={t("介面語言", "Interface language")}>
              <button lang="zh-Hant" aria-pressed={language === "zh-Hant"} onClick={() => changeLanguage("zh-Hant")}>繁中</button>
              <button lang="en" aria-pressed={language === "en"} onClick={() => changeLanguage("en")}>EN</button>
            </div>
          </div>
        </div>
      </header>
      <div className="workspace">
        <aside className="sidebar" aria-label={t("問卷導覽", "Questionnaire navigation")}>
          <div className="sidebar-heading"><span className="eyebrow">MIC-36 / S1</span><h2>{t("覺察路徑", "Reflection path")}</h2></div>
          <nav className="module-nav pilot-module-nav" aria-label={t("八個面向", "Eight areas")}>
            {PILOT_DOMAIN_KEYS.map((domain, index) => {
              const items = MENS_PILOT_ITEMS.filter((item) => item.domain === domain);
              const total = items.filter(({ item_id }) => marked.has(item_id)).length;
              const next = items.find(({ item_id }) => !marked.has(item_id)) ?? items[0];
              return <button key={domain} className="module-link" aria-current={question.domain === domain && !snapshot ? "step" : undefined}
                disabled={!!snapshot || submitting} onClick={() => goTo(MENS_PILOT_ITEMS.findIndex(({ item_id }) => item_id === next?.item_id))}>
                <span className="module-letter">{index + 1}</span>
                <span className="module-name"><strong>{PILOT_DOMAINS[domain].name[language]}</strong>
                  <small>{total} / {items.length} {t("題", "items")}</small></span>
                <span className="module-arrow" aria-hidden="true">›</span>
              </button>;
            })}
          </nav>
          <section className="sidebar-settings">
            <label htmlFor="context">{t("文化脈絡", "Cultural context")}</label>
            <select id="context" value={selectedContext} disabled={!!snapshot || submitting} onChange={changeContext}>
              {Object.entries(PILOT_CONTEXTS).map(([value, label]) => <option key={value} value={value}>{label[language]}</option>)}
            </select>
          </section>
          <div className="local-note">
            <span className="local-icon" aria-hidden="true" />
            <div><strong>{snapshot ? t("快照已定稿", "Snapshot finalized") : t("本機作答", "On this device")}</strong>
              <p>{t("僅存於此瀏覽器的去識別試行資料。", "Local-only, de-identified pilot data.")}</p></div>
          </div>
        </aside>
        <main id="main-content">
          <section className="hero">
            <div className="hero-content">
              <p className="eyebrow"><span className="hero-index">S1</span>{t("自我覺察", "SELF-AWARENESS")}</p>
              {snapshot
                ? <h1 tabIndex={-1} ref={resultHeading}>{t("覺察結果", "Your reflection")}</h1>
                : <h1>{t("回看此刻的自己", "Take stock of where you are")}</h1>}
              <p className="hero-summary">{snapshot
                ? t("提交時的作答與安全狀態已儲存於此瀏覽器。", "Your responses and safety status at submission are saved in this browser.")
                : t("這是中老年男性的 36 題體驗版。請回想最近四週的情況，題目另有指定時段時以題目為準。可以略過個別題目。", "This 36-item pilot is for men in midlife and older age. Think about the past four weeks unless the item gives another timeframe. You can skip individual items.")}</p>
              {snapshot && <button className="secondary-button restart-button" aria-expanded={confirmClear}
                onClick={() => setConfirmClear(!confirmClear)}>{t("重新作答", "Start again")}</button>}
            </div>
            <div className="hero-art" aria-hidden="true"><div className="hero-orbit"><CompassMark className="hero-compass" /></div></div>
          </section>

          {synthetic && <p className="demo-note"><i aria-hidden="true" />
            {t("合成作答，僅供驗證系統運作。", "Synthetic responses for engineering verification only.")}</p>}
          {storageWarning && <p className="feedback" role="alert">{t("無法寫入瀏覽器儲存空間。請在離開前匯出已提交的快照。", "Browser storage is unavailable. Export your submitted snapshot before leaving.")}</p>}
          {submitError && <p className="feedback" role="alert">{t("無法提交快照。請重試。", "The snapshot could not be submitted. Please try again.")}</p>}

          {snapshot ? <>{clearConfirmation}<MensPilotResults snapshot={snapshot} language={language} /></> : <>
            <section className="surface question-card" aria-labelledby="question-title">
              <div className="question-meta">
                <span className="module-pill"><span aria-hidden="true">{PILOT_DOMAIN_KEYS.indexOf(question.domain) + 1}</span>{PILOT_DOMAINS[question.domain].name[language]}</span>
                <span className="question-index">{t("第", "ITEM")} <strong>{numberLabel(current + 1)}</strong> / {MENS_PILOT_ITEMS.length}</span>
              </div>
              <div className="progress-row">
                <progress aria-label={t("作答進度", "Response progress")} max={1} value={completion} />
                <span aria-live="polite">{t("已答", "Rated")} {activeAnswers.length} / {MENS_PILOT_ITEMS.length}
                  {notApplicable.length > 0 && t(` · ${notApplicable.length} 題不適用`, ` · ${notApplicable.length} N/A`)}</span>
              </div>
              <h2 id="question-title" ref={questionHeading} tabIndex={-1}>{question.prompt[language]}</h2>
              <fieldset key={question.item_id} className="likert" disabled={submitting}>
                <legend>{t("這與你最近的情況有多相符？", "How closely does this match your recent experience?")}</legend>
                <div className="choice-row">
                  {CHOICES.map((choice) => {
                    const id = `${question.item_id}-rating-${choice}`;
                    return <label key={choice} htmlFor={id} className="choice">
                      <input id={id} className="sr-only" type="radio" name={question.item_id} value={choice}
                        checked={selected?.raw_score === choice} onChange={() => record(choice)}
                        aria-label={`${choice}${choice === 1 ? t("，非常不符合", ", strongly disagree") : choice === 6 ? t("，非常符合", ", strongly agree") : ""}`} />
                      <span>{choice}</span>
                    </label>;
                  })}
                </div>
                <div className="scale-ends" aria-hidden="true"><span>{t("非常不符合", "Strongly disagree")}</span><span>{t("非常符合", "Strongly agree")}</span></div>
                {question.notApplicable && <button className="secondary-button pilot-na" type="button"
                  aria-pressed={notApplicable.includes(question.item_id)} onClick={toggleNotApplicable}>
                  {t("不適用", "Not applicable")}
                </button>}
              </fieldset>
              <div className="question-actions">
                <button className="secondary-button" disabled={current === 0 || submitting} onClick={() => goTo(current - 1)}>
                  <span aria-hidden="true">←</span> {t("上一題", "Previous")}
                </button>
                <div className="right-actions">
                  {(atLastQuestion || completion === 1) && <button className="primary-button" disabled={!activeAnswers.length || submitting}
                    onClick={() => completion === 1 ? void submit() : setConfirmPartial(true)}>{t("提交並查看結果", "Submit & view results")} <span aria-hidden="true">→</span></button>}
                  {!atLastQuestion && <button className={completion === 1 ? "secondary-button" : "primary-button"} disabled={submitting} onClick={() => goTo(current + 1)}>
                    {t("下一題", "Next item")} <span aria-hidden="true">→</span>
                  </button>}
                </div>
              </div>
              {confirmPartial && <div className="confirm-box">
                <p>{t(`仍有 ${remaining} 題未作答。提交後這份快照即定稿。`,
                  `${remaining} items are unanswered. Submitting finalizes this snapshot.`)}</p>
                <button className="secondary-button" onClick={() => setConfirmPartial(false)}>{t("繼續作答", "Keep answering")}</button>
                <button className="primary-button" disabled={submitting} onClick={() => void submit()}>{t("確認提交", "Confirm submission")}</button>
              </div>}
            </section>
            <div className="tools-row">
              <div className="presets"><span>{t("驗收範例", "Test presets")}</span>
                {PILOT_PRESETS.map((preset) => <button key={preset} type="button" onClick={() => applyPreset(preset)}
                  disabled={submitting}>{preset}</button>)}
              </div>
              <button className="link-button" onClick={() => setConfirmClear(true)}>{t("清除本機作答", "Clear local draft")}</button>
            </div>
            {clearConfirmation}
          </>}
          {snapshot && <div className="snapshot-actions">
            <button className="primary-button" onClick={() => downloadJson(snapshot, `MIC-36-MEN-R1-${snapshot.exported_at.slice(0, 10)}.json`)}>{t("匯出 JSON 快照", "Export JSON snapshot")} <span aria-hidden="true">↓</span></button>
          </div>}
          <MensPilotHandbook language={language} />
          {legacyAnswers.length > 0 && <details className="surface concept-handbook pilot-archive">
            <summary>{t("前版作答紀錄", "Previous edition responses")}</summary>
            <p>{t("前版的題目和計分規則與修訂版有差異。以下可查看原始作答。", "The previous edition used different items and scoring. Its original responses are available here.")}</p>
            <button className="secondary-button" onClick={() => downloadJson(legacy.snapshot ?? {
              language: legacy.language, cultural_context: legacy.context, answers: legacyAnswers, synthetic: legacy.synthetic,
            }, "MIC-36-previous-edition.json")}>{t("匯出前版紀錄", "Export previous record")}</button>
            <details><summary>{t("查看前版原始作答", "View previous item responses")}</summary>
              <ol>{legacyAnswers.map(({ item_id, raw_score }) => {
                const item = S1_ITEMS.find((entry) => entry.item_id === item_id);
                return <li key={item_id}>{item?.prompt[language] ?? item_id} <strong>{raw_score} / 6</strong></li>;
              })}</ol>
            </details>
          </details>}
          <details className="support-details">
            <summary>{t("支援資源", "Support resources")}</summary>
            <HumanSupport language={language} />
          </details>
          <footer className="footer">
            <span>MITAE v2.0 · MIC-36-MEN-R1</span>
            <span>{t("僅存本機的去識別試行 · 非臨床自我反思", "Local-only, de-identified pilot · Non-clinical self-reflection")}</span>
          </footer>
        </main>
      </div>
    </>
  );
}
