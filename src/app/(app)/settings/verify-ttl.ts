import type { Platform, Verification } from "@/db/schema";

/** Tasdiqlash topshirig'i qancha vaqt amal qiladi. */
export const VERIFY_TTL_MIN: Record<Platform, number> = { codeforces: 15, atcoder: 60, kep: 15 };

export const verificationExpiresAt = (v: Pick<Verification, "platform" | "createdAt">) =>
  new Date(v.createdAt.getTime() + VERIFY_TTL_MIN[v.platform] * 60_000);
