# CP Kurs

Competitive programming kursi uchun sayt: mavzular, saralangan masalalar va Codeforces, AtCoder, Kep.uz bilan avtomatik sinxronizatsiya.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Drizzle ORM · Neon Postgres · Vercel

## Imkoniyatlar

- **Bosh sahifa** — kurs haqida qisqacha, kurs dasturi, "Kirish" tugmasi.
- **Rollar:** adminlar (bir nechta bo'lishi mumkin, `npm run admin` bilan qo'shiladi) va o'quvchilar. O'quvchini faqat admin qo'shadi (login + parol).
- **Mavzular** — bo'limlarga ajratilgan ro'yxat, har birida progress. Mavzu sahifasida matn (Markdown + formulalar + C++ kod) va pastida masalalar jadvali.
- **Masalalar** saytda yechilmaydi — tashqi havola. O'quvchi yechgan masala kursda avtomatik belgilanadi. AtCoder masalasini o'quvchi o'zi ham "yechildi" deb belgilay oladi (kenkoooo ishlamay qolganda).
- **Tarjimalar:** masala shartining o'zbekcha tarjimasi bazada (`problem_translations`) saqlanadi va jadvaldagi tugma bilan ochiladi.
- **Handle ulash (egalik tasdiqlanadi):**
  - Codeforces — ko'rsatilgan masalaga 15 daqiqa ichida *Compilation Error* yuborish;
  - AtCoder — profildagi *Affiliation* maydoniga kod yozish;
  - Kep.uz — ko'rsatilgan masalaga 15 daqiqa ichida *Compilation error* / *Sintaktik xatolik* beradigan kod yuborish.
- **Sinxronizatsiya:** sahifa ochilganda (ma'lumot 10 daqiqadan eski bo'lsa), "Yangilash" tugmasi orqali (daqiqada ko'pi bilan bir marta) va har kuni Vercel Cron bilan. Handle uzilsa, o'sha platformadan yuklangan yechimlar ham o'chadi.
- **Admin panel** — o'quvchilar ro'yxati va progressi, har bir o'quvchining mavzular bo'yicha yechgan masalalari, AtCoder masalasini qo'lda "yechildi" deb belgilash, parolni tiklash, ismni o'zgartirish, ma'lumotlarini yuklab olish, handle uzish, o'chirish.

## Mahalliy ishga tushirish

Node.js 24 va alohida dev baza kerak: Neon'da **dev** branch oching, production satrini `.env.local` ga qo'ymang.

```bash
npm install
cp .env.example .env.local      # DATABASE_URL (dev branch), SESSION_SECRET, CRON_SECRET ni to'ldiring
npm run db:migrate              # jadvallarni yaratadi yoki yangilaydi
npm run admin -- <login> "Ism Familiya"   # parol yaratilib, bir marta ko'rsatiladi
npm run dev
```

Tekshirish (CI ham shularni bajaradi):

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Testlar bazani xotirada ko'taradi (PGlite), internet va Neon kerak emas.

## Deploy (Vercel + Neon)

1. [vercel.com/new](https://vercel.com/new) → GitHub'dagi `cp-course` repo'sini import qiling → **Deploy**.
2. Loyihada **Storage → Create Database → Neon** → region **Frankfurt (aws-eu-central-1)**: sayt funksiyalari ham shu yerda (`vercel.json`). `DATABASE_URL` avtomatik qo'shiladi.
3. **Settings → Environment Variables** ga qo'shing (faqat Production):
   - `SESSION_SECRET` — `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`
   - `CRON_SECRET` — xuddi shu buyruq bilan yana bitta
4. Production `DATABASE_URL` ni kompyuteringizdagi `.env.prod` ga yozing va:

   ```bash
   npm run db:migrate:prod
   npm run admin:prod -- <login> "Ism Familiya"
   ```

5. Vercel'da **Redeploy** qiling.

Keyingi relizlarda baza o'zgargan bo'lsa, **avval** `npm run db:migrate:prod`, **keyin** `git push`. Zaxira, orqaga qaytarish, nosozliklar va tekshiruv ro'yxati: **[docs/OPERATIONS.md](docs/OPERATIONS.md)**.

Cron (`vercel.json`) har kuni 01:00 UTC da barcha o'quvchilarni sinxronlaydi (Hobby tarifida kuniga 1 marta ruxsat etiladi). Hammasi muvaffaqiyatsiz bo'lsa yoki vaqt yetmasa, 500 qaytaradi va Vercel'da xato bo'lib ko'rinadi.

## Mavzu qo'shish

Kurs tuzilmasi (qism → bo'lim → mavzu, nomlar va tartib) — [content/course.yaml](content/course.yaml). Har bir mavzu matni — `content/topics/<slug>.md`; matni ham, masalasi ham yo'q mavzular saytda "Tez orada" deb turadi.

**Masalalar** admin paneldan qo'shiladi: admin sifatida mavzu sahifasini oching va pastdagi formaga Codeforces/AtCoder/Kep.uz havolasini qo'ying — nomi, reytingi va qiyinligi avtomatik olinadi. Masalani tahrirlash, o'chirish va tartibini o'zgartirish ham shu yerda. Yozish qoidalari va AI uchun tayyor prompt: **[docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md)**. Shablon: [content/topics/_template.md](content/topics/_template.md).

```bash
npm run check-content     # course.yaml va mavzu fayllari formatini tekshiradi
git add content && git commit -m "Yangi mavzu" && git push   # Vercel o'zi yangilaydi
```

## Cheklovlar

- **AtCoder** ma'lumotlari [AtCoder Problems](https://kenkoooo.com/atcoder/) orqali olinadi — yangi yechim bir necha daqiqa kechikib ko'rinishi mumkin.

## Tuzilma

```text
content/topics/      Mavzular (Markdown)
docs/                Kontent qo'llanmasi, operatsion qo'llanma
drizzle/             Baza migratsiyalari (SQL)
scripts/             migrate, create-admin, content-backup, check-content
test/                Testlar (node:test + PGlite)
src/app/             Sahifalar: /, /login, /privacy, /topics, /topics/[slug], /settings, /admin
src/app/api/         /api/sync (o'quvchi), /api/cron/sync (Vercel Cron), /api/health (monitoring)
src/proxy.ts         CSP va login'dan keyin qaytish manzili
src/instrumentation.ts  Ishga tushganda sozlamalarni tekshirish, xatolar logi
src/db/              Drizzle sxemasi
src/lib/judges/      Codeforces, AtCoder, Kep.uz integratsiyalari
src/lib/sync.ts      Sinxronizatsiya mantig'i
```
