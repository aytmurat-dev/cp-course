import { and, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Suspense } from "react";
import { db, users } from "@/db";
import { ActivityHeatmap } from "@/components/activity-heatmap";
import { ProblemTable } from "@/components/problem-table";
import { SubmitButton } from "@/components/submit-button";
import { DIFFICULTY, formatDate, PlatformBadge, ProgressBar } from "@/components/ui";
import { parseId } from "@/lib/action";
import { buildActivity } from "@/lib/activity";
import { requireAdmin } from "@/lib/auth";
import * as codeforces from "@/lib/judges/codeforces";
import { getCourse, getProblemsBySlug, type CourseChapter, type CourseTopic, type Problem } from "@/lib/content";
import { getUserHandles } from "@/lib/handles";
import { logError } from "@/lib/log";
import { getManualSolves, getUserSolves } from "@/lib/progress";
import { HANDLE_NOT_FOUND, isStale, syncUser } from "@/lib/sync";
import { adminUnlinkHandle, deleteStudent, setManualSolve } from "../../actions";
import { RenameStudent, ResetPassword, SyncStudent } from "./forms";

export const metadata: Metadata = { title: "O'quvchi" };
export const maxDuration = 60;

type Ctx = { studentId: number; problems: Map<string, Problem[]>; solved: Map<string, Date>; manual: Set<string> };

const topicProblems = (t: CourseTopic, ctx: Ctx) => ctx.problems.get(t.slug) ?? [];
const countDone = (ps: Problem[], ctx: Ctx) => ps.filter((p) => ctx.solved.has(p.problemKey)).length;

/** Javob bir necha MB bo'lishi mumkin — tayyor hisob 10 daqiqa saqlanadi (xato keshlanmaydi). */
const getCfActivity = unstable_cache(
  async (handle: string) => {
    const { submissions, solvedLastYear } = await codeforces.fetchActivity(handle);
    return { activity: buildActivity(submissions), solvedLastYear };
  },
  ["cf-activity"],
  { revalidate: 600 },
);

const syncStudent = (id: number) =>
  syncUser(id, { deadline: Date.now() + 40_000 }).catch((e) => logError("sync.student_page", e));

export default async function StudentPage({ params }: PageProps<"/admin/students/[id]">) {
  await requireAdmin();
  const id = parseId((await params).id);
  if (!id) notFound();
  const [student] = await db
    .select({
      name: users.name,
      username: users.username,
      createdAt: users.createdAt,
      lastSyncedAt: users.lastSyncedAt,
      syncStartedAt: users.syncStartedAt,
    })
    .from(users)
    .where(and(eq(users.id, id), eq(users.role, "student")));
  if (!student) notFound();

  // Ma'lumot eskirgan bo'lsa, ko'rsatishdan oldin yangilaymiz; platforma sekin bo'lsa 8 soniyadan ortiq kutmaymiz.
  if (isStale(student)) {
    const sync = syncStudent(id);
    after(() => sync); // 8 soniyada tugamasa, javobdan keyin davom etadi
    await Promise.race([sync, new Promise((done) => setTimeout(done, 8000))]);
    const [fresh] = await db.select({ at: users.lastSyncedAt }).from(users).where(eq(users.id, id));
    if (!fresh) notFound();
    student.lastSyncedAt = fresh.at;
  }

  const [linked, allSolves, manual, problemsBySlug] = await Promise.all([
    getUserHandles(id),
    getUserSolves(id),
    getManualSolves(id),
    getProblemsBySlug(),
  ]);
  const parts = getCourse();

  // Kursdagi har bir masala (bir nechta mavzuda bo'lsa, birinchisi) va u turgan mavzu.
  const courseProblems = new Map<string, { problem: Problem; topic: CourseTopic }>();
  for (const part of parts)
    for (const ch of part.chapters)
      for (const topic of ch.topics)
        for (const problem of problemsBySlug.get(topic.slug) ?? [])
          if (!courseProblems.has(problem.problemKey)) courseProblems.set(problem.problemKey, { problem, topic });

  const solved = new Map([...allSolves].filter(([key]) => courseProblems.has(key)));
  const ctx: Ctx = { studentId: id, problems: problemsBySlug, solved, manual };
  const total = courseProblems.size;

  const byDifficulty = (["easy", "medium", "hard"] as const).map((d) => {
    const keys = [...courseProblems.values()].filter((c) => c.problem.difficulty === d).map((c) => c.problem.problemKey);
    return { difficulty: d, total: keys.length, done: keys.filter((k) => solved.has(k)).length };
  });

  const cfHandle = linked.find((h) => h.platform === "codeforces")?.handle;
  const recent = [...solved]
    .sort((a, b) => b[1].getTime() - a[1].getTime())
    .slice(0, 10)
    .map(([key, at]) => ({ ...courseProblems.get(key)!, at }));

  return (
    <div className="space-y-8">
      <Link href="/admin" className="text-sm font-semibold text-muted hover:text-fg">
        ← Admin panel
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">
            <span className="text-gradient">{student.name}</span>
          </h1>
          <p className="mt-1 text-muted">
            @{student.username} · qo&apos;shilgan: {formatDate(student.createdAt)}
          </p>
          {linked.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {linked.map((h) => (
                <span key={h.platform} className="inline-flex items-center gap-1.5 text-sm text-muted">
                  <PlatformBadge platform={h.platform} /> {h.handle}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold">
            {solved.size} <span className="text-base font-normal text-faint">/ {total}</span>
          </div>
          <ProgressBar value={solved.size} total={total} className="mt-1 w-40" />
          <p className="mt-1 text-xs text-faint">kurs masalalari</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {byDifficulty.map((d) => (
          <Stat key={d.difficulty} label={DIFFICULTY[d.difficulty].label} labelClass={DIFFICULTY[d.difficulty].cls}>
            <span className="text-2xl font-extrabold">
              {d.done} <span className="text-base font-normal text-faint">/ {d.total}</span>
            </span>
          </Stat>
        ))}
      </div>

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Codeforces faolligi</h2>
          {cfHandle && (
            <a
              href={`https://codeforces.com/profile/${cfHandle}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-muted hover:text-accent"
            >
              {cfHandle} ↗
            </a>
          )}
        </div>
        {cfHandle ? (
          <Suspense
            fallback={
              <p role="status" className="mt-2 text-sm text-muted">
                Yuklanmoqda…
              </p>
            }
          >
            <CfActivity handle={cfHandle} />
          </Suspense>
        ) : (
          <p className="mt-2 text-sm text-muted">Codeforces handle ulanmagan.</p>
        )}
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-extrabold">Mavzular bo&apos;yicha</h2>
        {total === 0 && <p className="card p-5 text-muted">Hali birorta mavzuga masala qo&apos;shilmagan.</p>}
        {parts.map((part) => {
          const chapters = part.chapters.filter((ch) => ch.topics.some((t) => topicProblems(t, ctx).length > 0));
          if (chapters.length === 0) return null;
          return (
            <div key={part.title} className="space-y-3">
              <h3 className="font-extrabold text-gradient">{part.title}</h3>
              {chapters.map((ch) => (
                <Chapter key={ch.number} chapter={ch} ctx={ctx} />
              ))}
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[3fr_2fr]">
        <section className="card p-5">
          <h2 className="font-extrabold">Oxirgi yechimlar</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Kurs masalalaridan hali hech narsa yechilmagan.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {recent.map(({ problem, topic, at }) => (
                <li key={problem.problemKey} className="flex flex-wrap items-center gap-x-3 py-2.5 text-sm">
                  <PlatformBadge platform={problem.platform} />
                  <div className="min-w-28 flex-1">
                    <a href={problem.url} target="_blank" rel="noreferrer" className="inline-block py-1 font-semibold hover:text-accent">
                      {problem.title}
                    </a>
                    <Link href={`/topics/${topic.slug}`} className="block truncate py-1 text-xs text-faint hover:text-muted">
                      {topic.number} {topic.title}
                    </Link>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{formatDate(at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          <section className="card p-5">
            <h2 className="font-extrabold">Platformalar</h2>
            <ul className="mt-3 space-y-2">
              {linked.length === 0 && <li className="text-sm text-muted">Hali handle ulanmagan</li>}
              {linked.map((h) => (
                <li key={h.platform} className="flex flex-wrap items-center gap-x-3">
                  <PlatformBadge platform={h.platform} />
                  <span className="font-semibold">{h.handle}</span>
                  <form action={adminUnlinkHandle} className="ml-auto">
                    <input type="hidden" name="id" value={id} />
                    <input type="hidden" name="platform" value={h.platform} />
                    <SubmitButton
                      variant="ghost"
                      className="px-2 py-1 text-xs hover:text-bad"
                      confirm={`${h.handle} uzilsinmi? Bu platformadan yuklangan yechimlar ham o'chadi.`}
                    >
                      Uzish
                    </SubmitButton>
                  </form>
                  {h.lastError && (
                    <p className="w-full text-xs text-bad">
                      {h.lastError === HANDLE_NOT_FOUND ? "Platformada bunday handle topilmadi — qayta ulash kerak." : h.lastError}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            <SyncStudent id={id} lastSynced={formatDate(student.lastSyncedAt)} />
          </section>

          <section className="card space-y-4 p-5">
            <h2 className="font-extrabold">Akkaunt</h2>
            <RenameStudent id={id} name={student.name} />
            <ResetPassword id={id} />
            <a href={`/admin/students/${id}/export`} download className="block text-sm font-semibold text-accent hover:underline">
              Ma&apos;lumotlarini yuklab olish (JSON)
            </a>
            <form action={deleteStudent}>
              <input type="hidden" name="id" value={id} />
              <SubmitButton variant="danger" confirm={`${student.name} va uning barcha natijalari o'chirilsinmi?`}>
                O&apos;quvchini o&apos;chirish
              </SubmitButton>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

async function CfActivity({ handle }: { handle: string }) {
  const cf = await getCfActivity(handle).catch((e) => logError("cf.activity", e));
  if (!cf) {
    return <p className="mt-2 text-sm text-bad">Codeforces&apos;dan ma&apos;lumot olib bo&apos;lmadi — birozdan keyin sahifani yangilang.</p>;
  }
  return (
    <>
      <p className="mt-1 text-sm text-muted">
        Oxirgi yil: <b className="text-fg">{cf.activity.total}</b> ta urinish · <b className="text-fg">{cf.solvedLastYear}</b> ta masala
        yechilgan · <b className="text-fg">{cf.activity.activeDays}</b> faol kun · joriy seriya{" "}
        <b className="text-fg">{cf.activity.currentStreak}</b> kun · eng uzun seriya{" "}
        <b className="text-fg">{cf.activity.longestStreak}</b> kun
      </p>
      <div className="mt-5">
        <ActivityHeatmap activity={cf.activity} />
      </div>
    </>
  );
}

function Stat({ label, labelClass, children }: { label: string; labelClass: string; children: React.ReactNode }) {
  return (
    <div className="card flex flex-col gap-1 p-4">
      <span className={`text-sm font-semibold ${labelClass}`}>{label}</span>
      {children}
    </div>
  );
}

function Chapter({ chapter, ctx }: { chapter: CourseChapter; ctx: Ctx }) {
  const topics = chapter.topics.filter((t) => topicProblems(t, ctx).length > 0);
  const all = topics.flatMap((t) => topicProblems(t, ctx));
  return (
    <div className="card overflow-hidden">
      {!chapter.single && (
        <div className="flex items-center gap-4 border-b border-line bg-surface-2/50 px-4 py-3">
          <span className="w-10 shrink-0 font-extrabold text-faint">{chapter.number}.</span>
          <h4 className="min-w-0 flex-1 font-extrabold">{chapter.title}</h4>
          <Count done={countDone(all, ctx)} total={all.length} />
        </div>
      )}
      <div className="divide-y divide-line">
        {topics.map((t) => (
          <TopicRow key={t.slug} topic={t} ctx={ctx} heading={chapter.single} />
        ))}
      </div>
    </div>
  );
}

function TopicRow({ topic, ctx, heading }: { topic: CourseTopic; ctx: Ctx; heading: boolean }) {
  const problems = topicProblems(topic, ctx);
  const done = countDone(problems, ctx);
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-3 hover:bg-surface-2">
        <span className={`w-10 shrink-0 font-extrabold text-faint ${heading ? "" : "text-sm"}`}>
          {topic.number}
          {heading && "."}
        </span>
        <span className={`min-w-0 flex-1 ${heading ? "font-extrabold" : "font-bold"}`}>
          {topic.title}
          {done === problems.length && <span className="ml-2 text-xs font-bold text-ok">✓ tugatilgan</span>}
        </span>
        <div className="w-24 shrink-0 sm:w-32">
          <Count done={done} total={problems.length} />
          <ProgressBar value={done} total={problems.length} className="mt-1.5" />
        </div>
        <span className="text-faint transition group-open:rotate-90" aria-hidden>
          ▸
        </span>
      </summary>
      <div className="border-t border-line bg-bg/40">
        <ProblemTable
          problems={problems}
          solved={ctx.solved}
          bare
          solvedCell={(p, at) => (
            <div className="flex items-center gap-2">
              {at && formatDate(at)}
              {p.platform === "atcoder" && (!at || ctx.manual.has(p.problemKey)) ? (
                <ManualSolve studentId={ctx.studentId} problem={p} solved={!!at} />
              ) : (
                !at && "—"
              )}
            </div>
          )}
        />
      </div>
    </details>
  );
}

/** AtCoder masalasini qo'lda belgilash; solved — hozir qo'lda belgilangan. */
function ManualSolve({ studentId, problem, solved }: { studentId: number; problem: Problem; solved: boolean }) {
  const label = solved ? "Belgini olish" : "Yechildi deb belgilash";
  return (
    <form action={setManualSolve}>
      <input type="hidden" name="id" value={studentId} />
      <input type="hidden" name="problem" value={problem.problemKey} />
      <input type="hidden" name="solved" value={solved ? "0" : "1"} />
      <SubmitButton variant={solved ? "ghost" : "secondary"} className="px-2 py-1 text-xs" aria-label={`${label}: ${problem.title}`}>
        {label}
      </SubmitButton>
    </form>
  );
}

function Count({ done, total }: { done: number; total: number }) {
  return (
    <div className="text-right text-sm font-bold">
      {done}
      <span className="font-normal text-faint"> / {total}</span>
    </div>
  );
}
