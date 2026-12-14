import type { Difficulty } from "@/db/schema";
import { fetchJson, JudgeError, type SolvedPage } from "./types";

const API = "https://kep.uz/api";

type KepAttempt = { id: number; user: { username: string } | null; problemId: number; verdict: number; created: string };
type KepPage<T> = { page: number; pagesCount: number; data: T[] };
type KepProblem = { id: number; title: string; difficulty: number; problemRating: number };

const ACCEPTED = 1;
// Kompilyatsiya xatosi tilga qarab ikki xil: C++ va boshqalar — 8 ("Compilation error"), Python — 11 ("Sintaktik xatolik").
const COMPILATION_ERRORS = new Set([8, 11]);

export function problemUrl(id: string | number) {
  return `https://kep.uz/practice/problems/problem/${id}`;
}

// Kep nomlarni Accept-Language bo'yicha tarjima qiladi; masalalar o'zbekcha nomi bilan olinsin.
const UZ = { headers: { "Accept-Language": "uz" } };

async function getOrNull<T>(url: string): Promise<T | null> {
  try {
    return await fetchJson<T>(url, UZ);
  } catch (e) {
    if (e instanceof JudgeError && e.status === 404) return null;
    throw e;
  }
}

export async function lookupHandle(handle: string) {
  if (!/^[\w.@+-]{1,150}$/.test(handle)) return null;
  const user = await getOrNull<{ username: string }>(`${API}/users/${encodeURIComponent(handle)}/`);
  return user?.username ?? null;
}

/**
 * Handle'ning urinishlari, yangisidan eskisiga. API `username` ni aniq moslik bilan filtrlaydi,
 * lekin filtr o'zgarsa begona urinishlar o'tib ketmasligi uchun muallif shu yerda ham tekshiriladi.
 */
async function fetchAttempts(handle: string, params: Record<string, string>, signal?: AbortSignal) {
  const qs = new URLSearchParams({ username: handle, ...params });
  const res = await fetchJson<KepPage<KepAttempt>>(`${API}/attempts/?${qs}`, { signal });
  const own = res.data.filter((a) => a.user?.username.toLowerCase() === handle.toLowerCase());
  return { attempts: own, pagesCount: res.pagesCount };
}

/** Tasdiqlash uchun kompilyatsiya xatosi yuboriladigan oson masalalar. */
const VERIFY_PROBLEMS = ["1", "2", "4", "5"];

export function pickVerifyProblem() {
  return VERIFY_PROBLEMS[Math.floor(Math.random() * VERIFY_PROBLEMS.length)];
}

/** Handle'ning oxirgi urinishi id'si (urinishi bo'lmasa 0). */
export async function latestSubmissionId(handle: string) {
  return (await fetchAttempts(handle, { pageSize: "1" })).attempts[0]?.id ?? 0;
}

/** Tasdiqlash boshlangandan (watermark) keyin shu masalaga kompilyatsiya xatosi beradigan kod yuborilganmi? */
export async function checkVerification(handle: string, challenge: string, watermark: number) {
  const { attempts } = await fetchAttempts(handle, { problemId: challenge, pageSize: "20" });
  return attempts.some((a) => a.id > watermark && COMPILATION_ERRORS.has(a.verdict) && String(a.problemId) === challenge);
}

const PAGE_SIZE = 50; // API'ning yuqori chegarasi
const MAX_PAGES = 200;
// Urinish tekshirilayotganda undan keyingisi avval "qabul qilinishi" mumkin — shuncha orqaga qaraymiz.
const OVERLAP_SEC = 2 * 24 * 3600;

/**
 * "Qabul qilindi" urinishlar (API ularni yangisidan eskisiga qaytaradi).
 * cursor — oxirgi ko'rilgan AC vaqti (epoch soniya): keyingi safar faqat undan 2 kun oldingacha yuklanadi.
 * U faqat ro'yxat oxirigacha o'qilganda beriladi: aks holda eng eski yechimlar butunlay tushib qolardi.
 */
export async function* fetchSolved(handle: string, cursor: number | null, signal?: AbortSignal): AsyncGenerator<SolvedPage> {
  const stopBefore = cursor ? cursor - OVERLAP_SEC : 0;
  let newest = cursor ?? 0;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { attempts, pagesCount } = await fetchAttempts(
      handle,
      { verdict: String(ACCEPTED), pageSize: String(PAGE_SIZE), page: String(page) },
      signal,
    );
    const rows = attempts
      .filter((a) => a.verdict === ACCEPTED)
      .map((a) => ({ key: `kep:${a.problemId}`, at: new Date(a.created) }));
    const fresh = rows.filter((r) => r.at.getTime() / 1000 >= stopBefore);
    for (const r of fresh) newest = Math.max(newest, Math.floor(r.at.getTime() / 1000));
    const done = fresh.length < rows.length || page >= pagesCount;
    yield { solved: fresh, cursor: done && newest ? newest : undefined };
    if (done) return;
  }
}

/** Kep qiyinligi 1–7: 1–3 oson, 4–5 o'rta, 6–7 qiyin. */
function toDifficulty(level: number): Difficulty {
  return level <= 3 ? "easy" : level <= 5 ? "medium" : "hard";
}

export async function fetchProblemInfo(id: string) {
  const p = await getOrNull<KepProblem>(`${API}/problems/${id}/`);
  if (!p) return null;
  return { title: p.title, rating: p.problemRating > 0 ? p.problemRating : null, difficulty: toDifficulty(p.difficulty) };
}
