"use server";

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, users } from "@/db";
import { safely } from "@/lib/action";
import { getCurrentUser } from "@/lib/auth";
import { log, logError } from "@/lib/log";
import { safeNextPath } from "@/lib/next-path";
import { allow, resetLimit } from "@/lib/rate-limit";
import { createSession, deleteSession } from "@/lib/session";

// Hech kim bilmaydigan tasodifiy satr hash'i (cost 10): login topilmaganda ham javob vaqti bir xil bo'lsin.
const DUMMY_HASH = "$2b$10$M1Zl2eTZffflJB2JQBXo4OWdpXPDFz0fOQeKlfkFGeHWG9y3wzzza";

const WINDOW_SEC = 15 * 60;
/** Bitta IP'dan bitta login'ga urinishlar. */
const MAX_PER_USERNAME = 10;
/** Bitta IP'dan jami urinishlar (butun sinf bitta IP ortida bo'lishi mumkin). */
const MAX_PER_IP = 200;

export type LoginState = { error?: string; username?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!username || !password) return { error: "Login va parolni kiriting", username };
  const result = await safely("login", () => attempt(username, password, safeNextPath(form.get("next"))));
  return { ...result, username };
}

async function attempt(username: string, password: string, next: string | null): Promise<LoginState> {
  const wrong = { error: "Login yoki parol noto'g'ri" };
  if (username.length > 64) return wrong;

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const userKey = `login:${ip}:${username}`;
  if (!(await allow(`login:${ip}`, MAX_PER_IP, WINDOW_SEC)) || !(await allow(userKey, MAX_PER_USERNAME, WINDOW_SEC))) {
    log("auth.login_blocked", { username, ip });
    return { error: "Urinishlar juda ko'p. 15 daqiqadan keyin qayta urinib ko'ring." };
  }

  const [user] = await db.select().from(users).where(eq(users.username, username));
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    log("auth.login_failed", { username, ip });
    return wrong;
  }

  await resetLimit(userKey);
  await createSession(user);
  log("auth.login", { userId: user.id, role: user.role, ip });
  redirect(next ?? (user.role === "admin" ? "/admin" : "/topics"));
}

/** Sessiyani serverda ham bekor qiladi: foydalanuvchi barcha qurilmalardan chiqadi. */
export async function logout() {
  try {
    const user = await getCurrentUser();
    if (user) await db.update(users).set({ sessionVersion: sql`${users.sessionVersion} + 1` }).where(eq(users.id, user.id));
  } catch (e) {
    logError("auth.logout", e);
  }
  await deleteSession();
  redirect("/");
}
