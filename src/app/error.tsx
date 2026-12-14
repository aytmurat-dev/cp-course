"use client";

import { ErrorMessage, type ErrorProps } from "@/components/error-message";

export default function RootError(props: ErrorProps) {
  return (
    <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4">
      <ErrorMessage {...props} />
    </main>
  );
}
