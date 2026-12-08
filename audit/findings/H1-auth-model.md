# H1 — Authentication & authorization model (end-to-end, horizontal)

Auditor unit: H1 (horizontal, area: authn/authz lifecycle across all modules). Commit: b738280. Date: 2026-12-08.
Status: DONE. Counts: Critical 0 · High 0 · Medium 0 · Low 2 (new). Existing module findings that this audit confirms or extends are listed under "Cross-references" and are not re-reported.

## Scope
- Read completely: `src/lib/auth.ts`, `src/lib/session.ts`, `src/app/login/{actions.ts,page.tsx,login-form.tsx}`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/not-found.tsx`, `src/app/(app)/layout.tsx`, `src/app/(app)/admin/{actions.ts,page.tsx,create-student-form.tsx}`, `src/app/(app)/admin/students/[id]/{page.tsx,reset-password.tsx}`, `src/app/(app)/settings/{actions.ts,page.tsx,password-form.tsx}`, `src/app/(app)/topics/page.tsx`, `src/app/(app)/topics/[slug]/{page.tsx,actions.ts}`, `src/components/{translation-action.ts,translate-button.tsx,header.tsx,sync-status.tsx,problem-list.tsx,problem-table.tsx}`, `src/app/api/sync/route.ts`, `src/app/api/cron/sync/route.ts`, `src/lib/{sync.ts,handles.ts,progress.ts,content.ts}`, `src/db/index.ts`, `scripts/create-admin.ts`, `README.md`, `.env.example` (values masked), `drizzle.config.ts`, `next.config.ts`, `vercel.json`, `package.json`, `.gitignore`.
- Partly read: `src/db/schema.ts:1-40` (users/handles), `src/lib/judges/{atcoder,codeforces,kep}.ts` (lookupHandle only), `src/app/(app)/settings/handle-card.tsx:15-30`, `src/lib/problems.ts:1-12`.
- Inventory built by grep (`'use server'` files and every export, every `route.ts` export, every `page/layout/not-found`, `middleware/proxy/instrumentation`, `generateMetadata`, caching APIs, all `role` and `sessionVersion` reads/writes, all `users` writes, all `console.*`).
- Next.js 16.4.2 semantics checked in installed sources/docs: `docs/01-app/02-guides/server-actions.md:78-89`, `authentication.md:1356-1362`, `01-getting-started/15-route-handlers.md:154`, `03-api-reference/04-functions/cookies.md:85-91`; `dist/server/app-render/action-handler.js:423-470` (Origin check), `:857-875` (redirect status), `:962-970` (cookie sync before re-render); `dist/server/async-storage/request-store.js:197-200`; `dist/server/route-modules/app-route/helpers/auto-implement-methods.js:36-44` (HEAD→GET); `dist/compiled/react-server-dom-turbopack/cjs/...server.node.production.js:726-735,916-920` and `dist/compiled/react/cjs/react.react-server.production.js:309-313` (React `cache` scoping).
- Existing findings skimmed (titles + V1S/V1C/V2S/V3S bodies where relevant) to avoid duplicates.

## Not checked
- Runtime behaviour (no app run, no DB, no network, per rules): real Set-Cookie headers, live redirect behaviour, Vercel log contents.
- Vercel/Neon dashboard settings (env-var scoping per environment, Deployment Protection on previews, Firewall rate limits, Neon preview branching). Not visible in the repo.
- Dependency advisories for next 16.4.2 / react 19.3.0 / jose 6.2.12 / bcryptjs 3.0.3 (needs an advisory DB/network). Relevant because server-action payloads are deserialized before any app auth check runs; see H6-01.
- The out-of-repo writer of `problem_translations` (trust boundary for V3S-01).
- Security headers/CSP/framing (H3).
- Judge-side ownership-proof semantics (V2S).

## Assumptions
- A1. Threat model: internet attackers plus enrolled students (authenticated, possibly curious or malicious). The admin and the operator running `scripts/create-admin.ts` are trusted. One admin, tens to hundreds of students.
- A2. Production runs on Vercel over HTTPS with `NODE_ENV=production`, so the cookie is `Secure`. The app is served from its own host (e.g. `*.vercel.app`, which is on the Public Suffix List), so no untrusted same-site sibling origins exist. If a custom domain shares a registrable domain with third-party-controlled subdomains, the SameSite reasoning below weakens.
- A3. The GitHub repository is public: the judge User-Agent embeds a public github.com URL (`src/lib/judges/types.ts:7`). Course structure and topic titles are therefore public information.
- A4. Next.js behaviour is taken from the installed 16.4.2 sources/docs listed above, not from memory.
- A5. "Admin data" means anything that only `requireAdmin` paths should return: student list, other students' progress/handles, generated passwords, problem management.

## Entry-point inventory

Legend: Guard = first auth call; "first?" = is it before any FormData-driven side effect or non-public data read.

### Pages / layouts (GET, also re-rendered after server actions POSTed to that path)
| Route | File:line | Guard | Role check | First? | Notes |
|---|---|---|---|---|---|
| (root layout) | `src/app/layout.tsx:15` | none | – | n/a | Static shell, no data. |
| `/` | `src/app/page.tsx:23` | `getCurrentUser()` (optional) | – | n/a | Public. Reads course fs + `getProblemCount()` (public count). |
| `/login` | `src/app/login/page.tsx:10` | `getCurrentUser()` | role only picks redirect target | yes | Public. Logged-in users are redirected. |
| not-found | `src/app/not-found.tsx` | none | – | n/a | Static. |
| `(app)` layout | `src/app/(app)/layout.tsx:5` | `requireUser()` | – | yes | Defence-in-depth only. It does not protect server actions or route handlers, and is not re-run on client navigation (see Checked). |
| `/topics` | `(app)/topics/page.tsx:19` | `requireUser()` | UI branch `role==="admin"` :26 | yes | All reads keyed on `user.id`. |
| `/topics/[slug]` | `(app)/topics/[slug]/page.tsx:27` | `requireUser()` | UI branch :28, admin form :122-123 | yes for DB | `getCourseTopic` (fs) + `notFound()` run before the guard (:24-25). `generateMetadata` :15-18 has no guard and reads fs only (already noted in V3S "Checked"). |
| `/settings` | `(app)/settings/page.tsx:14` | `requireUser()` | – | yes | Own handles and own verifications only. |
| `/admin` | `(app)/admin/page.tsx:20` | `requireAdmin()` | yes | yes | `after(syncStaleStudents)` :21 is registered after the guard. |
| `/admin/students/[id]` | `(app)/admin/students/[id]/page.tsx:46` | `requireAdmin()` | yes | yes | `params` parsed after the guard; inline `syncUser(id)`. |

### Route handlers (not wrapped by any layout)
| Method + path | File:line | Guard | Role check | First? | Notes |
|---|---|---|---|---|---|
| `POST /api/sync` | `src/app/api/sync/route.ts:9-10` | `getCurrentUser()` → 401 | `force` only if `role==="admin"` :13 | yes | Acts on `user.id` only. No Next Origin check (route handler); relies on SameSite=Lax. |
| `GET /api/cron/sync` (+ auto `HEAD`, `OPTIONS`) | `src/app/api/cron/sync/route.ts:8-10` | `Authorization: Bearer ${CRON_SECRET}`; unset secret → 401 | n/a | yes | Auto-HEAD reuses the GET handler (`auto-implement-methods.js:39-42`), so the same check applies. |

### Server actions (every export of every `'use server'` file)
| Action | File:line | Guard (line) | Role | First? | Identity source |
|---|---|---|---|---|---|
| `login` | `src/app/login/actions.ts:13` | none (public by design) | – | – | n/a; no throttling (V1S-01) |
| `logout` | `src/app/login/actions.ts:27` | none | – | – | Deletes only the caller's cookie |
| `createStudent` | `(app)/admin/actions.ts:21` | `requireAdmin()` :22 | admin | yes | Hard-codes `role:"student"` |
| `resetPassword` | `(app)/admin/actions.ts:44` | `requireAdmin()` :45 | admin | yes | `WHERE role='student'` |
| `deleteStudent` | `(app)/admin/actions.ts:55` | `requireAdmin()` :56 | admin | yes | `WHERE role='student'` |
| `adminUnlinkHandle` | `(app)/admin/actions.ts:63` | `requireAdmin()` :64 | admin | yes | id from form (admin only) |
| `adminSyncStudent` | `(app)/admin/actions.ts:72` | `requireAdmin()` :73 | admin | yes | id from form (admin only) |
| `changePassword` | `(app)/settings/actions.ts:31` | `requireUser()` :32 | any | yes | `user.id` |
| `startVerification` | `(app)/settings/actions.ts:51` | `requireUser()` :52 | any | yes | `user.id` |
| `confirmVerification` | `(app)/settings/actions.ts:80` | `requireUser()` :81 | any | yes | `user.id`; `after(syncUser(user.id))` :124 |
| `cancelVerification` | `(app)/settings/actions.ts:129` | `requireUser()` :130 | any | yes | `user.id` |
| `unlinkHandle` | `(app)/settings/actions.ts:136` | `requireUser()` :137 | any | yes | `user.id` |
| `addProblem` | `(app)/topics/[slug]/actions.ts:31` | via `addProblemImpl` → `requireAdmin()` :38 | admin | yes (the wrapper does nothing before the call) | – |
| `updateProblem` | `(app)/topics/[slug]/actions.ts:89` | `requireAdmin()` :90 | admin | yes | – |
| `deleteProblem` | `(app)/topics/[slug]/actions.ts:110` | `requireAdmin()` :111 | admin | yes | – |
| `moveProblem` | `(app)/topics/[slug]/actions.ts:120` | `requireAdmin()` :121 | admin | yes | – |
| `getTranslation` | `src/components/translation-action.ts:8` | `requireUser()` :9 | any | yes | key only; any key is returned (V3S "Checked") |

Other exports in `'use server'` files are types only (`LoginState`, `AdminState`, `ActionState`, `ProblemFormState`). Module-private helpers are not exported, so they are not action endpoints: `DUMMY_HASH`, `USERNAME_RE`, `generatePassword`, `VERIFY_TTL_MIN`, `readPlatform`, `judgeError`, `readDifficulty`, `readRating`, `revalidate`, `addProblemImpl`.

### Other
- `after()` callbacks: `admin/page.tsx:21` (registered after `requireAdmin`), `settings/actions.ts:124` (after `requireUser` and a successful verification; captures `user.id`). Neither reads cookies or makes auth decisions.
- CLI: `scripts/create-admin.ts` (needs DB credentials; the only path that writes `role:"admin"`), `scripts/check-content.ts` (no DB, no auth).
- No `middleware.ts`/`proxy.ts`/`instrumentation.ts`; no `public/`; no `"use cache"`/`unstable_cache`.

## Checked — no issue found
- Layout vs. actions/handlers (Next 16): a server action is a POST to any page and runs before, and independently of, layout rendering (`server-actions.md:78,89`). Route handlers "do not participate in layouts" (`route-handlers.md:154`). Layouts are not re-run on client navigation, and they do not stop child segments from rendering (`authentication.md:1358-1360`). So the `(app)` layout guard protects nothing on its own. This is fine because every action, handler and page calls its own guard first (tables above).
- Role resolution: the JWT carries only `{uid, v}` (`session.ts:8,17`). `role` is re-read from the DB on each `getCurrentUser()` (`auth.ts:14-26`). The only writers of `role` are `createStudent` (`"student"`, `admin/actions.ts:35`) and the CLI (`create-admin.ts:26,29`), so no app code path lets a student gain admin. `requireAdmin` fails closed for any value other than `"admin"` (`auth.ts:37`).
- React `cache()` cannot leak a user across requests. Outside a Flight render (route handlers, action execution), `getCacheForType` returns `new Map()` each call (`react-server-dom-turbopack…server.node.production.js:727-735`), so there is no memoisation. Inside a render it is per-request (`resolveRequest` → `requestStorage`, :916-920). No `"use cache"`/`unstable_cache` exists.
- IDOR: every student-reachable read/write is keyed on the session's `user.id` (settings actions, `/api/sync`, `/topics*` via `getCourseSolves(user.id)`/`getUserHandles(user.id)`). The only entry points that take a user id from the request are admin-only (`admin/actions.ts:46,57,65,74`, `students/[id]/page.tsx:47`).
- Student-controlled data shown to the admin (canonical judge handles from `lookupHandle`, judge problem keys) is rendered as React text or inside fixed-prefix `https://` hrefs (`students/[id]/page.tsx:103,133,211`, `handle-card.tsx:21-25`). In app code there is no stored-XSS path from student to admin. The DB-translation/markdown path is V3S-01/02.
- Password change keeps the current device and kills the others. `changePassword` bumps `session_version` and re-signs the cookie with the returned value (`settings/actions.ts:42-47`). Next synchronises the mutated cookies into the request before the post-action re-render (`action-handler.js:962-970`, `request-store.js:197-200`), so the re-render authenticates with the new token. `resetPassword` (`admin/actions.ts:50`) kills all of a student's sessions, and the CLI upsert (`create-admin.ts:29`) kills all of the admin's sessions. A deleted user's cookie resolves to `null` because there is no row (`auth.ts:25`).
- Logout: `deleteSession()` clears the cookie (path `/`, verified by V1C). The cookie mutation invalidates the client router cache (`cookies.md:85-91`). The token itself stays valid (V1S-03).
- Username normalisation between creation and login is consistent: both do `trim().toLowerCase()` (`admin/actions.ts:23`, `login/actions.ts:14`), and `createStudent` then requires ASCII `^[a-z0-9_.-]{3,32}$`, so stored student names are ASCII-lowercase. Unicode case-mapping quirks only map extra inputs onto the same ASCII name (e.g. U+212A → `k`) and cannot create look-alike duplicates. The DB `UNIQUE(username)` is effectively case-insensitive because every writer lowercases. The exceptions are in the CLI only (no trim/regex): V1C-09, V1S-07.
- Enumeration: login returns one message for unknown user or wrong password, with equal-cost bcrypt (`login/actions.ts:9,20-21`). The only other existence oracles are `createStudent` "login band" (admin-only) and `startVerification` "handle linked to another student" (`settings/actions.ts:69`). The latter reveals that a public judge handle is enrolled, not a username, and is needed for UX. Acceptable.
- CSRF: actions get Next's Origin-vs-Host check (`action-handler.js:436-453`), and `allowedOrigins` is not widened (`next.config.ts`). `POST /api/sync` relies on the explicit `SameSite=Lax` (`session.ts:25`) and only syncs the caller's own data. GET pages with side effects (`/admin` → `after(syncAll)`, `/admin/students/[id]` → inline `syncUser`) can be triggered by a cross-site top-level navigation of the admin's browser. The impact is only extra syncs (already V1C-02/V2S-05), so this is not reported separately.
- Cron: secret compared before any work; unset → 401; HEAD/OPTIONS auto-methods do not bypass it.
- No middleware/proxy means no middleware-bypass class of issue. Nothing relies on one.
- Secrets: `SESSION_SECRET`/`CRON_SECRET` are read only in `server-only` modules or route handlers (`session.ts:1,11`, `cron/sync/route.ts:8`). There are no `NEXT_PUBLIC_*` vars and `.env*` is gitignored. `.env.example` has empty secrets (`SESSION_SECRET=""`, `CRON_SECRET=""`). Client components import only types from `@/db/schema` (grep), so `src/db/index.ts` (which lacks `server-only`) is not bundled client-side today.
- Secret rotation: changing `SESSION_SECRET` (plus a redeploy, README step 5) invalidates every session. With no `kid` or fallback key, this is the only global-logout lever, which is acceptable at this scale. The documentation gap is already in V1S-04's fix.
- Session lifetime: 30-day `exp`, equal to cookie `maxAge` (`session.ts:6,20,27`). It is renewed only by login or `changePassword`. Covered by V1S-03.

## Cross-references (confirmed or extended; not re-reported)
- V1S-04 / V1C-03 (token = `{uid, v}`; cross-environment / DB-reset reuse): confirmed. The environment-separation half is already reported by H3-07 (Preview probably shares the production `SESSION_SECRET` + DB) and by H3-01/H4-02 (README makes local `npm run dev` use the production `DATABASE_URL`). The auth consequence of those two: a token minted on any deployment that shares the secret, with a matching `(uid, session_version)`, is a valid production session. With a Neon preview branch (a copy of prod `users`), a token revoked in prod by a password change (`v` bumped) still works on that preview against a copy of real student data. No separate finding; fix as in V1S-04/H3-07.
- H6-01 (Next 16.4.2 flagged by its own build as affected by a known advisory): relevant to this area because every server-action request is deserialized by the framework before any app-level guard runs, and the public `login` action is a valid pre-auth target. The advisory contents were not verified here (no network).
- V1S-03 (30-day, non-revocable session): extra scenario for this audience. The cookie is persistent (`maxAge`), not a browser-session cookie, so a forgotten logout on a shared classroom/lab PC gives the next person the account for up to 30 days. This includes the admin account if the admin panel is opened on a classroom PC. Consider dropping `maxAge` (session cookie) for admins, or adding a short idle timeout.
- V1S-01 (no login throttling): the related current-password oracle in `changePassword` is accepted in V2S "Checked". H1-02 adds that neither is observable.
- V3S-01: in app code, the most plausible student/outsider → admin chain is HTML in a translation body rendered in the admin's browser, which can then call admin actions same-origin (the Origin check does not help against same-origin script). Nothing else in this audit offers a student → admin path.

---

[H1-01] The admin can lower their own password below the CLI's admin policy through `/settings` (role-agnostic 6-character minimum)
- Severity: Low
- Confidence: High
- Location: src/app/(app)/settings/actions.ts:31-36; scripts/create-admin.ts:18-21; src/components/header.tsx:17-18
- Evidence:
  ```ts
  // scripts/create-admin.ts:18 — the only admin provisioning path
  if (password.length < 8) { console.error("Admin paroli kamida 8 belgi bo'lsin"); process.exit(1); }
  // settings/actions.ts:31-36 — same action for every role
  export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
    const user = await requireUser();
    ...
    if (next.length < 6) return { error: "Yangi parol kamida 6 belgidan iborat bo'lsin" };
  // header.tsx:18 — admin sees the Settings link like everyone else
  <NavLink href="/settings">Sozlamalar</NavLink>
  ```
- Impact: The stricter admin rule exists only in the CLI. The admin can later set a 6-character password at `/settings`, and the app accepts it. The highest-privilege account then has the same weak floor as students. With no login throttling (V1S-01) and no detection (H1-02), a short admin password is the cheapest route to full control (reset or delete all students, edit course problems). This is a gap between two modules that each look fine on their own; V1S-02 covers the minimums but not this bypass.
- Fix: Put the password policy in one shared helper and make it role-aware in every path:
  ```ts
  // src/lib/password-policy.ts
  export const minPasswordLength = (role: "admin" | "student") => (role === "admin" ? 12 : 8);
  // changePassword
  if (next.length < minPasswordLength(user.role)) return { error: `Parol kamida ${minPasswordLength(user.role)} belgi` };
  ```
  Use the same helper in `createStudent` (student) and `create-admin.ts` (admin).
- Effort: S

[H1-02] Authentication and privilege events are invisible: nothing is logged, action outcomes all return HTTP 200, and admin accounts are never listed in the app
- Severity: Low
- Confidence: High
- Location: src/app/login/actions.ts:13-25; src/app/(app)/admin/actions.ts:21-78; src/lib/auth.ts:35-38; src/app/(app)/admin/page.tsx:23; node_modules/next/dist/server/app-render/action-handler.js:860-865
- Evidence:
  ```
  $ grep -rn "console\." src | grep -v src/lib/judges
  src/app/(app)/topics/[slug]/actions.ts:61:    console.error(e);   // judge fetch error
  src/app/(app)/settings/actions.ts:26:  console.error(e);       // judge error
  src/lib/sync.ts:72:        console.error(`sync ${h.platform}/${h.handle}:`, e);
  // action-handler.js:860-864: fetch actions that redirect "keep the response successful": res.statusCode = 200
  // admin/page.tsx:23 — the only user listing filters out admins
  db.select().from(users).where(eq(users.role, "student"))
  ```
- Impact: Failed and successful logins, admin logins, password resets, student deletions, and students calling admin actions (bounced by `requireAdmin`'s redirect) produce no application log line. They are also indistinguishable in Vercel's request log: a failed login, a successful login (redirect) and a bounced admin-action call are all `POST <page> 200`. A password-guessing run against the admin (V1S-01, H1-01), or a misuse of a stolen admin session, would go unnoticed, and after an incident nobody can tell who reset or deleted which account. Admin accounts appear nowhere in the UI: `/admin` lists only `role='student'`, and there is no demote or delete path for admins. An unintended extra admin therefore stays invisible unless someone queries the DB. Such an admin can come from the CLI upsert promoting a student (V1S-07) or from a token matching a re-created row (V1C-03).
- Fix: (1) Emit one structured line per security event. Never include passwords, hashes or raw DB error objects (see H3-04):
  ```ts
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0];
  console.info(JSON.stringify({ evt: ok ? "login_ok" : "login_fail", username, role: user?.role, ip }));
  ```
  Also log in each admin action (`evt: "admin_reset_pw"`, `actor: admin.id`, `target: id`) and in `requireAdmin` when it rejects a logged-in non-admin. (2) On `/admin`, show a read-only "Administratorlar" list (username, created_at) so an unexpected admin is visible. (3) Optionally add a `last_login_at` column, updated in `login`.
- Effort: S
