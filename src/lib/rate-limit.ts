import "server-only";
import { eq, lt, sql } from "drizzle-orm";
import { db, rateLimits } from "@/db";

/** Bitta urinishni atomik hisoblaydi; oynadagi (windowSec) urinishlar limit'dan oshmagan bo'lsa true. */
export async function allow(key: string, limit: number, windowSec: number) {
  const fresh = sql`now() + make_interval(secs => ${windowSec})`;
  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1, resetAt: fresh })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.resetAt} < now() then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${rateLimits.resetAt} < now() then ${fresh} else ${rateLimits.resetAt} end`,
      },
    })
    .returning({ count: rateLimits.count });
  return row.count <= limit;
}

export async function resetLimit(key: string) {
  await db.delete(rateLimits).where(eq(rateLimits.key, key));
}

export async function deleteExpiredLimits() {
  await db.delete(rateLimits).where(lt(rateLimits.resetAt, sql`now()`));
}
