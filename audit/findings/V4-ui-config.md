# V4 — ui-config (security + correctness/reliability)

## Scope
Read completely (17 files): src/app/layout.tsx, src/app/page.tsx, src/app/not-found.tsx, src/app/globals.css, src/components/ui.tsx, src/components/activity-heatmap.tsx, src/components/submit-button.tsx, next.config.ts, eslint.config.mjs, tsconfig.json, drizzle.config.ts, vercel.json, package.json, .env.example, .gitignore, content/course.yaml, scripts/check-content.ts.
Also read for context (not counted): MAP.md, src/lib/{course-parser,topic-parser,activity,content,auth,problems}.ts, src/config.ts, src/components/header.tsx, remark-callouts.ts (throw grep only).
Commands run: `npm run check-content` (log: audit/logs/V4-check-content.log, result "51 topics, 12 written, 0 errors, 0 warnings"); a throwaway `tsx` script in the scratchpad exercising `buildActivity` (no DB, no network).

## Unread files
None.

## Assumptions
- Findings already in other units are cited by ID, not repeated (H3-02/H3-03/H6-02 headers; H6-03/H4-07/V3C-01 `/` fails on DB/content error; H6-04 content not validated at build; H6-05 typecheck; H4-04 no CHECK constraints; V1C-01 no error boundary).
- "Public" = unauthenticated visitor. Neon region and Vercel plan are not stated in the repo (README only says Hobby).
- Severity is for a small course site (students are known, admin-created accounts).

## Checked — no issue found
- `/` (src/app/page.tsx): shows only aggregate counts (chapters, topics, distinct problem count) plus static text; `Header` receives `SessionUser` (id, username, name, role, lastSyncedAt; no hash). No PII reaches anonymous users. All strings are JSX text (no `dangerouslySetInnerHTML` anywhere in scope).
- ui.tsx / heatmap / submit-button: no raw HTML, no `dangerouslySetInnerHTML`, no user-controlled `href`/`style` (heatmap `style` is a constant; ProgressBar width is a number from `Math.round`). Keys are unique (`day.date`, `day-${i}`, `empty-${i}`, LEVELS classes).
- Every `<Button>` caller passes an explicit `type` (grep), so the missing default `type` does not submit forms by accident.
- `buildActivity` time-zone logic (UTC+5 fixed, no DST) behaves consistently with `formatDate` (`Asia/Tashkent`): empty data gives 53x7 grid with 366 cells and zero totals; a day-boundary test (19:01Z = next Tashkent day) groups correctly; future-dated attempts are ignored without crashing.
- `useFormStatus` is used inside a child of the `<form>` (correct); `pending` disables the button and shows a spinner.
- not-found.tsx: valid root-level `not-found`, inherits root layout (`flex-1` works with body `flex-col`), no data access, links to `/`.
- layout.tsx: `lang="uz"`, fonts via `next/font/google` (self-hosted at build; latin subset includes U+02BB/02BC used by Uzbek), KaTeX CSS imported, metadata template present.
- next.config.ts: no `images`/remote patterns (no `next/image` usage in scope), no rewrites/redirects, no `serverActions.allowedOrigins` override (default same-origin). `@tailwindcss/turbopack` exists in node_modules (v4.3.3); no postcss config needed with Turbopack.
- `.gitignore`: `.env*` + `!.env.example` is correct; `git ls-files | grep env` shows only `.env.example`. `.env.example` has placeholders only.
- package.json scripts: no pre/postinstall hooks; only `db:push`/`db:studio`/`admin` touch a DB (see H3-01, H4-01, V1S-06).
- check-content.ts path handling: all paths are built from `process.cwd()` + constants; file names come from `readdirSync` of a fixed directory and are only read, never executed or written. No traversal surface.
- course.yaml: 51 slugs, all kebab-case, unique, titles non-empty; the 12 existing topic files all map to a course slug; every `prerequisites` entry exists and points to an earlier topic in course order (checked by grep + parser).
- Missing security headers/CSP: already H3-02, H3-03, H6-02 (not repeated).

## Findings

[V4-01] A single out-of-enum `difficulty` row crashes the whole page that renders it
- Severity: Medium
- Confidence: Medium
- Location: src/components/ui.tsx:80-94
- Evidence:
  ```
  const DIFFICULTY: Record<Difficulty, { label: string; cls: string }> = {...}
  export function DifficultyLabel({ difficulty, rating }) {
    const d = DIFFICULTY[difficulty];
    return (<span className={`text-sm font-semibold ${d.cls}`}>
  ```
- Impact: `difficulty` is a plain text column with no CHECK (H4-04). If a row ever holds a value outside easy/medium/hard (Studio/SQL edit, or an enum rename), `d` is undefined and `d.cls` throws a TypeError during server render. `DifficultyLabel` is used by problem-table.tsx (every `/topics/[slug]` view, student page) and admin-problems.tsx, so the topic page fails for all users and there is no error boundary (V1C-01). `PlatformBadge` degrades more softly (renders an empty badge with class "undefined") but has the same unguarded lookup.
- Fix: Fall back instead of throwing: `const d = DIFFICULTY[difficulty] ?? { label: "—", cls: "text-muted" };` and similarly `PLATFORM_STYLE[platform] ?? ""`; add the DB CHECK from H4-04.
- Effort: S

[V4-02] Public landing page advertises 51 "mavzu" although only 12 have content
- Severity: Low
- Confidence: High
- Location: src/app/page.tsx:25-26,50-54
- Evidence:
  ```
  const topicCount = getCourseTopics().length;   // all slugs in course.yaml
  <Stat label="mavzu" value={topicCount} />
  ```
  check-content output: `Kurs: 51 ta mavzu, shundan 12 tasi yozilgan.`
- Impact: The first thing an anonymous visitor sees overstates the course ~4x; 39 of 51 topics render as "Tez orada" after login (`isAvailable`). Also the problem count is DB-driven, so `/` shows a different number after every admin edit.
- Fix: Count only available topics (`t.content !== null`, or use `isAvailable` with the problems map) or label it "reja bo'yicha mavzu".
- Effort: S

[V4-03] check-content does not cover several runtime/consistency failure classes
- Severity: Low
- Confidence: Medium
- Location: scripts/check-content.ts:14-48
- Evidence:
  ```
  const files = fs.readdirSync(DIR).filter(...)        // throws ENOENT if cwd/content/topics missing (runtime guards with existsSync)
  if (/^#\s/m.test(t.body)) err(... H1 ...)            // also matches "# " lines inside ``` fences
  for (const p of t.prerequisites) if (!courseSlugs.has(p)) err(...)   // existence only
  ```
- Impact: Verified the script uses the same `parseTopic`/`parseCourse` as runtime, so frontmatter/YAML/schema crashes ARE caught. Not caught: (a) Markdown is never rendered, so a callout/raw-HTML/KaTeX problem is only found by visiting the page (rehype-katex does not throw by default, so crash risk is low, but broken math is not detected); (b) prerequisites that reference themselves, form a cycle, or point to a LATER topic; (c) a topic with an empty body (becomes "available" with a blank page); (d) false positive: a `# comment` line inside a fenced Python/shell block is reported as an H1 error; (e) it only works when run from the repo root (`process.cwd()`), with a raw stack trace otherwise; (f) it is not part of `build` (H6-04).
- Fix: Strip fenced code before the H1 regex; add checks `prereq !== slug`, prereq index < topic index, `body.trim().length > 0`; wrap the directory read like `content.ts`; optionally render each body once with the same `Markdown` pipeline via `react-dom/server`; run it from a `prebuild` script.
- Effort: M

[V4-04] SubmitButton lets caller props silently override the confirm handler and `type`
- Severity: Low
- Confidence: High
- Location: src/components/submit-button.tsx:13-20
- Evidence:
  ```
  <Button type="submit" pending={pending}
    onClick={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}
    {...props} />
  ```
- Impact: `{...props}` comes last, so a future caller passing `onClick` (or `type`) disables the destructive-action confirmation with no warning. Today no caller does (checked: callers pass variant/className/disabled/aria-label/confirm only), so this is latent. `window.confirm` also silently returns false when a browser/in-app webview suppresses dialogs, making the delete/unlink buttons look dead.
- Fix: Put `{...props}` first, then compose: `onClick={(e) => { props.onClick?.(e); if (confirm && !window.confirm(confirm)) e.preventDefault(); }}`.
- Effort: S

[V4-05] ProgressBar is not clamped and has no accessible name
- Severity: Low
- Confidence: High
- Location: src/components/ui.tsx:54-64
- Evidence:
  ```
  const pct = total ? Math.round((value / total) * 100) : 0;
  role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
  ```
- Impact: When `value > total` (possible today: V1C-12, orphaned `topic_problems` counted on one page but not another) `aria-valuenow` exceeds `aria-valuemax` (invalid ARIA), the bar shows full-green only if exactly 100 (so 101-% shows the gradient "unfinished" style while fully clipped), and negative values would give a negative width. There is no `aria-label`, so screen readers announce an unnamed bar.
- Fix: `const pct = total > 0 ? Math.min(100, Math.max(0, Math.round(value / total * 100))) : 0;` and `pct >= 100` for the green state; add an `aria-label` prop.
- Effort: S

[V4-06] `text-faint` / hljs comment colour fails WCAG AA contrast
- Severity: Low
- Confidence: Medium
- Location: src/app/globals.css:12,230-233 (used by ui.tsx:39 hints, heatmap.tsx:3,49, page.tsx:67)
- Evidence: `--color-faint: #6b6b7b;` on `--color-surface: #14141b` (card) — my calculation gives about 3.5:1 (3.8:1 on `--color-bg`); `.hljs-comment { color: #6b6b85 }` on `#0e0e14` about 3.9:1. Text sizes are 10-14px.
- Impact: Field hints, heatmap labels, footer and code comments are hard to read for low-vision users; below the 4.5:1 AA requirement for small text. (Computed by hand, not with a tool.)
- Fix: Lighten `--color-faint` to about `#8a8a9b` and the comment colour to about `#8b8ba5`.
- Effort: S

[V4-07] No print stylesheet: printing a topic produces near-invisible text
- Severity: Low
- Confidence: Medium
- Location: src/app/globals.css:23-35,56-60 (no `@media print` anywhere)
- Evidence: `html { color-scheme: dark }`, body background is a CSS gradient, `.prose-cp { color: #d9d9e3 }`.
- Impact: Browsers drop backgrounds when printing/"Save as PDF" by default, leaving light-grey text on white paper; students who print theory pages get unreadable output. Related narrow-screen gap: `.prose-cp` has no `overflow-wrap`, and inline `.katex` has no overflow handling (only `.katex-display` does), so a long URL or long inline formula can widen the page on phones. (Not reproduced; needs a long-token topic to confirm.)
- Fix: Add `@media print { body { background:#fff; color:#000 } .prose-cp { color:#000 } ... }` and `.prose-cp { overflow-wrap: anywhere }`.
- Effort: S

[V4-08] Heatmap: hover-only tooltips and a grid that is wider than its `min-w` box
- Severity: Low
- Confidence: Medium
- Location: src/components/activity-heatmap.tsx:6,22,38-42
- Evidence:
  ```
  gridTemplateColumns: `20px repeat(53, minmax(9px, 1fr))`   // 20 + 53*9 + 53 gaps*3 = 656px
  <div className="min-w-[640px]">   ... title={`${day.count ...} ta urinish · ${formatDay(day.date)}`}
  ```
- Impact: Counts/dates exist only in a native `title`, which is unavailable on touch screens and for keyboard/screen-reader users; the coloured cells carry no text alternative at all. The 9px minimum tracks plus gaps total 656px, so the grid overflows its 640px wrapper by ~16px (still scrollable inside `overflow-x-auto`, so cosmetic). Admin-only page today (students/[id]), hence Low.
- Fix: Set `min-w-[660px]`; add a visually-hidden summary (e.g. "N urinish, M faol kun") and `role="img"`/`aria-label` on the grid.
- Effort: S

[V4-09] `.gitignore` has no entries for DB dumps, local tool settings or audit output
- Severity: Low
- Confidence: Medium
- Location: .gitignore:33-45
- Evidence: only `.env*`, `*.pem`, `.vercel`, `/.playwright-mcp` are listed; no `*.sql`/`*.dump`, `.claude/`, `/audit/`, `*.log`.
- Impact: H4-03 notes admin content exists only in DB and the repo has no backup procedure; the natural next step (a `pg_dump`/export file with password hashes and student data in the repo root) would show up as an untracked file one `git add .` away from being committed. `audit/` (findings, logs) is currently untracked and likewise only protected by habit. No secret is committed today (`git ls-files` shows only `.env.example`).
- Fix: Add `*.sql`, `*.dump`, `*.log`, `/backups/`, `.claude/settings.local.json` (and decide on `/audit/`).
- Effort: S

[V4-10] ESLint has no type-aware rules, so floating/misused promises are not flagged
- Severity: Low
- Confidence: Medium
- Location: eslint.config.mjs:5-16
- Evidence: config is only `...nextVitals, ...nextTs` plus default ignores (`scripts/`, `drizzle.config.ts` are linted, but no `parserOptions.projectService`).
- Impact: The codebase has several fire-and-forget async patterns (`after(syncUser)`, detached `Promise.race` — V1C-05) that `@typescript-eslint/no-floating-promises` would surface; with the default config they pass `npm run lint` silently. There is no CI anyway, so lint only runs if someone remembers.
- Fix: Add `{ languageOptions: { parserOptions: { projectService: true } }, rules: { "@typescript-eslint/no-floating-promises": "error", "@typescript-eslint/no-misused-promises": "error" } }` (expect a few initial hits).
- Effort: S

[V4-11] `@types/node` ^20 does not match `engines.node` 24.x
- Severity: Low
- Confidence: High
- Location: package.json:40,52
- Evidence: `"@types/node": "^20"` and `"engines": { "node": "24.x" }` (local node in this audit sandbox is v22.23.5, see also H6-06).
- Impact: Type-checking happens against Node 20 APIs while runtime is Node 24; newer APIs type-error and removed/changed ones go unnoticed. Minor.
- Fix: `"@types/node": "^24"`.
- Effort: S

[V4-12] `vercel.json` pins region `fra1` but the Neon region is not documented anywhere
- Severity: Low
- Confidence: Low
- Location: vercel.json:3
- Evidence: `"regions": ["fra1"]`; `.env.example:2` shows `ep-xxx.region.aws.neon.tech`; README/docs contain no region statement (grep for region/fra1/Frankfurt only hits the cron line).
- Impact: Every page runs several sequential Neon HTTP queries (auth lookup, problems, solves). If the Neon project is not in AWS eu-central-1, each round trip adds 80-150 ms. Unconfirmed — would be confirmed by comparing the Neon project region with `fra1`. Cron schedule `0 1 * * *` (06:00 Tashkent) and Hobby once-daily limit are consistent with README.
- Fix: Document the Neon region in README and keep it equal to the Vercel region.
- Effort: S

[V4-13] drizzle.config.ts passes an unchecked `DATABASE_URL!` to drizzle-kit
- Severity: Low
- Confidence: High
- Location: drizzle.config.ts:4-5,11
- Evidence:
  ```
  config({ path: ".env.local" });
  config();
  dbCredentials: { url: process.env.DATABASE_URL! },
  ```
- Impact: With no variable set, `db:push`/`db:studio` fail with a generic drizzle-kit "url required" error instead of a clear message; with it set, whichever of `.env.local`/`.env` has it is used — the same file-resolution mismatch with Next already described in H3-01/H4-02 (not repeated). `out: "./drizzle"` is configured but no migrations exist (H4-01).
- Fix: `if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set (.env.local)");` before `defineConfig`.
- Effort: S

[V4-14] Root layout: KaTeX CSS is loaded on every route, and metadata is minimal
- Severity: Low
- Confidence: Medium
- Location: src/app/layout.tsx:3,8,10-13
- Evidence:
  ```
  import "katex/dist/katex.min.css";            // global, also on /login, /settings, 404
  const jetbrains = JetBrains_Mono({ ..., subsets: ["latin"] });
  export const metadata = { title: {...}, description: site.description };   // no metadataBase / robots / openGraph
  ```
- Impact: Login, settings, admin and 404 pages download the KaTeX stylesheet (about 25 KB plus font-face declarations) though only topic pages need it (cf. V3C-09 perf). Without `metadataBase`, any relative OG/canonical URL added later will warn or resolve to localhost at build; authenticated pages have no `robots` noindex (they redirect to /login for crawlers, so impact is minimal). Uses the global `LayoutProps<"/">` type, which exists only after `next typegen`/build (H6-05).
- Fix: Import the KaTeX CSS inside `src/components/markdown.tsx` (or the topic page) instead of the root layout; add `metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://<domain>")` when a canonical domain is known.
- Effort: S

## Summary
C 0 / H 0 / M 1 / L 13. No exploitable security issue found in this zone; the public `/` exposes aggregates only.
