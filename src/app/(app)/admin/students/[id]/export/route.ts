import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, handles, solves, users, verifications } from "@/db";
import { parseId } from "@/lib/action";
import { requireAdmin } from "@/lib/auth";
import { log } from "@/lib/log";

/** O'quvchi haqida saqlanadigan barcha ma'lumotlar (parol hash'idan tashqari) — uning so'roviga javob uchun. */
export async function GET(_: Request, { params }: RouteContext<"/admin/students/[id]/export">) {
  const admin = await requireAdmin();
  const id = parseId((await params).id);
  const [student] = id
    ? await db
        .select({ id: users.id, username: users.username, name: users.name, createdAt: users.createdAt, lastSyncedAt: users.lastSyncedAt })
        .from(users)
        .where(and(eq(users.id, id), eq(users.role, "student")))
    : [];
  if (!student) return NextResponse.json({ error: "not found" }, { status: 404 });

  const [linked, pending, solved] = await Promise.all([
    db.select().from(handles).where(eq(handles.userId, student.id)),
    db.select().from(verifications).where(eq(verifications.userId, student.id)),
    db.select({ problem: solves.problemKey, solvedAt: solves.solvedAt, manual: solves.manual }).from(solves).where(eq(solves.userId, student.id)),
  ]);
  log("admin.student_exported", { actor: admin.id, target: student.id });
  return new NextResponse(JSON.stringify({ student, handles: linked, verifications: pending, solves: solved }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="student-${student.id}.json"`,
    },
  });
}
