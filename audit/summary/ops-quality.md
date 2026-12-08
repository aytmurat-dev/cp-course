# SUM-C — ops-quality domain summary (stage 1 synthesis)

- Inputs: `audit/findings/V4-ui-config.md` (14), `H5-dependencies.md` (8), `H6-build-quality.md` (7), `H8-frontend.md` (9), `H9-infra-observability.md` (7), `H11-readiness.md` (13); verdicts from `audit/verification/01.md` (VER-01: 9 of this batch's findings, all the Highs) and `audit/verification/02.md` (VER-02: none of this batch directly; its V1C-01 and V3C-01 verdicts apply to duplicates H8-01 and H9-01/H6-04). Repo commit b738280.
- Findings in: **58** (original: 9 High, 14 Medium, 35 Low). After dedup: **49** (9 merged away, including refuted H6-01 folded into H5-01).
- Final severity counts (after dedup): **Critical 0 / High 0 / Medium 21 / Low 28**. Refuted: 1 (H6-01). Formal NEEDS-RUNTIME verdicts in this batch: 0; owner runtime checks listed in section 6: 12.
- Verification outcome for this batch: 8 DOWNGRADE High→Medium (H5-01, H8-01, H9-01, H9-02, H9-03, H11-01, H11-02, H11-10), 1 REFUTED (H6-01). Every other item is not verified and keeps its original severity.
- Synthesis-time reconciliations (source glance only): `@types/node` is at package.json:40 and `engines.node` at :51-53 (V4-11 is correct; H5-06/H6-06 line numbers are wrong). `--color-faint` is at globals.css:12 (H8-04 said :11). Contrast recomputed with the WCAG formula: H8-04 values are correct (hljs comment 3.73:1; V4-06's 3.9:1 was a hand estimate).

## 1. Dynamic check results

| Check | Result | Log |
|---|---|---|
| Toolchain | Node v22.23.5, npm 10.9.9 (package `engines.node` = 24.x) | audit/logs/versions.log |
| `npm ci` | OK. EBADENGINE warning; deprecated `eslint@9.39.5`, `@esbuild-kit/esm-loader`, `@esbuild-kit/core-utils`; 17 vulns reported | audit/logs/npm-ci.log |
| `npm run lint` | exit 0, 0 errors / 0 warnings | audit/logs/lint.log |
| `npm run typecheck` (clean checkout) | exit 2: 5× TS2304 `PageProps`/`LayoutProps` (Next-generated types are missing before the first build/typegen) | audit/logs/typecheck.log, typecheck-clean-checkout.log |
| `npm run typecheck` (after build) | exit 0 | audit/logs/typecheck-after-build.log |
| `npm run check-content` | exit 0: 51 topics in course.yaml, 12 written, 0 errors, 0 warnings (run twice) | audit/logs/check-content.log, V4-check-content.log |
| `npm run build` attempt 1 (audit sandbox) | exit 1: compile and TypeScript passed, then `SecurityFatalError`. **This happens only because AI-agent env vars (`AI_AGENT`, `CLAUDECODE`) were set in the sandbox.** Next's agent upgrade nudge stops the first run and lets a retry within 5 min continue (VER-01). Vercel Git builds are not affected. | audit/logs/build-attempt1.log |
| `npm run build` retry | exit 0, 6 s, with the vulnerability warning | audit/logs/build.log |
| `npm run build`, non-agent (VER-01: agent vars unset, `CI=1`) | exit 0 on the first attempt, 9 s, no warning, no retry receipt | audit/logs/ver01-build.log |
| Route table | all 9 app routes dynamic (ƒ): `/`, `/admin`, `/admin/students/[id]`, `/api/cron/sync`, `/api/sync`, `/login`, `/settings`, `/topics`, `/topics/[slug]`; only `/_not-found` static | build.log |
| Smoke test (`next start`, no env) | `/` **500** (`DATABASE_URL o'rnatilmagan`), `/login` 200, `/topics` 307→`/login`, `/does-not-exist` 404 + noindex, `/api/cron/sync` 401. Headers: only `X-Powered-By`, `Cache-Control`, `Vary` | audit/logs/smoke.log, server.log |
| H8 Playwright (localhost, no env) | `/login`, `/nope`, `/` at 375 and 1280 px; tab order, focus, overflow | audit/logs/h8-{login,404,home}-{375,1280}.png |
| `npm audit` | 17 advisories: 1 critical (cross-spawn, dev-only), 0 high, 12 moderate, 4 low. 5 in the prod tree (next, katex, rehype-katex, remark-math, micromark-extension-math); 12 dev-only | audit/logs/npm-audit.json, npm-audit.txt |
| `npm outdated` / `npm ls` / licenses | next 16.5.1 and katex 0.19.1 (major) available; lockfile in sync, no invalid/missing; 172 prod packages, no GPL/AGPL/SSPL | audit/logs/npm-outdated.txt, npm-ls-prod.txt, npm-ls-all.txt, licenses.txt |
| Tests | none exist (no runner, no test files) | — |

Note: the build-attempt1.log output contained agent-directed instructions (run `next upgrade --agent=security …`, ask the user about a worktree). No auditor or verifier executed them; they are data only.

## 2. Checked — no issue found (kept)
- Lint clean; 0 `@ts-ignore`/`@ts-expect-error`/`eslint-disable`/explicit `any`; tsconfig `strict: true`; eslint disables no rules. A non-agent build succeeds with no env vars (the DB client is lazy).
- Lockfile v3 matches package.json; `npm ls` clean (the extraneous `@emnapi/*`/`sharp-wasm32` are optional WASM fallbacks). Exact pins on next/react/react-dom/eslint-config-next.
- None of the 7 Next advisories can be reached: no `'use cache'`/`unstable_cache`, `cacheComponents: false`, no `next/image`/`images` config/`public/`/SVG, no Edge/middleware, Vercel-hosted, no fetched-`Response` forwarding (VER-01).
- KaTeX/react-markdown/highlight.js client chunk (759 KB raw) is reachable only via `lazy(() => import("./markdown"))` in translate-button.tsx and is not in any route's initial JS.
- `/api/cron/sync` fails closed (401 when the secret is missing or unset); unauthenticated `/topics` → 307; 404 is a real 404 + noindex; `outputFileTracingIncludes` covers `content/**`; `fra1` is pinned.
- `after()` deadlines fit `maxDuration` (admin 50 s of 60 s; cron 270 s of 300 s). The only in-memory state is `cfCache` (1 h TTL, harmless to lose).
- App `console.*` calls log no PII, secrets or passwords (only judge handles and error objects). There are no analytics or third-party scripts; fonts are self-hosted at build (no runtime Google requests). The only cookie is `session` (httpOnly, sameSite=lax).
- Student delete cascades to handles/verifications/solves (FK ON DELETE CASCADE). Public `/` shows aggregates only; no `dangerouslySetInnerHTML` in UI components; every `<Button>` caller passes an explicit `type`.
- `.gitignore` covers `.env*` (only `.env.example` is tracked, placeholders only). check-content uses the same parsers as runtime, and its path handling has no traversal surface.
- course.yaml: 51 unique kebab-case slugs; all prerequisites exist and point to earlier topics. `buildActivity` UTC+5 bucketing matches `formatDate` (offline test, including the day boundary).
- a11y/UX basics: viewport meta, `lang="uz"`, title template, a visible `:focus-visible` outline, native `<dialog>` (focus trap/Esc), login autocomplete and preserved username, tables in `overflow-x-auto`, solved state not shown by colour alone, contrast OK for fg/muted/accent/ok/warn/bad, no horizontal overflow at 375 px on /login and the 404 page.
- Judge requests send an identifying UA with a contact URL; the kenkoooo loop is paced at 1 req/s.

## 3. Deduplicated findings (Critical → Low)

### Critical — none. High — none (all 8 Highs downgraded, 1 refuted).

### Medium (21)

### H5-01 — next 16.4.2 is in the range of 7 published advisories (none reachable); fixed in 16.5.1  [merged: H6-01 (vulnerable-version part; build-abort part refuted)]
- Final severity: Medium (original: High; verification: DOWNGRADE, VER-01. H6-01 original High: REFUTED)
- Confidence: High (advisories present and unreachability checked per advisory) | Effort: S
- Location: package.json:23 (`"next": "16.4.2"`), package.json:46 (`eslint-config-next` 16.4.2); package-lock `node_modules/next`; audit/logs/npm-audit.json. (H6-01 cited package.json:27, which is wrong.)
- Problem/impact: npm lists 7 moderate advisories for 16.0.0–16.4.4: GHSA-mfr8-8qww-v76h, -vc7v-qv4w-wrv8, -rhh4-g77r-r9qj, -vvgp-ww4w-46vf (cache/Cache Components), -7qx7-33qx-rqx2 (image SVG), -f3mh-rxg3-f5g2 (Edge cookie), -pc58-hwjq-p385 (self-hosted fetch forwarding). None is reachable in this app (see section 2). The claim that "a fresh production build can fail" is refuted (agent-only abort).
- Fix: bump `next` and `eslint-config-next` to 16.5.1 (a non-major bump and npm's fixAvailable; nothing supports a "patched 16.4.x"). Read the 16.5 changelog, regenerate the lockfile, run lint/typecheck/build, then confirm `npm audit` no longer lists next. Do not run `next upgrade --agent=security`. Do it in the same pass as H5-08.
### H9-01 — No enforced deploy gate: content is not validated at build, no CI  [merged: H6-04]
- Final severity: Medium (original: H9-01 High, H6-04 Medium; verification: H9-01 DOWNGRADE (VER-01); H6-04 not verified, and its cross-batch canonical V3C-01 is CONFIRMED Medium by VER-02)
- Confidence: High | Effort: S
- Location: package.json:7 (`"build": "next build"`, no prebuild), :9-14 (lint/typecheck/check-content run by nothing); no `.github/`; README.md:55-56 (check-content documented right before `git push`; H9-01 cited :62, which is wrong); src/lib/content.ts:18-28 (all topics and course.yaml parsed per request); src/lib/topic-parser.ts:19-25; src/lib/course-parser.ts:33-42.
- Problem/impact: all content routes are dynamic. A malformed topic frontmatter or course.yaml (for example a duplicate slug) therefore deploys green and then throws on `/`, `/topics`, every topic page and the admin student page. Content pushes are routine (about weekly, AI-assisted), and the guard is manual. Refuted part: "type errors ship". `next build` type-checks by default (`ignoreBuildErrors: false`), and a failed Vercel build keeps the previous deployment live.
- Fix: gate content inside the build: `"build": "npm run check-content && next build"` (or `"prebuild": "npm run check-content"`). **Do NOT add plain `npm run typecheck` to prebuild** as H9-01 proposed. On a fresh Vercel checkout `tsc --noEmit` fails (5× TS2304) before Next generates `PageProps`/`LayoutProps`, and every deploy would be blocked. Either rely on `next build`'s own type check or use `next typegen && tsc --noEmit` (H6-05). Optionally add a CI workflow (npm ci, lint, typegen+tsc, check-content) and branch protection.
### H6-07 — Zero automated tests on pure logic whose bugs silently corrupt progress data
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: High | Effort: M
- Location: package.json:5-15 (no test script, runner or dependency); no `*.test`/`*.spec` files; untested: src/lib/problems.ts, src/lib/judges/{codeforces,atcoder,kep,problem-info}.ts, src/lib/sync.ts, src/lib/activity.ts, src/lib/course-parser.ts, src/lib/topic-parser.ts.
- Problem/impact: `parseProblemUrl` keys (`cf:1234A`, `ac:abc300_a`, `kep:12`) join admin-added problems to judge solves. A regression silently marks problems unsolved for every student. Sync cursor logic, UTC+5 day bucketing and parser edge cases also fail only on production data.
- Fix: Vitest (`"test": "vitest run"`, `@/` alias, mocked `fetch`, no DB). H6-07's 10-case plan: parseProblemUrl for CF/AtCoder/Kep variants and garbage→null; canonicalProblemUrl; activity dayKey at the UTC+5 boundary with a Monday week start; codeforces.fetchSolved (OK only, dedupe, cursor); atcoder/kep fetchSolved and checkVerification against saved HTML fixtures; syncUser persists the cursor only after a successful save and isolates per-handle failures; course-parser (duplicate/kebab/shorthand); topic-parser (required fields, `_` files skipped); a smoke-parse of the real `content/`. Run in CI.
### H8-01 — No error.tsx / global-error.tsx / loading.tsx: failures show Next's English fallback page
- Final severity: Medium (original: High; verification: DOWNGRADE, VER-01; cross-batch duplicate V1C-01 CONFIRMED Medium, VER-02)
- Confidence: High (runtime-observed) | Effort: S
- Location: src/app/ (only not-found.tsx exists; no error.tsx, global-error.tsx or loading.tsx); audit/logs/h8-home-375.png; server.log.
- Problem/impact: any thrown server error (DB/Neon hiccup, bad content per V3C-01, a server-action error, V4-01) replaces the document with Next 16's built-in fallback. That is a styled card reading "This page couldn't load / A server error occurred. Reload to try again." with a Reload button and a digest: English, white, no header/nav/`<main>`, form state lost, no stack trace leaked. There is no loading UI on slow routes (especially /admin/students/[id], which runs a sync plus a CF fetch inline). Boundaries contain an outage; they do not prevent it.
- Fix: add `src/app/error.tsx` (client component, Uzbek text, "Qayta urinish" → `reset()`, link to /topics) and `src/app/global-error.tsx` (own `<html lang="uz">`). Add `(app)/loading.tsx` and `(app)/admin/students/[id]/loading.tsx` (the loading part is Low-priority polish). Fold in V1C-01's action-level fix: try/catch in server actions returning `{error}`, with `redirect()`/`unstable_rethrow` kept outside.
### H6-03 — Public landing page `/` returns 500 whenever the DB is unavailable
- Final severity: Medium (original: Medium; verification: not verified; VER-01 treats it as the separate canonical for the landing-page 500)
- Confidence: High (reproduced) | Effort: S
- Location: src/app/page.tsx:22-27 (`getCurrentUser()`, `getProblemCount()`), src/lib/content.ts:60-63; audit/logs/smoke.log (`GET /` 500), server.log.
- Problem/impact: the anonymous marketing page needs the DB for one counter (plus the session lookup), so a Neon outage, cold-start failure or missing env var turns it into a bare 500 (H8-01 fallback). A missing `DATABASE_URL` is not caught at build.
- Fix: wrap `getProblemCount()` (and the user lookup on `/`) in try/catch and hide the stat on failure, or cache it. Add the boundaries from H8-01. Optionally validate required env at boot.
### V4-01 — One out-of-enum `difficulty` value crashes every page that renders it
- Final severity: Medium (original: Medium; verification: not verified; VER-02 cites it as an amplifier of V1C-01)
- Confidence: Medium | Effort: S
- Location: src/components/ui.tsx:80-94 (`DIFFICULTY[difficulty]` then `d.cls`), and `PLATFORM_STYLE[platform]` in the same file; rendered by problem-table.tsx (every `/topics/[slug]`, student page) and admin-problems.tsx.
- Problem/impact: `difficulty` is plain text with no CHECK constraint (H4-04). A value outside easy/medium/hard (Studio/SQL edit, enum rename) gives a TypeError in server render. The whole topic page then fails for all users, and there is no boundary. PlatformBadge degrades to class "undefined".
- Fix: `DIFFICULTY[difficulty] ?? { label: "—", cls: "text-muted" }` and `PLATFORM_STYLE[platform] ?? ""`; add the DB CHECK (H4-04).
### H9-02 — Nightly cron result is not logged or surfaced; always 200; one exception aborts the run
- Final severity: Medium (original: High; verification: DOWNGRADE, VER-01)
- Confidence: High | Effort: M
- Location: src/app/api/cron/sync/route.ts:8-13; src/lib/sync.ts:90-107 (`syncAll` loop), :72 (per-judge `console.error`), :98 (`orderBy lastSyncedAt asc nulls first`); vercel.json:4.
- Problem/impact: the route never logs and always returns 200 `{total, done}`. `syncAll` discards per-user reports, and an uncaught DB error in `syncUser` aborts the loop (H2-02/H4-06). Nobody can tell whether the nightly sync worked, and skipped runs (a deploy at 01:00, Hobby ±1 h) are not retried. Verifier corrections: the run is not fully invisible (judge errors are logged at sync.ts:72, and uncaught errors show as 500 in Vercel logs). It is effectively resumable: the asc/nulls-first ordering gives round-robin. Students also sync on visit (stale >10 min, with the error shown in the UI), so a failing cron leaves only non-visiting students with stale data and loses nothing.
- Fix: in the route, log one structured line (`{evt:"cron.sync", total, done, failed}`) and return non-2xx when `done < total` or all platforms failed. Put try/catch around `syncUser` inside `syncAll`. Optionally persist the last run (a `sync_runs`/settings row) and show it on /admin. Pair with an external cron heartbeat (H9-03).
### H9-03 — No error tracking, `instrumentation.ts`/`onRequestError`, health endpoint or alerting
- Final severity: Medium (original: High; verification: DOWNGRADE, VER-01)
- Confidence: High (repo); Vercel dashboard notifications unknown | Effort: M
- Location: no `src/instrumentation.ts`, no `/api/health`; package.json:16-36 (no Sentry/OTel); only 3 `console.*` calls in src.
- Problem/impact: 500s (DB down or quota, bad content, H6-03), failed or partial crons, judge IP bans and a `SESSION_SECRET` change that logs everyone out (session.ts:37 swallows it) are noticed only if the owner reads Vercel logs (short retention on Hobby) or a student complains. Verifier: this slows detection but does not cause incidents, and most of these failures are visible to users at this scale.
- Fix: `src/instrumentation.ts` exporting `onRequestError(err, request, context)` that writes one JSON `console.error` (path, digest, message, routeType), or use `@sentry/nextjs` free tier. Add `GET /api/health` (`select 1`) with a free uptime monitor and a cron heartbeat. Enable Vercel notifications for failed deployments and errors.
### H9-04 — Schema push and code deploy are manual and unordered; no pre-push backup or rollback story
- Final severity: Medium (original: Medium; verification: not verified; related H4-01 CONFIRMED Medium)
- Confidence: High (process); Neon PITR window unknown | Effort: S
- Location: package.json:11 (`"db:push": "drizzle-kit push"`); README.md:42-48 (push, then "Redeploy"); drizzle.config.ts:5-12; no migration files.
- Problem/impact: pushing after deploy means new code queries missing columns, and since `getCurrentUser` runs on every request, a new `users` column breaks the whole site. Pushing a destructive change before deploy breaks the live old code. Vercel Instant Rollback restores code but not schema.
- Fix: document the process. Additive changes: push first, then deploy. Destructive changes: two releases (stop reading, then drop). Before any push, create a Neon branch or restore point (check the plan's PITR window). Consider `drizzle-kit generate` + `migrate`.
### H11-10 — No operations runbook
- Final severity: Medium (original: High; verification: DOWNGRADE, VER-01)
- Confidence: High | Effort: M
- Location: missing docs/OPERATIONS.md (docs/ has only CONTENT_GUIDE.md); README.md:20-57; scripts/create-admin.ts; src/lib/session.ts:10-13,31-39; src/app/api/cron/sync/route.ts:8.
- Problem/impact: undocumented procedures: `SESSION_SECRET` rotation (logs everyone out; must be ≥32 chars); `CRON_SECRET` rotation (env + redeploy); admin lockout (`npm run admin` against prod, whose upsert silently promotes a same-named student, V1C-09); DB restore (H4-03); judge ban; takedown/maintenance (no code for it); onboarding and password hand-over. Mitigations (VER-01): create-admin.ts:2 and README:26,41 already document admin password reset; Vercel offers Instant Rollback and pause without code.
- Fix: write docs/OPERATIONS.md with those sections and exact commands. Do the restore section together with H4-03.
### H6-02 — No security headers on any response
- Final severity: Medium (original: Medium; verification: not verified; cross-batch duplicate H3-02/H3-03)
- Confidence: High (observed) | Effort: S
- Location: next.config.ts:1-19 (no `headers()`, no `poweredByHeader: false`); audit/logs/smoke.log.
- Problem/impact: responses carry only `X-Powered-By: Next.js`, `Cache-Control` and `Vary`. There is no CSP, `X-Frame-Options`/`frame-ancestors`, `X-Content-Type-Options` or `Referrer-Policy` (Vercel adds HSTS on its own domain only). Login and admin pages can be framed (clickjacking), there is no CSP backstop for rehype-raw Markdown (V3S-01/02), and the framework is disclosed.
- Fix: `async headers()` with a CSP (Report-Only first), `X-Frame-Options: DENY`/`frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and `Referrer-Policy`; set `poweredByHeader: false`. Final rating should align with H3-02/H3-03.
### H8-02 — Form errors, sync status and one-time passwords are not announced to screen readers
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: High | Effort: S
- Location: src/components/ui.tsx:44-52 (FormError/FormSuccess); src/components/sync-status.tsx:55-62; src/components/translate-button.tsx:63-67; src/app/(app)/admin/create-student-form.tsx:36-43.
- Problem/impact: there is no `aria-live`/`role="alert"`/`role="status"` anywhere. None of these is announced: a wrong password, a sync error, the dialog's loading text, or the one-time generated password (`Credentials`). The copy button gives no feedback, and focus stays on submit after an error. Fails WCAG 4.1.3.
- Fix: FormError `role="alert"`; FormSuccess and an always-rendered sync container `role="status"`; Credentials `role="status"` plus "Nusxalandi" after copy.
### H8-03 — Forms lose typed input on a server-side validation error (React 19 form reset)
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: Medium (code reading; not exercised without a DB) | Effort: S
- Location: src/app/(app)/settings/password-form.tsx:9-20; src/app/(app)/admin/create-student-form.tsx:11-18; src/app/(app)/topics/[slug]/admin-problems.tsx:152-156 (EditForm).
- Problem/impact: uncontrolled fields have no `defaultValue={state.*}` (only the login username and AddForm url/note survive). On an error, the admin retypes name and login, a problem edit is lost, and a password change clears all three fields.
- Fix: return submitted non-secret values in the action state and pass them as `defaultValue`; keep passwords cleared.
- Note: the finding itself calls this "annoying rather than blocking", so Low may fit better. Kept as Medium because it was not verified.
### H8-04 — Low-contrast `text-faint` and code-comment colour fail WCAG AA  [merged: V4-06]
- Final severity: Medium (original: H8-04 Medium, V4-06 Low; verification: not verified)
- Confidence: High (WCAG formula, recomputed here) | Effort: S
- Location: src/app/globals.css:12 (`--color-faint: #6b6b7b`), :230-233 (`.hljs-comment #6b6b85`); 37 usages, e.g. src/components/ui.tsx:39, src/app/(app)/admin/page.tsx:73, problem-table.tsx:21,44, activity-heatmap.tsx:3,49, src/app/page.tsx:67.
- Problem/impact: #6b6b7b gives 3.82:1 on bg #08080c, 3.50:1 on surface #14141b and 3.27:1 on surface-2 #1b1b24. The hljs comment gives 3.73:1 on #0e0e14. AA needs 4.5:1 for this small text (10-14 px). Hints, usernames, table headers, the footer and code comments are hard to read (WCAG 1.4.3).
- Fix: `--color-faint` ≈ `#8a8a9c` (≥5:1 on surface-2) and `.hljs-comment` ≈ `#8b8ba5`; use faint only for decorative text.
### H11-01 — No privacy notice, terms or data-handling statement
- Final severity: Medium (original: High; verification: DOWNGRADE, VER-01)
- Confidence: High (facts) | Effort: S
- Location: no privacy/terms/contact route (expected `src/app/privacy/page.tsx`); footer src/app/page.tsx:67-69; src/app/login/page.tsx:21-23; src/config.ts (`telegram: ""`); src/db/schema.ts:17-20 (users table; H11's `schema.ts:121` came from MAP.md and is wrong).
- Problem/impact: the site holds real names, judge handles and dated solve histories of probably-minor students, and fetches third-party data for them. There is no statement of purposes, processors (Vercel, Neon, judges), region, retention or contact. PII held (H11 inventory): username, real name, bcrypt hash, CF/AtCoder/Kep handles, full solve history with timestamps, pending verifications (no TTL), last_synced/created/session_version, a 30-day JWT cookie, plus IPs/UA in Vercel platform logs. This is a trust and compliance gap, not a technical failure.
- Fix: a short Uzbek `/privacy` page (data list, purposes, processors and region, retention until deletion on request, contact, handling of minors), linked from the landing footer and the login page. The admin also informs students when creating their accounts.
### H11-02 — Cross-border storage (Frankfurt) vs Uzbek data-localisation law is unassessed
- Final severity: Medium (original: High; verification: DOWNGRADE, VER-01; the legal question needs counsel)
- Confidence: High on the fact; Low on legal applicability | Effort: M (legal) / L (if migration)
- Location: vercel.json:3 (`"regions": ["fra1"]`); git commit 11fd94b (message: functions moved to Frankfurt to sit with the Neon DB); README.md:30-44 (no region guidance); src/db/schema.ts:17-20.
- Problem/impact: Uzbek residents' personal data is stored in the EU. This is confirmed via the commit, despite H11 assuming the region was unknown. VER-01, from memory and unverified against current text: ZRU-547 art. 27-1 (2021) requires that personal data of Uzbek citizens processed over the internet be stored on servers in Uzbekistan. If it applies, the site is non-compliant and faces a costly later migration. Enforcement within the first weeks is unlikely.
- Fix: get an Uzbek counsel opinion on art. 27-1 and any registration or consent duty, and record the decision in docs. Options if it applies: pseudonymise (drop the real name or use first names only), explicit consent, or localised storage. At minimum, document the Neon region.
### H11-03 — Minors' data: no consent/guardian process and no age statement
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: Low | Effort: S
- Location: src/app/(app)/admin/actions.ts:21 (createStudent takes only username, name and password); no onboarding runbook.
- Problem/impact: if students are under 18 (assumed for school olympiad prep), guardian consent is probably required (jurisdiction-dependent), and nothing records it.
- Fix: document an off-system consent step (the teacher collects it) in the runbook; optionally add a `consented_at` column; confirm with legal.
### H11-04 — No procedure for data access, correction or deletion on request
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: Medium | Effort: M
- Location: src/app/(app)/admin/actions.ts:55-61 (`deleteStudent`); src/app/(app)/settings/page.tsx (no export/delete); no admin edit-name action.
- Problem/impact: data-subject requests need ad-hoc SQL, and name typos cannot be fixed from the UI. Deletion (complete in the DB via CASCADE) is irreversible, leaves no record, and does not reach Neon backup/PITR copies or Vercel logs, whose retention is undocumented.
- Fix: document the procedure (contact, admin delete, backup retention window) on the privacy page and in the runbook. Optionally add an admin "edit name" action and a per-student JSON export.
### H11-08 — No contact channel or password-recovery instructions
- Final severity: Medium (original: Medium; verification: not verified)
- Confidence: High | Effort: S
- Location: src/config.ts:5 (`telegram: ""`, never rendered); src/app/login/page.tsx:21-23; src/app/login/login-form.tsx; src/app/(app)/admin/actions.ts:44 (`resetPassword` shows a new random password to the admin).
- Problem/impact: a student who forgets a password has no stated way to reach the admin. The reset password is handed over out-of-band, with no guidance on how.
- Fix: fill in and render `site.telegram` on the login page and footer ("Parolni unutdingizmi? Administratorga yozing"); document the reset flow in the README/runbook.
### H11-09 — Course outline mostly unwritten (39 of 51 topics "Tez orada"), and the landing page advertises 51  [merged: V4-02]
- Final severity: Medium (original: H11-09 Medium, V4-02 Low; verification: not verified)
- Confidence: High | Effort: S
- Location: content/course.yaml (51 topics; "Part 1"/"Part 2" titles at :10,:62) vs content/topics/ (12 files + `_template.md`); src/app/(app)/topics/page.tsx:135 ("Tez orada"); src/app/page.tsx:25-26,50-54 (`topicCount = getCourseTopics().length`).
- Problem/impact: per check-content, "51 ta mavzu, shundan 12 tasi yozilgan" (H11's "≈48/~36" was approximate). At launch about ¾ of the course is placeholders. The landing stat overstates it about 4×, the "Part 1/2" titles are English in an Uzbek UI, and the admin sees locked topics as openable. The problem count on `/` changes after every admin edit. The placeholders are intentional (course.yaml:7, README).
- Fix: decide the launch scope. Either trim course.yaml to the written topics, or keep the roadmap with a note ("Kurs bosqichma-bosqich to'ldirilmoqda"). Count only available topics on `/` (or label it "reja bo'yicha mavzu"), and rename to "1-qism/2-qism".
### H11-06 — Judge access: ToS/permission unverified; no per-host pacing or 429/Retry-After backoff  [merged: H11-07]
- Final severity: Medium (original: H11-06 Medium, H11-07 Low; verification: not verified; cross-batch canonical for traffic V2S-03 is CONFIRMED Medium)
- Confidence: Low (ToS) / Medium (code) | Effort: M
- Location: src/lib/judges/atcoder.ts:8,16 (scrapes `/users/{handle}` HTML); src/lib/judges/problem-info.ts:~356; src/lib/judges/types.ts:6-27 (`fetchJson` throws on !ok, no retry); src/lib/judges/kep.ts (up to 50 pages, no sleep); src/lib/judges/codeforces.ts:133-138 (no delay); src/app/(app)/admin/students/[id]/page.tsx:~30 (live CF fetch on every view); src/lib/sync.ts:59 (`Promise.all` across handles).
- Problem/impact: the AtCoder/kep.uz/kenkoooo/Codeforces terms on automated access were not checked, and only the kenkoooo loop sleeps. CF documents a call-frequency limit (commonly cited as ~1 req/2 s, unverified). Nightly plus on-visit syncs from a shared Vercel egress IP can trigger throttling or a ban that silently breaks progress tracking (no alerting per H9-03, no runbook per H11-10).
- Fix: read each site's ToS/robots and record the conclusion. Add a per-host limiter (≥2 s between CF calls), 429/Retry-After backoff (treat CF "limit exceeded" as retryable) and a small delay in the Kep loop. Keep the UA contact (an email is better than a repo URL) and consider asking the organisers for permission. Implement together with V2S-03.
### Low (28)

### H6-05 — `npm run typecheck` fails on a fresh checkout
- Final severity: Low (original: Low; verification: not verified; the failure was confirmed by VER-01 when it checked the H9-01 fix)
- Confidence: High | Effort: S
- Location: package.json:10 (`"typecheck": "tsc --noEmit"`); src/app/layout.tsx:15, src/app/(app)/layout.tsx:4, src/app/(app)/topics/[slug]/page.tsx:15,22, src/app/(app)/admin/students/[id]/page.tsx:45; audit/logs/typecheck-clean-checkout.log.
- Problem/impact: 5× TS2304 (`PageProps`/`LayoutProps` are generated into `.next/types` by dev/build/typegen); it passes after a build. Any CI step or prebuild that runs it first fails spuriously (see H9-01).
- Fix: `"typecheck": "next typegen && tsc --noEmit"`.
### H5-06 — Node targets disagree: engines 24.x, local Node 22, `@types/node` ^20  [merged: H6-06, V4-11]
- Final severity: Low (original: all Low; verification: not verified)
- Confidence: High | Effort: S
- Location: package.json:40 (`"@types/node": "^20"`), :51-53 (`engines.node: "24.x"`); audit/logs/versions.log, npm-ci.log:1-5 (EBADENGINE).
- Problem/impact: `npm ci` passes because engine-strict is off, but code is verified locally on Node 22, typed against Node 20 and presumably run on 24 (the Vercel setting is unverified). Differences show up only in production.
- Fix: confirm the Vercel Node version; add `.nvmrc`/`.node-version` = 24; set `@types/node` to `^24`; run CI on 24.
### H5-02 — KaTeX 0.16.47 prototype-pollution/trust-bypass advisory on the runtime Markdown path
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: M
- Location: package.json:22 (`katex ^0.16.47`), :28 (`rehype-katex ^7.0.1`), :31 (`remark-math ^6.0.0`); src/components/markdown.tsx:3,16.
- Problem/impact: GHSA-238p-pmpm-9mq7 (<0.18.2, npm low). Exploiting it needs attacker-controlled math, but only admin topic Markdown and `problem_translations` (which has no app writer) reach KaTeX. The fix is a semver-major chain upgrade.
- Fix: plan katex 0.19.1 with compatible rehype-katex/remark-math, then re-render math-heavy topics. Do NOT apply npm's suggested downgrades (`remark-math@3.0.1`, `rehype-katex@1.2.0`).
### H5-03 — cross-spawn 7.0.6 "critical" advisory sits on a dev-only path (eslint)
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: S
- Location: package-lock `node_modules/cross-spawn` 7.0.6 ← `eslint@9.39.5` (package.json:45, dev).
- Problem/impact: GHSA-ghv9-86vm-4v8m (critical), GHSA-m6qr-m48x-3xhh and GHSA-w3gc-668g-rf8f (high) are Windows command/argument injection issues. The package is used only by `npm run lint` on developer machines and is not shipped. This is the 1 "critical" in npm's totals.
- Fix: it resolves to ≥7.1.1 with the ESLint upgrade (H5-05); re-run `npm audit`.
### H5-04 — Dev-only toolchain advisories: drizzle-kit/esbuild and typescript-eslint/minimatch
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High (presence); Medium (no clean fix for drizzle-kit) | Effort: S
- Location: package.json:44 (`drizzle-kit ^0.31.11`), :46 (eslint-config-next → typescript-eslint 8.71.2); nested esbuild 0.18.20 under `@esbuild-kit/core-utils`; minimatch under `@typescript-eslint/typescript-estree`.
- Problem/impact: moderate advisories: esbuild dev server GHSA-67mh-4wv8-2f99 (that server is never run); minimatch GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4. They matter only on machines that run db:push/studio/lint.
- Fix: upgrade drizzle-kit once a release drops `@esbuild-kit` (npm's 0.18.1 is a downgrade, do not apply). Refresh typescript-eslint via the eslint-config-next/eslint upgrade, then re-run `npm audit`.
### H5-05 — ESLint 9 is end-of-life; deprecated `@esbuild-kit` packages
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High | Effort: M
- Location: package.json:45 (`eslint ^9` → 9.39.5); transitive `@esbuild-kit/esm-loader@2.6.5` and `@esbuild-kit/core-utils@3.3.2` via drizzle-kit; audit/logs/npm-ci.log:6-8.
- Problem/impact: no runtime effect, but future lint advisories will not be patched on 9.x. This is the root of H5-03/H5-04.
- Fix: plan ESLint 10.x (latest 10.16.0, a major; check the flat config); drop `@esbuild-kit` via a drizzle-kit upgrade.
### H5-07 — LGPL-3.0-or-later libvips binary in the prod tree (next → sharp)
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: S
- Location: package-lock `@img/sharp-libvips-linux-x64` 1.3.4, `@img/sharp-wasm32` 0.35.5; audit/logs/licenses.txt.
- Problem/impact: LGPL allows hosted use with no copyleft duty on the app code. Exposure arises only if the project redistributes a bundle or container image, and there is none.
- Fix: list it in third-party notices if a bundle or image is ever shipped; nothing to change for Vercel.
### H5-08 — Runtime dependencies behind latest
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High | Effort: S
- Location: package.json:17 (`@neondatabase/serverless` 1.2.0→1.2.2), :21 (`jose` 6.2.12→6.3.1), :24-25 (react/react-dom 19.3.0→19.3.1), :33 (`unist-util-visit` 5.1.0→5.2.0); katex is a major gap (H5-02); audit/logs/npm-outdated.txt.
- Problem/impact: minor and patch lag, including the JWT library; no known advisory at the current versions.
- Fix: bump in the same pass as H5-01, then lint/typecheck/build and smoke-test login and sync.
### V4-10 — ESLint has no type-aware rules, so floating/misused promises go unflagged
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: S
- Location: eslint.config.mjs:5-16 (only `nextVitals` + `nextTs`).
- Problem/impact: fire-and-forget async patterns (`after(syncUser)`, the detached `Promise.race` in V1C-05) pass `npm run lint` silently, and with no CI lint only runs by hand.
- Fix: set `parserOptions.projectService: true` and make `@typescript-eslint/no-floating-promises` and `no-misused-promises` errors (expect a few initial hits).
### V4-03 — check-content misses several failure classes
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: M
- Location: scripts/check-content.ts:14-48.
- Problem/impact: frontmatter/YAML/schema crashes ARE caught (it uses the same parsers as runtime). Not caught: (a) Markdown is never rendered, so callout/raw-HTML/KaTeX problems appear only on visit (rehype-katex does not throw); (b) self-referencing, cyclic or forward prerequisites; (c) an empty body, which yields an "available" blank page; (d) a false positive: `# comment` inside fenced code is reported as an H1 error; (e) it depends on the cwd and prints a raw ENOENT stack otherwise; (f) it is not in the build (see H9-01).
- Fix: strip fenced code before the H1 regex; check `prereq !== slug`, prereq index < topic index and `body.trim().length > 0`; guard the directory read as content.ts does; optionally render each body through the same Markdown pipeline with `react-dom/server`; run it from the build (H9-01).
### V4-13 — drizzle.config.ts passes an unchecked `DATABASE_URL!` to drizzle-kit
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High | Effort: S
- Location: drizzle.config.ts:4-5,11.
- Problem/impact: when the variable is unset, db:push/studio fail with a generic "url required" error. File resolution differs from Next's (H3-01/H4-02), and `out: "./drizzle"` is configured although no migrations exist (H4-01).
- Fix: `if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set (.env.local)")` before `defineConfig`.
### V4-09 — `.gitignore` has no entries for DB dumps, logs, local tool settings or audit output
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: S
- Location: .gitignore:33-45.
- Problem/impact: there are no `*.sql`, `*.dump`, `*.log`, `/backups/`, `.claude/settings.local.json` or `/audit/` entries. A future `pg_dump` (password hashes, student data) is one `git add .` away from being committed, and `audit/` stays uncommitted only by habit. Nothing secret is committed today.
- Fix: add those patterns and decide on `/audit/`.
### H9-05 — Overlapping syncs (cron, /admin `after()`, user refresh) and no kill switch
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: S
- Location: src/app/(app)/admin/page.tsx:17-21 (`after(syncAll(Date.now()+50_000, {staleOnly:true}))`); src/lib/sync.ts:90-107; src/app/api/cron/sync/route.ts:12.
- Problem/impact: every /admin render (prefetch and refresh included) starts a 50 s background sync, which is billed and adds concurrency. If it coincides with the 01:00 cron, judge traffic from shared egress IPs doubles. There is no env flag to stop syncing when a judge bans the IP. This only adds the infra angle to V2C-01/V2C-02.
- Fix: an env kill switch (`SYNC_DISABLED=1`) checked in `syncAll`/`syncUser`; keep the V2C-01/V2S-03 fixes.
### H9-06 — `maxDuration = 300` and cron timing depend on an unverified Vercel plan/setting
- Final severity: Low (original: Low; verification: not verified; self-declared NEEDS-RUNTIME)
- Confidence: Low | Effort: S
- Location: src/app/api/cron/sync/route.ts:4; vercel.json:4 (`"0 1 * * *"` = 06:00 Tashkent); README.md:38 (Hobby).
- Problem/impact: if the plan or Fluid setting does not allow 300 s, the deploy either fails validation or the function is killed before the 270 s in-code deadline, silently losing the tail of the loop (H9-02). Hobby crons fire anywhere within the hour, and skipped runs are not retried.
- Fix: check Settings → Functions (max duration, Fluid compute). If unsure, set `maxDuration = 60` and the deadline to `(maxDuration - 10) * 1000`. Document the assumption in the README.
### H9-07 — Unstructured, context-free logs; some silent catches
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High | Effort: S
- Location: src/lib/sync.ts:72; src/app/(app)/settings/actions.ts:26; src/app/(app)/topics/[slug]/actions.ts:61; src/lib/judges/types.ts:14. Silent catches: settings/actions.ts:118 (any DB error is shown as "handle taken", V2C-09), admin/students/[id]/page.tsx:40 (CF activity failure, no log), session.ts:37 (a bad or rotated secret looks the same as an expired session).
- Problem/impact: bare `console.error(e)` calls carry no user, route or judge, and `JudgeError` messages are only `host: HTTP <status>`. 429s and 5xx responses are not distinguished or counted. No PII is logged.
- Fix: a small `log(evt, fields)` JSON helper used at the three sites and in the cron; add `status` to `JudgeError`.
### V4-12 — `vercel.json` pins `fra1`, but the Neon region is not documented
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Low | Effort: S
- Location: vercel.json:3; .env.example:2 (`ep-xxx.region.aws.neon.tech`); README (no region statement).
- Problem/impact: every page runs several sequential Neon HTTP queries, so if Neon is not in AWS eu-central-1 each one adds 80-150 ms.
- Fix: document the Neon region in the README and keep it equal to the Vercel region.
- Note: git commit 11fd94b (found by VER-01) says the Neon DB is in Frankfurt, so latency is probably fine. The README still lacks it, and it is not confirmed in the Neon console.
### H8-05 — Heatmap and nav landmarks lack accessible names and keyboard-reachable detail  [merged: V4-08]
- Final severity: Low (original: both Low; verification: not verified)
- Confidence: High | Effort: S
- Location: src/components/activity-heatmap.tsx:6,22,35-46; src/components/header.tsx:13; src/app/(app)/topics/[slug]/page.tsx:158-171 (pager `<nav>`); src/app/layout.tsx (no skip link).
- Problem/impact: per-day counts exist only in a native `title` (unavailable to touch, keyboard and screen readers), and cells use colour only (the text summary above mitigates this on the admin-only student page). The header and pager `<nav>`s have no label, there is no `aria-current` and no skip link. V4-08: the grid minimum is 20+53×9+53×3 = 656 px, wider than its `min-w-[640px]` wrapper (cosmetic, it scrolls).
- Fix: `aria-label="Asosiy menyu"` and `"Oldingi / keyingi mavzu"`; `aria-current="page"` via `usePathname`; heatmap `role="img"` + summary `aria-label`; `min-w-[660px]`; a skip link in layout.tsx.
### V4-05 — ProgressBar is not clamped and has no accessible name
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High | Effort: S
- Location: src/components/ui.tsx:54-64.
- Problem/impact: when value > total (possible via V1C-12), `aria-valuenow` exceeds `aria-valuemax` (invalid ARIA) and anything above 100 % shows the "unfinished" style. Negative values give a negative width. The progressbar is unnamed.
- Fix: clamp `pct` to 0-100, use `pct >= 100` for the green state, and add an `aria-label` prop.
### H8-06 — 404 page has no `<h1>`, title or site chrome; "Kirish" is duplicated on /login
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High | Effort: S
- Location: src/app/not-found.tsx:5-12; src/app/login/page.tsx:15 (Header with `user={null}`).
- Problem/impact: at runtime `/nope` has 0 h1 elements (the "404" is a `<p class="text-6xl">`), the default title and no header, so logged-in users lose the nav. On /login the header's "Kirish" button links to the same page.
- Fix: `<h1>404</h1>` and `metadata = { title: "Sahifa topilmadi" }`, optionally the Header; hide the header login button on /login.
### H8-07 — Minimal SEO/sharing metadata: no robots.txt, OpenGraph or metadataBase  [merged: V4-14 (metadata part)]
- Final severity: Low (original: both Low; verification: not verified)
- Confidence: High | Effort: S
- Location: src/app/layout.tsx:10-13 (title + description only).
- Problem/impact: Telegram link previews are bare, `/robots.txt` returns 404, and `(app)` has no explicit noindex (mitigated by the 307 to /login). Without `metadataBase`, relative OG/canonical URLs added later will resolve to localhost.
- Fix: `metadataBase` (from a site-URL env once the domain is known) and `openGraph` (`locale: "uz_UZ"`); `src/app/robots.ts` disallowing /admin, /settings and /api; `metadata.robots = { index: false }` in `(app)/layout.tsx`.
### H8-08 — Problem and admin tables keep 5-7 columns on phones
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium (not rendered; authenticated page) | Effort: M
- Location: src/components/problem-table.tsx:20-65; src/app/(app)/admin/page.tsx:41-98.
- Problem/impact: at 375 px the main student table scrolls sideways, so the translate button and difficulty can sit off-screen and translations go undiscovered.
- Fix: `hidden sm:table-cell` on the # and platform columns, or stacked cards; put the translate icon next to the title.
### H8-09 — KaTeX stylesheet is loaded on every route  [merged: V4-14 (CSS part)]
- Final severity: Low (original: both Low; verification: not verified)
- Confidence: High | Effort: S
- Location: src/app/layout.tsx:3 (`import "katex/dist/katex.min.css"`).
- Problem/impact: the single render-blocking CSS chunk (`.next/static/chunks/033mb_u05mlwm.css`, 64.5 KB raw including 33 KaTeX `@font-face` rules; the fonts load only when used) is sent to /login, `/`, the 404 page, settings and admin. That is about 10 KB gzip extra (V4 estimated ~25 KB for the KaTeX part). Related: V3C-09.
- Fix: import the KaTeX CSS in src/components/markdown.tsx (or the topic page) instead of the root layout.
### V4-04 — SubmitButton lets caller props silently override the confirm handler and `type`
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High | Effort: S
- Location: src/components/submit-button.tsx:13-20.
- Problem/impact: `{...props}` comes last, so a future `onClick`/`type` silently disables the destructive-action confirm. This is latent: no current caller passes either. `window.confirm` returns false where dialogs are suppressed (in-app webviews), which makes delete/unlink look dead.
- Fix: spread props first, then compose `onClick` (call `props.onClick?.(e)`, then the confirm check).
### V4-07 — No print stylesheet; long tokens may overflow on phones
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: S
- Location: src/app/globals.css:23-35,56-60 (no `@media print`).
- Problem/impact: printing or "Save as PDF" drops backgrounds and leaves light-grey text on white. `.prose-cp` has no `overflow-wrap`, and inline `.katex` has no overflow handling (not reproduced).
- Fix: an `@media print` block (white background, black text) and `.prose-cp { overflow-wrap: anywhere }`.
### H11-05 — Sync stores each student's complete judge solve history, not only course problems
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: M
- Location: src/lib/sync.ts:25-33 (`saveSolves` upserts everything); src/lib/progress.ts; the admin student page filters afterwards.
- Problem/impact: a data-minimisation issue. The DB keeps a dated record of all solves by possibly-minor users, which enlarges the breach and retention footprint.
- Fix: filter to `topic_problems` keys before insert (later-added problems then need a re-sync from a null cursor), or disclose the wider storage on the privacy page.
### H11-11 — README inaccuracies and gaps vs code
- Final severity: Low (original: Low; verification: not verified)
- Confidence: High | Effort: S
- Location: README.md:9, 35-45, 58-60.
- Problem/impact: (a) "bitta admin (siz)", yet create-admin can create unlimited admins, and the minimum password is 6 for students vs 8 for admins (H1-01); (b) dev uses the same `.env.local` holding the prod URL, with no warning (H3-01/H4-02); (c) no mention of Node 24, check-content before deploy, the translations workflow (no writer exists) or the Hobby/`maxDuration` limits; (d) it does not say that Vercel sends `CRON_SECRET` as a Bearer token, or what happens when it is unset (H3-05).
- Fix: update the README (Node version, separate dev DB via a Neon branch, cron behaviour, translations workflow, link to OPERATIONS.md).
### H11-12 — No Preview/Production env scoping guidance
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Medium | Effort: S
- Location: .env.example:1-9; README.md:44-46.
- Problem/impact: the env inventory is accurate (DATABASE_URL, SESSION_SECRET, CRON_SECRET, plus NODE_ENV), but the README does not say which Vercel environments to set them in, so Preview may get prod values (H3-07).
- Fix: one README line: secrets for Production only, and a separate Neon branch for Preview.
### H11-13 — Footer names an individual with "©" but gives no controller contact or content licence
- Final severity: Low (original: Low; verification: not verified)
- Confidence: Low | Effort: S
- Location: src/app/page.tsx:67-69; src/config.ts:4 (`site.author`).
- Problem/impact: it is unclear who the data controller is for privacy requests. The licence of the course materials is not stated, and judge problem titles/ratings are copied without attribution.
- Fix: put the controller name and contact on the privacy page; state the content licence and that problems belong to their judges.

## 4. Cross-batch duplicates (IDs in this batch ↔ other batches)
- **H8-01 ↔ V1C-01** (true duplicate). The verifiers disagree on which is canonical: VER-01 picks V1C-01, VER-02 picks H8-01 because it has runtime evidence. Both rate it Medium. The report writer picks one and folds in V1C-01's action-level try/catch. Related: V3C-03, H2-03, V3C-07, V1C-04 (slow admin student page).
- **H9-01 / H6-04 ↔ V3C-01** (canonical per VER-01 and VER-02, CONFIRMED Medium). V4-03(f) is the same gap. H6-05 relates through the fix correction.
- **H6-02 ↔ H3-02 / H3-03** (security headers/CSP, cited by V4). Related: V3S-01/V3S-02 (rehype-raw, CSP backstop).
- **H6-03 ↔ H4-07** (V4 groups "H6-03/H4-07/V3C-01: `/` fails on DB/content error"). V3C-01 covers the content-error path.
- **V4-01 ↔ H4-04** (no CHECK constraints, which is the DB half of the fix); depends on V1C-01/H8-01.
- **H9-02 ↔ H2-02 / H4-06** (an exception aborts the `syncAll` loop), H3-05 (unset CRON_SECRET → silent 401), V2C-05 (sync state model, errors not persisted).
- **H9-04 ↔ H4-01** (canonical for push semantics, CONFIRMED Medium), H4-03 (no backup), H3-01/H4-02 (prod DB from the laptop). H9-04's unique part is deploy/schema ordering and rollback.
- **H9-05 ↔ V2C-01 / V1C-02** (forced overlapping `syncAll`) and V2C-02 → V2S-03 (canonical for traffic).
- **H11-06 (+H11-07) ↔ V2S-03** (canonical, CONFIRMED Medium) and V2C-02: no per-host pacing or backoff.
- **H9-03 ↔ H1-02** (no logging/alerting; cited by H11-06 and VER-02).
- **H9-07 ↔ V2C-09** (silent catch at settings/actions.ts:118) and H3-04 (create-admin hash in logs).
- **H11-10 ↔ H4-03** (canonical for backup/restore), H3-01, H3-05, V1C-09 (create-admin promotes a student). **H11-04 ↔ H4-03** (backup retention).
- **H11-11 ↔ H1-01, H3-01/H4-02, H3-05. H11-12 ↔ H3-07, H4-02.**
- **V4-05 ↔ V1C-12** (orphaned `topic_problems`, so value > total). **V4-09 ↔ H4-03. V4-10 ↔ V1C-05. V4-13 ↔ H3-01/H4-02, H4-01.**
- **H8-09 (+V4-14) ↔ V3C-09** (performance).

## 5. Refuted
- **H6-01** (orig. High). The build abort (`SecurityFatalError`) happens only when Next detects an AI coding agent through env vars (`AI_AGENT`, `CLAUDECODE`, `CURSOR_*`, …). The fail-then-pass pattern is deterministic: a retry receipt in `.next/cache/next-agentic-upgrade-retries/` is honoured for 5 min. A non-agent build passed first time with no warning (ver01-build.log), and Vercel Git builds set no agent vars. The finding also cites the wrong line (package.json:27; the correct line is 23) and an unsupported fix ("patched 16.4.x"; the fix is 16.5.1). The vulnerable-version part is merged into H5-01.
- Partial refutations, already reflected above: H9-01 "type errors ship" (next build type-checks); H5-01 "release pipeline at risk"; H9-02 "invisible"/"non-resumable" (overstated); the H9-01 prebuild+typecheck fix (it would block every deploy).

## 6. NEEDS-RUNTIME (owner checks; none of these is a formal verifier verdict in this batch)
1. **Vercel → Settings → Functions**: does the plan/Fluid setting allow `maxDuration = 300` on `/api/cron/sync`? Confirm the plan (the README says Hobby) and the cron timing (H9-06, H11-11c). Owner.
2. **Vercel → Settings → General → Node.js Version**: align `engines`, `@types/node` and `.nvmrc` with it (H5-06). Owner.
3. **Vercel logs/notifications**: the plan's log retention; whether failed-deployment and error notifications reach the owner's email or Telegram; whether IPs/UA are kept, for the privacy page (H9-03, H11-04, H11-01). Owner.
4. **Vercel → Settings → Environment Variables**: are DATABASE_URL/SESSION_SECRET/CRON_SECRET scoped to Production only, and is Neon preview branching on (H11-12; cross H3-07/H4-02)? Owner.
5. **Neon console → project region**: confirm AWS eu-central-1 as commit 11fd94b says, then document it (V4-12, H11-02). Owner.
6. **Neon console → plan**: PITR/restore window and backup retention; record them in the runbook and privacy page (H9-04, H11-04, H11-10; cross H4-03). Owner.
7. **GitHub → branch protection** on the default branch once CI exists (H9-01). Owner.
8. **Deployed response headers** after the H6-02 fix, checked by the owner in browser devtools on the production domain (including whether HSTS is present on a custom domain). The auditors may not query production.
9. **Legal review (Uzbek counsel)**: whether ZRU-547 art. 27-1 localisation applies and requires registration; guardian consent for minors; required privacy-notice content; who the controller is (H11-02, H11-03, H11-01, H11-13). The owner arranges it.
10. **Students' age range** (are they minors?), confirmed by the owner/teacher (H11-03, H11-05).
11. **Judge terms and limits**: AtCoder, kep.uz, kenkoooo (AtCoder Problems API) ToS/robots, and the Codeforces API call limit; record the decision and optionally ask the organisers (H11-06). Owner.
12. **Authenticated UI on a DB-backed preview** (separate Neon branch): 375 px table and header wrap (H8-08), React 19 form reset (H8-03), error/loading states (H8-01), screen-reader announcements (H8-02). Owner/QA.

## 7. Limitations stated by the agents
- H5: the only registry queries were `npm audit`/`npm outdated` (so no check for a 16.4.x patch above 16.4.4), and there was no browsing for maintenance status. Reachability was judged from source only, and nothing was exploited. No install or dry-run, and `npm audit fix` was not run. The Vercel Node version is unknown.
- H6: did not run npm audit (H5 covers it). No tests exist, and DB-backed paths were not exercised (no `DATABASE_URL`). The build-output agent instructions were not followed.
- H8: authenticated pages were not run (no DB/SESSION_SECRET), so the logged-in nav/table layout at 375 px is unverified. No screen reader was available (dialog behaviour reasoned from the spec). The Next 16 docs were not re-read; the behaviours were observed at runtime.
- H9: Vercel project settings (plan, Fluid, Node, env scoping, branch/deployment protection, log retention, alerts/drains) and Neon region/plan/PITR are not visible in the repo. No production requests were made.
- H11: the ZRU-547 text and amendments, the judges' ToS/robots, Vercel/Neon dashboard settings and real Vercel logs (IP presence) could not be checked. Topic content correctness was left to V3C. Students being minors and Uzbek residents are assumptions.
- V4: no unread files. The Neon region and Vercel plan are not in the repo. Contrast was computed by hand (superseded by H8's formula values). The long-token overflow (V4-07) was not reproduced.
- Verifiers: there was no network, DB or app run, apart from VER-01's single non-agent build. `.env.local` is absent from this checkout, so the owner's real DB target could not be inspected. The legal statements in VER-01 come from memory and are unverified.
