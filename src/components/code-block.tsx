"use client";

import { useRef } from "react";
import { CopyButton } from "./copy-button";

export function CodeBlock({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLPreElement>(null);
  return (
    <div className="code-block group">
      <CopyButton target={ref} className="code-copy" label="Kodni nusxalash" />
      {/* tabIndex — uzun qatorlarni klaviatura bilan ham surish uchun */}
      <pre ref={ref} tabIndex={0}>
        {children}
      </pre>
    </div>
  );
}
