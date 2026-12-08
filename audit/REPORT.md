# CP Kurs — ishga tushirishdan oldingi audit: yakuniy hisobot

Commit `b738280` (branch `ccr-b16acc5a-tg3824`), 2026-12-08. Statik audit va mahalliy dinamik tekshiruvlar o'tkazildi. Production, Vercel, Neon va judge API'lariga so'rov yuborilmadi. Hisobotda secret qiymatlar yo'q.
Kirish ma'lumotlari: `audit/summary/*.md` (3 ta domen xulosasi), `audit/verification/01.md` (VER-01), `02.md` (VER-02), `audit/STATE.md`, `audit/MAP.md`.

## 1. Hukm

**SHARTLI GO.** §2 dagi 4 ta arzon (S) shart bajarilgandan keyin ishga tushirish mumkin.

- Mustaqil verifikatsiyadan keyin birorta ham tasdiqlangan Critical yoki High qolmadi. VER-01 dastlabki 9 ta High'dan 8 tasini Medium'ga tushirdi, 1 tasini rad etdi. VER-02 esa 12 ta xavfsizlik/ma'lumot-yo'qotish Medium'idan birortasini ham ko'tarmadi.
- Asosiy himoya to'g'ri ishlaydi. Har bir server action, route handler va sahifada o'z `requireUser()`/`requireAdmin()` tekshiruvi bor, rol har so'rovda DB'dan o'qiladi, IDOR va SQL injection topilmadi. Repo va 38 commitlik tarixda secret yo'q. lint, build va `check-content` o'tadi.
- Ochiq xavf — V2S-02 (formal NEEDS-RUNTIME). Kep API'ning `username` filtri qisman moslik bo'lsa yoki e'tiborsiz qoldirilsa, bu topilma High'ga aylanadi. Bunda talaba begona handle'ni egallay oladi, sync esa boshqalarning AC'larini import qilib, butun kurs progressini buzadi. Buni 5 daqiqalik brauzer tekshiruvi yoki S-hajmli kod tuzatishi yopadi.
- Qolgan 3 ta shart tasdiqlangan, S-hajmli Medium'lar. Ular ishga tushirish paytida eng arzon tuzatiladi va qaytarib bo'lmaydigan zararning oldini oladi: lokal dev/`db:push` prod DB'ga yozmasligi kerak (H4-02), buzuq kontent butun kursni yiqitmasligi kerak (V3C-01), admin akkaunti cheksiz parol taxminidan himoyalanishi kerak (V1S-01).
- Qolgan 29 ta Medium — jarayon, UX, observability va huquqiy masalalar. Verifikatorlar shkalasi bo'yicha ular "chiqishdan keyin tez orada" toifasiga kiradi (§3).

| Dedupdan oldin | Dedupdan keyin | Critical | High | Medium | Low | Rad etilgan | NEEDS-RUNTIME |
|---|---|---|---|---|---|---|---|
| 134 | 102 | 0 | 0 | 33 | 69 | 1 (H6-01) | 1 (V2S-02, Medium ichida) |

Medium 33 ta: 14 tasi tasdiqlangan, 1 tasi NEEDS-RUNTIME, 18 tasi verifikatsiyasiz. Low 69 ta: 2 tasi tasdiqlangan (V1S-04, V3S-01), 67 tasi verifikatsiyasiz. Jami 32 ta ID birlashtirildi: 18 tasi domen ichida (H6-01 ham shu jumladan), 14 tasi domenlararo (§7.2).

## 2. Bloklovchilar

Tasdiqlangan Critical va High topilmalar **yo'q**, shuning uchun bloklovchilar jadvali bo'sh.

Dastlabki 9 ta High bilan nima bo'ldi:
- VER-01 8 tasini CONFIRMED-DOWNGRADE → Medium deb baholadi: H5-01, H8-01 (→ V1C-01), H9-01 (→ V3C-01), H9-02, H9-03, H11-01, H11-02, H11-10. Ularning hammasi yo erishib bo'lmaydigan framework advisory'lari, yo nosozlik paytidagi UX, yo yetishmayotgan jarayon yoki hujjat. Birortasi ham erishiladigan zaiflik, ma'lumot yo'qotish yo'li yoki buzilgan build emas.
- H6-01 REFUTED. `next build` dagi `SecurityFatalError` faqat AI-agent env o'zgaruvchilari bo'lganda chiqadi, Vercel build'iga taalluqli emas. Zaif versiya qismi H5-01 ga qo'shildi.
- VER-02 12 ta Medium'ni sinab ko'rdi: birortasi ko'tarilmadi, 2 tasi Low'ga tushdi (V1C-03, V3S-01), 1 tasi NEEDS-RUNTIME bo'ldi (V2S-02).

### Chiqishdan oldin shartlar
| # | ID | Nima | Joyi | Tuzatish | Hajm |
|---|---|---|---|---|---|
| S1 | V2S-02 (Medium, NEEDS-RUNTIME; High bo'lishi mumkin) | Kep verifikatsiyasi va sync attempt muallifini tekshirmaydi, faqat API `username` filtriga ishonadi | `src/lib/judges/kep.ts:6,44-51,62-79` | `KepAttempt` ga muallif maydonini qo'shing va `checkVerification` hamda `fetchSolved` da `author.toLowerCase() === handle.toLowerCase()` ni talab qiling. Muqobili: §5.1 dagi tekshiruv bilan filtr aniq moslik ekanini tasdiqlang | S |
| S2 | H4-02 [H3-01] (Medium, tasdiqlangan) | README bo'yicha yagona `.env.local` prod `DATABASE_URL` ni saqlaydi, shuning uchun `npm run dev`, `db:push`, `db:studio` va `admin` prod'ga yozadi | `README.md:20-28,37-42`; `drizzle.config.ts:4-5,11`; `scripts/create-admin.ts:5-7` | `.env.local` ni Neon dev branch'ga ulang. Prod URL faqat Vercel'da (Production scope, H3-07) va aniq tanlanadigan faylda tursin. push/admin oldidan target host chop etilsin. Neon restore oynasini tasdiqlang (H4-03) | S |
| S3 | V3C-01 [H9-01, H6-04] (Medium, tasdiqlangan) | Bitta buzuq topic fayl yoki `course.yaml` `/`, `/topics` va barcha mavzu sahifalarini 500 qiladi, build esa buni ushlamaydi | `src/lib/content.ts:18-28`; `src/lib/topic-parser.ts:19-25`; `package.json:7` | `"build": "tsx scripts/check-content.ts && next build"` qiling. Faqat check-content qo'shilsin: `tsc --noEmit` ni prebuild'ga qo'shmang, u toza Vercel checkout'ni buzadi (VER-01). `getCourse` da har bir `parseTopic` ni try/catch'ga oling | S |
| S4 | V1S-01 (Medium, tasdiqlangan) | `login` da rate limit yoki lockout yo'q, admin paroli cheksiz taxmin qilinishi mumkin | `src/app/login/actions.ts:9-25`; `vercel.json:1-5` | Admin paroli kamida 12 ta tasodifiy belgi bo'lsin (kod o'zgarishisiz; V1S-06 sababli shell history'ni tozalang). Reja imkon bersa, Vercel Firewall'da POST `/login` uchun rate limit qo'ying (masalan, 10/min/IP). App ichidagi throttle — birinchi haftada | S (to'liq yechim — M) |

## 3. Tuzatish rejasi

### Chiqishdan oldin
- S1 **V2S-02** — Kep muallif tekshiruvini qo'shish yoki filtrni brauzerda tasdiqlash — S
- S2 **H4-02 [H3-01] + H3-07 [H11-12]** — dev DB'ni Neon branch'ga ajratish, Vercel secret'larini faqat Production'ga scope qilish, Preview'ga alohida secret va branch berish, Neon PITR oynasini yozib qo'yish — S
- S3 **V3C-01 [H9-01, H6-04]** — build'ga check-content'ni ulash va `getCourse` da per-file try/catch qo'shish — S
- S4 **V1S-01** — kuchli admin paroli va (imkon bo'lsa) Firewall rate-limit qoidasi — S
- Tavsiya (shart emas): `audit/` ni `.git/info/exclude` ga qo'shing (V4-09). Bu hisobot hujum ssenariylarini o'z ichiga oladi, repo esa public. `CRON_SECRET` Production'da o'rnatilganini tekshiring (H3-05) — S

### Birinchi hafta
- **V1C-01 [H8-01, V3C-03] + H6-03 [H4-07] + H2-03 + V3C-07** — `src/app/error.tsx`, `global-error.tsx`, `(app)/error.tsx` (o'zbekcha matn va retry; `unstable_isUnrecognizedActionError` bo'lsa reload). Action'larda try/catch `{error}` qaytarsin, `redirect()` try'dan tashqarida qolsin; addProblem'da `23505` ni ushlash. `/` da hisoblagichni try/catch va `unstable_cache` ga olish — S
- **V2S-01 + V2C-04 [V2S-04]** — −60 s grace o'rniga watermark ishlatish; boshqa foydalanuvchining tugamagan verifikatsiyasi bo'lsa start'ni rad etish; challenge'ni qayta tasodifiylashtirmaslik; unlink/relink'da platforma prefiksi bo'yicha solves'ni o'chirish — M
- **V2S-03 [V2C-02] + V2C-05 + V2C-10 + V2C-01 [V1C-02, V2S-05, H9-05] + H11-06** — `sync_started_at` lease'ni `last_synced_at` dan ajratish (u faqat muvaffaqiyatda yozilsin), `handles.last_error` qo'shish; per-host limiter va 429 backoff; batch'da force o'rniga claim; /admin `after()` uchun global lease; `SYNC_DISABLED` kill switch; verifikatsiya action'lariga limit — M
- **H9-02 + H9-03 + H4-06 [H2-02] + H3-05 + V1C-10 + H9-07** — `src/instrumentation.ts` qo'shish: `register()` env'ni tekshirsin (`DATABASE_URL`, `SESSION_SECRET` ≥32, `CRON_SECRET`), `onRequestError` JSON log yozsin. `syncAll` da per-user try/catch, `{total, done, failed}` log va non-2xx javob; Neon fetch timeout; Vercel bildirishnomalarini yoqish — M
- **H5-01 [H6-01] + H5-08** — `next`/`eslint-config-next` ni 16.5.1 ga, qolganlarini minor bump; keyin lint/build/smoke. `next upgrade --agent=security` ishlatilmasin — S
- **H3-02 [H6-02, H3-03] + V3S-01 + V3S-02** — `poweredByHeader:false` va `headers()` (nosniff, XFO DENY, Referrer-Policy, HSTS); `src/proxy.ts` da nonce CSP (avval Report-Only); tarjimalarni rehype-raw'siz render qilish, topic'larga `rehype-sanitize` — M
- **H4-01 + H9-04 + H4-03** — `drizzle-kit generate` + `migrate` (baseline bilan), `strict/verbose`; push oldidan Neon branch; `topic_problems`/`problem_translations` ni haftalik eksport qilish; push va deploy tartibini hujjatlash — M
- **H11-01 + H11-08 + H11-04 + H11-13 + H11-03** — `/privacy` sahifasi (ma'lumotlar, maqsadlar, processorlar/region, saqlash muddati, kontakt, voyaga yetmaganlar) va login/footer'da `site.telegram` — S
- **H11-10** — `docs/OPERATIONS.md`: secret rotatsiyasi, admin lockout, restore (H4-03 bilan birga), judge ban, onboarding — M
- **H11-02** — ZRU-547 27-1-modda bo'yicha yurist xulosasini olish va qarorni hujjatlash — M (huquqiy)
- **V1S-02 [H1-01] + V1S-06 + V1C-09 [V1S-07]** — rolga qarab yagona parol siyosati (admin ≥12); create-admin parolni argv'dan olmasin va student'ni jim admin qilmasin — S
- **V4-01** — `DIFFICULTY[...] ?? fallback`, `PLATFORM_STYLE[...] ?? ""` — S
- **H11-09 [V4-02]** — launch scope bo'yicha qaror; landing'da faqat yozilgan mavzularni sanash — S

### Keyinroq
- **H6-07 + H6-05 + V4-10 + V4-03** va V3C-01 ning CI qismi — Vitest (10 ta test-case rejasi), `next typegen && tsc --noEmit`, type-aware ESLint, check-content'ni kengaytirish, GitHub Actions va branch protection — M
- **H8-02 + H8-04 [V4-06] + H8-05 [V4-08] + V4-05 + H8-06 + H8-07 [V4-14] + H8-08** — a11y va SEO: `role=alert/status`, kontrast, landmark nomlari, 404 sahifasida h1, `robots.ts`/OG, mobil jadvallar — M
- **H8-03 [V1C-11, V3C-04] + V2C-11 + H2-01 + V1C-06 + V1C-07** — xatoda forma qiymatlarini saqlash, birinchi sync UX'i, reset uchun tasdiq — S
- **V2C-03 + V1C-04 + V1C-05 + V1C-13 + V3C-09 + H8-09 [V4-14] + V2C-12** — sync deadline'lari, admin student sahifasida Suspense va kesh, aggregatsiya, KaTeX keshi va CSS — M
- **H4-04 + H4-05 + V4-13** — CHECK constraint'lar, faqat DML huquqli rol, `drizzle.config.ts` tekshiruvi — S
- **V1S-03 + V1S-04 [V1C-03] + V1S-05 + H1-02 + H3-04 + H3-06 + V2S-06 + V3S-03 [V2S-07] + V3S-04 + V1C-08 + V1C-14 + H2-04** — auth hardening bo'yicha Low'lar — har biri S
- **V2C-06 + V2C-07 + V2C-08 + V2C-09 + V3C-02 + V3C-05 [V2C-13] + V3C-06 [V1C-12] + V3C-08 [V2C-14] + V3C-10** — sync va kontent to'g'riligi bo'yicha Low'lar — har biri S (V3C-08 egizak alias'lari — M)
- **H5-02 + H5-03 + H5-04 + H5-05 + H5-06 [H6-06, V4-11] + H5-07** — dependency gigiyenasi: katex 0.19 (major), ESLint 10, Node 24 ga tekislash — M
- **H9-06 + V4-12 + V4-09 + H11-05 + H11-11 + V4-04 + V4-07** — konfiguratsiya va hujjat bo'yicha Low'lar — S

<!-- END-OF-SECTION-3 -->

## 4. Qolgan topilmalar

§2 dagi shartlar (V2S-02, H4-02, V3C-01, V1S-01) bu yerda takrorlanmaydi. Format: ID [birlashtirilganlar] — severity — sarlavha — joyi — tuzatish — hajm — verifikatsiya holati.

### 4.1 Xavfsizlik va auth
- V2S-01 — Medium — CF/Kep handle egaligi isboti so'rovchi foydalanuvchiga bog'lanmagan (handle'ni egallab olish mumkin) — `src/lib/judges/codeforces.ts:47-58`, `src/lib/judges/kep.ts:44-51`, `src/app/(app)/settings/actions.ts:65-75` — watermark; boshqa foydalanuvchida tugamagan verifikatsiya bo'lsa start'ni rad etish; re-roll'siz — M — tasdiqlangan (VER-02)
- H3-02 [H6-02, H3-03] — Medium — CSP va bazaviy security header'lar yo'q, `X-Powered-By` yuboriladi, HTML sanitizatsiyasiz render qilinadi — `next.config.ts:3-19`, `vercel.json:1-5`, sink `src/components/markdown.tsx:15-16` — `poweredByHeader:false`, `headers()`, `src/proxy.ts` da nonce CSP (avval Report-Only) — M — verifikatsiyasiz (H3-03 qismi o'zi Low edi)
- V3S-01 — Low — DB tarjimalari sanitizatsiyasiz raw HTML sifatida render qilinadi (admin uchun ham) — `src/components/markdown.tsx:13-16`, `src/components/translate-button.tsx:22-23` — tarjimalarni `allowHtml=false` bilan render qilish — S — tasdiqlangan, M→L (VER-02); tarjima avtomatik yaratilsa → Medium
- V1S-02 [H1-01] — Low — parol minimumlari zaif (6 belgi), admin o'z parolini 6 belgiga tushira oladi — `src/app/(app)/settings/actions.ts:31-36`, `src/app/(app)/admin/actions.ts:25,31`, `scripts/create-admin.ts:18-21` — `password-policy.ts` (admin ≥12), 72 bayt chegarasi — S — verifikatsiyasiz
- V1S-03 — Low — logout token'ni bekor qilmaydi; sessiya 30 kunlik va persistent — `src/lib/session.ts:6,20,42-44`, `src/app/login/actions.ts:27-30` — logout'da `session_version` +1; admin sessiyasi qisqaroq — S — verifikatsiyasiz
- V1S-04 [V1C-03] — Low — token faqat `(uid, v)` ga bog'langan: DB qayta yaratilgandan yoki restore'dan keyin va muhitlar orasida ham ishlaydi — `src/lib/session.ts:8,16-21,35-36`, `src/lib/auth.ts:24-25` — har muhitga alohida `SESSION_SECRET`, restore'da rotatsiya, `session_key` uuid — S — tasdiqlangan (V1C-03 M→L, VER-02)
- V1S-05 — Low — admin sahifalari `password_hash` bilan birga to'liq qatorlarni yuklaydi — `src/app/(app)/admin/page.tsx:23`, `src/app/(app)/admin/students/[id]/page.tsx:49` — kerakli ustunlarnigina select qilish — S — verifikatsiyasiz
- V1S-06 — Low — admin paroli CLI argv orqali beriladi: npm uni chop etadi, shell history'da qoladi — `scripts/create-admin.ts:3,13`, `README.md:26,41` — echo'siz prompt, stdin yoki env — S — verifikatsiyasiz
- V1C-09 [V1S-07] — Low — `create-admin` upsert mavjud student'ni jimgina admin qiladi; username trim/validatsiyadan o'tmaydi — `scripts/create-admin.ts:13,24-31` — avval select, `--promote` flagi, trim va `USERNAME_RE` — S — verifikatsiyasiz
- V1C-07 — Low — `resetPassword` 0 ta qator yangilanganda ham muvaffaqiyat qaytaradi; tasdiq so'ralmaydi — `src/app/(app)/admin/actions.ts:44-53`, `src/app/(app)/admin/students/[id]/reset-password.tsx:11-16` — `.returning({id})` va confirm — S — verifikatsiyasiz
- V1C-08 — Low — FormData va params'dagi id diapazoni tekshirilmaydi (NaN yoki int4 dan katta qiymat → 500) — `src/app/(app)/admin/actions.ts:46,57,65,74`, `src/app/(app)/admin/students/[id]/page.tsx:47-48` — umumiy id helper va `notFound()` — S — verifikatsiyasiz
- V1C-10 — Low — yo'q yoki qisqa `SESSION_SECRET` `readSession` da jimgina yutiladi; env faqat so'rov vaqtida tekshiriladi — `src/lib/session.ts:10-14,31-39`, `src/db/index.ts:5-8` — `instrumentation.ts` `register()` da validatsiya — S — verifikatsiyasiz
- V1C-14 — Low — `DUMMY_HASH` modul yuklanganda sinxron bcrypt bilan hisoblanadi (cold start ~100 ms, Header orqali har bir sahifada) — `src/app/login/actions.ts:9`, `src/components/header.tsx:4` — oldindan hisoblangan hash — S — verifikatsiyasiz
- H1-02 — Low — auth va privilegiya hodisalari log qilinmaydi, adminlar ro'yxati yo'q — `src/app/login/actions.ts:13-25`, `src/app/(app)/admin/actions.ts:21-78`, `src/app/(app)/admin/page.tsx:23` — JSON security-event log, "Administratorlar" ro'yxati — S — verifikatsiyasiz
- H2-04 — Low — login so'ralgan sahifani eslab qolmaydi, deep link yo'qoladi — `src/lib/auth.ts:29-33`, `src/app/login/actions.ts:23-24` — `?next=` (faqat `/` bilan boshlanib, `//` bo'lmasa) — S — verifikatsiyasiz
- V2S-06 — Low — `/api/sync` ichki xato matnini (SQL va params) brauzerga qaytaradi — `src/lib/sync.ts:71-73`, `src/app/api/sync/route.ts:13-14` — `JudgeError` bo'lmasa "internal error" — S — verifikatsiyasiz
- V3S-02 — Low — topic Markdown (git) ixtiyoriy HTML va script'ga ruxsat beradi — `src/components/markdown.tsx:15-16`, `src/app/(app)/topics/[slug]/page.tsx:88` — `rehype-sanitize` (kengaytirilgan schema), check-content'da teglar whitelist'i — M — verifikatsiyasiz
- V3S-03 [V2S-07] — Low — problem URL tekshiruvi scheme va port'ni majburlamaydi; xom URL saqlanadi, AtCoder redirect'lari kuzatiladi — `src/lib/problems.ts:25-35,53-60`, `src/lib/judges/problem-info.ts:51-53`, `src/lib/judges/types.ts:20-25` — `https:` ni talab qilish, kanonik URL'ni qayta qurish, `redirect:"manual"` — S — verifikatsiyasiz
- V3S-04 — Low — admin problem action'larida schema validatsiyasi yo'q; `getTranslation` argument turini tekshirmaydi — `src/app/(app)/topics/[slug]/actions.ts:70,91-95,114,122`, `src/components/translation-action.ts:8-10` — zod bilan parse, kalit uchun regex — S — verifikatsiyasiz
- H3-04 — Low — parol yozishda xato bo'lsa, bcrypt hash'lar Vercel log'lariga tushadi — `src/app/(app)/admin/actions.ts:33-37,48-51`, `src/app/(app)/settings/actions.ts:42-46`, `scripts/create-admin.ts:34-36` — try/catch, faqat `e.cause` ni log qilish — S — verifikatsiyasiz
- H3-06 — Low — DB client va judge modullarida `server-only` himoyasi yo'q; `@/db` barrel aralash — `src/db/index.ts:1-21`, `src/lib/judges/index.ts` — `import "server-only"`, `tsx --conditions=react-server` — S — verifikatsiyasiz
- H3-07 [H11-12] — Low — Preview deploy'lar ehtimol prod `DATABASE_URL`/`SESSION_SECRET` ni oladi; README'da env scoping haqida yo'riqnoma yo'q — `README.md:32-36,44-46`, `vercel.json:1-5`, `.env.example:1-9` — secret'larni Production'ga scope qilish, Preview'ga alohida branch/secret, Deployment Protection — S — verifikatsiyasiz (tasdiqlansa va himoya o'chiq bo'lsa → Medium)

### 4.2 Sinxronizatsiya va ma'lumotlar
- V2S-03 [V2C-02] — Medium — judge'larga chiquvchi trafik cheklanmagan; xatodan keyin 60 s lock yo'qoladi; verifikatsiya action'lari cheksiz — `src/lib/sync.ts:46-56,78-83`, `src/lib/judges/types.ts:9-17`, `src/app/(app)/settings/actions.ts:51-62,80-98` — lock'ni retry'dan ajratish, per-host limiter va backoff, verifikatsiyaga limit — M — tasdiqlangan (VER-02)
- V2C-05 — Medium — `last_synced_at` ham lock, ham ko'rsatkich vazifasini bajaradi; xatolar saqlanmaydi, doimiy xatolar ko'rinmasdan qayta-qayta takrorlanadi — `src/lib/sync.ts:44-56,71-83`, `src/app/(app)/admin/page.tsx:49,93` — `sync_started_at` va `last_synced_at` (faqat muvaffaqiyatda), `handles.last_error` — M — tasdiqlangan (VER-02)
- V2C-01 [V1C-02, V2S-05, H9-05] — Medium — `syncAll` hammani force qiladi, har bir /admin render yangi fon run'ini boshlaydi; parallel run'lar bir talabani qayta-qayta sync qiladi; kill switch yo'q — `src/lib/sync.ts:47-56,91-106`, `src/app/(app)/admin/page.tsx:14-21` — batch'da claim, global lease, `SYNC_DISABLED` — S — verifikatsiyasiz (V2S-05/H9-05 Low edi; yuqorisi olindi)
- V2C-04 [V2S-04] — Medium — unlink/relink'dan keyin eski handle'ning solves'i qoladi; bitta handle'ni navbat bilan boshqalarga "qarzga" berish mumkin — `src/app/(app)/settings/actions.ts:110-117,136-141`, `src/app/(app)/admin/actions.ts:63-70`, `src/db/schema.ts:65-75` — prefiks bo'yicha solves'ni o'chirish — S — verifikatsiyasiz (V2S-04 Low edi; yuqorisi olindi)
- V2C-03 — Medium — sync vaqtini faqat so'rov timeout'i cheklaydi; sekin judge batch'ni to'xtatib qo'yadi, katta birinchi import `/api/sync` da tugamaydi — `src/lib/sync.ts:59-62,100-102`, `src/lib/judges/types.ts:14`, `src/lib/judges/kep.ts:53-54` — deadline signali, har sahifadan keyin cursor yozish, settings sahifasiga `maxDuration` — M — verifikatsiyasiz
- V1C-04 — Medium — admin student sahifasi 8 s gacha sync va keshsiz CF "all submissions" so'rovini kutadi, streaming yo'q — `src/app/(app)/admin/students/[id]/page.tsx:35-43,52-59` — `<Suspense>` ichidagi child, parallel so'rov, ~10 daqiqalik kesh — M — verifikatsiyasiz
- V1C-05 — Low — `Promise.race` `after()` kuzatmaydigan `syncUser` ni ortda qoldiradi — `src/app/(app)/admin/students/[id]/page.tsx:53-57` — `after(() => p)` va catch — S — verifikatsiyasiz
- V1C-06 — Low — `adminSyncStudent` sync hisobotini tashlab yuboradi; inline forced sync 60 s chegarasi ostida ishlaydi — `src/app/(app)/admin/actions.ts:72-78` — natijani `useActionState` orqali qaytarish yoki `after()` — S — verifikatsiyasiz
- V1C-13 — Low — /admin har bir solve uchun alohida qator yuklaydi, aggregatsiya yo'q — `src/app/(app)/admin/page.tsx:22-25`, `src/lib/progress.ts:23-30` — `count()` va `groupBy` — S — verifikatsiyasiz
- V2C-06 — Low — re-link poygasi: eski handle'ning cursor'i yangi handle'ga yozilib qoladi — `src/lib/sync.ts:58-69`, `src/app/(app)/settings/actions.ts:110-117` — cursor'ni shart bilan yangilash — S — verifikatsiyasiz
- V2C-07 — Low — Kep: 50 sahifa limiti va `cursor = newest` tufayli eng eski AC'lar butunlay o'tkazib yuboriladi — `src/lib/judges/kep.ts:53-54,62-82` — limitga yetganda cursor'ni null qoldirish — S — verifikatsiyasiz
- V2C-08 — Low — AtCoder: `from_second = last + 1` chegaraviy soniyadagi submission'ni o'tkazib yuboradi — `src/lib/judges/atcoder.ts:41-42` — `from = last.epoch_second` — S — verifikatsiyasiz
- V2C-09 — Low — judge xatolari noto'g'ri talqin qilinadi: CF 400 va AtCoder non-200 → "topilmadi", har qanday DB xatosi → "handle band" — `src/lib/judges/codeforces.ts:16-24`, `src/lib/judges/atcoder.ts:8-9,16-17`, `src/app/(app)/settings/actions.ts:110-120` — faqat 404 = topilmadi, faqat `23505` = band — S — verifikatsiyasiz
- V2C-10 — Low — xatodan keyin 60 s anti-spam o'chib qoladi; o'tkazib yuborilgan refresh muvaffaqiyatdek ko'rinadi — `src/lib/sync.ts:46,53,78-82`, `src/components/sync-status.tsx:25-29,60-66` — guard'ni retry'dan ajratish, "Hozirgina yangilangan" yozuvi — S — verifikatsiyasiz
- V2C-11 — Low — settings handle kartasi qayta boshlangandan keyin eski xatoni ko'rsatadi, muddati ko'rsatilmaydi — `src/app/(app)/settings/handle-card.tsx:28-29,63-69` — `key={pending.challenge}`, `expiresAt` — S — verifikatsiyasiz
- V2C-12 — Low — `saveSolves` har sync'da allaqachon ma'lum qatorlarni qayta yozadi — `src/lib/sync.ts:26-33` — `setWhere: excluded.solved_at < solved_at` — S — verifikatsiyasiz
- V3C-02 — Low — `moveProblem` dagi swap atomik bo'lmagan ikkita UPDATE'dan iborat — `src/app/(app)/topics/[slug]/actions.ts:120-141` — `db.batch`, `id` tiebreaker — S — verifikatsiyasiz
- V3C-05 [V2C-13] — Low — problem-info "topilmadi"ni noto'g'ri qaytaradi, qo'lda kiritish imkoni yo'q, AtCoder title'da HTML entity'lar qoladi — `src/lib/judges/problem-info.ts:10-19,45-46,53-57` — "topilmadi" va "mavjud emas"ni ajratish, entity'larni decode qilish — S — verifikatsiyasiz
- V3C-06 [V1C-12] — Low — yetim `topic_problems` jami sonlarga kiradi va ularni boshqarib bo'lmaydi — `src/lib/content.ts:40-52,60-63`, `src/lib/progress.ts:23-27` — course slug'lari bo'yicha filtrlash, admin'ga ko'rsatish — S — verifikatsiyasiz
- V3C-08 [V2C-14] — Low — CF kalitlari contest'ga bog'liq: Div.1/Div.2 egizak masalalari mos kelmaydi, ba'zi URL shakllari normallashmaydi — `src/lib/problems.ts:32-39,53-58` — mirror/gymProblem'ni qabul qilish, egizak alias'lar — S/M — verifikatsiyasiz
- H2-01 — Low — handle ulangandan keyingi birinchi sync ko'rinmaydi ("hozirgina", 0 ta yechilgan) — `src/app/(app)/settings/actions.ts:123-126`, `src/components/sync-status.tsx:26-29` — `lastSyncedAt: null` qo'yish yoki `sync_started_at` ni polling qilish — S — verifikatsiyasiz

### 4.3 DB va deploy
- H4-01 — Medium — sxema o'zgarishlari prod'ga faqat `drizzle-kit push` orqali tushadi: migratsiya tarixi yo'q, statement'lar ko'rsatilmaydi, tranzaksiya yo'q — `package.json:11`, `drizzle.config.ts:7-12`, `README.md:25,37-42` — `generate` + `migrate` (baseline), hozircha `strict/verbose`, push oldidan Neon branch — M — tasdiqlangan (VER-02)
- H4-03 — Medium — admin kontenti (masala ro'yxatlari, tarjimalar) faqat DB'da; eksport, backup va restore tartibi yo'q — `src/db/schema.ts:80-106`, `README.md:30-46` — Neon restore oynasi ≥7 kun, haftalik eksport, restore runbook — S — verifikatsiyasiz
- H9-04 — Medium — schema push va kod deploy qo'lda, aniq tartibsiz bajariladi; rollback rejasi yo'q — `package.json:11`, `README.md:42-48` — additive o'zgarish: avval push, keyin deploy; destructive: ikki reliz; push oldidan branch — S — verifikatsiyasiz
- H6-03 [H4-07] — Medium — ochiq `/` sahifasi DB ishlamasa 500 qaytaradi va har bir anonim so'rovda keshsiz DB so'rovi bajaradi — `src/app/page.tsx:22-27`, `src/lib/content.ts:60-63` — try/catch va tag'li `unstable_cache` — S — verifikatsiyasiz (H4-07 Low edi; orkestrator qaroriga ko'ra yuqorisi olindi)
- H4-04 — Low — matnli "enum"lar va format invariantlari faqat TS darajasida; DB'da CHECK yo'q (V4-01 bilan bog'liq) — `src/db/schema.ts:19,22,36,55,87,90,93,104` — drizzle `check()` — S — verifikatsiyasiz
- H4-05 — Low — web ilova schema-owner roli bilan ishlaydi — `src/db/index.ts:6-8`, `drizzle.config.ts:11` — faqat DML huquqli `app_rw` roli — S — verifikatsiyasiz
- H4-06 [H2-02] — Low — Neon HTTP'da timeout/retry yo'q; `syncUser` dagi bitta DB xatosi butun cron/`syncAll` ni to'xtatadi — `src/db/index.ts:8`, `src/lib/sync.ts:47-58,99-104` — per-user try/catch, retry, `fetchFunction` timeout — S — verifikatsiyasiz
- H2-03 — Low — har bir kontent deploy ochiq tab'lardagi formalarni buzadi (eski action ID) — `README.md:56`, `src/app/(app)/settings/handle-card.tsx:28-29,71` — Skew Protection, boundary'da reload — S — verifikatsiyasiz
- H9-06 — Low — `maxDuration = 300` va cron vaqti tekshirilmagan Vercel reja/sozlamalariga bog'liq — `src/app/api/cron/sync/route.ts:4`, `vercel.json:4` — Functions sozlamalarini tekshirish yoki 60 s — S — verifikatsiyasiz
- V4-13 — Low — `drizzle.config.ts` `DATABASE_URL!` ni tekshirmasdan ishlatadi — `drizzle.config.ts:4-5,11` — aniq xabar bilan throw — S — verifikatsiyasiz
- V4-12 — Low — `fra1` pin qilingan, ammo Neon regioni README'da yozilmagan (commit 11fd94b'ga ko'ra Frankfurt) — `vercel.json:3`, `.env.example:2` — regionni README'ga yozish — S — verifikatsiyasiz
- V4-09 — Low — `.gitignore` da dump, log, lokal tool sozlamalari va `audit/` uchun yozuvlar yo'q — `.gitignore:33-45` — `*.sql`, `*.dump`, `*.log`, `/backups/`, `/audit/` qo'shish — S — verifikatsiyasiz

### 4.4 Frontend va a11y
- V1C-01 [H8-01, V3C-03] — Medium — error boundary yo'q; action'lardagi DB xatolari Next'ning inglizcha fallback sahifasiga chiqadi, forma holati yo'qoladi — `src/app/` (faqat `not-found.tsx` bor), `src/app/login/actions.ts:18-23`, `src/app/(app)/admin/actions.ts:33-37,48-51,58,75`, `src/app/(app)/topics/[slug]/actions.ts:51-55` — `error.tsx`/`global-error.tsx`, action'larda try/catch `{error}` — S — tasdiqlangan (VER-01, VER-02; runtime dalil: `audit/logs/h8-home-375.png`)
- V4-01 — Medium — enum'dan tashqari `difficulty` qiymati uni ko'rsatadigan har bir sahifani yiqitadi — `src/components/ui.tsx:80-94` — `?? fallback`, DB CHECK (H4-04) — S — verifikatsiyasiz
- H8-02 — Medium — forma xatolari, sync holati va bir martalik parollar screen reader'ga e'lon qilinmaydi — `src/components/ui.tsx:44-52`, `src/components/sync-status.tsx:55-62`, `src/app/(app)/admin/create-student-form.tsx:36-43` — `role="alert"`/`role="status"` — S — verifikatsiyasiz
- H8-03 [V1C-11, V3C-04] — Medium — React 19 formani avtomatik reset qiladi: server xatosida kiritilgan qiymatlar va ko'rsatilgan credentials yo'qoladi — `src/app/(app)/settings/password-form.tsx:9-20`, `src/app/(app)/admin/create-student-form.tsx:8-19`, `src/app/(app)/topics/[slug]/admin-problems.tsx:105,146-159` — qiymatlarni state orqali qaytarib, `defaultValue` ga berish — S — verifikatsiyasiz (V1C-11 Low edi; H8-03 ning o'zi ham Low mos kelishi mumkinligini aytadi)
- H8-04 [V4-06] — Medium — `text-faint` va kod izohi rangi WCAG AA kontrast talabidan o'tmaydi (3.27–3.82:1) — `src/app/globals.css:12,230-233` — `#8a8a9c`, `#8b8ba5` — S — verifikatsiyasiz
- V3C-07 — Low — tarjima modalida Markdown chunk'ini lazy-load qilishdagi xato app darajasidagi error sahifasiga chiqadi — `src/components/translate-button.tsx:8,17-28,60-66` — `import().catch`, kichik boundary — S — verifikatsiyasiz
- V3C-09 — Low — nazariya sahifalari har so'rovda Markdown va KaTeX'ni qayta render qiladi (150–240 ms) — `src/app/(app)/topics/[slug]/page.tsx:88`, `src/components/markdown.tsx:13-16` — slug bo'yicha memo, `output:"html"` — M — verifikatsiyasiz
- V3C-10 — Low — kod nusxalash tugmasida xato ishlovi yo'q — `src/components/code-block.tsx:9-13` — try/catch va fallback — S — verifikatsiyasiz
- H8-05 [V4-08] — Low — heatmap va nav landmark'larida accessible nom yo'q, skip link yo'q — `src/components/activity-heatmap.tsx:6,22,35-46`, `src/components/header.tsx:13` — `aria-label`, `aria-current`, `role="img"` — S — verifikatsiyasiz
- V4-05 — Low — ProgressBar qiymati clamp qilinmagan, accessible nomi yo'q — `src/components/ui.tsx:54-64` — 0–100 oralig'iga clamp, `aria-label` — S — verifikatsiyasiz
- H8-06 — Low — 404 sahifasida `<h1>`, title va sayt chrome'i yo'q; /login'da "Kirish" ikki marta chiqadi — `src/app/not-found.tsx:5-12`, `src/app/login/page.tsx:15` — `<h1>` va metadata — S — verifikatsiyasiz
- H8-07 [V4-14] — Low — robots.txt, OpenGraph va `metadataBase` yo'q — `src/app/layout.tsx:10-13` — `robots.ts`, OG, `(app)` uchun noindex — S — verifikatsiyasiz
- H8-08 — Low — masala va admin jadvallari telefonda ham 5–7 ustun bilan chiqadi — `src/components/problem-table.tsx:20-65`, `src/app/(app)/admin/page.tsx:41-98` — `hidden sm:table-cell` — M — verifikatsiyasiz
- H8-09 [V4-14] — Low — KaTeX CSS har bir route'da yuklanadi — `src/app/layout.tsx:3` — CSS'ni `markdown.tsx` ga ko'chirish — S — verifikatsiyasiz
- V4-04 — Low — SubmitButton'ga berilgan props confirm va `type` ni jimgina bekor qiladi — `src/components/submit-button.tsx:13-20` — props'ni avval spread qilish, onClick'larni birlashtirish — S — verifikatsiyasiz
- V4-07 — Low — print stylesheet yo'q; uzun token'lar telefonda chegaradan chiqishi mumkin — `src/app/globals.css:23-35,56-60` — `@media print`, `overflow-wrap:anywhere` — S — verifikatsiyasiz

### 4.5 Dependencies va build
- H5-01 [H6-01] — Medium — next 16.4.2 e'lon qilingan 7 ta advisory oralig'ida (bu ilovada birortasiga ham erishib bo'lmaydi); 16.5.1 da tuzatilgan — `package.json:23,46` — 16.5.1 ga bump, lockfile, lint/build/smoke — S — tasdiqlangan, H→M (VER-01)
- H6-07 — Medium — sof logikada (problem key, cursor, UTC+5) birorta ham avtomatik test yo'q — `package.json:5-15`, `src/lib/problems.ts`, `src/lib/sync.ts` — Vitest, 10 ta test-case rejasi — M — verifikatsiyasiz
- H6-05 — Low — `npm run typecheck` toza checkout'da yiqiladi (5× TS2304) — `package.json:10` — `next typegen && tsc --noEmit` — S — verifikatsiyasiz
- H5-06 [H6-06, V4-11] — Low — Node versiyalari mos emas: engines 24.x, lokal 22, `@types/node` ^20 — `package.json:40,51-53` — `.nvmrc` = 24, `@types/node ^24` — S — verifikatsiyasiz
- H5-02 — Low — runtime Markdown yo'lidagi KaTeX 0.16.47 da advisory bor (GHSA-238p-pmpm-9mq7) — `package.json:22,28,31`, `src/components/markdown.tsx:3,16` — katex 0.19.1 ga o'tish rejasi; npm taklif qilgan downgrade'larni qo'llamaslik — M — verifikatsiyasiz
- H5-03 — Low — cross-spawn 7.0.6 dagi "critical" advisory faqat dev yo'lida (eslint) — package-lock `node_modules/cross-spawn` (← `package.json:45`) — ESLint yangilanishi bilan hal bo'ladi — S — verifikatsiyasiz
- H5-04 — Low — dev toolchain advisory'lari: drizzle-kit/esbuild, typescript-eslint/minimatch — `package.json:44,46` — drizzle-kit va eslint-config-next'ni yangilash — S — verifikatsiyasiz
- H5-05 — Low — ESLint 9 EOL; `@esbuild-kit` deprecated — `package.json:45` — ESLint 10 ga o'tish rejasi — M — verifikatsiyasiz
- H5-07 — Low — prod daraxtida LGPL-3.0 libvips binari bor (next → sharp) — package-lock `@img/sharp-libvips-linux-x64` (← `package.json:23` next), `audit/logs/licenses.txt` — bundle tarqatilsa notice qo'shish — S — verifikatsiyasiz
- H5-08 — Low — runtime dependency'lar orqada qolgan (jose, neon, react) — `package.json:17,21,24-25,33` — H5-01 bilan birga bump — S — verifikatsiyasiz
- V4-10 — Low — ESLint'da type-aware qoidalar yo'q (floating promise ushlanmaydi) — `eslint.config.mjs:5-16` — `projectService`, `no-floating-promises` — S — verifikatsiyasiz
- V4-03 — Low — check-content bir nechta xato turlarini ushlamaydi (render, siklik prereq, bo'sh body, kod blokidagi `#`) — `scripts/check-content.ts:14-48` — qo'shimcha tekshiruvlar — M — verifikatsiyasiz

### 4.6 Ishga tayyorlik/huquqiy
- H11-01 — Medium — privacy notice, foydalanish shartlari va ma'lumotlar bilan ishlash bayonoti yo'q — `src/app/page.tsx:67-69`, `src/app/login/page.tsx:21-23`, `src/db/schema.ts:17-20` — o'zbekcha `/privacy` sahifasi — S — tasdiqlangan, H→M (VER-01)
- H11-02 — Medium — shaxsiy ma'lumotlar Frankfurtda saqlanadi (commit 11fd94b), O'zbekistondagi lokalizatsiya talabi (ZRU-547 27-1) baholanmagan — `vercel.json:3`, `src/db/schema.ts:17-20` — yurist xulosasi, qarorni hujjatlash — M (migratsiya kerak bo'lsa L) — tasdiqlangan, H→M (VER-01)
- H11-10 — Medium — operatsion runbook yo'q — `docs/` (faqat CONTENT_GUIDE.md), `README.md:20-57`, `src/lib/session.ts:31-39` — `docs/OPERATIONS.md` — M — tasdiqlangan, H→M (VER-01)
- H11-03 — Medium — voyaga yetmaganlar uchun rozilik/vasiy jarayoni va yosh bayonoti yo'q — `src/app/(app)/admin/actions.ts:21` — tizimdan tashqari rozilik qadami, ixtiyoriy `consented_at` — S — verifikatsiyasiz
- H11-04 — Medium — ma'lumotlarga kirish, tuzatish va o'chirish so'rovlari uchun tartib yo'q — `src/app/(app)/admin/actions.ts:55-61`, `src/app/(app)/settings/page.tsx` — tartibni hujjatlash, ismni tahrirlash, eksport — M — verifikatsiyasiz
- H11-08 — Medium — kontakt kanali va parolni tiklash bo'yicha yo'riqnoma yo'q — `src/config.ts:5`, `src/app/login/page.tsx:21-23` — `site.telegram` ni login sahifasi va footer'da ko'rsatish — S — verifikatsiyasiz
- H11-09 [V4-02] — Medium — 51 ta mavzudan 39 tasi "Tez orada" holatida, landing esa 51 ta mavzuni reklama qiladi — `content/course.yaml`, `src/app/page.tsx:25-26,50-54`, `src/app/(app)/topics/page.tsx:135` — launch scope bo'yicha qaror, faqat mavjud mavzularni sanash — S — verifikatsiyasiz
- H11-06 [H11-07] — Medium — judge'larga avtomatik murojaat qilish uchun ToS/ruxsat tekshirilmagan (pacing qismi V2S-03 da) — `src/lib/judges/atcoder.ts:8,16`, `src/lib/judges/types.ts:6-27`, `src/lib/judges/kep.ts` — ToS/robots'ni o'qib, xulosani qayd etish; UA'ga email qo'shish — M — verifikatsiyasiz
- H11-05 — Low — sync talabaning faqat kurs masalalarini emas, butun solve tarixini saqlaydi (data minimisation) — `src/lib/sync.ts:25-33` — kurs kalitlari bo'yicha filtrlash yoki privacy sahifasida oshkor qilish — M — verifikatsiyasiz
- H11-11 — Low — README kodga mos emas (bitta admin, Node, check-content, tarjimalar, CRON) — `README.md:9,35-45,58-60` — README'ni yangilash — S — verifikatsiyasiz
- H11-13 — Low — footer'da "©" bilan shaxs ko'rsatilgan, lekin nazoratchi kontakti va kontent litsenziyasi yo'q — `src/app/page.tsx:67-69`, `src/config.ts:4` — privacy sahifasida controller va litsenziyani ko'rsatish — S — verifikatsiyasiz

### 4.7 Observability
- H9-02 — Medium — tungi cron natijasi log qilinmaydi va har doim 200 qaytaradi; bitta istisno butun run'ni to'xtatadi — `src/app/api/cron/sync/route.ts:8-13`, `src/lib/sync.ts:90-107` — strukturali log, non-2xx javob, per-user try/catch — M — tasdiqlangan, H→M (VER-01)
- H9-03 — Medium — error tracking, `instrumentation.ts`/`onRequestError`, health endpoint va alerting yo'q — `package.json:16-36` (`src/instrumentation.ts` mavjud emas) — `onRequestError` JSON log yoki Sentry, `/api/health`, Vercel bildirishnomalari — M — tasdiqlangan, H→M (VER-01)
- H9-07 — Low — log'lar kontekstsiz, ba'zi catch'lar xatoni jimgina yutadi — `src/lib/sync.ts:72`, `src/app/(app)/settings/actions.ts:118`, `src/lib/session.ts:37` — `log(evt, fields)` helper — S — verifikatsiyasiz
- H3-05 — Low — `CRON_SECRET` startup'da tekshirilmaydi va uzunligiga talab yo'q; o'rnatilmagan bo'lsa cron jimgina 401 qaytaradi — `src/app/api/cron/sync/route.ts:8-11`, `.env.example:8-9` — `instrumentation.ts` da tekshirish, 401 dan oldin log — S — verifikatsiyasiz

## 5. NEEDS-RUNTIME

### 5.1 Formal verdikt
**V2S-02** (VER-02: NEEDS-RUNTIME; vaqtincha Medium) — `src/lib/judges/kep.ts:6,44-51,62-79`. Brauzerda egasi tekshiradi (audit agenti emas):
(1) `kep.uz/api/attempts/?username=<mavjud foydalanuvchi nomining 2–3 harfi>&pageSize=5` ni oching: boshqa foydalanuvchilarning attempt'lari qaytadimi?
(2) Mavjud bo'lmagan nom bilan ham oching: `data` bo'sh bo'lmasa, parametr e'tiborsiz qoldirilmoqda.
(3) Attempt muallifi qaysi JSON maydonda kelishini yozib oling.
Natija: filtr aniq moslik bo'lsa → Low. Qisman moslik yoki e'tiborsiz qoldirilsa → **High (bloklovchi)**. S1 tuzatishi har ikki holatni ham yopadi.

### 5.2 Egasi bajaradigan tekshiruvlar (formal verdikt emas; dedup qilingan)
| # | Nima tekshiriladi | Qayerda / kim | Severity'ga ta'siri |
|---|---|---|---|
| 1 | POST `/login` uchun rate-limit qoidasi bormi (V1S-01) | Vercel → Firewall → Custom rules; egasi | Bo'lsa V1S-01 → Low |
| 2 | `.env.local` dagi `DATABASE_URL` host'i (faqat `new URL(...).host` chop etilsin) prod branch host'iga tengmi (H4-02) | Egasining kompyuteri, Neon console | Teng bo'lsa S2 shoshilinch |
| 3 | `DATABASE_URL`/`SESSION_SECRET`/`CRON_SECRET` faqat Production'gami; Neon preview branching; Preview'da Deployment Protection (H3-07, H4-02, V1C-10) | Vercel → Settings → Environment Variables / Integrations | Secret'lar umumiy va himoya o'chiq bo'lsa H3-07 → Medium |
| 4 | `CRON_SECRET` Production'da o'rnatilganmi, Cron log'larida 200 bormi (H3-05, H9-02) | Vercel → Cron Jobs / Logs | Yo'q bo'lsa tungi sync to'xtagan |
| 5 | Reja (README: Hobby), Fluid compute, `maxDuration = 300` ruxsati, action'larning default davomiyligi, Skew Protection (H9-06, V2C-03, H2-01, H2-03, V3C-07) | Vercel → Settings → Functions / General | Fluid o'chiq (10 s) bo'lsa H2-01/V2C-03 og'irlashadi; Skew Protection H2-03 ni yopadi |
| 6 | Vercel'dagi Node.js versiyasi (H5-06) | Vercel → Settings → General | engines/`@types/node`/`.nvmrc` ni moslashtirish |
| 7 | Log retention, failed deploy va xato bildirishnomalari, IP/UA saqlanishi (H9-03, H11-04, H11-01) | Vercel → Logs / Notifications | Privacy matni va xatoni aniqlash tezligi |
| 8 | Neon regioni (kutilgan: aws-eu-central-1), reja, PITR/history oynasi (≥7 kun?), protected branch'lar, autosuspend, compute limiti (H4-03, H9-04, H6-03, V4-12, H11-02) | Neon console → Project settings | PITR qisqa yoki yo'q bo'lsa H4-01/H4-03 xavfi ortadi |
| 9 | Live sxema drift'i, eski enum qatorlari (`handles`/`verifications` da `leetcode`), app rolining egaligi (`\du`), ixtiyoriy EXPLAIN (H4-04, H4-05) | Neon SQL console | Eski qatorlar bo'lsa H4-04 amaliy xatoga aylanadi |
| 10 | Production javob header'lari, jumladan HSTS (H3-02) | Brauzer devtools, egasi | Vercel edge nima qo'shishini aniqlaydi |
| 11 | `problem_translations.body` qanday yaratiladi va jadvalga kim yoza oladi (V3S-01) | Egasi | Avtomatik/ko'rib chiqilmagan uchinchi tomon HTML'i yoki admin bo'lmagan yozuvchi bo'lsa → Medium |
| 12 | Judge API faktlari: CF call limit (~1/2 s); nomi o'zgargan handle uchun CF 400 qaytaradimi (V2C-05(3)); kenkoooo `from_second` inclusive'mi (V2C-08); Kep newest-first'mi (V2C-07), `created` timezone (V2S-01), `problemId` = URL id (V3C); AtCoder profili `?lang=en` siz yapon tilida qaytsa `Affiliation` regex ishlamaydi (`src/lib/judges/atcoder.ts:16`; V2S→V2C handoff, finding ochilmagan) | Egasi brauzerda yoki rasmiy hujjatlardan | Tegishli Low'larni tasdiqlaydi yoki bekor qiladi |
| 13 | AtCoder, kep.uz, kenkoooo va Codeforces ToS/robots (H11-06) | Egasi | Taqiqlangan bo'lsa ruxsat so'rash kerak |
| 14 | ZRU-547 27-1 qo'llanadimi, ro'yxatdan o'tish, vasiy roziligi, privacy matni, nazoratchi (H11-02, H11-03, H11-01, H11-13) | O'zbek yuristi | Qo'llansa H11-02 migratsiyani talab qiladi (L) |
| 15 | Talabalarning yoshi (H11-03, H11-05) | Egasi yoki o'qituvchi | Voyaga yetmagan bo'lsa H11-03 dolzarb |
| 16 | CI paydo bo'lgach branch protection (V3C-01 ning CI qismi) | GitHub → Settings → Branches | — |
| 17 | Autentifikatsiyali UI'ni DB'li preview'da (alohida Neon branch) tekshirish: 375 px jadvallar, form reset, error/loading, screen reader, tarjima dialogi fokusi (H8-08, H8-03, V1C-01, H8-02) | Egasi/QA | Runtime'da tasdiqlanmagan Medium'lar |
| 18 | Deploy skew: ikki marta deploy qilib, eski tab'dan forma yuborish (H2-03) | Preview, QA | — |
| 19 | Nusxalash tugmasini Telegram in-app brauzerida sinash (V3C-10) | QA, telefonda | — |
| 20 | (Ixtiyoriy) Nazariya sahifalari TTFB'si, admin student sahifasi latency'si (V3C-09, V1C-04) | Vercel preview | — |
| 21 | Faqat GitHub'da bor ref'lar (boshqa branch, PR, fork) va GitHub secret-scanning alert'lari (H3 cheklovi) | GitHub → Security | Secret topilsa — darhol rotatsiya |

## 6. Qamrov va cheklovlar

### 6.1 Unitlar (asl topilmalar C/H/M/L)
| ID | Soha | Model | Holat |
|---|---|---|---|
| V1S / V1C | auth-admin: xavfsizlik / to'g'rilik | opus | done — 0/0/1/6 · 0/0/4/10 |
| V2S / V2C | handles-sync: xavfsizlik / to'g'rilik | opus | done — 0/0/3/4 · 0/0/5/9 |
| V3S / V3C | topics-content: xavfsizlik / to'g'rilik | opus | done — 0/0/1/3 · 0/0/1/9 |
| V4 | ui-config (ikkala linza) | sonnet | done — 0/0/1/13 |
| H1 / H2 | auth modeli end-to-end / muhim oqimlar | opus | done — 0/0/0/2 · 0/0/0/4 |
| H3 / H4 | secrets va config / ma'lumotlar bazasi | opus | done — 0/0/2/5 · 0/0/3/4 |
| H5 | dependencies | haiku | done — 0/1/0/7 |
| H6 | build va sifat (+testlar, H7) | sonnet | done — 0/1/4/2 |
| H8 | frontend, a11y | sonnet | done — 0/1/3/5 |
| H9 | infra + observability (H10) | sonnet | done — 0/3/1/3 |
| H11 | ishga tayyorlik | sonnet | done — 0/3/5/5 |
| VER-01 / VER-02 | 9 ta High / 12 ta Medium | opus | done — 8 tasi pasaytirildi, 1 tasi rad etildi / 9 tasdiqlandi, 2 tasi pasaytirildi, 1 NEEDS-RUNTIME |
| SUM-A/B/C, FINAL | domen sintezi / yakuniy hisobot | opus | 27→25, 49→42, 58→49; 116→102 |

Kod qamrovi: **65/65 kod fayli (100%)**, farq yo'q (STATE 4-bosqich; "kod fayli" ta'rifi T2 da).

### 6.2 Dinamik tekshiruvlar (Node v22.23.5, npm 10.9.9 — `audit/logs/versions.log`)
| Tekshiruv | Natija | Log |
|---|---|---|
| `npm ci` | exit 0; EBADENGINE, deprecated paketlar | `audit/logs/npm-ci.log` |
| `npm run lint` | exit 0; 0 xato, 0 ogohlantirish | `audit/logs/lint.log` |
| `npm run typecheck` | toza checkout'da exit 2 (5× TS2304 `PageProps`/`LayoutProps`), build'dan keyin exit 0 | `typecheck.log`, `typecheck-clean-checkout.log`, `typecheck-after-build.log` |
| `npm run check-content` | exit 0: 51 ta mavzu, 12 tasi yozilgan, 0 xato | `check-content.log`, `V4-check-content.log` |
| `npm run build` | 1-urinish exit 1 (`SecurityFatalError`, sabab: agent env); retry exit 0, 6 s; VER-01 agent'siz build exit 0, 9 s | `build-attempt1.log`, `build.log`, `ver01-build.log` |
| Smoke (`next start`, env'siz) | `/` 500 (DB env yo'q), `/login` 200, `/topics` 307, 404 + noindex, `/api/cron/sync` 401; header'lar: faqat `X-Powered-By`, `Cache-Control`, `Vary` | `smoke.log`, `server.log` |
| Playwright (H8) | `/login`, `/`, 404 — 375 va 1280 px | `h8-*.png` (6 ta) |
| `npm audit` | 17 ta: 1 critical (cross-spawn, faqat dev), 0 high, 12 moderate, 4 low; prod'da 5 ta | `npm-audit.json`, `npm-audit.txt` |
| outdated / ls / litsenziyalar | next 16.5.1 va katex 0.19.1 (major) chiqqan; lockfile sinxron; GPL/AGPL/SSPL yo'q | `npm-outdated.txt`, `npm-ls-*.txt`, `licenses.txt` |
| Testlar | yo'q (runner ham, fayl ham yo'q) | — |

Kuzatuv: birinchi `next build` chiqishida AI agentlarga qaratilgan, `next upgrade --agent=security` ni ishga tushirishni so'ragan ko'rsatma bor edi. U **bajarilmadi**: bu foydalanuvchining emas, tool chiqishining ko'rsatmasi edi. H6-01 rad etildi, chunki bu abort faqat `AI_AGENT`/`CLAUDECODE` kabi AI-agent env o'zgaruvchilari bo'lganda chiqadi (C3, C9).

### 6.3 Nima tekshirilmadi va nima uchun
- C1: build va test natijalari engines 24.x o'rniga Node 22 da olingan.
- C2, C8: DB env bo'lmagani uchun DB'ga bog'liq yo'llar va autentifikatsiyali sahifalar faqat kod orqali tekshirildi. Tarjima dialogi fokusi va screen reader xatti-harakati runtime'da sinalmadi.
- C4, C5, C6: Vercel/Neon dashboard'lari ko'rilmadi: env scoping, Deployment Protection, Firewall, Fluid, Skew, plan, log retention, Neon region/PITR, rollar, live sxema/drift, EXPLAIN. Production header'lari va branch protection ham tekshirilmadi.
- C7: ZRU-547 matni va judge ToS/robots tekshirilmadi (web taqiqlangan). H11-02 dagi huquqiy da'volar VER-01 xotirasidan olingan va hozirgi matn bilan solishtirilmagan.
- Judge API xatti-harakati (CF limiti, Kep filtri va timezone'i, kenkoooo semantikasi) sinalmadi. `problem_translations` ga yozuvchi repo'dan tashqarida va noma'lum. `.env.local` checkout'da yo'q, shuning uchun egasining real DB target'i ko'rilmadi.
- Secret skanerlash faqat lokal ref'larda o'tkazildi. Faqat GitHub'dagi ref'lar va secret-scanning alert'lari ko'rilmadi.
- Auditdan tashqarida qoldi: `package-lock.json` (faqat H5 da ko'rildi), `favicon.ico`, `node_modules`, `.next`. Kontent (`content/**/*.md`, `docs/`) faqat render/XSS va `check-content` nuqtai nazaridan tekshirildi (T1).
- **Eslatma:** `audit/` git'da kuzatilmaydi, lekin ignore ham qilinmagan. Repo public, shuning uchun `git add -A` va push bu hisobotni hamma uchun ochiq qiladi (V4-09; `.git/info/exclude` ni tavsiya qilamiz).

### 6.4 Taxminlar (T1–T7, qisqa)
- T1: kontent markdown kod emas, u kod qamroviga kirmaydi. `content/course.yaml` esa konfiguratsiya sifatida kiradi.
- T2: "kod fayli" = git'dagi `*.ts/tsx/mjs/css/json` (lock'dan tashqari), `*.yaml`, `vercel.json`, `.env.example`, `.gitignore`.
- T3: maqsad, rollar va oqimlar MAP.md dan aniqlandi.
- T4: kichik loyiha bo'lgani uchun H7 H6 ga, H10 H9 ga qo'shildi. RLS ishlatilmaydi, shuning uchun H4 DB huquqlari va migratsiyani tekshirdi.
- T5: barcha 3 ta modul (auth-admin, handles-sync, topics-content) xavfli zona deb olindi.
- T6: `npm ci`, `npm audit` va build vaqtida shrift yuklab olish ruxsat etilgan dinamik tekshiruv hisoblandi.
- T7: Critical yo'q, Highlar asosan jarayon sohasida bo'lgani uchun xavfsizlik/ma'lumot Medium'lari VER-02 da qo'shimcha sinovdan o'tkazildi.
- Tahdid modeli: internet hujumchisi va semi-trusted talaba; admin va CLI operatori ishonchli. Masshtab: 1 admin, o'nlab–yuzlab talaba.

## 7. Ilova

### 7.1 Rad etilgan topilmalar
- **H6-01** (asl High) — REFUTED (VER-01). `SecurityFatalError` faqat AI coding agent env o'zgaruvchilari aniqlanganda chiqadi. Fail-then-pass naqshi deterministik: retry receipt 5 daqiqa davomida amal qiladi. Agent'siz build birinchi urinishdayoq o'tdi (`ver01-build.log`). Iqtibos ham noto'g'ri (`package.json:27`, to'g'risi :23), fix ham asossiz ("patched 16.4.x"; aslida 16.5.1). Zaif versiya qismi H5-01 ga qo'shildi.
- Qisman rad etilgan da'volar (topilmaning o'zi qoladi):
  - H9-01: "type error ship bo'ladi" — noto'g'ri, chunki `next build` type-check qiladi. Taklif qilingan `prebuild: typecheck` fix'i esa har bir deploy'ni bloklaydi.
  - H5-01: "release pipeline xavf ostida" — noto'g'ri.
  - H9-02: "ko'rinmas" va "davom ettirib bo'lmaydi" da'volari bo'rttirilgan.
  - V1C-01: "fallback stilsiz va retry'siz" — noto'g'ri, fallback'da Reload tugmasi bor.
  - H4: "TRUNCATE V1C-03 ni keltirib chiqaradi" — noto'g'ri, chunki TRUNCATE identity'ni restart qilmaydi.
  - H11-02: "Neon regioni noma'lum" — commit 11fd94b bunga zid (region Frankfurt).
  - Iqtiboslar tuzatildi: H9-01 dagi README:62 aslida :56; H11 dagi `schema.ts:121` aslida :17-20.

### 7.2 ID birlashtirish xaritasi (canonical ← birlashtirilgan)
| Canonical | Birlashtirilgan | Bosqich | Asos |
|---|---|---|---|
| V1C-01 | H8-01, V3C-03 | domenlararo / SUM-B | Orkestrator qarori (VER-01 va VER-02 kelishmagan edi); H8-01 runtime dalili qo'shildi |
| V3C-01 | H9-01, H6-04 | domenlararo / SUM-C | VER-01, VER-02 shu ID'ni canonical deb tanlagan |
| H4-02 | H3-01 | domenlararo | VER-02 canonical; push semantikasi qismi H4-01 ga tegishli |
| V2S-03 | V2C-02 | domenlararo | VER-02 canonical; batch pacing dalili qo'shildi |
| V1S-04 | V1C-03 | domenlararo | VER-02 canonical, ikkalasi Low |
| V2C-04 | V2S-04 | domenlararo | VER-02 ikkalasini bitta element deb ko'rgan; ikkalasi verifikatsiyasiz, yuqorisi (M) olindi |
| V1C-09 | V1S-07 | domenlararo | Bir xil ildiz (create-admin upsert); VER-01 V1C-09 ga murojaat qiladi |
| H3-02 | H6-02, H3-03 | domenlararo | Bitta ildiz: `headers()`/CSP sozlanmagan; verifikatsiyasiz, yuqorisi M |
| H6-03 | H4-07 | domenlararo | Orkestrator qarori: ikkalasi verifikatsiyasiz, yuqorisi (M) olindi, izoh bilan |
| V2C-01 | V1C-02, V2S-05, H9-05 | SUM-B / domenlararo | `force` claim'ni chetlab o'tadi, run'lar ustma-ust tushadi; kill switch fix'ga qo'shildi; yuqorisi (M) |
| H3-07 | H11-12 | domenlararo | Env scoping, ildizi bir xil |
| H8-03 | V1C-11, V3C-04 | domenlararo / SUM-B | React 19 form reset; yuqorisi (M), izoh bilan |
| H5-01 | H6-01 | SUM-C | VER-01: zaif versiya qismi (build-abort qismi rad etilgan) |
| V3S-03 / V1S-02 | V2S-07 / H1-01 | SUM-A | Domen ichida |
| H4-06 / V3C-06 / V3C-05 / V3C-08 | H2-02 / V1C-12 / V2C-13 / V2C-14 | SUM-B | Domen ichida |
| H8-04 / H5-06 / H11-09 / H11-06 / H8-05 | V4-06 / H6-06, V4-11 / V4-02 / H11-07 / V4-08 | SUM-C | Domen ichida |
| H8-07 + H8-09 | V4-14 (meta qismi / CSS qismi) | SUM-C | Domen ichida bo'lingan |
Jami: 32 ta birlashtirilgan ID (domen ichida 18 ta, domenlararo 14 ta). 134 − 32 = 102.

Bog'liq, lekin birlashtirilmagan (ildizi yoki fix'i boshqa):
- V4-01 ↔ H4-04: UI'dagi fallback va DB constraint ikki xil fix.
- V2C-05 ↔ V2S-03: VER-02 holat modeli va trafik uchun ikkita canonical qoldirgan.
- V2C-10 ↔ V2S-03: UI'da skip'ni muvaffaqiyat deb ko'rsatish alohida masala.
- H11-06 ↔ V2S-03: ToS qismi alohida.
- H9-04 ↔ H4-01: deploy/push tartibi alohida.
- H11-10, H11-04 ↔ H4-03: runbook kengroq.
- H4-06 ↔ H9-02: VER-01 ularni ajratgan.
- H3-05 ↔ V1C-10: env o'zgaruvchilari boshqa, fix bitta.
- V1S-05 ↔ V1C-13: V1C-13 da asosiy masala aggregatsiya.
- Boshqa juftlar: H1-02 ↔ H9-03; H9-07 ↔ V2C-09; V4-05 ↔ V3C-06; H8-09 ↔ V3C-09; V4-10 ↔ V1C-05; H2-03/V3C-07 ↔ V1C-01.

### 7.3 `audit/` fayllari
- `STATE.md` — reja, unitlar jadvali, taxminlar T1–T7, cheklovlar C1–C9, orkestrator qarorlari. `MAP.md` — tizim xaritasi (stack, entry point'lar, auth, DB, integratsiyalar). `REPORT.md` — ushbu yakuniy hisobot.
- `findings/V1S-auth-admin-security.md`, `findings/V1C-auth-admin-correctness.md` — auth-admin moduli, xavfsizlik va to'g'rilik.
- `findings/V2S-handles-sync-security.md`, `findings/V2C-handles-sync-correctness.md` — handle verifikatsiyasi va sync moduli.
- `findings/V3S-topics-content-security.md`, `findings/V3C-topics-content-correctness.md` — topics/kontent/markdown moduli.
- `findings/V4-ui-config.md` — UI komponentlari, root configlar, `course.yaml`, check-content.
- `findings/H1-auth-model.md` — auth modeli end-to-end va entry-point inventari.
- `findings/H2-critical-flows.md` — muhim foydalanuvchi oqimlari end-to-end.
- `findings/H3-secrets-config.md` — secrets, konfiguratsiya, git tarixi, header'lar, source map.
- `findings/H4-database.md` — Neon/Drizzle, migratsiya, indeks, constraint, rollar.
- `findings/H5-dependencies.md` — npm audit, outdated, litsenziyalar.
- `findings/H6-build-quality.md` — lint/typecheck/build/smoke va testlar.
- `findings/H8-frontend.md` — UI holatlari, a11y, responsive, SEO, 404/500.
- `findings/H9-infra-observability.md` — deploy, cron, Vercel, observability.
- `findings/H11-readiness.md` — PII, privacy, README, `.env.example`, huquqiy tayyorgarlik.
- `verification/01.md` — VER-01: barcha 9 ta High'ning mustaqil verifikatsiyasi. `verification/02.md` — VER-02: 12 ta asosiy Medium sinovi.
- `summary/security-auth.md` (SUM-A), `summary/correctness-data.md` (SUM-B), `summary/ops-quality.md` (SUM-C) — 1-bosqich domen sintezlari.
- `coverage/V1S.txt`, `V1C.txt`, `V2S.txt`, `V2C.txt`, `V3S.txt`, `V3C.txt`, `V4.txt` — vertikal unitlar to'liq o'qigan fayllar ro'yxati.
- `logs/versions.log` — Node/npm versiyalari. `logs/npm-ci.log` — `npm ci` chiqishi.
- `logs/lint.log` — ESLint natijasi. `logs/typecheck.log`, `typecheck-clean-checkout.log`, `typecheck-after-build.log` — `tsc` natijalari.
- `logs/check-content.log`, `logs/V4-check-content.log` — kontent validatsiyasi (2 marta).
- `logs/build-attempt1.log` — agent env'dagi abort bo'lgan build. `logs/build.log` — muvaffaqiyatli retry. `logs/ver01-build.log` — VER-01 ning agent'siz build'i.
- `logs/smoke.log`, `logs/server.log` — `next start` smoke testi va server chiqishi.
- `logs/h8-{login,404,home}-{375,1280}.png` — H8 Playwright skrinshotlari (6 ta).
- `logs/npm-audit.json`, `npm-audit.txt`, `npm-audit.stderr.txt` (bo'sh) — npm audit natijasi.
- `logs/npm-outdated.txt`, `npm-ls-prod.txt`, `npm-ls-all.txt`, `licenses.txt` — eskirgan paketlar, dependency daraxti, litsenziyalar.
