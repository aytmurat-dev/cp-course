import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { db, handles, users } from "@/db";
import { SubmitButton } from "@/components/submit-button";
import { formatDate, PlatformBadge, ProgressBar } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { getOrphanProblems, getProblemCount } from "@/lib/content";
import { MIN_PASSWORD } from "@/lib/credentials";
import { logError } from "@/lib/log";
import { getCourseSolveCounts } from "@/lib/progress";
import { allow } from "@/lib/rate-limit";
import { syncAll } from "@/lib/sync";
import { deleteProblem } from "../topics/[slug]/actions";
import { CreateStudentForm } from "./create-student-form";

export const metadata: Metadata = { title: "Admin" };
export const maxDuration = 60;

// O'quvchi saytga kirmasa ham natijalari eskirmasin: eskirganlarini fon rejimida yangilaymiz.
async function syncStaleStudents() {
  try {
    // Sahifa necha marta ochilsa ham, daqiqada bitta fon sinxronlash.
    if (await allow("sync-stale", 1, 60)) await syncAll(Date.now() + 40_000, { staleOnly: true });
  } catch (e) {
    logError("sync.stale", e);
  }
}

export default async function AdminPage() {
  await requireAdmin();
  after(syncStaleStudents);
  const [accounts, allHandles, counts, total, orphans] = await Promise.all([
    db
      .select({ id: users.id, username: users.username, name: users.name, role: users.role, lastSyncedAt: users.lastSyncedAt, createdAt: users.createdAt })
      .from(users)
      .orderBy(asc(users.name)),
    db.select({ userId: handles.userId, platform: handles.platform, handle: handles.handle, lastError: handles.lastError }).from(handles),
    getCourseSolveCounts(),
    getProblemCount(),
    getOrphanProblems(),
  ]);
  const students = accounts.filter((a) => a.role === "student");
  const admins = accounts.filter((a) => a.role === "admin");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold">
          <span className="text-gradient">Admin panel</span>
        </h1>
        <p className="mt-1 text-muted">
          {students.length} o&apos;quvchi · kursda {total} masala
        </p>
      </div>

      <CreateStudentForm minPassword={MIN_PASSWORD.student} />

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-faint">
            <tr>
              <th className="px-4 py-3 font-bold">O&apos;quvchi</th>
              <th className="hidden px-4 py-3 font-bold sm:table-cell">Platformalar</th>
              <th className="px-4 py-3 font-bold">Progress</th>
              <th className="hidden px-4 py-3 font-bold md:table-cell">Oxirgi sinxronlash</th>
              <th className="w-8 px-4 py-3">
                <span className="sr-only">Batafsil</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted">
                  Hali o&apos;quvchi yo&apos;q
                </td>
              </tr>
            )}
            {students
              .map((s) => ({ ...s, solved: counts.get(s.id) ?? 0 }))
              .sort((a, b) => b.solved - a.solved)
              .map((s) => (
                <tr key={s.id} className="group relative border-b border-line last:border-0 hover:bg-surface-2">
                  <td className="px-4 py-3">
                    {/* after: — butun qator bosiladigan bo'ladi */}
                    <Link href={`/admin/students/${s.id}`} className="font-bold after:absolute after:inset-0 group-hover:text-accent">
                      {s.name}
                    </Link>
                    <div className="text-faint">@{s.username}</div>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <div className="flex flex-wrap gap-1.5">
                      {allHandles
                        .filter((h) => h.userId === s.id)
                        .map((h) => (
                          <span key={h.platform} title={h.lastError ? `${h.handle}: sinxronlash xatosi` : h.handle}>
                            <PlatformBadge platform={h.platform} />
                            {h.lastError && (
                              <span className="ml-0.5 font-bold text-bad">
                                !<span className="sr-only">sinxronlash xatosi</span>
                              </span>
                            )}
                          </span>
                        ))}
                      {!allHandles.some((h) => h.userId === s.id) && <span className="text-faint">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold">
                      {s.solved} <span className="font-normal text-faint">/ {total}</span>
                    </div>
                    <ProgressBar value={s.solved} total={total} className="mt-1 w-28" />
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-muted md:table-cell">{formatDate(s.lastSyncedAt)}</td>
                  <td className="px-4 py-3 text-lg text-faint group-hover:text-accent" aria-hidden>
                    ›
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {orphans.length > 0 && (
        <section className="card p-5">
          <h2 className="font-extrabold text-warn">Mavzusiz masalalar</h2>
          <p className="mt-1 text-sm text-muted">
            Bu masalalarning mavzusi course.yaml&apos;da yo&apos;q (slug o&apos;zgargan yoki o&apos;chirilgan). Ular kursda ko&apos;rinmaydi va hisobga kirmaydi.
          </p>
          <ul className="mt-3 divide-y divide-line">
            {orphans.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                <code className="font-mono text-muted">{p.topicSlug}</code>
                <a href={p.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 font-semibold hover:text-accent">
                  {p.title}
                </a>
                <form action={deleteProblem}>
                  <input type="hidden" name="id" value={p.id} />
                  <SubmitButton variant="ghost" confirm={`"${p.title}" o'chirilsinmi?`}>
                    O&apos;chirish
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card p-5 text-sm">
        <h2 className="font-extrabold">Administratorlar</h2>
        <ul className="mt-2 space-y-1 text-muted">
          {admins.map((a) => (
            <li key={a.id}>
              {a.name} <span className="text-faint">@{a.username} · qo&apos;shilgan: {formatDate(a.createdAt)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
