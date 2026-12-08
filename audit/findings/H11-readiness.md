# H11 — Launch readiness: data protection, legal pages, docs, operations

## Scope
README.md, .env.example, vercel.json, docs/CONTENT_GUIDE.md, content/course.yaml + content/topics, src/config.ts, layout/header/landing/login pages, judge clients (src/lib/judges/*), sync.ts, admin actions, scripts/create-admin.ts, existing audit/findings titles (H1-H6, V*), `.next/static` build output (font files).

## Not checked (reason)
- Actual legal text of Uzbek law ZRU-547 and any current amendments (no web access; items below are risk flags needing legal review, not conclusions).
- Judge sites' actual Terms of Service / robots.txt (no web access).
- Vercel/Neon dashboard settings (log retention, backups/PITR plan, Neon region) — not visible from the repo.
- Real Vercel runtime logs (whether IPs are present) — platform behaviour assumed.
- Content correctness of the 12 topic files (covered by V3C).

## Assumptions
- Some students are minors (school-age olympiad prep); data subjects may need guardian consent. Assumption only; the repo states no age.
- Students are Uzbekistan citizens/residents (UI in Uzbek, kep.uz handles).
- The operator is an individual (`site.author`), not a registered organisation.
- Neon project region is not stated in the repo; vercel.json pins the functions to fra1, so Neon is assumed to be an EU region (Frankfurt) as well.

## PII inventory
| Data | Table/place | Source | Visible to | Retention / deletion |
|---|---|---|---|---|
| Username (login) | users.username | admin | admin, owner | until admin deletes the student |
| Real name | users.name (schema.ts:121) | admin typed | admin, owner (header/settings) | same |
| Password hash (bcrypt) | users.password_hash | admin/student | nobody in UI | same; also leaks to logs on error (H3-04) |
| Judge handles (CF/AtCoder/Kep) | handles | student, verified | admin, owner | CASCADE on user delete; admin/self unlink |
| Full solve history incl. non-course problems, with timestamps | solves (key, solved_at) | judges | admin (course problems only in table); owner | CASCADE; no purge |
| Activity heatmap | computed live from Codeforces (admin page only) | CF API | admin | not stored |
| Pending verification challenge + handle | verifications | student | system | CASCADE; no TTL cleanup |
| last_synced_at, created_at, session_version | users | system | admin | with user |
| Session cookie `session` (JWT uid+v) | browser | server | n/a | 30 days |
| IPs, UA | Vercel platform logs, not app | platform | operator | per Vercel plan, undocumented |
Public `/` shows only aggregate counts (no PII). Students cannot see each other (no leaderboard found).

## Checked — no issue found
- Fonts: `next/font/google` self-hosts at build; `.next/static/media/*.woff2` present and no fonts.googleapis/gstatic reference in `.next/server/app`. No runtime third-party font requests.
- No analytics/tracking/third-party scripts found in `src/`; only cookie is `session` (httpOnly, sameSite lax) — strictly necessary, no consent banner needed on that basis.
- Student deletion: all child tables (handles, verifications, solves) have FK ON DELETE CASCADE (schema.ts:134,153,169); `deleteStudent` (admin/actions.ts:55) is complete for DB data. `topic_problems`/`problem_translations` hold no per-user data.
- Judge requests carry an identifying UA with contact repo URL (types.ts:6) and AtCoder submissions via kenkoooo sleep 1s between pages (atcoder.ts:43), matching the API's stated 1 req/s rule.
- No TODO/FIXME/lorem text in src/ or content/ (grep). course.yaml header comment documents the "Tez orada" mechanism.
- README documents env vars, db:push, create-admin, Vercel+Neon deploy and cron; `.env.example` covers all three app env vars (see H3 for secrets).

## Findings

[H11-01] No privacy notice, terms, or data-handling statement anywhere in the product
- Severity: High
- Confidence: Medium
- Location: missing: expected at src/app/privacy/page.tsx (linked from src/app/page.tsx:67 footer and src/app/login/page.tsx)
- Evidence: `git ls-files src/app` has no privacy/terms/about/contact route; landing footer is only `Ro'yxatdan o'tish faqat administrator orqali. © {year} {site.author}` (page.tsx:67-69); login page says only "Login va parolni kurs administratoridan oling." (login/page.tsx:21-23).
- Impact: The site stores real names, judge handles and a dated solve history of likely minors, and fetches data from third-party sites on their behalf, with no statement of purposes, recipients (Vercel, Neon, judges), retention or who to contact. Whether a notice/consent is legally required (ZRU-547) needs legal review; at minimum users/guardians cannot learn what is held.
- Fix: Add a short Uzbek `/privacy` page (data list from the inventory above, purposes, processors and their region, retention = until deletion on request, contact, handling of minors) and link it from the landing footer and login page. Have the admin tell students on account creation.
- Effort: S

[H11-02] Cross-border storage of personal data (Frankfurt/Neon) vs Uzbekistan data-localisation requirement is unassessed
- Severity: High
- Confidence: Low
- Location: vercel.json:3 (`"regions": ["fra1"]`); README.md:41 (Neon, region unspecified); missing: expected at docs/OPERATIONS.md (decision record)
- Evidence: `"regions": ["fra1"]`; README step 2 "Create Database → Neon" with no region guidance; users table holds real names of Uzbek residents (schema.ts:121).
- Impact: Uzbekistan's personal-data law (ZRU-547) is commonly described as requiring that personal data of Uzbek citizens be collected/stored on servers physically in Uzbekistan, with cross-border transfer rules. I cannot confirm the scope or exceptions here. If it applies, hosting names+handles in Frankfurt could be non-compliant and require a complaint-prone migration after launch. Flag for legal review before release; do not treat as confirmed.
- Fix: Get a legal opinion; record the decision in docs. Options if required: pseudonymise (store only login + handle, drop real name, or let students use first name only), obtain explicit consent, or localise storage. At minimum choose and document the Neon region.
- Effort: M (legal) / L (if migration needed)

[H11-03] Minors' data: no consent/guardian process and no age statement
- Severity: Medium
- Confidence: Low
- Location: src/app/(app)/admin/actions.ts:21 (createStudent); missing: expected at docs/OPERATIONS.md ("onboarding a student")
- Evidence: createStudent takes username, name, password only; no consent field, no flag for age.
- Impact: If students are under 18, the operator probably needs guardian consent (jurisdiction-dependent). Nothing records that consent was obtained.
- Fix: Document an off-system consent step (e.g. teacher collects it) in the onboarding runbook; optionally add `consented_at` column. Confirm with legal.
- Effort: S

[H11-04] No data export, correction, or deletion-on-request procedure; deletion is irreversible and has no confirmation record
- Severity: Medium
- Confidence: Medium
- Location: src/app/(app)/admin/actions.ts:55-61; src/app/(app)/settings/page.tsx (no delete/export); missing: docs/OPERATIONS.md
- Evidence: `deleteStudent`: `await db.delete(users).where(and(eq(users.id, id), eq(users.role, "student")))` then redirect. Students can change password and unlink handles but cannot see/export their stored data or request deletion; name can only be changed by admin editing the DB (no edit-name action in admin/actions.ts).
- Impact: Data-subject requests (access, rectification, deletion) can only be met by an admin with ad-hoc SQL, and name typos cannot be fixed from the UI. Deletion does not remove copies in Neon backups/PITR or Vercel logs (retention undocumented).
- Fix: Document the procedure (who to contact, how admin deletes, backup retention window) in the privacy page and runbook; optionally add admin "edit name" and a JSON export of one student's rows.
- Effort: M

[H11-05] The sync stores each student's complete judge solve history, not only course problems
- Severity: Low
- Confidence: Medium
- Location: src/lib/sync.ts:25-33 (saveSolves upserts every solved entry); src/lib/progress.ts
- Evidence: `const rows = [...earliest].map(([problemKey, solvedAt]) => ({ userId, problemKey, solvedAt }))` over everything fetchSolved returns; admin page then filters to course problems (students/[id]/page.tsx:~70).
- Impact: Data minimisation: the DB holds dated records of all solves of a (possibly minor) user, which the product only needs for the ~course problems. Larger breach/retention footprint.
- Fix: Either filter to keys present in `topic_problems` before insert (note: later-added problems would need a re-sync from cursor null) or state the broader storage in the privacy page.
- Effort: M

[H11-06] Scraping atcoder.jp HTML and a third-party API: no documented permission check, no rate pacing outside kenkoooo pages
- Severity: Medium
- Confidence: Low
- Location: src/lib/judges/atcoder.ts:8,16 (HTML of /users/{handle}); src/lib/judges/problem-info.ts:~356 (problem page); src/lib/judges/types.ts:6-27; src/lib/sync.ts:59 (Promise.all across a student's handles)
- Evidence: `fetchText(\`https://atcoder.jp/users/${encodeURIComponent(handle)}\`)`; UA is `cp-course-sync/1.0 (+https://github.com/aytmurat-dev/cp-course)`; only the kenkoooo loop has `await sleep(1000)`; no handling of HTTP 429/Retry-After for any judge (fetchJson just throws on !ok); `syncAll` is sequential per user but `fetchSolved` for Kep allows up to 50 pages with no sleep (kep.ts).
- Impact: Terms of Service of AtCoder/kep.uz/kenkoooo regarding automated access were not verifiable here. Nightly sync of N students plus on-visit syncs (10 min staleness) on a shared Vercel egress IP could trigger throttling/ban; a ban silently breaks progress tracking (no alerting; see H1-02) and there is no runbook (H11-10).
- Fix: Read each site's ToS/robots, record the conclusion in docs; add 429/Retry-After backoff and a small delay in the Kep loop; keep the UA contact (consider an email instead of a repo URL). Consider asking kep.uz/AtCoder organisers for permission since this is a school course.
- Effort: M

[H11-07] Codeforces API usage has no documented rate limit handling
- Severity: Low
- Confidence: Low
- Location: src/lib/judges/codeforces.ts:133-138; src/app/(app)/admin/students/[id]/page.tsx:~30 (fetchActivity on page view)
- Evidence: Codeforces API requests are plain `fetchJson` with no delay; admin student page calls CF live on every view.
- Impact: Codeforces documents a request-frequency limit (commonly cited as ~1 request/2 s); bursts from many students or admin page loads may return errors that surface as sync failures. I could not verify the current limit here.
- Fix: Add a minimal per-process throttle (≥2 s between CF calls) in codeforces.ts and treat a "limit exceeded" response as retryable.
- Effort: S

[H11-08] No contact channel or password-recovery instructions for users
- Severity: Medium
- Confidence: High
- Location: src/config.ts:5 (`telegram: ""`, never rendered); src/app/login/page.tsx:21-23; src/app/login/login-form.tsx
- Evidence: `grep -rn telegram src` finds only config.ts:5 — the contact field is unused. Login page only says to get credentials from the admin; there is no "forgot password" text. Password recovery works only via admin `resetPassword` (admin/actions.ts:44) which returns a new random password to the admin screen.
- Impact: A student who forgets a password has no stated way to reach the admin; admin-reset password is delivered out-of-band with no guidance on how (plain text via messenger), and README says nothing about it.
- Fix: Render `site.telegram` in the login page/footer with "Parolni unutdingizmi? Administratorga yozing", fill config.ts, and document the reset flow in README/runbook.
- Effort: S

[H11-09] Many course-outline topics have no content; users see ~36 "Tez orada" placeholders next to 12 written topics
- Severity: Medium
- Confidence: High
- Location: content/course.yaml (≈48 topics) vs content/topics/ (12 files + _template.md); src/app/(app)/topics/page.tsx:135
- Evidence: `ls content/topics | wc -l` = 13 (12 + template); course.yaml has Part 1 and Part 2 with chapters such as greedy, graphs-intro, memoization, dp-intro, sieve (no files). `<span ...>Tez orada</span>` is rendered for them. Titles "Part 1"/"Part 2" are English in an Uzbek UI (course.yaml:10,62).
- Impact: Launch shows a mostly-empty course (about three quarters of topics). It is intentional by design (documented in course.yaml:7 and README) but may confuse students; also admin sees locked topics as openable.
- Fix: Decide launch scope: either trim course.yaml to written topics for launch or keep the roadmap with a visible note ("Kurs bosqichma-bosqich to'ldirilmoqda"); rename "Part 1/2" to "1-qism/2-qism". Run `npm run check-content` pre-launch.
- Effort: S

[H11-10] No operations runbook: secret rotation, admin lockout, backup/restore, judge ban, takedown, onboarding
- Severity: High
- Confidence: High
- Location: missing: expected at docs/OPERATIONS.md (linked from README.md "Deploy" section)
- Evidence: `ls docs` = CONTENT_GUIDE.md only. README covers deploy and first admin (README.md:30-48) but nothing else. Gaps, each verified against code:
  - Rotate SESSION_SECRET: changing it invalidates every session (session.ts:11, JWT HS256) — undocumented; throws if <32 chars. Rotate CRON_SECRET: must change Vercel env and redeploy (route.ts:8).
  - Lost admin password: only way is `npm run admin -- <login> <new> "Name"` against production DATABASE_URL (create-admin.ts upserts and bumps session_version); not documented as a recovery path. Note: it silently converts an existing student with that username into admin.
  - Restore DB: no backup procedure in repo (extends H4-03); Neon PITR/branch restore steps not written.
  - Judge ban: no steps (disable cron, remove handles, change UA/contact).
  - Take site down: nothing documented; options (Vercel pause/deployment protection, remove cron in vercel.json, env flag) not written, and no maintenance-mode code exists.
  - First students: documented only implicitly (admin panel form); README.md:7 says "bitta admin" but the process of delivering generated passwords is not described.
- Impact: The first incident (leaked password, ban, bad deploy, DB mistake) will be handled ad hoc by one person, probably under pressure and against the production DB (H3-01, H4-02).
- Fix: Create docs/OPERATIONS.md with the six sections above, each with exact commands (Vercel env edit + redeploy, `npm run admin`, Neon restore-to-branch, disabling cron, Vercel "pause project", onboarding checklist incl. consent and password hand-over).
- Effort: M

[H11-11] README inaccuracies and gaps vs code
- Severity: Low
- Confidence: High
- Location: README.md:9, 35-45, 58-60
- Evidence: (a) README.md:9 "bitta admin (siz)" but create-admin can create unlimited admins and student/admin min password differs (6 vs 8, see H1-01); (b) README says `npm run db:push` and local dev with the same `.env.local` that holds the production URL, without warning (H3-01); (c) no mention of Node 24.x requirement (package.json engines; H6-06), of `npm run check-content`/typecheck before deploy (H6-04/05), of how `problem_translations` rows are written (no writer exists, MAP §6), or of the Vercel Hobby limits beyond cron (maxDuration 300 on cron route needs a plan that allows it); (d) CRON_SECRET: README doesn't state Vercel sends it automatically as a Bearer header, nor what happens if unset (H3-05).
- Impact: A new maintainer/successor can misconfigure the deployment or point dev at production.
- Fix: Update README: Node version, separate dev DB (Neon branch), cron behaviour, translations workflow, link to OPERATIONS.md.
- Effort: S

[H11-12] Environment documentation is complete for app variables but lacks guidance on Preview/Production scoping
- Severity: Low
- Confidence: Medium
- Location: .env.example:1-9; README.md:44-46
- Evidence: .env.example lists DATABASE_URL, SESSION_SECRET, CRON_SECRET (all process.env.* in src: DATABASE_URL, SESSION_SECRET, CRON_SECRET, NODE_ENV). README says add vars in Vercel without specifying environments. Cross-ref H3-07 (preview gets prod values).
- Impact: Minor; env var inventory is accurate.
- Fix: Add one README line: set secrets for Production only; use a separate Neon branch for Preview.
- Effort: S

[H11-13] Landing footer attributes the site to a named individual and "©" with no operator/contact details
- Severity: Low
- Confidence: Low
- Location: src/app/page.tsx:67-69; src/config.ts:4
- Evidence: `© {year} {site.author}` with author "Aytmurat Eshbaev"; no contact, no licence of course materials, no statement about third-party content (problems link out to judges; judge names/ratings are copied into DB).
- Impact: Unclear who the data controller is for privacy requests; content licence unstated. Copying problem titles/ratings from judges is minor but unattributed.
- Fix: Put the controller name and contact in the privacy page; state content licence and that problems belong to their judges.
- Effort: S
