import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { db, handles, solves, topicProblems, users, verifications } from "../src/db";
import { removeHandle } from "../src/lib/handles";
import { checkVerification, getWatermark, lookupHandle } from "../src/lib/judges";
import { fetchProblemInfo } from "../src/lib/judges/problem-info";
import { parseProblemUrl } from "../src/lib/problems";
import { getManualSolves, markSolved, unmarkSolved } from "../src/lib/progress";
import { allow, resetLimit } from "../src/lib/rate-limit";
import { HANDLE_NOT_FOUND, isStale, syncAll, syncUser, withTwins } from "../src/lib/sync";
import { applyMigrations, createTestDb } from "./fake-neon";

const neon = createTestDb();
before(() => applyMigrations(neon.pg));
after(() => neon.pg.close());

const DAY = 86_400;
const epoch = (iso: string) => Date.parse(iso) / 1000;
const cfSub = (id: number, contestId: number, index: string, verdict = "OK", name = "X") => ({
  id,
  creationTimeSeconds: epoch("2026-11-01T00:00:00Z") + id,
  problem: { contestId, index, name },
  verdict,
});
const cfOk = (result: unknown) => Response.json({ status: "OK", result });

let seq = 0;
async function student(linked: Partial<Record<"codeforces" | "atcoder" | "kep", string>>) {
  const [u] = await db.insert(users).values({ username: `u${++seq}`, name: "U", passwordHash: "x" }).returning();
  for (const [platform, handle] of Object.entries(linked)) {
    await db.insert(handles).values({ userId: u.id, platform: platform as "kep", handle: handle + seq });
  }
  return u.id;
}
const keys = async (id: number) => (await db.select().from(solves).where(eq(solves.userId, id))).map((s) => s.problemKey).sort();
const handleRow = async (id: number) => (await db.select().from(handles).where(eq(handles.userId, id)))[0];
const userRow = async (id: number) => (await db.select().from(users).where(eq(users.id, id)))[0];

beforeEach(async () => {
  await neon.pg.exec("truncate users, topic_problems, rate_limits cascade");
  neon.requests.length = 0;
});

test("migratsiya: db:push bilan yaratilgan, ichida ma'lumoti bor baza ham yangilanadi", async () => {
  const pg = new PGlite();
  await pg.exec(fs.readFileSync("drizzle/0000_baseline.sql", "utf8"));
  await pg.exec("insert into users (username, name, password_hash) values ('Eski', 'E', 'x')"); // yangi CHECK'ga mos emas
  await applyMigrations(pg);
  await applyMigrations(pg); // takror ishga tushirish xavfsiz
  const { rows } = await pg.query("select username, sync_started_at from users");
  assert.deepEqual(rows, [{ username: "Eski", sync_started_at: null }]);
  await assert.rejects(pg.exec("insert into users (username, name, password_hash, role) values ('a', 'A', 'x', 'root')"), /users_role_ck/);
  await pg.close();
});

test("rate limit: limitdan keyin bloklaydi, oyna tugagach ochiladi, parallel so'rovlarda ham aniq", async () => {
  const results = await Promise.all(Array.from({ length: 5 }, () => allow("k", 3, 60)));
  assert.equal(results.filter(Boolean).length, 3);
  assert.equal(await allow("boshqa", 1, 60), true);
  await neon.pg.exec("update rate_limits set reset_at = now() - interval '1 second' where key = 'k'");
  assert.equal(await allow("k", 3, 60), true);
  await resetLimit("k");
  assert.equal(await allow("k", 1, 60), true);
});

test("withTwins: faqat qo'shni raunddagi bir xil nomli masala", () => {
  const at = new Date(0);
  const course = [
    { key: "cf:1224A", title: "Paint the Numbers" },
    { key: "cf:1500A", title: "Paint the Numbers" },
  ];
  assert.deepEqual(
    withTwins([{ key: "cf:1223C", at, name: "Paint the Numbers" }], course).map((e) => e.key),
    ["cf:1223C", "cf:1224A"],
  );
  assert.equal(withTwins([{ key: "ac:abc300_a", at }], course).length, 1);
});

test("syncUser: yechimlar yoziladi, bir platformadagi xato boshqasiga ta'sir qilmaydi", async () => {
  const id = await student({ codeforces: "cf", kep: "kep" });
  neon.judge = (url) =>
    url.hostname === "codeforces.com"
      ? cfOk([cfSub(1, 4, "A"), cfSub(2, 5, "B", "WRONG_ANSWER"), cfSub(3, 4, "A")])
      : new Response("xato", { status: 500 });
  const report = await syncUser(id);
  assert.deepEqual(report.platforms.map((p) => [p.platform, p.ok]).sort(), [["codeforces", true], ["kep", false]]);
  assert.deepEqual(await keys(id), ["cf:4A"]);
  const [solve] = await db.select().from(solves);
  assert.equal(solve.solvedAt.getTime() / 1000, epoch("2026-11-01T00:00:00Z") + 1, "eng erta AC vaqti");
  const u = await userRow(id);
  assert.equal(u.lastSyncedAt, null, "qisman xato muvaffaqiyat deb yozilmaydi");
  assert.equal(isStale(u), false, "xatodan keyin darhol qayta urinilmaydi");

  assert.deepEqual(await syncUser(id), { skipped: true, platforms: [] }, "bir daqiqa ichida ikkinchisi o'tkaziladi");
});

test("AtCoder: import yarmida uzilsa, keyingi safar o'sha sahifadan davom etadi", async () => {
  const id = await student({ atcoder: "ac" });
  const t0 = epoch("2025-01-01T00:00:00Z");
  const page1 = Array.from({ length: 500 }, (_, i) => ({ epoch_second: t0 + i * DAY, problem_id: `abc${i}_a`, result: "AC" }));
  let calls = 0;
  neon.judge = () => (++calls === 1 ? Response.json(page1) : new Response("", { status: 500 }));
  await syncUser(id);
  assert.equal((await keys(id)).length, 500, "birinchi sahifa saqlangan");
  const cursor = t0 + 499 * DAY - 60 * DAY;
  assert.equal((await handleRow(id)).cursor, cursor);

  await db.update(users).set({ syncStartedAt: null }).where(eq(users.id, id));
  neon.requests.length = 0;
  neon.judge = () => Response.json([{ epoch_second: t0 + 600 * DAY, problem_id: "arc1_a", result: "AC" }]);
  assert.equal((await syncUser(id)).platforms[0].ok, true);
  assert.match(neon.requests[0], new RegExp(`from_second=${cursor}$`));
  assert.equal((await keys(id)).length, 501);
  assert.equal((await handleRow(id)).lastError, null);
  assert.ok((await userRow(id)).lastSyncedAt);
});

test("Kep: begona muallif urinishlari hisoblanmaydi", async () => {
  const id = await student({ kep: "ali" });
  const attempt = (username: string, problemId: number) => ({ id: problemId, user: { username }, problemId, verdict: 1, created: "2026-11-01T10:00:00+05:00" });
  neon.judge = () => Response.json({ page: 1, pagesCount: 1, data: [attempt(`Ali${seq}`, 1), attempt("boshqa", 2)] });
  await syncUser(id);
  assert.deepEqual(await keys(id), ["kep:1"]);
  assert.equal((await db.select().from(solves))[0].solvedAt.toISOString(), "2026-11-01T05:00:00.000Z");
});

test("sinxronlash paytida handle almashtirilsa, eski handle natijasi yozilmaydi", async () => {
  const id = await student({ codeforces: "old" });
  neon.judge = async () => {
    await db.update(handles).set({ handle: "new", verifiedAt: new Date(Date.now() + 5000) }).where(eq(handles.userId, id));
    return cfOk([cfSub(1, 4, "A")]);
  };
  await syncUser(id);
  assert.deepEqual(await keys(id), []);
  assert.equal((await handleRow(id)).cursor, null);
});

test("topilmagan handle belgilanadi va avtomatik so'ralmaydi, qo'lda esa qayta tekshiriladi", async () => {
  const id = await student({ codeforces: "ghost" });
  neon.judge = () => Response.json({ status: "FAILED", comment: "handle: User with handle ghost not found" }, { status: 400 });
  assert.equal((await syncUser(id)).platforms[0].error, HANDLE_NOT_FOUND);
  const again = async (manual: boolean) => {
    await db.update(users).set({ syncStartedAt: null }).where(eq(users.id, id));
    neon.requests.length = 0;
    await syncUser(id, { manual });
    return neon.requests.length;
  };
  assert.equal(await again(false), 0);
  assert.equal(await again(true), 1);
});

test("syncAll: platforma ishlamasa uch marta urinib to'xtaydi; SYNC_DISABLED hammasini o'chiradi", async () => {
  for (let i = 0; i < 5; i++) await student({ kep: "k" });
  neon.judge = () => new Response("", { status: 500 });
  assert.deepEqual(await syncAll(Date.now() + 60_000), { total: 5, done: 5, failed: 5 });
  assert.equal(neon.requests.length, 3);

  process.env.SYNC_DISABLED = "1";
  assert.deepEqual(await syncAll(Date.now() + 60_000), { total: 0, done: 0, failed: 0 });
  delete process.env.SYNC_DISABLED;
});

test("removeHandle: faqat shu platforma yechimlarini o'chiradi", async () => {
  const id = await student({ atcoder: "ac" });
  const solvedAt = new Date();
  await db.insert(solves).values(["ac:abc1_a", "cf:4A"].map((problemKey) => ({ userId: id, problemKey, solvedAt })));
  await removeHandle(id, "atcoder");
  assert.deepEqual(await keys(id), ["cf:4A"]);
  assert.equal(await handleRow(id), undefined);
});

test("qo'lda belgilash: faqat AtCoder, handle uzilsa qoladi, sinxronlash haqiqiy yechim bilan almashtiradi", async () => {
  const id = await student({ atcoder: "ac" });
  const problem = (problemKey: string, platform: "atcoder" | "codeforces", position: number) =>
    ({ topicSlug: "x", problemKey, platform, url: "x", title: "x", difficulty: "easy", position }) as const;
  await db.insert(topicProblems).values([problem("ac:abc1_a", "atcoder", 1), problem("ac:abc1_b", "atcoder", 2), problem("cf:4A", "codeforces", 3)]);

  assert.equal(await markSolved(id, "cf:4A"), false);
  assert.equal(await markSolved(id, "ac:royxatda_yoq"), false);
  assert.equal(await markSolved(id, "ac:abc1_a"), true);
  assert.equal(await markSolved(id, "ac:abc1_b"), true);
  await unmarkSolved(id, "ac:abc1_b");
  assert.deepEqual(await keys(id), ["ac:abc1_a"]);

  await db.insert(solves).values({ userId: id, problemKey: "ac:abc2_a", solvedAt: new Date() });
  const link = await handleRow(id);
  await removeHandle(id, "atcoder");
  assert.deepEqual(await keys(id), ["ac:abc1_a"]);

  // Belgilangandan keyin yechilgan bo'lsa ham haqiqiy sana olinadi.
  await db.insert(handles).values({ userId: id, platform: "atcoder", handle: link.handle });
  const real = Math.floor(Date.now() / 1000) + DAY;
  neon.judge = () => Response.json([{ epoch_second: real, problem_id: "abc1_a", result: "AC" }]);
  await syncUser(id);
  assert.equal((await db.select().from(solves))[0].solvedAt.getTime() / 1000, real);
  assert.equal((await getManualSolves(id)).size, 0);
  await markSolved(id, "ac:abc1_a");
  await unmarkSolved(id, "ac:abc1_a");
  assert.deepEqual(await keys(id), ["ac:abc1_a"], "sinxronlangan yechim o'chmaydi");
});

test("tasdiqlash: faqat boshlangandan keyingi Compilation Error egalik isboti bo'ladi", async () => {
  neon.judge = () => cfOk([cfSub(100, 4, "A", "COMPILATION_ERROR")]);
  const mark = await getWatermark("codeforces", "ali");
  assert.equal(mark, 100);
  assert.equal(await checkVerification("codeforces", "ali", "4/A", mark), false);
  neon.judge = () => cfOk([cfSub(101, 4, "A", "COMPILATION_ERROR")]);
  assert.equal(await checkVerification("codeforces", "ali", "4/A", mark), true);
  assert.equal(await checkVerification("codeforces", "ali", "71/A", mark), false);
  assert.equal(await checkVerification("codeforces", "ali", "4/A", null), false, "watermark'siz eski yozuv o'tmaydi");

  neon.judge = () => new Response("<title>Ali - AtCoder</title><tr><th>Affiliation</th><td>cpkurs-12345678</td>");
  assert.equal(await lookupHandle("atcoder", "ali"), "Ali");
  assert.equal(await checkVerification("atcoder", "Ali", "cpkurs-12345678", null), true);
  neon.judge = () => new Response("", { status: 404 });
  assert.equal(await lookupHandle("atcoder", "ghost"), null);
});

test("masala ma'lumoti: HTML entity'lar ochiladi, platforma xatosi 'topilmadi' bilan aralashmaydi", async () => {
  const parsed = parseProblemUrl("https://atcoder.jp/contests/abc300/tasks/abc300_a")!;
  neon.judge = () => new Response("<title>A - N-choice &amp; &#39;question&#39;</title>");
  assert.deepEqual(await fetchProblemInfo(parsed), { title: "N-choice & 'question'", rating: null, difficulty: "easy" });
  neon.judge = () => new Response("", { status: 404 });
  assert.equal(await fetchProblemInfo(parsed), null);
  neon.judge = () => new Response("", { status: 500 });
  await assert.rejects(fetchProblemInfo(parsed), /HTTP 500/);
});

test("baza cheklovlari: bitta handle ikki o'quvchiga ulanmaydi (katta-kichik harf farqisiz)", async () => {
  const a = await student({ codeforces: "same" });
  const h = (await handleRow(a)).handle.toUpperCase();
  const b = await student({});
  await assert.rejects(db.insert(handles).values({ userId: b, platform: "codeforces", handle: h }));
  await db.insert(verifications).values({ userId: b, platform: "kep", handle: "x", challenge: "1" });
  await db.delete(users).where(eq(users.id, b));
  assert.equal((await db.select().from(verifications)).length, 0, "cascade");
  await assert.rejects(
    db.insert(topicProblems).values({ topicSlug: "x", problemKey: "javascript:1", platform: "kep", url: "x", title: "x", difficulty: "easy", position: 1 }),
  );
});
