import "server-only";
import { and, asc, eq, inArray, isNull, lt, or, sql } from "drizzle-orm";
import { db, handles, PLATFORMS, solves, topicProblems, users, type Handle, type Platform, type User } from "@/db";
import { fetchSolved, HandleNotFoundError, JudgeError } from "./judges";
import type { SolvedEntry } from "./judges/types";
import { log, logError } from "./log";

/** Shundan eski bo'lsa, sahifaga kirganda avtomatik sinxronlanadi. */
const STALE_AFTER_MS = 10 * 60 * 1000;
/** Ikki urinish orasidagi eng kam vaqt: ketma-ket va parallel sinxronlashdan himoya. */
const MIN_INTERVAL_MS = 60 * 1000;
/** Urinish muvaffaqiyatsiz bo'lsa, avtomatik qayta urinishgacha (10 daqiqa emas). */
const RETRY_AFTER_MS = 2 * 60 * 1000;
/** Platforma ketma-ket shuncha marta xato bersa, shu ommaviy sinxronlashda boshqa so'ralmaydi. */
const MAX_PLATFORM_FAILURES = 3;

/** handles.last_error: handle platformada yo'q — o'quvchi qayta ulashi kerak. */
export const HANDLE_NOT_FOUND = "not_found";

// Platforma IP'ni bloklasa yoki shikoyat kelsa, kodni o'zgartirmasdan sinxronlashni to'xtatish uchun.
const isDisabled = () => process.env.SYNC_DISABLED === "1";

const olderThan = (d: Date | null, ms: number) => !d || Date.now() - d.getTime() > ms;

/** Ma'lumot eskirganmi va oxirgi urinishdan beri yetarli vaqt o'tganmi? */
export function isStale(u: Pick<User, "lastSyncedAt" | "syncStartedAt">) {
  return olderThan(u.lastSyncedAt, STALE_AFTER_MS) && olderThan(u.syncStartedAt, RETRY_AFTER_MS);
}

type CourseProblem = { key: string; title: string };

/**
 * Codeforces Div.1/Div.2 egizaklari: bitta masala qo'shni raundlarda turli raqamda bo'ladi (masalan 1223C va 1224A).
 * Nomi bir xil va raundi qo'shni bo'lgan kurs masalasi ham yechilgan hisoblanadi.
 */
export function withTwins(entries: SolvedEntry[], course: CourseProblem[]): SolvedEntry[] {
  const contest = (key: string) => Number(key.match(/^cf:(\d+)/)?.[1]);
  const byTitle = Map.groupBy(course, (p) => p.title);
  return entries.flatMap((e) => [
    e,
    ...(byTitle.get(e.name ?? "") ?? [])
      .filter((p) => Math.abs(contest(p.key) - contest(e.key)) === 1)
      .map((p) => ({ key: p.key, at: e.at })),
  ]);
}

async function saveSolves(userId: number, entries: SolvedEntry[]) {
  // Har bir masala uchun eng erta AC vaqtini olamiz.
  const earliest = new Map<string, Date>();
  for (const e of entries) {
    const prev = earliest.get(e.key);
    if (!prev || e.at < prev) earliest.set(e.key, e.at);
  }
  const rows = [...earliest].map(([problemKey, solvedAt]) => ({ userId, problemKey, solvedAt }));
  for (let i = 0; i < rows.length; i += 500) {
    await db
      .insert(solves)
      .values(rows.slice(i, i + 500))
      .onConflictDoUpdate({
        target: [solves.userId, solves.problemKey],
        set: { solvedAt: sql`excluded.solved_at`, manual: false },
        setWhere: sql`excluded.solved_at < ${solves.solvedAt} or ${solves.manual}`,
      });
  }
  return rows.length;
}

async function syncHandle(h: Handle, course: CourseProblem[], signal: AbortSignal) {
  // Aynan shu ulanish: sinxronlash davomida handle uzilsa yoki almashtirilsa, eski natijalar yozilmaydi.
  const sameLink = and(
    eq(handles.userId, h.userId),
    eq(handles.platform, h.platform),
    eq(handles.handle, h.handle),
    sql`date_trunc('milliseconds', ${handles.verifiedAt}) = ${h.verifiedAt.toISOString()}::timestamptz`,
  );
  let count = 0;
  for await (const { solved, cursor } of fetchSolved(h.platform, h.handle, h.cursor, signal)) {
    const [linked] = await db.select({ userId: handles.userId }).from(handles).where(sameLink);
    if (!linked) return count;
    count += await saveSolves(h.userId, withTwins(solved, course));
    if (cursor !== undefined && cursor !== h.cursor) await db.update(handles).set({ cursor }).where(sameLink);
  }
  if (h.lastError) await db.update(handles).set({ lastError: null }).where(sameLink);
  return count;
}

type PlatformReport = { platform: Platform; ok: boolean; count?: number; error?: string };
export type SyncReport = { skipped?: boolean; platforms: PlatformReport[] };

type SyncOptions = {
  /** Foydalanuvchi tugmani bosdi: "topilmadi" deb belgilangan handle'lar ham qayta tekshiriladi. */
  manual?: boolean;
  /** Platformalarga so'rovlar shu vaqtda (epoch ms) uziladi. */
  deadline?: number;
  /** Hozir ishlamayotgan platformalar. */
  skip?: Set<Platform>;
};

/**
 * O'quvchining barcha ulangan handle'laridan yechimlarni yuklaydi.
 * Oxirgi daqiqa ichida boshlangan sinxronlash bo'lsa, o'tkazib yuboriladi ({ skipped: true }).
 */
export async function syncUser(userId: number, { manual = false, deadline = Date.now() + 50_000, skip }: SyncOptions = {}): Promise<SyncReport> {
  if (isDisabled()) return { skipped: true, platforms: [] };
  const claimed = await db
    .update(users)
    .set({ syncStartedAt: new Date() })
    .where(and(eq(users.id, userId), or(isNull(users.syncStartedAt), lt(users.syncStartedAt, new Date(Date.now() - MIN_INTERVAL_MS)))))
    .returning({ id: users.id });
  if (claimed.length === 0) return { skipped: true, platforms: [] };

  const [linked, course] = await Promise.all([
    db.select().from(handles).where(and(eq(handles.userId, userId), inArray(handles.platform, PLATFORMS))),
    db.select({ key: topicProblems.problemKey, title: topicProblems.title }).from(topicProblems).where(eq(topicProblems.platform, "codeforces")),
  ]);
  const signal = AbortSignal.timeout(Math.max(0, deadline - Date.now()));
  const platforms = await Promise.all(
    linked
      .filter((h) => manual || h.lastError !== HANDLE_NOT_FOUND)
      .map(async (h): Promise<PlatformReport> => {
        if (skip?.has(h.platform)) return { platform: h.platform, ok: false, error: "platforma vaqtincha ishlamayapti" };
        try {
          return { platform: h.platform, ok: true, count: await syncHandle(h, course, signal) };
        } catch (e) {
          logError("sync.platform", e, { platform: h.platform, userId });
          const error = e instanceof HandleNotFoundError ? HANDLE_NOT_FOUND : e instanceof JudgeError ? e.message : "ichki xato";
          await db
            .update(handles)
            .set({ lastError: error })
            .where(and(eq(handles.userId, userId), eq(handles.platform, h.platform), eq(handles.handle, h.handle)));
          return { platform: h.platform, ok: false, error };
        }
      }),
  );
  if (platforms.every((p) => p.ok)) await db.update(users).set({ lastSyncedAt: new Date() }).where(eq(users.id, userId));
  return { platforms };
}

/**
 * Handle'i bor o'quvchilarni ketma-ket sinxronlaydi: cron uchun hammasini,
 * admin sahifasi uchun (staleOnly) faqat ma'lumoti eskirganlarini. Eng uzoq kutganlardan boshlanadi.
 */
export async function syncAll(deadline: number, { staleOnly = false } = {}) {
  const result = { total: 0, done: 0, failed: 0 };
  if (isDisabled()) return result;
  const before = (ms: number) => new Date(Date.now() - ms);
  const rows = await db
    .selectDistinct({ id: handles.userId, started: users.syncStartedAt })
    .from(handles)
    .innerJoin(users, eq(users.id, handles.userId))
    .where(
      staleOnly
        ? and(
            or(isNull(users.lastSyncedAt), lt(users.lastSyncedAt, before(STALE_AFTER_MS))),
            or(isNull(users.syncStartedAt), lt(users.syncStartedAt, before(RETRY_AFTER_MS))),
          )
        : undefined,
    )
    .orderBy(sql`${users.syncStartedAt} asc nulls first`, asc(handles.userId));
  result.total = rows.length;

  const failures = new Map<Platform, number>();
  const down = new Set<Platform>();
  for (const r of rows) {
    if (Date.now() > deadline) break;
    try {
      const { platforms } = await syncUser(r.id, { deadline: Math.min(deadline + 10_000, Date.now() + 50_000), skip: down });
      if (platforms.some((p) => !p.ok)) result.failed++;
      for (const p of platforms) {
        if (p.ok || p.error === HANDLE_NOT_FOUND) failures.set(p.platform, 0);
        else if (failures.set(p.platform, (failures.get(p.platform) ?? 0) + 1).get(p.platform)! >= MAX_PLATFORM_FAILURES) down.add(p.platform);
      }
    } catch (e) {
      // Bitta o'quvchidagi baza xatosi qolganlarini to'xtatmasin.
      logError("sync.user", e, { userId: r.id });
      result.failed++;
    }
    result.done++;
  }
  log("sync.all", { ...result, staleOnly, down: [...down] });
  return result;
}
