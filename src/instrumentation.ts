import type { Instrumentation } from "next";
import { logError } from "@/lib/log";

/** Sozlama xatolari birinchi foydalanuvchi so'rovida emas, server ishga tushganda logda ko'rinsin. */
export function register() {
  const env = process.env;
  const problems = [
    !env.DATABASE_URL && "DATABASE_URL o'rnatilmagan",
    (env.SESSION_SECRET ?? "").length < 32 && "SESSION_SECRET yo'q yoki 32 belgidan qisqa",
    env.NODE_ENV === "production" && (env.CRON_SECRET ?? "").length < 32 && "CRON_SECRET yo'q yoki 32 belgidan qisqa (tungi sinxronlash 401 qaytaradi)",
  ].filter((p) => p !== false);
  if (problems.length > 0) logError("config.invalid", problems.join("; "));
}

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : undefined;
  // So'rov qatori (?next=...) yozilmaydi.
  logError("request.error", error, { digest, method: request.method, path: request.path.split("?")[0], route: context.routePath, type: context.routeType });
};
