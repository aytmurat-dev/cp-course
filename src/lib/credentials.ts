import type { Role } from "@/db/schema";

export const USERNAME_RE = /^[a-z0-9_.-]{3,32}$/;
export const MIN_PASSWORD: Record<Role, number> = { admin: 12, student: 8 };

// Eng ko'p uchraydigan, uzunlik talabidan o'tib ketadigan parollar.
const COMMON = /^(12345678\d*|0123456789|987654321\d*|(.)\2+|password\d*|parol\d+|qwerty\w*|asdfghjk\w*|1q2w3e4r\w*|1qaz2wsx\w*|iloveyou\d*|admin\d*|abcd1234|11223344|uzbekistan\d*)$/i;

/** Parol rolga mos bo'lmasa — xato matni, aks holda null. */
export function passwordError(password: string, role: Role, username = ""): string | null {
  if (password.length < MIN_PASSWORD[role]) return `Parol kamida ${MIN_PASSWORD[role]} belgidan iborat bo'lsin`;
  // bcrypt 72 baytdan keyingi qismini e'tiborga olmaydi.
  if (new TextEncoder().encode(password).length > 72) return "Parol juda uzun (ko'pi bilan 72 bayt)";
  if (COMMON.test(password) || password.toLowerCase() === username) return "Bu parol juda oson topiladi, boshqasini tanlang";
  return null;
}

export function generatePassword(length = 10) {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
}
