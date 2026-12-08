# H9 — Infrastructure, deploy and observability (H9 + H10)

## Scope
`vercel.json`, `next.config.ts`, `package.json` scripts/engines, `drizzle.config.ts`, `README.md` (Deploy section), `src/app/api/{cron/sync,sync}/route.ts`, `src/lib/sync.ts`, `src/lib/judges/{types,problem-info}.ts`, `src/db/index.ts`, `after()` users (`admin/page.tsx`, `settings/actions.ts`), every `console.*` and `catch` in `src/` and `scripts/`. Next 16 docs consulted: `after.md`, `instrumentation.md` (installed in `node_modules/next/dist/docs`). Cross-checked against H2/H3/H4/H6/V2C titles.

## Not checked (with reason)
- Vercel project settings (plan, Fluid compute, Node version, env scoping, branch protection, Deployment Protection, log retention, alerts/Log Drains) — not in repo. NEEDS-RUNTIME.
- Neon region/plan (autosuspend, PITR window, backup retention) — not stated anywhere in repo. NEEDS-RUNTIME.
- No requests to production/Vercel/Neon were made, by rule.

## Assumptions
- Vercel plan is Hobby (README:38 says "Hobby tarifida kuniga 1 marta"). On Hobby: crons only once/day with +-1h timing precision, no log drains, short log retention (about 1 h on the free tier; verify). Verify `maxDuration = 300` is allowed for the plan/Fluid setting (Hobby max has historically been lower than 300 s with Fluid off; with Fluid it is 300 s). Verify in dashboard.
- Production deploy = push to the default branch via Vercel Git integration (README:31-39).
- Scale: a small course (tens of students).

## console.* / catch inventory

| Location | Kind | What is logged / done | Notes |
|---|---|---|---|
| src/lib/sync.ts:72 | console.error | `sync <platform>/<handle>:` + error object | Only runtime log line for sync failures; also returned in response JSON. Handles are public usernames, no secrets. |
| src/app/(app)/settings/actions.ts:26 | console.error(e) | judge error in `judgeError` | Raw error, unstructured |
| src/app/(app)/topics/[slug]/actions.ts:61 | console.error(e) | problem-info lookup failure | Unstructured |
| scripts/create-admin.ts:15,19,31,35 | console.log/error | CLI usage, admin username | CLI only. (Hash leak on failure: H3-04) |
| scripts/check-content.ts | console.log | content check output | CLI only |
| src/lib/sync.ts:71 | catch (logged) | per-platform sync error | see above |
| src/app/(app)/settings/actions.ts:60,96 | catch -> judgeError | logged via :26 | ok |
| src/app/(app)/settings/actions.ts:118 | catch {} SILENT | any DB error on handle upsert reported as "handle taken" | see V2C-09 |
| src/app/(app)/admin/students/[id]/page.tsx:40 | catch {} SILENT | CF activity failure to `error:true` flag | No log |
| src/lib/judges/kep.ts:24, codeforces.ts:18 | catch/rethrow | 404 / 400 mapped to null, otherwise rethrown | ok |
| src/lib/session.ts:37 | catch {} | invalid JWT to null | Expected; but a bad/rotated `SESSION_SECRET` is indistinguishable from expiry |
| src/lib/problems.ts:29 | catch {} | URL parse | expected |
| src/components/sync-status.tsx:30, translate-button.tsx:25 | catch {} (client) | UI error state | expected |
| src/app/api/sync/route.ts:11 | `.catch(() => ({}))` | bad JSON body | expected |
| src/app/api/cron/sync/route.ts | no logging at all | result only in HTTP body | see H9-02 |

No PII/secrets/passwords/full user rows in app `console.*` calls (only judge handles, error objects). Unstructured text; only `console.error` level used; no request id/user id context.

## Checked — no issue found
- `after()` semantics: per docs it runs on Vercel via `waitUntil` for the route's `maxDuration`; admin page deadline `Date.now()+50_000` (admin/page.tsx:17) fits inside its `maxDuration = 60`; cron deadline 270 s fits in 300 s. (Overshoot past the deadline by one slow user: V2C-03.)
- `outputFileTracingIncludes` `"/**": ["./content/**/*"]` (next.config.ts:9-11) covers the runtime `fs` reads in `src/lib/content.ts:20-28` (`process.cwd()/content`).
- `engines.node = 24.x` matches Vercel's supported 24.x; local enforcement gap is H6-06.
- Region: function region `fra1` pinned in vercel.json:3; DB client is lazy so build without `DATABASE_URL` works (db/index.ts:12-20).
- Cron endpoint auth is fail-closed (missing secret returns 401) (route.ts:8-10); provisioning gap is H3-05.
- Cron/user overlap is guarded per user only for non-forced sync; `syncAll` forces (V2C-01) — not repeated.
- In-memory state: only `cfCache` (problem-info.ts:11), a pure performance cache with 1 h TTL; losing it on cold start is harmless (miss logic issue is V2C-13). No in-memory locks or sessions.
- Graceful shutdown: N/A for serverless. A queue is not warranted at this scale (tens of students); see H9-02 for what is needed instead.

## Findings

[H9-01] No deploy gates: production deploys on push with no CI, lint, typecheck, content check or build-time schema/env check
- Severity: High
- Confidence: High (repo); Medium (branch protection unknown)
- Location: package.json:5-14; README.md:31-39,59-62; (no .github/)
- Evidence:
```
"lint": "eslint", "typecheck": "tsc --noEmit", "check-content": "tsx scripts/check-content.ts"   (scripts only, nothing runs them)
"build": "next build"            // no prebuild hook
README:62: git add content && git commit -m "Yangi mavzu" && git push   # Vercel o'zi yangilaydi
```
`ls .github` -> absent. H6-04/H6-05 show a broken topic passes `next build` and `typecheck` fails on fresh checkout.
- Impact: Content authors (the owner, via AI-generated markdown) push straight to production; a malformed topic or type error ships and surfaces only as a runtime 500 on that page for students. Nobody is alerted (see H9-03). With no preview/prod separation (H3-07) previews also hit prod DB.
- Fix: `"prebuild": "npm run check-content && npm run typecheck"` (so Vercel build fails and keeps the previous deployment live), optionally add `.github/workflows/ci.yml` running `npm ci && npm run lint && npm run typecheck && npm run check-content`; enable branch protection requiring it (verify in GitHub settings).
- Effort: S

[H9-02] Cron run is invisible and non-resumable: no log line, result only in HTTP body, partial runs silently abandoned, one exception aborts the rest
- Severity: High
- Confidence: High
- Location: src/app/api/cron/sync/route.ts:8-13; src/lib/sync.ts:100-107; vercel.json:4
- Evidence:
```
const result = await syncAll(Date.now() + (maxDuration - 30) * 1000);
return NextResponse.json(result);        // no console.*, no persistence, always HTTP 200
...
for (const r of rows) { if (Date.now() > deadline) break; await syncUser(r.id, { force: true }); done++; }
```
- Impact: Vercel marks the cron "success" (200) even when `done < total` or every judge failed (`syncUser` swallows per-platform errors into the report, which the cron then discards). An uncaught DB error (H4-06) gives a 500 that nobody sees (H9-03). A missed day (deploy during 01:00, Vercel cron skip, Hobby +-1 h jitter) is not retried; the cron has no catch-up other than the stale-on-visit sync. Nobody can tell whether the nightly sync ever worked. Judges' 429/ban responses appear only as a `console.error` line in short-retention logs.
- Fix: in the route log one structured line (`console.log(JSON.stringify({evt:"cron.sync", total, done, failed}))`), return non-2xx when `done < total` or all platforms failed, wrap `syncUser` in try/catch inside `syncAll`, and persist last run (e.g. a `sync_runs`/settings row with `at, total, done, failed`) shown on `/admin`. Pair with an external uptime/cron monitor (H9-03).
- Effort: M

[H9-03] No error tracking, no `instrumentation.ts`/`onRequestError`, no health endpoint, no alerting
- Severity: High
- Confidence: High (repo); Medium (dashboard alerts unknown)
- Location: src/ (no `instrumentation.ts`, no `error.tsx`/`global-error.tsx`, no `/api/health`); package.json:16-36 (no Sentry/OTel dependency)
- Evidence:
```
$ ls src/instrumentation* instrumentation*   -> No such file
$ grep -rn "console\." src | wc -l           -> 3
```
Next docs (`instrumentation.md`) provide `onRequestError` for exactly this.
- Impact: A 500 on any page (DB down, bad content, H6-03 landing page 500 when DB is down) is visible only if the owner opens Vercel logs (on Hobby retention is short) or a student complains. A failed/partial cron (H9-02), judge IP bans and Neon suspension/quota exhaustion produce no signal. The first-weeks incident (e.g. DB free-tier limit or `SESSION_SECRET` change logging everyone out, session.ts:37 swallows) would go unnoticed.
- Fix: add `src/instrumentation.ts` exporting `onRequestError(err, request, context)` that emits one structured `console.error(JSON.stringify({path:request.path, digest:err.digest, msg:err.message, routeType:context.routeType}))` (or forward to Sentry via `@sentry/nextjs` free plan); add `GET /api/health` doing `select 1` and point a free uptime monitor (UptimeRobot/BetterStack) at it and at a cron heartbeat; enable Vercel notifications for failed deployments/errors.
- Effort: M

[H9-04] Schema push and code deploy are decoupled and manual; no ordering, backup or rollback story
- Severity: Medium
- Confidence: High (process); Medium (Neon PITR unknown)
- Location: package.json:11 (`db:push`); README.md:42-48; drizzle.config.ts:5-12
- Evidence:
```
README:44-48  4. ... npm run db:push   5. Vercel'da Redeploy qiling.
"db:push": "drizzle-kit push"     // run by hand from a laptop, no migration files, no CI step
```
- Impact: Order is undefined: push-after-deploy means new code queries missing columns (500 on every request touching them, `getCurrentUser` runs on every request, so a `users` column breaks the whole site); push-before-deploy with a destructive/renamed column breaks the still-live old code, and Vercel "Instant Rollback" restores old code against the already-changed schema (rollback is not safe once a column is dropped/renamed). No pre-push backup/branch step (extends H4-01, H4-03, H3-01, which cover push semantics, backups and prod-DB-from-laptop; not repeated).
- Fix: Document in README: (1) additive-only changes, push first (old code ignores new nullable/default columns), then deploy; (2) destructive changes in two releases (stop reading, then drop); (3) before any push create a Neon branch/PITR restore point (`neonctl branches create` or console) — verify Neon plan's restore window. Consider moving to `drizzle-kit generate` + `migrate` run in the Vercel build command.
- Effort: S

[H9-05] Sync overlap between cron, admin-page `after()`, and user refresh can exhaust the function budget and judge rate limits; no concurrency cap
- Severity: Low
- Confidence: Medium
- Location: src/app/(app)/admin/page.tsx:17-21; src/lib/sync.ts:90-107; src/app/api/cron/sync/route.ts:12
- Evidence:
```
const syncStaleStudents = () => syncAll(Date.now() + 50_000, { staleOnly: true });
after(syncStaleStudents);                   // every /admin render (incl. prefetch/refresh)
```
- Impact: Each `/admin` view launches a 50 s background sync inside the request's function lifetime (billed GB-s, one more concurrent invocation); coincidence with the 01:00 cron doubles judge traffic from the same Vercel egress IPs (shared IPs raise 429/ban risk on Codeforces, undetectable per H9-03). Beyond V2C-01/V2C-02 (cited, not duplicated) this adds only the infra angle: no pause/kill switch (env flag) to stop syncing when a judge bans the IP.
- Fix: add an env kill switch (`SYNC_DISABLED=1`) checked in `syncAll`/`syncUser`; keep V2C-01/02 fixes.
- Effort: S

[H9-06] Cron schedule and plan assumptions are undocumented in config; `maxDuration` 300 may be unavailable on the plan
- Severity: Low
- Confidence: Low (NEEDS-RUNTIME)
- Location: src/app/api/cron/sync/route.ts:4; vercel.json:4; README.md:38
- Evidence:
```
export const maxDuration = 300;   // deadline = (300-30)s
"schedule": "0 1 * * *"           // Hobby: once/day, run time anywhere within the 01:00 hour
```
- Impact: If the project is not on a plan/setting that allows 300 s, deploy either fails validation or the function is killed earlier than the in-code deadline (270 s), losing the tail of the loop silently (H9-02). A Pro upgrade or Fluid toggle changes behaviour with no code change. Cron on Hobby is also not guaranteed to fire at exactly 01:00 and skipped runs are not retried.
- Fix: Verify in Vercel dashboard (Settings -> Functions: max duration, Fluid compute) that 300 s is allowed; if unsure set `maxDuration = 60` and lower the deadline to `(maxDuration - 10) * 1000`; note the assumption in README.
- Effort: S

[H9-07] Logs are unstructured and carry no context; judge/DB failures cannot be correlated or searched
- Severity: Low
- Confidence: High
- Location: src/lib/sync.ts:72; src/app/(app)/settings/actions.ts:26; src/app/(app)/topics/[slug]/actions.ts:61
- Evidence:
```
console.error(`sync ${h.platform}/${h.handle}:`, e);
console.error(e);          // settings/actions.ts:26, topics/[slug]/actions.ts:61
```
- Impact: Bare `console.error(e)` has no user id/route/judge name, and `JudgeError` messages are only `host: HTTP <status>` (types.ts:14), so a 429 flood is searchable only by string. No PII found, but log lines are not filterable by level or event. Also HTTP 429 vs 5xx is never distinguished or counted.
- Fix: small `log(evt, fields)` helper emitting `JSON.stringify({evt, ...fields})` and use it at the three sites plus the cron; include `status` in `JudgeError`.
- Effort: S
