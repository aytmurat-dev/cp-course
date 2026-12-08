# H8 — Frontend quality audit

## Scope
Files read: `src/app/layout.tsx`, `globals.css`, `page.tsx`, `not-found.tsx`, `login/{page,login-form}.tsx`, `(app)/layout.tsx`, `(app)/admin/{page,create-student-form}.tsx`, `admin/students/[id]/{page (grep only for headings/empty states),reset-password}.tsx`, `(app)/settings/{page,handle-card,password-form}.tsx`, `(app)/topics/{page,[slug]/page,[slug]/admin-problems}.tsx`, all of `src/components/*.tsx`. Also `audit/MAP.md`, `audit/logs/build.log`, `.next/static/chunks`, `.next/server/app`.
Runtime (localhost:3998, `next start`, no env, Playwright chromium): `/login`, `/nope` (404), `/` at 375 and 1280 px; tab order, computed focus outline, horizontal overflow, response status/meta tags. Screenshots: `audit/logs/h8-{login,404,home}-{375,1280}.png`. Server killed afterwards.
Contrast ratios computed with the WCAG formula from the hex values in `globals.css`.

## Not checked (reason)
- Authenticated pages at runtime (no DB / SESSION_SECRET, so /topics, /admin, /settings, topic pages and the translation dialog were assessed from code only). Table/header wrap at 375 px for the logged-in nav is therefore unverified.
- Screen-reader behaviour (no AT available); dialog focus behaviour reasoned from native `<dialog>.showModal()` semantics, not tested.
- Next 16 docs in `node_modules/next/dist/docs/` were not re-read; behaviours cited (default error page, `_global-error`, 404 status) were observed at runtime/in `.next/server/app`.

## Assumptions
- "Authenticated pages noindex" is judged by whether they are reachable to crawlers: they redirect (307) to /login, so exposure is minimal.
- Public marketing page `/` is expected to work even when the DB is down (reasonable expectation, not stated in the spec).

## Checked — no issue found
- Viewport meta present (`width=device-width, initial-scale=1`); `<html lang="uz">`; favicon served; `<title>` template works (`Kirish · CP Kurs`); description present.
- 404: real HTTP 404 plus `<meta name="robots" content="noindex">` (observed).
- No horizontal page overflow on /login, /404 at 375 px (scrollWidth == clientWidth).
- Native `<dialog showModal()>` in `translate-button.tsx` gives focus trap, Esc, top-layer, inert background and return-focus for free; `aria-label` set; close button labelled.
- Login form: labels wrap inputs, `autoComplete=username/current-password`, `required`, `autoFocus`, pending spinner + disabled button, username preserved after error. Password form uses `current-password`/`new-password`, `minLength`.
- Visible focus: `:focus-visible` 2px accent outline is unlayered so it wins over Tailwind's `focus:outline-none`; observed `outline: solid 2px` on all tabbed controls.
- Tables wrapped in `overflow-x-auto` (problem table, admin students table, markdown `.table-wrap`, KaTeX display, `pre`); heatmap `min-w-[640px]` with scroll wrapper.
- Solved state is not colour-only (check icon + `sr-only` text); difficulty has text labels; heatmap has a textual summary above it (student page).
- Contrast OK: fg 15.6:1, muted 6.6:1 (surface), accent 7.2:1, ok/warn/bad 6.6–11:1, button text on accent gradient 7.2–7.7:1, badge text 9:1.
- Fonts: `next/font/google` with subsets latin+cyrillic, self-hosted, `font-display: swap`, preloaded. No `<img>`/`next/image` used (nothing to optimise).
- Bundle: KaTeX/react-markdown/highlight.js client chunk (`.next/static/chunks/2sim8jt4bqzip.js`, 759 KB raw) is only reachable via `lazy(() => import("./markdown"))` in `translate-button.tsx`; not in any route's initial JS (not present in `build-manifest.json` / any route's client-reference manifest). Largest remaining chunks are framework (230 KB, 136 KB) and a 112 KB polyfill chunk (nomodule). Build log shows no first-load size table (Turbopack), so exact per-route first-load JS was not available.

## Findings

[H8-01] Production server errors show Next's default white English error page; no error.tsx / global-error.tsx / loading.tsx
- Severity: High
- Confidence: High
- Location: `src/app/` (no `error.tsx`, `global-error.tsx`, `loading.tsx` anywhere: `find src -name error.tsx -o -name loading.tsx` returns nothing); extends V1C-01
- Evidence: runtime, `/` with DB unreachable (`getProblemCount()` throws) rendered the framework fallback "This page couldn't load / A server error occurred. Reload to try again. / ERROR 1244653328" — white background, English, no header, no navigation, no `<main>` (`document.querySelectorAll('main').length === 0`). Screenshot `audit/logs/h8-home-375.png`.
- Impact: Any DB/Neon hiccup, judge-API failure on the admin student page, or thrown server action error in production gives students a context-free English screen on a dark Uzbek site with no way back except Reload. The public landing page `/` (which only needs a counter) also dies completely when the DB is down. Additionally there is no `loading.tsx`: every navigation to /topics, /topics/[slug], /admin, and especially `/admin/students/[id]` (does `syncUser` + Codeforces fetch inline, up to many seconds) gives no skeleton/pending UI beyond the browser's.
- Fix: add `src/app/error.tsx` (client component, Uzbek text, "Qayta urinish" calling `reset()`, link to /topics) and `src/app/global-error.tsx` (own `<html lang="uz">`/body); add `src/app/(app)/loading.tsx` with a simple skeleton and `(app)/admin/students/[id]/loading.tsx`. Wrap the `getProblemCount()` call on `/` in try/catch (fallback to hiding the stat).
- Effort: S

[H8-02] No error/success announcements: forms and sync status are invisible to screen readers
- Severity: Medium
- Confidence: High
- Location: `src/components/ui.tsx:44-52` (FormError/FormSuccess), `src/components/sync-status.tsx:55-62`, `src/components/translate-button.tsx:63-67`, `src/app/(app)/admin/create-student-form.tsx:36-43`
- Evidence: `grep -rn "aria-live\|role=\"alert\"\|role=\"status\"" src` returns nothing. `FormError` is `<p className="rounded-lg bg-bad/10 ...">{message}</p>` rendered conditionally.
- Impact: A wrong password on /login, "sync error", "Yuklanmoqda…" in the translation dialog, and the one-time generated password (`Credentials`, which is shown once and never again) are not announced; the copy button gives no feedback either. WCAG 4.1.3. Focus also stays on the submit button after an error (only username is re-filled).
- Fix: `FormError`: add `role="alert"`; `FormSuccess` and sync text span: `role="status"` (always-rendered container for sync); `Credentials` wrapper `role="status"` and show "Nusxalandi" after copy.
- Effort: S

[H8-03] Forms lose all typed input on server-side validation error (React 19 form reset)
- Severity: Medium
- Confidence: Medium (code reading; React 19 resets uncontrolled forms after an action — not exercised without DB)
- Location: `src/app/(app)/settings/password-form.tsx:9-20`, `src/app/(app)/admin/create-student-form.tsx:11-18`, `src/app/(app)/topics/[slug]/admin-problems.tsx:152-156` (EditForm)
- Evidence: fields are uncontrolled with no `defaultValue={state.*}` (only login `username` and AddForm `url`/`note` preserve): `<Field label="Ism familiya" name="name" ... autoComplete="off" />`; `<Field label="Joriy parol" name="current" type="password" .../>`.
- Impact: Admin creating a student with a taken username (or too-short password) must retype name and login; admin editing a problem title/note loses the edit on any error; password change with mismatched confirmation clears all three fields. Annoying rather than blocking.
- Fix: return the submitted non-secret values in the action state and pass `defaultValue={state.name}` etc. (as `login` already does for username); keep passwords cleared.
- Effort: S

[H8-04] Low-contrast `text-faint` used for meaningful small text
- Severity: Medium
- Confidence: High
- Location: `src/app/globals.css:11` (`--color-faint: #6b6b7b`); used 37 times, e.g. `src/components/ui.tsx:39` (field hint), `src/app/(app)/admin/page.tsx:73` (`@username`), `problem-table.tsx:21,44`, `activity-heatmap.tsx:49`, `src/app/page.tsx:67`, `.hljs-comment #6b6b85` at `globals.css` (code comments)
- Evidence: computed contrast of #6b6b7b: 3.82:1 on bg #08080c, 3.50:1 on surface #14141b, 3.27:1 on surface-2 #1b1b24 (AA needs 4.5:1 for text <18px). `.hljs-comment` #6b6b85 on #0e0e14: 3.73:1.
- Impact: Field hints, usernames, table headers, "/ total" counts, footer text and code comments in the course theory are hard to read, especially on low-quality displays; fails WCAG 1.4.3.
- Fix: raise `--color-faint` to about `#8a8a9c` (>=5:1 on surface-2) and `.hljs-comment` to about `#8b8ba5`; keep faint only for decorative text.
- Effort: S

[H8-05] Heatmap and header nav have no accessible names / keyboard-reachable detail
- Severity: Low
- Confidence: High
- Location: `src/components/activity-heatmap.tsx:35-46`, `src/components/header.tsx:13`, `src/app/(app)/topics/[slug]/page.tsx:158-171` (pager `<nav>` without label)
- Evidence: day cells are `<span title="3 ta urinish · 02.05.2026" className="aspect-square ...">` with colour as the only visual encoding; `<nav className="ml-auto ...">` has no `aria-label`; page has two `<nav>` landmarks (header + pager) plus the Tabs nav (labelled).
- Impact: Per-day counts are mouse-hover only (no keyboard/touch); the summary line above mitigates for screen readers. Landmark names ambiguous; nav links lack `aria-current`; there is no skip-to-content link and the header repeats on every page.
- Fix: `aria-label="Asosiy menyu"` on header nav and `"Oldingi / keyingi mavzu"` on pager nav; `aria-current="page"` on active NavLink (needs `usePathname`); mark heatmap `role="img" aria-label="<summary>"`; add a skip link in `layout.tsx`.
- Effort: S

[H8-06] 404 page lacks `<h1>` and site chrome; "Kirish" duplicated on login page
- Severity: Low
- Confidence: High
- Location: `src/app/not-found.tsx:5-12`, `src/app/login/page.tsx:15` (Header with `user={null}`)
- Evidence: runtime `/nope`: `h1: 0`; 404 text is `<p className="text-6xl">`; no `<header>`, no title other than the default "CP Kurs" (screenshot `audit/logs/h8-404-375.png`). On /login the header's "Kirish" button links to the same page as the H1 "Kirish".
- Impact: Screen-reader users get no page heading on 404; logged-in users hitting a 404 lose the nav (only a "Bosh sahifaga qaytish" link). Minor UX redundancy on login.
- Fix: render `<h1>404</h1>` + `export const metadata = { title: "Sahifa topilmadi" }` in not-found; optionally include `Header`. Hide the header login button on /login.
- Effort: S

[H8-07] SEO / sharing metadata minimal; no robots.txt, OG tags or metadataBase
- Severity: Low
- Confidence: High
- Location: `src/app/layout.tsx:9-12`
- Evidence: `metadata = { title: {default, template}, description }` only; runtime `/robots.txt` returns 404; no `openGraph`, `metadataBase`, `robots`, `icons`/`apple-touch-icon`; authenticated pages return 307 to /login so they are not indexable in practice (`/topics` -> 307 `/login`).
- Impact: Links shared in Telegram (the course's main channel, see `site.telegram`) render a bare preview; crawlers probe a missing robots.txt. Private pages are protected by the redirect, but an explicit `robots: { index: false }` on `(app)` layout would be a safety net if a page ever becomes public.
- Fix: add `metadataBase`, `openGraph {title, description, locale: "uz_UZ", type: "website"}`; add `src/app/robots.ts` disallowing `/admin`, `/settings`, `/api`; export `metadata.robots = { index: false }` from `(app)/layout.tsx`.
- Effort: S

[H8-08] Problem table keeps 6-7 columns on phones (horizontal scroll) and the translation dialog is inside a table cell
- Severity: Low
- Confidence: Medium (not rendered; authenticated page)
- Location: `src/components/problem-table.tsx:20-65`, `src/app/(app)/admin/page.tsx:41-98`
- Evidence: `<div className="overflow-x-auto card"><table className="w-full text-left">` with `whitespace-nowrap` on difficulty/date cells and 6 columns (status, #, title, platform, difficulty, translate).
- Impact: At 375 px the main student screen scrolls sideways; the translate button (rightmost column) and difficulty can be off-screen, so students may not discover translations. Same for the admin student table (5 columns). Usable but not good.
- Fix: below `sm`, hide `#` and platform columns (`hidden sm:table-cell`) or render rows as stacked cards; keep translate icon next to the title.
- Effort: M

[H8-09] Global KaTeX stylesheet loaded on every page
- Severity: Low
- Confidence: High
- Location: `src/app/layout.tsx:3` (`import "katex/dist/katex.min.css"`)
- Evidence: the single CSS file `.next/static/chunks/033mb_u05mlwm.css` is 64.5 KB raw and contains 33 `@font-face` rules (KaTeX fonts, only fetched when used) — shipped to /login and the home page as well.
- Impact: Extra ~10 KB gzip render-blocking CSS on the public/login pages; minor.
- Fix: import the KaTeX CSS from `components/markdown.tsx` (server side) so it is only included on routes that render Markdown.
- Effort: S
