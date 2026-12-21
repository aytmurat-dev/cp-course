import "server-only";
import { and, eq, like } from "drizzle-orm";
import { db, handles, solves, type Platform } from "@/db";
import { PLATFORM_PREFIX } from "./problems";

export async function getUserHandles(userId: number) {
  return db.select().from(handles).where(eq(handles.userId, userId));
}

/** Shu platformadan yuklangan yechimlarni o'chirish so'rovi: ular handle bilan birga yuradi, admin qo'lda belgilaganlari qoladi. */
export const deletePlatformSolves = (userId: number, platform: Platform) =>
  db
    .delete(solves)
    .where(and(eq(solves.userId, userId), eq(solves.manual, false), like(solves.problemKey, `${PLATFORM_PREFIX[platform]}:%`)));

/** Handle'ni va undan yuklangan yechimlarni o'chiradi (qayta ulansa, yechimlar yana yuklanadi). */
export async function removeHandle(userId: number, platform: Platform) {
  await db.batch([
    db.delete(handles).where(and(eq(handles.userId, userId), eq(handles.platform, platform))),
    deletePlatformSolves(userId, platform),
  ]);
}
