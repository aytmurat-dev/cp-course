---
summary: "Yig'indi va ko'paytma qoidalari, to'ldiruvchi va kiritish–chiqarish: variantlarni tuzmasdan sanash."
prerequisites: [complete-search, modular-arithmetic]
---

## Kirish

Saytda ro'yxatdan o'tyapsiz. Sayt talab qiladi: "Parolda kamida bitta kichik harf, bitta katta harf va bitta raqam bo'lsin." 8 belgili shunday parollar nechta?

Hammasini yozib chiqib sanash mumkin emas: ular yuz trilliondan ko'p. Lekin sonini bilish uchun ro'yxat tuzish shart emas ekan.

Bu darsda variantlarni tuzmasdan sanashni o'rganasiz. Matematikaning bu bo'limi kombinatorika deyiladi.

## Muammo

Parol — uzunligi $n$ bo'lgan satr. Har bir belgisi 26 ta kichik lotin harfi, 26 ta katta harf yoki 10 ta raqamdan biri. Uch turning har biridan kamida bitta belgi bo'lsa, parolni *ishonchli* deymiz. Uzunligi $n$ bo'lgan ishonchli parollar nechta?

Javob juda katta bo'lishi mumkin. Uning $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring. Nega aynan shu son olinishini "Modulli arifmetika va tez darajaga ko'tarish" darsida ko'rganmiz.

- **Kirish:** birinchi qatorda testlar soni $t$, keyingi $t$ ta qatorda bittadan $n$.
- **Chiqish:** har bir $n$ uchun alohida qatorda javob.
- **Cheklovlar:** $1\le t\le10^5$, $1\le n\le10^{18}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4
1
3
8
1000000000000000000
```

Chiqish:

```text
0
40560
910250095
491028368
```

Bitta belgi uch turni qoplay olmaydi, shuning uchun $n=1$ da javob 0. $n=8$ da aniq javob $159\,655\,911\,367\,680$, chiqishda uning qoldig'i turibdi.

Eng sodda usul — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagidek barcha satrlarni tuzib, har birini tekshirish. Har bir o'ringa 62 ta belgi tushishi mumkin. $n=5$ da $62^5=916\,132\,832$ ta satr bor, $n=8$ da esa taxminan $2{,}2\cdot10^{14}$ ta. Bu vaqtga sig'maydi. $n=10^{18}$ da esa satrlarni sanab chiqish umuman mumkin emas.

Vaqt qayerga ketyapti? `aaa`, `aab`, `aac` satrlari bitta sabab bilan yaroqsiz: ularda faqat kichik harf bor. Sodda usul esa shunday satrlarni bittalab tekshiradi.

## G'oya

### Belgilarni turlarga ajratamiz

Parolni ikki belgidan tuzib ko'raylik. Aniq belgini emas, faqat turini yozamiz: `k` — kichik harf, `K` — katta harf, `r` — raqam.

```text
1-belgi:    k         K         r
          / | \     / | \     / | \
2-belgi: k  K  r   k  K  r   k  K  r
```

Birinchi belgida 3 xil tur bor, har biridan keyin yana 3 xil. Jami $3\cdot3=9$ ta shox. Endi aniq belgilarni sanaymiz:

- Bitta o'ringa $26+26+10=62$ ta belgi tushadi: turlar aralashmaydi, shuning uchun sonlarini qo'shamiz.
- Birinchi belgi qanday bo'lmasin, ikkinchisiga yana 62 ta yo'l bor. Jami $62\cdot62=3844$ ta parol.

Endi shart qo'yamiz: kamida bitta raqam bo'lsin. Raqamli shoxlar beshta: `kr`, `Kr`, `rk`, `rK`, `rr`. Raqamsizlari esa bitta oddiy qoida bilan sanaladi: har bir o'ringa faqat 52 ta harf tushadi, ya'ni $52\cdot52=2704$ ta. Demak, kerakli parollar $3844-2704=1140$ ta.

Shartni kuchaytiramiz: raqam ham, katta harf ham bo'lsin. Daraxtda faqat ikki shox qoladi: `Kr` va `rK`. Shu 2 ni ayirish bilan ham topamiz:

1. Jami 9 ta shox.
2. Raqami yo'q 4 ta shoxni ayiramiz: `kk`, `kK`, `Kk`, `KK`. Qoldi 5.
3. Katta harfi yo'q 4 ta shoxni ayiramiz: `kk`, `kr`, `rk`, `rr`. Qoldi 1.
4. `kk` ikki marta ayirildi. Uni bir marta qaytaramiz: 2.

**Yaroqsizlarini sanash oson: jamidan ularni ayiramiz, ikki marta ayirilganini esa qaytaramiz.**

### Qoidalarning nomi

**Yig'indi qoidasi (rule of sum):** tanlov umumiy elementi yo'q guruhlardan biridan qilinsa, guruhlar o'lchamlari qo'shiladi: $26+26+10$.

**Ko'paytma qoidasi (rule of product):** tanlov ketma-ket qadamlardan iborat bo'lsa, qadamlardagi variantlar soni ko'paytiriladi. Shart bitta: bu *son* oldingi tanlovlarga bog'liq bo'lmasin. Uzunligi $n$ bo'lgan parollar $62^n$ ta.

**To'ldiruvchi bo'yicha sanash (complementary counting):** keraklilar = jami − keraksizlar. "Kamida bitta raqam": $62^n-52^n$.

Raqami yo'q parollar $Y$ to'plam, katta harfi yo'qlari $Z$ to'plam bo'lsin. Kamida bittasiga kirganlar — **birlashma (union)**, $Y\cup Z$. Ikkalasiga ham kirganlar — **kesishma (intersection)**, $Y\cap Z$. $|Y|$ — to'plamdagi elementlar soni. Shunda

$$
|Y\cup Z|=|Y|+|Z|-|Y\cap Z|.
$$

Bu — **kiritish–chiqarish formulasi (inclusion–exclusion principle)**. Shoxlarda: $4+4-1=7$ ta yaroqsiz, $9-7=2$ ta yaroqli. "2D prefiks yig'indi" darsida ikki marta hisoblangan to'rtburchakni ham shunday tuzatgan edik.

### Uch shart

Masalada uchta tur bor. Qoida o'sha: bitta tur yo'q bo'lsa — ayiramiz, ikkitasi yo'q bo'lsa — qaytaramiz.

| Nima yo'q | Belgilar | Soni | Ishora |
|---|---|---|---|
| kichik harf | $36$ | $36^n$ | $-$ |
| katta harf | $36$ | $36^n$ | $-$ |
| raqam | $52$ | $52^n$ | $-$ |
| kichik, katta | $10$ | $10^n$ | $+$ |
| kichik, raqam | $26$ | $26^n$ | $+$ |
| katta, raqam | $26$ | $26^n$ | $+$ |

Uchalasi ham yo'q bo'lsa, parolga belgi qolmaydi: 0 ta. Javob:

$$
62^n-2\cdot36^n-52^n+2\cdot26^n+10^n
$$

$n=3$ da $238\,328-93\,312-140\,608+35\,152+1000=40\,560$. Namunadagi javob chiqdi.

> [!NOTE]
> To'xtang va o'ylang: $n=2$ da formula nima beradi? Kodda $n<3$ uchun alohida `if` kerakmi?

<details>
<summary>Javobni ko'rish</summary>

$3844-2592-2704+1352+100=0$. Ikki belgi uch turni qoplay olmaydi, formula ham shuni aytadi. Alohida `if` kerak emas.

</details>

### Nega bu to'g'ri?

`abc` parolini olaylik. Unda katta harf ham, raqam ham yo'q. U ikki marta ayirildi, bir marta qaytarildi — natijada hisobdan aynan bir marta chiqdi. `aB` da faqat raqam yo'q: u bir marta ayirildi va qaytarilmadi. Demak, har bir yaroqsiz parol aynan bir marta chiqib ketadi. Ishonchli parol esa jadvalning hech bir qatoriga tushmaydi va hisobda qoladi.

<details>
<summary>To'liq isbot</summary>

Yaroqsiz parolda $m$ ta tur yo'q bo'lsin. $m=1$: u bitta to'plamda, $-1$. $m=2$: ikkita to'plamda va ularning bitta kesishmasida, $-2+1=-1$. $m=3$: uchta to'plamda, uchta juft kesishmada va bitta uchlik kesishmada, $-3+3-1=-1$. $n\ge1$ da oxirgi holat uchramaydi, chunki belgisiz parol yo'q. Demak, $62^n$ dan har bir yaroqsiz parol aynan bir marta ayiriladi.

</details>

## Amalga oshirish

Jadvalning har bir qatori kodda bitta `power` chaqiruvi. 36 va 26 li qatorlar ikkitadan, shuning uchun 2 ga ko'paytirilgan.

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

// "Modulli arifmetika va tez darajaga ko'tarish" darsidan.
long long power(long long a, long long n) {
    a %= MOD;
    long long res = 1;
    while (n > 0) {
        if (n % 2 == 1) res = res * a % MOD;
        a = a * a % MOD;
        n /= 2;
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    cin >> t;
    while (t--) {
        long long n;
        cin >> n;
        long long ans = power(62, n);
        ans -= 2 * power(36, n) + power(52, n);   // bitta tur yo'q
        ans += 2 * power(26, n) + power(10, n);   // ikkita tur yo'q
        ans %= MOD;
        if (ans < 0) ans += MOD;
        cout << ans << '\n';
    }
    return 0;
}
```

- $n$ `long long` turida: $10^{18}$ soni `int` ga sig'maydi.
- Ayirishdan keyin `ans` manfiy bo'lishi mumkin. C++ da `%` ham manfiy qoldiq beradi, shuning uchun `MOD` qo'shamiz.
- Oraliqda `ans` bir necha `MOD` dan oshmaydi, `long long` ga bemalol sig'adi.

> [!TIP]
> Formulani kichik $n$ da to'liq qidiruv bilan solishtiring. $n=4$ da $62^4=14\,776\,336$ ta satr bor, ularni bittalab tekshirsa bo'ladi. Javob boshqa chiqsa, biror had yoki ishora xato.

## Misol

$n=4$ uchun `ans` qanday o'zgarishini kuzatamiz. Sonlar `MOD` dan kichik, qoldiq olish ularni o'zgartirmaydi.

| № | Had | Qiymati | `ans` |
|---|---|---|---|
| 1 | $+62^4$ | $14\,776\,336$ | $14\,776\,336$ |
| 2 | $-2\cdot36^4$ | $3\,359\,232$ | $11\,417\,104$ |
| 3 | $-52^4$ | $7\,311\,616$ | $4\,105\,488$ |
| 4 | $+2\cdot26^4$ | $913\,952$ | ? |
| 5 | $+10^4$ | $10\,000$ | ? |

3-qadamda natija juda kichik: ikki turi yo'q parollar ikki marta ayirilgan. Oxirgi ikki qadam ularni qaytaradi. `ans` ustunini o'zingiz to'ldiring.

<details>
<summary>Tekshirish</summary>

4-qadam: $4\,105\,488+913\,952=5\,019\,440$. 5-qadam: $5\,019\,440+10\,000=5\,029\,440$. Barcha 4 belgili satrlarni bittalab tekshirgan dastur ham $5\,029\,440$ chiqaradi.

</details>

Chegaraviy holat — $n=1$. Hadlar $62-72-52+52+10=0$: bitta belgi uch turni qoplay olmaydi. Oraliqda `ans` manfiy bo'ladi, oxirida esa yana 0 ga qaytadi.

## Murakkablik

Bitta testda `power` 5 marta chaqiriladi. $n\le10^{18}$ da har biri ko'pi bilan 120 ta ko'paytirish. Bitta testga 600 ta, $10^5$ ta testga ko'pi bilan $6\cdot10^7$ ta ko'paytirish kerak.

Vaqt **$O(t\log n)$**, xotira $O(1)$. Sodda usulda bitta testning o'ziga $62^n$ ta satr kerak edi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `MOD` va `power` asosiy dasturdagidek.

### Permutatsiyalar: $n!$

"$n$ nafar o'quvchini navbatga necha usulda turg'izish mumkin? $n\le10^6$."

5 kishida birinchi o'ringa 5 ta nomzod, ikkinchisiga 4 ta, keyin 3, 2 va 1 ta. Kim qolishi oldingi tanlovga bog'liq, lekin qolganlar *soni* bog'liq emas. Demak, ko'paytma qoidasi ishlaydi: $5!=5\cdot4\cdot3\cdot2\cdot1=120$.

```cpp
long long fact = 1;
for (int i = 1; i <= n; i++) fact = fact * i % MOD;
```

### O'rinlashtirishlar: $A_n^k$

"8 belgili parollarning nechtasida kamida ikkita belgi bir xil?"

Teskarisini sanaymiz: hamma belgisi har xil parollar. Birinchi o'ringa 62 ta belgi, ikkinchisiga 61 ta va hokazo, 8 ta ko'paytuvchi. $n$ ta narsadan $k$ tasini tanlab, *tartib bilan* joylash **o'rinlashtirish (arrangement)** deyiladi:

$$
\begin{aligned}
A_n^k&=n(n-1)\cdots(n-k+1)\\
&=\frac{n!}{(n-k)!}
\end{aligned}
$$

10 yuguruvchiga oltin, kumush va bronza medallarni $A_{10}^3=10\cdot9\cdot8=720$ usulda berish mumkin.

```cpp
long long arrangements(long long n, long long k) {   // 0 <= k <= n
    long long res = 1;
    for (long long i = 0; i < k; i++) res = res * ((n - i) % MOD) % MOD;
    return res;
}
```

Bu yerda o'rinlashtirish — yechimning bir qadami, javob esa $62^8-A_{62}^8$. Modul bo'yicha u $211\,676\,398$.

### Kombinatsiya: tartib muhim bo'lmasa

"10 yuguruvchidan 3 kishilik jamoa tuzing. Necha usul bor?"

Jamoada o'rinlar yo'q. 720 ta medal taqsimotida har bir uchlik $3!=6$ marta uchraydi: o'sha uch kishining 6 xil tartibi. Demak, $720/6=120$. Tartibsiz tanlov **kombinatsiya (combination)** deyiladi:

$$
C_n^k=\frac{A_n^k}{k!}=\frac{n!}{k!\,(n-k)!}
$$

Inglizcha manbalarda bu $\binom{n}{k}$ deb yoziladi. Modul bo'yicha $k!$ ga bo'lish o'rniga uning teskari soniga ko'paytiramiz. Uni oldingi darsdagi Fermaning kichik teoremasi beradi:

```cpp
long long kf = 1;                                    // k!
for (long long i = 1; i <= k; i++) kf = kf * i % MOD;
long long c = arrangements(n, k) * power(kf, MOD - 2) % MOD;
```

## Ko'p uchraydigan xatolar

### "Kamida bitta"ni o'rinlar bo'yicha qo'shish

"Raqam 1-o'rinda yoki 2-o'rinda" deb $n\cdot10\cdot62^{n-1}$ yoziladi. $n=2$ da 1240 chiqadi, to'g'ri javob esa 1140. Ikkala belgisi raqam bo'lgan 100 ta parol ikki marta sanalgan. Tuzatish: to'ldiruvchi, $62^n-52^n$.

### Qaytarishni unutish

Faqat $62^n-2\cdot36^n-52^n$ hisoblansa, $n=3$ da $40\,560$ o'rniga $4408$ chiqadi. Tuzatish: juft kesishmalarni qo'shing.

### Tartibni adashtirish

> [!WARNING]
> Uch kishini tanlash medallar uchun 720, jamoa uchun 120 usul beradi. Kod ikkala holda ham xatosiz ishlaydi, faqat javob 6 baravar farq qiladi. Tuzatish: avval so'rang — $(a,b,c)$ va $(b,a,c)$ har xil variantmi? Ha bo'lsa — $A_n^k$, yo'q bo'lsa — $C_n^k$.

### Qoldiqlarni oddiy bo'lish

`fact13 / fact12` 13 berishi kerak. Lekin $13!$ ning qoldig'i $227\,020\,758$, $12!$ niki $479\,001\,600$: bo'lsak, 0 chiqadi. Tuzatish: `power(fact12, MOD - 2)` ga ko'paytiring.

## Xulosa

- Umumiy elementi yo'q guruhlar qo'shiladi, ketma-ket qadamlar ko'paytiriladi.
- "Kamida bitta" — jamidan "birorta ham yo'q"ni ayirish.
- Bir nechta shartda ikki marta ayirilganini qaytaramiz.
- Tartib muhim: $A_n^k$ yoki $n!$. Muhim emas: $C_n^k$.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "nechta satr", $n$ to'liq qidiruvga katta | ko'paytma qoidasi: $m^n$, javob modul bo'yicha |
| "kamida bitta …" | to'ldiruvchi: jami − birorta ham yo'q |
| "… ham, … ham bo'lsin", shart 2–3 ta | kiritish–chiqarish |
| "navbatga turg'izing", "o'rinlarni taqsimlang" | $n!$ yoki $A_n^k$ |
| "guruh tuzing", tartib aytilmagan | $C_n^k$ |

**Ishlamaydi:** qadamdagi variantlar soni oldingi tanlovga bog'liq bo'lsa. "Yonma-yon turgan sonlar farqi kamida 2" shartida birinchi son 1 yoki 2 bo'lishiga qarab, ikkinchisiga har xil miqdorda son qoladi. Bunday masalalar kursning keyingi qismida, dinamik dasturlashda yechiladi.

**Adashtirmang:** variantlarning o'zi yoki eng yaxshisi kerak bo'lsa, formula yordam bermaydi. Unda "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagi usul kerak. Formula faqat *sonini* beradi.

Keyingi darsda ko'p sonli so'rovlarda $C_n^k$ ni tez topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Yig'indi qoidasi | Rule of sum | Umumiy elementi yo'q guruhlardan bitta tanlovda o'lchamlar qo'shiladi. |
| Ko'paytma qoidasi | Rule of product | Ketma-ket qadamlardagi variantlar soni ko'paytiriladi. |
| To'ldiruvchi bo'yicha sanash | Complementary counting | Keraklilarni "jami − keraksizlar" deb topish. |
| Birlashma | Union | Kamida bitta to'plamga kirgan elementlar. |
| Kesishma | Intersection | Hamma to'plamga kirgan elementlar. |
| Kiritish–chiqarish formulasi | Inclusion–exclusion principle | Kesishmalarni ayirib-qo'shib, birlashma o'lchamini topish. |
| O'rinlashtirish | Arrangement | $n$ tadan $k$ tasini tartib bilan tanlash, $A_n^k$. |
| Kombinatsiya | Combination | $n$ tadan $k$ tasini tartibsiz tanlash, $C_n^k$. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: 1 dan 100 gacha nechta son 2 ga yoki 3 ga bo'linadi?
2. Kichik harf va raqamlardan iborat 3 belgili parollarning nechtasida kamida bitta raqam bor?
3. 5 o'quvchidan sardor va yordamchi necha usulda tanlanadi? Ikki kishilik navbatchilar-chi?
4. Bu yerda shu usul ishlaydimi? Uzunligi $n\le10^{18}$ bo'lgan satrlar 26 ta harfdan tuziladi. Yonma-yon harflar har xil bo'lsin. Nechta satr bor?
5. Xato qayerda? Dasturdan `if (ans < 0) ans += MOD;` qatori olib tashlangan.

<details>
<summary>Javoblarni ko'rish</summary>

1. $50+33-16=67$. 6 ga bo'linadigan 16 ta son ikki marta sanalgan edi.
2. $36^3-26^3=46\,656-17\,576=29\,080$.
3. Tartib muhim: $5\cdot4=20$. Navbatchilarda muhim emas: $20/2=10$.
4. Ha. Birinchi harfga 26 ta, keyingi har biriga 25 ta variant: son oldingi tanlovga bog'liq emas. Javob $26\cdot25^{n-1}$.
5. Ayirish natijasi manfiy bo'lishi mumkin, unda dastur manfiy son chiqaradi.

</details>
