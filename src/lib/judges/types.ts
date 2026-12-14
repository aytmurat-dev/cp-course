import { setTimeout as sleep } from "node:timers/promises";

export type SolvedEntry = {
  key: string;
  at: Date;
  /** Codeforces: masala nomi — Div.1/Div.2 egizaklarini tanish uchun (src/lib/sync.ts). */
  name?: string;
};

/** Bitta sahifa natijasi. cursor — shu sahifa saqlangandan keyin yozsa bo'ladigan kursor (undefined: o'zgarmaydi). */
export type SolvedPage = { solved: SolvedEntry[]; cursor?: number };

/** Platforma xatosi: matni foydalanuvchiga ko'rsatilishi mumkin. */
export class JudgeError extends Error {
  override name = "JudgeError";
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

/** Handle platformada yo'q (o'chirilgan yoki nomi o'zgargan) — qayta urinish yordam bermaydi. */
export class HandleNotFoundError extends JudgeError {
  override name = "HandleNotFoundError";
}

const UA = "cp-course-sync/1.0 (+https://github.com/aytmurat-dev/cp-course)";
const REQUEST_TIMEOUT_MS = 15_000;
/** Navbatda kutish bilan birga butun so'rovga (signal berilmagan bo'lsa). */
const TOTAL_TIMEOUT_MS = 45_000;

// Bitta hostga ketma-ket so'rovlar orasidagi eng kam vaqt (Codeforces API qoidasi — 2 soniya, kenkoooo — 1 soniya).
// shortcut: hisob har bir funksiya nusxasida alohida, nusxalar ko'paysa umumiy (bazadagi) navbat kerak bo'ladi.
const MIN_GAP_MS: Record<string, number> = { "codeforces.com": 2000, "kenkoooo.com": 1000, "atcoder.jp": 500, "kep.uz": 300 };
const nextAt = new Map<string, number>();

async function waitTurn(host: string, signal: AbortSignal) {
  const now = Date.now();
  const at = Math.max(now, nextAt.get(host) ?? 0);
  nextAt.set(host, at + (MIN_GAP_MS[host] ?? 0));
  if (at > now) await sleep(at - now, undefined, { signal });
}

async function request(url: string, { signal, ...init }: RequestInit = {}): Promise<Response> {
  const host = new URL(url).hostname;
  const overall = signal ?? AbortSignal.timeout(TOTAL_TIMEOUT_MS);
  try {
    for (let attempt = 1; ; attempt++) {
      await waitTurn(host, overall);
      const res = await fetch(url, {
        ...init,
        headers: { "User-Agent": UA, ...init.headers },
        cache: "no-store",
        signal: AbortSignal.any([overall, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
      });
      if ((res.status !== 429 && res.status !== 503) || attempt === 2) return res;
      // Platforma "sekinroq" desa, bir marta kutib qayta uriniladi; shu orada boshqa so'rovlar ham kutadi.
      const waitMs = Math.min(Number(res.headers.get("retry-after")) || 3, 10) * 1000;
      nextAt.set(host, Math.max(nextAt.get(host) ?? 0, Date.now() + waitMs));
    }
  } catch (e) {
    throw new JudgeError(`${host}: ${e instanceof Error && /Abort|Timeout/.test(e.name) ? "javob kechikdi" : "ulanib bo'lmadi"}`);
  }
}

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await request(url, { ...init, headers: { Accept: "application/json", ...init?.headers } });
  if (!res.ok) throw new JudgeError(`${new URL(url).hostname}: HTTP ${res.status}`, res.status);
  return readBody(url, () => res.json() as Promise<T>);
}

/** HTML sahifa; 404 bo'lsa null, boshqa har qanday xato holat — JudgeError. Redirect kuzatilmaydi. */
export async function fetchPage(url: string): Promise<string | null> {
  const res = await request(url, { redirect: "manual" });
  if (res.status === 404) return null;
  if (res.status !== 200) throw new JudgeError(`${new URL(url).hostname}: HTTP ${res.status}`, res.status);
  return readBody(url, () => res.text());
}

/** Holat kodidan qat'i nazar JSON (Codeforces xato sababini 400 javob ichida yozadi). */
export async function fetchJsonAnyStatus<T>(url: string, signal?: AbortSignal): Promise<{ status: number; data: T | null }> {
  const res = await request(url, { headers: { Accept: "application/json" }, signal });
  return { status: res.status, data: (await res.json().catch(() => null)) as T | null };
}

async function readBody<T>(url: string, read: () => Promise<T>): Promise<T> {
  try {
    return await read();
  } catch {
    throw new JudgeError(`${new URL(url).hostname}: javobni o'qib bo'lmadi`);
  }
}
