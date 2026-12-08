# V3S — topics-content — SECURITY

Commit: b738280. Auditor lens: security. Static review only (app not run, no network requests).

## Scope
Read completely (15/15):
- src/app/(app)/topics/page.tsx
- src/app/(app)/topics/[slug]/page.tsx, actions.ts, admin-problems.tsx
- src/lib/content.ts, course-parser.ts, topic-parser.ts, remark-callouts.ts, problems.ts
- src/components/markdown.tsx, code-block.tsx, translate-button.tsx, translation-action.ts, problem-list.tsx, problem-table.tsx

Context only (not counted as coverage): src/lib/judges/problem-info.ts, src/lib/judges/types.ts, src/lib/auth.ts, src/db/schema.ts (lines 77-111), next.config.ts, content/topics/*.md (grep for raw HTML), node_modules: react-markdown 10.1.0, html-url-attributes, rehype-katex 7.0.1, katex 0.16.47, property-information, next/dist/compiled/react-dom 19.x, next/dist/docs (data-security.md, redirect.md).

## Unread files
None.

## Assumptions
- A1. The admin role is fully trusted. People with git push access or DB write access (`DATABASE_URL`) are trusted insiders; a vulnerability that needs that access is rated lower than one reachable by a student.
- A2. `problem_translations` rows are produced out-of-band (no writer in repo). Since the commit message describes them as translations of problem statements, I assume the source text comes from third parties (Codeforces/AtCoder/Kep statements, Codeforces gyms can be created by anyone) and probably goes through a machine/LLM translation step. The real pipeline is not in the repo; this affects the Confidence of V3S-01.
- A3. No Content-Security-Policy or other security headers exist (`next.config.ts` has no `headers()`; Vercel-level headers are out of my scope, H3 should confirm).
- A4. Browser behaviour assumed per current Chromium/Firefox: top-level navigation to `data:` URLs is blocked; `<iframe srcdoc>` documents inherit the embedding page's origin; an inserted `<meta http-equiv="refresh">` is honoured.
- A5. Production React is the copy bundled by Next (`node_modules/next/dist/compiled/react-dom`), which I inspected for URL/event-handler handling.

## Checked — no issue found
- AuthZ: all 4 exported actions in `topics/[slug]/actions.ts` (`addProblem` via `addProblemImpl`:38, `updateProblem`:90, `deleteProblem`:111, `moveProblem`:121) call `requireAdmin()` as the first statement, before any DB read/write or outbound fetch. `addProblemImpl`, `readDifficulty`, `readRating`, `revalidate` are NOT exported (not callable as endpoints); the only other export is a type. `requireAdmin()`'s `redirect()` is outside every try/catch (only `fetchProblemInfo` is wrapped, :58-63), so it is not swallowed (matches docs `redirect.md:51`).
- `getTranslation` (`translation-action.ts:8-11`): `requireUser()` first; drizzle `eq()` is parameterized (no SQLi); it is the file's only export.
- CSRF: Next 16 server actions are POST-only + Origin vs Host check (`node_modules/next/dist/docs/01-app/02-guides/data-security.md:548-552`); `next.config.ts` has no `serverActions.allowedOrigins` widening.
- topic_slug: `addProblem` checks the slug against course.yaml (`actions.ts:40`); update/delete/move take the slug from the DB row for `revalidatePath`. Problem ids are global admin-managed records (no per-user ownership), so there is no IDOR beyond "admin can edit any problem", which is intended.
- Path traversal: the URL slug is never used to build a filesystem path. `content.ts:20-27` reads only `readdirSync` entries plus `course.yaml`; `_`-prefixed files are skipped (`_template.md` not exposed); a slug only resolves if it is in course.yaml (`content.ts:35-37`). Frontmatter/yaml are parsed with zod (`topic-parser.ts:6-9`, `course-parser.ts:7-17`).
- Link schemes in Markdown: react-markdown 10.1.0 runs `defaultUrlTransform` on the final hast after all rehype plugins (`react-markdown/lib/index.js:346-383`), so `javascript:`/`data:`/`vbscript:` in `href/src/action/formAction/...` are blanked for raw-HTML elements too. The custom `a` (`markdown.tsx:19-26`) receives the already-transformed href and drops every other attribute (e.g. `target`, `ping`).
- React 19 (Next-bundled react-dom) replaces `javascript:` URLs in `href/src/action` (`sanitizeURL`) and drops every `on*` prop (`react-dom-client.production.js:14731`), so `onerror=`-style attributes from raw HTML never reach the DOM.
- KaTeX: rehype-katex 7.0.1 passes only user `settings` (none given) to `katex.renderToString` (`rehype-katex/lib/index.js:86-90`); KaTeX `trust` is undefined (false), so `\href`, `\url`, `\htmlData` etc. are disabled. `maxExpand` default limits macro bombs.
- No `dangerouslySetInnerHTML` anywhere in `src/` (grep). rehype-highlight outputs hast; `CodeBlock` copies via `innerText`.
- Problem `title`/`note` (from the judge `<title>` or admin input) are rendered only as React text nodes (`problem-table.tsx:47,52`, `admin-problems.tsx:36,38`, `translate-button.tsx:51`) and as plain `window.confirm` text (`admin-problems.tsx:53`).
- Difficulty is enum-checked (`actions.ts:15-17` against `DIFFICULTIES`); rating is an integer 1..4999 (`actions.ts:19-24`).
- SSRF host check: exact hostname compare after stripping `www.`/`m\d?.` rejects `atcoder.jp.evil.com` and `atcoder.jp.`; Fetch rejects URLs with userinfo (`u:p@atcoder.jp`). Codeforces/Kep lookups build their URLs from numeric keys, not from admin input; only the AtCoder branch fetches the admin URL (see V3S-03).
- Caching: `getCourse`, `getProblemsBySlug`, `getCurrentUser` use React `cache` (per request); `cfCache` (problem-info.ts:10) is module-level but holds public data only; pages are dynamic (cookies via `requireUser`); `revalidatePath` targets only course data. No per-user data is cached across users.
- Client components: they import only types from `@/db/schema` (`import type`); `content.ts` is `server-only`; `AdminProblems` (full rows) renders only when `isAdmin` (`[slug]/page.tsx:122-126`); students get only the open topic's problem rows + their own solves map.
- Info leakage: the admin hint `content/topics/{slug}.md` is gated by `isAdmin` (`[slug]/page.tsx:109`); `JudgeError` messages (hostname + HTTP status) reach only the admin; other errors are replaced by a generic text (`actions.ts:62`).
- `getTranslation` returns any translation by key to any logged-in user, including keys not attached to a topic. All students have the same access and translations are not per-user, so this is acceptable. Optional hardening: require the key to exist in `topic_problems`.
- Unauthenticated: `generateMetadata`/`notFound()` call `getCourseTopic` before `requireUser` (`[slug]/page.tsx:15-27`). At most this reveals topic titles from course.yaml, which is already public in the repo.

## Findings

[V3S-01] DB problem translations rendered as raw, unsanitized HTML for all users, including the admin
- Severity: Medium
- Confidence: Medium (raw HTML rendering is confirmed from code; whether the out-of-repo translation pipeline can carry attacker HTML is unknown. It would be confirmed by checking how `problem_translations.body` is produced, and by rendering a test row containing `<iframe srcdoc>` / `<meta http-equiv=refresh>` in a local dev instance)
- Location: src/components/markdown.tsx:13-16; src/components/translate-button.tsx:22-23,64; src/components/translation-action.ts:10-11; src/app/(app)/topics/[slug]/admin-problems.tsx:45
- Evidence:
  ```
  markdown.tsx:15   // rehype-raw — matndagi HTML (masalan <details>) uchun. Kontentni faqat admin yozadi.
  markdown.tsx:16   rehypePlugins={[rehypeRaw, rehypeKatex, [rehypeHighlight, { detect: false, ignoreMissing: true }]]}
  translation-action.ts:10  const [row] = await db.select().from(problemTranslations).where(eq(problemTranslations.problemKey, problemKey));
  translate-button.tsx:64   {body ? <Markdown>{body}</Markdown> : <p className="text-muted">Yuklanmoqda…</p>}
  html-url-attributes: urlAttributes = { action, cite, data, formAction, href, icon, itemId, manifest, ping, poster, src }  // no srcdoc
  ```
  `package.json` has no `rehype-sanitize`. React drops `on*` props and `javascript:` URLs, and react-markdown's urlTransform covers only the URL attributes above. Elements such as `<iframe srcdoc="…">`, `<meta http-equiv="refresh">`, `<form action="https://…">`, `<style>`, `<base href>`, `<img src="https://…">` all pass through.
- Impact: the code comment says "content is written only by admin", but translation bodies come from a separate, out-of-repo pipeline built from third-party statements (A2). If any HTML survives into `body`, it renders in the modal for every student and for the admin (`admin-problems.tsx:45` uses the same `TranslateButton`). Scenario: a translated statement carries an `<iframe srcdoc>` whose inner script inherits the site origin. When the admin opens the translation, that script can call the admin's server actions (`createStudent`, `resetPassword`) with the admin's cookies. Without any script at all, `<meta http-equiv=refresh>` or a `<form action>`/`<style>` overlay can send students to a fake login page, and `<img>` can track student IPs. No CSP limits any of this (A3). Exploitation needs write access to the DB or control over the translation input, so this is not Critical.
- Fix: translations need no raw HTML. Render them with HTML disabled; react-markdown then turns raw nodes into escaped text (`lib/index.js` transform: `raw` becomes `text`):
  ```tsx
  export function Markdown({ children, allowHtml = false }: { children: string; allowHtml?: boolean }) {
    const rehype = [...(allowHtml ? [rehypeRaw, [rehypeSanitize, schema]] : []), rehypeKatex, [rehypeHighlight, {...}]];
  ```
  Keep `<Markdown>` (no HTML) in `translate-button.tsx`, and use `allowHtml` only for topic content (see V3S-02). Also add a CSP header (H3).
- Effort: S

[V3S-02] Topic markdown (git) allows arbitrary HTML/script that is server-rendered without a sanitizer
- Severity: Low
- Confidence: High
- Location: src/components/markdown.tsx:15-16; src/app/(app)/topics/[slug]/page.tsx:88
- Evidence:
  ```
  [slug]/page.tsx:88  <Markdown>{content!.body}</Markdown>          // server component → SSR HTML
  react-dom-server (Next-bundled) pushScriptImpl: target.push(("" + children).replace(scriptRegex, scriptReplacer))
  $ awk '/^```/{f=!f;next} !f' content/topics/*.md | grep -oE "<[a-zA-Z][a-zA-Z0-9-]*" | sort | uniq -c
        1 <br
       12 <details
       12 <summary
  ```
- Impact: during SSR, React writes an inline `<script>` from a topic file into the HTML, and the browser runs it on page load. `<iframe srcdoc>`, `<meta refresh>`, `<style>` and external `<img>`/`<form>` also pass, the same as in V3S-01. Writing to `content/topics` requires git push (deploy) access, which already gives code execution, so this is defense in depth. The realistic risk is content produced with the AI prompt in `docs/CONTENT_GUIDE.md` or pasted from external sources and merged without HTML review. The content actually needs only `<details>`, `<summary>` and `<br>`.
- Fix: add `rehype-sanitize` after `rehypeRaw` and before KaTeX/highlight. Extend `defaultSchema` (it already allows details/summary/br) with the classes the pipeline needs: `code` className `language-*`, `math-inline`, `math-display`; `blockquote`/`p` className `callout`, `callout-*`, `callout-title`:
  ```ts
  const schema = { ...defaultSchema, attributes: { ...defaultSchema.attributes,
    code: [["className", /^language-./, "math-inline", "math-display"]],
    blockquote: [["className", "callout", /^callout-/]], p: [["className", "callout-title"]] } };
  rehypePlugins={[rehypeRaw, [rehypeSanitize, schema], rehypeKatex, [rehypeHighlight, {...}]]}
  ```
  Optionally make `scripts/check-content.ts` fail on any tag outside {details, summary, br}.
- Effort: M

[V3S-03] Problem URL check does not enforce scheme/port; raw admin URL is stored as a link and fetched with redirects followed
- Severity: Low
- Confidence: High
- Location: src/lib/problems.ts:25-35,41-44,53-60; src/app/(app)/topics/[slug]/actions.ts:59,77; context: src/lib/judges/problem-info.ts:44,51-53, src/lib/judges/types.ts:20-25
- Evidence:
  ```
  problems.ts:32  const host = url.hostname.replace(/^www\./, "").replace(/^m\d?\./, "");   // protocol, port never checked
  problems.ts:42  const m = path.match(/^\/contests\/[^/]+\/tasks\/([^/]+)$/);                // any chars in task id
  problems.ts:59  return url;                       // AtCoder + CF gym: raw admin input stored as topic_problems.url
  problem-info.ts:44  if (contest >= 100000) return { title: `Gym ${key.slice(3)}`, ... };  // gym: no fetch at all
  types.ts:21  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store", ... }); // redirect: follow (default)
  $ node -e 'new URL("customapp://codeforces.com/gym/100001/problem/B?x=1")'  -> customapp: codeforces.com /gym/100001/problem/B
  $ node -e 'new URL("https://m7.atcoder.jp:8443/contests/a/tasks/b")'        -> https: m7.atcoder.jp 8443
  ```
- Impact: (a) Any scheme whose URL parses with the right host passes: a non-special scheme with `//codeforces.com/gym/…` gets hostname `codeforces.com`. Gym URLs need no fetch, so the raw string is saved and rendered as the "↗" problem link for every student (`problem-table.tsx:46`, `translate-button.tsx:52`, `admin-problems.tsx:35`). React blocks `javascript:` and browsers block top-level `data:` navigation, so what remains is launching OS app-protocol handlers or other non-http targets. That needs the admin to paste a crafted link (e.g. one "suggested" by a student). (b) AtCoder: the admin URL is fetched as given (any port on `*.atcoder.jp` subdomains matched by `m\d?.`/`www.`). `fetch` follows redirects to any host, and the page `<title>` goes back into the DB. So an open redirect on atcoder.jp would turn this into a limited server-side request to an arbitrary URL. Admin-only either way.
- Fix: in `parseProblemUrl` require `url.protocol === "https:" || url.protocol === "http:"`, `!url.username && !url.password && !url.port`. Tighten ids (`/^\/contests\/([a-z0-9_-]+)\/tasks\/([a-z0-9_]+)$/`). In `canonicalProblemUrl`, always rebuild the stored URL from parsed parts (`https://atcoder.jp/contests/${c}/tasks/${t}`, `https://codeforces.com/gym/${id}/problem/${idx}`) and fetch that canonical URL. Pass `redirect: "manual"` (treat 3xx as "not found") for the problem-info fetch.
- Effort: S

[V3S-04] Admin problem actions lack schema validation (NaN ids, unbounded title/note) and getTranslation does not type-check its argument
- Severity: Low
- Confidence: High
- Location: src/app/(app)/topics/[slug]/actions.ts:70,91-95,114,122; src/components/translation-action.ts:8-10
- Evidence:
  ```
  actions.ts:91   const id = Number(form.get("id"));                  // "" / "abc" → 0 / NaN, passed to WHERE
  actions.ts:92   const title = String(form.get("title") ?? "").trim(); // no max length
  actions.ts:95   const note = String(form.get("note") ?? "").trim();   // no max length
  actions.ts:114  .where(eq(topicProblems.id, Number(form.get("id"))))
  translation-action.ts:8  export async function getTranslation(problemKey: string) {  // TS type only; runtime value is client-controlled
  ```
  zod is a dependency (used for content) but not used for any action input.
- Impact: these checks run after `requireAdmin`/`requireUser`, so nothing is bypassed. A malformed or replayed admin request passes NaN into SQL, and the outcome (driver error / unhandled exception vs. no match) depends on neon-http serialization. Arbitrarily long `title`/`note` are stored and shown to every student. `getTranslation` accepts any serializable value from any student (non-string or huge keys), which can produce unhandled 500s and log noise. Robustness/hardening only.
- Fix: parse each action's FormData with zod, e.g. `z.object({ id: z.coerce.number().int().positive(), title: z.string().trim().min(1).max(200), note: z.string().trim().max(500), dir: z.enum(["up","down"]) })`, and return a form error on failure. In `getTranslation`: `if (typeof problemKey !== "string" || !/^(cf|ac|kep):[A-Za-z0-9_]{1,40}$/.test(problemKey)) return null;`.
- Effort: S
