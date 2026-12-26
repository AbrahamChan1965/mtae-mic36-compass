import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import schema from "../../schemas/mtae-v2-master-index.schema.json";
import { S1_ITEMS } from "../data/s1-items";
import { deepFreeze, isLikert } from "./scorer";
import { CULTURAL_CONTEXTS, LOCALES, type AnswerRecord, type CulturalContext, type Locale, type ProReadySnapshotV2 } from "../types/mtae";

const ajv = new Ajv2020({ strict: true, strictTypes: false });
addFormats(ajv, ["date-time"]);
ajv.addSchema(schema);
const checkSnapshot = ajv.getSchema(`${schema.$id}#/$defs/snapshot`)!;

export function validateSnapshot(value: unknown): value is ProReadySnapshotV2 {
  return typeof value === "object" && value !== null && "schema" in value &&
    value.schema === "MITAE_MIC36_SNAPSHOT_V2_PRO_READY" && checkSnapshot(value) === true;
}

export const STORAGE_KEY = "mtae.mic36.session.v2";
export const SNAPSHOT_KEY = "mtae.mic36.submitted.v2";

export function readSubmitted(): ProReadySnapshotV2 | null {
  const raw = localStorage.getItem(SNAPSHOT_KEY);
  if (raw === null) return null;
  const value: unknown = JSON.parse(raw);
  return validateSnapshot(value) ? deepFreeze(value) : null;
}
export interface Session {
  language: Locale;
  context: CulturalContext;
  bankChecksum: string | null;
  answers: AnswerRecord[];
  synthetic: boolean;
  current: number;
  snapshot: ProReadySnapshotV2 | null;
}

export function newSession(): Session {
  return { language: "zh-Hant", context: "HYBRID", bankChecksum: null, answers: [], synthetic: false, current: 0, snapshot: null };
}

export function readSession(): Session {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const submitted = readSubmitted();
    if (raw === null) return { ...newSession(), snapshot: submitted };
    const data = JSON.parse(raw) as Partial<Session>;
    const language = data.language && LOCALES.includes(data.language) ? data.language : "zh-Hant";
    const context = data.context && CULTURAL_CONTEXTS.includes(data.context) ? data.context : "HYBRID";
    const current = Math.min(S1_ITEMS.length - 1, Math.max(0, Number.isInteger(data.current) ? data.current! : 0));
    const answers = S1_ITEMS.flatMap(({ item_id }) => {
      const answer = Array.isArray(data.answers)
        ? data.answers.find((candidate) => candidate?.item_id === item_id && isLikert(candidate.raw_score)) : undefined;
      if (!answer) return [];
      const time = answer.response_ms;
      return [{ item_id, raw_score: answer.raw_score,
        ...(typeof time === "number" && Number.isFinite(time) && time >= 0 && { response_ms: time }) }];
    });
    return {
      language, context, current, answers, synthetic: data.synthetic === true,
      bankChecksum: typeof data.bankChecksum === "string" ? data.bankChecksum : null,
      snapshot: submitted,
    };
  } catch {
    return newSession();
  }
}
