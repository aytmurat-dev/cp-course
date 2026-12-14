"use client";

import { useState, type RefObject } from "react";

type Props = { target: RefObject<HTMLElement | null>; className: string; label?: string };

/** target matnini nusxalaydi. Brauzer ruxsat bermasa (masalan Telegram ichida), matnni belgilab beradi. */
export function CopyButton({ target, className, label }: Props) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    const el = target.current;
    if (!el) return;
    try {
      await navigator.clipboard.writeText(el.innerText);
      setState("copied");
    } catch {
      window.getSelection()?.selectAllChildren(el);
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  return (
    <button type="button" onClick={copy} className={className} aria-label={state === "idle" ? label : undefined}>
      <span aria-live="polite">
        {state === "copied" ? "Nusxalandi" : state === "failed" ? "Matn belgilandi — o'zingiz nusxalang" : "Nusxalash"}
      </span>
    </button>
  );
}
