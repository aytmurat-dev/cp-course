# SUM-A — Domain summary: security & auth

- Batch: SUM-A "security-auth" (synthesis stage 1 of 2). Commit audited: b738280. Static review only: no app run against prod, no DB, no network.
- Inputs: `audit/findings/V1S-auth-admin-security.md`, `V2S-handles-sync-security.md`, `V3S-topics-content-security.md`, `H1-auth-model.md`, `H3-secrets-config.md`; verdicts from `audit/verification/01.md` (VER-01: none of its 9 items are in this batch; used only for cross-references) and `audit/verification/02.md` (VER-02: V1S-01, V2S-01, V2S-02, V2S-03, V3S-01, H3-01, plus V1C-03 as a duplicate of V1S-04).
- Threat model shared by all five auditors: internet attackers plus enrolled students (authenticated, semi-trusted, may cheat on progress). Admin and CLI operator are trusted. Vercel over HTTPS with `NODE_ENV=production`. The GitHub repo is public.
- Findings in: 27 (V1S 7, V2S 7, V3S 4, H1 2, H3 7). Original severities: C0 / H0 / M7 / L20.
- After in-batch dedup: 25 (V2S-07 merged into V3S-03; H1-01 merged into V1S-02).
- **Final severities: Critical 0 · High 0 · Medium 6 · Low 19.**
- Verification applied: CONFIRMED 4 (V1S-01, V2S-01, V2S-03, H3-01) · DOWNGRADE 1 (V3S-01 M→L) · NEEDS-RUNTIME 1 (V2S-02, Medium provisional) · REFUTED 0 · V1S-04 confirmed at Low through its duplicate V1C-03 · not verified 18.
- Bottom line: no Critical or High. Authorization is complete and consistently applied (every action, handler and page has its own guard). The Medium items are abuse and robustness gaps: unthrottled login, a weak handle-ownership proof, unthrottled judge traffic, a possible Kep filter flaw, local tooling that points at the prod DB, and no CSP.

## 1. Checked — no issue (supports the verdict)
- AuthZ is complete. All 16 exported server actions (5 `'use server'` files), both route handlers and every page call their own `requireUser()`/`requireAdmin()` first, before FormData, DB or outbound fetch. `redirect()` is never swallowed by try/catch. The `(app)` layout guard is only defence-in-depth (H1 inventory; V1S, V2S, V3S).
- `role` is re-read from the DB on every request (the JWT carries only `{uid, v}`). The only writers of `role` are `createStudent` (hard-coded `"student"`) and the CLI. `requireAdmin` fails closed. App code has no student→admin path except the HTML chain in V3S-01.
- No IDOR. Every student-reachable read/write is keyed on the session `user.id`. A user id from the request is accepted only on admin paths. `resetPassword`/`deleteStudent` are limited to `role='student'`.
- JWT/session: HS256 is pinned and the 30-day `exp` is enforced. A secret under 32 chars throws, and a missing secret fails closed. `sessionVersion` is compared strictly and bumped by reset, `changePassword` and the CLI. The cookie is httpOnly, Secure in production and SameSite=Lax, and a fresh token is issued at login, so there is no session fixation.
- Login gives the same error for an unknown user and a wrong password, with an equal-cost dummy bcrypt, so there is no enumeration. Redirect targets are fixed, so there is no open redirect.
- CSRF: Next 16 checks Origin against Host on server actions, and `allowedOrigins` is not widened. `POST /api/sync` relies on the explicit SameSite=Lax and only syncs the caller's own data. Cron returns 401 when `CRON_SECRET` is unset or empty, and auto-HEAD/OPTIONS do not bypass that. The non-constant-time compare was accepted.
- Injection/XSS in app code: only the drizzle builder is used (`sql` templates interpolate columns only). There is no `dangerouslySetInnerHTML` in `src/`. React 19 drops `on*` props and `javascript:` URLs, react-markdown's urlTransform runs after the rehype plugins, and KaTeX `trust` is off. Student-controlled values render as text or inside fixed-prefix `https://` hrefs.
- Judge URLs are built with strict ASCII handle regexes plus URL encoding against fixed hosts, so nothing can be injected. The unique index on `lower(handle)` matches the check. The AtCoder token is a 32-bit CSPRNG value bound to the user's row. No regex can ReDoS.
- Secrets: no secret in the working tree or in the full local git history (38 commits, unreachable objects checked). `.env*` is gitignored and `.env.example` has empty secrets. There are no `NEXT_PUBLIC_*` vars. `.next/static` contains no env names, no server libraries and no source maps.
- React `cache()` is per-request, and there is no `"use cache"`/`unstable_cache`, so no per-user data is cached across users. There is no middleware/proxy, so the middleware-bypass class does not apply. Slugs never become fs paths, so there is no path traversal.
- Generated passwords use a CSPRNG and carry about 49.5 bits (the modulo bias is negligible). The plaintext password shown once to the admin is by design. Production errors are redacted by Next (digest only), except for the path in V2S-06.
- Optional hardening that was noted but not graded: a `__Host-` cookie prefix, and limiting `getTranslation` to keys present in `topic_problems`.

## 2. Findings (deduplicated, by final severity)

### V1S-01 — No rate limiting or lockout on login (online guessing, bcrypt CPU drain)
- Final severity: Medium (original: Medium; verification: CONFIRMED, VER-02)
- Confidence: High (code). Medium on whether a Vercel WAF rule exists.
- Location: src/app/login/actions.ts:9-25 (select :18, compare :20, error :21); vercel.json:1-5 (only regions/crons); no middleware/proxy
- Problem/impact: The public `login` action can be scripted without limit (its action ID is in the public `/login` bundle), and each try costs about 100 ms of bcrypt-10 on a function. Default generated passwords resist guessing. The real exposure is manual 6-char student passwords and the admin account, and an admin takeover gives full control. A flood also burns CPU and quota.
- Fix: Add a Vercel Firewall rate-limit rule on POST `/login` (e.g. 10/min/IP) if the plan allows. Also add app-side throttling keyed by username and IP (a `login_attempts` table in Neon, or Upstash/Vercel KV), with a generic error after N failures plus backoff. Optionally lock admin logins and log failed attempts (see H1-02).
- Effort: M
- Note (VER-02): if a Firewall rate-limit rule on `/login` already exists, severity drops to Low.

### V2S-01 — Codeforces/Kep handle-ownership proof is not bound to the requesting user (handle hijack)
- Final severity: Medium (original: Medium; verification: CONFIRMED, VER-02)
- Confidence: High
- Location: src/lib/judges/codeforces.ts:35-39,47-58 (pool of 8 problems; `sinceSec = start − 60 s` at :51); src/lib/judges/kep.ts:37-41,44-51 (pool of 4); src/app/(app)/settings/actions.ts:65-75 (only *linked* handles block a start; challenge re-rolled at :71), :95; src/lib/judges/index.ts:36-41
- Problem/impact: The proof only shows that someone controlling handle H got a Compilation Error on a public pool problem after (start − 60 s). Other users' pending verifications are ignored, and the challenge re-rolls for free on every start. So student A can re-roll until A's challenge matches victim V's problem (about 66 % chance in 8 rolls, 98 % in 30; or by watching V's screen in class) and confirm before V does. A then holds V's handle and imports V's solves, and V's own confirm fails on the unique index. A passive variant uses strangers' CEs from the public recent-status feed. It stays at Medium because it is noisy, attributable and a race. V2S-04 amplifies it (claim, sync, unlink, repeat). Unverified: if Kep's `created` field has no timezone, the time window shifts by UTC+5.
- Fix: (1) Remove the −60 s grace. Store a watermark (H's latest submission id) at start and accept only CEs with `id > watermark`. (2) Refuse a start while another user has a non-expired pending verification for the same `(platform, lower(handle))`. (3) Do not re-roll an existing non-expired challenge, and rate-limit restarts. (4) Optionally use a per-user secret instead, as AtCoder does (e.g. a token in the CF profile name, read via `user.info`).
- Effort: M

### V2S-03 — Outbound judge traffic is unthrottled; the 60 s sync lock disappears after any failure; verification actions are unlimited
- Final severity: Medium (original: Medium; verification: CONFIRMED, VER-02; canonical over V2C-02)
- Confidence: High (code). Medium on how the judges react.
- Location: src/lib/sync.ts:10-12,46-56 (claim `lastSyncedAt < now−60 s` at :53), :78-83 (on failure sets `now − 10 min + 2 min = now − 8 min`); src/app/(app)/settings/actions.ts:51-62,80-98,124; src/app/api/sync/route.ts:8-14; src/lib/judges/types.ts:9-17 (no retry/backoff)
- Problem/impact: After any platform error the fake `lastSyncedAt` already passes the claim, so every `POST /api/sync` (button or script loop) re-runs a full multi-judge sync. Each `startVerification`/`confirmVerification` makes one judge request with no limit. All of this traffic leaves Vercel with a distinctive UA. Going over CF's ~1 call/2 s returns "Call limit exceeded", which counts as a failure and removes the lock again (a feedback loop). Honest class-wide bursts can trigger it too. Likely outcome: a temporary CF/AtCoder block that breaks sync for the whole course. V2C-02's batch-loop pacing evidence folds in here.
- Fix: (1) Split the lock from the retry hint (e.g. `users.sync_claimed_at`, always claimed against now − 60 s). This is the same change as V2C-05's state-model fix. (2) Rate-limit the verification actions (`last_check_at` on `verifications`, reject a confirm within 10 s, cap starts per user per hour). (3) Add a global per-judge limiter (DB token bucket) with backoff, or serialise student-triggered syncs through the cron.
- Effort: M

### V2S-02 — Kep verification and sync trust the API's `username` filter; the attempt author is never checked
- Final severity: Medium, provisional (original: Medium; verification: NEEDS-RUNTIME, VER-02). Low if the filter is an exact match; High if it is a partial match or the parameter is ignored.
- Confidence: Low (depends on Kep API semantics)
- Location: src/lib/judges/kep.ts:6 (`KepAttempt` has no author field), :44-51 (verification), :62-79 (sync re-checks only `verdict`/`problemId`)
- Problem/impact: Correctness depends entirely on Kep's server-side `username` filter. If the filter is `icontains` or is silently dropped (django-filter ignores unknown params), a student can register Kep user `zz<victim>`, submit a CE and claim `<victim>`. Every honest student's sync would also import other users' ACCEPTED attempts, corrupting progress course-wide.
- Fix: Add the author field the API returns to `KepAttempt`, and require `author.toLowerCase() === handle.toLowerCase()` in both `checkVerification` and `fetchSolved`.
- Effort: S
- Runtime check: see section 5.

### H3-01 — The documented workflow points local dev, `db:push`, `db:studio` and `create-admin` at the production Neon DB; drizzle and Next read `DATABASE_URL` from different files
- Final severity: Medium (original: Medium; verification: CONFIRMED, VER-02, as a duplicate of H4-02, which is canonical. The push-semantics part duplicates H4-01.)
- Confidence: High for what the docs/config do. Medium for actual practice.
- Location: README.md:20-28,37-42 (step 4 puts the prod URL in `.env.local`); drizzle.config.ts:4-5 (`config({path:".env.local"}); config();`), :9-11 (no `strict`/`verbose`); package.json:11-13; scripts/create-admin.ts:5-7
- Problem/impact: After the README deploy steps, `npm run dev`, test data, Studio and `db:push` all hit production. Push applies non-destructive DDL from the local `schema.ts` without showing it. Destructive changes are one y/N prompt away, with no migration history. **Unique details to fold into H4-02:** (a) `next dev` reads `.env.development.local` before `.env.local`, but drizzle-kit and `create-admin` read only `.env.local`/`.env`, so a dev URL there tests against dev but pushes to prod. VER-02 calls this a footgun, not the expected state. (b) A `DATABASE_URL` exported in the shell silently overrides both files (dotenv does not override).
- Fix: Use a Neon dev branch in `.env.local` and keep the prod URL only in Vercel. For prod, use `drizzle-kit generate` (commit `drizzle/`) plus `drizzle-kit migrate` with an explicitly named prod env file. In `drizzle.config.ts`, print the target host and set `strict: true, verbose: true`. Update the README. Optionally give the runtime a DML-only Neon role.
- Effort: M

### H3-02 — No Content-Security-Policy anywhere, while unsanitised HTML is rendered
- Final severity: Medium (original: Medium; not verified)
- Confidence: High (absence verified in config, build output and smoke-response headers)
- Location: next.config.ts:3-19 (no `headers()`); vercel.json:1-5; no `src/proxy.ts`/`middleware.ts` (`.next/routes-manifest.json` → `"headers": []`); sink src/components/markdown.tsx:15-16
- Problem/impact: Any HTML that reaches `<Markdown>` (DB translations V3S-01, topic files V3S-02) runs with full page privileges for students and the admin. Injected script in the admin's session can call admin actions (e.g. `resetPassword` returns a fresh plaintext password) or load external scripts. Nothing limits script sources, `<iframe srcdoc>`, `<form action>` or `<base href>`.
- Fix: Add a nonce CSP in `src/proxy.ts` per `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md` (all pages are already dynamic). Policy: `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'unsafe-inline'` (KaTeX uses inline styles)`; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; frame-src 'none'; upgrade-insecure-requests`. Ship it as Report-Only first. Sanitising (V3S-01/02) remains the primary fix.
- Effort: M
- Note: H3-02 says it "drops to Low once V3S-01/V3S-02 sanitisation is in place". Its main justification, V3S-01, was downgraded to Low by VER-02. H3-02 itself was not re-verified, so it stays Medium here.

### V3S-01 — DB problem translations rendered as raw, unsanitised HTML for all users, including the admin
- Final severity: Low (original: Medium; verification: DOWNGRADE, VER-02)
- Confidence: Medium (raw rendering confirmed from code; the out-of-repo translation pipeline is unknown)
- Location: src/components/markdown.tsx:13-16 (`rehypeRaw`, no `rehype-sanitize`); src/components/translate-button.tsx:8,22-23,64; src/components/translation-action.ts:8-12; src/app/(app)/topics/[slug]/admin-problems.tsx:45 (admin sees the same modal); src/db/schema.ts:102-106
- Problem/impact: `<iframe srcdoc>` (same-origin script, which could call admin actions in the admin's browser), `<meta http-equiv=refresh>`, `<form action=https://…>`, `<style>`, `<base href>` and external `<img>` all pass through, and there is no CSP (H3-02). H1 calls this the only plausible student/outsider→admin chain in the app. VER-02 downgraded it because no code in the app writes `problem_translations`. Rows are inserted out-of-band by the trusted operator, so exploiting it needs DB write access or a malicious upstream statement that survives translation. It is defence-in-depth, like V3S-02. **Raise back to Medium** if the owner confirms translations are generated automatically from raw third-party statement HTML without review, or that anyone but the admin can write the table.
- Fix: Render translations without rehype-raw. For example, add a prop to `Markdown` (`allowHtml = false` by default); react-markdown then turns raw HTML into escaped text. Use `allowHtml` plus `rehype-sanitize` only for topic content (V3S-02). Add a CSP (H3-02).
- Effort: S

### V1S-02 — Weak password minimums and no shared, role-aware password policy (the admin can lower their own password to 6 chars)  [merged: H1-01]
- Final severity: Low (original: Low / H1-01 Low; not verified)
- Confidence: High
- Location: src/app/(app)/admin/actions.ts:25,31 (manual student password ≥ 6); src/app/(app)/settings/actions.ts:31-36 (`changePassword` ≥ 6 for any role); scripts/create-admin.ts:18-21 (admin ≥ 8, CLI only); src/components/header.tsx:17-18 (the admin also sees `/settings`)
- Problem/impact: The admin can hand out passwords like `123456`. The admin account needs only 8 chars in the CLI, and the admin can then set 6 chars at `/settings` (H1-01: a gap between two modules). There is no common-password check. Together with V1S-01 (no throttling) and H1-02 (no logging), a short admin password is the cheapest route to full control. The auto-generated passwords (~49.5 bits) are fine.
- Fix: Add one helper (e.g. `src/lib/password-policy.ts` with `minPasswordLength(role)`: admin ≥ 12, student ≥ 8–10) and use it in `createStudent`/`resetPassword`, `changePassword` and `create-admin.ts`. Reject a short common-password list and inputs over 72 bytes (bcrypt truncation). Consider dropping the manual-password field and always using `generatePassword()`.
- Effort: S

### V1S-03 — Logout does not revoke the token; fixed 30-day persistent session with no "sign out everywhere"
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/lib/session.ts:6,20,27,42-44; src/app/login/actions.ts:27-30
- Problem/impact: Logout only clears the cookie in that browser, and a copied token stays valid for up to 30 days. No user can kill their other sessions without a password reset or the CLI. H1 adds: the cookie is persistent (`maxAge`), so a forgotten logout on a shared classroom/lab PC gives the next person the account for up to 30 days, including the admin's if the panel was opened there.
- Fix: In `logout`, bump `session_version` for the current uid before deleting the cookie (this logs out all devices, which is acceptable here), or add a "sign out everywhere" button. Shorten the admin lifetime (e.g. 7 d), use sliding renewal, or for admins drop `maxAge` (session cookie) or add a short idle timeout.
- Effort: S

### V1S-04 — Token binds only `(uid, v)` with `v` starting at 0, so it survives DB re-create/restore and works across environments  [cross-batch: V1C-03]
- Final severity: Low (original: Low; verification: duplicate V1C-03 CONFIRMED-DOWNGRADE M→L by VER-02, with V1S-04 named canonical)
- Confidence: Medium (depends on deployment practice)
- Location: src/lib/session.ts:8,16-21,35-36; src/lib/auth.ts:24-25; src/db/schema.ts:18 (`serial`), :24 (`session_version default 0`)
- Problem/impact: A still-valid token (≤ 30 d) authenticates as whoever now has the same `(id, session_version)`. This happens if the users table is re-created with sequences restarted (drop and re-push, a new Neon DB, or a PITR restore) while `SESSION_SECRET` is kept, or if a Preview/Neon branch shares the secret (H3-07; per H1, a token revoked in prod still works on a branch copy of prod users). A backup restore reverts `session_version`, which re-validates revoked tokens (related to H4-03). VER-02 correction: drizzle-kit push's TRUNCATE path (`truncate table … cascade`) does **not** restart identity, so it does not cause id reuse. The issue needs four things at once (re-create with sequence restart, secret kept, a cookie under 30 days held by someone other than the operator, and the uid now belonging to another person). No student can trigger it.
- Fix: (1) Use a different `SESSION_SECRET` per environment. Rotate it on any re-create or restore, and document this in the README/runbook. (2) In code, bind the token to a random per-user `session_key` (`gen_random_uuid()`) placed in the JWT and checked in `getCurrentUser`, and regenerate it on reset/logout. A cheaper alternative is to include `username` in the payload and compare it.
- Effort: S

### V1S-05 — Admin pages load full user rows, including `password_hash` (no leak today; defence-in-depth)
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/app/(app)/admin/page.tsx:23; src/app/(app)/admin/students/[id]/page.tsx:49
- Problem/impact: Every student's bcrypt hash and `sessionVersion` are in server-component scope on each admin view. Nothing reaches a client component today, but a refactor that passes `student` as a prop would serialise the hashes into the RSC payload/HTML. With 6-char passwords (V1S-02), offline cracking would then be trivial.
- Fix: Select explicit columns (`id, name, username, lastSyncedAt, createdAt`). Optionally add a `server-only` DAL helper that returns `passwordHash` only to `login`.
- Effort: S

### V1S-06 — Admin password passed on the command line is echoed by npm and kept in shell history
- Final severity: Low (original: Low; not verified)
- Confidence: High (npm 10.9.9 echo reproduced with a dummy package in the scratchpad)
- Location: scripts/create-admin.ts:3,13 (`process.argv.slice(2)`); package.json `"admin"` script; README.md:26,41
- Problem/impact: The documented `npm run admin -- <login> <parol>` prints the production admin password to the terminal (scrollback, screen-shares, CI logs). It also stores the password in `~/.bash_history`/`~/.zsh_history` and exposes it in the process list.
- Fix: Do not accept the password in argv. Prompt with echo disabled (entered twice), or read it from stdin or `ADMIN_PASSWORD`. Alternatively, generate a strong password and print it once.
- Effort: S

### V1S-07 — `create-admin` upsert silently turns any existing account with that username (e.g. a student) into an admin
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: scripts/create-admin.ts:24-30 (`onConflictDoUpdate` sets `role: "admin"`, new hash and name); :26 (no trim/regex)
- Problem/impact: A typo or a name clash promotes a student to admin and overwrites their name and password, and the output says "Admin tayyor" either way. The extra admin stays invisible in the UI (H1-02). Students cannot exploit this; it is an integrity gap in the only admin-provisioning path. The CLI also skips the `trim()`/`USERNAME_RE` check that `createStudent` applies.
- Fix: Select the row first. If it exists with `role='student'`, abort unless `--promote` is given. Print "created" or "updated". Validate the username with `.trim()` and `USERNAME_RE`.
- Effort: S

### H1-02 — Authentication and privilege events are invisible: nothing is logged, all action outcomes are HTTP 200, admins are never listed
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/app/login/actions.ts:13-25; src/app/(app)/admin/actions.ts:21-78; src/lib/auth.ts:35-38; src/app/(app)/admin/page.tsx:23 (lists only `role='student'`); node_modules/next/dist/server/app-render/action-handler.js:860-865 (redirecting actions answer 200)
- Problem/impact: Logins (failed or successful), admin logins, resets, deletions and bounced admin-action calls produce no app log line, and in the Vercel request log they all look like `POST <page> 200`. Password guessing (V1S-01) or misuse of a stolen admin session would go unnoticed, and nobody can reconstruct who reset or deleted what. No UI lists admins or can demote/delete them, so an unintended admin (V1S-07, V1S-04) stays hidden.
- Fix: Emit one structured JSON line per security event (`login_ok`/`login_fail` with username, role and IP; admin actions with `actor`/`target`; `requireAdmin` rejections). Never log passwords, hashes or raw DB errors (see H3-04). Add a read-only "Administratorlar" list on `/admin`. Optionally add `last_login_at`.
- Effort: S

### V2S-04 — Imported solves survive unlink/relink: fake progress persists, and one verified handle can be "lent" to many accounts in turn  [cross-batch: V2C-04]
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/app/(app)/settings/actions.ts:110-117 (confirm replaces the handle in place), :136-141 (unlink); src/lib/sync.ts:18-36; src/app/(app)/admin/actions.ts:63-70; src/db/schema.ts:65-75 (`solves` does not record its source handle)
- Problem/impact: When the admin unlinks a hijacked handle (V2S-01), every solve imported from it stays, and no UI can purge them. An owner can verify in account X, sync, unlink, then verify in account Y, and both keep the progress. This defeats the one-handle-one-student invariant. VER-02 notes it amplifies V2S-01.
- Fix: On user unlink, on admin unlink, and when confirm replaces a different handle, delete that platform's solves by prefix (`cf:`/`ac:`/`kep:` are disjoint), e.g. `like(solves.problemKey, \`${prefix}:%\`)`.
- Effort: S

### V2S-05 — `force: true` bypasses the per-user claim, so overlapping `syncAll` runs re-fetch the same users in parallel  [cross-batch: V2C-01 / V1C-02]
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/lib/sync.ts:47-56 (`force ? eq(users.id, userId)`), :91-104 (`syncAll` always forces, :102); src/app/(app)/admin/page.tsx:17,21 (`after(syncStaleStudents)` on every render); src/app/(app)/settings/actions.ts:124
- Problem/impact: Each admin page load starts another background `syncAll`. Runs close together, and cron overlap, force-sync the same stale users concurrently, which adds judge traffic (feeding V2S-03) and function time. H1 adds that these GET side effects (`/admin`, and the inline `syncUser` on `/admin/students/[id]`) can be triggered by a cross-site top-level navigation of the admin's browser. The impact is only extra syncs. The trigger is admin-only, hence Low.
- Fix: Make `force` skip only the 60 s interval while still claiming atomically against the run start (`last_synced_at is null or < runStartedAt`), skipping users already claimed by another run. Debounce the admin-page `after()`.
- Effort: S

### V2S-06 — `/api/sync` returns raw internal error messages, including drizzle SQL text and params, to the browser
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/lib/sync.ts:61-74 (DB write inside the per-platform try; `error: e.message` at :71-73); src/app/api/sync/route.ts:13-14; node_modules/drizzle-orm/errors.js:12-13 (`Failed query: ${query}\nparams: ${params}`)
- Problem/impact: On a Neon or network error, the student's JSON contains the full SQL statement and bound params, or transport internals. The data is the caller's own and the schema is public, so this is hygiene. `judgeError` in `settings/actions.ts` already handles this correctly. Related to H3-04 (the same drizzle message ends up in logs).
- Fix: `error: e instanceof JudgeError ? e.message : "internal error"`, keeping the full error in `console.error`.
- Effort: S

### V3S-02 — Topic Markdown (git) allows arbitrary HTML/script, server-rendered without a sanitiser
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/components/markdown.tsx:15-16; src/app/(app)/topics/[slug]/page.tsx:88
- Problem/impact: During SSR, React writes an inline `<script>` from a topic file into the HTML, and it runs on load. `<iframe srcdoc>`, `<meta refresh>`, `<style>` and external `<img>`/`<form>` also pass. Writing topics needs git push access, which already means code execution, so this is defence-in-depth. The realistic risk is AI-generated content (`docs/CONTENT_GUIDE.md` prompt) or pasted text merged without HTML review. Existing content needs only `<details>` (12), `<summary>` (12) and `<br>` (1).
- Fix: Add `rehype-sanitize` after `rehypeRaw` and before KaTeX/highlight. Extend `defaultSchema` with `code` className `language-*`/`math-inline`/`math-display`, `blockquote` `callout`/`callout-*`, and `p` `callout-title`. Optionally make `scripts/check-content.ts` fail on any tag outside {details, summary, br}. Combine this with the V3S-01 `allowHtml` split.
- Effort: M

### V3S-03 — Problem URL check does not enforce scheme/port; the raw admin URL is stored as a link and the AtCoder URL is fetched verbatim with redirects followed  [merged: V2S-07]
- Final severity: Low (original: Low / V2S-07 Low; not verified)
- Confidence: High (offline `new URL` checks by both auditors)
- Location: src/lib/problems.ts:25-35 (host check only, :32), :41-44 (task-id regex accepts any chars), :53-60 (raw URL returned at :59); src/app/(app)/topics/[slug]/actions.ts:59,77; src/lib/judges/problem-info.ts:44 (gym: no fetch), :51-53 (AtCoder: `new URL(url)` → `?lang=en` → fetch); src/lib/judges/types.ts:20-25 (fetch with default `redirect: "follow"`)
- Problem/impact: (a) Any scheme that parses with the right host passes, e.g. `customapp://codeforces.com/gym/…`. Gym URLs are never fetched, so the raw string is stored and rendered as the "↗" link for every student (problem-table.tsx:46, translate-button.tsx:52, admin-problems.tsx:35). It can launch OS app-protocol handlers (React blocks `javascript:`, and browsers block top-level `data:`). For AtCoder, only the failing fetch stops `javascript://atcoder.jp/…` from being stored. (b) The AtCoder URL is fetched as given: plain `http:` (MITM-able title), any port (20 s hang), `www.`/`m\d.` subdomains. Redirects are followed to any host, so an open redirect on atcoder.jp would allow a limited server-side request whose `<title>` is stored. The input is admin-only and the host is pinned, so there is no internal SSRF.
- Fix: In `parseProblemUrl`, require `protocol === "https:"` (or `http:`) and no `username`/`password`/`port`, and tighten the ids (`/^\/contests\/([a-z0-9_-]+)\/tasks\/([a-z0-9_]+)$/`). In `canonicalProblemUrl`, always rebuild the stored URL from parsed parts (`https://atcoder.jp/contests/${encodeURIComponent(c)}/tasks/${encodeURIComponent(t)}`, `https://codeforces.com/gym/${id}/problem/${idx}`) and fetch that canonical URL with `redirect: "manual"`/`"error"` (treat 3xx as not found), or check the final hostname.
- Effort: S

### V3S-04 — Admin problem actions lack schema validation (NaN ids, unbounded title/note); `getTranslation` does not type-check its argument
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/app/(app)/topics/[slug]/actions.ts:70,91-95,114,122; src/components/translation-action.ts:8-10
- Problem/impact: The checks run after `requireAdmin`/`requireUser`, so nothing is bypassed. NaN or 0 ids reach SQL (a driver error or a no-match), title/note have no length limit and are shown to every student, and any student can send non-string or huge keys to `getTranslation`, causing 500s and log noise. Robustness only.
- Fix: Parse FormData with zod (already a dependency), e.g. `id: z.coerce.number().int().positive()`, `title` max 200, `note` max 500, `dir: z.enum(["up","down"])`. In `getTranslation`, return null unless `typeof problemKey === "string"` and it matches `/^(cf|ac|kep):[A-Za-z0-9_]{1,40}$/`.
- Effort: S

### H3-07 — Preview deployments probably get the production `DATABASE_URL` and `SESSION_SECRET`
- Final severity: Low (original: Low, "Medium if confirmed and Deployment Protection is off"; not verified)
- Confidence: Low (dashboard not visible)
- Location: README.md:32-36 (no per-environment guidance); vercel.json:1-5 (no `git.deploymentEnabled`); remote branch `origin/ccr-b16acc5a-tg3824` (non-main branch in the public repo)
- Problem/impact: Vercel builds a Preview for every pushed branch, including agent `ccr-*` branches. If the env vars apply to all environments (the UI default), unreviewed branch code runs against production data with the production signing key. Tokens minted there are valid on prod (V1S-04), and a buggy branch can modify or delete prod rows. Preview URLs are public unless Deployment Protection is on. This overlaps with H4-02's Preview sub-claim.
- Fix: Scope `DATABASE_URL`, `SESSION_SECRET` and `CRON_SECRET` to Production. Give Preview its own secret and a Neon branch (the integration's preview-branching option), and keep Vercel Authentication on Preview. Optionally add `"git": {"deploymentEnabled": {"ccr-*": false}}` once glob support is confirmed in the Vercel docs. Add a README line.
- Effort: S

### H3-03 — Baseline security headers are missing and `X-Powered-By: Next.js` is sent
- Final severity: Low (original: Low; not verified)
- Confidence: High for app config. Medium for what Vercel's edge adds.
- Location: next.config.ts:3-19 (no `poweredByHeader: false`, no `headers()`); vercel.json:1-5
- Problem/impact: Smoke responses show `X-Powered-By` and no `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` or HSTS. HSTS relies on Vercel's default (no `includeSubDomains` on a custom domain). Framing is mostly mitigated by the SameSite=Lax cookie. Each gap is minor on its own.
- Fix: In `next.config.ts`, set `poweredByHeader: false` and add `headers()` for `/:path*` with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` and `Strict-Transport-Security: max-age=63072000; includeSubDomains`.
- Effort: S

### H3-04 — bcrypt hashes (and usernames) end up in Vercel runtime logs and the terminal when a password write fails
- Final severity: Low (original: Low; not verified)
- Confidence: Medium (traced in code and library source; not reproduced against Neon)
- Location: src/app/(app)/admin/actions.ts:33-37,48-51; src/app/(app)/settings/actions.ts:42-46; scripts/create-admin.ts:24-30,34-36 (`console.error(e)`); node_modules/drizzle-orm/errors.js:10-13; node_modules/drizzle-orm/pg-core/session.js:41
- Problem/impact: Any Neon error during `createStudent`, `resetPassword`, `changePassword` or `create-admin` throws an uncaught `DrizzleQueryError` whose message includes the params, including the new `$2b$10$…` hash. Next logs the full message. Anyone with Vercel log or log-drain access can crack it offline, which is fast for 6-char passwords. Logs are owner-only, hence Low.
- Fix: Wrap password writes in try/catch, log only `e.cause` for `DrizzleQueryError`, and return a generic "Server xatosi" error. Do the same at `create-admin.ts:35`. This also covers V1C-01 for these actions (keep `redirect()` outside the try).
- Effort: S

### H3-05 — `CRON_SECRET` has no startup check or strength floor; if it is missing, the nightly cron returns 401 silently  [extends V1C-10]
- Final severity: Low (original: Low; not verified)
- Confidence: High (code). Medium on Vercel sending no `Authorization` header when the variable is unset.
- Location: src/app/api/cron/sync/route.ts:8-11; .env.example:8-9; README.md:36
- Problem/impact: If the variable is unset for Production, or set only for Preview, the nightly sync stops with no log line (smoke test: 401, nothing in server.log). The only symptom is "last synced" timestamps aging. Any value is accepted, even a short one. It fails closed, so there is no auth bypass.
- Fix: Add `CRON_SECRET` (≥ 32 chars in prod) to the `instrumentation.ts` env check proposed in V1C-10. Log `console.error("CRON_SECRET is not configured")` before the 401. Put the `randomBytes(32)` hint on `.env.example:8`.
- Effort: S

### H3-06 — The DB client and judge modules have no `server-only` guard; the `@/db` barrel mixes the DB client with UI constants
- Final severity: Low (original: Low; not verified)
- Confidence: High
- Location: src/db/index.ts:1-21 (re-exports schema at :21); src/lib/judges/{index,types,codeforces,atcoder,kep,problem-info}.ts; package.json:13
- Problem/impact: Nothing leaks today (the client bundle grep is clean). But if a client component imports a value such as `PLATFORMS` from `@/db`, the build ships the drizzle/neon client to the browser instead of failing. `DATABASE_URL` would not be inlined, so this is a guard-rail gap. `server-only` was likely omitted because it breaks plain `tsx` for the CLI.
- Fix: Add `import "server-only";` to `src/db/index.ts` and `src/lib/judges/index.ts`. Change the script to `"admin": "tsx --conditions=react-server scripts/create-admin.ts"` (verified to load). Client code imports constants from `@/db/schema`.
- Effort: S

## 3. Cross-batch duplicates and links
- **H3-01 ↔ H4-02** (VER-02: H4-02 is canonical; fold in H3-01's `.env.development.local` precedence trap and the shell-export override). The push-semantics part of H3-01 ↔ **H4-01** (canonical, Medium).
- **V1S-04 ↔ V1C-03** (VER-02: V1S-04 canonical, both Low). Related: H4-03 (restore reverts `session_version`) and H3-07. VER-02 says H4's claim that the H4-01 TRUNCATE path triggers V1C-03 is wrong: TRUNCATE keeps the sequence.
- **V2S-03 ↔ V2C-02** (VER-02: V2S-03 canonical, V2C-02's batch-pacing evidence folds in). V2S-03 fix (1) has the same root as **V2C-05** (canonical for the sync state model, Medium).
- **V2S-04 ↔ V2C-04** (VER-02 lists them as one item: "V2S-04 / V2C-04").
- **V2S-05 ↔ V2C-01 / V1C-02** (forced, overlapping `syncAll`; VER-02 and H1).
- **V1S-07 ↔ V1C-09** (create-admin upsert promotes a student and skips trim/validation; H1, and VER-01 under H11-10). Related: H11-10 (runbook).
- **H3-05** extends **V1C-10** (startup env check). Related: H9-02 (cron run invisible, Medium per VER-01).
- **H3-04**'s fix also covers **V1C-01** for the password-write actions. VER-01 and VER-02 disagree on which of V1C-01 and H8-01 is canonical; that is for the other batch.
- **H3-07** overlaps H4-02's Preview sub-claim. H1 calls H3-07 the environment-separation half of V1S-04.
- H1's cross-reference to **H6-01** (Next 16.4.2 advisories, possible pre-auth action deserialisation): VER-01 refuted H6-01's build-abort claim and merged it into **H5-01** (Medium). All 7 advisories are unreachable in this app (4 cache, 1 image-optimiser SVG, 1 Edge cookie, 1 fetch forwarding); none concerns server-action deserialisation. Fix: next 16.5.1.
- Handoffs from this batch's auditors to other batches (not counted here; check that the correctness batches cover them):
  - V1S → V1C: `resetPassword` reports success when 0 rows are updated (admin/actions.ts:48-52).
  - V1S → V1C: `create-admin` stores an untrimmed username such as `"admin "`, which can never log in (create-admin.ts:26).
  - V1S → V1C: a huge numeric id causes a Postgres int out-of-range error, giving a 500.
  - V1S → V1C: `bcrypt.hashSync` at module load (login/actions.ts:9) costs about 100 ms per cold start (Confidence Low).
  - V2S → V2C: `atcoder.ts:16` fetches the profile without `?lang=en`. If AtCoder serves Japanese, the `Affiliation</th>` regex never matches and AtCoder verification always fails (Confidence Low).

## 4. Refuted
- None in this batch. (VER-01 refuted H6-01, which belongs to another batch; it is relevant here only through H1's cross-reference above.)

## 5. NEEDS-RUNTIME and owner checks (no audit agent may contact these services)
- **V2S-02 (formal NEEDS-RUNTIME).** Who: the owner, in a browser. Where: the public kep.uz API.
  1. Open `https://kep.uz/api/attempts/?username=<first 2–3 letters of a known Kep user>&pageSize=5`. Do other users' attempts come back?
  2. Open `…/attempts/?username=<a name that does not exist>&pageSize=5`. A non-empty `data` means the parameter is ignored.
  3. Note which JSON field names the attempt's author, so the fix can compare it with the stored handle.
  - Outcome: an exact match makes it Low. A partial match or an ignored parameter makes it High.
- Other owner checks that can change severity or confidence. None is a formal NEEDS-RUNTIME verdict.
  - V1S-01: Vercel → Firewall → custom rules. Is there a rate-limit rule for POST `/login`? If yes, it becomes Low.
  - H3-01/H4-02: on the owner's machine, print only the host of `DATABASE_URL` from `.env.local` (`new URL(...).host`) and compare it with the production branch host in the Neon console. `.env.local` is not in the audited checkout.
  - H3-07 (+ the H4-02 sub-check): Vercel → Settings → Environment Variables, environment column for `DATABASE_URL`/`SESSION_SECRET`/`CRON_SECRET`; the Neon integration's preview-branching option; Deployment Protection on Preview. Per H3-07 itself, shared prod secrets with protection off would make it Medium (not verified).
  - V3S-01: the owner documents how `problem_translations.body` is produced and who can write the table. If it is automated from raw third-party HTML without review, or a non-admin can write it, raise it back to Medium. Optionally render a test row with `<iframe srcdoc>`/`<meta http-equiv=refresh>` in a local dev instance (never prod).
  - H3-05: confirm `CRON_SECRET` is set for the Production environment and that Vercel Cron logs show 200 responses.
  - H3-03: inspect live production response headers (browser devtools) to see what Vercel's edge adds, e.g. the default HSTS.
  - V2S-01 (minor): the timezone format of Kep's `created` field (a missing offset shifts the verification window by UTC+5).

## 6. Limitations stated by the auditors
- No runtime: the app was not run by these auditors (except H3 reading other agents' smoke/server logs and build output). No DB, no network. Real Set-Cookie headers, live redirects and Vercel log contents were not observed (H1, V1S, V2S, V3S, H3).
- Vercel/Neon dashboards were not visible: env-var scoping per environment, Deployment Protection, Firewall/WAF rules, Neon preview branching, PITR window, Cron logs, log retention. Defaults were assumed (V1S A3, H1, H3).
- Live production headers (Vercel edge HSTS) were not checked (H3).
- Judge API behaviour was taken from public contracts and not tested: CF `user.status` scope and call limit, Kep `username` filter semantics and `created` timezone (V2S).
- The out-of-repo writer of `problem_translations` is unknown; it is the trust boundary for V3S-01 (V3S A2, H1).
- Dependency advisories were out of scope for H1 (later covered by H5-01/VER-01).
- Secret scan covered local refs only. Remote-only refs (other branches, PR refs, forks) and GitHub secret-scanning alerts were not checked (H3).
- `audit/**` was only grepped for real DB URLs (none found). H3 warns the owner that `audit/` is untracked and **not ignored**, so `git add -A` plus a push would publish the audit report to the public repo. Suggestion: add it to `.git/info/exclude`.
