/**
 * Admin akkauntini yaratadi yoki parolini yangilaydi (parol unutilganda ham shu).
 *   npm run admin -- <login> ["Ism Familiya"] [--promote]
 *
 * Parol avtomatik yaratiladi va bir marta ko'rsatiladi. O'zingiz tanlamoqchi bo'lsangiz — ADMIN_PASSWORD muhit
 * o'zgaruvchisi orqali (buyruq argumenti shell tarixida va protsesslar ro'yxatida qolib ketadi).
 * --promote — mavjud o'quvchini adminga aylantirishga ruxsat.
 */
import { databaseUrl } from "./env";
import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { generatePassword, passwordError, USERNAME_RE } from "../src/lib/credentials";
import { describeError } from "../src/lib/log";

const fail = (message: string): never => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

async function main() {
  const promote = process.argv.includes("--promote");
  const [login = "", name] = process.argv.slice(2).filter((a) => a !== "--promote");
  const username = login.trim().toLowerCase();
  if (!USERNAME_RE.test(username)) return fail('Foydalanish: npm run admin -- <login> ["Ism Familiya"] [--promote]');

  const chosen = process.env.ADMIN_PASSWORD;
  const password = chosen || generatePassword(16);
  const invalid = passwordError(password, "admin", username);
  if (invalid) return fail(invalid);

  databaseUrl();
  const { db, users } = await import("../src/db");
  const [existing] = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.username, username));
  if (existing?.role === "student" && !promote) {
    return fail(`"${username}" — o'quvchi akkaunti. Uni admin qilish uchun --promote qo'shing.`);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  if (existing) {
    await db
      .update(users)
      .set({ passwordHash, role: "admin", ...(name ? { name } : {}), sessionVersion: sql`${users.sessionVersion} + 1` })
      .where(eq(users.id, existing.id));
  } else {
    await db.insert(users).values({ username, name: name || "Admin", passwordHash, role: "admin" });
  }
  console.log(`✓ ${existing ? "Yangilandi" : "Yaratildi"}: ${username}`);
  if (!chosen) console.log(`  Parol (qayta ko'rsatilmaydi): ${password}`);
}

main().catch((e) => fail(describeError(e)));
