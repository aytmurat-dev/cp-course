# H3 — secrets & configuration (horizontal)

Auditor unit: H3 (whole repo + full local git history; lens: secrets, env, config, HTTP hardening). Commit audited: b738280 (working tree has no tracked changes).
Status: DONE. Counts: Critical 0 · High 0 · Medium 2 · Low 5.

## Scope
- Read in full: `.env.example`, `.gitignore`, `next.config.ts`, `drizzle.config.ts`, `vercel.json`, `package.json`, `tsconfig.json`, `eslint.config.mjs`, `README.md`, `src/lib/session.ts`, `src/lib/auth.ts`, `src/db/index.ts`, `src/app/api/cron/sync/route.ts`, `src/app/api/sync/route.ts`, `src/app/login/actions.ts`, `src/app/layout.tsx`, `src/config.ts`, `scripts/create-admin.ts`; `src/app/(app)/admin/actions.ts:1-60`, `src/app/(app)/settings/actions.ts:15-49`, `src/app/(app)/topics/[slug]/actions.ts:50-66` (logging context). Grep only: `docs/CONTENT_GUIDE.md`, `content/**`, `src/**`, `scripts/**`.
- Git history: `git rev-parse --is-shallow-repository` (false, 38 commits), `git for-each-ref` (main + `ccr-b16acc5a-tg3824`, both at b738280; no stash, no notes), `git fsck --unreachable --no-reflogs` (none), `git log --all --diff-filter=D --name-only` (deleted: 3 topic md, `src/lib/judges/leetcode.ts`), list of every path ever committed, `git log --all -p` dumped to scratchpad and grepped for `postgres(ql)://`, `neon.tech`, `npg_`, `sk_/pk_(live|test)`, `ghp_/gho_/github_pat_`, `xox?-`, `AKIA…`, `AIza…`, `-----BEGIN`, `eyJ….`, `vercel_`, `api_key`, `secret=/password=/token=`, bcrypt `$2?$`, ≥32-hex and ≥40-char base64 runs; commit messages (`%B`) grepped for secret words. `package-lock.json` `resolved` hosts (all 666 = registry.npmjs.org).
- Working tree: `find` for `.env*`, `*.pem`, `*.key`, `.vercel` (only `.env.example`); `git check-ignore -v` on `.env`, `.env.local`, `.env.production`, `.env.development.local`, `.vercel/project.json`, `key.pem`, `.next/*`.
- Client boundary: imports of all 11 `'use client'` files (transitively `ui.tsx`, `problem-table.tsx`, `lib/problems.ts`); modules lacking `server-only`; grep of the existing `.next/static` (2.9 MB, built by another agent at 15:03) for `SESSION_SECRET|DATABASE_URL|CRON_SECRET|postgres://|neon.tech|passwordHash|password_hash|bcrypt|drizzle|jose|SignJWT|server-only` and `process.env.*` (0 hits), and for `*.map` (0).
- Build/runtime evidence from other agents (read only): `.next/required-server-files.json` (`poweredByHeader: true`, `productionBrowserSourceMaps: false`, `env: {}`), `.next/routes-manifest.json` (`headers: []`), `audit/logs/smoke.log` (response headers of `next start`), `audit/logs/server.log`.
- Next 16 docs read: `01-app/02-guides/environment-variables.md` (load order, inlining), `content-security-policy.md`, `03-api-reference/05-config/01-next-config-js/{poweredByHeader,serverActions,headers}.md`, `03-file-conventions/proxy.md`. Library source: `drizzle-orm/errors.js`, `drizzle-orm/pg-core/session.js`, `drizzle-kit` `strict` default, `dotenv@18` logging (prints only a count), `server-only/package.json`.
- One local experiment (scratchpad, no project file touched, no network): `tsx` importing `server-only` throws; with `--conditions=react-server` it loads.

## Not checked
- Vercel dashboard (env var scoping per environment, Deployment Protection, Neon integration preview-branch setting, Cron logs), Neon roles/PITR window, GitHub secret-scanning alerts: not visible from the repo; no external requests allowed.
- Remote-only git refs (other branches/PR refs/forks on GitHub that were never fetched): would require contacting GitHub. Only locally available refs were scanned.
- Live production response headers (Vercel edge defaults such as HSTS): no requests to production allowed.
- `audit/**` contents (audit working files, not app) beyond a grep for real-looking DB URLs (none).

## Assumptions
- A1. Threat model as in V1S: internet users + enrolled students; the owner/admin is trusted; repo is public.
- A2. Vercel serves only HTTPS and redirects HTTP→HTTPS, and adds a default `Strict-Transport-Security` header on its domains; `NODE_ENV=production` on all Vercel deployments. Not verified (would need a request to the deployment).
- A3. Vercel/Neon dashboard settings are at their defaults (env vars added in the UI apply to all environments unless unticked; Preview deployments are built for every pushed branch).
- A4. "Weak secret" = shorter than 32 chars or human-chosen; the README's `randomBytes(32)` generator is considered sufficient.

## Checked — no issue found
- No secret in the working tree or anywhere in history: the only env file ever committed is `.env.example` (2 commits); its DB URL is a placeholder (`postgresql://user:pass***@ep-xxx.region.aws.neon.tech/neondb`), `SESSION_SECRET=""`, `CRON_SECRET=""`. No keys, tokens, JWTs, bcrypt hashes or private keys in any diff or commit message. No unreachable objects. Lockfile uses only the public npm registry; no `.npmrc`.
- `.gitignore:34-35` ignores `.env*` except `.env.example`; `.vercel` (:38), `*.pem` (:25), `/.next/` (:17) ignored — verified with `git check-ignore`.
- `.env.example` lists every `process.env` read by app code (`DATABASE_URL`, `SESSION_SECRET`, `CRON_SECRET`; `NODE_ENV` is framework). Empty secrets fail closed (session throws, cron 401).
- No `NEXT_PUBLIC_*` variables; `.next/static` contains no env names/values, no server libraries (drizzle/jose/bcrypt), and no source maps (`productionBrowserSourceMaps` default false). Client components import only `import type` from `@/db/schema`, pure `@/lib/problems`, and `"use server"` action references.
- `server-only` is present in `session.ts`, `auth.ts`, `sync.ts`, `content.ts`, `progress.ts`, `handles.ts` (see H3-06 for the rest).
- `SESSION_SECRET`: ≥32 chars enforced (`session.ts:12`); missing value handling already reported as V1C-10. Same secret across environments already reported as V1S-04.
- Cron auth fails closed when `CRON_SECRET` is unset/empty (no `Bearer undefined` bypass); non-constant-time `!==` accepted by V2S. Smoke log confirms 401.
- Cookie flags: httpOnly, `secure` when `NODE_ENV=production` (true on Vercel prod + preview), SameSite=Lax, 30 d (V1S). Optional hardening only: a `__Host-` cookie name prefix.
- Production error messages are redacted by Next (digest only); no `NODE_ENV`/debug branches other than the cookie flag; no verbose-error flags in config. `console.*` calls (`sync.ts:72`, `settings/actions.ts:26`, `topics/[slug]/actions.ts:61`) log judge/network errors only — see H3-04 for the DB-error path.
- `serverActions` not configured → same-origin only, 1 MB body limit (docs). No `images.remotePatterns`, no rewrites/redirects, no `allowedDevOrigins`.
- `package.json` scripts: no `postinstall`/`prebuild` hooks, nothing that prints env; `dotenv@18` prints only "injected env (N)". Password-on-argv for `admin` already reported as V1S-06.
- `tsconfig.json`, `eslint.config.mjs`: nothing security-relevant.
- `README.md`/`docs/CONTENT_GUIDE.md`/`content/**`: no secrets or tokenised links (external hosts: codeforces, kep.uz, atcoder, kenkoooo, vercel, t.me, github). Secret-generation advice is sound (`randomBytes(32)`). The DB workflow advice is reported as H3-01.
- Note for the audit owner (not an app finding): `audit/` is untracked and not ignored; STATE.md already flags that pushing it would publish the report. `.git/info/exclude` would keep it out of `git add -A` without a public commit.

## Findings

[H3-01] Documented workflow points local dev, `db:push`, `db:studio` and `create-admin` at the production Neon DB; `drizzle-kit push` applies schema diffs directly, and drizzle and Next resolve `DATABASE_URL` from different files
- Severity: Medium
- Confidence: High for what the docs/config do; Medium for actual practice (confirm by checking which host the owner's `.env.local` points to)
- Location: README.md:24-25,37-42; drizzle.config.ts:4-5,9-11; package.json:11-13; scripts/create-admin.ts:5-7
- Evidence:
  ```
  README.md:24   cp .env.example .env.local      # DATABASE_URL, SESSION_SECRET, CRON_SECRET ni to'ldiring
  README.md:37   4. Kompyuteringizda Neon'dagi `DATABASE_URL` ni `.env.local` ga yozib:
  README.md:40      npm run db:push
  drizzle.config.ts:4-5   config({ path: ".env.local" }); config();
  drizzle.config.ts:9     out: "./drizzle",   // no migrations committed; no strict/verbose
  package.json:11         "db:push": "drizzle-kit push",
  drizzle-kit bin.cjs:    strict: boolean().desc("Always ask for confirmation").default(false)
  ```
- Impact: After the deploy steps, the single `.env.local` holds the production connection string (Neon integration = owner role, DDL rights). From then on every `npm run dev` (non-secure cookie, dev overlay), every test student or problem created locally, every `db:studio` session and every `db:push` hits production. `push` diffs the *local* `schema.ts` (possibly an unmerged branch) against prod and applies non-destructive DDL immediately without printing it; destructive changes are one interactive y/N away. There are no migration files, so no reviewed history or rollback path; recovery depends on the Neon PITR window. Extra trap: `next dev` reads `.env.development.local` before `.env.local` (Next docs load order) but drizzle-kit and `create-admin` read only `.env.local`/`.env`, so a developer who puts a dev-branch URL in `.env.development.local` tests against dev but pushes schema to prod. A `DATABASE_URL` exported in the shell overrides both files (dotenv does not override).
- Fix: (1) Use a Neon dev branch in `.env.local`; keep the prod URL only in Vercel. (2) For prod, switch to `drizzle-kit generate` (commit `drizzle/`) + `drizzle-kit migrate` run with an explicitly named prod env file. (3) Make the tool show and confirm its target:
  ```ts
  const url = process.env.DATABASE_URL!;
  console.error(`drizzle-kit → ${new URL(url).host}`);
  export default defineConfig({ schema: "./src/db/schema.ts", out: "./drizzle", dialect: "postgresql",
    strict: true, verbose: true, dbCredentials: { url } });
  ```
  (4) Update README steps 4 and "Mahalliy ishga tushirish" accordingly. Optional: a DML-only Neon role for the runtime `DATABASE_URL`.
- Effort: M

[H3-02] No Content-Security-Policy anywhere, while unsanitised HTML is rendered (second layer for V3S-01/V3S-02)
- Severity: Medium (drops to Low once V3S-01/V3S-02 sanitisation is in place)
- Confidence: High (absence verified in config, build output and responses)
- Location: next.config.ts:3-19 (no `headers()`); vercel.json:1-5 (no `headers`); no `src/proxy.ts`/`middleware.ts`; sink: src/components/markdown.tsx:15-16
- Evidence:
  ```
  .next/routes-manifest.json  → "headers": []
  audit/logs/smoke.log  GET /login → HTTP/1.1 200 OK
    Vary: rsc, …   Link: <…woff2>…   X-Powered-By: Next.js
    Cache-Control: private, no-cache, no-store, …   Content-Type: text/html; charset=utf-8
  grep -ri "content-security" src next.config.ts vercel.json → (no output)
  ```
- Impact: Any HTML that reaches `<Markdown>` (DB `problem_translations.body`, V3S-01; topic Markdown, V3S-02) runs with the full privileges of the page, for every student and for the admin. Injected script in an admin session can call admin server actions (e.g. `resetPassword` returns a fresh plaintext password) or load external scripts. Nothing limits script sources, `<iframe srcdoc>`, `<form action>` or `<base href>`.
- Fix: Add a nonce CSP in `src/proxy.ts` following `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md` (all pages are already dynamic, so nonces cost nothing). The site loads no third-party scripts or images, so the policy can be strict. KaTeX emits inline `style=""` attributes, so styles need `'unsafe-inline'`:
  ```
  default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic';
  style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self';
  connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';
  frame-ancestors 'none'; frame-src 'none'; upgrade-insecure-requests
  ```
  Ship it first as `Content-Security-Policy-Report-Only` for a few days, then enforce. Sanitising (V3S-01) stays the primary fix.
- Effort: M

[H3-03] Baseline security headers are missing and `X-Powered-By: Next.js` is sent
- Severity: Low
- Confidence: High for the app config; Medium for what Vercel's edge adds (A2)
- Location: next.config.ts:3-19 (no `poweredByHeader: false`, no `headers()`); vercel.json:1-5
- Evidence:
  ```
  .next/required-server-files.json config → poweredByHeader: True
  audit/logs/smoke.log:5,18,32,49 → X-Powered-By: Next.js
  (no X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Frame-Options,
   Strict-Transport-Security in any smoke response)
  ```
- Impact: Framework fingerprinting. No `nosniff`, no explicit `Referrer-Policy` (browser defaults apply), no `Permissions-Policy`. No framing protection (mostly mitigated by the SameSite=Lax cookie, per V1S). HSTS relies on Vercel's default (no `includeSubDomains` on a custom domain). Each gap is minor on its own for this site.
- Fix: in `next.config.ts`:
  ```ts
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ]}];
  },
  ```
- Effort: S

[H3-04] bcrypt hashes (and usernames) end up in Vercel runtime logs and in the terminal when a password write fails
- Severity: Low
- Confidence: Medium (path traced in code and library source; not reproduced against Neon)
- Location: src/app/(app)/admin/actions.ts:33-37,48-51; src/app/(app)/settings/actions.ts:42-46; scripts/create-admin.ts:24-30,34-36; node_modules/drizzle-orm/errors.js:10-13; node_modules/drizzle-orm/pg-core/session.js:41
- Evidence:
  ```
  errors.js:11-12   super(`Failed query: ${query}\nparams: ${params}`);   // every neon-http query error
  admin/actions.ts:35   .values({ username, name, passwordHash: await bcrypt.hash(password, 10), … })  // not in try
  settings/actions.ts:44 .set({ passwordHash: await bcrypt.hash(next, 10), sessionVersion: … })     // not in try
  create-admin.ts:35    console.error(e);
  audit/logs/server.log:6  ⨯ Error: DATABASE_URL o'rnatilmagan …   // Next logs full message of uncaught server errors
  ```
- Impact: On any Neon error during `createStudent`, `resetPassword`, `changePassword` or `create-admin` (timeout, quota, cold-start), the uncaught `DrizzleQueryError` is logged with its params, including the new `$2b$10$…` hash. Anyone with Vercel log or log-drain access can crack it offline. With the 6-character minimum (V1S-02) that is fast. Logs are owner-only, so impact is low.
- Fix: Catch DB errors around password writes and log only the driver cause:
  ```ts
  } catch (e) {
    console.error("createStudent failed:", e instanceof DrizzleQueryError ? e.cause : e);
    return { error: "Server xatosi, qayta urinib ko'ring" };
  }
  ```
  Do the same in `create-admin.ts:35`. This also covers V1C-01 for these actions.
- Effort: S

[H3-05] `CRON_SECRET` has no startup check or strength floor; if it is missing, the daily cron returns 401 every night without logging anything (extends V1C-10)
- Severity: Low
- Confidence: High (code); Medium (Vercel sends no `Authorization` header when the variable is unset)
- Location: src/app/api/cron/sync/route.ts:8-11; .env.example:8-9; README.md:36
- Evidence:
  ```
  route.ts:8   const secret = process.env.CRON_SECRET;
  route.ts:9   if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
  route.ts:10    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  audit/logs/smoke.log  GET /api/cron/sync → HTTP/1.1 401 {"error":"unauthorized"}  (no line in server.log)
  ```
- Impact: If `CRON_SECRET` is not set for Production, or is set only for Preview, nightly sync stops. Nothing appears in the function logs, and the only visible symptom is the "last synced" timestamps aging. Unlike `SESSION_SECRET`, any value is accepted, even a short one. Fail-closed, so there is no auth bypass.
- Fix: Add `CRON_SECRET` (≥32 chars in production) to the `instrumentation.ts` env check proposed in V1C-10. In the route, `if (!secret) console.error("CRON_SECRET is not configured")` before returning 401. Put the `randomBytes(32)` generator comment on `.env.example:8` as well.
- Effort: S

[H3-06] The DB client module and judge modules have no `server-only` guard, and the `@/db` barrel mixes the DB client with value constants used by UI
- Severity: Low
- Confidence: High
- Location: src/db/index.ts:1-21 (re-exports schema at :21); src/lib/judges/{index,types,codeforces,atcoder,kep,problem-info}.ts; package.json:13
- Evidence:
  ```
  src/db/index.ts:6    const url = process.env.DATABASE_URL;
  src/db/index.ts:21   export * from "./schema";
  admin/actions.ts:7   import { db, handles, PLATFORMS, users, type Platform } from "@/db";
  modules without "server-only": src/db/index.ts, src/lib/judges/*.ts (6 files)
  scratchpad: tsx t.ts → throws "This module cannot be imported from a Client Component…";
              tsx --conditions=react-server t.ts → ok
  ```
- Impact: No leak today (client bundle grep is clean). If a client component later imports a value such as `PLATFORMS` from `@/db`, as server code already does, the build ships the drizzle/neon client to the browser instead of failing. `DATABASE_URL` would not be inlined (no `NEXT_PUBLIC_`), so this is a guard-rail gap, not a secret leak. `server-only` was likely left out because it breaks `scripts/create-admin.ts` under plain `tsx`.
- Fix: Add `import "server-only";` to `src/db/index.ts` and `src/lib/judges/index.ts`. Change the script to `"admin": "tsx --conditions=react-server scripts/create-admin.ts"` (verified that `server-only` then loads). Client code imports constants from `@/db/schema`.
- Effort: S

[H3-07] Preview deployments probably get the production `DATABASE_URL` and `SESSION_SECRET`
- Severity: Low (Medium if confirmed and Deployment Protection is off)
- Confidence: Low. To confirm: Vercel → Settings → Environment Variables (environment column), the Neon integration's preview-branch option, and Deployment Protection.
- Location: README.md:32-36; vercel.json:1-5 (no `git.deploymentEnabled`); remote branch `origin/ccr-b16acc5a-tg3824`
- Evidence:
  ```
  README.md:33   2. Loyihada Storage → Create Database → Neon … `DATABASE_URL` avtomatik qo'shiladi.
  README.md:34   3. Settings → Environment Variables ga qo'shing:   (no per-environment guidance)
  git branch -a  → remotes/origin/ccr-b16acc5a-tg3824 (non-main branch pushed to the public repo)
  ```
- Impact: Vercel builds a Preview for every pushed branch, including agent-created `ccr-*` branches. If the variables apply to all environments (the UI default), unreviewed branch code runs against production data with the production signing key. Tokens minted there are valid on production (V1S-04), and a buggy branch can modify or delete prod rows. Preview URLs are public unless Deployment Protection is on.
- Fix: Scope `DATABASE_URL`, `SESSION_SECRET` and `CRON_SECRET` to Production only. Give Preview its own `SESSION_SECRET` and a Neon branch (the integration's preview-branching option). Keep Vercel Authentication on Preview. Optionally stop preview builds for agent branches, e.g. `"git": { "deploymentEnabled": { "ccr-*": false } }` in `vercel.json`, after confirming glob support in Vercel docs. Add a line to the README.
- Effort: S
