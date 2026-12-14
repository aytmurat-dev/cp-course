"use client";

import { useRef } from "react";
import { CopyButton } from "./copy-button";

/** Bir marta ko'rsatiladigan login va parol. */
export function Credentials({ username, password }: { username: string; password: string }) {
  const ref = useRef<HTMLPreElement>(null);
  return (
    <div role="status" className="rounded-lg bg-ok/10 p-3 text-sm ring-1 ring-ok/25">
      <p className="font-bold text-ok">O&apos;quvchiga yuboring (parol qayta ko&apos;rsatilmaydi):</p>
      <pre ref={ref} className="mt-2 select-all font-mono text-fg">{`Login: ${username}\nParol: ${password}`}</pre>
      <CopyButton target={ref} className="mt-2 text-xs font-semibold text-accent hover:underline" />
    </div>
  );
}
