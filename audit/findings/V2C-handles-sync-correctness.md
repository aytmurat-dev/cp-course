# V2C — handles-sync — CORRECTNESS & RELIABILITY

Auditor unit: V2C (module "handles-sync", correctness/reliability lens). Commit b738280. Date 2026-12-08.

## Scope
All 17 scope files were read completely (whole-file Read):
- src/app/(app)/settings/actions.ts, page.tsx, handle-card.tsx, password-form.tsx
- src/lib/judges/index.ts, types.ts, codeforces.ts, atcoder.ts, kep.ts, problem-info.ts
- src/lib/sync.ts, src/lib/handles.ts, src/lib/activity.ts, src/lib/progress.ts
- src/app/api/sync/route.ts, src/app/api/cron/sync/route.ts
- src/components/sync-status.tsx

Context only (not counted for coverage): src/db/schema.ts, src/db/index.ts, src/lib/problems.ts, src/lib/auth.ts, src/lib/content.ts, src/app/(app)/admin/page.tsx, src/app/(app)/admin/actions.ts, src/app/(app)/admin/students/[id]/page.tsx (lines 1-130), src/app/(app)/topics/page.tsx (15-50), src/app/(app)/topics/[slug]/page.tsx (112-122), src/app/(app)/topics/[slug]/actions.ts (25-90), src/components/ui.tsx (Button, formatDate), src/components/submit-button.tsx, vercel.json, Next docs `after.md`, `maxDuration.md`, `revalidatePath.md` in node_modules/next/dist/docs.

## Unread files
None.

## Assumptions
- No network calls were made (rules). Behaviour of the judge APIs is assumed from code comments and public docs: kenkoooo `from_second` is inclusive and results come oldest-first; Kep `/api/attempts/` returns newest-first, honours `username`/`verdict` filters, and `created` carries a TZ offset; Codeforces returns HTTP 400 + `FAILED` for unknown (including renamed-away) handles and rejects bursts above ~1 call / 2 s ("Call limit exceeded").
- The project runs on Vercel with Fluid compute (so `maxDuration = 300` is accepted). Server actions on `/settings` get the platform default duration (that page exports no `maxDuration`; per Next docs, a server action's limit is set at page level).
- Scale: tens to hundreds of students, many with Codeforces and Kep handles.
- Security questions (for example whether a Kep attempt really belongs to the handle) belong to V2S and are only mentioned here when they affect correctness.
- Two harmless simulations were run with `tsx --eval` and a mocked `globalThis.fetch` (no files created, no network) to confirm V2C-07 and V2C-08.

## Checked — no issue found
- `saveSolves` (sync.ts:18-36): keeps the earliest AC per key in memory, then `least()` on conflict, so `solved_at` stays the earliest AC. Batches of 500 rows × 3 params = 1500 bind params, far below the 65535 limit.
- The cursor is written only after `saveSolves` succeeds (sync.ts:62-69). A failure mid-pagination throws before anything is saved, so the cursor never moves past unsaved data. A partial save without a cursor update is idempotent on retry.
- Codeforces incremental mode (`from=1,count=1000`, codeforces.ts:80) misses data only if a user makes more than 1000 submissions between two successful syncs. Negligible.
- AtCoder cursor (atcoder.ts:31-45) only moves forward, with a 2-day overlap. Hitting the 10-page cap resumes from the last page on the next sync (ascending order), so there is no permanent gap. Simulated: 6000 submissions are fully fetched over 3 syncs, except the same-second edge case in V2C-08.
- Key formats match `problems.ts`: `cf:<contestId><INDEX upper>`, `ac:<task_id>` (shared ABC/ARC tasks keep one task id), `kep:<Number(id)>`. Gym ids (≥100000) are handled in problem-info.ts:44.
- `handles.cursor` is a bigint in `mode:"number"`. Values are epoch seconds or `1`, well below 2^53.
- activity.ts: the UTC+5 shift via `dayKey`, Monday-aligned 53-week grid, `null` for future days, month labels and both streaks are correct. Tashkent has no DST. Empty input gives all zeros.
- progress.ts: uses a subquery (`inArray(..., select distinct ...)`), not a large literal IN list. `getProblemCount` and `getCourseSolveCounts` count the same key set (all `topic_problems`).
- Verification TTL math (actions.ts:87) uses timestamptz from the DB and `Date.now()`, so it is timezone-safe. CF and Kep only accept submissions with `created >= since - 60 s`. A double confirm is harmless (unique index; the button is disabled while pending).
- sync-status.tsx: the `started` ref blocks a double auto-trigger (StrictMode). Because the claim writes `last_synced_at` at once, a refreshed page is no longer stale, so there is no polling or refresh loop. The button is disabled while a sync runs.
- The cron orders users by `last_synced_at asc nulls first` (sync.ts:98), so users not reached today come first tomorrow. No permanent starvation.
- Each platform has its own try/catch (sync.ts:61-74). One failing judge does not block saving the others.
- password-form / changePassword: no correctness issue (min length on client and server; `sessionVersion` is bumped and the cookie re-issued).
- `fetchJson` timeout: `AbortSignal.timeout` also covers reading the body; the caller's `signal` cannot override it (types.ts:14).

---

[V2C-01] `syncAll` forces every user, so overlapping runs (each admin-page view, cron, user) sync the same students in parallel
- Severity: Medium
- Confidence: High
- Location: src/lib/sync.ts:91-106 (also 51-53); trigger at src/app/(app)/admin/page.tsx:17,21 (context)
- Evidence:
  ```ts
  // sync.ts:51-53 — force skips the claim/guard entirely
  force ? eq(users.id, userId) : and(eq(users.id, userId), or(isNull(users.lastSyncedAt), lt(users.lastSyncedAt, threshold)))
  // sync.ts:97,100-102 — stale list is computed once, then every user is forced
  .where(staleOnly ? or(isNull(users.lastSyncedAt), lt(users.lastSyncedAt, staleBefore)) : undefined)
  for (const r of rows) { if (Date.now() > deadline) break; await syncUser(r.id, { force: true }); }
  // admin/page.tsx:17,21
  const syncStaleStudents = () => syncAll(Date.now() + 50_000, { staleOnly: true });  ...  after(syncStaleStudents);
  ```
- Impact: Every render of `/admin` starts a new 50-second `syncAll`. That includes client navigations back to `/admin` and every admin server action that calls `revalidatePath("/admin")`, since per the Next 16 docs a Server Function re-renders the page being viewed. Most students count as "stale" (no visit in the last 10 minutes), so each view re-syncs nearly everyone. Two runs started a few seconds apart leapfrog: run 2 starts on the first user run 1 has not reached yet, and run 1 then re-syncs that user with `force:true`. The result is up to k× duplicate requests to Codeforces, kenkoooo and Kep plus duplicate DB upserts. This feeds the rate-limit failures in V2C-02. The cron (also forced) collides with user-triggered syncs the same way.
- Fix: Make `syncAll` claim atomically instead of forcing. Pass `force:false` with a stale threshold, and skip users the claim refuses:
  ```ts
  const claimed = await db.update(users).set({ lastSyncedAt: new Date() })
    .where(and(eq(users.id, id), or(isNull(users.lastSyncedAt), lt(users.lastSyncedAt, staleBefore)))).returning({ id: users.id });
  if (!claimed.length) continue;
  ```
  Also guard the admin-page trigger with a global lease (for example a single-row `sync_runs` table with `started_at`, updated only if older than 60 s), so concurrent views start at most one run.
- Effort: S

[V2C-02] Nothing paces requests to Codeforces or kenkoooo across users, and there is no retry/backoff on 429/503
- Severity: Medium
- Confidence: Medium
- Location: src/lib/sync.ts:100-103; src/lib/judges/types.ts:9-17; src/lib/judges/codeforces.ts:12-25,78-82; src/lib/judges/atcoder.ts:34-44; src/lib/judges/codeforces.ts:65-66
- Evidence:
  ```ts
  // sync.ts:100-102 — back-to-back users, no spacing
  for (const r of rows) { if (Date.now() > deadline) break; await syncUser(r.id, { force: true }); }
  // atcoder.ts:41-43 — the only sleep is between pages of ONE user
  if (subs.length < PAGE) break; from = subs[subs.length - 1].epoch_second + 1; await sleep(1000);
  // types.ts:16 — any non-2xx is final, no retry
  if (!res.ok) throw new JudgeError(`${new URL(url).hostname}: HTTP ${res.status}`);
  ```
- Impact: In steady state a user's sync takes about 0.5-2 s (one request per platform). So the cron and admin-page loops call `codeforces.com/api/user.status` about once per second, above CF's ~1 call / 2 s limit. Kenkoooo's "≥1 s between requests" rule is broken at every user boundary, because user N+1's first request follows user N's last with no sleep. Parallel runs (V2C-01), on-visit syncs and the admin student page (`fetchActivity` downloads the full `user.status` on each view) add more load from shared Vercel egress IPs. Rate-limited users are marked failed and retried later. Results arrive late and the error banner shows. In the worst case the IP gets blocked by kenkoooo.
- Fix: Add a small per-host throttle in `types.ts` (module-level "next allowed time" per hostname: CF 2000 ms, kenkoooo 1000 ms) used by `fetchJson`/`fetchText`. Retry once with backoff (for example 2-4 s) on HTTP 429/503 and on a CF `FAILED` "Call limit exceeded".
- Effort: S

[V2C-03] Sync time is bounded only by per-request timeouts: the deadline is checked only between users, one slow judge stalls batch runs, and large first imports can never finish in `/api/sync`
- Severity: Medium
- Confidence: Medium
- Location: src/lib/sync.ts:59-62,100-102; src/lib/judges/types.ts:14; src/lib/judges/atcoder.ts:22-23,34-45; src/lib/judges/kep.ts:53-54,66-82; src/app/api/sync/route.ts:5; src/app/api/cron/sync/route.ts:4,12; src/app/(app)/settings/actions.ts:124
- Evidence:
  ```ts
  signal: AbortSignal.timeout(20_000),                          // types.ts:14 (per request)
  const MAX_PAGES = 10; ... await sleep(1000);                  // atcoder.ts:23,43 → worst 10×20s+9s = 209 s
  const MAX_PAGES = 50; ... await fetchJson(...)               // kep.ts:54,68     → worst 50×20s = 1000 s
  return { solved, cursor: ... };                               // atcoder.ts:45 / kep.ts:82 — results only after the whole loop
  if (Date.now() > deadline) break;                             // sync.ts:101 — checked only BEFORE a user
  export const maxDuration = 60;                                // api/sync/route.ts:5
  ```
- Impact:
  (a) When one judge hangs, for example during a Kep outage, every user with that platform costs at least 20 s. The cron (270-second budget) then covers only about 13 users, and an admin-page run (50 s) about 2.
  (b) A user started just before the deadline can run past the 300-second (cron) or 60-second (admin page) limit, and the function is killed mid-sync.
  (c) A student's first AtCoder/Kep import that needs more than ~60 s (thousands of submissions, or a slow API) is killed in `/api/sync`. Pages are saved only after the whole loop, so nothing is stored and the cursor stays `null`. The next attempt starts from scratch and fails the same way. Only the cron, if it reaches the user, can complete it. The client sees a non-OK response and shows a generic error, with no `router.refresh()` (sync-status.tsx:30-33).
  (d) `after(syncUser)` in `confirmVerification` runs under the `/settings` default duration, because that page exports no `maxDuration`.
- Fix: Pass a deadline into `fetchSolved` and combine it with the per-request timeout (`AbortSignal.any([timeout, deadlineSignal])`). For AtCoder (ascending order), save and advance the cursor after each page so progress is kept. In `syncAll`, keep a per-platform failure counter and skip a platform for the rest of the run after 2 consecutive timeouts. Use a shorter per-request timeout (about 8 s) in batch mode, and run users with small bounded concurrency (2-3), together with the throttle from V2C-02. Set `export const maxDuration = 300` on `settings/page.tsx`.
- Effort: M

[V2C-04] Unlinking or re-linking a handle keeps all solves imported from the old handle; the admin cannot remove them
- Severity: Medium
- Confidence: High
- Location: src/app/(app)/settings/actions.ts:136-141 (also 110-117); src/app/(app)/admin/actions.ts:63-70 (context, same pattern)
- Evidence:
  ```ts
  export async function unlinkHandle(form: FormData) {
    const user = await requireUser();
    const platform = readPlatform(form);
    await db.delete(handles).where(and(eq(handles.userId, user.id), eq(handles.platform, platform)));
    revalidatePath("/settings");
  }
  // solves(user_id, problem_key, solved_at) has no handle/platform column (schema.ts:65-75)
  ```
- Impact: After "Uzish" (unlink), or after linking a different account on the same platform, the old handle's solves stay in `solves`. They keep counting toward course progress and the admin ranking, and they merge with the new handle's solves. When an admin unlinks a wrongly linked or shared account (`adminUnlinkHandle`), progress stays inflated. The only way to clean it up is to delete the student. The UI confirm text does not mention that solves remain.
- Fix: Decide the policy explicitly. If solves should follow the handle, delete them by prefix in `unlinkHandle`, in `adminUnlinkHandle`, and in `confirmVerification` when the handle differs from the previous one. This is safe because a relink resets the cursor and re-imports everything:
  ```ts
  await db.delete(solves).where(and(eq(solves.userId, user.id), like(solves.problemKey, `${PLATFORM_PREFIX[platform]}:%`)));
  ```
- Effort: S

[V2C-05] `last_synced_at` doubles as lock and "last sync" display: it is written before the work, overwritten with a made-up time on failure, and errors are never stored, so permanent failures (renamed or deleted handle) loop forever and stay invisible to the admin
- Severity: Medium
- Confidence: Medium
- Location: src/lib/sync.ts:46-56,71-83; src/lib/judges/codeforces.ts:19-23,81-82; src/components/sync-status.tsx:26-28,56-57; src/app/(app)/settings/page.tsx:29
- Evidence:
  ```ts
  .update(users).set({ lastSyncedAt: new Date() })                              // sync.ts:48-49 — set at START
  console.error(`sync ${h.platform}/${h.handle}:`, e);                         // sync.ts:72 — error only logged
  if (results.some((r) => !r.ok)) { await db.update(users)
      .set({ lastSyncedAt: new Date(Date.now() - STALE_AFTER_MS + RETRY_AFTER_MS) })  // sync.ts:78-81 — fake "8 min ago"
  if (e instanceof JudgeError && e.message.includes("400")) return null;      // codeforces.ts:20
  if (!subs) throw new JudgeError(`Codeforces: "${handle}" topilmadi`);       // codeforces.ts:82
  ```
- Impact:
  (1) A sync that is killed by a timeout (V2C-03), or abandoned (for example the `Promise.race(..., 8 s)` on the admin student page), never reaches the failure branch. The student counts as "fresh" for 10 minutes, and "Oxirgi yangilanish" shows the start time of a sync that never finished.
  (2) On failure the timestamp is replaced with `now - 8 min`, so the admin's "Oxirgi sinxronlash" column always looks recent even if a platform has failed for weeks.
  (3) Permanent errors are treated as transient. Codeforces allows handle changes around New Year, which falls within this release's first weeks. A renamed handle then gets a 400 from the CF API, which the code reports as "not found". It is retried on every page view at least 2 minutes apart, forever, and each retry also re-fetches the healthy platforms. The student only sees "Sinxronlashda xato (Codeforces) — birozdan keyin qayta urinib ko'ring", with no hint to re-link.
- Fix: Split the columns: `sync_started_at` as a lease/lock, and `last_synced_at` written only on success. Add `handles.last_error text` and `handles.last_ok_at timestamptz`, set per platform in `syncUser`. Have `cf()` return a distinct "not found" result (and the same for Kep 404), store it as a permanent error, show "handle topilmadi — qayta ulang" in settings and admin, and skip that platform in automatic syncs until it is re-linked.
- Effort: M

[V2C-06] Re-link race: an in-flight sync writes the old handle's cursor (and solves) onto the newly linked handle
- Severity: Low
- Confidence: Medium
- Location: src/lib/sync.ts:58-69; src/app/(app)/settings/actions.ts:110-117
- Evidence:
  ```ts
  const linked = await db.select().from(handles).where(eq(handles.userId, userId));   // sync.ts:58 snapshot
  const { solved, cursor } = await fetchSolved(h.platform, h.handle, h.cursor);       // sync.ts:62 (seconds..minutes)
  await db.update(handles).set({ cursor })
    .where(and(eq(handles.userId, userId), eq(handles.platform, h.platform)));          // sync.ts:65-68 — no handle check
  // actions.ts:116 — relink resets: set: { handle: v.handle, cursor: null, verifiedAt: new Date() }
  ```
- Impact: If a user unlinks and re-links another account while a long sync of the old handle is running (first import, slow judge, a cron or admin batch), the old cursor lands on the new row. AtCoder and Kep then never fetch the new handle's submissions older than that cursor, and Codeforces (cursor = 1) only fetches its latest 1000. The old handle's solves are also saved after the unlink. The window is small, so this is unlikely, but the missing data is permanent.
- Fix: Make the cursor update conditional on the same link, e.g. `.where(and(eq(handles.userId, userId), eq(handles.platform, h.platform), eq(handles.handle, h.handle), eq(handles.verifiedAt, h.verifiedAt)))`, and skip `saveSolves` if a re-read shows the row changed.
- Effort: S

[V2C-07] Kep: newest-first pagination with a 50-page cap and `cursor = newest` permanently skips the oldest accepted attempts
- Severity: Low
- Confidence: High
- Location: src/lib/judges/kep.ts:53-54,62-82
- Evidence:
  ```ts
  const stopBefore = cursor ? cursor - OVERLAP_SEC : 0;            // kep.ts:64
  for (let page = 1; page <= MAX_PAGES; page++) { ...             // kep.ts:66 — newest → oldest, cap 50×100
      newest = Math.max(newest, sec);                             // kep.ts:77
  return { solved, cursor: newest || null };                      // kep.ts:82 — cursor = newest even if cap hit
  ```
  Simulation (mocked fetch, 6000 AC attempts):
  ```
  first sync: requests 50 solved 5000 cursor 1796083200
  second sync: requests 1 solved 49 union distinct 5000 of 6000 | kep:1 ever fetched: false
  ```
- Impact: A student with more than 5000 accepted attempts on Kep never gets the older 1000+ imported, and later syncs only look back 2 days from the newest. Rare for beginners, but the loss is silent and permanent.
- Fix: If the loop ends because of `MAX_PAGES` without reaching `pagesCount` or `stopBefore`, leave the cursor `null`, or store a "resume page/oldest seen" marker and continue on the next sync. Alternatively, also bound by time and keep the cursor unchanged when the history is incomplete.
- Effort: S

[V2C-08] AtCoder: `from_second = last.epoch_second + 1` skips a submission that shares the boundary second
- Severity: Low
- Confidence: Medium
- Location: src/lib/judges/atcoder.ts:41-42
- Evidence:
  ```ts
  if (subs.length < PAGE) break;
  from = subs[subs.length - 1].epoch_second + 1;
  ```
  Simulation (mocked inclusive `from_second`, 6000 subs, #499 and #500 in the same second): `distinct 5999 of 6000 missing: p500`
- Impact: When the 500th and 501st submissions of a page share the same epoch second, the 501st is never fetched, unless it falls within the 2-day overlap of a later sync. If that was the user's only AC for the problem, it is never counted. This is very rare.
- Fix: Use `from = subs[subs.length - 1].epoch_second` (duplicates are already removed by the `earliest` map in `saveSolves`). Break only if a full page has the same `epoch_second` from first to last item, to avoid an endless loop.
- Effort: S

[V2C-09] Judge errors are misreported: CF 400/`FAILED` and any AtCoder non-200 become "not found", and any DB error in confirm becomes "handle taken"
- Severity: Low
- Confidence: Medium
- Location: src/lib/judges/codeforces.ts:16-24; src/lib/judges/atcoder.ts:8-9,16-17; src/lib/judges/types.ts:20-27; src/app/(app)/settings/actions.ts:110-120
- Evidence:
  ```ts
  if (e instanceof JudgeError && e.message.includes("400")) return null;  // codeforces.ts:20 — every 400
  if (data.status !== "OK") return null;                                   // codeforces.ts:23
  if (status !== 200) return null;                                         // atcoder.ts:9  (403/429/5xx too)
  if (status !== 200) return false;                                        // atcoder.ts:17
  } catch { return { error: "Bu handle boshqa o'quvchiga ulangan." }; }   // actions.ts:118-119 — any DB error
  ```
- Impact: During AtCoder maintenance (503), a Cloudflare/bot block (403) or rate limiting, students are told their AtCoder handle does not exist, or that the code is not in their profile, so they retry or give up for the wrong reason. A transient Neon error while saving the handle shows "this handle belongs to another student". A CF `FAILED` response other than "not found" also turns into "not found" or "Compilation Error topilmadi".
- Fix: In `fetchText` callers, treat only 404 as "not found" and throw `JudgeError` for other statuses. In `cf()`, read the error body and return `null` only when `comment` matches `/not found/i`. In `confirmVerification`, map only Postgres error code `23505` on `handles_platform_handle_uq` to "taken" and rethrow or report anything else.
- Effort: S

[V2C-10] The 60-second anti-spam guard is off after any failed sync, and a skipped manual refresh looks like a success
- Severity: Low
- Confidence: High
- Location: src/lib/sync.ts:46,53,78-82; src/app/api/sync/route.ts:12-13; src/components/sync-status.tsx:25-29,60-66
- Evidence:
  ```ts
  const threshold = new Date(Date.now() - MIN_INTERVAL_MS);                            // sync.ts:46 (now-60s)
  .set({ lastSyncedAt: new Date(Date.now() - STALE_AFTER_MS + RETRY_AFTER_MS) })     // sync.ts:81 (now-8min < threshold)
  const report = await syncUser(user.id, { force: user.role === "admin" && !!body.force }); // route.ts:13
  onClick={() => run(true)}                                                            // sync-status.tsx:62
  ```
- Impact: Once any platform fails (for example a CF outage), the next non-forced claim succeeds immediately. Each click on "Yangilash" (only disabled while a request is in flight) runs a full sync against all three judges, with no 60-second protection. With many students that becomes a retry storm against an already struggling judge. Conversely, when the claim is refused (`{skipped:true, platforms:[]}`), the UI shows the idle "Oxirgi yangilanish" state as if it had refreshed.
- Fix: Keep the guard separate from the retry time. For example, store `sync_started_at` (V2C-05) and always require `sync_started_at < now-60s` for non-forced claims, while `isStale` uses the retry timestamp. In the client, show "Hozirgina yangilangan" when `skipped` is true and add a short client-side cooldown after an error.
- Effort: S

[V2C-11] Settings handle card shows a stale verification error after a restart, and the pending card never shows the deadline
- Severity: Low
- Confidence: High
- Location: src/app/(app)/settings/handle-card.tsx:28-29,63-69,115,130; src/app/(app)/settings/actions.ts:87-91
- Evidence:
  ```tsx
  const [confirmState, confirm, confirming] = useActionState<ActionState, FormData>(confirmVerification, {}); // :29
  ) : pending ? ( ... <FormError message={confirmState.error} />                                               // :63,69
  // actions.ts:88-90 — expiry deletes the verification and returns an error
  await db.delete(verifications).where(where); ... return { error: "Tasdiqlash muddati tugadi. Qaytadan boshlang." };
  ```
- Impact: `confirmState` lives as long as the card, which stays mounted. After an expiry or any confirm error, the user clicks "Ulash" again and the new pending view immediately shows the old error ("muddati tugadi" / "Compilation Error topilmadi") before they have done anything. The card also only says "15 daqiqa ichida" without a time. A user who returns later submits the CE, then learns it expired and must submit again.
- Fix: Move the pending section into its own component rendered with `key={pending.challenge}` so the `useActionState` hook resets for each new challenge. Pass `expiresAt` (createdAt + TTL) from page.tsx and show it.
- Effort: S

[V2C-12] `saveSolves` rewrites every already-known row on every sync
- Severity: Low
- Confidence: High
- Location: src/lib/sync.ts:26-33; src/lib/judges/codeforces.ts:80
- Evidence:
  ```ts
  .onConflictDoUpdate({
    target: [solves.userId, solves.problemKey],
    set: { solvedAt: sql`least(${solves.solvedAt}, excluded.solved_at)` },
  });
  ```
- Impact: CF incremental mode re-reads the last 1000 submissions, and AtCoder/Kep re-read 2 days of overlap. Every AC problem in that window is updated again on each sync, often hundreds of rows per user even when nothing changed. Postgres writes a new row version each time, which adds dead tuples, WAL and Neon compute on every page-triggered sync. Correctness is unaffected; this is cost and bloat.
- Fix: Add `setWhere: sql\`excluded.solved_at < ${solves.solvedAt}\`` (supported by drizzle 0.45 `onConflictDoUpdate`) so unchanged rows are not rewritten.
- Effort: S

[V2C-13] problem-info: a cache miss inside the 1-hour CF problemset cache reports a real new problem as "not found", and AtCoder titles keep HTML entities
- Severity: Low
- Confidence: Medium
- Location: src/lib/judges/problem-info.ts:10-19,45-46,55-57
- Evidence:
  ```ts
  if (cfCache && Date.now() - cfCache.at < 3600_000) return cfCache.byKey;   // :13
  const p = (await cfProblems()).get(key);
  if (!p) return null;                                                         // :45-46 → "Bunday masala platformada topilmadi"
  const title = raw.replace(/&#39;/g, "'").replace(/&amp;/g, "&")...          // :57 — &quot; &lt; &gt; &#x...; left as is
  ```
- Impact: If an admin adds a problem from a contest that just ended, it is rejected for up to an hour on a warm instance that cached the problemset before the problem appeared. AtCoder titles that contain `"`, `<` or `>` are stored with raw entities (for example `&quot;`) and shown that way until edited by hand.
- Fix: On a miss, refetch once if the cache is older than about 5 minutes. Decode the common entities (`&quot;`, `&lt;`, `&gt;`, numeric `&#\d+;`/`&#x..;`) when extracting the title.
- Effort: S

[V2C-14] Codeforces parallel Div.1/Div.2 problems have different keys, so a solve in the twin contest is not counted
- Severity: Low
- Confidence: Medium
- Location: src/lib/judges/codeforces.ts:84-87; src/lib/problems.ts:36-39 (context)
- Evidence:
  ```ts
  .filter((s) => s.verdict === "OK" && s.problem.contestId)
  .map((s) => ({ key: `cf:${s.problem.contestId}${s.problem.index.toUpperCase()}`, ...
  // problems.ts:39 — course key is the contestId from the admin's URL only
  return m ? { platform: "codeforces", key: `cf:${m[1]}${m[2].toUpperCase()}` } : null;
  ```
- Impact: The same statement is published as, for example, Div.2 `C` and Div.1 `A` under different contest ids. A student who solved it in the other division (during a round or on a virtual) does not get credit for the course problem and must re-submit. Course progress is understated. This is a known Codeforces quirk with low frequency.
- Fix: Optionally keep an alias map (built from `problemset.problems` by identical `name` within adjacent contest ids, or entered by the admin as an "also accept" URL) and expand keys in `saveSolves`. At minimum, document it for admins.
- Effort: M
