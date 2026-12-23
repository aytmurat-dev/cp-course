# Operatsion qo'llanma

Sayt egasi uchun: deploy, zaxira, nosozliklar va ma'lumotlar bo'yicha so'rovlar. Buyruqlar loyiha papkasida ishga tushiriladi.

## Muhitlar

| Fayl / joy | Nima uchun | `DATABASE_URL` |
|---|---|---|
| `.env.local` | kundalik ish: `npm run dev`, `db:migrate`, `admin` | Neon'dagi **dev** branch |
| `.env.prod` | faqat `:prod` bilan tugaydigan buyruqlar | **production** branch |
| Vercel → Environment Variables | jonli sayt | production (faqat *Production* belgilangan) |

- Ikkala fayl ham git'ga kirmaydi. Har bir buyruq qaysi bazaga ulanganini birinchi qatorda chiqaradi (`Baza: ep-…`): davom etishdan oldin shunga qarang.
- Dev branch: Neon → **Branches → Create branch** → ulanish satrini `.env.local` ga qo'ying.
- `.env.prod` ichida bitta qator yetadi: `DATABASE_URL="…"`.
- `SESSION_SECRET` va `CRON_SECRET` har bir muhitda boshqa bo'lsin. Vercel'ning *Preview* muhitiga production qiymatlarini bermang.

## Baza o'zgargan versiyani chiqarish

Yangi kod yangi ustunlarni kutadi, shuning uchun **avval migratsiya, keyin push**:

1. Neon → Branches → production'dan zaxira branch oching (masalan `backup-2026-12-14`).
2. `npm run db:migrate:prod` → `✓ Baza yangilangan` chiqishi kerak. Migratsiya bitta tranzaksiyada bajariladi: xato bo'lsa, hech narsa o'zgarmaydi. Takror ishga tushirish xavfsiz.
3. `git push` → Vercel deploy qiladi.
4. `https://<sayt>/api/health` → `{"ok":true}`. Saytga kirib, bitta mavzuni oching.

Yangi migratsiya yaratish: `src/db/schema.ts` ni o'zgartiring → `npm run db:generate` → `drizzle/` dagi SQL'ni o'qib chiqing → `npm run db:migrate` (dev). Ustun yoki jadval o'chiriladigan bo'lsa, ikki relizga bo'ling: avval kod undan foydalanmaydigan qilinadi, keyingi relizda o'chiriladi.

**Orqaga qaytarish:** Vercel → Deployments → oldingi versiya → *Instant Rollback*. Qo'shilgan ustunlar eski kodga xalaqit bermaydi, bazani qaytarish shart emas.

## Zaxira nusxa

- **Kontent** (masalalar ro'yxati va tarjimalar faqat bazada): haftada bir marta `npm run content:export:prod` → `backups/` papkasiga yoziladi. Uni boshqa joyga ham ko'chiring.
- **Tiklash:** `npm run content:import -- backups/<fayl>.json` `.env.local` dagi bazaga yozadi. Borlarini yangilaydi, hech narsani o'chirmaydi. Avval dev'da sinang; production uchun `npx tsx --env-file=.env.prod --conditions=react-server scripts/content-backup.ts import backups/<fayl>.json`.
- **Butun baza:** Neon → **Backup & Restore**. Qaytarish oynasi tarifga bog'liq: necha kun ekanini tekshirib qo'ying (kamida 7 kun tavsiya etiladi).
- Baza eski holatga qaytarilsa, `SESSION_SECRET` ni ham almashtiring: eski sessiyalar qayta jonlanmasin.

## Nosozliklar

| Belgi | Nima qilinadi |
|---|---|
| Admin paroli unutilgan | `npm run admin:prod -- <login>`: yangi parol bir marta chiqadi, barcha sessiyalar yopiladi |
| Login "Urinishlar juda ko'p" deydi | 15 daqiqa kuting. Darhol ochish: Neon SQL Editor'da `delete from rate_limits where key like 'login:%';` |
| `/api/health` 503 qaytaradi | Neon holatini va `DATABASE_URL` ni tekshiring. Bosh sahifa bazasiz ham ochiladi |
| Natijalar yangilanmayapti | Vercel → Logs → `sync.platform` yoki `sync.all`. Platforma ishlamayotgan bo'lsa, o'zi tiklanadi |
| AtCoder'ning yangi yechimlari kelmayapti, xato ham yo'q | kenkoooo.com yig'ishdan to'xtagan bo'lishi mumkin. O'quvchi mavzu sahifasida o'zi yoki admin (Admin → o'quvchi → mavzu) *Yechildi deb belgilash* ni bosadi. Sinxronlash yechimni topsa, belgi haqiqiy sana bilan almashadi |
| Tungi sinxronlash ishlamayapti | Vercel → Cron Jobs. 401 bo'lsa, `CRON_SECRET` o'rnatilmagan |
| O'quvchida "handle topilmadi" | Handle nomi o'zgargan: o'quvchi sozlamalarda uzib, qayta ulaydi |
| Platforma bizni blokladi yoki shikoyat qildi | Vercel'da `SYNC_DISABLED=1` qo'ying va Redeploy qiling: hamma so'rov to'xtaydi. Sabab hal bo'lgach o'chiring |

Loglar bitta qatorli JSON, Vercel Logs'da `evt` bo'yicha qidiriladi: `request.error`, `auth.login_failed`, `auth.login_blocked`, `admin.*`, `sync.*`, `cron.*`, `config.invalid`. Sahifadagi "Xato kodi" logdagi `digest` ga teng.

## Secret'larni almashtirish

Yangi qiymat: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`, keyin Vercel'da almashtirib, Redeploy qiling.

- `SESSION_SECRET`: hamma foydalanuvchi qaytadan kiradi.
- `CRON_SECRET`: boshqa hech narsaga ta'sir qilmaydi.
- `DATABASE_URL`: Neon → Roles → *Reset password*, keyin Vercel va `.env.prod` ni yangilang.

## Ilova uchun cheklangan baza roli (ixtiyoriy)

Sayt jadval egasi roli bilan ulanadi. Cheklash uchun Neon SQL Editor'da:

```sql
create role app_rw login password '<kuchli parol>';
grant usage on schema public to app_rw;
grant select, insert, update, delete on all tables in schema public to app_rw;
grant usage, select on all sequences in schema public to app_rw;
alter default privileges in schema public grant select, insert, update, delete on tables to app_rw;
alter default privileges in schema public grant usage, select on sequences to app_rw;
```

Vercel'dagi `DATABASE_URL` ga `app_rw`, `.env.prod` ga esa qo'shimcha `MIGRATION_DATABASE_URL` (egasi roli) yoziladi.

## O'quvchi qo'shish va ma'lumotlari

1. O'quvchiga (18 yoshga to'lmagan bo'lsa, ota-onasiga) `/privacy` sahifasini yuboring va roziligini **yozma** oling (xabar ham bo'ladi). Sanasini saqlab qo'ying.
2. Admin panel → Yangi o'quvchi → login va parolni shaxsan yuboring.
3. O'quvchi sozlamalarda parolini almashtirib, handle'larini ulaydi.

So'rovlar (so'ragan odam o'quvchining o'zi yoki vakili ekaniga ishonch hosil qiling):

- **Nusxa:** o'quvchi sahifasi → *Ma'lumotlarini yuklab olish (JSON)*.
- **Tuzatish:** o'sha yerda ismni o'zgartiring.
- **O'chirish:** *O'quvchini o'chirish*: handle va yechimlar ham o'chadi. Neon zaxirasida qaytarish oynasi tugaguncha qoladi.

## Platformalar bilan ishlash qoidalari

Kod har bir platformaga so'rovlar orasida pauza qiladi (Codeforces 2 s, kenkoooo 1 s, AtCoder 0,5 s, Kep.uz 0,3 s), "sekinroq" javobida kutadi va ketma-ket 3 xatodan keyin o'sha safar to'xtaydi.

2026-12-14 dagi `robots.txt` holati:

- **Codeforces, Kep.uz**: umumiy botlarga ruxsat (`Allow: /`), AI o'qitishga yo'q. Rasmiy Codeforces API limiti: 2 soniyada 1 so'rov.
- **AtCoder**: urinishlar va reyting sahifalari yopiq, profil va masala sahifalari yopiq emas. Kod faqat shu ikkisini ochadi.
- **kenkoooo.com**: `robots.txt` yo'q. Ochiq API, so'rovlar orasida kamida 1 soniya so'raladi.

Foydalanish shartlari (ToS) yuridik jihatdan ko'rib chiqilmagan. Kurs kattalashsa, Kep.uz ma'muriyatidan yozma ruxsat oling.

## Ishga tushirishdan oldin bir marta tekshiriladi

Bularni kod orqali hal qilib bo'lmaydi:

- [ ] `.env.local` production bazaga qaramaydi.
- [ ] Vercel → Environment Variables: uchala secret ham faqat Production'da; Preview'da alohida qiymatlar yoki *Deployment Protection* yoqilgan.
- [ ] Vercel → Settings → Functions: Fluid compute yoqilgan (`maxDuration = 300` uchun), Node.js 24.x.
- [ ] Vercel → Cron Jobs: oxirgi ishga tushish 200 qaytargan.
- [ ] Vercel → Notifications: deploy xatolari va funksiya xatolari uchun xabar yoqilgan; tashqi monitoring `/api/health` ni kuzatadi.
- [ ] Vercel → Firewall: `POST /login` uchun limit (ilovadagi himoyaga qo'shimcha, tarif ruxsat bersa). Skew Protection (tarif ruxsat bersa).
- [ ] Neon: region `aws-eu-central-1`, qaytarish oynasi ≥ 7 kun, production branch himoyalangan.
- [ ] GitHub → Branches: `main` uchun CI majburiy; Security → secret scanning ogohlantirishlari yo'q.
- [ ] `src/config.ts` dagi `telegram` to'ldirilgan: login, bosh sahifa va maxfiylik sahifasidagi aloqa havolasi shundan olinadi.
- [ ] Yurist xulosasi: shaxsiy ma'lumotlar Frankfurtda saqlanadi, O'RQ-547 ning 27-1-moddasi (O'zbekistonda saqlash talabi) qo'llanadimi. Qaror va sanasini shu faylga yozing.
