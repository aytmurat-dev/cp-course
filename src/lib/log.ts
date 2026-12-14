/** Bitta qatorli JSON log: Vercel Logs'da evt bo'yicha qidiriladi. Parol, hash va tokenlarni bermang. */
export function log(evt: string, fields: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ evt, ...fields }));
}

export function logError(evt: string, error: unknown, fields: Record<string, unknown> = {}) {
  console.error(JSON.stringify({ evt, level: "error", error: describeError(error), ...fields }));
}

/** Drizzle xatosining matnida SQL parametrlari (masalan parol hash'i) bo'ladi — faqat sababini olamiz. */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  if (error.message.startsWith("Failed query")) {
    const cause = error.cause;
    return `DB: ${cause instanceof Error ? `${(cause as { code?: string }).code ?? cause.name} ${cause.message}` : "noma'lum xato"}`;
  }
  return `${error.name}: ${error.message}`;
}

/** Postgres unique_violation (drizzle asl xatoni cause'ga o'raydi). */
export function isUniqueViolation(error: unknown) {
  const cause = error instanceof Error ? (error.cause as { code?: string } | undefined) : undefined;
  return cause?.code === "23505";
}
