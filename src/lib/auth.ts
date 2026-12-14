import "server-only";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { db, users, type User } from "@/db";
import { log, logError } from "./log";
import { PATH_HEADER } from "./next-path";
import { readSession } from "./session";

export type SessionUser = Pick<User, "id" | "username" | "name" | "role" | "lastSyncedAt" | "syncStartedAt">;

/** Joriy foydalanuvchi (bitta so'rov ichida keshlanadi). */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await readSession();
  if (!session) return null;
  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      role: users.role,
      lastSyncedAt: users.lastSyncedAt,
      syncStartedAt: users.syncStartedAt,
      sessionVersion: users.sessionVersion,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, session.uid));
  if (!user || user.sessionVersion !== session.v) return null;
  // Eski (c'siz) token'lar muddati tugaguncha qabul qilinadi.
  if (session.c !== undefined && session.c !== user.createdAt.getTime()) return null;
  const { id, username, name, role, lastSyncedAt, syncStartedAt } = user;
  return { id, username, name, role, lastSyncedAt, syncStartedAt };
});

/** Ochiq sahifalar (bosh sahifa, 404) uchun: baza ishlamasa, mehmon deb hisoblanadi va sahifa ochilaveradi. */
export async function getVisitor() {
  try {
    return await getCurrentUser();
  } catch (e) {
    unstable_rethrow(e);
    logError("auth.visitor", e);
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    // So'ralgan sahifa (src/proxy.ts qo'yadi) — kirgandan keyin o'sha yerga qaytiladi.
    const path = (await headers()).get(PATH_HEADER);
    redirect(path && path !== "/" ? `/login?next=${encodeURIComponent(path)}` : "/login");
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") {
    log("auth.admin_denied", { userId: user.id });
    redirect("/topics");
  }
  return user;
}
