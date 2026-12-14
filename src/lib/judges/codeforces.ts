import { fetchJsonAnyStatus, HandleNotFoundError, JudgeError, type SolvedPage } from "./types";

type CfResponse<T> = { status: "OK"; result: T } | { status: "FAILED"; comment?: string };

type CfSubmission = {
  id: number;
  creationTimeSeconds: number;
  problem: { contestId?: number; index: string; name: string };
  verdict?: string;
};

/** Codeforces API. Handle mavjud bo'lmasa — HandleNotFoundError (API 400 + "... not found" qaytaradi). */
async function cf<T>(method: string, params: Record<string, string | number>, signal?: AbortSignal): Promise<T> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const { status, data } = await fetchJsonAnyStatus<CfResponse<T>>(`https://codeforces.com/api/${method}?${qs}`, signal);
  if (data?.status === "OK") return data.result;
  const comment = data?.comment ?? `HTTP ${status}`;
  if (/not found/i.test(comment)) throw new HandleNotFoundError("Codeforces: handle topilmadi");
  throw new JudgeError(`codeforces.com: ${comment}`, status);
}

/** Handle mavjud bo'lsa, uning to'g'ri yozilishini qaytaradi. */
export async function lookupHandle(handle: string) {
  if (!/^[A-Za-z0-9_.-]{3,24}$/.test(handle)) return null;
  try {
    return (await cf<{ handle: string }[]>("user.info", { handles: handle }))[0]?.handle ?? null;
  } catch (e) {
    if (e instanceof HandleNotFoundError) return null;
    throw e;
  }
}

/** Tasdiqlash uchun Compilation Error yuboriladigan masalalar. */
const VERIFY_PROBLEMS = ["4/A", "71/A", "158/A", "231/A", "282/A", "50/A", "263/A", "339/A"];

export function pickVerifyProblem() {
  return VERIFY_PROBLEMS[Math.floor(Math.random() * VERIFY_PROBLEMS.length)];
}

export function verifyProblemUrl(challenge: string) {
  const [contest, index] = challenge.split("/");
  return `https://codeforces.com/problemset/problem/${contest}/${index}`;
}

/** Handle'ning oxirgi urinishi id'si (urinishi bo'lmasa 0). */
export async function latestSubmissionId(handle: string) {
  return (await cf<CfSubmission[]>("user.status", { handle, from: 1, count: 1 }))[0]?.id ?? 0;
}

/** Tasdiqlash boshlangandan (watermark) keyin shu masalaga Compilation Error yuborilganmi? */
export async function checkVerification(handle: string, challenge: string, watermark: number) {
  const subs = await cf<CfSubmission[]>("user.status", { handle, from: 1, count: 20 });
  const [contest, index] = challenge.split("/");
  return subs.some(
    (s) =>
      s.id > watermark &&
      s.verdict === "COMPILATION_ERROR" &&
      String(s.problem.contestId) === contest &&
      s.problem.index === index,
  );
}

/**
 * Codeforces profilidagi faollik xaritasi uchun barcha urinishlar vaqti
 * va oxirgi yilda yechilgan (kamida bitta Accepted olgan) masalalar soni.
 */
export async function fetchActivity(handle: string, now = new Date()) {
  const subs = await cf<CfSubmission[]>("user.status", { handle });
  const yearAgo = now.getTime() / 1000 - 365 * 86_400;
  const solvedLastYear = new Set(
    subs
      .filter((s) => s.verdict === "OK" && s.creationTimeSeconds >= yearAgo)
      .map((s) => `${s.problem.contestId}${s.problem.index}`),
  ).size;
  return { submissions: subs.map((s) => new Date(s.creationTimeSeconds * 1000)), solvedLastYear };
}

/** Accepted yechimlar. Birinchi marta hammasi, keyin oxirgi 1000 ta urinish yuklanadi. */
export async function* fetchSolved(handle: string, cursor: number | null, signal?: AbortSignal): AsyncGenerator<SolvedPage> {
  const subs = await cf<CfSubmission[]>("user.status", cursor ? { handle, from: 1, count: 1000 } : { handle }, signal);
  yield {
    solved: subs
      .filter((s) => s.verdict === "OK" && s.problem.contestId)
      .map((s) => ({
        key: `cf:${s.problem.contestId}${s.problem.index.toUpperCase()}`,
        at: new Date(s.creationTimeSeconds * 1000),
        name: s.problem.name,
      })),
    cursor: 1,
  };
}
