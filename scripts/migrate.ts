/**
 * drizzle/ papkasidagi hali qo'llanmagan migratsiyalarni bitta tranzaksiyada qo'llaydi.
 *   npm run db:migrate         → .env.local dagi baza
 *   npm run db:migrate:prod    → .env.prod dagi baza
 * (`drizzle-kit migrate` xato sababini ko'rsatmay to'xtaydi, shuning uchun o'sha migrator shu yerda chaqiriladi.)
 */
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { databaseUrl } from "./env";

async function main() {
  const pool = new Pool({ connectionString: databaseUrl() });
  // So'rov xatosi migrate()'dan keladi; bu esa bo'sh turgan ulanish uzilganda skript yiqilmasligi uchun.
  pool.on("error", () => {});
  try {
    await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
    console.log("✓ Baza yangilangan");
  } finally {
    await pool.end();
  }
}

type Wrapped = { message?: string; code?: string; cause?: Wrapped; error?: Wrapped; errors?: Wrapped[] };

/** Asl sabab: drizzle uni cause'ga, WebSocket (ulanish) xatosi esa error'ga o'raydi. */
function rootCause(e: Wrapped): string {
  const inner = e.cause ?? e.error ?? e.errors?.[0];
  return (inner && rootCause(inner)) || e.message || e.code || "bazaga ulanib bo'lmadi (manzil va internetni tekshiring)";
}

main().catch((e: Wrapped) => {
  console.error(`✗ Migratsiya qo'llanmadi: ${rootCause(e)}`);
  process.exitCode = 1;
});
