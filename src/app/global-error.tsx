"use client";

import { ErrorMessage, type ErrorProps } from "@/components/error-message";
import "./globals.css";

export default function GlobalError(props: ErrorProps) {
  return (
    <html lang="uz">
      <body>
        <title>Xato</title>
        <main className="px-4">
          <ErrorMessage {...props} />
        </main>
      </body>
    </html>
  );
}
