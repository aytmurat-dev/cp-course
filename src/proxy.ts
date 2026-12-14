import { NextResponse, type NextRequest } from "next/server";
import { PATH_HEADER } from "@/lib/next-path";

/** Har bir sahifaga: nonce'li CSP va so'ralgan yo'l (login'dan keyin qaytish uchun). */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const isDev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'", // KaTeX va progress chiziqlari style="" ishlatadi
    "img-src 'self' data: https:", // masala shartlaridagi rasmlar platformalardan keladi
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", csp); // Next skriptlarga nonce'ni shu yerdan oladi
  headers.set(PATH_HEADER, request.nextUrl.pathname + request.nextUrl.search);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = { matcher: "/((?!api/|_next/static|_next/image|favicon.ico|robots.txt).*)" };
