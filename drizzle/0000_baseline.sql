-- Boshlang'ich sxema. Idempotent: `db:push` bilan yaratilgan mavjud bazada hech narsani o'zgartirmaydi.
CREATE TABLE IF NOT EXISTS "handles" (
	"user_id" integer NOT NULL,
	"platform" text NOT NULL,
	"handle" text NOT NULL,
	"cursor" bigint,
	"verified_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "handles_user_id_platform_pk" PRIMARY KEY("user_id","platform")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "problem_translations" (
	"problem_key" text PRIMARY KEY NOT NULL,
	"body" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "solves" (
	"user_id" integer NOT NULL,
	"problem_key" text NOT NULL,
	"solved_at" timestamp with time zone NOT NULL,
	CONSTRAINT "solves_user_id_problem_key_pk" PRIMARY KEY("user_id","problem_key")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "topic_problems" (
	"id" serial PRIMARY KEY NOT NULL,
	"topic_slug" text NOT NULL,
	"problem_key" text NOT NULL,
	"platform" text NOT NULL,
	"url" text NOT NULL,
	"title" text NOT NULL,
	"difficulty" text NOT NULL,
	"rating" integer,
	"note" text,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'student' NOT NULL,
	"session_version" integer DEFAULT 0 NOT NULL,
	"last_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "verifications" (
	"user_id" integer NOT NULL,
	"platform" text NOT NULL,
	"handle" text NOT NULL,
	"challenge" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "verifications_user_id_platform_pk" PRIMARY KEY("user_id","platform")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "handles" ADD CONSTRAINT "handles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "solves" ADD CONSTRAINT "solves_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "verifications" ADD CONSTRAINT "verifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "handles_platform_handle_uq" ON "handles" USING btree ("platform",lower("handle"));--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "solves_key_idx" ON "solves" USING btree ("problem_key");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "topic_problems_topic_key_uq" ON "topic_problems" USING btree ("topic_slug","problem_key");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "topic_problems_topic_pos_idx" ON "topic_problems" USING btree ("topic_slug","position");