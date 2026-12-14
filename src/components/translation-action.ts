"use server";

import { eq } from "drizzle-orm";
import { db, problemTranslations } from "@/db";
import { requireUser } from "@/lib/auth";

/** Masala shartining o'zbekcha tarjimasi (Markdown) — faqat saytga kirganlarga, tugma bosilganda yuklanadi. */
export async function getTranslation(problemKey: string) {
  await requireUser();
  // Server action argumenti brauzerdan keladi — turi kafolatlanmagan.
  if (typeof problemKey !== "string" || problemKey.length > 100) return null;
  const [row] = await db.select().from(problemTranslations).where(eq(problemTranslations.problemKey, problemKey));
  return row?.body ?? null;
}
