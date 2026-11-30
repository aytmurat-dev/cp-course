---
summary: "Oraliqdagi barcha elementlarga son qo'shish amalini O(1) da bajarish va oxirida prefiks yig'indi bilan natijani tiklash."
prerequisites: [prefix-sums]
---

## Kirish

Sinfda 6 ta o'quvchi bor, har biri boshida 0 ball bilan boshlaydi. O'qituvchi kun bo'yi shunday e'lonlar qiladi: "2-dan 4-gacha bo'lgan o'quvchilarga 3 ball qo'shilsin", "1-dan 3-gachasidan 1 ball ayirilsin". Kun oxirida har bir o'quvchining balli kerak. Har e'londa ro'yxatdagi o'quvchilarni birma-bir yangilash mumkin, lekin e'lonlar va o'quvchilar minglab bo'lsa, bu juda sekin. Bu darsda har bir e'lonni faqat **ikki katakni** o'zgartirib yozishni, oxirida esa barcha natijani bitta o'tishda tiklashni o'rganasiz.

## Muammo

$n$ ta butun sondan iborat $a_1,a_2,\dots,a_n$ massiv berilgan. Keyin $q$ ta amal keladi: har birida $l$, $r$ va $x$ beriladi — $a_l,a_{l+1},\dots,a_r$ elementlarning har biriga $x$ qo'shiladi. Barcha amallardan keyin massivning yakuniy ko'rinishini chiqarish kerak. Oraliqning hamma elementini bir xil miqdorga o'zgartiradigan bunday amal **oraliqqa qo'shish (range update)** deyiladi.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $n$ ta son, keyingi $q$ ta qatorda $l$, $r$, $x$.
- **Chiqish:** bitta qatorda yakuniy massivning $n$ ta elementi.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $|a_i|,|x|\le10^9$, $1\le l\le r\le n$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 3
0 0 0 0 0 0
2 4 3
3 6 2
1 3 -1
```

Chiqish:

```text
-1 2 4 5 2 2
```

Masalan, 3-element uchala amalga ham tushadi: $3+2-1=4$. 6-element faqat ikkinchi amalga tushadi: $2$.

Eng sodda usul — har bir amalda $l$ dan $r$ gacha sikl bilan qo'shish. Bitta amal eng yomon holatda $n$ ta qo'shish, jami $nq=4\cdot10^{10}$ ta amal. "Prefiks yig'indi" darsidagi so'rovlar kabi, bu ham vaqtga sig'maydi.

## G'oya

### Qiymatlarni emas, farqlarni yozamiz

Massivning o'zi o'rniga **qo'shni elementlar orasidagi farqni** saqlaymiz:

$$
d_i=a_i-a_{i-1},\qquad a_0=0.
$$

$d$ massivi **farqlar massivi (difference array)** deyiladi. Masalan:

| $i$ | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| $a_i$ | 4 | 4 | 7 | 7 | 2 |
| $d_i$ | 4 | 0 | 3 | 0 | −5 |

$d$ dan $a$ ni qayta tiklash oson: $a_i=d_1+d_2+\dots+d_i$, ya'ni **$a$ — bu $d$ ning prefiks yig'indisi**. Haqiqatan, $d_1+\dots+d_i=(a_1-a_0)+(a_2-a_1)+\dots+(a_i-a_{i-1})$ yig'indisida qo'shni hadlar qisqarib, faqat $a_i-a_0=a_i$ qoladi.

### Oraliqqa qo'shish — ikki katak

Yuqoridagi massivning 2–4-elementlariga 10 qo'shamiz:

| $i$ | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| yangi $a_i$ | 4 | **14** | **17** | **17** | 2 |
| yangi $d_i$ | 4 | **10** | 3 | 0 | **−15** |

Farqlarning faqat ikkitasi o'zgardi:

- $d_2$: oraliq boshlanadigan joyda $a_2$ oshdi, $a_1$ esa yo'q — farq $10$ ga oshdi.
- $d_3$, $d_4$: ikkala qo'shni element ham bir xil oshdi — farqi o'zgarmadi.
- $d_5$: $a_4$ oshdi, $a_5$ esa yo'q — farq $10$ ga kamaydi.

Demak, $[l,r]$ oraliqqa $x$ qo'shish uchun ikki amal yetarli:

$$
d_l\mathrel{+}=x,\qquad d_{r+1}\mathrel{-}=x.
$$

**Oraliq boshida "zinapoya" $x$ ga ko'tariladi, oraliqdan keyin yana $x$ ga tushadi.** Prefiks yig'indi olganda $+x$ $l$-elementdan boshlab hammasiga tarqaladi, $-x$ esa $r+1$-elementdan boshlab uni bekor qiladi.

> [!NOTE]
> To'xtang va o'ylang: $r=n$ bo'lsa, $d_{n+1}$ ga murojaat qilinadi. Bu katak massivda bo'lishi kerakmi?

Ha, uni ham ajratib qo'yamiz: massiv $n+2$ uzunlikda bo'lsa, $d_{n+1}$ ga yozish xavfsiz. Bu katak natijaga ta'sir qilmaydi, chunki biz faqat $a_1,\dots,a_n$ ni tiklaymiz.

### Ish tartibi

1. Boshlang'ich massivdan $d$ ni tuzamiz: $d_i=a_i-a_{i-1}$.
2. Har bir amal uchun $d_l\mathrel{+}=x$, $d_{r+1}\mathrel{-}=x$.
3. Barcha amallardan keyin $d$ ning prefiks yig'indisini olib, yakuniy $a$ ni chiqaramiz.

Bu usul amallar **avval hammasi bajarilib, natija oxirida bir marta so'ralganda** ishlaydi. Amallar orasida qiymat so'ralsa, nima bo'lishini "Ko'p uchraydigan xatolar" bo'limida ko'ramiz.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;

    // d[i] = a[i] - a[i-1]; d[n+1] — oraliq oxirdan chiqqanda yoziladigan zaxira katak.
    vector<long long> d(n + 2, 0);
    long long prev = 0;
    for (int i = 1; i <= n; i++) {
        long long value;
        cin >> value;
        d[i] = value - prev;
        prev = value;
    }

    // Har bir amal — ikki katak.
    for (int i = 0; i < q; i++) {
        int l, r;
        long long x;
        cin >> l >> r >> x;
        d[l] += x;
        d[r + 1] -= x;
    }

    // Prefiks yig'indi yakuniy qiymatlarni beradi.
    long long current = 0;
    for (int i = 1; i <= n; i++) {
        current += d[i];
        cout << current << (i == n ? '\n' : ' ');
    }

    return 0;
}
```

- `d` massivi $n+2$ uzunlikda: 0-katak ishlatilmaydi, $n+1$-katak $r=n$ holati uchun.
- `long long` kerak: bitta element $10^9+2\cdot10^5\cdot10^9\approx2\cdot10^{14}$ gacha o'zgarishi mumkin.
- Yakuniy qiymatlarni alohida massivga yozmadik: prefiks yig'indini hisoblab borib, darhol chiqaryapmiz.

## Misol

Kirishdagi misolni kuzatamiz. Boshlang'ich massiv nollardan iborat, shuning uchun $d$ ham nollardan boshlanadi.

| Amal | $d_1$ | $d_2$ | $d_3$ | $d_4$ | $d_5$ | $d_6$ | $d_7$ |
|---|---|---|---|---|---|---|---|
| Boshi | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| $(2,4,+3)$ | 0 | 3 | 0 | 0 | −3 | 0 | 0 |
| $(3,6,+2)$ | 0 | 3 | 2 | 0 | −3 | 0 | −2 |
| $(1,3,-1)$ | −1 | 3 | 2 | 1 | −3 | 0 | −2 |

Har bir amal jadvalda faqat ikki katakni o'zgartirdi. Uchinchi amalda $x=-1$, shuning uchun $d_4$ ga $-(-1)=+1$ qo'shildi.

Endi prefiks yig'indini olamiz ($d_7$ hisobga kirmaydi):

| $i$ | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| $d_i$ | −1 | 3 | 2 | 1 | −3 | 0 |
| $a_i$ | −1 | 2 | 4 | 5 | 2 | 2 |

Natija kutilgan javob bilan mos keldi. Tekshirish uchun 4-elementni qo'lda hisoblaymiz: u faqat birinchi va ikkinchi amalga tushadi, $3+2=5$.

## Murakkablik

$d$ ni tuzish $O(n)$, har bir amal $O(1)$, oxirgi prefiks yig'indi $O(n)$. Umumiy vaqt **$O(n+q)$**, qo'shimcha xotira $O(n)$.

Bizning chegaralarda bu taxminan $2\cdot10^5$ ta amal va ikki marta massiv bo'ylab o'tish — 40 milliard qo'shishdan juda kam.

Prefiks yig'indi va farqlar massivi bir-birining teskarisi:

| Usul | Tez bajariladigan ish | Sekin bajariladigan ish |
|---|---|---|
| Prefiks yig'indi | oraliq yig'indisini so'rash — $O(1)$ | elementni o'zgartirish — $O(n)$ |
| Farqlar massivi | oraliqqa qo'shish — $O(1)$ | elementni so'rash — $O(n)$ gacha |

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `n` va kerakli massivlar allaqachon o'qib olingan deb hisoblaymiz.

### Kesmalar qoplamini sanash

"Sonlar o'qida $q$ ta $[l,r]$ kesma bor. Har bir $1\dots n$ nuqtani nechta kesma qoplaydi?" Bu — har bir kesmaga $x=1$ qo'shishning o'zi:

```cpp
vector<int> d(n + 2, 0);
// har bir kesma [l, r] uchun:
d[l]++;
d[r + 1]--;

// keyin:
int cover = 0;
for (int i = 1; i <= n; i++) {
    cover += d[i];  // cover — i nuqtani qoplagan kesmalar soni
}
```

Kesmalar soni $q$ dan oshmaydi, shuning uchun bu yerda `int` yetadi. Shu usul bilan "eng ko'p kesma kesishgan nuqta" yoki "hech bir kesma qoplamagan nuqtalar soni" ham topiladi.

### Avval amallar, keyin oraliq so'rovlari

Ba'zi masalalarda avval hamma oraliqqa qo'shish amallari beriladi, keyin esa yakuniy massiv bo'yicha "$[l,r]$ dagi yig'indi" so'raladi. Ikki usulni ketma-ket qo'llaymiz:

1. Farqlar massivi bilan amallarni bajarib, yakuniy $a$ ni tiklaymiz.
2. Yakuniy $a$ dan "Prefiks yig'indi" darsidagi $p$ ni tuzib, so'rovlarga $O(1)$ da javob beramiz.

Ikkalasi ham $O(n)$ tayyorgarlik talab qiladi, jami $O(n+q_1+q_2)$.

### Har bir o'rin necha marta ishlatiladi?

"$q$ ta so'rov oraliq yig'indisini so'raydi; massiv elementlarini qanday tartiblasak, so'rovlar javoblari yig'indisi eng katta bo'ladi?" Avval har bir o'rin nechta so'rovga tushishini farqlar massivi bilan sanaymiz (kesmalar qoplami). Keyin eng ko'p ishlatiladigan o'ringa eng katta elementni qo'yamiz. Bu yerda farqlar massivi tayyor javob emas, balki masalani soddalashtiradigan birinchi qadam.

### Ikki o'lchamga o'tish

To'g'ri to'rtburchakning barcha kataklariga $x$ qo'shish ham shunga o'xshash: bitta katak o'rniga to'rtta burchakka yoziladi. Buni keyingi darsda, 2D prefiks yig'indi bilan birga ko'ramiz.

## Ko'p uchraydigan xatolar

### $d$ massivini $n+1$ uzunlikda yaratish

$r=n$ bo'lganda `d[r + 1]` massivdan tashqariga yoziladi. C++ bunda xato bermasligi ham mumkin, lekin boshqa xotirani buzadi. Massivni $n+2$ uzunlikda yarating.

### Oxirgi prefiks yig'indini unutish

Amallardan keyin `d[i]` — bu $a_i$ emas, farq. Natijani chiqarishdan oldin prefiks yig'indini oling. Kichik misolda tekshiring: bitta amal $(2,3,5)$ dan keyin $d=[0,5,0,-5]$, natija esa $[0,5,5,0]$ bo'lishi kerak.

### Amallar orasida qiymat so'rash

Farqlar massivida bitta elementni bilish uchun prefiks yig'indi kerak — bu $O(n)$. Agar amallar va so'rovlar aralash kelsa ("qo'sh", "so'ra", "qo'sh", "so'ra"…), har so'rovda $O(n)$ sarflanib, yana $O(nq)$ ga qaytamiz.

> [!WARNING]
> Farqlar massivi "avval barcha o'zgarishlar, oxirida natija" bo'lgan masalalar uchun. Aralash amal va so'rovlar uchun kursning keyingi qismlarida maxsus ma'lumot tuzilmalari o'tiladi.

### Boshlang'ich massivni hisobga olmaslik

Agar boshlang'ich qiymatlar nol bo'lmasa, $d$ ni nollar bilan boshlash xato. Yoki $d_i=a_i-a_{i-1}$ dan boshlang, yoki amallarni alohida nolli massivda yig'ib, oxirida boshlang'ich $a_i$ ga qo'shing.

## Xulosa

- Farqlar massivi: $d_i=a_i-a_{i-1}$, $a$ esa $d$ ning prefiks yig'indisi.
- $[l,r]$ oraliqqa $x$ qo'shish: `d[l] += x`, `d[r + 1] -= x` — $O(1)$.
- Barcha amallardan keyin bitta prefiks yig'indi bilan yakuniy massiv $O(n)$ da tiklanadi.
- Massivni $n+2$ uzunlikda va yetarli turda (ko'pincha `long long`) yarating.
- Har bir nuqtani nechta kesma qoplashini sanash — shu usulning eng ko'p uchraydigan qo'llanilishi.

**Qachon kerak?** Ko'p marta "oraliqqa qo'sh" amali bajariladi va natija faqat oxirida kerak. Keyingi darsda prefiks yig'indini jadvallarga — ikki o'lchamga olib o'tamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Farqlar massivi | Difference array | Qo'shni elementlar farqi $d_i=a_i-a_{i-1}$ ni saqlaydigan massiv. |
| Oraliqqa qo'shish | Range update | $[l,r]$ dagi barcha elementlarni bir xil miqdorga o'zgartirish. |
| Kesmalar qoplami | Interval coverage | Har bir nuqtani nechta kesma o'z ichiga olishi. |
| Oflayn ishlov berish | Offline processing | Avval barcha amallarni yig'ib, natijani oxirida hisoblash. |

### O'zingizni tekshiring

1. $a=[5,5,8,2]$ uchun farqlar massivini yozing.
2. $n=5$, nolli massivga $(1,5,+2)$ va $(2,3,+4)$ amallari qo'llandi. $d_1,\dots,d_6$ va yakuniy massivni toping.
3. Nega `d` massivi $n+1$ emas, $n+2$ uzunlikda olinadi?
4. $10^5$ ta "qo'sh" amali va ularning orasida $10^5$ ta "$i$-elementni ayt" so'rovi aralash kelsa, farqlar massivi bilan nechta amal bajariladi?
5. Sonlar o'qida $[1,3]$, $[2,5]$, $[3,4]$ kesmalari bor. Qaysi nuqtani eng ko'p kesma qoplaydi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $d=[5,0,3,-6]$.
2. $d=[2,4,0,-4,0,-2]$, yakuniy massiv $[2,6,6,2,2]$.
3. $r=n$ bo'lganda `d[n + 1]` ga yoziladi; indekslar 1 dan boshlangani uchun $n+1$-katak kerak, 0-katak esa ishlatilmaydi.
4. Har bir so'rovda prefiks yig'indi $O(n)$, jami taxminan $10^5\cdot n$ — oddiy usuldan yaxshi emas.
5. 3-nuqtani — uchala kesma ham qoplaydi.

</details>
