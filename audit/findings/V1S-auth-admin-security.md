# V1S — auth-admin — SECURITY

Auditor unit: V1S (module "auth-admin", lens: security). Commit audited: b738280 (working tree, no tracked changes).
Status: DONE. Counts: Critical 0 · High 0 · Medium 1 · Low 6.

## Scope
Read completely (16 files): `src/lib/auth.ts`, `src/lib/session.ts`, `src/app/login/actions.ts`, `src/app/login/page.tsx`, `src/app/login/login-form.tsx`, `src/app/(app)/layout.tsx`, `src/app/(app)/admin/actions.ts`, `src/app/(app)/admin/page.tsx`, `src/app/(app)/admin/create-student-form.tsx`, `src/app/(app)/admin/students/[id]/page.tsx`, `src/app/(app)/admin/students/[id]/reset-password.tsx`, `scripts/create-admin.ts`, `src/db/index.ts`, `src/db/schema.ts`, `src/config.ts`, `src/components/header.tsx`.
Context only (not counted): `audit/MAP.md`, `.env.example` (masked), `README.md` (grep), `vercel.json`, `next.config.ts`, `src/lib/sync.ts:1-60`, `src/components/submit-button.tsx`, `src/lib/problems.ts:53-60`, grep of auth-helper call sites across `src/`, Next docs `01-app/02-guides/data-security.md`, `authentication.md`, `03-api-reference/04-functions/{redirect,cookies}.md`, and `node_modules/next/dist/server/app-render/action-handler.js:425-470`.

## Unread files
None.

## Assumptions
- A1. Threat model: internet attackers plus enrolled students (authenticated, possibly curious/malicious). The admin (site owner) and the operator running `scripts/create-admin.ts` are trusted.
- A2. Production runs on Vercel over HTTPS; `NODE_ENV=production` on all Vercel deployments (prod and preview).
- A3. Vercel dashboard settings (Firewall/WAF rate-limit rules, Attack Challenge Mode, Deployment Protection, per-environment scoping of `SESSION_SECRET`, Neon preview branching) are not visible in the repo. Assumed defaults: no WAF rate-limit rule; env vars may be shared across Production/Preview.
- A4. Next.js 16.4.2 behaviour (server action origin check, `redirect()` throwing, cookies API) taken from the installed docs/source, not memory.
- A5. No app run, no network calls. One local check of `npm run` argument echo was done in the session scratchpad with a dummy `package.json` (no project code executed).

## Checked — no issue found
- Every exported `'use server'` admin action calls `requireAdmin()` as its first statement, before reading FormData or touching the DB (`admin/actions.ts:22,45,56,64,73`). `redirect()` throws NEXT_REDIRECT and nothing wraps it in try/catch, so non-admin calls abort with no side effect.
- Pages: `admin/page.tsx:20` and `admin/students/[id]/page.tsx:46` call `requireAdmin()` before any DB read and before `after()`. `(app)/layout.tsx:5` `requireUser()` is defence-in-depth. A grep shows every `(app)` page calls its own guard, so the partial-rendering caveat in `docs/01-app/02-guides/authentication.md:1356-1366` does not bite.
- Role comes from the DB on every request (`auth.ts:14-26`), not from the JWT. Demotion and deletion take effect immediately.
- `resetPassword`/`deleteStudent` are restricted to `role='student'` (`admin/actions.ts:51,58`). An admin cannot reset or delete themselves or another admin, even with a hand-crafted POST. `createStudent` hard-codes `role: "student"` and uses `onConflictDoNothing`, so it cannot overwrite an existing account or an admin.
- IDs come from `Number(form.get("id"))`. NaN, negative or huge values only cause a DB error or a 0-row update. All of these actions are admin-only, and there is no multi-tenant ownership model, so there is no IDOR. The student page validates `Number.isInteger` (`students/[id]/page.tsx:47-48`). `adminUnlinkHandle`/`adminSyncStudent` accept any user id (including admins), which is acceptable for a trusted admin.
- JWT: HS256 is pinned on verify (`session.ts:35`). `exp` is set (30 d) and jose enforces it. The payload is minimal `{uid, v}`. A secret shorter than 32 chars throws. A missing secret fails closed: `readSession` catches it and returns null, and `createSession` throws, so login fails visibly. The `.env.example` secret is empty and the README gives a `randomBytes(32)` generator.
- `sessionVersion` is compared strictly (`auth.ts:25`). It is bumped by `resetPassword` (`admin/actions.ts:50`) and by the create-admin upsert (`create-admin.ts:29`).
- Cookie: httpOnly, `secure` in production, SameSite=Lax, path `/`, and maxAge equal to JWT exp. A new token is issued at login, so there is no session fixation.
- Login: the same message is returned for an unknown user and a wrong password (`login/actions.ts:21`). `DUMMY_HASH` uses the same cost (10) as real hashes, so the bcrypt time is the same. It cannot match because of the `!user` check. The redirect target is fixed (`/admin` | `/topics`) with no return-to parameter, so there is no open redirect (`login/actions.ts:24`, `login/page.tsx:11`).
- CSRF: server actions are POST-only, and the Origin header is compared with Host/X-Forwarded-Host. A mismatch aborts the action (`node_modules/next/dist/server/app-render/action-handler.js:436-453`; docs `data-security.md:546-550`). No `serverActions.allowedOrigins` widening exists in `next.config.ts`. The SameSite=Lax cookie adds a second layer. Nothing in scope mutates auth state on GET.
- Clickjacking: there is no X-Frame-Options/CSP (`next.config.ts` has no `headers()`). However, the SameSite=Lax session cookie is not sent in cross-site iframes, so a framed admin UI renders logged out. Header hardening is left to H3.
- Injection: only the drizzle query builder is used. The only `sql` templates interpolate column objects (`admin/actions.ts:50`, `create-admin.ts:29`), so they are parameterised.
- XSS: there is no `dangerouslySetInnerHTML` anywhere in `src/` (grep). Names, usernames and handles render as React text or attributes. The student name goes to `window.confirm` (`submit-button.tsx`). The CF profile `href` has a fixed `https://codeforces.com/profile/` prefix (`students/[id]/page.tsx:133`).
- Data reaching client components: `LoginForm`, `CreateStudentForm` and `ResetPassword` receive only action state (`error/success/username/password`) and a numeric `id`. `Header` is a server component, and `SessionUser` excludes the hash and `sessionVersion` (`auth.ts:8`). For the over-fetch on the server side, see V1S-05.
- Generated passwords use `crypto.getRandomValues`, a 31-char alphabet and 10 chars, about 49.5 bits. The modulo bias (256 mod 31 = 8, so 8 letters have p = 9/256 instead of 8/256) costs less than 0.1 bit and is negligible (`admin/actions.ts:15-19`).
- The plaintext password in the action response is an intended one-time display to the admin. Action and dynamic responses are not cached. Students can change it themselves (settings `changePassword`, per MAP).
- `db/index.ts`: the connection string is read from env only and never logged. The error message does not include the URL. The Proxy forwards `get` only (`has`/`ownKeys` are not forwarded), which has no security impact.
- `console.*` in scope appears only in the CLI. It prints the username, never the password (`create-admin.ts:31`). For the npm echo, see V1S-06.
- bcryptjs 3.0.3 silently truncates input beyond 72 bytes. This only matters for passwords over 72 bytes and has no practical impact.
- `config.ts` holds public site metadata only. The cookie name has no `__Host-` prefix, but the token is signed and `*.vercel.app` is on the Public Suffix List, so this is negligible.
- Out-of-lens notes for V1C, not graded here:
  - `resetPassword` returns success and a password even when 0 rows are updated (`admin/actions.ts:48-52`).
  - `create-admin` does not trim or validate the username (`create-admin.ts:26`). `"admin "` would be stored and could never log in, because login trims.
  - A huge numeric id triggers a Postgres int out-of-range error, giving a 500.
  - `bcrypt.hashSync` at module load (`login/actions.ts:9`) blocks for about 100 ms per cold start. The module is pulled in via `Header`→`logout` (Confidence Low).

---

[V1S-01] No rate limiting or lockout on login (online password guessing, bcrypt CPU drain)
- Severity: Medium
- Confidence: High (code), Medium (no Vercel WAF rule, see A3)
- Location: src/app/login/actions.ts:13-24; vercel.json:1-5
- Evidence:
  ```ts
  export async function login(_: LoginState, form: FormData): Promise<LoginState> {
    const username = String(form.get("username") ?? "").trim().toLowerCase();
    const password = String(form.get("password") ?? "");
    ...
    const [user] = await db.select().from(users).where(eq(users.username, username));
    const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) return { error: "Login yoki parol noto'g'ri", username };
  ```
  No counter, delay, captcha or lockout anywhere in the repo. `vercel.json` has only `regions` and `crons`.
- Impact: The `login` action is a public POST endpoint (POST `/login` with a `Next-Action` header) and can be scripted without limit. A student or outsider can guess passwords for known usernames. Student usernames are visible to classmates, and the admin username is likely guessable. The policy allows 6-char student and 8-char admin passwords (V1S-02). One compromised admin gives full control: reset/delete all students and edit course problems. Each attempt also costs a bcrypt-10 computation on a Vercel function, so a flood burns function CPU and quota (cost/DoS).
- Fix: Add a rate-limit rule (e.g. 10 POSTs/min per IP on path `/login`) in the Vercel Firewall if the plan has one. Also add app-side throttling keyed by `username` and IP: a small `login_attempts(key, count, window_start)` table upserted in Neon, or Upstash/Vercel KV. Return the same generic error after N failures in a window and add backoff. Optionally lock admin logins after repeated failures and log failed admin attempts.
- Effort: M

[V1S-02] Weak minimum password lengths for admin-set student passwords and for the admin account
- Severity: Low
- Confidence: High
- Location: src/app/(app)/admin/actions.ts:25,31; scripts/create-admin.ts:18-21
- Evidence:
  ```ts
  const password = String(form.get("password") ?? "").trim() || generatePassword();
  if (password.length < 6) return { error: "Parol kamida 6 belgi bo'lsin" };
  // scripts/create-admin.ts
  if (password.length < 8) {
    console.error("Admin paroli kamida 8 belgi bo'lsin");
  ```
- Impact: The admin can hand out passwords like `123456` or `ali123`, and the most powerful account only needs 8 characters with no common-password check. Combined with V1S-01, these accounts fall to small dictionary attacks. The auto-generated password (about 49.5 bits) is fine; the risk is in the manual override.
- Fix: Raise the minimum to at least 10 for manual student passwords and at least 12 for admin. Reject a short list of top common passwords. Consider removing the manual-password field and always using `generatePassword()`. Reject passwords over 72 bytes (`bcrypt.truncates`).
- Effort: S

[V1S-03] Logout does not revoke the token; 30-day fixed session with no "sign out everywhere"
- Severity: Low
- Confidence: High
- Location: src/lib/session.ts:6,20,42-44; src/app/login/actions.ts:27-30
- Evidence:
  ```ts
  const MAX_AGE = 60 * 60 * 24 * 30; // 30 kun
  .setExpirationTime(`${MAX_AGE}s`)
  export async function deleteSession() {
    (await cookies()).delete(COOKIE);
  }
  ```
- Impact: Logout only clears the cookie in that browser. A token copied earlier stays valid for up to 30 days, for example from a school or lab computer, a browser profile, or malware. Neither a student nor the admin can kill other sessions short of a password reset or the CLI. This matters most for the admin account, which has the same 30-day lifetime.
- Fix: In `logout`, call `getCurrentUser()`/`readSession()` and run `update users set session_version = session_version + 1 where id = uid` before deleting the cookie. This logs out all devices, which is acceptable here. Alternatively, add a "sign out everywhere" button that does the same. Shorten the admin token lifetime (e.g. 7 d) or use a sliding renewal.
- Effort: S

[V1S-04] Token binds only `(uid, v)` with `v` starting at 0, so tokens survive DB recreate/restore and cross-environment use
- Severity: Low
- Confidence: Medium (depends on deployment practice, see A3)
- Location: src/lib/session.ts:8,17; src/lib/auth.ts:24-25; src/db/schema.ts:18,24
- Evidence:
  ```ts
  type SessionPayload = { uid: number; v: number };          // session.ts:8
  .where(eq(users.id, session.uid));                         // auth.ts:24
  if (!user || user.sessionVersion !== session.v) return null; // auth.ts:25
  id: serial("id").primaryKey(),                             // schema.ts:18
  sessionVersion: integer("session_version").notNull().default(0), // schema.ts:24
  ```
- Impact: Anything that makes a different DB row have the same `id` and `session_version` causes a still-valid token (30 d) to authenticate as that other user. Examples, all signed with the same `SESSION_SECRET`:
  - The `users` table is recreated or truncated with RESTART IDENTITY, e.g. via `db:push` or a new Neon project. An old token `{uid:N, v:0}` then logs in as whoever is now user N, possibly the admin.
  - A Vercel Preview or Neon branch DB shares the secret. A test student created in preview with id N+1 and v 0 matches the next real student created in prod.
  - A DB backup is restored. Its `session_version` values revert, so tokens revoked by a password reset become valid again.
- Fix: (1) Give `SESSION_SECRET` a different value per environment (Production/Preview/local). Rotate it whenever the users table is recreated or restored, and document this in the README. (2) In code, bind the token to a per-user random value. Add `session_key text not null default gen_random_uuid()::text`, put it in the JWT, and compare it in `getCurrentUser`, regenerating it on password reset or logout. A cheaper alternative is to include `username` in the payload and check `user.username === session.u`.
- Effort: S

[V1S-05] Admin pages load full user rows including `password_hash` (no leak today, defence-in-depth)
- Severity: Low
- Confidence: High
- Location: src/app/(app)/admin/page.tsx:23; src/app/(app)/admin/students/[id]/page.tsx:49
- Evidence:
  ```ts
  db.select().from(users).where(eq(users.role, "student")).orderBy(asc(users.name)),        // admin/page.tsx:23
  const [student] = await db.select().from(users).where(and(eq(users.id, id), eq(users.role, "student"))); // [id]/page.tsx:49
  ```
  At present only `s.name`, `s.username`, `s.lastSyncedAt` and `student.name/createdAt` are rendered, and nothing from these rows is passed to a `"use client"` component (`SubmitButton` gets a `confirm` string, `ResetPassword` gets `id`).
- Impact: Every student's bcrypt hash and `sessionVersion` are in server-component scope on every admin page view. A future refactor that passes `student` or `s` as a prop to a client component (e.g. an edit form) would serialize the hashes into the RSC payload and HTML. Offline cracking of 6-char passwords (V1S-02) would then be trivial.
- Fix: Select explicit columns, e.g. `db.select({ id: users.id, name: users.name, username: users.username, lastSyncedAt: users.lastSyncedAt, createdAt: users.createdAt })`. Optionally, define a `server-only` DAL helper that never returns `passwordHash` except to `login`.
- Effort: S

[V1S-06] Admin password passed on the command line is echoed by npm and stored in shell history
- Severity: Low
- Confidence: High
- Location: scripts/create-admin.ts:3,13; package.json `"admin": "tsx scripts/create-admin.ts"`; README.md:26,41
- Evidence: the script reads `const [username, password, name = "Admin"] = process.argv.slice(2);`. npm 10.9.9 echoes appended args (scratchpad dummy package, value masked):
  ```
  > x@1.0.0 admin
  > node -e "" someuser SECR***
  ```
- Impact: The documented command `npm run admin -- <login> <parol>` prints the production admin password to the terminal. That output can end up in scrollback, screen-shares or CI logs. The password is also stored in `~/.bash_history`/`~/.zsh_history` and is visible in the process list while the script runs.
- Fix: Do not accept the password in argv. Prompt for it interactively with echo disabled (e.g. `readline` with muted output, entered twice) or read it from stdin or an env var such as `ADMIN_PASSWORD`. Alternatively, generate a strong random password and print it once with a reminder to store it.
- Effort: S

[V1S-07] `create-admin` upsert silently converts any existing account with that username (e.g. a student) into an admin
- Severity: Low
- Confidence: High
- Location: scripts/create-admin.ts:24-30
- Evidence:
  ```ts
  await db
    .insert(users)
    .values({ username: username.toLowerCase(), name, passwordHash, role: "admin" })
    .onConflictDoUpdate({
      target: users.username,
      set: { passwordHash, role: "admin", name, sessionVersion: sql`${users.sessionVersion} + 1` },
    });
  console.log(`✓ Admin tayyor: ${username.toLowerCase()}`);
  ```
- Impact: A typo or name clash, such as resetting the admin password with a student's login, gives that account admin rights and rewrites its name and password. The output says "Admin tayyor" in both cases, so the operator gets no warning. The student loses their account and progress view, and an unexpected extra admin exists until someone notices. This is not exploitable by students; it is an integrity/safety gap in the only admin-provisioning path.
- Fix: First select the existing row. If it exists with `role='student'`, abort unless an explicit `--promote` flag is given. Print whether the account was created or updated. Also validate the username with the same `USERNAME_RE` and `.trim()` that `createStudent` uses.
- Effort: S
