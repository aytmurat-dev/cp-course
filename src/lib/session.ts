import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import type { Role, User } from "@/db/schema";

const COOKIE = "session";
const DAY = 60 * 60 * 24;
const MAX_AGE: Record<Role, number> = { student: 30 * DAY, admin: 7 * DAY };

/** c — akkaunt yaratilgan vaqt: baza qayta yaratilsa, shu id'ga tushgan boshqa odamning sessiyasi bo'lib qolmaydi. */
type SessionPayload = { uid: number; v: number; c?: number };

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET kamida 32 belgidan iborat bo'lishi kerak");
  return new TextEncoder().encode(s);
}

export async function createSession(user: Pick<User, "id" | "role" | "sessionVersion" | "createdAt">) {
  const maxAge = MAX_AGE[user.role];
  const token = await new SignJWT({ uid: user.id, v: user.sessionVersion, c: user.createdAt.getTime() } satisfies SessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function readSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const key = secret(); // sozlama xatosi "sessiya yo'q" bo'lib ko'rinmasin
  try {
    const { payload } = await jwtVerify<SessionPayload>(token, key, { algorithms: ["HS256"] });
    return typeof payload.uid === "number" ? { uid: payload.uid, v: payload.v ?? 0, c: payload.c } : null;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}
