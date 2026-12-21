import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

export const PLATFORMS = ["codeforces", "atcoder", "kep"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const ROLES = ["admin", "student"] as const;
export type Role = (typeof ROLES)[number];

// CHECK'lar matnli "enum"larni bazada ham majburlaydi (Studio yoki SQL orqali yozilganda ham).
const oneOf = (column: AnyPgColumn, values: readonly string[]) =>
  sql`${column} in (${sql.raw(values.map((v) => `'${v}'`).join(", "))})`;
const isProblemKey = (column: AnyPgColumn) => sql`${column} ~ '^(cf|ac|kep):[A-Za-z0-9_-]+$'`;

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    username: text("username").notNull().unique(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ROLES }).notNull().default("student"),
    // Parol almashtirilganda va "Chiqish"da oshiriladi — eski sessiyalar bekor bo'ladi.
    sessionVersion: integer("session_version").notNull().default(0),
    // Oxirgi MUVAFFAQIYATLI sinxronlash (ekranda ko'rsatiladi).
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
    // Oxirgi urinish boshlangan vaqt: parallel sinxronlashdan qulf va qayta urinish hisobi.
    syncStartedAt: timestamp("sync_started_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("users_role_ck", oneOf(t.role, ROLES)),
    check("users_username_lower_ck", sql`${t.username} = lower(${t.username})`),
  ],
);

/** Tasdiqlangan (egaligi isbotlangan) handle'lar. */
export const handles = pgTable(
  "handles",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    platform: text("platform", { enum: PLATFORMS }).notNull(),
    handle: text("handle").notNull(),
    // Platformaga xos sinxronizatsiya kursori (AtCoder: from_second, Codeforces: 1 = to'liq yuklangan).
    cursor: bigint("cursor", { mode: "number" }),
    // Oxirgi sinxronlash xatosi; HANDLE_NOT_FOUND bo'lsa, avtomatik sinxronlash bu handle'ni o'tkazib yuboradi.
    lastError: text("last_error"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.platform] }),
    uniqueIndex("handles_platform_handle_uq").on(t.platform, sql`lower(${t.handle})`),
    check("handles_platform_ck", oneOf(t.platform, PLATFORMS)),
  ],
);

/** Davom etayotgan handle tasdiqlash jarayonlari. */
export const verifications = pgTable(
  "verifications",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    platform: text("platform", { enum: PLATFORMS }).notNull(),
    handle: text("handle").notNull(),
    // Codeforces: masala ("4/A"), AtCoder: profilga yoziladigan kod.
    challenge: text("challenge").notNull(),
    // Codeforces/Kep: boshlangan paytdagi oxirgi urinish id'si — faqat undan keyingilari hisobga olinadi.
    watermark: bigint("watermark", { mode: "number" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.platform] }),
    check("verifications_platform_ck", oneOf(t.platform, PLATFORMS)),
  ],
);

/** O'quvchi yechgan masalalar. problemKey: "cf:1234A", "ac:abc300_a". */
export const solves = pgTable(
  "solves",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    problemKey: text("problem_key").notNull(),
    solvedAt: timestamp("solved_at", { withTimezone: true }).notNull(),
    // Admin qo'lda belgilagan (faqat AtCoder); sinxronlash haqiqiy yechimni topsa, false bo'ladi.
    manual: boolean("manual").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.userId, t.problemKey] }), index("solves_key_idx").on(t.problemKey)],
);

/** Mavzu oxiridagi masalalar — admin paneldan qo'shiladi. topicSlug: content/course.yaml dagi slug. */
export const topicProblems = pgTable(
  "topic_problems",
  {
    id: serial("id").primaryKey(),
    topicSlug: text("topic_slug").notNull(),
    problemKey: text("problem_key").notNull(),
    platform: text("platform", { enum: PLATFORMS }).notNull(),
    url: text("url").notNull(),
    title: text("title").notNull(),
    difficulty: text("difficulty", { enum: DIFFICULTIES }).notNull(),
    rating: integer("rating"),
    note: text("note"),
    position: integer("position").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("topic_problems_topic_key_uq").on(t.topicSlug, t.problemKey),
    index("topic_problems_topic_pos_idx").on(t.topicSlug, t.position),
    check("topic_problems_platform_ck", oneOf(t.platform, PLATFORMS)),
    check("topic_problems_difficulty_ck", oneOf(t.difficulty, DIFFICULTIES)),
    check("topic_problems_key_ck", isProblemKey(t.problemKey)),
  ],
);

/** Masala shartining o'zbekcha tarjimasi (Markdown). Repo ochiq bo'lgani uchun matn faylda emas, bazada. */
export const problemTranslations = pgTable(
  "problem_translations",
  {
    problemKey: text("problem_key").primaryKey(),
    body: text("body").notNull(),
  },
  (t) => [check("problem_translations_key_ck", isProblemKey(t.problemKey))],
);

/** Urinishlar hisobi: login, handle tasdiqlash, fon sinxronlash (src/lib/rate-limit.ts). */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export type User = typeof users.$inferSelect;
export type Problem = typeof topicProblems.$inferSelect & { translated: boolean };
export type Handle = typeof handles.$inferSelect;
export type Verification = typeof verifications.$inferSelect;
