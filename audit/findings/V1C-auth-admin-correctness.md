# V1C — auth-admin — Correctness & Reliability

Auditor unit: V1C (lens: correctness & reliability). Commit: b738280. Date: 2026-12-08.

## Scope
Read completely (16/16):
- src/lib/auth.ts, src/lib/session.ts
- src/app/login/actions.ts, src/app/login/page.tsx, src/app/login/login-form.tsx
- src/app/(app)/layout.tsx
- src/app/(app)/admin/actions.ts, src/app/(app)/admin/page.tsx, src/app/(app)/admin/create-student-form.tsx
- src/app/(app)/admin/students/[id]/page.tsx, src/app/(app)/admin/students/[id]/reset-password.tsx
- scripts/create-admin.ts
- src/db/index.ts, src/db/schema.ts
- src/config.ts
- src/components/header.tsx

Context only (opened to follow data flows, not counted as coverage): src/lib/sync.ts, src/lib/progress.ts, src/lib/content.ts, src/lib/handles.ts, src/lib/activity.ts, src/lib/judges/codeforces.ts, src/lib/judges/types.ts, src/lib/judges/atcoder.ts (lines 25-46), src/components/ui.tsx, src/components/submit-button.tsx, src/app/(app)/settings/actions.ts (lines 1-50, 125-141), src/app/(app)/topics/[slug]/actions.ts (grep only), Next 16 docs in node_modules/next/dist/docs (after, maxDuration, error handling, revalidatePath, prefetching, redirect, unstable_rethrow), Next/React/neon/drizzle internals in node_modules (grep only).

## Unread files
None.

## Assumptions
- A1. Production is Vercel serverless (Fluid compute or classic); route `maxDuration` also bounds `after()` callbacks and server actions invoked from that page (Next docs: after.md "Duration", maxDuration.md "Server Actions").
- A2. Scale: one admin, tens to hundreds of students; severities are calibrated to that.
- A3. Codeforces API call limit (about 1 request per 2 s per client) is taken from public CF API docs from memory; it was not verified because no external requests were allowed. Findings that depend on it say so.
- A4. Internal sync logic in src/lib/sync.ts and src/lib/judges/* belongs to V2C. I report only behaviour that pages and actions in this scope trigger (admin page `after()`, student page race, `adminSyncStudent`).
- A5. Nothing was executed except read-only greps of node_modules and one local `bcryptjs.hashSync` timing measurement (100 ms at cost 10). I did not run the app, tsc, lint or the DB. Typecheck was skipped because `tsc` may write `tsconfig.tsbuildinfo` into the repo.
- A6. When an admin or student unlinks a handle (`adminUnlinkHandle`, settings `unlinkHandle`), solves from that handle are kept. Both paths do this the same way, so I treat it as a design decision and do not report it as a defect.

## Checked — no issue found
- Username case and whitespace: every writer lowercases (createStudent `USERNAME_RE` is lowercase-only, admin/actions.ts:13,23; create-admin.ts:26), and login trims and lowercases (login/actions.ts:14). A duplicate username returns a user message through `onConflictDoNothing` + `returning` (admin/actions.ts:33-38), so there is no unique-violation crash.
- Empty input: login rejects an empty username or password (login/actions.ts:16). createStudent validates the regex, requires a name and a password of at least 6 characters, and generates a password when the field is blank (admin/actions.ts:25-31).
- sessionVersion has no off-by-one. Login signs the current `user.sessionVersion` (login/actions.ts:23). resetPassword, create-admin and changePassword increment it with `sql\`+ 1\``. changePassword re-issues the cookie using the value from `returning` (settings/actions.ts:42-47). auth.ts:25 compares strictly. Old tokens without `v` default to 0, which matches the column default.
- `redirect()` is never called inside try/catch in scope (login/actions.ts:24,29; admin/actions.ts:60; auth.ts:31,37).
- Role redirects: login sends admin→/admin and student→/topics. /login while logged in redirects by role. requireAdmin sends non-admins to /topics. requireUser sends anonymous users to /login. Each admin page and action calls requireAdmin.
- Admin accounts cannot be reset or deleted from the UI, because the actions filter `role = 'student'` (admin/actions.ts:51,58). Deleting a non-existent id is a no-op followed by a redirect. ON DELETE CASCADE removes handles, verifications and solves in the same single statement (schema.ts:35,54,70).
- Serial ids are never reused inside one database, so a deleted student's JWT cannot map to a later user. The one exception is a DB reset, see V1C-03.
- Prefetch does not trigger `after()` or sync. `/admin` and `/admin/students/[id]` are dynamic and have no loading.js, so `<Link>` prefetch skips them (docs 02-guides/prefetching.md:31).
- No hydration risk was found. Dates are formatted only in server components with a fixed `timeZone: "Asia/Tashkent"` (ui.tsx:111-121). Client components (forms, `Credentials`) render no time- or locale-dependent values. UTC+5 is used consistently (activity.ts:3).
- `db` Proxy (db/index.ts:14-19): lazy initialisation works. Drizzle classes have no `#private` fields, so calling methods with `this` = proxy is safe.
- Logout cookie deletion uses Next's default `path: "/"`, which matches the path set at session.ts:26 (checked in next/dist/compiled/@edge-runtime/cookies normalizeCookie).
- `getCurrentUser` is wrapped in React `cache()` correctly. The layout and page share one DB lookup per request.
- Null states: `lastSyncedAt` null renders "—". No handles renders "—" or an explanatory message. No solves renders empty-state text. `ProgressBar` guards against total 0.
- Admin list has no N+1. It runs 4 parallel queries, and the per-row `allHandles.filter` is negligible at this scale.
- create-admin loads env before it dynamically imports `../src/db` (create-admin.ts:5-7,22). It exits 1 on usage, validation or DB errors.
- Unhandled promise rejections do not crash the Next server; they are only logged (next/dist/server/node-environment-extensions/process-error-handlers.js:93).

---

[V1C-01] No error boundary anywhere, and server actions let DB errors escape: any Neon or driver error becomes Next's bare "Application error" page
- Severity: Medium
- Confidence: High
- Location: src/app (no error.tsx / global-error.tsx); src/app/login/actions.ts:18-23; src/app/(app)/admin/actions.ts:33-37,48-51,58,75; src/app/(app)/layout.tsx:5; src/lib/auth.ts:14-24
- Evidence:
  ```
  $ find src -name 'error.tsx' -o -name 'global-error.tsx' -o -name 'loading.tsx'
  (no output)
  // login/actions.ts:18 — no try/catch; same pattern in every admin action
  const [user] = await db.select().from(users).where(eq(users.username, username));
  ```
- Impact: A transient Neon or HTTP-driver failure (a cold compute, a `fetch failed`, an outage) has two effects. (a) It breaks every page, because the (app) layout, the login page and the home page all hit the DB through getCurrentUser. (b) An error thrown inside a `useActionState` action (login, createStudent, resetPassword) or a form action (deleteStudent, adminSyncStudent, adminUnlinkHandle) propagates to the nearest error boundary, and none exists. The user sees Next's default unstyled error document with no app header, no retry button and no localized message, and form state is lost. Expected failures such as "server busy, try again" are never shown as `{ error }`.
- Fix: Add `src/app/global-error.tsx` and `src/app/(app)/error.tsx` as client components with `retry()` and Uzbek text. In useActionState actions, wrap the DB/bcrypt section in try/catch, `console.error` the error, and return `{ error: "Server xatosi, qayta urinib ko'ring" }`. Keep `redirect()` outside the try, or call `unstable_rethrow(e)` first.
- Effort: S

[V1C-02] Admin page schedules a full stale-sync on every render, and overlapping runs sync the same students twice because `syncAll` uses `force: true`
- Severity: Medium
- Confidence: High (duplicate runs); Medium (judge rate-limit consequences, A3)
- Location: src/app/(app)/admin/page.tsx:14-21; src/app/(app)/admin/actions.ts:40,59-60; src/lib/sync.ts:44-56,91-105 (context)
- Evidence:
  ```
  // admin/page.tsx
  const syncStaleStudents = () => syncAll(Date.now() + 50_000, { staleOnly: true });
  ...
  await requireAdmin();
  after(syncStaleStudents);
  // sync.ts:100-102 — the per-user claim is bypassed
  for (const r of rows) { if (Date.now() > deadline) break;
    await syncUser(r.id, { force: true });
  ```
- Impact: `after()` fires on every render of /admin. That includes each visit, the re-render after every `createStudent` (`revalidatePath("/admin")` while viewing /admin re-renders the page, per revalidatePath.md:19), and the `redirect("/admin")` after every delete. Each run snapshots the list of stale students and then syncs them with `force: true`. Force skips the `last_synced_at` claim that would otherwise stop concurrent syncs of the same user. Two renders within about 50 s (for example: open /admin, open a student, go back, or create several students in a row) therefore fetch the same students from Codeforces, kenkoooo and Kep in parallel. That doubles judge traffic and works against the 1 s kenkoooo spacing and the Codeforces call limit, so failed syncs flip users to "retry in 2 min". Every admin page view also holds a function instance for up to about 60 s. The deadline is checked only between users, so a `syncUser` that starts at 49 s can be killed at `maxDuration` 60 after it has already set `last_synced_at = now`. The student then looks freshly synced for 10 minutes with partial data.
- Fix: In stale-only mode, keep the claim: `await syncUser(r.id, { force: !staleOnly })`. Throttle the trigger, for example run only if `max(users.last_synced_at)` is older than N minutes, or rely on cron with a higher frequency. Stop starting new users well before the limit, for example with `deadline = now + 30_000`.
- Effort: S

[V1C-03] A JWT identifies a user only by (serial id, sessionVersion), so after a DB reset with the same SESSION_SECRET, old cookies authenticate as different new users
- Severity: Medium
- Confidence: Medium (the mechanism is certain; it requires a DB re-create or branch reset while SESSION_SECRET is kept)
- Location: src/lib/session.ts:17; src/lib/auth.ts:24-25; src/db/schema.ts:18,24
- Evidence:
  ```
  // session.ts:17
  new SignJWT({ uid, v: version })          // 30-day token, no per-user nonce
  // auth.ts:24-25
  .where(eq(users.id, session.uid));
  if (!user || user.sessionVersion !== session.v) return null;
  // schema.ts: id serial (restarts at 1), session_version default 0
  ```
- Impact: This is a pre-production project, so test accounts very likely exist. If the DB is wiped or re-pushed before launch (new Neon branch, dropped tables, `TRUNCATE … RESTART IDENTITY`), ids restart at 1 and `session_version` at 0. Any tester cookie less than 30 days old, carrying `{uid:k, v:0}`, then logs into whichever real account now has id k. Typically that is a real student, and it is the admin if the tester's old uid equals the new admin's id. No error is shown; the session silently belongs to another person.
- Fix: Bind tokens to the row instance. Either put `users.createdAt` epoch into the JWT (`c: user.createdAt.getTime()`) and compare it in getCurrentUser, or add a `session_key text not null default gen_random_uuid()` column, rotate it instead of incrementing a counter, and compare that. Operationally, rotate SESSION_SECRET whenever the DB is re-created, and say so in the README.
- Effort: S

[V1C-04] The student detail page blocks on up to 8 s of sync and then an uncached Codeforces "all submissions" call, run one after the other with no streaming
- Severity: Medium
- Confidence: Medium
- Location: src/app/(app)/admin/students/[id]/page.tsx:35-43,52-59,79; src/lib/judges/codeforces.ts:65-66 (context); src/lib/judges/types.ts:14 (context)
- Evidence:
  ```
  if (isStale(student.lastSyncedAt)) {
    await Promise.race([syncUser(id), new Promise((done) => setTimeout(done, 8000))]);
    ...
  }
  const [linked, allSolves, problemsBySlug] = await Promise.all([...]);
  ...
  const cf = await getCfActivity(linked.find((h) => h.platform === "codeforces")?.handle);
  // codeforces.ts:66 — cf("user.status", { handle })  (no count => entire history; 20 s timeout)
  ```
- Impact: Every visit to a student page (the admin's main workflow) does three things in sequence: an optional sync of up to 8 s, a DB round, and a full `user.status` download that can be several MB for active competitive programmers, with a 20 s timeout. There is no loading.tsx or Suspense, so the click appears to do nothing for seconds. The CF call is repeated on every view and again on the re-render after "Hozir sinxronlash". It is issued right after the sync's own `user.status` call, so the CF call limit (A3) can make the activity block show "Codeforces'dan ma'lumot olib bo'lmadi" intermittently. The rate-limit part is Low confidence.
- Fix: Move the CF section into an async child server component inside `<Suspense fallback=…>` so the rest of the page streams. Start `getCfActivity` without awaiting it, in parallel with the DB `Promise.all`. Cache activity per handle for about 10 min (`unstable_cache` keyed by handle), or derive it from data that sync already fetched.
- Effort: M

[V1C-05] The student page's `Promise.race` leaves a detached `syncUser` that `after()` does not track: it may be frozen after the response, its rejection is unhandled, and `fresh` can be undefined
- Severity: Low
- Confidence: Medium
- Location: src/app/(app)/admin/students/[id]/page.tsx:53-57
- Evidence:
  ```
  if (isStale(student.lastSyncedAt)) {
    await Promise.race([syncUser(id), new Promise((done) => setTimeout(done, 8000))]);
    const [fresh] = await db.select({ at: users.lastSyncedAt }).from(users).where(eq(users.id, id));
    student.lastSyncedAt = fresh.at;
  }
  ```
- Impact: When a sync takes more than 8 s (AtCoder pages sleep 1 s each; Kep has up to 50 pages), the remainder runs as a floating promise. On serverless the instance can be suspended once the response is sent, so remaining judge fetches, the cursor update, or the failure "retry in 2 min" write may never run. Meanwhile `last_synced_at` was already claimed as now, so the student looks synced for 10 min with partial data. A DB error before 8 s crashes the page (see V1C-01); after 8 s it is only logged as an unhandledRejection. If the student is deleted concurrently, `fresh` is undefined and the page throws a TypeError.
- Fix:
  ```ts
  const p = syncUser(id).catch((e) => console.error("sync", e));
  after(() => p);                       // keep the function alive for the remainder
  await Promise.race([p, new Promise((r) => setTimeout(r, 8000))]);
  const [fresh] = await db.select(...);
  if (fresh) student.lastSyncedAt = fresh.at;
  ```
- Effort: S

[V1C-06] `adminSyncStudent` discards the sync report and runs a full forced sync inline under the page's 60 s limit
- Severity: Low
- Confidence: High
- Location: src/app/(app)/admin/actions.ts:72-78; src/app/(app)/admin/students/[id]/page.tsx:21,220-224
- Evidence:
  ```
  export async function adminSyncStudent(form: FormData) {
    await requireAdmin();
    const id = Number(form.get("id"));
    await syncUser(id, { force: true });      // SyncReport ignored
    revalidatePath(`/admin/students/${id}`);
    revalidatePath("/admin");
  }
  ```
- Impact: When a platform fails, the admin gets no message; the spinner simply stops. The only visible change is "Oxirgi:" showing a time about 8 minutes ago, because sync.ts:81 writes `now - 10 min + 2 min` on failure, which reads as "did nothing" or is confusing. The action shares the page's `maxDuration = 60` (maxDuration.md "Server Actions") with the re-render that follows, which repeats the CF activity fetch. A slow first sync (Kep up to 50 pages, AtCoder up to 10 pages with 20 s timeouts) can exceed it. The action then fails into the missing error boundary (V1C-01), and `last_synced_at` stays claimed.
- Fix: Turn it into a `useActionState` action that returns `{ success | error }` built from `report.platforms` (for example "Codeforces: HTTP 503"). Alternatively, run the sync in `after()`, return immediately with "Sinxronlash boshlandi", and let the page refresh.
- Effort: S

[V1C-07] `resetPassword` reports success and shows a new password even when no row was updated, and the button has no confirmation
- Severity: Low
- Confidence: High
- Location: src/app/(app)/admin/actions.ts:44-53; src/app/(app)/admin/students/[id]/reset-password.tsx:11-16
- Evidence:
  ```
  await db
    .update(users)
    .set({ passwordHash: await bcrypt.hash(password, 10), sessionVersion: sql`${users.sessionVersion} + 1` })
    .where(and(eq(users.id, id), eq(users.role, "student")));
  return { success: "Yangi parol yaratildi", password };
  // reset-password.tsx: <Button variant="secondary" type="submit" ...>Parolni tiklash</Button>  (no confirm)
  ```
- Impact: If the student was deleted in another tab, or the id is not a student, the admin is shown and hands out a password that does not exist. A single misclick on "Parolni tiklash" immediately invalidates the student's password and logs them out on every device, possibly mid-class. The delete button, by contrast, asks for confirmation (page.tsx:232).
- Fix: Add `.returning({ id: users.id })`; if the result is empty, return `{ error: "O'quvchi topilmadi" }`. Add a `window.confirm` (as `SubmitButton confirm=` does) before the reset.
- Effort: S

[V1C-08] Ids from FormData and params are not range-checked: NaN, fractions or values above int4 make Postgres throw instead of returning a clean no-op or 404
- Severity: Low
- Confidence: High
- Location: src/app/(app)/admin/actions.ts:46,57,65,74; src/app/(app)/admin/students/[id]/page.tsx:47-48
- Evidence:
  ```
  const id = Number(form.get("id"));          // NaN / 1.5 / 1e12 pass through
  await db.delete(users).where(and(eq(users.id, id), eq(users.role, "student")));
  // page.tsx:48
  if (!Number.isInteger(id)) notFound();      // 99999999999 passes -> int4 out of range
  // @neondatabase/serverless prepareValue: number -> r.toString() => "NaN" sent as int param
  ```
- Impact: A malformed or stale form post, or a hand-edited URL such as `/admin/students/99999999999`, raises a Postgres error ("invalid input syntax for type integer" / "out of range"). The result is the generic error page (V1C-01) instead of a 404 or a no-op. The actions are admin-only, so this is a robustness issue, not a security one.
- Fix: Use a shared helper: `const id = Number(v); if (!Number.isSafeInteger(id) || id < 1 || id > 2_147_483_647) return /* or notFound() */;`. Use it in all four actions and on the page.
- Effort: S

[V1C-09] `create-admin` upserts by username: it silently promotes an existing student to admin, overwrites the name with "Admin", and does not validate or trim the username
- Severity: Low
- Confidence: High
- Location: scripts/create-admin.ts:13,24-31
- Evidence:
  ```
  const [username, password, name = "Admin"] = process.argv.slice(2);
  ...
  .values({ username: username.toLowerCase(), name, passwordHash, role: "admin" })
  .onConflictDoUpdate({
    target: users.username,
    set: { passwordHash, role: "admin", name, sessionVersion: sql`${users.sessionVersion} + 1` },
  });
  console.log(`✓ Admin tayyor: ${username.toLowerCase()}`);
  ```
- Impact: A typo, or reuse of a student's login when re-running the script, turns that student into an admin. Their password is replaced, they disappear from the /admin list (which filters role = student), and they gain admin rights. The output says "✓ Admin tayyor" in both the create and the overwrite case. Re-running the script only to change the admin password resets the display name to "Admin". The username is not trimmed or checked against the app's regex. Login trims its input (login/actions.ts:14), so a username created with leading or trailing whitespace can never log in.
- Fix: Select the user first. If it exists with role ≠ admin, abort unless `--force` is passed. Update `name` only when a name argument was given. Apply `trim()` and the same `USERNAME_RE` as createStudent. Print whether the account was created or updated.
- Effort: S

[V1C-10] A missing or short SESSION_SECRET is swallowed by `readSession` (every user just looks logged out), and env vars are checked lazily only at request time
- Severity: Low
- Confidence: High
- Location: src/lib/session.ts:10-14,31-39; src/db/index.ts:5-8,14-19
- Evidence:
  ```
  function secret() {
    const s = process.env.SESSION_SECRET;
    if (!s || s.length < 32) throw new Error("SESSION_SECRET kamida 32 ...");
  ...
  try {
    const { payload } = await jwtVerify<SessionPayload>(token, secret(), { algorithms: ["HS256"] });
    ...
  } catch { return null; }
  ```
- Impact: The build and deploy succeed without the env vars. In production with SESSION_SECRET unset, too short, or set only for Preview, every request with a cookie is treated as anonymous with no log line. The failure surfaces only at login, where `createSession` throws and the user sees the generic error page (V1C-01, message redacted in production). A missing DATABASE_URL likewise surfaces as a per-request crash on the first DB access. Misconfiguration is detected late and is hard to diagnose.
- Fix: Call `secret()` before the `try` in `readSession`, so a configuration error is thrown and logged instead of being treated as an invalid token. Add `src/instrumentation.ts` with a `register()` that validates `DATABASE_URL` and `SESSION_SECRET` (`SESSION_SECRET` at least 32 characters) at server start and logs a clear error.
- Effort: S

[V1C-11] Create-student form: React clears all fields after every submit, including on errors, and a follow-up error hides the credentials just shown
- Severity: Low
- Confidence: High
- Location: src/app/(app)/admin/create-student-form.tsx:8-19; src/app/(app)/admin/actions.ts:27-31,38
- Evidence:
  ```
  const [state, action, pending] = useActionState<AdminState, FormData>(createStudent, {});
  <Field label="Login" name="username" ... />          // no defaultValue from state
  <Field label="Ism familiya" name="name" ... />
  {state.password && <Credentials username={state.username!} password={state.password} />}
  // react-dom startHostTransition: requestFormReset$1(formFiber); return action(formData);
  ```
- Impact: React 19 resets uncontrolled form fields after every form action, whatever the returned state (confirmed in the bundled react-dom-client, startHostTransition). On `"x" logini band`, an invalid username or a short password, the admin loses the typed login, name and password and must retype everything. The login form avoids this with `defaultValue={state.username}`. Any error state also replaces the previous success state, so a student's generated password vanishes before it is copied. The UI warns that it "will not be shown again", so recovery requires a reset.
- Fix: Return the submitted `username` and `name` in error states and bind `defaultValue={state.username}` / `defaultValue={state.name}`. Keep the last credentials in local `useState` (set them when `state.password` changes) so they survive later errors.
- Effort: S

[V1C-12] /admin and the student detail page compute "solved / total" from different problem sets, so the numbers disagree when `topic_problems` contains slugs no longer in course.yaml
- Severity: Low
- Confidence: Medium
- Location: src/app/(app)/admin/page.tsx:22-27,64,89; src/app/(app)/admin/students/[id]/page.tsx:63-72; src/lib/progress.ts:5,23-27 and src/lib/content.ts:60-63 (context)
- Evidence:
  ```
  // /admin: every topic_problems row, any slug
  const courseKeys = () => db.selectDistinct({ key: topicProblems.problemKey }).from(topicProblems);
  return new Set([...problems.values()].flat().map((p) => p.problemKey)).size;   // getProblemCount
  // student page: only topics present in course.yaml
  for (const part of parts) for (const ch of part.chapters) for (const topic of ch.topics)
    for (const problem of problemsBySlug.get(topic.slug) ?? []) ...
  const total = courseProblems.size;
  ```
- Impact: `topic_slug` has no FK (schema.ts:85) and course.yaml is edited regularly (see git log). When a topic is renamed or removed, its DB problems are orphaned. They still count on /admin (for example "42 / 60") but not on the student page (for example "38 / 52"), so the admin sees inconsistent progress for the same student.
- Fix: Derive the /admin key set from `getCourse()` slugs, the same way the student page does: build the set from `getProblemsBySlug()` filtered by course slugs and count solves against it. Also make `check-content` (or a page notice) report orphaned `topic_slug`s.
- Effort: S

[V1C-13] The /admin query loads one row per solve instead of aggregating, and selects all user columns including `password_hash`
- Severity: Low
- Confidence: High
- Location: src/app/(app)/admin/page.tsx:22-25; src/lib/progress.ts:23-30 (context)
- Evidence:
  ```
  db.select().from(users).where(eq(users.role, "student")).orderBy(asc(users.name)),
  ...
  const rows = await db.select({ userId: solves.userId }).from(solves)
    .where(inArray(solves.problemKey, courseKeys()));
  for (const r of rows) counts.set(r.userId, (counts.get(r.userId) ?? 0) + 1);
  ```
- Impact: Every /admin render transfers students × solved-course-problems rows over the Neon HTTP driver (for example 200 × 150 = 30k JSON rows) only to count them in JS. Latency and payload grow linearly over the course. It is harmless at launch and becomes noticeable later. Fetching `password_hash` for every student is unnecessary.
- Fix: `db.select({ userId: solves.userId, n: count() }).from(solves).where(inArray(...)).groupBy(solves.userId)`, and select only `id, username, name, lastSyncedAt` from users.
- Effort: S

[V1C-14] `DUMMY_HASH` is computed with synchronous bcrypt at module load, and the module is imported on every page through Header
- Severity: Low
- Confidence: Medium
- Location: src/app/login/actions.ts:9; src/components/header.tsx:4
- Evidence:
  ```
  // login/actions.ts:9
  const DUMMY_HASH = bcrypt.hashSync("timing-safe-dummy", 10);
  // header.tsx:4 (Header renders on every (app) page and /login)
  import { logout } from "@/app/login/actions";
  $ node -e '...bcrypt.hashSync("timing-safe-dummy",10)...'  -> hashSync cost10 ms: 100
  ```
- Impact: Each cold serverless instance that renders any page with Header blocks the event loop for about 100 ms (pure-JS bcryptjs) before it can serve the request. This is a small but avoidable cold-start penalty on every route, not only on login.
- Fix: Hard-code a precomputed cost-10 hash string as the dummy, or compute it lazily on first `login` call (`dummy ??= await bcrypt.hash(...)`). Optionally move `logout` into its own `"use server"` file so Header does not import the login module.
- Effort: S
