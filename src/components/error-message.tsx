"use client";

import { unstable_isUnrecognizedActionError } from "next/navigation";
import { useEffect } from "react";
import { Button } from "./ui";

export type ErrorProps = { error: unknown; retry: () => void };

/** Kutilmagan xato: nima bo'lganini tushuntiradi va qayta urinish tugmasini beradi. */
export function ErrorMessage({ error, retry }: ErrorProps) {
  // Sayt yangilangan, ochiq sahifa esa eski — faqat qayta yuklash yordam beradi.
  const outdated = unstable_isUnrecognizedActionError(error);
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;
  useEffect(() => console.error(error), [error]);

  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-extrabold">{outdated ? "Sayt yangilandi" : "Nimadir ishlamadi"}</h1>
      <p className="max-w-md text-muted">
        {outdated
          ? "Davom etish uchun sahifani qayta yuklang."
          : "Server yoki tarmoqda vaqtinchalik xato. Birozdan keyin qayta urinib ko'ring; takrorlansa, administratorga xabar bering."}
      </p>
      <Button type="button" onClick={() => (outdated ? window.location.reload() : retry())}>
        {outdated ? "Sahifani yangilash" : "Qayta urinish"}
      </Button>
      {digest && <p className="text-xs text-faint">Xato kodi: {digest}</p>}
    </div>
  );
}
