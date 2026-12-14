import { config } from "dotenv";

/**
 * Lokal skriptlar uchun muhit: Next.js bilan bir xil ustuvorlik (shell > .env.development.local > .env.local > .env).
 * Qaysi bazaga ulanayotgani chiqariladi — production'ga adashib yozib yubormaslik uchun.
 */
config({ path: [".env.development.local", ".env.local", ".env"], quiet: true });

export function databaseUrl() {
  // Migratsiya uchun huquqi kengroq alohida rol berish mumkin (docs/OPERATIONS.md).
  const url = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL o'rnatilmagan (.env.example ga qarang)");
  console.log(`Baza: ${new URL(url).host}`);
  return url;
}
