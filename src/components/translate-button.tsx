"use client";

import { lazy, Suspense, useRef, useState } from "react";
import type { Problem } from "@/db/schema";
import { getTranslation } from "./translation-action";

// Markdown + KaTeX og'ir — faqat tugma bosilganda yuklanadi.
const Markdown = lazy(() =>
  import("./markdown")
    .then((m) => ({ default: m.Markdown }))
    // Tarmoq uzilsa yoki sayt yangilangan bo'lsa, butun sahifa emas, faqat oyna ichida xato ko'rinsin.
    .catch(() => ({ default: () => <p role="alert" className="text-bad">Tarjimani ko&apos;rsatib bo&apos;lmadi. Sahifani yangilab, qayta urinib ko&apos;ring.</p> })),
);

/** Masala shartini o'zbek tilida modal oynada ochadi. Tarjimasi yo'q masalada ko'rinmaydi. */
export function TranslateButton({ problem }: { problem: Problem }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [body, setBody] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!problem.translated) return null;

  async function open() {
    dialog.current?.showModal();
    setError(null);
    if (body) return;
    try {
      const translation = await getTranslation(problem.problemKey);
      setBody(translation);
      if (!translation) setError("Bu masalaning tarjimasi topilmadi.");
    } catch {
      setError("Tarjimani yuklab bo'lmadi. Oynani yopib, qayta urinib ko'ring.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        title="O'zbekcha tarjimasi"
        aria-label={`${problem.title}: o'zbekcha tarjimasi`}
        className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-accent"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden>
          <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-label={problem.title}
        // Oyna tashqarisi (fon) bosilsa yopiladi.
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="card m-auto max-h-[90dvh] w-[min(52rem,calc(100vw-2rem))] overflow-y-auto whitespace-normal text-left text-fg backdrop:bg-black/70"
      >
        <div className="sticky top-0 z-10 flex items-center gap-4 border-b border-line bg-surface px-5 py-3">
          <h2 className="min-w-0 flex-1 text-lg font-extrabold">{problem.title}</h2>
          <a href={problem.url} target="_blank" rel="noreferrer" className="shrink-0 text-sm font-semibold text-accent hover:underline">
            Asl nusxa ↗
          </a>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Yopish" className="shrink-0 rounded-md px-2 py-1 text-muted hover:bg-surface-2 hover:text-fg">
            ✕
          </button>
        </div>
        <div className="px-5 py-4">
          {error ? (
            <p role="alert" className="text-bad">{error}</p>
          ) : (
            <Suspense fallback={<p role="status" className="text-muted">Yuklanmoqda…</p>}>
              {body ? <Markdown>{body}</Markdown> : <p role="status" className="text-muted">Yuklanmoqda…</p>}
            </Suspense>
          )}
        </div>
      </dialog>
    </>
  );
}
