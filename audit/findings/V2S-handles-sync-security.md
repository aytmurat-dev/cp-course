# V2S — handles-sync — SECURITY lens

Auditor: V2S (opus). Date: 2026-12-08. Commit: b738280 (per MAP.md). Static review only; no app run, no requests to judges/Neon/Vercel.

## Scope
Read completely (17/17):
- src/app/(app)/settings/actions.ts, page.tsx, handle-card.tsx, password-form.tsx
- src/lib/judges/index.ts, types.ts, codeforces.ts, atcoder.ts, kep.ts, problem-info.ts
- src/lib/sync.ts, src/lib/handles.ts, src/lib/activity.ts, src/lib/progress.ts
- src/app/api/sync/route.ts, src/app/api/cron/sync/route.ts
- src/components/sync-status.tsx

Context only (not counted): src/lib/auth.ts, src/lib/session.ts, src/db/schema.ts, src/lib/problems.ts, src/app/(app)/admin/actions.ts:55-78, src/app/(app)/admin/page.tsx:1-30, src/app/(app)/admin/students/[id]/page.tsx:25-70, src/app/(app)/topics/[slug]/actions.ts:1-110, node_modules/next/dist/docs/01-app/02-guides/data-security.md, node_modules/drizzle-orm/errors.js, node_modules/bcryptjs/index.js.

## Unread files
None.

## Assumptions
- Threat model: students are semi-trusted (admin-created, known identities) but may want to inflate progress or claim a classmate's handle; admin is trusted. Deployment on Vercel (fra1), shared egress IPs.
- Judge behaviour taken from public API contracts, not tested: Codeforces `user.status` / `problemset.recentStatus` and Kep `api/attempts/` are publicly readable without auth (the code itself reads them unauthenticated); CF `user.status?handle=` returns only that handle's (and its teams') submissions; the CF API allows about 1 call per 2 s per client and answers "Call limit exceeded" above that.
- Kep `attempts` filter semantics (`username` exact vs partial) and the timezone format of `created` are unknown. V2S-02 is marked Low confidence for that reason.
- Out of lens, passed on to V2C (not a finding): `atcoder.ts:16` fetches the profile page without `?lang=en` or `Accept-Language`. If AtCoder serves Japanese by default, the label is "所属", the `Affiliation</th>` regex never matches, and AtCoder verification always fails. Low confidence.
- Coverage file lists only the 17 scope files.

## Checked — no issue found
- AuthZ, server actions: all 5 exported actions (`changePassword`, `startVerification`, `confirmVerification`, `cancelVerification`, `unlinkHandle`) call `requireUser()` before any side effect. `readPlatform` validates against `PLATFORMS`. Cancel and unlink delete only `(user.id, platform)` rows (actions.ts:132,139). The helpers `readPlatform` and `judgeError` are not exported, so they are not reachable as actions.
- `/api/sync`: returns 401 without a valid session (`getCurrentUser` also checks `sessionVersion`). `force` is honoured only when `user.role === "admin"` (route.ts:13).
- Cron auth: `if (!secret || header !== \`Bearer ${secret}\`)` (cron/sync/route.ts:9). An unset or empty `CRON_SECRET` gives 401, so there is no "Bearer undefined" bypass. The plain `!==` is not constant-time. Remote timing over serverless jitter is impractical and this is Vercel's documented pattern, so I accept it.
- CSRF/CORS: server actions get Next's Origin vs Host check (next docs data-security.md:550). `POST /api/sync` relies on `sameSite: "lax"` (session.ts:25, set explicitly), so cross-site POSTs carry no cookie, and the only side effect is syncing the caller's own data. No CORS headers are set.
- Handle URL building: CF uses regex `^[A-Za-z0-9_.-]{3,24}$` + `URLSearchParams`. AtCoder uses `^[A-Za-z0-9_]{3,16}$` + `encodeURIComponent`. Kep uses `^[\w.@+-]{1,150}$` + `encodeURIComponent`. The only odd Kep inputs, `.` and `..`, normalise to `https://kep.uz/api/users/` and `https://kep.uz/api/` (checked offline with node). Neither has `username`, so the result is `null`. Host and path prefix are fixed, so no `?`/`#`/path injection is possible.
- Case and homoglyphs: every handle regex is ASCII (JS `\w` without the `u` flag). The `taken` check uses `lower()`, matching the unique index `handles_platform_handle_uq (platform, lower(handle))`.
- Unique-index race between two users at confirm: the insert error is caught and reported as "boshqa o'quvchiga ulangan" (actions.ts:110-120).
- AtCoder token: 32-bit CSPRNG (`crypto.getRandomValues`, judges/index.ts:39-40). It is regenerated on every start and bound to the caller's `(user, platform)` verification row. The Affiliation cell is controlled only by the profile owner and HTML-escaped by AtCoder. The regex is anchored on the literal `Affiliation</th>`, so it cannot be spoofed by third parties and cannot ReDoS.
- Regexes on external HTML only run on responses from fixed judge hosts. Nothing has catastrophic backtracking on attacker-controlled input.
- Stored external values (canonical handle, AtCoder/Kep titles, problem keys) are rendered as React text or inside fixed-prefix `https://` hrefs (handle-card.tsx:21-25,44). Scope files have no `dangerouslySetInnerHTML`.
- changePassword: `requireUser`, current password checked with `bcrypt.compare`, minimum 6 characters (matches the client `minLength`), `sessionVersion + 1`, cookie re-issued. bcryptjs 3.0.3 silently truncates passwords longer than 72 bytes (index.js:317-325), which is negligible. Current-password guesses are not throttled, but exploiting that needs an already-stolen session. Login brute force belongs to V1S.
- PII to client: the settings page passes only the caller's own handles and challenge. `SyncStatus` receives booleans and strings. `judgeError` hides non-`JudgeError` messages.
- Secrets: none in scope files. The UA only contains the public repo URL.
- Response parsing: judge JSON is cast without schema validation, but malformed shapes throw TypeErrors that are caught (per-platform try in sync, `judgeError` in actions). Sizes are unbounded, but only from fixed trusted hosts. Pagination is capped (kenkoooo 10 pages, Kep 50 pages).
- handles.ts, progress.ts, activity.ts: parameterised drizzle queries scoped by `userId`. activity.ts is pure computation.

## Findings

[V2S-01] Codeforces/Kep ownership proof is not bound to the requesting user: a classmate's (or stranger's) fresh CE can be reused to claim their handle
- Severity: Medium
- Confidence: High
- Location: src/lib/judges/codeforces.ts:35-39, 47-58; src/lib/judges/kep.ts:37-41, 44-51; src/app/(app)/settings/actions.ts:65-75, 95
- Evidence:
  ```ts
  const VERIFY_PROBLEMS = ["4/A", "71/A", "158/A", "231/A", "282/A", "50/A", "263/A", "339/A"]; // codeforces.ts:35 (kep: 4 ids)
  const sinceSec = Math.floor(since.getTime() / 1000) - 60;                                       // codeforces.ts:51 (kep.ts:47 same)
  return subs.some((s) => s.verdict === "COMPILATION_ERROR" && String(s.problem.contestId) === contest &&
      s.problem.index === index && s.creationTimeSeconds >= sinceSec);                            // codeforces.ts:52-57
  .where(and(eq(handles.platform, platform), sql`lower(${handles.handle}) = lower(${handle})`, ne(handles.userId, user.id))); // actions.ts:68 — only *linked* handles checked
  const row = { userId: user.id, platform, handle, challenge: newChallenge(platform), createdAt: new Date() }; // actions.ts:71 — re-rolled on every start
  ```
- Impact: The proof only shows that someone controlling handle H got a CE on problem P at or after (start − 60 s). P comes from a public pool of 8 (CF) or 4 (Kep) problems, every `startVerification` re-rolls it for free, and pending verifications by other users are ignored. Scenario: student V starts linking `v_cf`, gets 4/A and submits the CE at 10:00:00. Student A polls V's public `user.status` and sees the CE. Within 60 s, A calls `startVerification(codeforces, v_cf)` until the challenge is 4/A (about 8 tries), then `confirmVerification`. The check accepts V's CE and A's account gets `v_cf`. V's own confirm then fails on the unique index ("Bu handle boshqa o'quvchiga ulangan"). Result: A impersonates V, imports V's solves as fake progress, and V stays locked out until the admin steps in (and V2S-04 means the imported solves survive the admin's unlink). Passive variant: any CF user's CE on these popular beginner problems in the last 60 s (visible in the public recent-status feed) lets A claim that stranger's handle. Kep is the same, with 4 problems and public attempts. Note: if Kep's `created` has no timezone offset, `new Date()` parses it as UTC and the window shifts by the UTC+5 offset. Unverified.
- Fix: (1) Remove the −60 s grace. At start, store a watermark on the `verifications` row (latest submission id of H: CF `user.status count=1`, Kep attempts page 1) and accept only CE submissions with `id > watermark`. (2) In `startVerification`, refuse when another user has a non-expired pending verification for the same `(platform, lower(handle))`. (3) Don't re-roll: if the caller already has a non-expired row for the same handle, keep its challenge and `createdAt`, and rate-limit restarts. (4) Optionally use a per-user secret like AtCoder does, e.g. ask for `cpkurs-xxxx` in the CF profile first/last name, which `user.info` returns.
- Effort: M

[V2S-02] Kep verification and sync trust the API's `username` filter and never check that an attempt belongs to the handle
- Severity: Medium
- Confidence: Low
- Location: src/lib/judges/kep.ts:6, 44-51, 62-79
- Evidence:
  ```ts
  type KepAttempt = { id: number; problemId: number; verdict: number; created: string };   // kep.ts:6 — no author field
  const qs = new URLSearchParams({ username: handle, problemId: challenge, pageSize: "20" });  // kep.ts:45
  const res = await fetchJson<KepPage<KepAttempt>>(`${API}/attempts/?${qs}`);
  return res.data.some((a) => COMPILATION_ERRORS.has(a.verdict) && String(a.problemId) === challenge && ...); // kep.ts:48-50
  if (a.verdict === ACCEPTED) solved.push({ key: `kep:${a.problemId}`, at });                   // kep.ts:78 — verdict re-checked, author not
  ```
- Impact: `problemId` and `verdict` are re-checked locally, but the attempt's author is not. If Kep's `username` filter is a partial/`icontains` match (a common django-filter setup), or is renamed later and silently ignored (django-filter drops unknown params), other users' attempts pass. An attacker can register Kep user `zz<victim>`, submit a CE on the challenge problem, and claim `<victim>`. `fetchSolved` would also import other users' ACs. To confirm, the owner (not the audit) can check whether `kep.uz/api/attempts/?username=<prefix of an existing user>` returns other users' attempts, or read the Kep backend filterset.
- Fix: Add the author field the API returns (e.g. `username`/`user.username`) to `KepAttempt` and require `a.username.toLowerCase() === handle.toLowerCase()` in both `checkVerification` and `fetchSolved`.
- Effort: S

[V2S-03] Outbound judge traffic is unthrottled: the 60 s sync lock disappears after any failure, and the verification actions have no rate limit
- Severity: Medium
- Confidence: High (code); Medium (judge-side reaction)
- Location: src/lib/sync.ts:10-12, 46-56, 78-83; src/app/(app)/settings/actions.ts:51-62, 80-98, 124; src/app/api/sync/route.ts:8-14
- Evidence:
  ```ts
  const MIN_INTERVAL_MS = 60 * 1000;                                  // sync.ts:10
  : and(eq(users.id, userId), or(isNull(users.lastSyncedAt), lt(users.lastSyncedAt, threshold))), // sync.ts:53, threshold = now−60 s
  if (results.some((r) => !r.ok)) {                                   // sync.ts:78-82
    await db.update(users)
      .set({ lastSyncedAt: new Date(Date.now() - STALE_AFTER_MS + RETRY_AFTER_MS) }) // = now − 8 min  <  now − 60 s
  handle = await lookupHandle(platform, input);                       // actions.ts:59 — 1 judge request per call, no limit
  ok = await checkVerification(platform, v.handle, v.challenge, v.createdAt); // actions.ts:95 — 1 request per call (full atcoder.jp profile HTML)
  ```
- Impact: After any platform error, `lastSyncedAt` is set to now − 8 min, which already passes the 60 s claim, so every further `POST /api/sync` (the "Yangilash" button or a script loop) runs a full sync against all linked judges again. `startVerification` and `confirmVerification` can be called without limit, each making one request to codeforces.com, atcoder.jp or kep.uz. Every request comes from the Vercel deployment with the distinctive UA `cp-course-sync/1.0 (+https://github.com/<owner>/cp-course)`. Over CF's ~1 call per 2 s the API answers "Call limit exceeded", which marks syncs as failed, which in turn removes the throttle for everyone: a feedback loop. The same happens without malice when a class opens the site together. Likely outcome: the UA/IP gets temporarily blocked by CF/AtCoder (sync broken for the whole course) plus wasted serverless time. Each successful confirm also triggers a forced sync (actions.ts:124).
- Fix: (1) Separate the lock from the retry hint. Add e.g. `users.sync_claimed_at`, claim with `sync_claimed_at < now − 60 s` in all cases, and keep `lastSyncedAt` only for staleness and the 2-min retry. (2) Rate-limit the verification actions: store `last_check_at` on the `verifications` row and reject confirm calls within 10 s, and cap starts per user per hour. (3) Add a small global per-judge limiter (DB-backed token bucket), or serialise student-triggered syncs via the cron.
- Effort: M

[V2S-04] Imported solves survive unlink/relink: fake progress persists, and one verified handle can be "lent" to many accounts in turn
- Severity: Low
- Confidence: High
- Location: src/app/(app)/settings/actions.ts:110-117, 136-141; src/lib/sync.ts:18-36; (context) src/app/(app)/admin/actions.ts:63-70, src/db/schema.ts:65-75
- Evidence:
  ```ts
  await db.delete(handles).where(and(eq(handles.userId, user.id), eq(handles.platform, platform))); // actions.ts:139 — solves untouched
  .onConflictDoUpdate({ target: [handles.userId, handles.platform],
    set: { handle: v.handle, cursor: null, verifiedAt: new Date() } });                            // actions.ts:114-116 — handle replaced in place
  await db.delete(handles).where(and(eq(handles.userId, id), eq(handles.platform, platform)));     // admin/actions.ts:68 — same
  // solves(user_id, problem_key, solved_at) — no record of which handle produced a row (schema.ts:65-75)
  ```
- Impact: When the admin removes a fraudulently claimed handle (V2S-01) with "unlink", every solve imported from it stays in the student's progress, and no UI can purge it. A handle owner can verify in account X, sync, unlink, then verify in account Y, and each account keeps the full progress. That defeats the one-handle-one-student invariant the unique index is meant to enforce.
- Fix: On user unlink, admin unlink, and when confirm replaces a different handle, delete that platform's solves, e.g. `db.delete(solves).where(and(eq(solves.userId, uid), like(solves.problemKey, \`${PLATFORM_PREFIX[platform]}:%\`)))`. Prefixes `cf:`/`ac:`/`kep:` are disjoint.
- Effort: S

[V2S-05] `force: true` bypasses the per-user claim, so overlapping `syncAll` runs (every admin page view, cron, confirm) re-fetch the same users in parallel
- Severity: Low
- Confidence: High
- Location: src/lib/sync.ts:47-56, 91-104; (context) src/app/(app)/admin/page.tsx:17,21; src/app/(app)/settings/actions.ts:124
- Evidence:
  ```ts
  force
    ? eq(users.id, userId)                                   // sync.ts:51-52 — no lock when forced
    : and(eq(users.id, userId), or(isNull(users.lastSyncedAt), lt(users.lastSyncedAt, threshold))),
  await syncUser(r.id, { force: true });                     // sync.ts:102 — syncAll always forces
  const syncStaleStudents = () => syncAll(Date.now() + 50_000, { staleOnly: true }); // admin/page.tsx:17
  after(syncStaleStudents);                                  // admin/page.tsx:21 — on every admin render
  ```
- Impact: Each admin page load or refresh starts another background `syncAll`. Runs started close together select the same stale set and force-sync each user concurrently, as does cron overlapping either. This adds duplicate judge traffic (feeding V2S-03) and function time. The trigger is admin-only, hence Low.
- Fix: Let `force` skip only the 60 s interval and still claim atomically against the run start (`where id = ? and (last_synced_at is null or last_synced_at < runStartedAt)`), skipping users already claimed by another run. Debounce the admin-page `after()` (e.g. skip if any user was claimed in the last few minutes).
- Effort: S

[V2S-06] `/api/sync` returns raw internal error messages, including drizzle SQL text and params, to the browser
- Severity: Low
- Confidence: High
- Location: src/lib/sync.ts:61-74; src/app/api/sync/route.ts:13-14
- Evidence:
  ```ts
  const count = await saveSolves(userId, solved);           // sync.ts:63 — DB write inside the per-platform try
  } catch (e) {
    return { platform: h.platform, ok: false, error: e instanceof Error ? e.message : String(e) }; // sync.ts:71-73
  return NextResponse.json(report);                         // route.ts:14
  // node_modules/drizzle-orm/errors.js:12-13 (neon-http wraps all query errors):
  super(`Failed query: ${query}\nparams: ${params}`);
  ```
- Impact: On a Neon error (timeout, constraint) or an undici/network error, the student's JSON response contains the full SQL statement and bound parameters or transport internals. The data is the caller's own and the schema is in a public repo, so this is mostly hygiene. `settings/actions.ts` `judgeError` already does this correctly.
- Fix: `error: e instanceof JudgeError ? e.message : "internal error"`, keeping the full error in `console.error`.
- Effort: S

[V2S-07] AtCoder problem lookup fetches the admin-supplied URL verbatim (scheme, port, subdomain and redirects not pinned)
- Severity: Low
- Confidence: High
- Location: src/lib/judges/problem-info.ts:51-53; (context) src/lib/problems.ts:32-43
- Evidence:
  ```ts
  const page = new URL(url);          // problem-info.ts:51 — url = raw admin input
  page.search = "lang=en";
  const { status, text } = await fetchText(page.toString());   // default redirect: "follow"
  $ node (parseProblemUrl host logic + the same 2 steps, offline)
  {"host":"atcoder.jp","port":"8443","proto":"http:","fetched":"http://atcoder.jp:8443/contests/x/tasks/y?lang=en"}
  {"host":"atcoder.jp","port":"","proto":"javascript:","fetched":"javascript://atcoder.jp/contests/x/tasks/y?lang=en"}
  ```
- Impact: Admin-only input, and the host is pinned to atcoder.jp (plus `www.`/`m\d.`), so no internal SSRF. However, plain `http:` (MITM-able title), arbitrary ports (20 s hang) and `m\d.` subdomains are fetched as given. For non-http schemes such as `javascript://atcoder.jp/...`, this fetch failing is the only thing that stops the URL from being stored, because `canonicalProblemUrl` keeps AtCoder URLs unchanged. Passed to V3S as defence-in-depth.
- Fix: Build the fetch URL from parsed parts, `https://atcoder.jp/contests/${encodeURIComponent(c)}/tasks/${encodeURIComponent(t)}?lang=en`, and pass `redirect: "error"` (or check `new URL(res.url).hostname`). In `parseProblemUrl`, require `protocol === "https:" && port === ""`.
- Effort: S
