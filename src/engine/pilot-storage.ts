import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import legacySchema from "../../schemas/mtae-v2-master-index.schema.json";
import schema from "../../schemas/mic36-mens-pilot-r1.schema.json";
import { MENS_PILOT_ITEMS, PILOT_CONTEXTS, type PilotContext } from "../data/mens-pilot";
import { LOCALES, type AnswerRecord, type ItemId, type Locale } from "../types/mtae";
import { allowedNotApplicable, type MensPilotSnapshot } from "./mens-pilot";
import { deepFreeze, isLikert } from "./scorer";

const ajv = new Ajv2020({ strict: true, strictTypes: false });
addFormats(ajv, ["date-time"]);
ajv.addSchema(legacySchema);
const checkSnapshot = ajv.compile<MensPilotSnapshot>(schema);
export const PILOT_DRAFT_KEY = "mtae.mic36.men.draft.r1";
export const PILOT_SNAPSHOT_KEY = "mtae.mic36.men.submitted.r1";

export function validatePilotSnapshot(value: unknown): value is MensPilotSnapshot {
  return checkSnapshot(value);
}

export function readPilotSubmitted(checksum: string): MensPilotSnapshot | null {
  const raw = localStorage.getItem(PILOT_SNAPSHOT_KEY);
  if (!raw) return null;
  const parsed: unknown = JSON.parse(raw);
  return validatePilotSnapshot(parsed) && parsed.instrument_manifest.checksum_sha256 === checksum ? deepFreeze(parsed) : null;
}

export interface PilotSession {
  language: Locale;
  context: PilotContext;
  bankChecksum: string;
  answers: AnswerRecord[];
  notApplicable: ItemId[];
  synthetic: boolean;
  current: number;
  snapshot: MensPilotSnapshot | null;
}

export function newPilotSession(bankChecksum: string): PilotSession {
  return { bankChecksum, language: "zh-Hant", context: "UNSPECIFIED", answers: [], notApplicable: [], synthetic: false, current: 0, snapshot: null };
}

export function readPilotSession(checksum: string): PilotSession {
  const session = newPilotSession(checksum);
  try {
    session.snapshot = readPilotSubmitted(checksum);
    session.language = session.snapshot?.language ?? session.language;
  } catch {
    // A damaged snapshot does not stop a valid draft from loading.
  }
  try {
    const raw = localStorage.getItem(PILOT_DRAFT_KEY);
    if (!raw) return session;
    const saved = JSON.parse(raw) as Partial<PilotSession> | null;
    if (!saved || saved.bankChecksum !== checksum) return session;
    if (saved.language && LOCALES.includes(saved.language)) session.language = saved.language;
    if (saved.context && Object.hasOwn(PILOT_CONTEXTS, saved.context)) session.context = saved.context;
    session.current = Math.min(MENS_PILOT_ITEMS.length - 1, Math.max(0, Number.isInteger(saved.current) ? saved.current! : 0));
    session.synthetic = saved.synthetic === true;
    if (Array.isArray(saved.answers)) {
      session.answers = MENS_PILOT_ITEMS.flatMap(({ item_id }) => {
        const answer = saved.answers?.find((entry) => entry?.item_id === item_id && isLikert(entry.raw_score));
        if (!answer) return [];
        const ms = answer.response_ms;
        return [{ item_id, raw_score: answer.raw_score, ...(typeof ms === "number" && Number.isFinite(ms) && ms >= 0 && { response_ms: ms }) }];
      });
    }
    if (Array.isArray(saved.notApplicable)) session.notApplicable = allowedNotApplicable(saved.notApplicable, session.answers);
  } catch {
    // Return the valid portions of the saved session.
  }
  return session;
}
