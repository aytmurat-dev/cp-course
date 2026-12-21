import "server-only";
import { and, count, eq, inArray } from "drizzle-orm";
import { db, solves, topicProblems } from "@/db";
import { getCourseSlugs } from "./content";

const courseKeys = () =>
  db.selectDistinct({ key: topicProblems.problemKey }).from(topicProblems).where(inArray(topicProblems.topicSlug, getCourseSlugs()));

/** Kursdagi masalalardan o'quvchi yechganlari: problemKey → solvedAt. */
export async function getCourseSolves(userId: number) {
  const rows = await db
    .select({ key: solves.problemKey, at: solves.solvedAt })
    .from(solves)
    .where(and(eq(solves.userId, userId), inArray(solves.problemKey, courseKeys())));
  return new Map(rows.map((r) => [r.key, r.at]));
}

/** O'quvchining barcha yechimlari (kursdan tashqaridagilari ham): problemKey → solvedAt. */
export async function getUserSolves(userId: number) {
  const rows = await db.select({ key: solves.problemKey, at: solves.solvedAt }).from(solves).where(eq(solves.userId, userId));
  return new Map(rows.map((r) => [r.key, r.at]));
}

/** Admin qo'lda belgilagan masalalar. */
export async function getManualSolves(userId: number) {
  const rows = await db.select({ key: solves.problemKey }).from(solves).where(and(eq(solves.userId, userId), eq(solves.manual, true)));
  return new Set(rows.map((r) => r.key));
}

/** Masalalar ro'yxatidagi AtCoder masalasini qo'lda "yechilgan" qiladi; sinxronlangan yechimga tegmaydi. */
export async function markSolved(userId: number, problemKey: string) {
  const [problem] = await db
    .select({ id: topicProblems.id })
    .from(topicProblems)
    .where(and(eq(topicProblems.problemKey, problemKey), eq(topicProblems.platform, "atcoder")))
    .limit(1);
  if (!problem) return false;
  await db.insert(solves).values({ userId, problemKey, solvedAt: new Date(), manual: true }).onConflictDoNothing();
  return true;
}

/** Faqat qo'lda qo'yilgan belgini olib tashlaydi. */
export async function unmarkSolved(userId: number, problemKey: string) {
  await db.delete(solves).where(and(eq(solves.userId, userId), eq(solves.problemKey, problemKey), eq(solves.manual, true)));
}

/** Har bir o'quvchi uchun kursdagi yechimlar soni. */
export async function getCourseSolveCounts() {
  const rows = await db
    .select({ userId: solves.userId, solved: count() })
    .from(solves)
    .where(inArray(solves.problemKey, courseKeys()))
    .groupBy(solves.userId);
  return new Map(rows.map((r) => [r.userId, r.solved]));
}
