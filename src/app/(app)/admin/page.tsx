import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { db, handles, users } from "@/db";
import { formatDate, PlatformBadge, ProgressBar } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { getProblemCount } from "@/lib/content";
import { getCourseSolveCounts } from "@/lib/progress";
import { syncAll } from "@/lib/sync";
import { CreateStudentForm } from "./create-student-form";

export const metadata: Metadata = { title: "Admin" };
export const maxDuration = 60;

// O'quvchi saytga kirmasa ham natijalari eskirmasin: eskirganlarini fon rejimida yangilaymiz.
const syncStaleStudents = () => syncAll(Date.now() + 50_000, { staleOnly: true });

export default async function AdminPage() {
  await requireAdmin();
  after(syncStaleStudents);
  const [students, allHandles, counts, total] = await Promise.all([
    db.select().from(users).where(eq(users.role, "student")).orderBy(asc(users.name)),
    db.select().from(handles),
    getCourseSolveCounts(),
    getProblemCount(),
  ]);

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

      <CreateStudentForm />

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-faint">
            <tr>
              <th className="px-4 py-3 font-bold">O&apos;quvchi</th>
              <th className="px-4 py-3 font-bold">Platformalar</th>
              <th className="px-4 py-3 font-bold">Progress</th>
              <th className="px-4 py-3 font-bold">Oxirgi sinxronlash</th>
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
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {allHandles
                        .filter((h) => h.userId === s.id)
                        .map((h) => (
                          <span key={h.platform} title={h.handle}>
                            <PlatformBadge platform={h.platform} />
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
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(s.lastSyncedAt)}</td>
                  <td className="px-4 py-3 text-lg text-faint group-hover:text-accent" aria-hidden>
                    ›
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
