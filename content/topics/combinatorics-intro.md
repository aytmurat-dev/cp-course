---
summary: "Yig'indi va ko'paytma qoidalari, to'ldiruvchi va kiritish–chiqarish: variantlarni tuzmasdan sanash."
prerequisites: [complete-search, modular-arithmetic]
---

## Kirish

Saytlarda shunday talab uchraydi: "Parolda kamida bitta kichik harf, bitta katta harf va bitta raqam bo'lsin." Xavfsizlik mutaxassisi bilmoqchi: 8 belgili shunday parollar nechta? "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagi kabi barcha satrlarni tuzib tekshirsak, $62^8\approx2{,}2\cdot10^{14}$ ta satrni ko'rib chiqishga to'g'ri keladi. **Kombinatorika (combinatorics)** esa variantlarni tuzmasdan, ularning sonini qoidalar bilan hisoblaydi. Bu darsda yig'indi va ko'paytma qoidalari, to'ldiruvchi bo'yicha sanash, kiritish–chiqarish formulasi, permutatsiya va o'rinlashtirishlarni o'rganasiz.

## Muammo

Parol — uzunligi $n$ bo'lgan satr. Uning har bir belgisi 26 ta kichik lotin harfi (`a`–`z`), 26 ta katta harf (`A`–`Z`) yoki 10 ta raqamdan (`0`–`9`) biri. Parolda har uch turdan kamida bitta belgi bo'lsa, uni **ishonchli** deymiz. Har bir $n$ uchun ishonchli parollar sonini toping.

Javob juda katta bo'lishi mumkin, shuning uchun uning $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring. Nega aynan shu modul olinishi va qoldiqlar bilan qanday ishlash "Modulli arifmetika va tez darajaga ko'tarish" darsida tushuntirilgan.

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

Bitta belgi uchta turni qamray olmaydi, shuning uchun $n=1$ da javob 0. $n=3$ da har bir turdan aynan bitta belgi bo'ladi: turlarni uchta o'ringa $3!=6$ usulda joylaymiz, belgilarning o'zini $26\cdot26\cdot10=6760$ usulda tanlaymiz — jami $40\,560$. $n=8$ uchun aniq javob $159\,655\,911\,367\,680$, chiqishda esa uning qoldig'i turibdi.

Sodda yechim — barcha satrlarni tuzib, har birini tekshirish. Uzunligi $n$ bo'lgan satrlar $62^n$ ta: $n=5$ da ham bu $916\,132\,832$ ta satr, har birida 5 ta belgi tekshiriladi. $n=10^{18}$ da esa bu yo'l butunlay yopiq: ish hajmi $n$ ga emas, $\log n$ ga bog'liq bo'lgan formula kerak.

## G'oya

### Yig'indi qoidasi va ko'paytma qoidasi

Parolning bitta belgisini tanlaylik. U yo kichik harf (26 variant), yo katta harf (26 variant), yo raqam (10 variant). Bu guruhlar kesishmaydi: bitta belgi ikki guruhga birdaniga tegishli bo'lolmaydi. Demak, jami $26+26+10=62$ variant. Bu **yig'indi qoidasi (rule of sum)**: tanlov kesishmaydigan guruhlardan biridan qilinsa, guruhlar o'lchamlari qo'shiladi.

Endi ikki belgili parol tuzamiz. Birinchi belgini 62 usulda tanlaymiz. Ikkinchisini, birinchisi qanday bo'lishidan qat'i nazar, yana 62 usulda tanlaymiz — jami $62\cdot62=3844$ ta parol. Bu **ko'paytma qoidasi (rule of product)**: ish ketma-ket qadamlardan iborat bo'lsa va har bir qadamdagi variantlar *soni* oldingi tanlovlarga bog'liq bo'lmasa, bu sonlar ko'paytiriladi.

$n$ ta o'rinning har biriga 62 tadan variant bor, shuning uchun barcha parollar soni $62^n$. Xuddi shunday, raqamsiz parollar $52^n$ ta: har bir o'ringa $26+26=52$ ta harfdan biri tushadi. "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagi $2^n$ ta qism to'plam ham shu qoidadan chiqadi: har bir element uchun ikki qaror bor — olamiz yoki olmaymiz.

### To'ldiruvchi: "kamida bitta"ni teskarisidan sanash

Avval bitta shart qo'yamiz: parolda kamida bitta raqam bo'lsin. To'g'ridan-to'g'ri sanash noqulay: raqam bitta, ikkita, uchta bo'lishi va istalgan o'rinlarda turishi mumkin. Teskari savol esa oson: raqami umuman yo'q parollar $52^n$ ta. Ularni barcha parollardan ayirsak, kamida bitta raqamli parollar qoladi:

$$
62^n-52^n.
$$

Kerakli obyektlarni "hammasi minus keraksizlari" deb topish **to'ldiruvchi bo'yicha sanash (complementary counting)** deyiladi. $n=2$ da $3844-2704=1140$. Qo'lda tekshiramiz: ikkala belgi raqam bo'lgan parollar $10\cdot10=100$ ta. Aynan bitta raqam bo'lsa, uning o'rni 2 usulda, raqamning o'zi 10 usulda, qolgan harf 52 usulda tanlanadi: $2\cdot10\cdot52=1040$. Jami $1140$ — mos keldi.

### Ikki shart: kiritish–chiqarish

Endi parolda kamida bitta raqam va kamida bitta katta harf bo'lsin. Yomon parollar — katta harfi yo'q **yoki** raqami yo'q parollar. Ularni ikki to'plamga ajratamiz: $Y$ — katta harfi yo'q parollar, $Z$ — raqami yo'q parollar. $|Y|$ deb $Y$ dagi elementlar sonini belgilaymiz.

Kamida bitta to'plamga tegishli elementlar **birlashma (union)** $Y\cup Z$ ni, ikkalasiga ham tegishlilari **kesishma (intersection)** $Y\cap Z$ ni hosil qiladi. $|Y|+|Z|$ yig'indisida kesishmadagi parollar ikki marta sanaladi, shuning uchun ularni bir marta ayiramiz:

$$
|Y\cup Z|=|Y|+|Z|-|Y\cap Z|.
$$

Bu **kiritish–chiqarish formulasi (inclusion–exclusion principle)**. Bizda $|Y|=36^n$ (kichik harf va raqamlar), $|Z|=52^n$, $|Y\cap Z|=26^n$ (faqat kichik harflar). Javob $62^n-36^n-52^n+26^n$. $n=2$ da bu $3844-1296-2704+676=520$. Haqiqatan, ikki belgidan biri raqam, ikkinchisi katta harf bo'lishi kerak: $2\cdot10\cdot26=520$.

### Uch shart

Asosiy masalada uchinchi to'plam qo'shiladi: $X$ — kichik harfi yo'q parollar. Har bir to'plam va kesishma uchun ruxsat etilgan belgilarni sanab, ko'paytma qoidasini qo'llaymiz:

| To'plam | Qaysi parollar | Ruxsat etilgan belgilar | Soni |
|---|---|---|---|
| $X$ | kichik harf yo'q | $26+10=36$ | $36^n$ |
| $Y$ | katta harf yo'q | $26+10=36$ | $36^n$ |
| $Z$ | raqam yo'q | $26+26=52$ | $52^n$ |
| $X\cap Y$ | faqat raqamlar | 10 | $10^n$ |
| $X\cap Z$ | faqat katta harflar | 26 | $26^n$ |
| $Y\cap Z$ | faqat kichik harflar | 26 | $26^n$ |
| $X\cap Y\cap Z$ | birorta belgi ishlatilmaydi | 0 | $0^n=0$ |

Uch to'plam uchun formula: yakkalarni qo'shamiz, juft kesishmalarni ayiramiz, uchlik kesishmani yana qo'shamiz.

$$
|X\cup Y\cup Z|=|X|+|Y|+|Z|-|X\cap Y|-|X\cap Z|-|Y\cap Z|+|X\cap Y\cap Z|.
$$

Ishonchli parollar soni — barcha parollardan yomonlari ayirilganda qolgani:

$$
\text{javob}=62^n-2\cdot36^n-52^n+2\cdot26^n+10^n.
$$

**Har bir buzilgan shartni to'plam deb oling va "hammasi minus birlashma"ni kiritish–chiqarish bilan hisoblang.**

> [!NOTE]
> To'xtang va o'ylang: $n=2$ da formula nima beradi? Kodda $n<3$ uchun alohida shart yozish kerakmi?

$62^2-2\cdot36^2-52^2+2\cdot26^2+10^2=3844-2592-2704+1352+100=0$. Formulaning o'zi 0 beradi: ikki belgi uchta turni qamray olmaydi. Alohida shart kerak emas, formula barcha $n\ge1$ uchun to'g'ri.

### Nega bu to'g'ri?

Jadvalning har bir qatorida ko'paytma qoidasi ishlaydi: masalan, $X$ dagi parolning har bir o'rniga 36 ta belgidan istalgani tushadi va o'rinlar bir-biriga bog'liq emas.

Kiritish–chiqarishni tekshirish uchun bitta yomon parolni olib, formulaning o'ng tomonida u necha marta sanalishini hisoblaymiz. Parol aynan bitta to'plamga tegishli bo'lsa, u faqat bir marta qo'shiladi. Aynan ikkitasiga tegishli bo'lsa, ikki marta qo'shilib, ularning kesishmasida bir marta ayiriladi: $2-1=1$. Uchalasiga tegishli bo'lsa: $3-3+1=1$. Demak, har bir yomon parol aynan bir marta sanaladi, ishonchli parol esa birorta to'plamga kirmaydi. Shuning uchun $62^n$ dan ayirganda aynan ishonchli parollar soni qoladi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

// Tez darajaga ko'tarish — "Modulli arifmetika va tez darajaga ko'tarish" darsidan.
long long power(long long a, long long e, long long mod) {
    long long result = 1;
    a %= mod;
    while (e > 0) {
        if (e & 1) result = result * a % mod;
        a = a * a % mod;
        e >>= 1;
    }
    return result;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    cin >> t;
    while (t--) {
        long long n;
        cin >> n;
        // Jami - (|X| + |Y| + |Z|) + (|XY| + |XZ| + |YZ|); n >= 1 da XYZ bo'sh.
        long long ans = power(62, n, MOD);
        ans -= 2 * power(36, n, MOD) + power(52, n, MOD);
        ans += 2 * power(26, n, MOD) + power(10, n, MOD);
        ans %= MOD;
        if (ans < 0) ans += MOD;
        cout << ans << '\n';
    }
    return 0;
}
```

- `n` `long long` turida: $10^{18}$ soni `int` ga (taxminan $2{,}1\cdot10^9$ gacha) sig'maydi. `power` ham darajani `long long` qabul qiladi.
- `power` ichida ikkala ko'paytuvchi $10^9+7$ dan kichik, ko'paytma $10^{18}$ atrofida. Bu `long long` ga (taxminan $9{,}2\cdot10^{18}$ gacha) sig'adi, qoldiq esa har bir ko'paytirishdan keyin olinadi.
- Ayirishdan keyin `ans` manfiy bo'lishi mumkin, C++ da `%` esa manfiy son uchun manfiy qoldiq qaytaradi. `if (ans < 0) ans += MOD;` natijani $0$ dan $10^9+6$ gacha oraliqqa qaytaradi.
- $n<3$ uchun alohida tekshiruv yo'q: formula o'zi 0 beradi.

## Misol

$n=3$ uchun hadlarni birma-bir qo'shamiz. Sonlar kichik, shuning uchun qoldiq olmasdan hisoblaymiz.

| Qadam | Had | Qiymati | Amal | Joriy natija |
|---|---|---|---|---|
| 1 | $62^3$, barcha parollar | $238\,328$ | $+$ | $238\,328$ |
| 2 | $36^3$, to'plam $X$ | $46\,656$ | $-$ | $191\,672$ |
| 3 | $36^3$, to'plam $Y$ | $46\,656$ | $-$ | $145\,016$ |
| 4 | $52^3$, to'plam $Z$ | $140\,608$ | $-$ | $4\,408$ |
| 5 | $10^3$, kesishma $X\cap Y$ | $1\,000$ | $+$ | $5\,408$ |
| 6 | $26^3$, kesishma $X\cap Z$ | $17\,576$ | $+$ | $22\,984$ |
| 7 | $26^3$, kesishma $Y\cap Z$ | $17\,576$ | $+$ | $40\,560$ |

4-qadamdan keyin natija $4\,408$: bu paytda ikki to'plamga tegishli parollar ikki marta ayirilgan. 5–7-qadamlar ularni qaytaradi va javob $40\,560$ bo'ladi. Bu Muammo bo'limidagi $3!\cdot26\cdot26\cdot10=40\,560$ hisobi bilan mos keldi.

> [!TIP]
> Formulani kichik $n$ da to'liq qidiruv bilan solishtiring. $n\le4$ da barcha $62^4=14\,776\,336$ ta satrni sanab chiqish bir zumda bajariladi. Javoblar mos kelmasa, kiritish–chiqarishdagi biror had yoki ishora tushib qolgan.

## Murakkablik

Har bir testda `power` 5 marta chaqiriladi. Bitta chaqiruvdagi sikl $n$ ning ikkilik yozuvidagi raqamlar sonicha aylanadi: $n=10^{18}$ da bu 60 ta aylanish, har birida ko'pi bilan 2 ta ko'paytirish. Demak, bitta testga ko'pi bilan $5\cdot120=600$ ta, $t=10^5$ ta testga ko'pi bilan $6\cdot10^7$ ta modulli ko'paytirish kerak.

Vaqt **$O(t\log n)$**, xotira **$O(1)$**: testlarni saqlamaymiz, har birini o'qib darhol javob beramiz. Brute force'ning $62^n$ ta satri bilan solishtirib bo'lmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `MOD` va `power` asosiy dasturdagidek e'lon qilingan, `n` va `k` o'qib olingan deb hisoblaymiz.

### Permutatsiyalar: $n!$

5 nafar o'quvchini navbatga turg'izamiz. Birinchi o'ringa 5 kishidan biri, ikkinchisiga qolgan 4 kishidan biri turadi va hokazo. Ikkinchi qadamdagi *odamlar* birinchi tanlovga bog'liq, lekin ularning *soni* har doim 4. Shuning uchun ko'paytma qoidasi ishlaydi: $5\cdot4\cdot3\cdot2\cdot1=120$. Umuman, $n$ ta turli obyektning permutatsiyalari soni $n!$.

```cpp
long long fact = 1;
for (int i = 1; i <= n; i++) fact = fact * i % MOD;
```

$13!=6\,227\,020\,800$ endi `int` ga sig'maydi, uning qoldig'i esa $227\,020\,758$. Vaqt $O(n)$.

### O'rinlashtirishlar: $A_n^k$

$n$ ta turli obyektdan $k$ tasini tanlab, ularni tartib bilan joylash **o'rinlashtirish (arrangement)** deyiladi. Ko'paytma qoidasi bo'yicha:

$$
A_n^k=n(n-1)\cdots(n-k+1)=\frac{n!}{(n-k)!}.
$$

Masalan, 10 nafar yuguruvchi orasida oltin, kumush va bronza medallarni $A_{10}^3=10\cdot9\cdot8=720$ usulda taqsimlash mumkin.

```cpp
// A(n, k) = n * (n - 1) * ... * (n - k + 1), bunda 0 <= k <= n.
long long arrangements(long long n, long long k) {
    long long res = 1;
    for (long long i = 0; i < k; i++) res = res * ((n - i) % MOD) % MOD;
    return res;
}
```

`n` ning qiymati $10^{18}$ gacha bo'lishi mumkin, shuning uchun ko'paytirishdan oldin `(n - i) % MOD` olinadi. Vaqt $O(k)$. To'ldiruvchi bilan birga ishlatsak, "8 belgili parolda kamida ikkita belgi bir xil" degan savolga $62^8-A_{62}^8$ javob bo'ladi: `(power(62, 8, MOD) - arrangements(62, 8) + MOD) % MOD` $=211\,676\,398$.

### Kombinatsiya g'oyasi: tartib muhim bo'lmasa

Endi 10 yuguruvchidan 3 kishilik jamoa tuzamiz — jamoada o'rin yo'q. $A_{10}^3=720$ ta medal taqsimotida har bir jamoa $3!=6$ marta uchraydi: o'sha uch kishining 6 xil tartibi. Demak, jamoalar soni $720/6=120$. Tartibsiz tanlov **kombinatsiya (combination)** deyiladi:

$$
C_n^k=\frac{A_n^k}{k!}=\frac{n!}{k!\,(n-k)!}.
$$

Bu kursda $C_n^k$ belgisidan foydalanamiz; ingliz tilidagi manbalarda u $\binom{n}{k}$ deb yoziladi va "n choose k" deb o'qiladi. Modul bo'yicha $k!$ ga oddiy bo'lish mumkin emas. Uning o'rniga $k!$ ning modul bo'yicha teskari soniga ko'paytiramiz — uni "Modulli arifmetika va tez darajaga ko'tarish" darsidagi Fermaning kichik teoremasi $(k!)^{\text{MOD}-2}$ ko'rinishida beradi:

```cpp
// MOD tub va k < MOD, shuning uchun k! ning teskarisi mavjud.
long long kf = 1;
for (long long i = 1; i <= k; i++) kf = kf * i % MOD;
long long c = arrangements(n, k) * power(kf, MOD - 2, MOD) % MOD;
```

Bitta qiymat $O(k+\log\text{MOD})$ vaqt oladi; masalan, $n=10^{18}$, $k=2$ uchun natija $1176$. Ko'p $C_n^k$ qiymatlarini tez hisoblash — keyingi darsning mavzusi.

## Ko'p uchraydigan xatolar

### "Kamida bitta"ni o'rinlar bo'yicha qo'shish

"Raqam 1-o'rinda yoki 2-o'rinda yoki …" deb $n\cdot10\cdot62^{n-1}$ hisoblash xato. Bu guruhlar kesishadi: ikkita raqamli parol ikki marta sanaladi. $n=2$ da $2\cdot10\cdot62=1240$ chiqadi, to'g'ri javob esa $1140$; farq 100 — ikkala belgisi raqam bo'lgan parollar. Yig'indi qoidasi faqat kesishmaydigan guruhlar uchun; "kamida bitta" so'zini ko'rsangiz, to'ldiruvchini o'ylang.

### Kiritish–chiqarishda hadni unutish

Faqat $62^n-|X|-|Y|-|Z|$ ni hisoblasangiz, $n=3$ da $4\,408$ chiqadi — Misol jadvalining 4-qadami. Juft kesishmalar ikki marta ayirilgan va qaytarilmagan. $k$ ta to'plamda hadlar soni $2^k-1$ ta, ishoralar esa navbatma-navbat almashadi.

### Manfiy qoldiq

C++ da `(a - b) % MOD` manfiy bo'lishi mumkin: masalan, `-5 % 3` natijasi `-2`. Natija manfiy bo'lsa, `MOD` qo'shing — ayirish bor har bir modulli formulada.

### Tartib muhimligini adashtirish

Medallar (720) va jamoa (120) bir xil uch kishidan iborat, lekin javoblar 6 baravar farq qiladi. Sanashdan oldin o'zingizga savol bering: "$(a,b,c)$ va $(b,a,c)$ — har xil variantmi?" Ha bo'lsa — o'rinlashtirish, yo'q bo'lsa — kombinatsiya.

> [!WARNING]
> Qoldiqlarni oddiy bo'lib bo'lmaydi. $13!/12!=13$, lekin $13!\bmod(10^9+7)=227\,020\,758$, $12!\bmod(10^9+7)=479\,001\,600$ va birinchisini ikkinchisiga bo'lish hatto butun son ham bermaydi. Modul bo'yicha bo'lish o'rniga har doim modul bo'yicha teskari songa ko'paytiring.

## Xulosa

- Yig'indi qoidasi: kesishmaydigan guruhlar o'lchamlari qo'shiladi. Ko'paytma qoidasi: mustaqil ketma-ket qadamlar variantlari ko'paytiriladi, masalan $62^n$.
- "Kamida bitta" — to'ldiruvchi orqali: hammasi minus "birorta ham yo'q".
- Bir nechta shart: $|Y\cup Z|=|Y|+|Z|-|Y\cap Z|$; uch to'plamda juft kesishmalar ayiriladi, uchlik kesishma qaytariladi.
- Tartib muhim: $n!$ va $A_n^k=\frac{n!}{(n-k)!}$. Tartib muhim emas: $C_n^k=\frac{A_n^k}{k!}$.
- Modul bo'yicha: har bir ko'paytirishdan keyin qoldiq, ayirishdan keyin manfiylikni tuzatish, bo'lish o'rniga modul bo'yicha teskari songa ko'paytirish.

**Qachon kerak?** Masalada "nechta usul", "nechta satr", "kamida bitta" va "javobni $10^9+7$ ga bo'lgandagi qoldiqni chiqaring" kabi so'zlar bo'lsa. Keyingi darsda $C_n^k$ qiymatlarini ko'p marta tez hisoblashni — Paskal uchburchagi va faktoriallar yordamida — o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Yig'indi qoidasi | Rule of sum | Kesishmaydigan guruhlardan biri tanlansa, variantlar soni guruhlar o'lchamlari yig'indisi. |
| Ko'paytma qoidasi | Rule of product | Mustaqil ketma-ket qadamlarda variantlar soni qadamlar variantlari ko'paytmasi. |
| To'ldiruvchi bo'yicha sanash | Complementary counting | Keraklilarni "hammasi minus keraksizlari" deb topish. |
| Birlashma | Union | Kamida bitta to'plamga tegishli elementlar. |
| Kesishma | Intersection | Barcha to'plamlarga tegishli elementlar. |
| Kiritish–chiqarish formulasi | Inclusion–exclusion principle | Kesishmalarni navbatma-navbat ayirib-qo'shib birlashma o'lchamini topish. |
| O'rinlashtirish | Arrangement | $n$ ta obyektdan $k$ tasini tartib bilan tanlash, $A_n^k$. |
| Kombinatsiya | Combination | $n$ ta obyektdan $k$ tasini tartibsiz tanlash, $C_n^k$. |

### O'zingizni tekshiring

1. Faqat kichik harflar va raqamlardan iborat 3 belgili parollardan nechtasida kamida bitta raqam bor?
2. 1 dan 100 gacha sonlardan nechtasi 2 ga yoki 3 ga bo'linadi?
3. 5 nafar o'quvchidan sardor va uning yordamchisini necha usulda tanlash mumkin? Ikki kishilik navbatchilar guruhini-chi?
4. Asosiy kodda `if (ans < 0) ans += MOD;` qatorini olib tashlasak, nima bo'lishi mumkin? Nega `n` `long long` turida?
5. Darajalarni `power` o'rniga $n$ marta ko'paytiradigan oddiy sikl bilan hisoblasak, bitta $n=10^{18}$ testi uchun taxminan nechta ko'paytirish kerak bo'ladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $36^3-26^3=46\,656-17\,576=29\,080$.
2. $50+33-16=67$: 2 ga bo'linadiganlar 50 ta, 3 ga — 33 ta, ikkalasiga, ya'ni 6 ga — 16 ta.
3. Sardor va yordamchi — tartib muhim: $A_5^2=5\cdot4=20$. Navbatchilar guruhi — tartib muhim emas: $C_5^2=20/2=10$.
4. Ayirishdan keyin `ans` manfiy bo'lishi mumkin, `%` esa ishorani saqlaydi — dastur manfiy son chiqaradi. `n` $10^{18}$ gacha, bu esa `int` chegarasidan ancha katta.
5. Har bir daraja uchun $10^{18}$ ta, beshta daraja uchun $5\cdot10^{18}$ ta ko'paytirish — bu vaqt chegarasiga mutlaqo sig'maydi. Tez darajaga ko'tarishda esa ko'pi bilan 600 ta.

</details>
