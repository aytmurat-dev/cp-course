-- NOT VALID: yangi va o'zgartirilgan qatorlar tekshiriladi, eski qatorlar sabab migratsiya yiqilmaydi.
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"reset_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "handles" ADD COLUMN "last_error" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "sync_started_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "verifications" ADD COLUMN "watermark" bigint;--> statement-breakpoint
ALTER TABLE "handles" ADD CONSTRAINT "handles_platform_ck" CHECK ("handles"."platform" in ('codeforces', 'atcoder', 'kep')) NOT VALID;--> statement-breakpoint
ALTER TABLE "problem_translations" ADD CONSTRAINT "problem_translations_key_ck" CHECK ("problem_translations"."problem_key" ~ '^(cf|ac|kep):[A-Za-z0-9_-]+$') NOT VALID;--> statement-breakpoint
ALTER TABLE "topic_problems" ADD CONSTRAINT "topic_problems_platform_ck" CHECK ("topic_problems"."platform" in ('codeforces', 'atcoder', 'kep')) NOT VALID;--> statement-breakpoint
ALTER TABLE "topic_problems" ADD CONSTRAINT "topic_problems_difficulty_ck" CHECK ("topic_problems"."difficulty" in ('easy', 'medium', 'hard')) NOT VALID;--> statement-breakpoint
ALTER TABLE "topic_problems" ADD CONSTRAINT "topic_problems_key_ck" CHECK ("topic_problems"."problem_key" ~ '^(cf|ac|kep):[A-Za-z0-9_-]+$') NOT VALID;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_ck" CHECK ("users"."role" in ('admin', 'student')) NOT VALID;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_username_lower_ck" CHECK ("users"."username" = lower("users"."username")) NOT VALID;--> statement-breakpoint
ALTER TABLE "verifications" ADD CONSTRAINT "verifications_platform_ck" CHECK ("verifications"."platform" in ('codeforces', 'atcoder', 'kep')) NOT VALID;