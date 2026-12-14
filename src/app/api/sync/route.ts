import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { syncUser } from "@/lib/sync";

export const maxDuration = 120;

/** Joriy foydalanuvchining yechimlarini sinxronlaydi. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { manual?: boolean } | null;
  const report = await syncUser(user.id, { manual: body?.manual === true, deadline: Date.now() + (maxDuration - 10) * 1000 });
  return NextResponse.json(report);
}
