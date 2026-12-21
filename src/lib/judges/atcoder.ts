import { fetchJson, fetchPage, type SolvedPage } from "./types";

type KenkooooSubmission = { epoch_second: number; problem_id: string; result: string };

// lang=en: "Affiliation" maydoni nomi va sarlavha tilga bog'liq bo'lmasin.
const profileUrl = (handle: string) => `https://atcoder.jp/users/${encodeURIComponent(handle)}?lang=en`;

/** AtCoder profil sahifasidan handle'ning to'g'ri yozilishini oladi. */
export async function lookupHandle(handle: string) {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(handle)) return null;
  const html = await fetchPage(profileUrl(handle));
  if (html === null) return null;
  const m = html.match(/<title>\s*([A-Za-z0-9_]+)\s*-\s*AtCoder\s*<\/title>/);
  return m?.[1] ?? handle;
}

/** Profildagi "Affiliation" maydonida tasdiqlash kodi bormi? */
export async function checkVerification(handle: string, token: string) {
  const html = await fetchPage(profileUrl(handle));
  const m = html?.match(/Affiliation<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/);
  return (m?.[1] ?? "").includes(token);
}

const PAGE = 500;
const MAX_PAGES = 50;
// Kenkoooo kechikib yoki haftalab to'xtab, keyin eskilarini yuklashi mumkin — kursor shuncha orqaga suriladi.
const OVERLAP_SEC = 60 * 24 * 3600;

/**
 * AtCoder Problems (kenkoooo) API orqali AC yechimlar, eskisidan yangisiga.
 * Har bir sahifa o'z kursori bilan qaytadi: katta import yarmida uzilsa, keyingi safar shu joydan davom etadi.
 */
export async function* fetchSolved(handle: string, cursor: number | null, signal?: AbortSignal): AsyncGenerator<SolvedPage> {
  let from = cursor ?? 0;
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encodeURIComponent(handle)}&from_second=${from}`;
    const subs = await fetchJson<KenkooooSubmission[]>(url, { signal });
    if (subs.length === 0) return;
    const last = subs[subs.length - 1].epoch_second;
    yield {
      solved: subs.filter((s) => s.result === "AC").map((s) => ({ key: `ac:${s.problem_id}`, at: new Date(s.epoch_second * 1000) })),
      cursor: Math.max(cursor ?? 0, last - OVERLAP_SEC),
    };
    if (subs.length < PAGE) return;
    // Chegaradagi soniyada yana urinish bo'lishi mumkin, shuning uchun o'sha soniya qayta so'raladi.
    from = last > from ? last : last + 1;
  }
}
