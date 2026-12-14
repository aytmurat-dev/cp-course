"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Platform } from "@/db/schema";
import { PLATFORM_LABEL } from "@/lib/problems";

type Report = { skipped?: boolean; platforms?: { platform: Platform; ok: boolean }[] };

/**
 * Ma'lumot eskirgan bo'lsa, sahifa ochilganda fon rejimida sinxronlaydi.
 * "Yangilash" tugmasi bilan qo'lda ham ishga tushirish mumkin.
 */
export function SyncStatus({ stale, lastSynced, handles }: { stale: boolean; lastSynced: string; handles: { platform: Platform; notFound: boolean }[] }) {
  const hasHandles = handles.length > 0;
  const notFound = handles.filter((h) => h.notFound).map((h) => PLATFORM_LABEL[h.platform]);
  const router = useRouter();
  const [state, setState] = useState<"idle" | "syncing" | "skipped" | "error">("idle");
  const [failed, setFailed] = useState<string[]>([]);
  const started = useRef(false);

  const run = useCallback(
    async (manual: boolean) => {
      setState("syncing");
      try {
        const res = await fetch("/api/sync", { method: "POST", body: JSON.stringify({ manual }) });
        if (!res.ok) throw new Error();
        // Bitta platforma ishlamasa ham javob 200 bo'ladi — qaysilari xato berganini ko'rsatamiz.
        const report = (await res.json()) as Report;
        const bad = (report.platforms ?? []).filter((p) => !p.ok).map((p) => PLATFORM_LABEL[p.platform]);
        setFailed(bad);
        setState(bad.length ? "error" : report.skipped ? "skipped" : "idle");
        router.refresh();
      } catch {
        setFailed([]);
        setState("error");
      }
    },
    [router],
  );

  useEffect(() => {
    if (stale && hasHandles && !started.current) {
      started.current = true;
      void run(false);
    }
  }, [stale, hasHandles, run]);

  if (!hasHandles) {
    return (
      <Link href="/settings" className="text-sm font-semibold text-warn hover:underline">
        Natijalar avtomatik belgilanishi uchun handle&apos;laringizni ulang →
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
      <span role="status">
        {state === "syncing"
          ? "Sinxronlanmoqda…"
          : state === "error"
            ? `Sinxronlashda xato${failed.length ? ` (${failed.join(", ")})` : ""} — birozdan keyin qayta urinib ko'ring`
            : state === "skipped"
              ? "Sinxronlash hozirgina bo'lgan — bir daqiqadan keyin qayta urinib ko'ring"
              : `Oxirgi yangilanish: ${lastSynced}`}
      </span>
      <button
        type="button"
        onClick={() => run(true)}
        disabled={state === "syncing"}
        className="rounded-md px-2 py-1 font-semibold text-accent ring-1 ring-line hover:ring-line-strong disabled:opacity-50"
      >
        Yangilash
      </button>
      {notFound.length > 0 && (
        <Link href="/settings" className="w-full font-semibold text-bad hover:underline">
          {notFound.join(", ")}: handle topilmadi — sozlamalarda qayta ulang →
        </Link>
      )}
    </div>
  );
}
