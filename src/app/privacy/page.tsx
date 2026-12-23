import type { Metadata } from "next";
import { ContactLink } from "@/components/contact-link";
import { Header } from "@/components/header";
import { site } from "@/config";
import { getVisitor } from "@/lib/auth";

export const metadata: Metadata = { title: "Maxfiylik", description: "Kurs qanday ma'lumotlarni saqlaydi va ulardan qanday foydalanadi." };

export default async function PrivacyPage() {
  return (
    <>
      <Header user={await getVisitor()} />
      <main id="main" className="prose-cp mx-auto w-full max-w-3xl flex-1 px-4 py-12">
        <h1 className="text-3xl font-extrabold text-fg">Maxfiylik</h1>
        <p>
          {site.name} — {site.author} yuritadigan yopiq o&apos;quv kursi. Akkauntlarni administrator ochadi; shu sahifa kurs siz haqingizda nima
          saqlashini va undan qanday foydalanishini tushuntiradi.
        </p>

        <h2>Nimalar saqlanadi</h2>
        <ul>
          <li>
            <b>Akkaunt:</b> login, ism-familiya, parolning hash&apos;i (parolning o&apos;zi saqlanmaydi), akkaunt ochilgan sana.
          </li>
          <li>
            <b>Handle&apos;lar:</b> Codeforces, AtCoder va Kep.uz&apos;dagi siz ulagan va tasdiqlagan nomlar.
          </li>
          <li>
            <b>Yechimlar:</b> ulangan platformalarda qabul qilingan <b>barcha</b> masalalaringiz ro&apos;yxati va vaqti — faqat kursdagilar emas.
            Bu ma&apos;lumot platformalarda ochiq turadi; kodingiz yuklab olinmaydi. AtCoder masalasini o&apos;zingiz yoki administrator qo&apos;lda ham belgilashi mumkin.
          </li>
          <li>
            <b>Texnik yozuvlar:</b> sinxronlash vaqti va xatolari; parol taxmin qilishdan himoya uchun kirish urinishlari soni (IP manzil bilan,
            15 daqiqalik hisob, eskilari har kuni tozalanadi); hosting server loglari.
          </li>
        </ul>
        <p>Saytda reklama, analitika yoki kuzatuv yo&apos;q. Bitta cookie ishlatiladi — tizimga kirganingizni eslab qolish uchun.</p>

        <h2>Nima uchun va kim ko&apos;radi</h2>
        <p>
          Ma&apos;lumotlar faqat kursdagi natijalaringizni belgilash va o&apos;qitish uchun kerak. Ularni o&apos;zingiz va kurs administratorlari
          ko&apos;radi; boshqa o&apos;quvchilar ko&apos;rmaydi. Administrator sahifangizda Codeforces&apos;dagi faolligingiz (urinishlar taqvimi) ham
          ko&apos;rinadi. Ma&apos;lumotlar sotilmaydi va uchinchi shaxslarga berilmaydi.
        </p>

        <h2>Qayerda saqlanadi</h2>
        <p>
          Sayt Vercel&apos;da, baza Neon&apos;da joylashgan — ikkalasi ham Frankfurtda (Germaniya), ya&apos;ni O&apos;zbekistondan tashqarida.
          Natijalarni olish uchun Codeforces, AtCoder (kenkoooo.com orqali) va Kep.uz&apos;ga faqat handle&apos;ingiz yuboriladi.
        </p>

        <h2>Qancha vaqt va qanday o&apos;chiriladi</h2>
        <ul>
          <li>Ma&apos;lumotlar akkaunt mavjud bo&apos;lguncha saqlanadi.</li>
          <li>Handle uzilsa, o&apos;sha platformadan yuklangan yechimlar darhol o&apos;chadi.</li>
          <li>Akkaunt o&apos;chirilsa, handle va yechimlar ham birga o&apos;chadi; zaxira nusxalarda cheklangan muddat qolishi mumkin.</li>
        </ul>

        <h2>Huquqlaringiz</h2>
        <p>
          Ma&apos;lumotlaringiz nusxasini olish, ularni tuzatish yoki akkauntni o&apos;chirishni so&apos;rash uchun{" "}
          <ContactLink>kurs administratoriga murojaat qiling</ContactLink>. 18 yoshga to&apos;lmagan o&apos;quvchi akkaunti ota-onasi yoki qonuniy
          vakilining roziligi bilan ochiladi; ular ham shu so&apos;rovlarni yuborishi mumkin.
        </p>

        <h2>Materiallar</h2>
        <p>
          Dars matnlari © {site.author}. Masalalar va ularning shartlari o&apos;z mualliflari va platformalariga tegishli; har bir masalada asl
          manbaga havola bor, tarjimalar faqat o&apos;qish qulayligi uchun.
        </p>
      </main>
    </>
  );
}
