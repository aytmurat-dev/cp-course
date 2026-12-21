"use server";

import bcrypt from "bcryptjs";
import { and, eq, sql } from "drizzle-orm";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, PLATFORMS, users, type Platform } from "@/db";
import { parseId, safely } from "@/lib/action";
import { requireAdmin } from "@/lib/auth";
import { generatePassword, passwordError, USERNAME_RE } from "@/lib/credentials";
import { removeHandle } from "@/lib/handles";
import { log } from "@/lib/log";
import { PLATFORM_LABEL } from "@/lib/problems";
import { markSolved, unmarkSolved } from "@/lib/progress";
import { HANDLE_NOT_FOUND, syncUser } from "@/lib/sync";

export type AdminState = {
  error?: string;
  success?: string;
  /** Bir marta ko'rsatiladigan kirish ma'lumotlari. */
  credentials?: { username: string; password: string };
  /** Xato bo'lganda formada saqlab qolinadigan qiymatlar. */
  values?: { username: string; name: string };
};

const MAX_NAME = 100;
const NOT_FOUND = { error: "O'quvchi topilmadi" };

const isStudent = (id: number) => and(eq(users.id, id), eq(users.role, "student"));

export async function createStudent(prev: AdminState, form: FormData): Promise<AdminState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim().slice(0, MAX_NAME);
  const password = String(form.get("password") ?? "").trim() || generatePassword();

  const result = await safely<AdminState>("student.create", async () => {
    const admin = await requireAdmin();
    if (!USERNAME_RE.test(username)) return { error: "Login 3–32 belgi: kichik lotin harflari, raqamlar, _ . -" };
    if (!name) return { error: "Ismni kiriting" };
    const invalid = passwordError(password, "student", username);
    if (invalid) return { error: invalid };

    const [created] = await db
      .insert(users)
      .values({ username, name, passwordHash: await bcrypt.hash(password, 10), role: "student" })
      .onConflictDoNothing({ target: users.username })
      .returning({ id: users.id });
    if (!created) return { error: `"${username}" logini band` };

    log("admin.student_created", { actor: admin.id, target: created.id });
    revalidatePath("/admin");
    return { success: "O'quvchi qo'shildi", credentials: { username, password } };
  });
  // Oldingi o'quvchining hali ko'chirilmagan paroli yangi xato sabab yo'qolmasin.
  return result.error ? { ...result, values: { username, name }, credentials: prev.credentials } : result;
}

export async function resetPassword(_: AdminState, form: FormData): Promise<AdminState> {
  return safely<AdminState>("student.reset_password", async () => {
    const admin = await requireAdmin();
    const id = parseId(form.get("id"));
    if (!id) return NOT_FOUND;
    const password = generatePassword();
    const [student] = await db
      .update(users)
      .set({ passwordHash: await bcrypt.hash(password, 10), sessionVersion: sql`${users.sessionVersion} + 1` })
      .where(isStudent(id))
      .returning({ username: users.username });
    if (!student) return NOT_FOUND;
    log("admin.password_reset", { actor: admin.id, target: id });
    return { credentials: { username: student.username, password } };
  });
}

export async function renameStudent(_: AdminState, form: FormData): Promise<AdminState> {
  return safely<AdminState>("student.rename", async () => {
    const admin = await requireAdmin();
    const id = parseId(form.get("id"));
    const name = String(form.get("name") ?? "").trim().slice(0, MAX_NAME);
    if (!id) return NOT_FOUND;
    if (!name) return { error: "Ismni kiriting" };
    const [student] = await db.update(users).set({ name }).where(isStudent(id)).returning({ id: users.id });
    if (!student) return NOT_FOUND;
    log("admin.student_renamed", { actor: admin.id, target: id });
    refresh();
    return { success: "Saqlandi" };
  });
}

export async function deleteStudent(form: FormData) {
  const admin = await requireAdmin();
  const id = parseId(form.get("id"));
  if (id) {
    await db.delete(users).where(isStudent(id));
    log("admin.student_deleted", { actor: admin.id, target: id });
  }
  revalidatePath("/admin");
  redirect("/admin");
}

export async function adminUnlinkHandle(form: FormData) {
  const admin = await requireAdmin();
  const id = parseId(form.get("id"));
  const platform = String(form.get("platform")) as Platform;
  if (!id || !PLATFORMS.includes(platform)) return;
  await removeHandle(id, platform);
  log("admin.handle_unlinked", { actor: admin.id, target: id, platform });
  refresh();
}

/**
 * AtCoder yechimlari sinxronlanmay qolganda: masalani qo'lda belgilash yoki belgini olib tashlash.
 * Sahifani tugmaning o'zi yangilaydi: bu yerda yangilansa, javob butun sahifani (Codeforces so'rovi bilan) kutib qoladi.
 */
export async function setManualSolve(_: AdminState, form: FormData): Promise<AdminState> {
  return safely<AdminState>("student.manual_solve", async () => {
    const admin = await requireAdmin();
    const id = parseId(form.get("id"));
    const problem = String(form.get("problem"));
    const solved = form.get("solved") === "1";
    if (!id) return NOT_FOUND;
    const [student] = await db.select({ id: users.id }).from(users).where(isStudent(id));
    if (!student) return NOT_FOUND;
    if (!solved) await unmarkSolved(id, problem);
    else if (!(await markSolved(id, problem))) return { error: "Masala topilmadi" };
    log(solved ? "admin.solve_marked" : "admin.solve_unmarked", { actor: admin.id, target: id, problem });
    return {};
  });
}

export async function adminSyncStudent(_: AdminState, form: FormData): Promise<AdminState> {
  return safely<AdminState>("student.sync", async () => {
    await requireAdmin();
    const id = parseId(form.get("id"));
    if (!id) return NOT_FOUND;
    // Sahifaning maxDuration'i (60 s) ichida qayta render'ga ham vaqt qolsin.
    const report = await syncUser(id, { manual: true, deadline: Date.now() + 40_000 });
    if (report.skipped) return { error: "Sinxronlash hozirgina bo'lgan. Bir daqiqadan keyin qayta urinib ko'ring." };
    refresh();
    const failed = report.platforms.filter((p) => !p.ok);
    if (failed.length === 0) return { success: "Sinxronlandi" };
    return {
      error: failed.map((p) => `${PLATFORM_LABEL[p.platform]}: ${p.error === HANDLE_NOT_FOUND ? "handle topilmadi" : p.error}`).join(" · "),
    };
  });
}
