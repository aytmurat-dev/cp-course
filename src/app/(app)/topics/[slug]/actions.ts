"use server";

import { asc, eq, sql } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db, DIFFICULTIES, topicProblems, type Difficulty } from "@/db";
import { parseId, safely } from "@/lib/action";
import { requireAdmin, requireUser } from "@/lib/auth";
import { getCourseTopic, PROBLEMS_TAG } from "@/lib/content";
import { JudgeError } from "@/lib/judges";
import { fetchProblemInfo, type ProblemInfo } from "@/lib/judges/problem-info";
import { log, logError } from "@/lib/log";
import { parseProblemUrl } from "@/lib/problems";
import { markSolved, unmarkSolved } from "@/lib/progress";

/** values — xato bo'lganda formada saqlab qolinadigan qiymatlar (React forma yuborilgach maydonlarni tozalaydi). */
export type ProblemFormState = { error?: string; success?: string; values?: Record<string, string> };

const MAX_TITLE = 200;
const MAX_NOTE = 500;

const readText = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

function readDifficulty(v: FormDataEntryValue | null): Difficulty | null {
  return DIFFICULTIES.includes(v as Difficulty) ? (v as Difficulty) : null;
}

function readRating(v: FormDataEntryValue | null): number | null | "invalid" {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isInteger(n) && n > 0 && n < 5000 ? n : "invalid";
}

function revalidate(slug: string) {
  updateTag(PROBLEMS_TAG);
  revalidatePath(`/topics/${slug}`);
  revalidatePath("/topics");
}

/** Xato bo'lsa, kiritilgan barcha matnli maydonlarni qaytaradi. */
async function withValues(form: FormData, evt: string, run: () => Promise<ProblemFormState>): Promise<ProblemFormState> {
  const result = await safely(evt, run);
  if (!result.error) return result;
  const values = Object.fromEntries([...form].filter((e): e is [string, string] => typeof e[1] === "string" && !e[0].startsWith("$")));
  return { ...result, values };
}

export async function addProblem(_: ProblemFormState, form: FormData): Promise<ProblemFormState> {
  return withValues(form, "problem.add", async () => {
    await requireAdmin();
    const slug = String(form.get("slug") ?? "");
    if (!getCourseTopic(slug)) return { error: "Mavzu topilmadi" };

    const parsed = parseProblemUrl(String(form.get("url") ?? "").trim());
    if (!parsed) {
      return {
        error:
          "Havola tanilmadi. Masalan: https://codeforces.com/problemset/problem/313/B, https://atcoder.jp/contests/abc086/tasks/abc086_a yoki https://kep.uz/practice/problems/problem/1",
      };
    }

    const title = readText(form.get("title"), MAX_TITLE);
    const difficulty = readDifficulty(form.get("difficulty"));
    let info: ProblemInfo | null;
    try {
      info = await fetchProblemInfo(parsed);
    } catch (e) {
      logError("problem.info", e, { key: parsed.key });
      // Platforma ishlamayotgan bo'lsa, nomi qo'lda yozilgan masala baribir qo'shiladi.
      if (!title) {
        const reason = e instanceof JudgeError ? e.message : "tarmoq xatosi";
        return { error: `Platformaga ulanib bo'lmadi (${reason}). Qayta urinib ko'ring yoki nomini qo'lda yozing.` };
      }
      info = { title, rating: null, difficulty: "medium" };
    }
    if (!info) return { error: "Bunday masala platformada topilmadi" };

    const [added] = await db
      .insert(topicProblems)
      .values({
        topicSlug: slug,
        problemKey: parsed.key,
        platform: parsed.platform,
        url: parsed.url,
        title: title || info.title,
        difficulty: difficulty ?? info.difficulty,
        rating: info.rating,
        note: readText(form.get("note"), MAX_NOTE) || null,
        position: sql`(select coalesce(max(position), 0) + 1 from topic_problems where topic_slug = ${slug})`,
      })
      .onConflictDoNothing()
      .returning({ title: topicProblems.title });
    if (!added) return { error: "Bu masala shu mavzuda allaqachon bor" };
    revalidate(slug);
    return { success: `Qo'shildi: ${added.title}` };
  });
}

export async function updateProblem(_: ProblemFormState, form: FormData): Promise<ProblemFormState> {
  return withValues(form, "problem.update", async () => {
    await requireAdmin();
    const id = parseId(form.get("id"));
    const title = readText(form.get("title"), MAX_TITLE);
    const difficulty = readDifficulty(form.get("difficulty"));
    const rating = readRating(form.get("rating"));
    if (!id) return { error: "Masala topilmadi" };
    if (!title) return { error: "Nomini kiriting" };
    if (!difficulty) return { error: "Qiyinlikni tanlang" };
    if (rating === "invalid") return { error: "Reyting musbat butun son bo'lsin" };

    const [row] = await db
      .update(topicProblems)
      .set({ title, difficulty, rating, note: readText(form.get("note"), MAX_NOTE) || null })
      .where(eq(topicProblems.id, id))
      .returning({ slug: topicProblems.topicSlug });
    if (!row) return { error: "Masala topilmadi" };
    revalidate(row.slug);
    return { success: "Saqlandi" };
  });
}

export async function deleteProblem(form: FormData) {
  await requireAdmin();
  const id = parseId(form.get("id"));
  if (!id) return;
  const [row] = await db.delete(topicProblems).where(eq(topicProblems.id, id)).returning({ slug: topicProblems.topicSlug });
  if (!row) return;
  revalidate(row.slug);
  revalidatePath("/admin"); // mavzusiz masalalar ro'yxati
}

/** Masalani ro'yxatda bir pog'ona yuqoriga/pastga suradi. Ro'yxat qayta raqamlanadi — takror position'lar ham tuzaladi. */
export async function moveProblem(form: FormData) {
  await requireAdmin();
  const id = parseId(form.get("id"));
  if (!id) return;
  const [cur] = await db.select({ slug: topicProblems.topicSlug }).from(topicProblems).where(eq(topicProblems.id, id));
  if (!cur) return;
  const list = await db
    .select({ id: topicProblems.id })
    .from(topicProblems)
    .where(eq(topicProblems.topicSlug, cur.slug))
    .orderBy(asc(topicProblems.position), asc(topicProblems.id));
  const from = list.findIndex((p) => p.id === id);
  const to = form.get("dir") === "up" ? from - 1 : from + 1;
  if (from < 0 || !list[to]) return;
  [list[from], list[to]] = [list[to], list[from]];

  const renumber = (p: { id: number }, i: number) => db.update(topicProblems).set({ position: i + 1 }).where(eq(topicProblems.id, p.id));
  // batch — bitta tranzaksiya; kamida ikkita element borligi yuqorida tekshirilgan.
  await db.batch([renumber(list[0], 0), ...list.slice(1).map((p, i) => renumber(p, i + 1))]);
  revalidate(cur.slug);
}

/** O'quvchi AtCoder masalasini o'zi "yechdim" deb belgilaydi yoki o'z belgisini oladi (sahifani tugma yangilaydi). */
export async function setOwnSolve(_: { error?: string }, form: FormData): Promise<{ error?: string }> {
  return safely("solve.self", async () => {
    const user = await requireUser();
    const problem = String(form.get("problem"));
    const solved = form.get("solved") === "1";
    if (!solved) await unmarkSolved(user.id, problem);
    else if (!(await markSolved(user.id, problem))) return { error: "Masala topilmadi" };
    log(solved ? "solve.self_marked" : "solve.self_unmarked", { actor: user.id, problem });
    return {};
  });
}
