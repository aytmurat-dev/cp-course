# H4 — Database (Neon Postgres + Drizzle): schema, migrations, indexes, constraints, atomicity, driver, data protection

Auditor: H4 (horizontal, opus). Commit b738280. Audit only: no project file changed, no DB connection made, no external requests.

## Scope
Files read completely: `src/db/schema.ts` (111), `src/db/index.ts` (21), `drizzle.config.ts` (12), `package.json` (scripts and versions), `scripts/create-admin.ts` (37), `src/lib/sync.ts`, `src/lib/progress.ts`, `src/lib/handles.ts`, `src/lib/auth.ts`, `src/lib/content.ts`, `src/app/(app)/admin/actions.ts`, `src/app/(app)/settings/actions.ts`, `src/app/(app)/settings/page.tsx`, `src/app/(app)/topics/[slug]/actions.ts`, `src/components/translation-action.ts`, `src/app/login/actions.ts`, `src/app/api/{sync,cron/sync}/route.ts`, `vercel.json`, `README.md`, `.env.example` (masked), `.gitignore`. Partly read: `src/app/(app)/admin/page.tsx` (1-60), `src/app/(app)/admin/students/[id]/page.tsx` (1-110), `src/app/page.tsx` (1-40), `src/lib/judges/index.ts`, `src/lib/problems.ts` (1-12). Also read: git history of `src/db/schema.ts`, and the installed drizzle-orm 0.45.4 / drizzle-kit 0.31.11 / @neondatabase/serverless 1.2.0 sources (neon-http session/driver, pg migrator, drizzle-kit push code paths).

Query sites reviewed (every `db.` access in `src/**` and `scripts/**`):
- `src/lib/auth.ts:14-24` (user by id, getCurrentUser)
- `src/app/login/actions.ts:18` (user by username)
- `src/app/(app)/admin/actions.ts:33-37` (insert … on conflict do nothing), `:48-51` (reset pw, version+1), `:58` (delete student, cascade), `:68` (delete handle), `:75` (syncUser)
- `src/app/(app)/admin/page.tsx:23-26` (students, all handles, solve counts, problem count)
- `src/app/(app)/admin/students/[id]/page.tsx:49, 54-56, 59`
- `src/app/(app)/settings/actions.ts:39, 42-46, 65-68, 72-75, 84, 88, 110-117, 121, 132, 139`
- `src/app/(app)/settings/page.tsx:15-18`
- `src/app/(app)/topics/[slug]/actions.ts:51-54, 66-69, 72-83, 100-104, 112-115, 124, 126-136, 138-139`
- `src/components/translation-action.ts:10`
- `src/lib/content.ts:40-52, 60-63`
- `src/lib/progress.ts:5, 9-12, 18, 24-27`
- `src/lib/handles.ts:6`
- `src/lib/sync.ts:26-34, 47-55, 58, 65-68, 79-82, 93-98`
- `scripts/create-admin.ts:24-30`
- Pages `topics/page.tsx`, `topics/[slug]/page.tsx` and `app/page.tsx` only call the lib functions above (no direct queries, no per-item query loops).

Offline checks (no DB connection; scratch files only in the session scratchpad, outside the repo):
- `drizzle-kit generate` with a temporary config (`out` in the scratchpad, no dbCredentials) produced the full DDL for the 6 tables. Excerpts are quoted below.
- I rendered `toSQL()` for the solves upsert, the `inArray(subquery)` queries, `syncAll`'s `selectDistinct … order by`, and the `session_version + 1` update, using a dummy client to `offline.invalid` that never executes. All render to valid SQL.

## Not checked (with reason)
- Live schema in Neon vs `schema.ts` (drift), table owners and role memberships (`\du`), existing data such as legacy `leetcode` rows: no DB connection allowed. **NEEDS-RUNTIME**
- Neon project settings: plan, region, history retention / PITR restore window, protected branches, compute autosuspend, IP allow-list. These are not in the repo. **NEEDS-RUNTIME** (Neon console → Project settings).
- Vercel env var scoping (whether Preview/Development get the production `DATABASE_URL`), and whether the Neon integration's preview branching is enabled. **NEEDS-RUNTIME** (Vercel → Settings → Environment Variables / Integrations).
- `EXPLAIN` plans: need a DB. Index assessment below is by reasoning from the query shapes and expected sizes.
- Judge modules' internals: covered by V2C/V2S. I only checked what reaches the DB (`saveSolves` input).

## Assumptions
- A1. Production schema was created and is evolved with `npm run db:push` from the developer machine, using the same Neon `DATABASE_URL` as Vercel (README.md:37-42).
- A2. The production Neon DB has existed since about 2026-10-19. Commit 11fd94b moved functions to fra1 "to be in the same place as the Neon DB". So the schema has already gone through several pushes (topic_problems in 0950c5d, problem_translations in b738280, PLATFORMS narrowed in 09f9259 and widened in 86b85b3).
- A3. Scale: tens to a few hundred students. `solves` is the largest table (≤ ~10^5 rows); `topic_problems` and `problem_translations` hold hundreds of rows.
- A4. `problem_translations` is written out-of-band (Drizzle Studio / SQL console). No code writes it (MAP §6), and the schema comment says the text is deliberately kept only in the DB.

## Checked — no issue found
- **Raw SQL**: every `sql\`…\`` interpolates only columns or bound parameters (`settings/actions.ts:68`, `sync.ts:32,98`, `admin/actions.ts:50`, `settings/actions.ts:44`, `create-admin.ts:29`, `schema.ts:44`). There is no `sql.raw`, `.execute()` or string-built SQL.
- **Parameter and size limits**: `saveSolves` chunks at 500 rows × 3 params = 1500 bind params per INSERT (`sync.ts:26-29`). This is far below 65535, and each chunk is a few tens of KB per HTTP request. All `inArray` uses take a subquery (`progress.ts:5,12,27`), not a JS array, so there is no unbounded parameter list.
- **Indexes vs queries**:
  - users: PK id and unique username serve the lookups; the `role='student' order by name` scan is trivial.
  - handles: lookups by user use the PK (user_id, platform) prefix. `startVerification`'s `platform = $1 AND lower(handle) = lower($2)` matches the expression index `handles_platform_handle_uq` exactly.
  - verifications: lookups use the PK prefix.
  - solves: per-user reads use the PK (user_id, problem_key). `getCourseSolveCounts` can use `solves_key_idx`.
  - topic_problems: `(topic_slug, problem_key)` unique serves the exists-check, and `(topic_slug, position)` serves `max(position)` and the neighbour lookup in move.
  - problem_translations: the PK serves the lookup and the LEFT JOIN.
  - No missing or redundant index at this scale. Write amplification on solves is in V2C-12.
- **Unbounded SELECTs / N+1**: full reads are bounded by curated content (topic_problems), user count (handles, users) or one user's solves. The admin per-solve fetch is V1C-13. Pages have no query-per-item loops. Sync is sequential per user by design (V2C-03).
- **FKs / deletion completeness**: handles, verifications and solves reference `users(id) ON DELETE CASCADE` (DDL confirmed). These are the only tables holding user data, so `deleteStudent` (`admin/actions.ts:58`) removes all of a student's rows in one atomic statement. Copies in Neon history/branches persist for the retention window (NEEDS-RUNTIME).
- **Types**: all timestamps are `timestamptz`. `handles.cursor bigint mode:number` holds epoch seconds and Kep ids, both far below 2^53. `serial` ids only matter after a reset, which is already covered by V1C-03 / V1S-04.
- **Username case**: the DB unique constraint is case-sensitive, but every app write path lowercases (`admin/actions.ts:23`, `create-admin.ts:26`), and so does login (`login/actions.ts:14`). Out-of-band writes are covered in H4-04.
- **session_version**: every bump is an atomic `set session_version = session_version + 1` (rendered SQL verified). `changePassword` takes the new value via `RETURNING` (`settings/actions.ts:42-47`). Restore/reset semantics are covered by V1S-04.
- **last_synced_at claim**: the conditional `UPDATE … WHERE last_synced_at < threshold RETURNING id` (`sync.ts:47-56`) is a correct single-statement mutual exclusion for `force=false`. Semantic problems (lock vs display, `force` bypass) are in V2C-05 and V2C-01 / V2S-05.
- **Lazy Proxy `db`** (`src/db/index.ts:14-19`): method calls resolve through the proxy to the real instance, including `db.batch`. A missing `DATABASE_URL` throws on first access at request time, and the build is unaffected (`audit/logs/server.log`: `GET /` → 500 with the Uzbek "DATABASE_URL o'rnatilmagan" message). Diagnosability is covered by V1C-10.
- **Pooled vs direct URL**: irrelevant for `neon-http` (stateless HTTPS to Neon's proxy). The example URL (`ep-xxx.region.aws.neon.tech`, non-pooler) suits drizzle-kit, which uses a websocket `Pool` with `max: 1`.
- **Region**: `vercel.json` pins `fra1`, and commit 11fd94b states this is co-located with Neon. Confirm the Neon region is `aws-eu-central-1` (NEEDS-RUNTIME).
- **`db.batch()` availability**: drizzle-orm 0.45.4 `NeonHttpSession.batch()` maps to `client.transaction(queries)`, which is one HTTP request run as one non-interactive transaction, so it is atomic (`node_modules/drizzle-orm/neon-http/session.js:117-132`). `db.transaction()` throws "No transactions support in neon-http driver" (`session.js:151-152`). The code never calls it.
- **Orphans**: `problem_translations` rows without a matching problem are harmless (read only by PK lookup and LEFT JOIN). `topic_problems.topic_slug` orphans are V3C-06.
- **Atomicity inventory** (neon-http, every statement auto-commits):

  | Operation | Statements | If interrupted / concurrent | Verdict |
  |---|---|---|---|
  | `moveProblem` topics/[slug]/actions.ts:124-139 | 2 reads + 2 UPDATEs | duplicate positions, unfixable from UI | **V3C-02** (fix: `db.batch([...])`, verified available) |
  | `addProblem` :51-83 | exists, max(position), INSERT | concurrent add → same position (V3C-02); dup key → unique violation thrown (V3C-03) | covered |
  | `confirmVerification` settings/actions.ts:84-121 | SELECT, upsert handle, DELETE verification | DELETE failing leaves a stale pending row; next start/cancel overwrites it | benign |
  | `startVerification` :65-75 | "taken" SELECT + upsert | race decided later by the unique index on handles | benign |
  | `changePassword` :39-47 | SELECT + UPDATE … RETURNING | atomic bump | OK |
  | `syncUser` sync.ts:47-82 | claim, SELECT, chunked upserts, cursor UPDATE | cursor written after solves; upserts idempotent | OK (relink race V2C-06; a DB error aborts the batch, see H4-06) |
  | `deleteStudent` admin/actions.ts:58 | 1 DELETE + FK cascades | atomic | OK |
  | `create-admin` create-admin.ts:24-30 | 1 upsert | atomic | OK (semantics V1C-09) |

## Findings

[H4-01] Schema changes reach production only via `drizzle-kit push`: no migration files or history, statements are not shown by default, they run outside a transaction, and errors are only printed
- Severity: Medium
- Confidence: High
- Location: package.json:11; drizzle.config.ts:7-12; README.md:25,37-42; node_modules/drizzle-kit/bin.cjs:92155-92156, 82767-82777, 80375-80390, 6469
- Evidence:
  ```
  "db:push": "drizzle-kit push",                       // package.json:11; `git ls-files drizzle/` → 0 files
  dbCredentials: { url: process.env.DATABASE_URL! },   // drizzle.config.ts:11 — no strict/verbose set
  verbose: ….default(false), strict: ….default(false)  // drizzle-kit bin.cjs:92155-92156
  for (const dStmnt of statementsToExecute) { await db.query(dStmnt); }   // bin.cjs:82767 — no BEGIN/COMMIT
  } catch (e4) { console.error(e4); }                                      // bin.cjs:82776 — error only printed
  // column type change on non-empty table → push proposes: `truncate table "users" cascade;` (bin.cjs:80387)
  // push mode drops index expressions from the diff: `${c3.isExpression ? "" : c3.expression}` (bin.cjs:6469)
  ```
- Impact: After launch, every schema edit is computed live against the production DB from a laptop and applied at once:
  - Non-destructive DDL runs without being displayed or confirmed.
  - Destructive diffs are behind a single interactive "Yes". These include a dropped or renamed column (rename is a prompt, and choosing "create" means drop + add), and a column type change. A type change on `users`, e.g. moving `role` to a `pgEnum` or `serial` to identity, is proposed as `TRUNCATE users CASCADE`, which also wipes `handles`, `verifications` and `solves`.
  - A statement failing midway leaves a half-applied schema, because each statement auto-commits and the error is only logged.
  - Nothing records which schema version prod is on.
  - A change to the `lower(handle)` index expression is invisible to push.
  - Schema and code deploys are not ordered. The build has no migrate step, so code needing a new column can go live before the push, or the reverse.
- Fix: Switch to versioned migrations before launch. Run `drizzle-kit generate` (commit `drizzle/`), review the SQL in the PR, then apply with `drizzle-kit migrate`. The drizzle pg migrator wraps pending migrations in one transaction and records them in `drizzle.__drizzle_migrations`. Baseline the existing DB by generating `0000` from the current schema and marking it applied, or recreate the DB pre-launch. Until then, set `strict: true, verbose: true` in `drizzle.config.ts`, and take a Neon branch snapshot before every push.
- Effort: M

[H4-02] One `.env.local` holds the production `DATABASE_URL` for local dev, `db:push`, `db:studio` and `create-admin`; local development and schema experiments run against production
- Severity: Medium
- Confidence: Medium (the README flow is explicit; Vercel Preview scoping is NEEDS-RUNTIME)
- Location: README.md:24-27, 37-42; drizzle.config.ts:4-5,11; scripts/create-admin.ts:6-7,22; src/db/index.ts:6; package.json:11-12
- Evidence:
  ```
  cp .env.example .env.local      # DATABASE_URL … ni to'ldiring      (README.md:24, local dev)
  4. Kompyuteringizda Neon'dagi `DATABASE_URL` ni `.env.local` ga yozib:   (README.md:37, deploy)
     npm run db:push / npm run admin -- <login> <parol> …               (README.md:40-41)
  config({ path: ".env.local" }); config();     // drizzle.config.ts:4-5, create-admin.ts:6-7
  // dotenv never overrides an already-exported shell DATABASE_URL; nothing prints the target host
  ```
- Impact: After deploy step 4, the developer's only `.env.local` points at production. From then on:
  - `npm run dev` (Next also loads `.env.local`) creates test students, test problems, verifications and sync writes in the live DB.
  - Every local `npm run db:push` while iterating on `schema.ts` alters production immediately (H4-01).
  - `db:studio` gives a live owner-level editor on production.
  - No command shows which host it targets. An exported `DATABASE_URL` from another shell or project silently wins over `.env.local`.
  - If Vercel Preview deployments get the same `DATABASE_URL` (the default when the Neon integration adds the var to all environments), unreviewed branch code also runs against production data (NEEDS-RUNTIME).
  - Production owner credentials sit in plaintext on the dev machine.
- Fix:
  - Point `.env.local` at a Neon `dev` branch.
  - Keep the production URL only in Vercel and in a separate, explicitly selected file used for migrations, e.g. `"db:migrate:prod": "dotenv -e .env.production.local -- drizzle-kit migrate"`. Use the same pattern for `admin:prod`.
  - Print `new URL(url).host` in `drizzle.config.ts` and `create-admin.ts` before acting.
  - In Vercel, scope Production `DATABASE_URL` to Production only, and give Preview its own Neon branch (or enable the integration's preview branching).
- Effort: S

[H4-03] Admin-curated content (problem lists, Uzbek translations) exists only in the DB, and the repo has no export, backup or restore procedure
- Severity: Medium
- Confidence: Medium (retention and PITR window are NEEDS-RUNTIME)
- Location: src/db/schema.ts:80-106; README.md:30-46 (no backup step); package.json scripts (no dump/export)
- Evidence:
  ```ts
  /** Mavzu oxiridagi masalalar — admin paneldan qo'shiladi. … */          // schema.ts:80 — topic_problems: UI-only source
  /** Masala shartining o'zbekcha tarjimasi (Markdown). Repo ochiq bo'lgani uchun
      matn faylda emas, bazada. */                                          // schema.ts:102 — "not in a file, in the DB"
  export const problemTranslations = pgTable("problem_translations", { … }); // no writer in code (MAP §6)
  // scripts/: create-admin.ts, check-content.ts only — no pg_dump/export/seed
  ```
- Impact: Unlike theory pages (git), the per-topic problem lists, notes, difficulty choices and every translation have no second copy. They can be lost or corrupted by:
  - a confirmed destructive push (H4-01, e.g. `TRUNCATE … CASCADE`);
  - a push or Studio edit against the wrong DB (H4-02);
  - a mistaken delete in Drizzle Studio;
  - removal of the Neon project or integration.
  Recovery then depends entirely on Neon's history-retention window, which is plan-dependent and not documented. `solves` can be rebuilt by re-sync, but handles must be re-verified by every student, all passwords re-issued, and translations rewritten by hand. A restore also reverts `session_version`, reviving revoked sessions (V1S-04).
- Fix:
  - Check and record the Neon restore window, and use a plan that covers at least 7 days.
  - Add `scripts/export-content.ts` (or a `pg_dump --data-only -t topic_problems -t problem_translations`) and run it weekly and before every schema change into private storage, e.g. a private repo, since the public repo cannot hold translations.
  - Write a 5-line restore runbook in the README: restore to a branch, verify, promote. Rotate `SESSION_SECRET` after any restore.
- Effort: S

[H4-04] Text "enums" and format invariants are enforced only in TypeScript: the DB has no CHECK constraints, so Studio/SQL writes and past enum changes leave rows the app cannot handle
- Severity: Low
- Confidence: High (DDL); Low (whether legacy rows exist)
- Location: src/db/schema.ts:19,22,36,55,87,90,93,104; src/lib/judges/index.ts:13-22; src/app/(app)/admin/actions.ts:67; src/lib/auth.ts:37; git 09f9259 (schema.ts PLATFORMS)
- Evidence:
  ```
  "role" text DEFAULT 'student' NOT NULL,             -- generated DDL: no CHECK on role/platform/difficulty
  "platform" text NOT NULL,  "difficulty" text NOT NULL,  "position" integer NOT NULL,
  CONSTRAINT "users_username_unique" UNIQUE("username")   -- case-sensitive; app always lowercases
  // 09f9259: PLATFORMS ["codeforces","atcoder","leetcode"] → ["codeforces","atcoder"] (TS only, no data migration)
  switch (platform) { case "codeforces": … case "kep": … }   // judges/index.ts:14-21 — no default → undefined
  if (!PLATFORMS.includes(platform)) return;                  // admin/actions.ts:67 — cannot unlink it
  ```
- Impact: The documented out-of-band path (Studio/SQL, used for `problem_translations`) and enum narrowing bypass every invariant. Examples:
  - `role = 'Admin'` makes `requireAdmin` (`auth.ts:37`) lock the admin out.
  - A username with capitals or spaces can never log in (login lowercases).
  - A translation keyed `CF:1234A` or `cf:1234a` never shows.
  - A handle row with `platform = 'leetcode'` left from before 09f9259 makes `fetchSolved` return `undefined`. That student's sync then fails on every attempt, retried about every 2 minutes, and neither the student (`readPlatform` throws) nor the admin (`admin/actions.ts:67`) can unlink it from the UI. Whether such rows exist depends on testing done on 2026-10-19; check with `SELECT platform, count(*) FROM handles GROUP BY 1` (also on verifications).
  Blast radius is per-row and admin-caused, so Low.
- Fix: Add CHECKs with drizzle `check()` rather than switching to `pgEnum`, because a type change makes push propose `TRUNCATE … CASCADE` (H4-01):
  ```ts
  check("users_role_chk", sql`${t.role} in ('admin','student')`),
  check("users_username_chk", sql`${t.username} ~ '^[a-z0-9_.-]{3,32}$'`),
  check("handles_platform_chk", sql`${t.platform} in ('codeforces','atcoder','kep')`), // same for verifications, topic_problems
  check("tp_difficulty_chk", sql`${t.difficulty} in ('easy','medium','hard')`),
  check("pt_key_chk", sql`${t.problemKey} ~ '^(cf|ac|kep):'`),
  ```
  First clean up any violating rows, otherwise `ADD CONSTRAINT` fails.
- Effort: S

[H4-05] The web app runs as the schema-owner role: one `DATABASE_URL` serves both runtime DML and `drizzle-kit push` DDL
- Severity: Low
- Confidence: Medium (the role identity is inferred from the shared URL; Neon role membership is NEEDS-RUNTIME)
- Location: src/db/index.ts:6-8; drizzle.config.ts:11; README.md:33,37-41
- Evidence:
  ```
  const url = process.env.DATABASE_URL; … drizzle(neon(url), { schema })   // src/db/index.ts:6-8 (runtime)
  dbCredentials: { url: process.env.DATABASE_URL! },                       // drizzle.config.ts:11 (DDL)
  2. … Storage → Create Database → Neon … `DATABASE_URL` avtomatik qo'shiladi.   // README.md:33
  4. … Neon'dagi `DATABASE_URL` ni `.env.local` ga yozib: npm run db:push         // README.md:37-40
  ```
- Impact: The role that created the tables, and therefore owns them, is the one Vercel functions use. Anyone or anything holding the Vercel env var or the dev `.env.local` (H4-02) can run `DROP` / `TRUNCATE` / `ALTER` on everything. This includes any project member, a leaked function env, or a compromised dependency executing in a function. Neon-created roles are typically also members of `neon_superuser` (verify with `\du`). No SQL injection was found (see Checked), so this is defence-in-depth only.
- Fix: Create `app_rw` with `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public` and `USAGE, SELECT ON ALL SEQUENCES`, plus `ALTER DEFAULT PRIVILEGES` for future tables. Put its URL in Vercel as `DATABASE_URL`. Keep the owner URL only for migrations (a separate `MIGRATION_DATABASE_URL` read by `drizzle.config.ts`).
- Effort: S

[H4-06] Neon HTTP calls have no timeout or retry, and an uncaught DB error in `syncUser` aborts the whole nightly `syncAll` for every remaining student
- Severity: Low
- Confidence: High
- Location: src/db/index.ts:8; src/lib/sync.ts:47-58, 79-82, 100-104; src/app/api/cron/sync/route.ts:12
- Evidence:
  ```ts
  return drizzle(neon(url), { schema });                 // index.ts:8 — no fetchOptions / fetchFunction; package has no retry logic
  const claimed = await db.update(users)…returning(…);   // sync.ts:47 — outside any try
  const linked = await db.select().from(handles)…;       // sync.ts:58 — outside any try
  for (const r of rows) {                                 // sync.ts:100-104
    if (Date.now() > deadline) break;
    await syncUser(r.id, { force: true });                // no try/catch → first DB error rejects syncAll
  ```
- Impact: A single transient Neon HTTP failure while processing one student rejects `syncAll`. Examples are a 5xx or "couldn't connect to compute" during compute restart or maintenance, or a network reset. The cron then returns 500, students later in the `last_synced_at asc` order are not synced that night, and the same applies to the admin page's `after(syncStaleStudents)`. There is no per-request DB timeout either: a hung fetch holds the function until undici's default timeouts or the route's `maxDuration` (60 s / 300 s). Students who rarely open the site depend on these batch runs.
- Fix: In `syncAll`, wrap each user: `try { await syncUser(...) } catch (e) { console.error("sync user", r.id, e); }`. Add a small retry, e.g. 2 attempts with 200-500 ms backoff, for idempotent DB calls on network or 5xx errors. Set a per-request timeout via `neonConfig.fetchFunction = (u, init) => fetch(u, { ...init, signal: AbortSignal.timeout(10_000) })` in `src/db/index.ts`. Do not put a single `AbortSignal.timeout` in `neon(url, { fetchOptions })`, because that signal is created once and would expire for all later queries.
- Effort: S

[H4-07] The public landing page queries the DB uncached on every anonymous request, so `/` fails when the DB is unavailable and anonymous traffic keeps Neon compute awake
- Severity: Low
- Confidence: Medium (cost effect depends on the Neon plan, NEEDS-RUNTIME)
- Location: src/app/page.tsx:22-27; src/lib/content.ts:40-52,60-63
- Evidence:
  ```ts
  export default async function Home() {          // page.tsx:22 — public, dynamic (cacheComponents:false)
    const user = await getCurrentUser();
    …
    const problemCount = await getProblemCount();  // page.tsx:27 → full topic_problems ⟕ problem_translations scan
  // audit/logs/server.log (no DATABASE_URL):  GET / → 500  "Error: DATABASE_URL o'rnatilmagan"
  ```
- Impact: The only public page needs a live DB round-trip on every hit just to show one number, which changes only when the admin edits problems. Bots, link-preview fetchers and uptime monitors each wake the compute. This prevents Neon scale-to-zero overnight, which matters on a compute-hour-limited plan. Every Neon outage, quota suspension or cold start becomes a 500 or a slow first paint on the landing page itself.
- Fix: Cache the count. Per the Next 16 docs for projects without Cache Components, use `unstable_cache(countFn, ["problem-count"], { tags: ["problems"], revalidate: 3600 })` and call `revalidateTag("problems", "max")` in the add and delete problem actions. Also wrap it in try/catch so the page renders without the number if the DB is down.
- Effort: S

## Cross-references (not duplicated)
- V1C-03 / V1S-04 extend here: H4-01 and H4-03 make a DB recreate or restore more likely, and that triggers the serial-id/session_version token confusion. Rotate `SESSION_SECRET` with every recreate or restore.
- V3C-02: the only real atomicity defect (position swap / max+1). `db.batch` is confirmed available in the installed drizzle-orm 0.45.4 and goes through the lazy Proxy unchanged.
- V2C-04 / V2S-04 (solves kept after unlink), V2C-05 (`last_synced_at` semantics), V2C-06 (cursor relink race), V2C-12 (upsert rewrites), V1C-13 (admin aggregate), V3C-06 (orphan `topic_slug`), V1C-08 (int4 range on ids).
