import "server-only";
import fs from "node:fs";
import path from "node:path";
import { asc, eq, getTableColumns, isNotNull } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { db, problemTranslations, topicProblems, type Problem } from "@/db";
import { flattenCourse, parseCourse, type CoursePart, type CourseTopic } from "./course-parser";
import { logError } from "./log";
import { parseTopic, type TopicContent } from "./topic-parser";

export type { CourseChapter, CoursePart, CourseTopic } from "./course-parser";
export type { TopicContent } from "./topic-parser";
export type { Difficulty, Problem } from "@/db";

const CONTENT_DIR = path.join(process.cwd(), "content");
const TOPICS_DIR = path.join(CONTENT_DIR, "topics");

let deployedCourse: CoursePart[] | undefined;

/** Kurs tuzilmasi. Production'da fayllar deploy davomida o'zgarmaydi — bir marta o'qiladi. */
export const getCourse = cache(() => {
  if (process.env.NODE_ENV !== "production") return readCourse();
  return (deployedCourse ??= readCourse());
});

/** content/course.yaml + yozilgan mavzu fayllari. */
function readCourse() {
  const contents = new Map<string, TopicContent>();
  if (fs.existsSync(TOPICS_DIR)) {
    for (const f of fs.readdirSync(TOPICS_DIR)) {
      if (!f.endsWith(".md") || f.startsWith("_")) continue;
      try {
        const t = parseTopic(f, fs.readFileSync(path.join(TOPICS_DIR, f), "utf8"));
        contents.set(t.slug, t);
      } catch (e) {
        // Buzuq fayl faqat o'z mavzusini "Tez orada"ga o'tkazadi, butun kursni yiqitmaydi.
        logError("content.topic", e, { file: f });
      }
    }
  }
  return parseCourse(fs.readFileSync(path.join(CONTENT_DIR, "course.yaml"), "utf8"), contents);
}

/** Kurs tartibidagi barcha mavzular (yozilmaganlari ham). */
export function getCourseTopics() {
  return flattenCourse(getCourse());
}

export function getCourseSlugs() {
  return getCourseTopics().map((t) => t.slug);
}

export function getCourseTopic(slug: string) {
  return getCourseTopics().find((t) => t.slug === slug) ?? null;
}

const getAllProblems = cache(() =>
  db
    .select({ ...getTableColumns(topicProblems), translated: isNotNull(problemTranslations.problemKey).mapWith(Boolean) })
    .from(topicProblems)
    .leftJoin(problemTranslations, eq(problemTranslations.problemKey, topicProblems.problemKey))
    .orderBy(asc(topicProblems.topicSlug), asc(topicProblems.position), asc(topicProblems.id)),
);

/** Kursdagi mavzular masalalari: slug → tartiblangan ro'yxat (bitta so'rov ichida keshlanadi). */
export const getProblemsBySlug = cache(async () => {
  const slugs = new Set(getCourseSlugs());
  return Map.groupBy<string, Problem>((await getAllProblems()).filter((p) => slugs.has(p.topicSlug)), (p) => p.topicSlug);
});

/** Mavzusi course.yaml'dan olib tashlangan yoki slug'i o'zgargan masalalar — faqat admin panelda ko'rinadi. */
export async function getOrphanProblems(): Promise<Problem[]> {
  const slugs = new Set(getCourseSlugs());
  return (await getAllProblems()).filter((p) => !slugs.has(p.topicSlug));
}

/** Matni yoki masalasi bor mavzu o'quvchiga ochiq; qolganlari "Tez orada". */
export function isAvailable(t: CourseTopic, problems: Map<string, Problem[]>) {
  return t.content !== null || (problems.get(t.slug)?.length ?? 0) > 0;
}

/** Kursdagi takrorlanmas masalalar soni. */
export async function getProblemCount() {
  const problems = await getProblemsBySlug();
  return new Set([...problems.values()].flat().map((p) => p.problemKey)).size;
}

/** Masalalar o'zgarganda admin action'lari yangilaydigan kesh tegi. */
export const PROBLEMS_TAG = "problems";

/** Ochiq bosh sahifa uchun: har bir anonim so'rov bazani uyg'otmasin. */
export const getCachedProblemCount = unstable_cache(getProblemCount, ["problem-count"], { tags: [PROBLEMS_TAG], revalidate: 3600 });
