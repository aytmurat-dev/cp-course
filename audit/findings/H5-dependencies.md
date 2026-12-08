# H5 Dependencies

## Scope
Commands run (repo: /home/user/cp-course; no package files or node_modules modified):

| Command | Exit | Log |
|---|---|---|
| `npm audit --json` | 1 (vulnerabilities found; expected) | audit/logs/npm-audit.json (stderr: audit/logs/npm-audit.stderr.txt) |
| `npm audit` | 1 (expected) | audit/logs/npm-audit.txt |
| `npm outdated` | 1 (expected) | audit/logs/npm-outdated.txt |
| `npm ls --omit=dev --depth=0` | 0 | audit/logs/npm-ls-prod.txt |
| `npm ls --depth=0` | 0 | audit/logs/npm-ls-all.txt |
| License walk (script outside the repo: /tmp/claude-0/s/098921722412/scratchpad/lic.js; reads package-lock.json and node_modules/*/package.json only) | 0 | audit/logs/licenses.txt |
| Review of `npm ci` log (installed in earlier session) | n/a | audit/logs/npm-ci.log |
| Read-only greps of `src/` and `next.config.ts` for reachability | n/a | none |

npm audit totals (metadata): 17 advisories = 1 critical, 0 high, 12 moderate, 4 low. Of the 17 entries, 5 sit in the production tree (next, katex, rehype-katex, remark-math, micromark-extension-math); the other 12 are dev-only (drizzle-kit, esbuild, cross-spawn, typescript-eslint chain, minimatch).

Lockfile check: lockfileVersion 3; the root entry in `package-lock.json` matches all `dependencies`/`devDependencies` in `package.json` (0 mismatches). `npm ls` reports no `invalid`, `missing` or `UNMET` lines.

## Not done
- No registry queries beyond what `npm audit` and `npm outdated` make. I did not check whether a 16.4.x patch (above 16.4.4) exists for `next`; the only fixed version I have is the one npm reports (16.5.1). Reason: rule 2.
- No web browsing for package maintenance status (e.g. whether `gray-matter` is still maintained). Reason: rule 2 and the task said not to browse.
- Exploitability of advisories was not tested; reachability is judged from source reading only. No exploit code written or run.
- Did not run `npm ci --dry-run` or any install. Did not check the Vercel build Node version (only `package.json` `engines` and local Node v22.23.5 are known).
- Did not run `npm audit fix` or any suggested fix. npm's own suggestions for `drizzle-kit` (0.18.1), `remark-math` (3.0.1) and `rehype-katex` (1.2.0) are semver-major downgrades and must not be applied.

## Assumptions
- "Production dependency tree" = lockfile entries without `"dev": true` (lockfile v3). That is 202 entries: 172 installed here with a license field, and 30 platform-specific optional binaries (`@next/swc-*`, `@img/sharp-*`) that are not installed on this linux-x64 host, which is expected.
- Reachability was judged from `src/` and `next.config.ts` only (grep for `unstable_cache`, `use cache`, `next/image`, `runtime = edge`, middleware, `rehype-raw`, KaTeX `trust`). Vercel-side behaviour (e.g. Edge, image optimizer defaults) was not verified.
- npm's severity labels are reported as given; my Severity follows the audit rubric (runtime + reachable = Critical; dev-only usually Low/Medium).

## Checked — no issue found
- Lockfile in sync with `package.json`; `npm ci` completed (audit/logs/npm-ci.log); `npm ls` shows no invalid/missing packages.
- Licenses: 172 installed production packages all carry a license field. Apart from the LGPL item in H5-07, all are MIT, ISC, Apache-2.0, BSD-2/3-Clause, 0BSD or CC-BY-4.0 (caniuse-lite data, attribution only). No GPL, AGPL or SSPL in the production tree. Dev-only MPL-2.0 (`axe-core`, `lightningcss`) is not shipped to production.
- Version pinning: `next` (package.json:23), `react` and `react-dom` (:24-25) and `eslint-config-next` (:46) are exact pins, which is good for reproducibility. The security-sensitive runtime deps use caret ranges (`jose` ^6.2.12 :21, `bcryptjs` ^3.0.3 :18, `@neondatabase/serverless` ^1.2.0 :17, `drizzle-orm` ^0.45.4 :19, `react-markdown` ^10.1.0 :26, `rehype-raw` ^7.0.0 :29); the lockfile pins the exact versions that are installed (jose 6.2.12, bcryptjs 3.0.3, neon 1.2.0, drizzle-orm 0.45.4, react-markdown 10.1.0, rehype-raw 7.0.0). Carets only matter on a fresh `npm install`/`npm update`.
- Extraneous packages: `npm ls` lists `@emnapi/core`, `@emnapi/runtime`, `@emnapi/wasi-threads`, `@img/sharp-wasm32`, `@napi-rs/wasm-runtime`, `@tybys/wasm-util` as extraneous. They are optional WASM fallbacks (`optional: true`) whose parent platform packages are not installed here. Not a sync problem.
- Deprecation warnings in `npm ci` log: only `@esbuild-kit/esm-loader`, `@esbuild-kit/core-utils` (both merged into tsx; transitive via drizzle-kit) and `eslint@9.39.5` (see H5-05). No deprecation on a direct runtime dependency.
- Next.js advisories that are not reachable in this app (see H5-01): no `next/image` import, no `unstable_cache` or `"use cache"`, `cacheComponents: false` (next.config.ts:6), no middleware/proxy file, no Edge runtime exports.

## Findings

[H5-01] next 16.4.2 is affected by 7 published advisories (confirms H6-01); fixed in 16.5.1 per npm
- Severity: High
- Confidence: High (advisory presence and version range); Medium (reachability)
- Location: package.json:23 (`"next": "16.4.2"`, exact pin); also package.json:46 (`eslint-config-next` 16.4.2); package-lock.json `node_modules/next` 16.4.2
- Evidence:
  ```
  next  sev=moderate  range=16.0.0 - 16.4.4  fixAvailable={"name":"next","version":"16.5.1","isSemVerMajor":false}
  GHSA-mfr8-8qww-v76h  >=16.3.0 <=16.4.4  root-params info disclosure via 'use cache' + unstable_cache()
  GHSA-vc7v-qv4w-wrv8  >=16.2.0 <=16.4.4  cache leak in nested 'use cache'
  GHSA-7qx7-33qx-rqx2  >=16.0.0 <=16.4.4  SVG rejection bypass in image optimization
  GHSA-f3mh-rxg3-f5g2  >=16.0.0 <=16.4.4  HttpOnly cookie exposure on Edge runtime routes
  GHSA-pc58-hwjq-p385  >=16.0.0 <=16.4.4  cross-client response injection (self-hosted fetch forwarding)
  GHSA-rhh4-g77r-r9qj  >=16.0.0 <=16.4.4  cross-user cache disclosure with binary args in 'use cache'
  GHSA-vvgp-ww4w-46vf  >=16.4.0 <=16.4.4  cache poisoning of fallback shells in Cache Components
  ```
  Build log (audit/logs/build-attempt1.log:43): `Error [SecurityFatalError]: Your version of Next.js is affected by a known security vulnerability.`
- Impact: The npm advisory data agrees with the build-time warning, so the H6-01 claim is confirmed. The framework the site runs on is inside the affected range. Reachability from this code looks low: none of the cache-related advisories apply because the app uses no `'use cache'`/`unstable_cache` and has Cache Components off; the image advisory does not apply because `next/image` is not used; the Edge cookie and self-hosted forwarding advisories look unreachable on the Vercel deployment described in MAP.md. A fresh production build can also fail with `SecurityFatalError` (H6 observed one fatal run followed by a passing retry), so the release pipeline is at risk even though these advisories are not exploitable here.
- Fix: Bump `next` (package.json:23) and `eslint-config-next` (package.json:46) to 16.5.1 (npm's fixAvailable; a minor bump, not major). Check the 16.5.x changelog for breaking changes, then run lint, typecheck and build. Regenerate the lockfile. Do not use `next upgrade --agent=security` (tool-output suggestion, not run here). Confirm in the owner's environment that `npm audit` no longer lists `next`.
- Effort: S

[H5-02] KaTeX 0.16.47 prototype-pollution advisory on the runtime Markdown path
- Severity: Low
- Confidence: Medium
- Location: package.json:22 (`"katex": "^0.16.47"`), package.json:28 (`rehype-katex` ^7.0.1), package.json:31 (`remark-math` ^6.0.0); package-lock `node_modules/katex` 0.16.47; reached via src/components/markdown.tsx:3,16
- Evidence:
  ```
  katex  sev=low  range=0.11.0 - 0.18.1  fixAvailable={"name":"katex","version":"0.19.1","isSemVerMajor":true}
  KaTeX: Existing prototype pollution can bypass trust restrictions  (GHSA-238p-pmpm-9mq7, >=0.11.0 <0.18.2)
  micromark-extension-math  sev=low  (via katex)     remark-math  sev=low  rehype-katex  sev=low  (via katex)
  ```
- Impact: KaTeX renders math in admin-written topic Markdown and `problem_translations` bodies (markdown.tsx:16). Exploiting a trust-restriction bypass needs attacker-controlled math input, which should be limited to admin content, so practical risk is low. The fix is a semver-major change to the chain, so it is not a drop-in patch.
- Fix: Plan a bump to katex 0.19.1 together with compatible rehype-katex/remark-math releases; re-render all topic pages and a math-heavy topic to check output. Do NOT apply npm's suggested downgrades (`remark-math@3.0.1`, `rehype-katex@1.2.0`).
- Effort: M

[H5-03] cross-spawn 7.0.6 "critical" advisory is in a dev-only path (eslint)
- Severity: Low
- Confidence: Medium
- Location: package-lock `node_modules/cross-spawn` 7.0.6 (dependency of eslint@9.39.5; eslint is package.json:45, dev)
- Evidence:
  ```
  cross-spawn  sev=critical  range=7.0.0 - 7.1.0  fixAvailable=true
  GHSA-ghv9-86vm-4v8m  critical  >=7.0.0 <7.1.0  Command injection on Windows when spawning batch files
  GHSA-m6qr-m48x-3xhh  high      >=7.0.4 <7.1.0  Argument injection on Windows via backslashes before a double quote
  GHSA-w3gc-668g-rf8f  high      >=7.0.0 <7.1.1  Command injection on Windows when the command is not a plain program name or path
  ```
  `npm ls cross-spawn` → `eslint@9.39.5` → `cross-spawn@7.0.6`.
- Impact: npm rates this critical, but cross-spawn is used by ESLint only during `npm run lint` on developer or CI machines. It is not in the production bundle or the Vercel runtime. Exploitation would need a Windows developer to run lint with attacker-controlled command or file names. Not a production risk.
- Fix: When H5-05 is addressed (eslint upgrade), the lockfile should resolve cross-spawn >=7.1.1. Owner can verify with `npm audit` after the change.
- Effort: S

[H5-04] Dev-only toolchain advisories: drizzle-kit/esbuild and typescript-eslint/minimatch
- Severity: Low
- Confidence: High (advisory presence); Medium (no clean non-breaking fix for drizzle-kit)
- Location: package.json:44 (`"drizzle-kit": "^0.31.11"`, dev); package.json:46 (`eslint-config-next` 16.4.2, which pulls typescript-eslint 8.71.2); package-lock `node_modules/@esbuild-kit/core-utils/node_modules/esbuild` 0.18.20, `node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch` 3.x–10.x range
- Evidence:
  ```
  drizzle-kit  sev=moderate  direct=true  range=0.19.0 - 1.0.0-beta.1  fixAvailable={"name":"drizzle-kit","version":"0.18.1","isSemVerMajor":true}
  esbuild      sev=moderate  range=<=0.24.2  (nested under @esbuild-kit/core-utils)  GHSA-67mh-4wv8-2f99
  minimatch    sev=moderate  range=7.0.0 - 11.0.7  fixAvailable=true   GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4
  typescript-eslint sev=moderate range=<=8.72.2  (+ @typescript-eslint/* family, fixAvailable=true)
  ```
- Impact: Dev-only. The esbuild advisory concerns the esbuild dev server, which this app does not run (`next dev` uses Next's own server; tsx and drizzle-kit run locally). The drizzle-kit advisory matters only on the machine that runs `npm run db:push`/`db:studio`. Nothing is shipped to production.
- Fix: Upgrade `drizzle-kit` when a release no longer depends on `@esbuild-kit/esm-loader` (npm's suggested 0.18.1 is a downgrade; do not run it). Refresh the typescript-eslint chain via the `eslint-config-next`/eslint upgrade in H5-05 so that minimatch and typescript-eslint resolve to fixed versions. Re-run `npm audit` after.
- Effort: S

[H5-05] Unsupported and deprecated dev dependencies
- Severity: Low
- Confidence: High
- Location: package.json:45 (`"eslint": "^9"`, resolves to 9.39.5); transitive `@esbuild-kit/esm-loader@2.6.5` and `@esbuild-kit/core-utils@3.3.2` via drizzle-kit (package-lock)
- Evidence:
  ```
  npm warn deprecated @esbuild-kit/esm-loader@2.6.5: Merged into tsx: https://tsx.hirok.io
  npm warn deprecated @esbuild-kit/core-utils@3.3.2: Merged into tsx: https://tsx.hirok.io
  npm warn deprecated eslint@9.39.5: This version is no longer supported. Please see https://eslint.org/version-support for other options.
  ```
  (audit/logs/npm-ci.log:6-8)
- Impact: No runtime effect. ESLint 9 is end-of-life, so future lint advisories will not be patched in the 9.x line; the `@esbuild-kit` chain is the root of part of H5-04.
- Fix: Move to a supported ESLint line (npm outdated shows 10.16.0; a major change, so plan it with flat config checks), and drop `@esbuild-kit` by upgrading drizzle-kit (see H5-04).
- Effort: M

[H5-06] `engines.node` is 24.x but the local environment runs Node 22
- Severity: Low
- Confidence: High
- Location: package.json:51-53 (`"engines": { "node": "24.x" }`); `@types/node` pinned to `^20` at package.json:42
- Evidence:
  ```
  npm warn EBADENGINE Unsupported engine {
  npm warn EBADENGINE   package: 'cp-course@0.1.0',
  npm warn EBADENGINE   required: { node: '24.x' },
  npm warn EBADENGINE   current: { node: 'v22.23.5', npm: '10.9.9' }
  ```
  (audit/logs/npm-ci.log:1-5)
- Impact: `npm ci` still succeeds (engine-strict is off), so no install failure. Developer machines on Node 22 get a warning, and the type definitions (`@types/node` 20) do not match the declared Node 24 runtime. Vercel's configured Node version was not verified here, so the real production runtime is unknown.
- Fix: Confirm the Vercel Node version in project settings and align `engines.node` with it; align `@types/node` with the major Node version in use (owner decision).
- Effort: S

[H5-07] LGPL-3.0-or-later libvips binary in the production tree (via next's sharp dependency)
- Severity: Low
- Confidence: Medium
- Location: package-lock `node_modules/@img/sharp-libvips-linux-x64` 1.3.4 (installed) and `node_modules/@img/sharp-wasm32` 0.35.5 (`Apache-2.0 AND LGPL-3.0-or-later AND MIT`); both are in the production tree (sharp is a `next` optional dependency)
- Evidence:
  ```
  @img/sharp-libvips-linux-x64@1.3.4 => LGPL-3.0-or-later
  @img/sharp-wasm32@0.35.5 => Apache-2.0 AND LGPL-3.0-or-later AND MIT
  caniuse-lite@1.0.30001816 => CC-BY-4.0
  ```
  (audit/logs/licenses.txt)
- Impact: LGPL-3.0 allows use in a hosted web app without copyleft obligations for the application code, provided the library itself is not modified and redistributed. It is not a license that forbids use. The only exposure would be if this project distributed the binary (e.g. a Docker image or a self-hosted bundle); MAP.md says there is none.
- Fix: Record the LGPL component in the third-party notices if the project ever ships a bundle or container image. No code change needed for the current Vercel deployment.
- Effort: S

[H5-08] Runtime dependencies behind latest (one major gap: katex)
- Severity: Low
- Confidence: High
- Location: package.json:22 (katex), :23 (next), :21 (jose), :24-25 (react, react-dom), :17 (@neondatabase/serverless), :33 (unist-util-visit)
- Evidence:
  ```
  Package                    Current    Wanted   Latest
  next                        16.4.2    16.4.2   16.5.1
  jose                        6.2.12    6.3.1    6.3.1
  react                       19.3.0    19.3.0   19.3.1
  react-dom                   19.3.0    19.3.0   19.3.1
  @neondatabase/serverless     1.2.0     1.2.2    1.2.2
  katex                      0.16.47   0.16.47   0.19.1
  unist-util-visit            5.1.0     5.2.0    5.2.0
  ```
  (audit/logs/npm-outdated.txt)
- Impact: Minor and patch lag on `jose` (JWT session signing), `react`/`react-dom` and the Neon driver. Only KaTeX is a semver-major gap (see H5-02). No known advisory in npm audit for these packages at their current versions.
- Fix: Bump jose to 6.3.1, the Neon driver to 1.2.2, react/react-dom to 19.3.1 and unist-util-visit to 5.2.0 in the same pass as H5-01, then run lint/typecheck/build and smoke-test login and sync.
- Effort: S

## Summary counts
- Critical: 0 (npm reports 1 critical advisory, cross-spawn, dev-only → treated as Low in H5-03)
- High: 1 (H5-01)
- Medium: 0
- Low: 7 (H5-02 … H5-08)
