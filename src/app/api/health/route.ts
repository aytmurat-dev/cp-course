import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { logError } from "@/lib/log";

export const dynamic = "force-dynamic";

/** Tashqi monitoring uchun: sayt va baza ishlayaptimi? */
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    logError("health", e);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
