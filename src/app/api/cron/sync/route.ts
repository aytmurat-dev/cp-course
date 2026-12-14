import { lt } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db, verifications } from "@/db";
import { logError } from "@/lib/log";
import { deleteExpiredLimits } from "@/lib/rate-limit";
import { syncAll } from "@/lib/sync";

// Vercel Hobby (Fluid compute) ruxsat beradigan eng katta qiymat.
export const maxDuration = 300;

/** Vercel Cron: har kuni barcha o'quvchilarni sinxronlaydi (vercel.json). Natijasi logda: evt "sync.all". */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) logError("cron.config", "CRON_SECRET o'rnatilmagan — tungi sinxronlash ishlamaydi");
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    await deleteExpiredLimits();
    await db.delete(verifications).where(lt(verifications.createdAt, new Date(Date.now() - 24 * 3600_000)));
  } catch (e) {
    logError("cron.cleanup", e);
  }

  const result = await syncAll(Date.now() + (maxDuration - 60) * 1000);
  // Vercel'da xato bo'lib ko'rinsin: vaqt yetmadi yoki hech kim sinxronlanmadi.
  const broken = result.done < result.total || (result.total > 0 && result.failed === result.total);
  return NextResponse.json(result, { status: broken ? 500 : 200 });
}
