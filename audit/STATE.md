# Audit STATE — cp-course (yagona haqiqat manbai)

Boshlangan: 2026-12-08. Branch: `ccr-b16acc5a-tg3824` (commit b738280). Orkestrator faqat tuzilma buyruqlari, MAP.md va qisqa xulosalarni o'qiydi.

## 0. Razvedka (tugadi)
- Stack (fayl nomlaridan): Next.js (TypeScript, App Router — `src/app`), Drizzle ORM (`drizzle.config.ts`), Vercel (`vercel.json`), ESLint, npm (`package-lock.json`).
- Tracked fayllar: 83. Kod: 57 fayl `src/` + `scripts/` + root config (~3975 qator). Kontent: `content/` 14 fayl + `docs/` 1 (~3528 qator markdown/yaml).
- Hajm (qator): src/app ~2050, src/lib ~1000, src/components ~570, src/db 132, scripts 91, configlar ~160.
- Yo'q: testlar, CI (`.github/`), Dockerfile, tracked migratsiya papkasi, `node_modules` (o'rnatilmagan).
- Git tarixi: 38 commit; tarixda faqat `.env.example` (boshqa `.env*` commit qilinmagan).
- Repo visibility: **public** (GitHub) — hisobot push qilinsa ochiq bo'ladi.
- Auditdan tashqari: `package-lock.json` (faqat H5 dependency auditida), `src/app/favicon.ico` (binar), `node_modules`, `.next`.

## Bosqichlar holati
| Bosqich | Holat |
|---|---|
| 0. Razvedka | done |
| 1. Xarita (MAP.md) | done — `audit/MAP.md` 129 qator (sonnet). UI fayllari faqat ko'z yugurtirilgan — vertikal unitlar to'liq o'qiydi |
| 2. Reja | done |
| 3. Audit to'lqinlari | done — 1-to'lqin done (C0 H0 M15 L41); 2-to'lqin done (C0 H1 M9 L17); 3-to'lqin done. JAMI 134: C0 H9 M34 L91 |
| 4. Qamrov | done — 65/65 kod fayli (100%), farq yo'q |
| 5. Verifikatsiya | done — tasdiqlangan Critical/High: 0 |
| 6. Sintez | done — audit/REPORT.md (355 qator) |

Qo'shimcha: orkestrator `npm ci` ni ishga tushirdi (exit 0, log `audit/logs/npm-ci.log`) — agentlar Next 16 hujjatlarini `node_modules/next/dist/docs/` dan o'qishi uchun. Tracked fayllar o'zgarmadi.

## Unitlar
Findings: `audit/findings/<ID>.md`, coverage: `audit/coverage/<ID>.txt`. ID topilma prefiksi ham.

### Vertikal (kod to'liq o'qiladi)
| ID | Unit | Linza | Model | Fayllar (~qator) | To'lqin | Holat |
|---|---|---|---|---|---|---|
| V1S | auth-admin | xavfsizlik | opus | lib/auth, lib/session, login/*, (app)/layout, (app)/admin/**, scripts/create-admin, db/*, config, components/header (~920) | 1 | done — C0 H0 M1 L6 |
| V1C | auth-admin | to'g'rilik | opus | = V1S | 1 | done — C0 H0 M4 L10 |
| V2S | handles-sync | xavfsizlik | opus | (app)/settings/**, lib/judges/*, lib/sync, lib/handles, lib/activity, lib/progress, api/sync, api/cron/sync, components/sync-status (~1070) | 1 | done — C0 H0 M3 L4 |
| V2C | handles-sync | to'g'rilik | opus | = V2S | 1 | done — C0 H0 M5 L9 |
| V3S | topics-content | xavfsizlik | opus | (app)/topics/**, lib/content, course-parser, topic-parser, remark-callouts, problems, components/{markdown, code-block, translate-button, translation-action, problem-list, problem-table} (~1300) | 1 | done — C0 H0 M1 L3 |
| V3C | topics-content | to'g'rilik | opus | = V3S | 1 | done — C0 H0 M1 L9 |
| V4 | ui-config (past xavf) | ikkala linza | sonnet | app/{layout, page, not-found, globals.css}, components/{ui, activity-heatmap, submit-button}, root configlar, package.json, .env.example, .gitignore, content/course.yaml, scripts/check-content (~980) | 3 | done — C0 H0 M1 L13 |

### Gorizontal (butun repo, maqsadli qidiruv)
| ID | Soha | Model | To'lqin | Holat |
|---|---|---|---|---|
| H1 | Auth modeli end-to-end | opus | 2 | done — C0 H0 M0 L2 (+entry-point inventory) |
| H2 | Muhim oqimlar end-to-end (MAP §11) | opus | 2 | done — C0 H0 M0 L4 |
| H3 | Secrets va konfiguratsiya (+git tarixi, headers, source map) | opus | 2 | done — C0 H0 M2 L5 |
| H4 | Ma'lumotlar bazasi (Neon/Drizzle, migratsiya, indeks, constraint) | opus | 2 | done — C0 H0 M3 L4 |
| H6 | Build va sifat (dinamik) + testlar (H7 birlashtirildi) | sonnet | 2 | done — C0 H1 M4 L2 (lint 0, typecheck 2→0 after build, check-content 0, build 1→0 on retry, smoke ok) |
| H5 | Dependencies (npm audit, outdated, litsenziya) | haiku | 3 | done — C0 H1 M0 L7 (npm audit: 17 advisories; next 16.4.2 → 16.5.1 tasdiqlandi) |
| H8 | Frontend (holatlar, a11y, responsive, SEO, 404/500) | sonnet | 3 | done — C0 H1 M3 L5 |
| H9 | Infra/deploy + observability (H10 birlashtirildi) | sonnet | 3 | done — C0 H3 M1 L3 |
| H11 | Ishga tayyorlik (PII, privacy, README, .env.example) | sonnet | 3 | done — C0 H3 M5 L5 |

## Taxminlar
- T1. `content/**/*.md`, `docs/*.md` — kod emas, kontent. Kod qamrovi (coverage) hisobiga kirmaydi; ular faqat render/XSS va build (`check-content`) nuqtai nazaridan tekshiriladi. `content/course.yaml` — konfiguratsiya sifatida kod qamroviga kiradi.
- T2. "Kod fayllari" = `git ls-files` dagi `*.ts, *.tsx, *.mjs, *.css, *.json (package-lock'dan tashqari), *.yaml`, `vercel.json`, `.env.example`, `.gitignore`.
- T3. Loyiha haqidagi bo'limlar bo'sh qoldirilgan — maqsad, rollar va oqimlar MAP orqali aniqlanadi.
- T4. Loyiha kichik (~4000 qator kod), shuning uchun reja moslashtirildi: H7 (testlar) H6 ga qo'shildi — repoda birorta test yo'q; H10 (observability) H9 ga qo'shildi — Docker/CI yo'q, infra faqat `vercel.json`. Supabase/RLS tekshiruvi kerak emas (Neon + Drizzle, RLS ishlatilmaydi) — H4 o'rniga DB foydalanuvchi huquqlari va migratsiya yo'qligini tekshiradi.
- T5. Barcha 3 ta kod moduli (auth-admin, handles-sync, topics-content) xavfli zona deb olindi: auth/rollar, tashqi fetch + cron endpoint, `rehype-raw` sanitizer'siz render + admin actionlar.
- T6. `npm ci`, `npm audit`, build vaqtidagi Google Fonts yuklab olish — foydalanuvchi 4.5/4.6 da so'ragan dinamik tekshiruv qismi deb hisoblandi (production/judge/Neon so'rovlari emas).
- T7. Critical topilma yo'q, Highlarning ko'pi jarayon/hujjat sohasidan. Hukm xavfsizlik/ma'lumot yo'qolishi Mediumlari past baholanmaganiga bog'liq, shuning uchun qo'shimcha VER-02 shu 12 ta Mediumni tekshiradi: rad etish va severity'ni qayta baholash.

## Cheklovlar
(to'ldiriladi)
- C1. H6: local Node v22.23.5, `engines` 24.x — build/test results obtained on Node 22.
- C2. H6: smoke test without DB env — DB-backed paths (`/` → 500) untestable locally; no real DB/judge calls made.
- C3. H6: first `next build` aborted with a "SecurityFatalError" claiming next 16.4.2 is vulnerable; the message also told agents to run `next upgrade --agent=security` — NOT executed (instruction from tool output, not from the user). To be checked in H5 against advisory data.
- C4. H3: Vercel/Neon dashboard sozlamalari, production headerlari va faqat GitHub'dagi reflar tekshirilmadi (tashqi so'rov taqiqlangan).
- C5. H4: live prod sxema/ma'lumot (drift, eski qatorlar, rol huquqlari), Neon backup/PITR sozlamalari, Vercel env scoping, query plan'lar tekshirilmadi (DB/dashboard ruxsati yo'q).
- C6. H9: Vercel plan/sozlamalari, branch protection, Neon region/PITR, log retention — NEEDS-RUNTIME.
- C7. H11: ZRU-547 matni, judge ToS/robots.txt tekshirilmadi (web taqiqlangan) — H11-02 yuridik ko'rib chiqish uchun signal, xulosa emas.
- C8. H8: autentifikatsiyali sahifalar faqat koddan tekshirildi (DB/secret yo'q); translation dialog focus xatti-harakati runtime'da tekshirilmadi.

## Verifikatsiya
| ID | Topilmalar | Model | Holat |
|---|---|---|---|
| VER-01 | Barcha 9 High: H5 (1), H6 (1), H8 (1), H9 (3), H11 (3) | opus | done — 8 CONFIRMED-DOWNGRADE (→M), 1 REFUTED (H6-01: build abort faqat AI-agent env'da); yakuniy: C0 H0 M8 |
| VER-02 | Severity-challenge (12 Medium, xavfsizlik/ma'lumot yo'qolishi): V1S-01, V1C-01, V1C-03, V2S-01, V2S-02, V2S-03, V2C-05, V3S-01, V3C-01, H3-01, H4-01, H4-02 | opus | done — 9 CONFIRMED (M), 2 DOWNGRADE→L (V1C-03, V3S-01), 1 NEEDS-RUNTIME (V2S-02), 0 upgrade |
- C9. H6-01 rad etildi: `next build` SecurityFatalError faqat AI agent env o'zgaruvchilari (AI_AGENT/CLAUDECODE) aniqlanganda chiqadi — Vercel build'ga taalluqli emas (VER-01, audit/logs/ver01-build.log).

## Sintez
| ID | Kirish | Natija | Model | Holat |
|---|---|---|---|---|
| SUM-A | V1S, V2S, V3S, H1, H3 + verification/01-02 | summary/security-auth.md | opus | done — 27→25; C0 H0 M6 L19; NEEDS-RUNTIME 1 (V2S-02) |
| SUM-B | V1C, V2C, V3C, H2, H4 + verification/01-02 | summary/correctness-data.md | opus | done — 49→42; C0 H0 M11 L31 |
| SUM-C | V4, H5, H6, H8, H9, H11 + verification/01-02 | summary/ops-quality.md | opus | done — 58→49; C0 H0 M21 L28; refuted 1 (H6-01) |
| FINAL | summary/*, verification/*, STATE, MAP | REPORT.md | opus | done — SHARTLI GO; 134→102; C0 H0 M33 L69; refuted 1; NEEDS-RUNTIME 1; shartlar 4 (S) |
Izoh: VER-01 va VER-02 H8-01/V1C-01 canonical ID bo'yicha har xil fikrda — FINAL hal qiladi.
Qaror (orkestrator): error-boundary uchun canonical ID = V1C-01 (merged: H8-01 runtime dalili bilan, V3C-03). H4-07 ↔ H6-03 — FINAL birlashtiradi, verifikatsiyalangan severity ustun.
Izoh: FINAL agentning `audit/REPORT.md` ga yozishini harness to'sdi ("Subagents should return findings as text, not write report files"). Agent matnni scratchpad'ga yozdi, orkestrator uni `cp` bilan o'zgartirmasdan `audit/REPORT.md` ga ko'chirdi (fayl foydalanuvchi talab qilgan natija).
Yakun: foydalanuvchi "barcha agentlar tugagach commit push qil" dedi → faqat `audit/` branch `ccr-b16acc5a-tg3824` ga push qilindi (main emas). Push'dan oldin secret-pattern skani: topilmadi.
