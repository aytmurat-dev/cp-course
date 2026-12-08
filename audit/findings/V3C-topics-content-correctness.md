# V3C — topics-content — Correctness & Reliability

Auditor unit: V3C · Lens: correctness & reliability · Commit: b738280 · Date: 2026-12-08

## Scope
All 16 scope files read completely (whole-file Read):
- src/app/(app)/topics/page.tsx
- src/app/(app)/topics/[slug]/page.tsx, src/app/(app)/topics/[slug]/actions.ts, src/app/(app)/topics/[slug]/admin-problems.tsx
- src/lib/content.ts, src/lib/course-parser.ts, src/lib/topic-parser.ts, src/lib/remark-callouts.ts, src/lib/problems.ts
- src/components/markdown.tsx, src/components/code-block.tsx, src/components/translate-button.tsx, src/components/translation-action.ts, src/components/problem-list.tsx, src/components/problem-table.tsx

Context consulted (not coverage): src/lib/judges/problem-info.ts, src/lib/judges/types.ts, key-building lines of src/lib/judges/{codeforces,atcoder,kep}.ts, src/lib/progress.ts, src/db/schema.ts, src/db/index.ts, content/course.yaml, content/topics/*.md (callout / code-fence usage), scripts/check-content.ts, next.config.ts, src/components/submit-button.tsx, ProgressBar/Button in src/components/ui.tsx, Next 16.4.2 docs in node_modules/next/dist/docs (server-actions guide, revalidatePath, error handling, output file tracing) and node_modules/next/dist/build/collect-build-traces.js.

Local verification (no app run, no network): small scratch scripts (outside repo) ran the real markdown plugin chain (react-markdown + gfm + math + remark-callouts + rehype-raw/katex/highlight) on edge cases and on all 12 topic files, ran `parseProblemUrl`/`canonicalProblemUrl` on sample URLs, and ran `npm run check-content` equivalent (`tsx scripts/check-content.ts`: 0 errors, 0 warnings).

## Unread files
None (0 of 16 scope files unread).

## Assumptions
- Single admin account in practice; students use one browser tab at a time. Severity calibrated for a small course site (tens–hundreds of students).
- Deployment = Vercel Git integration, `npm run build` = `next build` (package.json:7); no CI, so nothing runs `check-content` automatically.
- Kep.uz `attempts[].problemId` is the same numeric id as in `/practice/problems/problem/<id>` (not verifiable offline).
- Part-relative numbering (Part 1 ch.1 = "1.1" and Part 2 ch.1 = "1.1") is an intended design choice, not a bug.
- Render timings below were measured on the audit container (warm second render); Vercel CPU may differ.

## Checked — no issue found
- Problem-key consistency with sync: URL parser and sync produce identical keys — CF `cf:<contest><INDEX>` (index upper-cased on both sides, problems.ts:39 / codeforces.ts:86), AtCoder `ac:<task_id>` (task id, not contest, so ABC/ARC shared tasks match; atcoder.ts:39), Kep `kep:<Number(id)>` (leading zeros normalised; kep.ts:78). Verified with scratch run (`.../problem/1234/a` → `cf:1234A`, `kep.uz/.../012` → `kep:12`).
- Duplicate add in normal use: pre-check on (topic_slug, problem_key) at actions.ts:51-55 plus DB unique index; Next dispatches Server Actions one at a time per client (docs: server-actions.md "Sequential dispatch"), so double-clicks cannot race.
- Position gaps after delete are harmless: `moveProblem` uses nearest strictly lower/higher position, `addProblem` uses `max+1`; first problem gets 1.
- Boundary moves: no neighbour → early return; UI disables ↑ on first / ↓ on last.
- Unknown slug → `notFound()` (page.tsx:25); unavailable topic hidden from students (page.tsx:31); unknown prerequisites silently filtered (page.tsx:46); `_template.md` and non-.md files skipped (content.ts:22); missing topic file → "Tez orada".
- React `cache` on `getCourse`/`getProblemsBySlug`: per request; `getProblemCount` reuses the same cached promise inside `Promise.all`; no stale cache across action + re-render (actions do not call the cached getters except static course data).
- File tracing: key `"/**"` is matched with picomatch `{dot:true, contains:true}` against every app route (verified: `/`, `/topics/[slug]/page`, `/(app)/topics/[slug]/page` all match) — content/ is bundled; `process.cwd()` resolution fine.
- KaTeX errors do not crash render: rehype-katex 7.0.1 catches and falls back (`throwOnError:false` retry, then `katex-error` span) — verified with `$\frac{1}{$`.
- rehype-highlight 7.0.2 with unknown language only emits `file.message` (verified with ```` ```foo ````); `ignoreMissing` is an obsolete option (no-op). All 71 fences in content are `cpp`/`text`.
- remark-callouts verified: title with inline code, no title (default label), blank `>` line after marker, lowercase marker, list body, nested callouts, unsupported type left as plain blockquote. Content only uses NOTE/TIP/WARNING/IMPORTANT.
- Progress: no division by zero (`ProgressBar` guards `total ? … : 0`, ui.tsx:55; callers also guard `total > 0`). Header totals (`solved.size` / distinct keys) are mutually consistent.
- Queries: `/topics` = 4 queries total (no N+1); `Map<string, Date>` props to client components are RSC-serialisable in React 19.
- `revalidatePath` usage matches Next 16 docs (literal paths, called in Server Functions → same-response re-render).
- Translation bundle: react-markdown/katex/highlight reach the client only through the `lazy()` chunk in translate-button.tsx:8 (loaded on click); theory Markdown is server-rendered.
- Sequential action dispatch also prevents overlapping `getTranslation` calls from one tab.

---

[V3C-01] One malformed topic file or course.yaml takes down the home page and every topic page; validation is not enforced at build time
- Severity: Medium
- Confidence: High
- Location: src/lib/content.ts:18-28; src/lib/topic-parser.ts:21-25; src/lib/course-parser.ts:34-39; src/app/page.tsx:24; package.json:7
- Evidence:
  ```ts
  // content.ts:21-27 — every request, every file, no per-file isolation
  const t = parseTopic(f, fs.readFileSync(path.join(TOPICS_DIR, f), "utf8"));
  return parseCourse(fs.readFileSync(path.join(CONTENT_DIR, "course.yaml"), "utf8"), contents);
  // topic-parser.ts:24  throw new Error(`content/topics/${file}: frontmatter xato — ...`)
  // package.json:7      "build": "next build"   (check-content only a manual checklist item)
  // scratch run: parseTopic("x.md","---\nsummary: a: b\n---") -> YAMLException: incomplete explicit mapping pair
  // find src -name error.tsx -o -name global-error.tsx  -> (none)
  ```
- Impact: All content pages are dynamic, so `next build` never executes `getCourse()`. A single unquoted colon in a `summary`, a missing `summary`, a non-array `prerequisites`, or a duplicated slug in course.yaml deploys green and then every request to `/` (public landing), `/topics`, every `/topics/<slug>`, `/admin/students/<id>` and the `addProblem` action throws → generic 500 page (no `error.tsx`/`global-error.tsx`). Content is pushed often (AI-assisted per CONTENT_GUIDE), so the whole course is offline until a revert.
- Fix: (1) gate the build: `"build": "tsx scripts/check-content.ts && next build"` (tsx is already a devDependency, installed on Vercel builds). (2) Make runtime loading degrade per file: wrap `parseTopic` in try/catch inside `getCourse`, `console.error` and treat that topic as "not written". (3) Add `src/app/error.tsx` (+ `global-error.tsx`) with an Uzbek fallback.
- Effort: S

[V3C-02] Position swap is two non-atomic UPDATEs; once two problems share a position they can never be reordered and their order is nondeterministic
- Severity: Low
- Confidence: High
- Location: src/app/(app)/topics/[slug]/actions.ts:120-141 (swap 138-139), :66-82 (max+1); src/lib/content.ts:45
- Evidence:
  ```ts
  await db.update(topicProblems).set({ position: other.position }).where(eq(topicProblems.id, cur.id));
  await db.update(topicProblems).set({ position: cur.position }).where(eq(topicProblems.id, other.id)); // may not run
  ...up ? lt(topicProblems.position, cur.position) : gt(topicProblems.position, cur.position)   // strict
  .orderBy(asc(topicProblems.topicSlug), asc(topicProblems.position))                          // no tiebreaker
  ```
- Impact: If the second UPDATE fails (Neon HTTP error, function killed) — or two admin tabs add/move concurrently (`max+1` read-then-insert) — two rows get the same position. Strict `lt/gt` then always skips the tied partner (e.g. [A1,B2,C2,D3]: ↓ on B swaps with D → [A1,D2,C2,B3]; the tie just moves), so the admin cannot fix it from the UI, and Postgres may return tied rows in a different order per request, changing the "#" numbers students see. No unique (topic_slug, position) constraint detects it.
- Fix: run the swap atomically with the neon-http batch (transactional): `await db.batch([db.update(...cur...), db.update(...other...)])`; add `asc(topicProblems.id)` as tiebreaker in `getProblemsBySlug`; optionally renumber the topic's positions 1..n inside the same batch on every move.
- Effort: S

[V3C-03] Unexpected DB errors in topic server actions are thrown, not returned; with no error boundary the admin gets the generic Next error page
- Severity: Low
- Confidence: Medium
- Location: src/app/(app)/topics/[slug]/actions.ts:51-55, 66-83, 100-104, 110-117, 124-139; no src/app/**/error.tsx
- Evidence:
  ```ts
  // actions.ts:72 — no try/catch; unique index topic_problems_topic_key_uq can still fire (2 tabs / 2 admins)
  await db.insert(topicProblems).values({ topicSlug: slug, problemKey: parsed.key, ... });
  // only the judge call is guarded (actions.ts:58-63)
  ```
- Impact: A transient Neon error or a unique-violation (same problem added from two tabs during the multi-second judge fetch window) rejects the action; `useActionState`/form actions rethrow to the nearest error boundary, which is Next's default root boundary → whole admin page replaced by "Application error", entered URL/note lost. The Next 16 docs recommend modelling expected failures as return values.
- Fix: wrap DB calls in add/update in try/catch and return `{ error: "Saqlab bo'lmadi, qayta urinib ko'ring" }`; map Postgres code `23505` to "Bu masala shu mavzuda allaqachon bor" (or use `.onConflictDoNothing().returning()` and check the result). Add `src/app/(app)/error.tsx`.
- Effort: S

[V3C-04] React 19 form auto-reset silently discards admin input on validation/judge errors (EditForm fields, AddForm difficulty)
- Severity: Low
- Confidence: Medium
- Location: src/app/(app)/topics/[slug]/admin-problems.tsx:105, 146-159; src/app/(app)/topics/[slug]/actions.ts:33-34, 96-98
- Evidence:
  ```tsx
  <select name="difficulty" defaultValue="" className={selectCls}>          // AddForm: not restored from state
  <Field label="Nomi" name="title" defaultValue={problem.title} required />  // EditForm: original values
  <Field label="Reyting" name="rating" inputMode="numeric" defaultValue={problem.rating ?? ""} />
  // actions.ts:33 comment acknowledges the reset, but only url/note are echoed back, and only for addProblem
  ```
- Impact: React resets uncontrolled fields after every completed form action, including ones that return `{error}`. In EditForm, an invalid rating ("1200a") returns an error and the edited title/note/difficulty snap back to the stored values; the admin fixes the rating, saves, and the other edits are lost without notice. In AddForm, a judge timeout resets a manually chosen difficulty to "Avtomatik", so the retry stores the auto value.
- Fix: echo all submitted fields in the error state (`{ error, title, difficulty, rating, note }`) and use them as `defaultValue`/`key` on the inputs, including the `<select>`s (e.g. `defaultValue={state.difficulty ?? ""}` with `key={JSON.stringify(state)}` on the form to remount).
- Effort: S

[V3C-05] Adding a problem hard-depends on a live judge response; misleading "not found" for AtCoder non-200 and for recently archived CF problems (1 h cache)
- Severity: Low
- Confidence: Medium
- Location: src/app/(app)/topics/[slug]/actions.ts:57-64; src/lib/judges/problem-info.ts:13, 45-46, 53-54
- Evidence:
  ```ts
  if (cfCache && Date.now() - cfCache.at < 3600_000) return cfCache.byKey;   // problem-info.ts:13
  const p = (await cfProblems()).get(key);  if (!p) return null;              // :45-46
  if (status !== 200) return null;                                            // :54 (AtCoder 429/503 too)
  if (!info) return { error: "Bunday masala platformada topilmadi" };         // actions.ts:64
  ```
- Impact: During a Codeforces API outage (frequent around rounds) or AtCoder maintenance, the admin cannot add any problem — there is no manual title/difficulty fallback. AtCoder rate-limit/maintenance responses and CF problems added to the archive after the warm instance cached `problemset.problems` are reported as "does not exist" (for up to 1 h), prompting the admin to doubt a correct URL.
- Fix: distinguish "not found" (CF key absent after a fresh fetch, AtCoder 404) from "unavailable" (non-404 status → throw `JudgeError`); on a CF cache miss refetch once if the cache is older than a few minutes; optionally allow adding with an admin-entered title when the judge is unreachable (title is already editable afterwards).
- Effort: S

[V3C-06] Orphaned `topic_problems` (slug renamed/removed in course.yaml) still count in totals and cannot be managed from the UI
- Severity: Low
- Confidence: High
- Location: src/lib/content.ts:40-52, 60-63; src/lib/progress.ts:64; src/app/(app)/topics/page.tsx:38; src/app/(app)/topics/[slug]/page.tsx:24-25; src/app/(app)/topics/[slug]/actions.ts:40
- Evidence:
  ```ts
  // content.ts:41-45 — all rows, any topic_slug (no FK to course.yaml)
  const rows = await db.select({...}).from(topicProblems).leftJoin(...).orderBy(...);
  return new Set([...problems.values()].flat().map((p) => p.problemKey)).size;   // :62
  // page.tsx: `Jami ${solved.size} / ${total} masala yechilgan.`
  // [slug]/page.tsx:24-25  getCourseTopic(slug) null → notFound()  (admin too)
  ```
- Impact: If a slug is renamed or a topic dropped from course.yaml (check-content only checks files, not DB), its problems stay in the DB: they inflate "Jami X / N" for students, the landing page and admin counts, and count in `getCourseSolves`, while appearing in no chapter. The admin cannot open `/topics/<old-slug>` (404) to move or delete them.
- Fix: filter `getProblemsBySlug`/`getProblemCount` (and `courseKeys()` in progress.ts) by the set of slugs from `getCourseTopics()`; surface orphaned slugs on the admin page with a delete button (or a `scripts/` check that queries the DB).
- Effort: S

[V3C-07] Translation modal: failed lazy load of the Markdown chunk escapes to the app-level error page; error state can stick
- Severity: Low
- Confidence: Medium
- Location: src/components/translate-button.tsx:8, 17-28, 60-66
- Evidence:
  ```tsx
  const Markdown = lazy(() => import("./markdown").then((m) => ({ default: m.Markdown })));
  ...
  if (body) return;               // reopen never retries / never clears `failed`
  ...
  <Suspense fallback={...}>{body ? <Markdown>{body}</Markdown> : ...}</Suspense>  // no error boundary
  ```
- Impact: The try/catch covers only the server action. If the dynamic chunk fails (flaky mobile network, or a tab opened before a redeploy that changed the chunk hash, without Vercel skew protection), `lazy` throws during render; there is no `error.tsx`, so Next's default boundary replaces the whole topic page with "Application error". Secondary: a missing/empty translation (row deleted after page render) shows "couldn't load, retry" although retrying cannot help; and if a later call fails after an earlier one succeeded, `failed=true` with `body` set is permanent until reload.
- Fix: catch the import: `lazy(() => import("./markdown").then(m => ({default: m.Markdown})).catch(() => ({ default: () => <p className="text-bad">…</p> })))` or wrap the modal body in a small error boundary; on open, `setFailed(false)` before the `if (body) return`; show a distinct "Tarjima topilmadi" message when the action returns `null`.
- Effort: S

[V3C-08] Codeforces keys are contest-specific: Div.1/Div.2 twin problems and a few URL forms do not match/normalise
- Severity: Low
- Confidence: Medium
- Location: src/lib/problems.ts:32-39, 53-58; (sync side) src/lib/judges/codeforces.ts:86
- Evidence:
  ```text
  key = cf:${contestId}${INDEX}  (parse and sync)   → twin of 1234B in the other division is e.g. cf:1235D
  https://mirror.codeforces.com/contest/1234/problem/B   => null ("Havola tanilmadi")
  https://codeforces.com/problemset/gymProblem/100001/B  => null
  https://codeforces.com/contest/100001/problem/B        => cf:100001B | https://codeforces.com/problemset/problem/100001/B  (non-existent page)
  ```
- Impact: A student who already solved the shared problem in the other division's contest (e.g. during the live round) is shown it as unsolved and must resubmit to the linked contest. Admin pastes from the official mirror or the gym problemset view are rejected; a gym problem pasted via `/contest/<gymId>/` gets a broken canonical link.
- Fix: accept `mirror.codeforces.com` in the host normalisation and the `/problemset/gymProblem/` path; in `canonicalProblemUrl` treat contest id ≥ 100000 as gym (`/gym/<id>/problem/<idx>`). For twins, optionally store an alias key (same name + adjacent contest id from `problemset.problems`) or document "submit via the linked problem".
- Effort: S (URL forms) / M (twin aliasing)

[V3C-09] Theory pages re-render Markdown + KaTeX on every request (≈50–300 ms CPU, up to ~230 KB HTML per view)
- Severity: Low
- Confidence: Medium
- Location: src/app/(app)/topics/[slug]/page.tsx:88; src/components/markdown.tsx:13-16; src/lib/content.ts:18-28
- Evidence:
  ```text
  scratch render of real topics with the same plugin chain (warm, 2nd render):
  prefix-sums.md     307 lines  239.9 ms  197 KB html
  prefix-sums-2d.md  273 lines  237.9 ms  232 KB html
  difference-array.md 270 lines 154.0 ms  162 KB html
  same files without rehype-katex: 25–33 ms, 24–27 KB html
  ```
- Impact: Content is immutable per deployment, yet every theory-tab view (dynamic page, `cacheComponents:false`) re-reads/parses all topic files and re-runs KaTeX — adding ~0.1–0.3 s TTFB and CPU per view, and the server-component output is also serialised into the RSC payload (likely roughly doubling the transferred document). Acceptable at current scale, grows with more math-heavy topics.
- Fix: memoise rendered output per slug at module level (e.g. render body → HTML string once with unified + `rehype-stringify`, cache in a `Map` keyed by slug, render via `dangerouslySetInnerHTML` and keep copy buttons via a small client enhancer), or precompute at build time; cheaper partial step: `[rehypeKatex, { output: "html" }]` to drop the duplicated MathML.
- Effort: M

[V3C-10] Code copy button has no error handling
- Severity: Low
- Confidence: Low
- Location: src/components/code-block.tsx:9-13
- Evidence:
  ```tsx
  async function copy() {
    await navigator.clipboard.writeText(ref.current?.innerText ?? "");
    setCopied(true);
  ```
- Impact: Where the Clipboard API is unavailable or denied (non-HTTPS preview, some in-app webviews such as messenger browsers), the click produces an unhandled promise rejection and no feedback; the user believes the code was copied. Would be confirmed by testing in the in-app browser students actually use (e.g. Telegram).
- Fix: `try { await navigator.clipboard.writeText(...) ; setCopied(true) } catch { /* select the <pre> text via Range + show "Nusxalab bo'lmadi" */ }`.
- Effort: S

## Summary
Critical 0 · High 0 · Medium 1 · Low 9
