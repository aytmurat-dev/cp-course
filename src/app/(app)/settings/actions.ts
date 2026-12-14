"use server";

import bcrypt from "bcryptjs";
import { and, eq, gt, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, handles, PLATFORMS, users, verifications, type Platform } from "@/db";
import { safely } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { passwordError } from "@/lib/credentials";
import { deletePlatformSolves, removeHandle } from "@/lib/handles";
import { checkVerification, getWatermark, JudgeError, lookupHandle, newChallenge } from "@/lib/judges";
import { isUniqueViolation, log, logError } from "@/lib/log";
import { PLATFORM_LABEL } from "@/lib/problems";
import { allow } from "@/lib/rate-limit";
import { createSession } from "@/lib/session";
import { VERIFY_TTL_MIN, verificationExpiresAt } from "./verify-ttl";

export type ActionState = {
  error?: string;
  success?: string;
  /** Xato bo'lganda formada saqlab qolinadi. */
  handle?: string;
  /** Xato qaysi tasdiqlash urinishiga tegishli (verifications.createdAt). */
  attempt?: string;
};

function readPlatform(form: FormData): Platform {
  const p = String(form.get("platform"));
  if (!(PLATFORMS as readonly string[]).includes(p)) throw new Error("Noto'g'ri platforma");
  return p as Platform;
}

function judgeError(e: unknown): ActionState {
  logError("verify.judge", e);
  const msg = e instanceof JudgeError ? e.message : "kutilmagan xato";
  return { error: `Platformaga ulanib bo'lmadi (${msg}). Birozdan so'ng qayta urinib ko'ring.` };
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  return safely<ActionState>("password.change", async () => {
    const user = await requireUser();
    const current = String(form.get("current") ?? "");
    const next = String(form.get("next") ?? "");
    const invalid = passwordError(next, user.role, user.username);
    if (invalid) return { error: invalid };
    if (next !== String(form.get("confirm") ?? "")) return { error: "Yangi parollar mos kelmadi" };

    if (!(await allow(`password:${user.id}`, 10, 15 * 60))) return { error: "Urinishlar juda ko'p. 15 daqiqadan keyin qayta urinib ko'ring." };
    const [row] = await db.select({ passwordHash: users.passwordHash }).from(users).where(eq(users.id, user.id));
    if (!(await bcrypt.compare(current, row.passwordHash))) return { error: "Joriy parol noto'g'ri" };

    const [updated] = await db
      .update(users)
      .set({ passwordHash: await bcrypt.hash(next, 10), sessionVersion: sql`${users.sessionVersion} + 1` })
      .where(eq(users.id, user.id))
      .returning();
    await createSession(updated);
    log("auth.password_changed", { userId: user.id });
    return { success: "Parol o'zgartirildi. Boshqa qurilmalardagi sessiyalar yopildi." };
  });
}

export async function startVerification(_: ActionState, form: FormData): Promise<ActionState> {
  const platform = readPlatform(form);
  const input = String(form.get("handle") ?? "").trim();
  if (!input) return { error: "Handle kiriting" };
  const result = await safely("verify.start", async () => start((await requireUser()).id, platform, input));
  return result.error ? { ...result, handle: input } : result;
}

async function start(userId: number, platform: Platform, input: string): Promise<ActionState> {
  if (!(await allow(`verify-start:${userId}`, 10, 3600))) return { error: "Urinishlar juda ko'p. Bir soatdan keyin qayta urinib ko'ring." };

  let handle: string | null;
  try {
    handle = await lookupHandle(platform, input);
  } catch (e) {
    return judgeError(e);
  }
  if (!handle) return { error: `${PLATFORM_LABEL[platform]}da "${input}" foydalanuvchisi topilmadi` };

  const [taken] = await db
    .select({ userId: handles.userId })
    .from(handles)
    .where(and(eq(handles.platform, platform), sql`lower(${handles.handle}) = lower(${handle})`, ne(handles.userId, userId)));
  if (taken) return { error: "Bu handle boshqa o'quvchiga ulangan. Xato bo'lsa, adminga murojaat qiling." };

  const pending = await db
    .select()
    .from(verifications)
    .where(
      and(
        eq(verifications.platform, platform),
        sql`lower(${verifications.handle}) = lower(${handle})`,
        gt(verifications.createdAt, new Date(Date.now() - VERIFY_TTL_MIN[platform] * 60_000)),
      ),
    );
  // Boshqa birov shu handle uchun yuborgan xato kod bizga hisoblanib ketmasin (va aksincha).
  if (pending.some((v) => v.userId !== userId)) {
    log("verify.contested", { userId, platform });
    return { error: `Bu handle'ni hozir boshqa o'quvchi tasdiqlamoqda. U sizniki bo'lsa, ${VERIFY_TTL_MIN[platform]} daqiqadan keyin urinib ko'ring yoki adminga yozing.` };
  }
  // Davom etayotgan topshiriq saqlanadi: qayta boshlash bilan qulay masalani tanlab bo'lmaydi.
  if (pending.length === 0) {
    let watermark: number | null;
    try {
      watermark = await getWatermark(platform, handle);
    } catch (e) {
      return judgeError(e);
    }
    const row = { userId, platform, handle, challenge: newChallenge(platform), watermark, createdAt: new Date() };
    await db
      .insert(verifications)
      .values(row)
      .onConflictDoUpdate({ target: [verifications.userId, verifications.platform], set: row });
  }
  revalidatePath("/settings");
  return {};
}

export async function confirmVerification(_: ActionState, form: FormData): Promise<ActionState> {
  const platform = readPlatform(form);
  return safely("verify.confirm", async () => confirm((await requireUser()).id, platform));
}

async function confirm(userId: number, platform: Platform): Promise<ActionState> {
  const where = and(eq(verifications.userId, userId), eq(verifications.platform, platform));
  const [v] = await db.select().from(verifications).where(where);
  if (!v) return { error: "Tasdiqlash jarayoni topilmadi. Qaytadan boshlang." };
  const attempt = v.createdAt.toISOString();

  if (Date.now() > verificationExpiresAt(v).getTime()) {
    await db.delete(verifications).where(where);
    revalidatePath("/settings");
    return { error: "Tasdiqlash muddati tugadi. Qaytadan boshlang." };
  }
  if (!(await allow(`verify-confirm:${userId}`, 10, 5 * 60))) {
    return { error: "Juda tez-tez tekshiryapsiz. 5 daqiqadan keyin qayta urinib ko'ring.", attempt };
  }

  let ok: boolean;
  try {
    ok = await checkVerification(platform, v.handle, v.challenge, v.watermark);
  } catch (e) {
    return { ...judgeError(e), attempt };
  }
  if (!ok) {
    return {
      attempt,
      error:
        platform === "codeforces"
          ? "Compilation Error topilmadi. Yuborganingizdan keyin 10–20 soniya kutib, qayta tekshiring."
          : platform === "kep"
            ? "Compilation error topilmadi (C++ tilida qwerty yuboring; Runtime error hisoblanmaydi). Yuborganingizdan keyin 10–20 soniya kutib, qayta tekshiring."
            : "Profilingizda kod topilmadi. Saqlaganingizga ishonch hosil qilib, qayta tekshiring.",
    };
  }

  const link = { handle: v.handle, cursor: null, lastError: null, verifiedAt: new Date() };
  try {
    await db.batch([
      db
        .insert(handles)
        .values({ userId, platform, ...link })
        .onConflictDoUpdate({ target: [handles.userId, handles.platform], set: link }),
      deletePlatformSolves(userId, platform), // oldingi handle'dan qolgan yechimlar
      db.delete(verifications).where(where),
      // Yechimlarni Mavzular sahifasi yuklaydi: u "eskirgan" ma'lumotni ko'rib, o'zi sinxronlaydi.
      db.update(users).set({ lastSyncedAt: null, syncStartedAt: null }).where(eq(users.id, userId)),
    ]);
  } catch (e) {
    if (isUniqueViolation(e)) return { error: "Bu handle boshqa o'quvchiga ulangan.", attempt };
    throw e;
  }
  log("handle.linked", { userId, platform });
  revalidatePath("/settings");
  return { success: "Handle ulandi. Yechgan masalalaringiz Mavzular sahifasini ochganingizda yuklanadi." };
}

export async function cancelVerification(form: FormData) {
  const user = await requireUser();
  const platform = readPlatform(form);
  await db.delete(verifications).where(and(eq(verifications.userId, user.id), eq(verifications.platform, platform)));
  revalidatePath("/settings");
}

export async function unlinkHandle(form: FormData) {
  const user = await requireUser();
  const platform = readPlatform(form);
  await removeHandle(user.id, platform);
  log("handle.unlinked", { userId: user.id, platform });
  revalidatePath("/settings");
}
