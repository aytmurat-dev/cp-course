# H2 — Critical user flows end-to-end (horizontal)

Auditor unit: H2 (horizontal, critical flows from MAP §11). Commit b738280. Date 2026-12-08.
Goal: bugs at module boundaries (UI → action/route → lib → DB/judge → UI). Module-level findings V1S/V1C/V2S/V2C/V3S/V3C and H6 were read first. Issues already reported there are cited by ID and not repeated.

## Scope (flows traced, files read per flow)
1. Login, first visit, role redirects, logout: `src/app/login/{page.tsx, actions.ts, login-form.tsx}`, `src/lib/{auth.ts, session.ts}`, `src/app/(app)/layout.tsx`, `src/components/header.tsx`, `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/not-found.tsx`. Next internals: `node_modules/next/dist/server/app-render/action-handler.js` (cookie merge on action redirect; `skipPageRendering`), `server/async-storage/request-store.js`.
2. Handle verification and first sync: `src/app/(app)/settings/{page.tsx, actions.ts, handle-card.tsx, password-form.tsx}`, `src/lib/judges/{index.ts, types.ts, codeforces.ts, atcoder.ts, kep.ts}`, `src/lib/{sync.ts, handles.ts}`, `src/components/{sync-status.tsx, submit-button.tsx, ui.tsx}`.
3. Study and progress: `src/app/(app)/topics/{page.tsx, [slug]/page.tsx}`, `src/lib/{content.ts, progress.ts, course-parser.ts, topic-parser.ts}`, `src/components/{problem-list.tsx, problem-table.tsx, translate-button.tsx, translation-action.ts, markdown.tsx, code-block.tsx}`, `src/app/api/sync/route.ts`.
4. Admin problem management reaching students: `src/app/(app)/topics/[slug]/{actions.ts, admin-problems.tsx}`, `src/lib/problems.ts`, `src/lib/judges/problem-info.ts`, plus the flow-3 files.
5. Admin student management: `src/app/(app)/admin/{page.tsx, actions.ts, create-student-form.tsx, students/[id]/page.tsx, students/[id]/reset-password.tsx}`, `src/lib/activity.ts`, `src/components/activity-heatmap.tsx`, `scripts/create-admin.ts`, `src/db/{schema.ts, index.ts}`.
6. Daily cron: `vercel.json`, `src/app/api/cron/sync/route.ts`, `src/lib/sync.ts`, `README.md` (deploy and cron notes), `next.config.ts`, `.next/prerender-manifest.json` (from an existing build: only `/_global-error`, `/_not-found` and `/favicon.ico` are static, so every app route and both API routes are dynamic).
Next 16 docs consulted: `after.md`, `maxDuration.md`, `revalidatePath`/`refresh` internals, `staleTimes.md`, `02-guides/server-actions.md` (sequential dispatch, deployment skew), `02-guides/data-security.md`, `deploymentId.md`.

## Not checked
- Real judge API behaviour (Kep `created` timezone format, whether CF `user.status` includes gym submissions, kenkoooo case sensitivity). The rules forbid network calls. Where it matters, the finding says so.
- Vercel project settings: Fluid compute, Skew Protection, plan limits, whether `CRON_SECRET` is set. They are not in the repo; H9 covers infra.
- Runtime behaviour against a DB. Nothing was run against Neon; no app server was started.
- `content/**` markdown bodies, `docs/`, `globals.css`, `scripts/check-content.ts`. These are outside these flows.

## Assumptions
- Deployment is Vercel (Hobby per README) with Fluid compute enabled, the default for new projects. Server actions without a page-level `maxDuration` (`/settings`, `/topics/[slug]`) then get the platform default (300 s). If Fluid is off, the default is 10 s, which makes H2-01 worse (see V2C-03(d)).
- Course content changes are shipped by `git push`, which triggers a new deployment (README.md:56). So deployments are frequent while the course runs.
- Scale: one admin, tens to hundreds of students, often online at the same time during a lesson.
- One pure-function check was run from the scratchpad with `npx tsx` (no network, no DB). It imported `src/lib/problems.ts` and compared its keys with the key expressions used in `src/lib/judges/*`. Output is under "Checked" (flow 4).

## Checked — no issue found
Flow 1 (login/logout)
- FormData names match between forms and actions (`username`/`password`), and so do the `useActionState` state shapes (`LoginState`). The username is normalised the same way in `createStudent` and `login` (`trim().toLowerCase()`). The password is trimmed only in `createStudent`, and the trimmed value is what Credentials shows, so login with the displayed password works.
- `redirect()` after `createSession`/`deleteSession` in an action: Next merges the action's response cookies into the forwarded request before it renders the redirect target (action-handler.js:91-100). It also invalidates the client router cache when cookies change (`isCookieRevalidated`). So `/topics` or `/admin` after login, and `/` after logout, render with the new auth state. `changePassword` re-issues the cookie, and `synchronizeMutableCookies` (action-handler.js:970) makes the same-request re-render see the new `v`, so the user is not logged out.
- Role redirects: `/login` sends a logged-in user to `/admin` or `/topics`, `requireAdmin` sends students to `/topics`, and every page under `(app)` calls `requireUser`/`requireAdmin` itself. That matters because the layout's check does not re-run on soft navigation. The role is read from the DB on every request.
- The logout server action has no auth check, which is harmless: it only deletes the cookie, and Next's built-in Origin check covers CSRF.

Flow 2 (handle verification and first sync)
- `startVerification` and `confirmVerification` both use `(_: ActionState, FormData) => ActionState`, and the `platform`/`handle` field names match. The state shown on the card follows `revalidatePath("/settings")` correctly: start→pending→linked. `confirmState.success` is shown in the linked branch.
- Handle casing: each judge's `lookupHandle` returns the canonical handle. That value is stored in `verifications` and `handles` and used for sync, and uniqueness is checked case-insensitively, both in `startVerification` and by the `lower(handle)` unique index.
- Half-written confirm: if `db.delete(verifications)` fails after the handle insert, the card still shows "linked" (that branch has precedence), and the next stale page view syncs. No inconsistency that reaches the user.
- Two tabs confirming together: the `onConflictDoUpdate` on `(user_id, platform)` makes both succeed, and the doubled forced sync is harmless (V2C-01 class). Two tabs *starting*: the second re-rolls the challenge, so the first tab shows a stale challenge until it is refreshed. This needs two tabs and fixes itself on refresh. Not reported.

Flow 3 (study/progress)
- Server→client props: `Map<string, Date>` and `Problem[]` (with `Date`) are passed to the client `ProblemList`. React 19 Flight serialises Map and Date. `ui.tsx`, `problems.ts` and `db/schema` (type-only import) pull no `server-only` module into client bundles.
- The `/api/sync` response shape `{skipped?, platforms:[{platform, ok}]}` matches what `sync-status.tsx` reads. 401/500/504 become `!res.ok`, which shows the error state. After a sync, `router.refresh()` re-renders with the new `lastSyncedAt`, which flips `stale`, so there is no loop.
- Freshness: every route is dynamic, and `staleTimes.dynamic` defaults to 0 in Next 16, so a navigation after a background sync (after(), cron) always shows fresh data. No ISR or `use cache` is involved.
- Translation modal: `problem.translated` comes from a left join on the same `problem_key` that `getTranslation(problemKey)` queries. `requireUser()` redirects work from an onClick-invoked action. The "Failed to load" path covers both the null and the error case. The lazy chunk failure is V3C-07.
- Time zones: all timestamps are stored as instants (from the app clock or judge epochs) and displayed with `formatDate(timeZone:"Asia/Tashkent")`. The heatmap uses a fixed UTC+5, which is correct since Uzbekistan has no DST. TTL and stale checks compare app-clock values with app-clock values. The Kep `created` format is unknown; V2S lists it as unverified.

Flow 4 (admin problems → students)
- Key canonicalisation is consistent between `parseProblemUrl` (admin URL) and the judges (synced solves), apart from the Div1/Div2 twins already reported (V2C-14/V3C-08). The scratchpad `tsx` run gave:
  ```
  .../problemset/problem/1234/a/            => cf:1234A      judge cf(1234,"A")     => cf:1234A
  .../contest/1234/problem/B1?locale=ru     => cf:1234B1     judge cf(1234,"B1")    => cf:1234B1
  .../gym/100001/problem/B                  => cf:100001B    judge cf(100001,"B")   => cf:100001B
  atcoder.jp/contests/abc042/tasks/arc058_a => ac:arc058_a   judge ac("arc058_a")   => ac:arc058_a
  kep.uz/practice/problems/problem/012      => kep:12        judge kep(12)          => kep:12
  ```
  The ownership checks also rely on the same id spaces: CF `4/A` maps to problemset URL 4/A, and Kep `challenge` equals the URL id equals `attempt.problemId` (kep.ts:15,49). So URL ids and API ids line up.
- Solves are stored for all problems, not only course problems, so adding a problem later counts earlier solves straight away. Deleting a problem removes it from all counts on the next request.
- `addProblem`/`updateProblem`/`deleteProblem`/`moveProblem` call `revalidatePath`. In Next 16.4.2 that sets `pathWasRevalidated`, so the action response re-renders the current admin page. Student pages are dynamic. Rapid clicks on ↑/↓ are dispatched one at a time by the client (docs: "Sequential dispatch on the client"), so they cannot interleave within one tab.

Flow 5 (admin student management)
- `createStudent` returns the normalised username, so the shown credentials match what `login` expects. `deleteStudent` cascades handles, verifications and solves. The deleted user's JWT then fails `getCurrentUser` (no row). A sync running at that moment (after(), cron) cannot claim the user, or its `saveSolves` fails on the FK and is caught per platform. `resetPassword` bumps `session_version`, so every open session is rejected on its next request. Minor: `SyncStatus` shows that as a generic "Sinxronlashda xato" (401) instead of going to /login. The next navigation redirects correctly.

Flow 6 (cron)
- `GET /api/cron/sync` is dynamic. Vercel sends `Authorization: Bearer $CRON_SECRET` when the variable is set. `selectDistinct({id,last})` + `ORDER BY last_synced_at` is valid SQL, since the ORDER BY expression is in the select list. Deleted users are skipped by the claim.

---

[H2-01] After a handle is linked, the first sync is invisible: /topics shows "last updated: just now" with 0 solved and never refreshes itself
- Severity: Low
- Confidence: Medium
- Location: src/app/(app)/settings/actions.ts:123-126; src/lib/sync.ts:46-56; src/app/(app)/topics/page.tsx:41-43; src/app/(app)/topics/[slug]/page.tsx:117-121; src/components/sync-status.tsx:26-29,38-43; src/app/api/sync/route.ts:13
- Evidence:
  ```ts
  after(() => syncUser(user.id, { force: true }));                 // settings/actions.ts:124 — runs after the response
  .update(users).set({ lastSyncedAt: new Date() })                 // sync.ts:48-49 — claim stamps "now" BEFORE fetching
  <SyncStatus stale={isStale(user.lastSyncedAt)} ... />            // topics/page.tsx:42 — now false
  if (stale && hasHandles && !started.current) { ... run(false) }  // sync-status.tsx:39-41 — auto-sync skipped
  syncUser(user.id, { force: user.role === "admin" && !!body.force }) // route.ts:13 — student "Yangilash" within 60 s → {skipped:true}
  ```
- Impact: This is the main hand-off of the product: link handle, then see progress. The settings action answers "handle ulandi" right away, and the import runs in `after()`. The claim stamps `last_synced_at = now` at the *start* of the import. When the student opens /topics or a topic page while the import is still running, `isStale` is already false. `SyncStatus` therefore shows "Oxirgi yangilanish: <now>" with no spinner, the counters show 0 or partial, and the page never re-fetches when the import finishes. A click on "Yangilash" within 60 s returns `{skipped:true}`, which renders as success (V2C-10) and still shows the partial data. If the import fails, `last_synced_at` becomes `now-8min` and the student sees no error for 2 minutes. If it is killed (V2C-03(d)), the student sees 0 for 10 minutes. With tens of students linking handles in the first lesson, expect "it doesn't work" reports. Large or slow imports make this likely; for a typical small account the import finishes in a few seconds. Extends V2C-05 and V2C-10 with the cross-module UX angle.
- Fix: Let the page that shows progress run the first import. In `confirmVerification`, replace the `after(...)` with `await db.update(users).set({ lastSyncedAt: null }).where(eq(users.id, user.id))`, and say in the success text "natijalar Mavzular sahifasida yuklanadi". The next /topics view then auto-syncs with "Sinxronlanmoqda…" and calls `router.refresh()` when done. To keep the longer budget for big imports, raise `/api/sync` `maxDuration` to 300, or keep the `after()` and add a `sync_started_at` column (V2C-05 fix) that `SyncStatus` polls while it is set.
- Effort: S

[H2-02] One DB error for one student aborts the whole daily cron run (and the admin-page background sync)
- Severity: Low
- Confidence: High
- Location: src/lib/sync.ts:47-58,78-83,99-104; src/app/api/cron/sync/route.ts:12-13; src/app/(app)/admin/page.tsx:17,21
- Evidence:
  ```ts
  const claimed = await db.update(users)...returning(...);   // sync.ts:47 — not in try/catch
  const linked = await db.select().from(handles)...;         // sync.ts:58 — not in try/catch
  if (results.some((r) => !r.ok)) { await db.update(users)... } // sync.ts:78-82 — not in try/catch
  for (const r of rows) {
    if (Date.now() > deadline) break;
    await syncUser(r.id, { force: true });                   // sync.ts:102 — first throw exits the loop
  ```
- Impact: Only judge and `saveSolves` errors are caught, per platform (sync.ts:61-74). A transient Neon/HTTP-driver error ("fetch failed", a cold compute) on any of the three per-user statements propagates out of `syncAll`. The cron returns 500 and every remaining student is skipped until the next day. In the admin `after()`, it ends that run as an unhandled rejection. A run touches about 3–5 statements per student plus batches, so a few hundred statements per night. Nothing is logged per user and nothing is retried. This is a separate root cause from V2C-03 (deadlines) and V2C-01 (overlap).
- Fix:
  ```ts
  let failed = 0;
  for (const r of rows) {
    if (Date.now() > deadline) break;
    try { await syncUser(r.id, { force: true }); done++; }
    catch (e) { failed++; console.error(`syncAll user ${r.id}:`, e); }
  }
  return { total: rows.length, done, failed };
  ```
- Effort: S

[H2-03] Each content deploy (git push) breaks in-flight forms in open tabs: old server-action IDs fail and there is no error boundary to recover
- Severity: Low
- Confidence: Medium
- Location: README.md:56; src/app/(app)/settings/handle-card.tsx:28-29,71; src/app/(app)/topics/[slug]/admin-problems.tsx:87,137; src/app/login/login-form.tsx:8; src/app (no `error.tsx`/`global-error.tsx`)
- Evidence:
  ```
  README.md:56  git add content && git commit -m "Yangi mavzu" && git push   # Vercel o'zi yangilaydi
  next docs 02-guides/server-actions.md:174  "New deployments typically generate new IDs ... a client still running
    the previous build may invoke an action ID that no longer exists ... 'Failed to find Server Action'."
  next/dist/client/.../server-action-reducer.js:103-105  throw new UnrecognizedActionError(...)
  $ find src -name error.tsx -o -name global-error.tsx   → (none)
  ```
- Impact: Theory text lives in git, so every content edit while the course runs is a production deploy. A student who opened /settings before the deploy and then clicks "Tekshirish" in the middle of the verification window (after submitting the CE on Codeforces), or an admin adding problems during a content push, triggers a stale action ID. The client throws `UnrecognizedActionError`. With no error boundary, the whole page becomes Next's default "Application error" screen and the form input is lost. A reload fixes it, but students will not know that. The same applies to `getTranslation`, which is caught and shows "Tarjimani yuklab bo'lmadi". This adds the deployment-model angle to V1C-01. It depends on Vercel Skew Protection being off and on action IDs actually changing between the two builds (Next rotates them "at most every 14 days"). Confirm by deploying twice and submitting a form from a tab opened before the second deploy.
- Fix: Turn on Vercel Skew Protection if the plan has it. In any case, add `src/app/global-error.tsx` and `src/app/(app)/error.tsx` (client components) that check `unstable_isUnrecognizedActionError(error)` (exported from `next/navigation` in 16.4.2) and call `window.location.reload()`, and otherwise show an Uzbek retry message. Batch content pushes outside lesson hours.
- Effort: S

[H2-04] Login drops the page the user asked for: deep links to a topic always land on /topics (or /admin)
- Severity: Low
- Confidence: High
- Location: src/lib/auth.ts:29-33; src/app/login/actions.ts:23-24; src/app/login/page.tsx:11
- Evidence:
  ```ts
  if (!user) redirect("/login");                                 // auth.ts:31 — original path not passed on
  redirect(user.role === "admin" ? "/admin" : "/topics");        // login/actions.ts:24
  if (user) redirect(user.role === "admin" ? "/admin" : "/topics"); // login/page.tsx:11
  ```
- Impact: The teacher will share links such as `/topics/prefix-sums?tab=masalalar` (the `?tab=masalalar` link format is built into the UI). A student whose 30-day session has expired, or who opens the link on a new phone, has to log in and then find the topic again. An admin following a `/admin/students/12` link lands on `/admin`. This is friction on the most common entry path, not a correctness bug.
- Fix: Pass the path into the redirect. In `requireUser`, take the current path from the caller or a header, for example `redirect(\`/login?next=${encodeURIComponent(path)}\`)`. Carry `next` in a hidden field of `LoginForm`, and in `login` redirect to it only if it starts with `/` and not with `//`. Fall back to the role default.
- Effort: S
