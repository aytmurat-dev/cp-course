# MAP.md — cp-course (mapping only, no verdicts)

Commit at mapping time: b738280. Language of code comments/UI: Uzbek (lang="uz").

## 1. Purpose and roles
Competitive-programming course site ("CP Kurs", `src/config.ts`). Course structure in `content/course.yaml`, theory in `content/topics/*.md`, practice problems (external links to Codeforces/AtCoder/Kep.uz) stored in DB and added by admin. Student solves are synced from the judges' public APIs; progress shown per topic. No self-registration (home page says admin creates accounts).
Roles: `users.role` text enum `"admin" | "student"` (default student) — `src/db/schema.ts:126`. Role is read from the DB on each request in `getCurrentUser()` (`src/lib/auth.ts:11-27`), NOT from the JWT (JWT holds only `uid`, `v`). Admin is created only via `scripts/create-admin.ts` (CLI, role "admin"); students via admin action `createStudent`. Unauthenticated visitors: only `/`, `/login`.

## 2. Stack and versions (package.json)
- next **16.4.2** (App Router, Turbopack rules for Tailwind), react/react-dom **19.3.0**, TypeScript ^5, Node engine **24.x**.
- DB: `@neondatabase/serverless` ^1.2.0 (HTTP driver) + `drizzle-orm` ^0.45.4, `drizzle-kit` ^0.31.11 (dev).
- Auth: `jose` ^6.2.12 (HS256 JWT), `bcryptjs` ^3.0.3 (cost 10).
- Markdown: `react-markdown` ^10.1.0, `remark-gfm`, `remark-math`, `rehype-raw` ^7, `rehype-katex` ^7, `rehype-highlight` ^7, `katex` ^0.16.47, `gray-matter` ^4.0.3, `unist-util-visit`, `yaml` ^2.9.1, `zod` ^4.6.7, `server-only`.
- Dev: tailwindcss ^4, `@tailwindcss/turbopack`, eslint ^9 + eslint-config-next 16.4.2, tsx, dotenv, @types/*.
- AGENTS.md: says this Next has breaking changes; docs expected at `node_modules/next/dist/docs/` (node_modules not installed).

## 3. Directory/module map (lines)
Root: `package.json` 54 (deps/scripts) · `next.config.ts` 21 · `drizzle.config.ts` 12 · `vercel.json` 5 · `tsconfig.json` 34 · `eslint.config.mjs` 18 · `.env.example` 9 · `.gitignore` 45 (ignores `.env*` except example) · `README.md` 74 · `AGENTS.md` 9 · `docs/CONTENT_GUIDE.md` 204 (content authoring guide + AI prompt) · `content/course.yaml` + 12 topic md + `_template.md` (3324 lines total with course.yaml). `audit/` untracked (audit working dir; contains STATE.md etc., not part of app). No `drizzle/` migrations dir, no `.github/`, no Dockerfile.

scripts/
- `scripts/create-admin.ts` 37 — CLI: upsert admin user (bcrypt, min 8 chars), bumps sessionVersion on conflict.
- `scripts/check-content.ts` 54 — validates course.yaml + topic frontmatter, slugs, prerequisites.

src/db, config
- `src/db/schema.ts` 111 — Drizzle tables. `src/db/index.ts` 21 — lazy `db` Proxy over neon-http; re-exports schema. `src/config.ts` 6 — site name/author/telegram.

src/lib
- `auth.ts` 39 — `getCurrentUser` (cached), `requireUser`, `requireAdmin`. `session.ts` 44 — JWT cookie create/read/delete.
- `sync.ts` 107 — `syncUser`, `syncAll`, `isStale`, `saveSolves`. `handles.ts` 7 — `getUserHandles`.
- `content.ts` 63 — loads course.yaml + topic md from fs; `getProblemsBySlug` (DB). `course-parser.ts` 63 (yaml+zod), `topic-parser.ts` 28 (gray-matter+zod), `remark-callouts.ts` 72 (custom remark plugin `> [!TIP]`).
- `problems.ts` 60 — `parseProblemUrl`, `canonicalProblemUrl`, labels. `progress.ts` 31 — solve queries. `activity.ts` 74 — heatmap computation (UTC+5).
- `judges/index.ts` 48 dispatcher · `types.ts` 27 (`fetchJson`, `fetchText`, `JudgeError`, UA) · `codeforces.ts` 90 · `atcoder.ts` 46 · `kep.ts` 94 · `problem-info.ts` 59 (title/difficulty lookup when admin adds a problem).

src/app (routes in §4): `layout.tsx` 21, `page.tsx` 82, `not-found.tsx` 15, `globals.css` 306, `favicon.ico`; `login/{page 29, actions 30, login-form 19}`; `(app)/layout.tsx` 12; `(app)/admin/{page 104, actions 78, create-student-form 43, students/[id]/page 309, students/[id]/reset-password 19}`; `(app)/settings/{page 78, actions 141, handle-card 145, password-form 23}`; `(app)/topics/{page 159, [slug]/page 185, [slug]/actions 141, [slug]/admin-problems 172}`; `api/sync/route.ts` 15; `api/cron/sync/route.ts` 14.

src/components: `markdown.tsx` 38 (renderer), `code-block.tsx` 23, `translate-button.tsx` 71, `translation-action.ts` 12 (server action), `sync-status.tsx` 70, `header.tsx` 45, `ui.tsx` 121, `problem-list.tsx` 60, `problem-table.tsx` 71, `activity-heatmap.tsx` 58, `submit-button.tsx` 22.

## 4. Entry points
Pages (all dynamic; `cacheComponents:false`):
- `/` `src/app/page.tsx` (public; getCurrentUser optional) · `/login` `src/app/login/page.tsx` (public; redirects if logged in) · `not-found.tsx`.
- Group `(app)` — `src/app/(app)/layout.tsx:5` calls `requireUser()` for everything below:
  - `/topics` `(app)/topics/page.tsx:19` requireUser · `/topics/[slug]` `(app)/topics/[slug]/page.tsx:27` requireUser; admin sees `AdminProblems` form (line ~200) · `/settings` `settings/page.tsx:14` requireUser · `/admin` `admin/page.tsx:20` requireAdmin (+ `after(syncAll staleOnly)` line 21, maxDuration 60) · `/admin/students/[id]` `students/[id]/page.tsx:46` requireAdmin (calls syncUser, Codeforces `fetchActivity`).
Route handlers:
- `POST /api/sync` `src/app/api/sync/route.ts:8` — getCurrentUser (401 if none); body `{force}` honored only for admin; maxDuration 60.
- `GET /api/cron/sync` `src/app/api/cron/sync/route.ts:7` — `Authorization: Bearer ${CRON_SECRET}` check; calls `syncAll`; maxDuration 300.
Server actions (`"use server"` files):
- `src/app/login/actions.ts`: `login` :13, `logout` :27 (no auth check; logout also used by Header form).
- `src/app/(app)/admin/actions.ts` (all call `requireAdmin()` first): `createStudent` :21, `resetPassword` :44, `deleteStudent` :55, `adminUnlinkHandle` :63, `adminSyncStudent` :72.
- `src/app/(app)/settings/actions.ts` (requireUser): `changePassword` :31, `startVerification` :51, `confirmVerification` :80, `cancelVerification` :129, `unlinkHandle` :136.
- `src/app/(app)/topics/[slug]/actions.ts` (requireAdmin): `addProblem` :31 (wrapper; `addProblemImpl` :37 calls requireAdmin), `updateProblem` :89, `deleteProblem` :110, `moveProblem` :120.
- `src/components/translation-action.ts`: `getTranslation(problemKey)` :8 (requireUser).
Middleware/proxy: **none** (no `middleware.ts`/`proxy.ts` in root or src). No `generateStaticParams`. Cron: `vercel.json` → `/api/cron/sync` `0 1 * * *`; region `fra1`.

## 5. Auth and roles model
- Login: `login` (login/actions.ts:13): username trimmed+lowercased, `bcrypt.compare` against user hash or module-level `DUMMY_HASH` (:9), then `createSession(user.id, user.sessionVersion)` and redirect (admin→/admin, else /topics). No rate limiting/lockout code present. No registration, no password-reset-by-email flow.
- Hashing: bcryptjs cost 10 (`admin/actions.ts:35,50`, `settings/actions.ts:44`, `create-admin.ts:23`). Min password length: 6 (student create/change), 8 (CLI admin). Generated passwords: `generatePassword()` admin/actions.ts:15 (10 chars, `crypto.getRandomValues`), returned to admin in action state.
- Session: JWT HS256 via jose in cookie `session` (`src/lib/session.ts:44`): httpOnly, secure only when NODE_ENV=production, sameSite lax, path /, maxAge 30 days; payload `{uid, v}`; secret `SESSION_SECRET` (≥32 chars else throws). Stateless; invalidation via `users.session_version` compared in `getCurrentUser` (auth.ts:25). `changePassword` and `resetPassword` and create-admin upsert increment sessionVersion; `changePassword` re-issues cookie. `deleteSession` just deletes cookie (no server-side revocation).
- Helpers: `getCurrentUser` (auth.ts:11), `requireUser` (:29 → redirect /login), `requireAdmin` (:35 → redirect /topics for non-admin).
- Where called: `requireUser` — `(app)/layout.tsx`, topics/page, topics/[slug]/page, settings/page, settings/actions (all 5), translation-action. `requireAdmin` — admin/page, admin/students/[id]/page, admin/actions (all 5), topics/[slug]/actions (all 4; `addProblem` via `addProblemImpl`). `getCurrentUser` — `/` page, `/login` page, `api/sync/route.ts`. Not called (no auth helper): `login`, `logout`, `api/cron/sync` (uses CRON_SECRET bearer), `src/app/page.tsx` content (public).
- `readSession` verifies HS256 only (`algorithms: ["HS256"]`). Role checks in UI: `Header` hides Admin link by `user.role` (header.tsx:17); pages branch on `user.role === "admin"` (topics/[slug]/page.tsx:28, topics/page.tsx:26).
- Handle ownership proof: `startVerification` → `verifications` row with challenge; `confirmVerification` → `checkVerification` against judge; TTL `VERIFY_TTL_MIN` (settings/actions.ts:17: CF 15, AtCoder 60, Kep 15).

## 6. Database
- Neon Postgres via `drizzle-orm/neon-http` (`src/db/index.ts`); `db` is a lazy Proxy reading `DATABASE_URL`. No transactions used (HTTP driver); code uses single statements/upserts.
- Tables (`src/db/schema.ts`):
  - `users` (:121): id serial PK, username text NOT NULL UNIQUE, name, password_hash, role enum default student, session_version int default 0, last_synced_at tz, created_at.
  - `handles` (:134): user_id FK→users CASCADE, platform enum(codeforces|atcoder|kep), handle, cursor bigint, verified_at; PK(user_id, platform); unique index `handles_platform_handle_uq` on (platform, lower(handle)).
  - `verifications` (:153): user_id FK CASCADE, platform, handle, challenge, created_at; PK(user_id, platform).
  - `solves` (:169): user_id FK CASCADE, problem_key, solved_at; PK(user_id, problem_key); index `solves_key_idx`(problem_key). Keys: `cf:1234A`, `ac:abc300_a`, `kep:12`.
  - `topic_problems` (:185): id serial PK, topic_slug, problem_key, platform, url, title, difficulty enum(easy|medium|hard), rating int null, note text null, position int, created_at; unique `topic_problems_topic_key_uq`(topic_slug, problem_key); index (topic_slug, position). topic_slug has no FK (refers to course.yaml slug).
  - `problem_translations` (:207): problem_key text PK, body text (Markdown). No code in repo writes this table (only reads: `translation-action.ts:10`, `content.ts:42-44` join) — rows inserted out-of-band.
- Migrations: none committed; `drizzle.config.ts` (schema `./src/db/schema.ts`, out `./drizzle`, dialect postgresql, loads `.env.local`); workflow is `npm run db:push` (drizzle-kit push). `db:studio` also present.
- DB access sites: auth.ts, login/actions, admin/{page,actions,students/[id]/page}, settings/{page,actions}, topics/[slug]/actions, translation-action, lib/{content,progress,handles,sync}.ts, scripts/create-admin.ts.

## 7. External integrations (all server-side `fetch` through `src/lib/judges/types.ts` `fetchJson`/`fetchText`; UA `cp-course-sync/1.0`, `cache:no-store`, 20s timeout)
- Codeforces `https://codeforces.com/api/{user.info,user.status,problemset.problems}` — `judges/codeforces.ts:133-138`, `judges/problem-info.ts:319` (in-memory 1h cache of problemset). Handle regex `^[A-Za-z0-9_.-]{3,24}$`.
- AtCoder `https://atcoder.jp/users/{handle}` (HTML scraping: `<title>`, "Affiliation" cell) — `judges/atcoder.ts:83,91`; admin-supplied problem page `new URL(url)` with `?lang=en` fetched in `problem-info.ts:356-358` (url from admin form after `parseProblemUrl` host check on atcoder.jp). AtCoder submissions via kenkoooo `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=&from_second=` — `atcoder.ts:110` (1s sleep, max 10 pages).
- Kep.uz `https://kep.uz/api/{users/<h>/, attempts/?…, problems/<id>/}` with `Accept-Language: uz` — `judges/kep.ts:215` (max 50 pages).
- Client fetch: `fetch("/api/sync", POST)` in `components/sync-status.tsx:22`.
- Outbound hyperlinks only (no fetch): codeforces.com/profile, atcoder.jp/users & /settings, kep.uz/users — `settings/handle-card.tsx:22-24,137`, `admin/students/[id]/page.tsx:133`. Fonts: `next/font/google` (Nunito, JetBrains Mono) in `src/app/layout.tsx` (build-time fetch).
- Translation: NO translation API/service in code. "Translation" = stored Uzbek Markdown in DB table `problem_translations`, served by `getTranslation` server action and rendered in a modal (`translate-button.tsx`, uses lazy `Markdown`). Last commit b738280 introduced it; no writer script found.
- No email, no file upload, no AI/LLM calls, no payments in code.

## 8. Environment variables (`process.env.*`)
| Var | Where | NEXT_PUBLIC | In .env.example |
|---|---|---|---|
| DATABASE_URL | `src/db/index.ts:6`; `drizzle.config.ts:11` | no | yes |
| SESSION_SECRET | `src/lib/session.ts:11` | no | yes (empty) |
| CRON_SECRET | `src/app/api/cron/sync/route.ts:8` | no | yes (empty) |
| NODE_ENV | `src/lib/session.ts:24` (cookie `secure`) | n/a | no (framework) |
No `NEXT_PUBLIC_*` vars. `.env.example` has placeholder values only.

## 9. Build/deploy/CI
- Scripts: dev, build, start, lint (`eslint`), typecheck (`tsc --noEmit`), db:push, db:studio, admin (`tsx scripts/create-admin.ts`), check-content (`tsx scripts/check-content.ts`). No `test` script, no prebuild/postinstall hooks.
- `next.config.ts`: `cacheComponents:false`; `outputFileTracingIncludes {"/**": ["./content/**/*"]}`; turbopack rule for `*.css` via `@tailwindcss/turbopack`. No `headers()`, redirects, CSP, images or `serverActions` options configured.
- `vercel.json`: region fra1, one cron (daily 01:00 UTC).
- tsconfig: strict, `moduleResolution: bundler`, alias `@/*`→`src/*`, `allowJs`, `skipLibCheck`. eslint: flat config, next core-web-vitals + typescript, standard ignores only.
- CI: none (no `.github`). Docker: none. Deploy: Vercel Git integration + Neon (per README).

## 10. Tests
None: no test files, no test runner/dep, no `test` script. Only static checks: `npm run lint`, `npm run typecheck`, `npm run check-content`.

## 11. Key user flows
1. Login: `login/login-form.tsx` (useActionState) → `login/actions.ts:login` → `db.users` select + bcrypt → `session.ts:createSession` (cookie) → redirect. Later requests: `(app)/layout.tsx` → `auth.ts:requireUser` → `readSession` + DB lookup (sessionVersion).
2. Handle verification + sync: `settings/handle-card.tsx` → `settings/actions.ts:startVerification` (`judges.lookupHandle` → judge API; uniqueness check; upsert `verifications`) → user submits CE / writes profile code on judge → `confirmVerification` (`judges.checkVerification` → upsert `handles`; `after(syncUser)`) → `lib/sync.ts:syncUser` (claims `users.last_synced_at`, `fetchSolved` per handle in parallel, `saveSolves` upsert into `solves`, updates `handles.cursor`).
3. Study/progress: `/topics/[slug]/page.tsx` → `lib/content.ts:getCourseTopic` (fs: course.yaml + topics/*.md) + `getProblemsBySlug` (DB join translations) + `progress.ts:getCourseSolves` → `components/markdown.tsx` (theory) / `problem-list.tsx` (problems); `sync-status.tsx` → `POST /api/sync` → `syncUser` when stale (10 min) ; translation modal → `getTranslation` action → `problem_translations`.
4. Admin adds problem: `topics/[slug]/admin-problems.tsx` → `topics/[slug]/actions.ts:addProblem` → `requireAdmin` → `problems.ts:parseProblemUrl` → `judges/problem-info.ts:fetchProblemInfo` (judge fetch) → insert `topic_problems` → `revalidatePath`.
5. Admin manages students: `admin/create-student-form.tsx` → `admin/actions.ts:createStudent` (bcrypt, insert users, returns generated password) ; `resetPassword` (new random pw, sessionVersion+1); `deleteStudent` (cascade); `admin/students/[id]/page.tsx` shows solves/heatmap (CF `fetchActivity`).
6. Daily cron: Vercel → `GET /api/cron/sync` (Bearer CRON_SECRET) → `syncAll(deadline)` → sequential `syncUser(force)`.

## 12. Risk zones (names only)
- Auth/session: `src/lib/session.ts`, `src/lib/auth.ts`, `src/app/login/actions.ts` (no middleware; per-page/action checks; no rate limit code).
- Admin actions: `src/app/(app)/admin/actions.ts`, `topics/[slug]/actions.ts` (ids from FormData via `Number()`), role gating in `(app)/admin/**`.
- Password handling/reset: `admin/actions.ts` (`generatePassword`, `resetPassword`, plaintext password returned to UI), `settings/actions.ts:changePassword`, `scripts/create-admin.ts`.
- Sync/cron endpoints: `api/sync/route.ts`, `api/cron/sync/route.ts`, `lib/sync.ts` (lock via `last_synced_at`, `force` param), admin page `after(syncAll)`.
- External fetch/SSRF-adjacent: `lib/judges/*`, `problem-info.ts:356` (fetches admin-provided URL host-checked in `problems.ts:parseProblemUrl`), HTML scraping in `atcoder.ts`.
- Handle verification logic (account/handle ownership): `settings/actions.ts`, `judges/*.checkVerification`, `handles` unique index.
- Markdown/HTML rendering: `components/markdown.tsx` (`rehype-raw` enabled, no sanitize plugin; used for `content/topics/*.md` and for DB `problem_translations.body`), `lib/remark-callouts.ts`, link component `a` (href passthrough).
- Translation data path: `components/translation-action.ts`, `translate-button.tsx`, table `problem_translations` (writer unknown/out-of-repo).
- PII: `users` (username, name, password_hash), `handles` (judge usernames), `solves`, admin student pages.
- Config/secrets: `.env.example`, `drizzle.config.ts`, `SESSION_SECRET`/`CRON_SECRET`/`DATABASE_URL`.
- No file upload, no email, no payments.

## 13. Content
- `content/course.yaml` parsed in `lib/course-parser.ts` (yaml + zod: parts→chapters→topics{slug,title} or single-topic chapter; kebab slug regex; duplicate slug throws).
- `content/topics/<slug>.md` (files starting `_` skipped): `lib/topic-parser.ts` uses gray-matter; frontmatter schema: `summary` (required string), `prerequisites` (string[]); other keys ignored. 12 topic files + `_template.md`. Loaded at runtime via `fs.readFileSync` in `lib/content.ts:getCourse` (React `cache`, per request); files bundled via `outputFileTracingIncludes`.
- Render: `components/markdown.tsx` → `react-markdown` with remark `[remarkGfm, remarkMath, remarkCallouts]`, rehype `[rehypeRaw, rehypeKatex, [rehypeHighlight, {detect:false, ignoreMissing:true}]]`. Raw HTML IS allowed (comment in code: "content is written only by admin"); no `rehype-sanitize` in deps. Custom components: `pre`→`CodeBlock` (client), `a` (adds target=_blank rel=noreferrer for hrefs starting `http`), `table` wrapper. KaTeX CSS imported in `src/app/layout.tsx`.
- Same `Markdown` component renders DB translation bodies (`translate-button.tsx`, lazy import).
- Content authoring rules: `docs/CONTENT_GUIDE.md`; validated by `scripts/check-content.ts`. Topic content is committed to git (deploy on push); problems and translations live in DB.
