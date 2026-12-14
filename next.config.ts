import type { NextConfig } from "next";

// Content-Security-Policy har so'rovda nonce bilan src/proxy.ts da qo'yiladi.
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: () => Promise.resolve([{ source: "/:path*", headers: securityHeaders }]),
  // Har bir sahifa foydalanuvchiga bog'liq (sessiya, yechimlar), shuning uchun
  // klassik dinamik rendering ishlatiladi.
  cacheComponents: false,
  // Markdown mavzular runtime'da fs orqali o'qiladi — Vercel funksiyalariga qo'shilsin.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
