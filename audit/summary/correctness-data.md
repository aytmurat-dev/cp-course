# SUM-B — correctness-data (synthesis stage 1)

- Inputs (all read completely): `audit/findings/V1C-auth-admin-correctness.md`, `V2C-handles-sync-correctness.md`, `V3C-topics-content-correctness.md`, `H2-critical-flows.md`, `H4-database.md`. Verdicts are applied from `audit/verification/01.md` (VER-01) and `02.md` (VER-02). All units audited commit b738280.
- Findings in: **49** (V1C 14, V2C 14, V3C 10, H2 4, H4 7). Original severities: C 0 · H 0 · M 13 · L 36.
- After in-batch dedup: **42**. The 7 merges are V1C-02→V2C-01, V3C-03→V1C-01, H2-02→H4-06, V1C-12→V3C-06, V2C-13→V3C-05, V2C-14→V3C-08 and V3C-04→V1C-11.
- **Final severities: Critical 0 · High 0 · Medium 11 · Low 31.**
- Verification coverage:
  - VER-02 verified 6 findings from this batch. V1C-01, V2C-05, V3C-01, H4-01 and H4-02 are CONFIRMED. V1C-03 is CONFIRMED-DOWNGRADE (M→L).
  - V2C-02 was not verified itself, but VER-02 folds it into V2S-03 (CONFIRMED M).
  - VER-01 verified no finding from this batch. Its verdicts on H8-01, H9-01 and H9-02 do touch V1C-01, V3C-01 and H4-06.
  - Refuted: 0. NEEDS-RUNTIME verdicts: 0. Runtime checks still open: 11 (§6).

## 2. Checked — no issue (supports the verdict)
- **Auth:** All write paths and login lowercase the username. A duplicate username is handled by `onConflictDoNothing().returning()`. `session_version` bumps are atomic `+ 1` with no off-by-one, and changePassword re-issues the cookie from RETURNING. `redirect()` is never inside try/catch. Every admin page and action calls `requireAdmin`, and the role is read from the DB on every request. Admins cannot be reset or deleted from the UI (`role='student'` filter). (V1C, H2, H4)
- **deleteStudent:** It is one atomic DELETE, and ON DELETE CASCADE covers handles, verifications and solves (DDL confirmed). The deleted user's JWT then fails. Cookies set by an action before `redirect()` are merged before the target renders. (V1C, H4, H2)
- **Sync integrity:** `saveSolves` keeps the earliest AC (`least()`) and chunks 500×3 = 1500 params. The cursor is written only after the save succeeds, and each platform has its own try/catch. The AtCoder cursor only moves forward, with a 2-day overlap. The cron uses `last_synced_at asc nulls first`, so no user starves. The claim `UPDATE … WHERE … RETURNING` is a correct mutex when `force=false`. (V2C, H4)
- **Problem keys:** The URL parser and judge sync produce identical keys (`cf:<contest><INDEX>`, `ac:<task_id>`, `kep:<Number(id)>`), checked with scratch tsx runs. The one exception is the Div1/Div2 twins (V3C-08). (V3C, H2, V2C)
- **SQL:** There is no `sql.raw`, `.execute()` or string-built SQL. Every `inArray` takes a subquery. Indexes match every query site, and no page has an N+1 (except V1C-13). (H4, V1C, V3C)
- **Atomicity:** `db.batch()` in drizzle-orm 0.45.4 neon-http is one HTTP request run as a transaction, so it is atomic. `db.transaction()` throws and is never called. The lazy Proxy `db` is safe. (H4, V1C)
- **Concurrency and freshness:** Server Actions are dispatched one at a time per client, so double-clicks in one tab cannot race. `revalidatePath` usage matches the Next 16 docs. `staleTimes.dynamic`=0, so pages are fresh after a background sync. `sync-status` has no refresh loop. A double confirm is harmless because of the unique index. (V3C, H2, V2C)
- **Time:** Dates are formatted on the server with `Asia/Tashkent`. The heatmap and streaks use a fixed UTC+5 (no DST). The verification TTL is timezone-safe. No hydration risk was found. (V1C, V2C, H2)
- **Content rendering:** KaTeX and unknown highlight languages do not crash rendering, and the remark-callouts edge cases pass. `check-content` passes on the current content (0 errors). File tracing bundles `content/`. (V3C)
- **Runtime safety:** An unhandled rejection is only logged by the Next server and does not crash it. Prefetch does not trigger the admin `after()` sync. Server→client props (Map, Date) serialise correctly. `ProgressBar` cannot divide by zero. (V1C, H2, V3C)

## 3. Deduplicated findings
### V1C-01 — No error boundary anywhere, and server actions let DB errors escape to Next's default error page  [merged: V3C-03]
- Final severity: Medium (original: Medium; V3C-03 Low; verification: CONFIRMED by VER-02)
- Confidence: High
- Location: src/app (no `error.tsx`/`global-error.tsx`, only `not-found.tsx`); src/app/login/actions.ts:18-23; src/app/(app)/admin/actions.ts:33-37,48-51,58,75; src/app/(app)/layout.tsx:5; src/lib/auth.ts:14-24; src/app/(app)/topics/[slug]/actions.ts:51-55,66-83,100-104,110-117,124-139
- Problem/impact: Every (app) page and `/` reach the DB through `getCurrentUser`, and no action catches DB errors (login, createStudent, resetPassword, deleteStudent, adminSyncStudent, adminUnlinkHandle, add/update/delete/moveProblem). A transient Neon error, or a `23505` when the same problem is added from two tabs, therefore replaces the page with Next's built-in fallback, and the user's input is lost. Verifier correction: the fallback is a styled card ("This page couldn't load… Reload to try again.") with a Reload button and no stack trace, but it is English-only, has no app header, and loses form state.
- Fix: Add `src/app/global-error.tsx` and `src/app/(app)/error.tsx` (client components, Uzbek text, retry). In actions, wrap DB and bcrypt calls in try/catch, `console.error`, and return `{ error: "Server xatosi, qayta urinib ko'ring" }`; keep `redirect()` outside the try, or call `unstable_rethrow(e)` first. In addProblem, map `23505` to "Bu masala shu mavzuda allaqachon bor", or use `.onConflictDoNothing().returning()`.
- Effort: S
- Note: The verifiers disagree on which ID is canonical. VER-01 picks V1C-01; VER-02 picks H8-01 (it has runtime evidence) and folds V1C-01's action-level part into it. Both rate it Medium.
### V3C-01 — One malformed topic file or course.yaml takes down the home page and every topic page; validation is not enforced at build
- Final severity: Medium (original: Medium; verification: CONFIRMED by VER-02)
- Confidence: High
- Location: src/lib/content.ts:18-28; src/lib/topic-parser.ts:19-25; src/lib/course-parser.ts:33-42; src/app/page.tsx:22-27; package.json:7
- Problem/impact: `getCourse()` parses every topic file and course.yaml on every request with no per-file isolation. All content pages are dynamic (on `/` the cookie read comes first), so `next build` never runs it. A bad file deploys green: an unquoted colon in `summary`, a missing field, a non-array `prerequisites` or a duplicate slug. After that, `/`, `/topics`, every `/topics/<slug>`, `/admin/students/<id>` and `addProblem` all throw. `/login`, `/settings` and `/admin` are unaffected. It stays below High because README:55 documents `check-content`, all 12 files quote `summary`, and Vercel Instant Rollback exists.
- Fix: Gate the build with `"build": "tsx scripts/check-content.ts && next build"`. Gate only check-content: VER-01 found that H9-01's `tsc --noEmit` prebuild breaks clean Vercel builds. Also wrap each `parseTopic` in try/catch inside `getCourse` (log the error and treat the topic as unwritten), and add the V1C-01 error boundaries.
- Effort: S
### V2C-01 — `syncAll` forces every user, and /admin starts a new background run on every render, so overlapping runs sync the same students in parallel  [merged: V1C-02]
- Final severity: Medium (original: Medium/Medium; verification: not verified)
- Confidence: High for the duplicate runs; Medium for the rate-limit consequences (the CF limit was taken from memory)
- Location: src/lib/sync.ts:44-56 (`force` bypasses the claim at 51-53), 91-106 (loop 100-102); src/app/(app)/admin/page.tsx:14-21 (`after(() => syncAll(Date.now()+50_000,{staleOnly:true}))`); src/app/(app)/admin/actions.ts:40,59-60
- Problem/impact: Every /admin render runs `after()`: visits, back-navigation, the `revalidatePath("/admin")` re-render after createStudent, and the redirect after a delete. Each run snapshots the stale students (nearly everyone) and calls `syncUser(id,{force:true})`, which skips the `last_synced_at` claim. Runs started seconds apart (and cron or user syncs) re-sync the same students in parallel, which doubles judge traffic and triggers rate-limit failures. The deadline is checked only between users, so a `syncUser` that starts at ~49 s can be killed at `maxDuration` 60 after it has already claimed `now`; partial data then looks fresh for 10 min.
- Fix: In batch mode, claim instead of forcing: either `force: !staleOnly`, or an atomic `UPDATE … WHERE last_synced_at IS NULL OR < staleBefore RETURNING id` that skips refused users. Guard the /admin trigger with a global lease (a single-row `sync_runs.started_at`, taken only if older than ~60 s) or throttle on `max(last_synced_at)`. Stop starting new users ~30 s before the limit.
- Effort: S
### V2C-02 — Nothing paces requests to Codeforces or kenkoooo across users, and there is no retry/backoff on 429/503
- Final severity: Medium (original: Medium; verification: not verified directly; VER-02 folds it into V2S-03, which is CONFIRMED Medium and canonical)
- Confidence: Medium
- Location: src/lib/sync.ts:100-103; src/lib/judges/types.ts:9-17; src/lib/judges/codeforces.ts:12-25,65-66,78-82; src/lib/judges/atcoder.ts:34-44
- Problem/impact: User syncs run back-to-back (~0.5–2 s each), so CF `user.status` is called about once per second, above CF's ~1 call/2 s limit (from memory). kenkoooo's ≥1 s rule is broken at every user boundary, because the only sleep is between pages of one user. Overlapping runs, on-visit syncs and the admin page's full `user.status` add more load from shared Vercel IPs. The result: users marked failed, error banners, and in the worst case an IP block.
- Fix: Add a per-host throttle in `types.ts` (module-level next-allowed time: CF 2000 ms, kenkoooo 1000 ms) used by `fetchJson`/`fetchText`. Retry once after a 2–4 s backoff on 429/503 and on CF `FAILED` "Call limit exceeded".
- Effort: S
### V2C-03 — Sync time is bounded only by per-request timeouts; one slow judge stalls batch runs, and large first imports can never finish in /api/sync
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: Medium
- Location: src/lib/sync.ts:59-62,100-102; src/lib/judges/types.ts:14; src/lib/judges/atcoder.ts:22-23,34-45; src/lib/judges/kep.ts:53-54,66-82; src/app/api/sync/route.ts:5; src/app/api/cron/sync/route.ts:4,12; src/app/(app)/settings/actions.ts:124
- Problem/impact: Each request has a 20 s timeout. The worst case is ~209 s for AtCoder and ~1000 s for Kep, and nothing is saved until the whole loop ends. (a) If a judge hangs, the cron (270 s) covers only ~13 users and an /admin run only ~2. (b) A user started near the deadline is killed mid-sync. (c) A first AtCoder/Kep import that needs more than 60 s is killed in `/api/sync` with nothing saved and the cursor still null, so it fails the same way every time and the client shows a generic error. (d) `after(syncUser)` in `confirmVerification` runs under /settings' default duration, because that page sets no `maxDuration`.
- Fix: Pass a deadline into `fetchSolved` (`AbortSignal.any([timeout, deadline])`), and save the AtCoder cursor after each page. In `syncAll`, skip a platform after 2 consecutive timeouts, use ~8 s timeouts, and sync 2–3 users at a time together with the V2C-02 throttle. Set `maxDuration = 300` on `settings/page.tsx`.
- Effort: M
### V2C-05 — `last_synced_at` doubles as lock and "last sync" display, errors are never stored, and permanent failures loop invisibly
- Final severity: Medium (original: Medium; verification: CONFIRMED by VER-02)
- Confidence: Medium
- Location: src/lib/sync.ts:44-56,71-83; src/lib/judges/codeforces.ts:12-25,78-82; src/components/sync-status.tsx:26-28,55-59; src/app/(app)/settings/page.tsx:29; src/app/(app)/admin/page.tsx:49,93
- Problem/impact: (1) The claim writes `now` before any work, so a killed or abandoned sync (`maxDuration`, the 8 s `Promise.race`) leaves the user "fresh" for 10 min with partial data. (2) On failure the timestamp is set to a made-up now−8 min, so the admin column looks healthy even if a platform has failed for weeks. (3) Errors are only logged, so permanent errors (for example a CF handle renamed at New Year: HTTP 400 → "topilmadi") are retried every ≥2 min forever, healthy platforms are re-fetched each time, and the student gets no hint to re-link.
- Fix: Split the column into `sync_started_at` (lease) and `last_synced_at` (written only on success), and add `handles.last_error`/`last_ok_at`. Have `cf()` and Kep return a distinct not-found result and store it as a permanent error. Show "handle topilmadi — qayta ulang" and skip that platform in automatic syncs until the handle is re-linked.
- Effort: M
- Note (VER-02): Point (3) depends on CF returning HTTP 400 for a renamed handle, which was not verified offline; (1) and (2) stand without it. V2C-05 is canonical for the state model, and V2S-03 for traffic (same column-split fix).
### V2C-04 — Unlinking or re-linking a handle keeps all solves imported from the old handle, and the admin cannot remove them
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: High
- Location: src/app/(app)/settings/actions.ts:110-117,136-141; src/app/(app)/admin/actions.ts:63-70; src/db/schema.ts:65-75 (`solves` has no handle/platform column)
- Problem/impact: The old handle's solves keep counting toward progress and the admin ranking, merged with the new handle's. When an admin unlinks a wrongly linked or shared account, deleting the student is the only way to clean up. The confirm text does not mention that solves are kept.
- Fix: Decide the policy explicitly. If solves should follow the handle, delete them by key prefix (`like(problemKey,'<prefix>:%')`) in `unlinkHandle`, `adminUnlinkHandle`, and `confirmVerification` when the handle changes. This is safe because a relink resets the cursor and re-imports.
- Effort: S
- Note: V1C (A6) treated keeping solves as a design decision. VER-02 (under V2S-01) says that together with the CF/Kep verification weakness it enables repeated claim/sync/unlink inflation, which argues for fixing it.
### V1C-04 — The admin student page blocks on up to 8 s of sync and then an uncached CF "all submissions" call, run one after the other with no streaming
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: Medium (the rate-limit part is Low)
- Location: src/app/(app)/admin/students/[id]/page.tsx:35-43,52-59,79; src/lib/judges/codeforces.ts:65-66; src/lib/judges/types.ts:14
- Problem/impact: Every view runs, one after the other, an optional sync of up to 8 s, a DB round, and a full `user.status` download (can be several MB, 20 s timeout). There is no loading.tsx or Suspense, so the click appears to do nothing for seconds. The CF call is repeated on every view and right after "Hozir sinxronlash", so it intermittently fails with "Codeforces'dan ma'lumot olib bo'lmadi".
- Fix: Put CF activity in an async child component under `<Suspense>`, and start it in parallel with the DB `Promise.all`. Cache it per handle for ~10 min (`unstable_cache`), or derive it from data the sync already fetched.
- Effort: M
### H4-01 — Schema changes reach production only via `drizzle-kit push`: no migration files or history, statements not shown, no transaction, errors only printed
- Final severity: Medium (original: Medium; verification: CONFIRMED by VER-02)
- Confidence: High
- Location: package.json:11; drizzle.config.ts:7-12; README.md:25,37-42; node_modules/drizzle-kit/bin.cjs:92146-92160, 82702-82780, ≈80375-80390, 6469
- Problem/impact: Every post-launch schema edit is diffed live against production from a laptop. Additive DDL runs without being shown (`verbose`/`strict` default false). Destructive diffs need one interactive "Yes" (default "No, abort", skipped with `--force`); a type change on a non-empty table becomes `truncate table "users" cascade`, which also wipes handles, verifications and solves. Statements run in a loop with no BEGIN/COMMIT and errors are only printed, so a failure leaves a half-applied schema. Nothing records the schema version, changes to the `lower(handle)` index are invisible to push, and code and schema deploys are not ordered. Verifier correction: TRUNCATE does not `RESTART IDENTITY`, so this does NOT trigger V1C-03.
- Fix: Before launch, switch to `drizzle-kit generate` (commit `drizzle/`, review the SQL) plus `drizzle-kit migrate`, which runs in one transaction and records `drizzle.__drizzle_migrations`. Baseline the current DB (generate 0000 and mark it applied) or recreate it before launch. Until then, set `strict: true, verbose: true` and take a Neon branch snapshot before each push.
- Effort: M
### H4-02 — One `.env.local` holds the production `DATABASE_URL` for local dev, `db:push`, `db:studio` and `create-admin`
- Final severity: Medium (original: Medium; verification: CONFIRMED by VER-02; canonical over H3-01)
- Confidence: Medium (the README flow is explicit; Vercel Preview scoping needs a runtime check)
- Location: README.md:20-28,37-42; drizzle.config.ts:4-5,11; scripts/create-admin.ts:5-7,22; src/db/index.ts:6; package.json:11-13
- Problem/impact: README step 4 makes the only `.env.local` point at production. After that, `npm run dev` writes test data into prod, `db:push` alters prod (H4-01), `db:studio` is a live owner-level editor, and no command prints the target host. An exported shell `DATABASE_URL` silently wins. From H3-01: Next reads `.env.development.local` before `.env.local`, but drizzle and create-admin read only `.env.local`. If Preview shares the URL, unreviewed code runs on prod data.
- Fix: Point `.env.local` at a Neon dev branch. Keep the prod URL only in Vercel and in an explicitly selected file (`"db:migrate:prod": "dotenv -e .env.production.local -- drizzle-kit migrate"`, same pattern for `admin:prod`). Print `new URL(url).host` before acting. Scope the prod var to Production and give Preview its own branch.
- Effort: S
### H4-03 — Admin-curated content (problem lists, Uzbek translations) exists only in the DB, and there is no export, backup or restore procedure
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: Medium (the retention/PITR window needs a runtime check)
- Location: src/db/schema.ts:80-106; README.md:30-46; package.json scripts (no dump or export)
- Problem/impact: `topic_problems` (lists, notes, difficulty) and `problem_translations` (no writer in code; DB-only because the repo is public) have no second copy. They can be lost through a destructive push (H4-01), a push or Studio edit against the wrong DB (H4-02), a Studio mis-delete, or removal of the Neon project. Recovery depends on an undocumented, plan-dependent Neon history window, and a restore also reverts `session_version`, reviving revoked sessions (V1S-04).
- Fix: Record the Neon restore window (aim for ≥7 days). Add `scripts/export-content.ts` or `pg_dump --data-only -t topic_problems -t problem_translations`, run weekly and before each schema change, into private storage. Write a short restore runbook: restore to a branch, verify, promote, rotate `SESSION_SECRET`.
- Effort: S
### V1C-03 — A JWT identifies a user only by (serial id, sessionVersion); after a DB re-create with the same SESSION_SECRET, old cookies authenticate as other users
- Final severity: Low (original: Medium; verification: CONFIRMED-DOWNGRADE by VER-02; canonical is V1S-04)
- Confidence: Medium
- Location: src/lib/session.ts:8,16-21,35-36; src/lib/auth.ts:24-25; src/db/schema.ts:18,24
- Problem/impact: The token payload `{uid, v}` is compared strictly; ids come from `serial` and `v` defaults to 0. Exploiting this needs four things at once: a re-create that restarts sequences (drop and re-push, a new DB, or PITR), the same secret, a non-operator holding a cookie under 30 days old, and that uid now belonging to someone else. TRUNCATE does not restart identity, and no student can trigger it.
- Fix: Rotate SESSION_SECRET on every re-create or restore, and document it. Optionally bind tokens to the row, either with `createdAt` in the JWT or a rotating `session_key` uuid column.
- Effort: S
### V1C-05 — The student page's `Promise.race` leaves a detached `syncUser` that `after()` does not track
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: src/app/(app)/admin/students/[id]/page.tsx:53-57
- Problem/impact: If the sync takes more than 8 s, the rest runs as a floating promise that may be frozen after the response, while `last_synced_at` is already claimed, so the cursor or failure write may never happen. A later rejection is unhandled. If the student is deleted at the same time, `fresh` is undefined and the page throws a TypeError.
- Fix: `const p = syncUser(id).catch(e => console.error("sync", e)); after(() => p); await Promise.race([p, sleep(8000)]);` then `if (fresh) student.lastSyncedAt = fresh.at`.
- Effort: S
### V1C-06 — `adminSyncStudent` discards the sync report and runs a full forced sync inline under the page's 60 s limit
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/app/(app)/admin/actions.ts:72-78; src/app/(app)/admin/students/[id]/page.tsx:21,220-224
- Problem/impact: When a platform fails the admin gets no message: the spinner just stops, and "Oxirgi:" shows ~8 min ago because of the fake failure timestamp. The action shares `maxDuration = 60` with the re-render that follows, which repeats the CF fetch. A slow first sync can therefore exceed the limit, hit the missing error boundary, and leave the claim in place.
- Fix: Return `{success|error}` through `useActionState`, built from `report.platforms`. Alternatively, run the sync in `after()` and return "Sinxronlash boshlandi".
- Effort: S
### V1C-07 — `resetPassword` reports success and shows a new password even when no row was updated; the button has no confirmation
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/app/(app)/admin/actions.ts:44-53; src/app/(app)/admin/students/[id]/reset-password.tsx:11-16
- Problem/impact: If the student was deleted in another tab, the admin hands out a password that does not exist. One misclick invalidates the student's password at once and logs them out everywhere. Delete asks for confirmation; reset does not.
- Fix: Add `.returning({ id })`, and when it is empty return `{ error: "O'quvchi topilmadi" }`. Add a confirm step, as `SubmitButton confirm=` does.
- Effort: S
### V1C-08 — Ids from FormData and params are not range-checked, so NaN, fractions or values above int4 make Postgres throw
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/app/(app)/admin/actions.ts:46,57,65,74; src/app/(app)/admin/students/[id]/page.tsx:47-48
- Problem/impact: A stale or malformed post, or `/admin/students/99999999999`, raises "invalid input syntax" or "out of range" and shows the generic error page instead of a 404 or no-op. These routes are admin-only, so this is robustness, not security.
- Fix: Add a shared helper (`Number.isSafeInteger(id) && id >= 1 && id <= 2_147_483_647`, otherwise return or `notFound()`) and use it in all 4 actions and on the page.
- Effort: S
### V1C-09 — `create-admin` upserts by username: it silently promotes an existing student, overwrites the name, and does not trim or validate the username
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: scripts/create-admin.ts:13,24-31
- Problem/impact: A typo or a reused student login turns that student into an admin: the password is replaced, the student disappears from /admin, and admin rights are granted. The output says "✓ Admin tayyor" in both cases. Re-running only to change the password resets the name to "Admin". A username with surrounding whitespace can never log in, because login trims its input.
- Fix: Look up the user first, and abort if it exists with role ≠ admin unless `--force` is given. Update the name only when one is given. Apply `trim()` and `USERNAME_RE`. Print whether the account was created or updated.
- Effort: S
### V1C-10 — A missing or short SESSION_SECRET is swallowed by `readSession`, and env vars are checked only lazily at request time
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/lib/session.ts:10-14,31-39; src/db/index.ts:5-8,14-19
- Problem/impact: Build and deploy succeed without the env vars. With a bad or Preview-only secret, every cookie is silently treated as anonymous and nothing is logged; the failure first shows at login as the generic error page. A missing `DATABASE_URL` gives a 500 on every request (seen in `audit/logs/server.log`).
- Fix: Call `secret()` before the try in `readSession`. Add `src/instrumentation.ts` with a `register()` that validates `DATABASE_URL` and `SESSION_SECRET` (at least 32 characters) at startup.
- Effort: S
### V1C-11 — React 19 form auto-reset discards admin input on errors (create-student form, topic EditForm/AddForm), and a later error hides just-shown credentials  [merged: V3C-04]
- Final severity: Low (original: Low/Low; verification: not verified)
- Confidence: High (V1C-11); Medium (V3C-04)
- Location: src/app/(app)/admin/create-student-form.tsx:8-19; src/app/(app)/admin/actions.ts:27-31,38; src/app/(app)/topics/[slug]/admin-problems.tsx:105,146-159; src/app/(app)/topics/[slug]/actions.ts:33-34,96-98
- Problem/impact: React resets uncontrolled fields after every action, including ones that return `{error}`. In the create-student form, the admin must retype everything, and any error replaces the generated password, which is shown only once, so a reset is needed. In EditForm, an invalid rating makes the title, note and difficulty edits snap back unnoticed; in AddForm, a judge timeout resets the chosen difficulty to "Avtomatik".
- Fix: Echo every submitted field in the error state and bind it as `defaultValue`, using a `key` to remount `<select>`s. Keep the last credentials in local `useState`.
- Effort: S
### V1C-13 — /admin loads one row per solve instead of aggregating, and selects every user column including `password_hash`
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/app/(app)/admin/page.tsx:22-25; src/lib/progress.ts:23-30
- Problem/impact: Every render transfers students × solved course problems rows (for example 200×150 = 30k) over Neon HTTP only to count them in JS. This is harmless at launch and grows over the course. Selecting `password_hash` is unnecessary.
- Fix: Use `select({ userId, n: count() }).groupBy(solves.userId)`, and select only `id, username, name, lastSyncedAt`.
- Effort: S
### V1C-14 — `DUMMY_HASH` is computed with synchronous bcrypt at module load, and the module is imported on every page through Header
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: src/app/login/actions.ts:9; src/components/header.tsx:4
- Problem/impact: Each cold instance blocks the event loop for ~100 ms (cost 10, measured) before it renders any page that has a Header.
- Fix: Hard-code a precomputed cost-10 hash, or compute it lazily. Optionally move `logout` into its own `"use server"` file.
- Effort: S
### V2C-06 — Re-link race: an in-flight sync writes the old handle's cursor (and solves) onto the newly linked handle
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: src/lib/sync.ts:58-69; src/app/(app)/settings/actions.ts:110-117
- Problem/impact: If the user unlinks and relinks during a long sync, the old cursor lands on the new row. AtCoder and Kep then never fetch the new handle's older history, and CF fetches only the latest 1000. The old solves are also saved after the unlink. Unlikely, but the loss is permanent.
- Fix: Make the cursor update conditional on the same link (`eq(handles.handle, h.handle)`, `eq(handles.verifiedAt, h.verifiedAt)`), and skip `saveSolves` if a re-read shows the row changed.
- Effort: S
### V2C-07 — Kep: newest-first pagination with a 50-page cap and `cursor = newest` permanently skips the oldest accepted attempts
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High (simulated with a mocked fetch; assumes Kep returns newest first)
- Location: src/lib/judges/kep.ts:53-54,62-82
- Problem/impact: Students with more than 5000 accepted attempts never get the older ones (simulation: 5000 of 6000), and later syncs look back only 2 days. This is rare for beginners, but the loss is silent and permanent.
- Fix: If the loop stops at `MAX_PAGES` before reaching `pagesCount` or `stopBefore`, leave the cursor null or store a resume marker.
- Effort: S
### V2C-08 — AtCoder: `from_second = last.epoch_second + 1` skips a submission that shares the boundary second
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium (simulated; assumes kenkoooo `from_second` is inclusive)
- Location: src/lib/judges/atcoder.ts:41-42
- Problem/impact: When the 500th and 501st submissions share an epoch second, the 501st is never fetched, unless a later sync's 2-day overlap covers it. If that was the user's only AC for the problem, it is never counted. Very rare.
- Fix: Use `from = last.epoch_second`; `saveSolves` already removes duplicates. Break only if a full page has the same `epoch_second`.
- Effort: S
### V2C-09 — Judge errors are misreported: CF 400/`FAILED` and any AtCoder non-200 become "not found", and any DB error in confirm becomes "handle taken"
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: src/lib/judges/codeforces.ts:16-24; src/lib/judges/atcoder.ts:8-9,16-17; src/lib/judges/types.ts:20-27; src/app/(app)/settings/actions.ts:110-120
- Problem/impact: An AtCoder 403/429/503 (maintenance, bot block, rate limit) tells students their handle does not exist or the code is not in their profile. A transient Neon error while saving the handle shows "Bu handle boshqa o'quvchiga ulangan". Other CF `FAILED` responses become "not found" or "CE topilmadi".
- Fix: Treat only 404 as not-found and throw `JudgeError` for other statuses. In `cf()`, return null only when `comment` matches `/not found/i`. Map only `23505` on `handles_platform_handle_uq` to "taken". The same pattern in problem-info.ts is covered by V3C-05.
- Effort: S
### V2C-10 — The 60-second anti-spam guard is off after any failed sync, and a skipped manual refresh looks like a success
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/lib/sync.ts:46,53,78-82; src/app/api/sync/route.ts:12-13; src/components/sync-status.tsx:25-29,60-66
- Problem/impact: A failure sets `last_synced_at` to now−8 min, which is already past the now−60 s threshold. Every "Yangilash" click then runs a full 3-judge sync, a retry storm against a struggling judge. When a claim is refused (`{skipped:true}`), the UI shows it as a fresh success.
- Fix: Separate the guard from the retry time: non-forced claims require `sync_started_at < now−60 s`, and `isStale` uses the retry timestamp. On the client, show "Hozirgina yangilangan" when skipped, and add a short cooldown after an error.
- Effort: S
### V2C-11 — The settings handle card shows a stale verification error after a restart, and the pending card never shows the deadline
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/app/(app)/settings/handle-card.tsx:28-29,63-69,115,130; src/app/(app)/settings/actions.ts:87-91
- Problem/impact: `confirmState` outlives the challenge, so a new pending view immediately shows the old "muddati tugadi" or "CE topilmadi" error. The card says only "15 daqiqa ichida" without a time, so a returning user submits the CE and only then learns it expired.
- Fix: Render the pending section as its own component with `key={pending.challenge}`, and pass in and display `expiresAt`.
- Effort: S
### V2C-12 — `saveSolves` rewrites every already-known row on every sync
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/lib/sync.ts:26-33; src/lib/judges/codeforces.ts:80
- Problem/impact: The CF last-1000 window and the AtCoder/Kep 2-day overlap re-upsert hundreds of unchanged rows per user per sync. This produces dead tuples, WAL and Neon compute; correctness is not affected.
- Fix: Add `setWhere: sql\`excluded.solved_at < ${solves.solvedAt}\`` to `onConflictDoUpdate`.
- Effort: S
### V3C-02 — The position swap in `moveProblem` is two non-atomic UPDATEs; once two problems share a position they cannot be reordered and their order is nondeterministic
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/app/(app)/topics/[slug]/actions.ts:120-141 (swap 138-139), 66-82 (max+1); src/lib/content.ts:45
- Problem/impact: Two rows can end up with the same position if the second UPDATE fails (Neon error or function killed) or two tabs add or move at once (`max+1` is read-then-insert). The strict `lt`/`gt` neighbour lookup then skips the tied partner, so the UI cannot fix it. With no tiebreaker the "#" numbers students see can change between requests, and no unique constraint catches any of this.
- Fix: Use `db.batch([update cur, update other])`; H4 verified the neon-http batch is atomic in 0.45.4 and lists this as the only real atomicity defect. Add an `asc(topicProblems.id)` tiebreaker, and optionally renumber positions 1..n in the same batch.
- Effort: S
### V3C-05 — problem-info misreports "not found" (CF 1-hour cache miss, AtCoder non-200), has no manual fallback, and keeps HTML entities in AtCoder titles  [merged: V2C-13]
- Final severity: Low (original: Low/Low; verification: not verified)
- Confidence: Medium
- Location: src/app/(app)/topics/[slug]/actions.ts:57-64; src/lib/judges/problem-info.ts:10-19,45-46,53-57
- Problem/impact: During a CF API outage or AtCoder maintenance the admin cannot add any problem. AtCoder 429/503 responses, and CF problems published after a warm instance cached `problemset.problems` (for up to 1 h), are reported as "Bunday masala platformada topilmadi". AtCoder titles containing `"`, `<`, `>` or numeric entities are stored raw (for example `&quot;`).
- Fix: Separate "not found" (CF key absent after a fresh fetch, AtCoder 404) from "unavailable" (throw `JudgeError`), and refetch on a CF miss if the cache is older than ~5 min. Optionally let the admin enter the title by hand when the judge is unreachable. Decode `&quot; &lt; &gt; &#\d+; &#x..;`.
- Effort: S
### V3C-06 — Orphaned `topic_problems` (slug renamed or removed in course.yaml) still count in totals, cannot be managed, and make /admin and the student page disagree  [merged: V1C-12]
- Final severity: Low (original: Low/Low; verification: not verified)
- Confidence: High (V3C-06); Medium (V1C-12)
- Location: src/lib/content.ts:40-52,60-63; src/lib/progress.ts:5,23-27,64; src/app/(app)/topics/page.tsx:38; src/app/(app)/topics/[slug]/page.tsx:24-25; src/app/(app)/topics/[slug]/actions.ts:40; src/app/(app)/admin/page.tsx:22-27,64,89; src/app/(app)/admin/students/[id]/page.tsx:63-72; src/db/schema.ts:85 (no FK)
- Problem/impact: Orphaned rows inflate "Jami X / N" for students, the landing page and /admin, yet appear in no chapter. The student detail page counts only topics in course.yaml, so the admin sees, for example, "42/60" on /admin but "38/52" on the student page. `/topics/<old-slug>` returns 404 even for the admin, so these rows cannot be moved or deleted.
- Fix: Filter `getProblemsBySlug`, `getProblemCount` and `courseKeys()` by the `getCourse()` slugs. Show orphaned slugs to the admin with a delete button, or report them from `check-content`/scripts.
- Effort: S
### V3C-07 — Translation modal: a failed lazy load of the Markdown chunk escapes to the app-level error page, and the error state can stick
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: src/components/translate-button.tsx:8,17-28,60-66
- Problem/impact: Only the server action is in a try/catch. A chunk failure (flaky mobile network, or a tab opened before a redeploy with no Skew Protection) throws during render, and the whole topic page becomes the fallback. A missing translation shows "retry" even though retrying cannot help, and once `failed` is true alongside `body`, it sticks until reload.
- Fix: Add `.catch()` on the `import()` that returns a fallback component, or wrap the body in a small error boundary. Call `setFailed(false)` on open, before `if (body) return`. Show a separate "Tarjima topilmadi" when the action returns null.
- Effort: S
### V3C-08 — Codeforces keys are contest-specific: Div.1/Div.2 twin problems do not match, and some URL forms do not normalise  [merged: V2C-14]
- Final severity: Low (original: Low/Low; verification: not verified)
- Confidence: Medium
- Location: src/lib/problems.ts:32-39,53-58; src/lib/judges/codeforces.ts:84-87
- Problem/impact: A student who solved the twin problem in the other division gets no credit and has to resubmit. `mirror.codeforces.com` and `/problemset/gymProblem/` URLs are rejected ("Havola tanilmadi"). A gym problem pasted via `/contest/<gymId>/` gets a broken `problemset` link.
- Fix: Accept the mirror host and the gymProblem path, and treat contest ids ≥100000 as gym in `canonicalProblemUrl`. For twins, either add alias keys (same name in an adjacent contest, or an admin "also accept" URL) and expand them in `saveSolves`, or document that students should submit via the linked problem.
- Effort: S (URL forms) / M (twin aliasing)
### V3C-09 — Theory pages re-render Markdown + KaTeX on every request (~150–240 ms CPU, up to ~230 KB HTML for math-heavy topics)
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: src/app/(app)/topics/[slug]/page.tsx:88; src/components/markdown.tsx:13-16; src/lib/content.ts:18-28
- Problem/impact: Content is fixed for each deployment, but every view re-reads all files and re-runs KaTeX. On the audit container this took 154–240 ms and produced 162–232 KB per render, versus 25–33 ms without KaTeX. The output is also serialised into the RSC payload. Acceptable now, but the cost grows with content.
- Fix: Memoise the rendered output per slug at module level, or precompute it at build time. As a cheaper step, use `[rehypeKatex, { output: "html" }]` to drop the duplicate MathML.
- Effort: M
### V3C-10 — The code copy button has no error handling
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Low
- Location: src/components/code-block.tsx:9-13
- Problem/impact: When the Clipboard API is missing or denied (non-HTTPS preview, in-app webviews such as Telegram), the click causes an unhandled rejection and gives no feedback, so the user thinks the code was copied.
- Fix: Wrap the copy in try/catch. On failure, select the `<pre>` text with a Range and show "Nusxalab bo'lmadi".
- Effort: S
### H2-01 — After a handle is linked, the first sync is invisible: /topics shows "last updated: just now" with 0 solved and never refreshes
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: src/app/(app)/settings/actions.ts:123-126; src/lib/sync.ts:46-56; src/app/(app)/topics/page.tsx:41-43; src/app/(app)/topics/[slug]/page.tsx:117-121; src/components/sync-status.tsx:26-29,38-43; src/app/api/sync/route.ts:13
- Problem/impact: The import runs in `after()`, and the claim stamps `now` when it starts. A /topics view during the import therefore shows no spinner and 0 or partial counts, and never refetches. "Yangilash" within 60 s returns `skipped`, which looks like success. A failure is hidden for 2 min, and a killed import shows 0 for 10 min. This is the product's main hand-off, so expect "it doesn't work" reports in the first lesson (small accounts finish in seconds). It is the cross-module UX angle of V2C-05 and V2C-10.
- Fix: In `confirmVerification`, replace the `after(...)` with setting `lastSyncedAt: null`, so the next /topics view auto-syncs with a spinner and `router.refresh()`. Change the success text to "natijalar Mavzular sahifasida yuklanadi". Raise the `/api/sync` `maxDuration` to 300, or keep `after()` and add a `sync_started_at` column (V2C-05) that `SyncStatus` polls.
- Effort: S
### H2-03 — Each content deploy (git push) breaks in-flight forms in open tabs: old server-action IDs fail and there is no error boundary to recover
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: README.md:56; src/app/(app)/settings/handle-card.tsx:28-29,71; src/app/(app)/topics/[slug]/admin-problems.tsx:87,137; src/app/login/login-form.tsx:8; src/app (no error boundary)
- Problem/impact: While the course runs, every content edit is a production deploy. A tab opened before the deploy throws `UnrecognizedActionError` on its next action (for example "Tekshirish" mid-verification), and the page turns into the fallback with the input lost. `getTranslation` is caught, so it is not affected. This depends on Skew Protection being off and on action IDs actually changing, which Next does "at most every 14 days".
- Fix: Turn on Vercel Skew Protection if the plan has it. In the V1C-01 boundaries, check `unstable_isUnrecognizedActionError(error)` (from `next/navigation` in 16.4.2) and call `window.location.reload()`; otherwise show an Uzbek retry message. Push content outside lesson hours.
- Effort: S
### H2-04 — Login drops the requested page: deep links always land on /topics or /admin
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High
- Location: src/lib/auth.ts:29-33; src/app/login/actions.ts:23-24; src/app/login/page.tsx:11
- Problem/impact: A shared `/topics/<slug>?tab=masalalar` link is lost after the session expires or on a new device, and an admin opening a `/admin/students/12` link lands on `/admin`. This is friction, not a correctness bug.
- Fix: Redirect with `redirect(\`/login?next=${encodeURIComponent(path)}\`)`, carry `next` in a hidden field, and use it only if it starts with `/` and not `//`. Otherwise use the role default.
- Effort: S
### H4-04 — Text "enums" and format invariants are enforced only in TypeScript; the DB has no CHECK constraints
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High (DDL); Low (whether legacy rows exist)
- Location: src/db/schema.ts:19,22,36,55,87,90,93,104; src/lib/judges/index.ts:13-22; src/app/(app)/admin/actions.ts:67; src/lib/auth.ts:37; git 09f9259
- Problem/impact: Studio or SQL writes (the documented path for translations) and enum narrowing bypass every invariant. `role='Admin'` locks the admin out, and a username with capitals can never log in. A translation keyed `CF:1234A` never shows. A handle row with `platform='leetcode'` left from before 09f9259 makes `fetchSolved` return undefined: that sync fails about every 2 min, and nobody can unlink the handle from the UI.
- Fix: Add drizzle `check()` constraints for role, username regex, platform (handles, verifications, topic_problems), difficulty and the `problem_key` prefix. Use CHECKs rather than pgEnum, because a type change makes push propose TRUNCATE CASCADE. Clean up violating rows first.
- Effort: S
### H4-05 — The web app runs as the schema-owner role: one `DATABASE_URL` serves runtime DML and push DDL
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium
- Location: src/db/index.ts:6-8; drizzle.config.ts:11; README.md:33,37-41
- Problem/impact: Anyone or anything holding the Vercel env var or the dev `.env.local` can DROP, TRUNCATE or ALTER everything, and Neon roles are typically in `neon_superuser`. This is defence-in-depth only, since no SQL injection was found.
- Fix: Create an `app_rw` role with DML grants, sequence usage and `ALTER DEFAULT PRIVILEGES`, and use its URL in Vercel. Keep the owner URL only for migrations (`MIGRATION_DATABASE_URL`).
- Effort: S
### H4-06 — Neon HTTP calls have no timeout or retry, and one uncaught DB error in `syncUser` aborts the whole cron or admin `syncAll` run  [merged: H2-02]
- Final severity: Low (original: Low/Low; verification: not verified)
- Confidence: High
- Location: src/db/index.ts:8; src/lib/sync.ts:47-58,78-83,99-104; src/app/api/cron/sync/route.ts:12-13; src/app/(app)/admin/page.tsx:17,21
- Problem/impact: Only judge and `saveSolves` errors are caught. A transient Neon error on the claim, the handles select or the failure update rejects `syncAll`: the cron returns 500 and skips all remaining students, and in the admin `after()` it becomes an unhandled rejection. Nothing is logged per user or retried, and a hung DB fetch holds the function until `maxDuration`. Per VER-01 (H9-02), round-robin ordering and on-visit syncs limit the damage to students who do not visit.
- Fix: Wrap each user in try/catch with `console.error`, and return `{total, done, failed}`. Retry idempotent DB calls on network or 5xx errors (2 attempts, 200–500 ms backoff). Set `neonConfig.fetchFunction = (u, init) => fetch(u, { ...init, signal: AbortSignal.timeout(10_000) })`, not one shared signal in `fetchOptions`, which would expire for all later queries.
- Effort: S
### H4-07 — The public landing page queries the DB uncached on every anonymous request
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium (the cost effect depends on the Neon plan)
- Location: src/app/page.tsx:22-27; src/lib/content.ts:40-52,60-63
- Problem/impact: To show one number, every hit scans `topic_problems ⟕ problem_translations`. Bots, link previews and monitors keep Neon awake, which prevents scale-to-zero. Any Neon outage or quota suspension makes the landing page return 500.
- Fix: Use `unstable_cache(countFn, ["problem-count"], { tags: ["problems"], revalidate: 3600 })` and call `revalidateTag("problems","max")` in the add and delete actions. Wrap it in try/catch so the page renders without the number.
- Effort: S
- Note: This looks like the same issue as H6-03 (another batch, Medium per VER-01: "/ returns 500 when DB down"). H4-07 was not verified; reconcile the severity in the final report.

## 4. Cross-batch duplicates / overlaps
| This batch | Other batch | Relation (source) |
|---|---|---|
| V1C-01 (+V3C-03) | H8-01 | Same root cause (no error boundary). VER-01 picks V1C-01 as canonical, VER-02 picks H8-01; both say Medium (VER-01, VER-02) |
| V1C-01, H2-03, V3C-07, V1C-04 | H8-01 (loading.tsx part), H6-03, H9-03 | Related: same fallback page, landing-page 500, no error tracking (VER-01) |
| V3C-01 | H6-04, H9-01 (also H6-05) | Duplicate; V3C-01 is canonical. H9-01 was downgraded to Medium, and its `prebuild` fix is harmful (VER-01, VER-02) |
| V2C-02 | V2S-03 | V2S-03 is canonical (CONFIRMED Medium); V2C-02's batch-pacing evidence folds into it (VER-02) |
| V2C-10 | V2S-03 | Partial: V2S-03 also covers "60 s lock disappears after failure" (same `sync.ts:81` arithmetic) (inferred from VER-02) |
| V2C-05 | V2S-03 (fix 1), H9-02 | Same root cause as the V2S-03 column split; V2C-05 is canonical for the state model (VER-02). Related to H9-02 (VER-01) |
| V2C-01 (+V1C-02) | V2S-05, V2S-03 | `force` bypass overlap (H4 Checked); related to the traffic finding (VER-02) |
| V2C-04 | V2S-04 | Duplicate (solves survive unlink); amplifies V2S-01 (H4, VER-02) |
| V1C-03 | V1S-04 | Duplicate; V1S-04 is canonical (Low). Related to H3-07 and H4-03 (VER-02) |
| H4-01 | H3-01 (push part), H9-04 | Partial duplicate, and related to schema-push ordering (VER-01, VER-02) |
| H4-02 | H3-01 | Duplicate; H4-02 is canonical, and H3-01's `.env.development.local` and shell-override details are merged into it (VER-02) |
| H4-03 | H11-10 (restore section) | H4-03 is canonical for backup/restore (VER-01) |
| H4-06 (+H2-02) | H9-02 | Related: an exception aborts the cron run (VER-01) |
| H4-07 | H6-03 | Looks like the same issue (landing page 500 when the DB is down); severity differs, Low here vs Medium there (VER-01; VER-02 under V3C-01) |
| V1C-09 | H11-10 | Related: the runbook item mentions that create-admin promotes students (VER-01) |

## 5. Refuted
- No finding in this batch was refuted.
- The verifiers made these factual corrections, already applied above:
  - V1C-01: the fallback page is styled and has a Reload button.
  - H4 cross-reference: TRUNCATE does not restart identity, so H4-01 does not cause V1C-03.
  - The build gate must check only content: H9-01's `tsc --noEmit` prebuild breaks clean builds.
  - V2C-05 point (3) could not be verified offline.

## 6. NEEDS-RUNTIME (no such verdicts in this batch; 11 runtime checks remain)
| # | What to check | Where / by whom | For |
|---|---|---|---|
| 1 | Drift between the live schema and `schema.ts`; legacy enum rows: `SELECT platform, count(*) FROM handles GROUP BY 1` (same on `verifications`), looking for `leetcode` | Neon SQL console, owner | H4, H4-04 |
| 2 | Plan, region (expect aws-eu-central-1 to match `fra1`), history/PITR window (at least 7 days?), protected branches, autosuspend, IP allow-list, compute-hour limit | Neon console → Project settings, owner | H4-03, H4-07, H4 |
| 3 | Whether the app role owns the tables or is in `neon_superuser` (`\du`) | Neon console/psql, owner | H4-05 |
| 4 | Host of the owner's `.env.local` `DATABASE_URL` compared with the prod branch host. Print only `new URL(...).host`, never the full URL. `.env.local` was absent from the audit checkout | Owner's machine | H4-02 |
| 5 | Whether `DATABASE_URL` and `SESSION_SECRET` are also scoped to Preview/Development, and whether Neon preview branching is on | Vercel → Settings → Environment Variables / Integrations, owner | H4-02, V1C-10 |
| 6 | Fluid compute (it sets the default action duration on /settings and /topics/[slug]: 300 s vs 10 s), plan limits, whether `CRON_SECRET` is set, Skew Protection | Vercel project settings, owner | V2C-03(d), H2-01, H2-03, V3C-07 |
| 7 | Deploy-skew reproduction: deploy twice, then submit a form from a tab opened before the second deploy | Preview deployment, owner/QA | H2-03 |
| 8 | Judge API facts: the CF call limit (~1 call/2 s); whether CF `user.status` returns 400 for a renamed handle; whether kenkoooo `from_second` is inclusive and ascending; whether Kep returns newest first, honours the `username`/`verdict` filters, gives `created` with a timezone, and uses the URL id as `problemId` | Owner in a browser or the official docs (not the audit) | V1C-02/04, V2C-02, V2C-05(3), V2C-07, V2C-08, V3C keys |
| 9 | Copy button in the Telegram in-app browser and on a non-HTTPS preview | QA on a phone | V3C-10 |
| 10 | (optional) Theory-page TTFB for math-heavy topics, and /admin/students/[id] latency with a real CF handle, measured on Vercel | Preview deployment, owner | V3C-09, V1C-04 |
| 11 | (optional, low) `EXPLAIN` of the main queries on real data; the index review was by reasoning only | Neon SQL console, owner | H4 |

## 7. Limitations stated by the units
- **All units:** No unit ran the app against a DB, contacted the judges or touched production. Judge, Vercel and Neon behaviour is assumed (see §6). Severities are calibrated for one admin and tens to hundreds of students.
- **V1C:** Ran only greps of node_modules and one bcryptjs timing. Did not run the app, tsc or lint; typecheck was skipped to avoid writing `tsconfig.tsbuildinfo`. The CF call limit is from memory. Sync internals were left to V2C.
- **V2C:** Assumed Fluid compute (`maxDuration = 300` accepted) and the platform default duration for /settings actions. Judge API behaviour was assumed:
  - kenkoooo returns inclusive results, oldest first;
  - Kep returns newest first, honours the filters, and includes a timezone in `created`;
  - CF answers 400 + FAILED for unknown handles.

  Security was left to V2S. Ran 2 tsx simulations with a mocked fetch.
- **V3C:** Assumed Kep `problemId` equals the URL id, that there is no CI, and that part-relative chapter numbering is intended. Timings were measured on the audit container. Ran the markdown chain and check-content offline.
- **H2:** Did not check real judge behaviour, Vercel settings (Fluid, Skew Protection, plan, `CRON_SECRET`), the DB at runtime, `content/**` bodies, `docs/`, `globals.css` or `scripts/check-content.ts`. Assumed the Hobby plan with Fluid compute; if Fluid is off, the default limit is 10 s, which makes H2-01 and V2C-03(d) worse.
- **H4:** Had no DB connection, so live drift, roles, legacy data and EXPLAIN plans were not checked; neither were Neon settings or Vercel env scoping. Ran only an offline `drizzle-kit generate` (to the scratchpad) and `toSQL()` renders. Judge internals were left to V2C/V2S.
- **VER-02:** Could not inspect the owner's real DB target, because `.env.local` is not in the checkout.
