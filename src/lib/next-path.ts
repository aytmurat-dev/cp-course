/** So'ralgan yo'l (path + query) — src/proxy.ts server komponentlarga shu header orqali uzatadi. */
export const PATH_HEADER = "x-request-path";

/** Login'dan keyin qaytiladigan manzil: faqat shu saytdagi yo'l, aks holda null. */
export function safeNextPath(next: unknown): string | null {
  if (typeof next !== "string" || !next.startsWith("/")) return null;
  const base = "http://site.invalid";
  if (!URL.canParse(next, base)) return null;
  const url = new URL(next, base);
  if (url.origin !== base || url.pathname.startsWith("//") || url.pathname === "/login") return null;
  return url.pathname + url.search;
}
