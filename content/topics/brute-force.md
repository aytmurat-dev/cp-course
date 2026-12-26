---
summary: "Barcha juftliklarni takrorsiz tekshirish va yechimning vaqt hamda xotira sarfini oldindan baholash."
prerequisites: []
---

## Kirish

Stolda to'rtta kartochka yotibdi. Ularga 1, 4, 2 va 3 sonlari yozilgan. Yig'indisi 5 bo'ladigan ikkita kartochkani necha xil tanlash mumkin? To'rtta kartochkada hamma juftlikni qo'lda ko'rib chiqsa bo'ladi. Kartochkalar 5000 ta bo'lsa-chi? 200 000 ta bo'lsa-chi?

Bu darsda hamma juftlikni tekshiradigan dastur yozishni o'rganasiz. Uning vaqtga sig'ish-sig'masligini esa ishga tushirishdan oldin hisoblay olasiz.

## Muammo

$n$ ta butun sondan iborat massiv va $k$ soni berilgan. Yig'indisi $k$ ga teng juftliklar sonini toping. Juftlik — turli o'rinlarda turgan ikki element. Ularning tartibi muhim emas: "1 va 4" bilan "4 va 1" bitta juftlik.

- **Kirish:** birinchi qatorda $n$ va $k$, ikkinchi qatorda massivning $n$ ta elementi.
- **Chiqish:** yig'indisi $k$ ga teng juftliklar soni.
- **Cheklovlar:** $1\le n\le5000$, $-10^9\le a_i\le10^9$, $-2\cdot10^9\le k\le2\cdot10^9$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4 5
1 4 2 3
```

Chiqish:

```text
2
```

Mos juftliklar: $1+4$ va $2+3$.

**Cheklovlar (constraints)** — kirishdagi sonlar qanchalik katta bo'lishi mumkinligi. Usulni aynan ularga qarab tanlaymiz.

Eng sodda usul — har bir elementni qolgan hamma element bilan qo'shib ko'rish:

```cpp
long long count = 0;
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        if (i != j && a[i] + a[j] == k) count++;
// Javob: count / 2
```

Ichki sikl har bir `i` uchun $n$ marta ishlaydi. $n=5000$ da jami $5000\cdot5000=25\,000\,000$ ta qadam bo'ladi.

Vaqt qayerga ketyapti? Bu usul $1+4$ ni ham, $4+1$ ni ham hisoblaydi. Har bir juftlik ikki marta tekshiriladi, ishning yarmi ortiqcha.

## G'oya

### Kartochkalarni birma-bir juftlaymiz

Kartochkalarni qatorga teramiz: 1, 4, 2, 3. Birinchisini olib, o'ngidagi hamma kartochka bilan qo'shamiz. Keyin ikkinchisini olamiz va hokazo.

Jadvalda qator — olingan kartochka, ustun — unga sherik. Katakda ularning yig'indisi turibdi. × — kartochkaning o'zi, unga sherik bo'lolmaydi.

| | $1$ | $4$ | $2$ | $3$ |
|---|---|---|---|---|
| **1** | × | $5$ | $3$ | $4$ |
| **4** | | × | $6$ | $7$ |
| **2** | | | × | $5$ |
| **3** | | | | × |

1. 1 ni olamiz: o'ngida 4, 2 va 3 bor. Uchta yig'indi chiqdi, bittasi 5 ga teng.
2. 4 ni olamiz. Uni 1 bilan qo'shmaymiz: bu juftlikni hozirgina ko'rdik. 2 va 3 qoldi, yig'indilar 6 va 7.
3. 2 ni olamiz. O'ngida faqat 3 bor: $2+3=5$, bu ikkinchi topilgan juftlik.
4. 3 ning o'ngida hech kim yo'q.

Jami $3+2+1=6$ ta juftlikni tekshirdik, 2 tasi mos keldi. Jadvalning pastki yarmi bo'sh qoldi. U yerda xuddi shu yig'indilar teskari tartibda takrorlanardi.

**Har bir elementni faqat o'zidan o'ngdagilar bilan juftlasak, har bir juftlikni aynan bir marta ko'ramiz.**

### To'liq tanlash

Mumkin bo'lgan barcha variantlarni birma-bir tekshirish usuli **to'liq tanlash (brute force)** deyiladi. Bizda variant — ikkita turli o'rin.

O'rinlarni koddagidek 0 dan raqamlaymiz. Juftlikning chapdagi o'rni `i`, o'ngdagisi `j` bo'lsin. Demak, doim $i<j$.

1. `count` ni 0 dan boshlaymiz.
2. `i` ni 0 dan $n-1$ gacha yurgizamiz.
3. Har bir `i` uchun `j` ni $i+1$ dan $n-1$ gacha yurgizamiz.
4. $a_i+a_j=k$ bo'lsa, `count` ni 1 ga oshiramiz.

> [!NOTE]
> To'xtang va o'ylang: $a=[2,2,2]$, $k=4$. To'g'ri javob 3. Ichki siklni $i+1$ dan emas, $i$ dan boshlasak, javob qancha chiqadi?

<details>
<summary>Javobni ko'rish</summary>

6 chiqadi. Uchta haqiqiy juftlikka har bir elementning o'zi bilan "juftligi" qo'shiladi: $2+2=4$ uch marta.

</details>

Demak, `j = i + 1` ikki ishni birdan bajaradi: takrorni ham, elementning o'zi bilan juftlashishini ham yo'qotadi.

### Nega bu to'g'ri?

Istalgan ikki o'rinni olsak, biri chapda, ikkinchisi o'ngda turadi. Masalan, 4 va 3 kartochkalari. `i` chapdagi o'ringa (4 ga) kelganda, `j` o'ngdagiga (3 ga) albatta yetadi. Demak, hech bir juftlik qolib ketmaydi. `j` chapga hech qachon yurmaydi, shuning uchun juftlik ikkinchi marta sanalmaydi.

## Amalga oshirish

Jadval qatori — tashqi sikl (`i`), qatordagi kataklar — ichki sikl (`j`).

> [!NOTE] C++ eslatma: `long long`
> `int` taxminan $2{,}1\cdot10^9$ gacha bo'lgan sonni saqlaydi. `long long` ham butun son turi, lekin taxminan $9\cdot10^{18}$ gacha sig'adi. Musobaqada katta yig'indilar uchun u ko'p kerak bo'ladi.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long k;
    cin >> n >> k;

    vector<long long> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    long long count = 0;
    for (int i = 0; i < n; i++) {
        // Faqat o'ngdagi elementlar: har bir juftlik bir marta.
        for (int j = i + 1; j < n; j++) {
            if (a[i] + a[j] == k) {
                count++;
            }
        }
    }

    cout << count << '\n';
    return 0;
}
```

- `main` boshidagi ikki qator `cin` va `cout` ni tezlashtiradi. Ularni har bir dasturga yozib qo'yamiz.
- Massiv 0 dan indekslangan: oxirgi element `a[n - 1]`, shuning uchun shart `j < n`.
- $n=1$ da ichki sikl biror marta ham ishlamaydi va javob 0 chiqadi. Alohida `if` kerak emas.

## Misol

Endi $n=4$, $k=1$, $a=[2,-1,2,3]$. Bu yerda manfiy son ham, ikkita teng element ham bor.

| № | `i` | `j` | Yig'indi | $\mathtt{count}$ |
|---|---|---|---|---|
| 1 | 0 | 1 | $2+(-1)=1$ | 1 |
| 2 | 0 | 2 | $2+2=4$ | 1 |
| 3 | 0 | 3 | $2+3=5$ | 1 |
| 4 | 1 | 2 | $-1+2=1$ | 2 |
| 5 | ? | ? | ? | ? |
| 6 | ? | ? | ? | ? |

1- va 4-qadamlarda qiymatlar bir xil: 2 va $-1$. Lekin 2 lar turli o'rinlarda turibdi, shuning uchun bular ikki xil juftlik.

Oxirgi ikki qadamni o'zingiz to'ldiring. Dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | `i` | `j` | Yig'indi | $\mathtt{count}$ |
|---|---|---|---|---|
| 5 | 1 | 3 | $-1+3=2$ | 2 |
| 6 | 2 | 3 | $2+3=5$ | 2 |

Dastur 2 chiqaradi.

</details>

## Murakkablik

### Tekshiruvlarni sanaymiz

4 ta elementda $3+2+1=6$ ta juftlik bor edi. $n$ ta elementda ularning soni $\frac{n(n-1)}{2}$. Masalan, $n=4$ da $\frac{4\cdot3}{2}=6$.

| $n$ | Juftliklar soni |
|---|---|
| $4$ | $6$ |
| $1000$ | $499\,500$ |
| $2000$ | $1\,999\,000$ |
| $5000$ | $12\,497\,500$ |
| $200\,000$ | $19\,999\,900\,000$ |

1000 va 2000 qatorlariga qarang: $n$ ikki baravar oshdi, ish esa to'rt baravar. Kirish kattalashganda ish miqdori qanday o'sishi **vaqt murakkabligi (time complexity)** deyiladi.

### Big-O

Aniq formula ko'pincha kerak emas. Bizga o'sish tezligi muhim, shuning uchun:

- eng tez o'sadigan qismni qoldiramiz: $n^2-n$ dan $n^2$ qoladi;
- o'zgarmas ko'paytuvchini tashlaymiz: $\frac{n^2}{2}$ dan $n^2$ qoladi.

Natija $O(n^2)$ deb yoziladi. Bu yozuv **Big-O belgilash (Big-O notation)** deyiladi. U ish miqdori $n^2$ ga nisbatan tezroq o'smasligini bildiradi. $O(n)$ — massivni bir marta ko'rib chiqish. $O(1)$ — ish miqdori $n$ ga bog'liq emas, masalan bitta elementni o'qish.

### Vaqtga sig'adimi?

> [!IMPORTANT]
> Mo'ljal: 1 soniyada taxminan $10^8$ ta sodda amal bajariladi. Bu qo'pol baho: aniq vaqt kompyuterga va sikl ichidagi ishga bog'liq.

$n=5000$ da $1{,}2\cdot10^7$ ta tekshiruv bor — bemalol sig'adi. $n=200\,000$ da esa $2\cdot10^{10}$ ta. Mo'ljal bo'yicha bu 200 soniya, demak boshqa usul kerak.

Quyidagi jadvalda har bir o'sish turi odatda qaysi $n$ gacha yetishi yozilgan:

| Vaqt | $n$ gacha | Amallar |
|---|---|---|
| $O(n)$ | $10^6$ | $10^6$ |
| $O(n\log n)$ | $2\cdot10^5$ | $3{,}5\cdot10^6$ |
| $O(n^2)$ | $5000$ | $2{,}5\cdot10^7$ |
| $O(n^3)$ | $500$ | $1{,}25\cdot10^8$ |
| $O(2^n)$ | $20$ | $1\,048\,576$ |
| $O(n!)$ | $10$ | $3\,628\,800$ |

Jadvalda ikkita yangi belgi bor:

- **Ikkilik logarifm (binary logarithm)**, $\log_2 n$ — 1 hosil bo'lguncha $n$ ni necha marta ikkiga bo'lish kerakligi. $8\to4\to2\to1$ — uch marta, demak $\log_2 8=3$. Big-O da asos yozilmaydi: $\log n$.
- **Faktorial (factorial)**, $n!$ — 1 dan $n$ gacha sonlar ko'paytmasi. $4!=1\cdot2\cdot3\cdot4=24$.

### Xotira

Kirish kattalashganda ishlatiladigan xotira qanday o'sishi **xotira murakkabligi (space complexity)** deyiladi. Biz $n$ ta son saqlaymiz: $O(n)$. Bitta `long long` 8 bayt, 5000 tasi 40 KB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda kirish allaqachon o'qilgan, massivlar `vector<long long>`.

### Ikki xil ro'yxatdan tanlash

"$n$ ta ruchka va $m$ ta daftar narxi berilgan. Bittadan olib, $k$ so'mdan oshmaydigan eng katta xarajatni toping."

Endi `i` va `j` boshqa-boshqa ro'yxatda yuradi. Takror bo'lmaydi, shuning uchun `j` 0 dan boshlanadi. Sanash o'rniga eng yaxshi javobni saqlaymiz:

```cpp
long long best = -1;  // -1: hech narsa sig'madi
for (int i = 0; i < n; i++)
    for (int j = 0; j < m; j++)
        if (pen[i] + book[j] <= k) best = max(best, pen[i] + book[j]);
```

Vaqt $O(nm)$.

### Oxirgisini tanlamay, hisoblab topish

"$n$ so'mni 1, 5 va 10 so'mlik tangalar bilan necha xil yig'ish mumkin?"

Uchala sonni ham tanlash shart emas. 10 va 5 so'mliklar sonini tanlaymiz, qolgan pulni 1 so'mliklar o'zi to'ldiradi:

```cpp
long long ways = 0;
for (int ten = 0; ten * 10 <= n; ten++)
    for (int five = 0; ten * 10 + five * 5 <= n; five++)
        ways++;  // qolgani 1 so'mlik tangalar
```

Bu yerda to'liq tanlash — yechimning bir qadami, ikkinchi qadami esa hisob. $n=10$ da javob 4. Bitta sikl kamaysa, ish keskin qisqaradi.

## Ko'p uchraydigan xatolar

### Ichki siklni 0 dan boshlash

`j = 0` dan boshlansa, har bir juftlik ikki marta sanaladi. Namunada 2 o'rniga 4 chiqadi. $a=[5]$, $k=10$ da esa 0 o'rniga 1: element o'zi bilan juftlashdi. Tuzatish: `j = i + 1`.

### Teng qiymatlarni bitta deb olish

Sonlarni `set` ga solsak, teng elementlar bittaga aylanadi. Qarshi misol: $a=[2,2,2]$, $k=4$. To'g'ri javob 3, `set` bilan esa 0 chiqadi. Tuzatish: qiymatlarni emas, o'rinlarni tanlang.

### Yig'indi `int` ga sig'masligi

Natija son turiga sig'may qolishi **to'lib ketish (overflow)** deyiladi. Dastur bunda to'xtamaydi, noto'g'ri son bilan davom etadi.

> [!WARNING]
> `int` elementlarda `long long s = a[0] + a[1] + a[2];` ham yordam bermaydi: qo'shish avval `int` da bajariladi. Qarshi misol: $a=[10^9,10^9,10^9]$. $3\cdot10^9$ o'rniga odatda $-1294967296$ chiqadi. Tuzatish: elementlarning o'zini `long long` da saqlang.

## Xulosa

- To'liq tanlash hamma variantni birma-bir tekshiradi.
- `j = i + 1` har bir juftlikni aynan bir marta beradi.
- Vaqt — variantlar soni bilan bitta variantni tekshirish xarajatining ko'paytmasi.
- Kod yozishdan oldin eng katta $n$ ni bahoga qo'yib, $10^8$ bilan solishtiring.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "nechta juftlik", $n\le5000$ | ikki sikl, `j = i + 1` dan |
| ikki ro'yxatdan bittadan tanlash, $nm\le10^7$ | ikki sikl, ikkalasi ham 0 dan |
| bir nechta son tanlanadi, lekin oxirgisi qolganlaridan kelib chiqadi | oxirgisini hisoblab toping, bitta sikl kamayadi |
| "bormi?" yoki "eng kattasi", variantlar $10^7$ atrofida | hammasini ko'rib, eng yaxshisini saqlang |

**Ishlamaydi:** variantlar soni $10^8$ dan ancha katta bo'lsa. Masalan, $n=2\cdot10^5$ da barcha juftliklar $2\cdot10^{10}$ ta. Bunda massiv tartibidan yoki oldingi hisoblardan foydalanadigan usullar kerak. Ularni kursning keyingi darslarida o'rganamiz.

Keyingi darsda tanlanadigan elementlar soni oldindan ma'lum bo'lmaydi: ikkita ham, o'nta ham bo'lishi mumkin.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Cheklovlar | Constraints | Kirishdagi sonlarning ruxsat etilgan chegaralari. |
| To'liq tanlash | Brute force | Barcha variantlarni birma-bir tekshirish usuli. |
| Vaqt murakkabligi | Time complexity | Kirish kattalashganda ish miqdorining o'sishi. |
| Big-O belgilash | Big-O notation | O'sishning yuqori chegarasini ko'rsatadigan yozuv, masalan $O(n^2)$. |
| Ikkilik logarifm | Binary logarithm | 2 ni qaysi darajaga ko'tarsak, berilgan son chiqadi; $\log_2 8=3$. |
| Faktorial | Factorial | 1 dan berilgan songacha sonlar ko'paytmasi; $4!=24$. |
| Xotira murakkabligi | Space complexity | Kirish kattalashganda xotira sarfining o'sishi. |
| To'lib ketish | Overflow | Natijaning son turiga sig'may qolishi. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $a=[0,0,0,0]$, $k=0$ bo'lsa, dastur nima chiqaradi?
2. Dasturda avval $n$ qadamli bitta sikl, undan keyin alohida $n^2$ qadamli sikllar bor. Vaqt murakkabligi qanday?
3. Bu yerda shu usul ishlaydimi? $n\le300$, "yig'indisi $k$ ga teng uchlik (uch element) bormi?" $n\le10^5$ bo'lsa-chi?
4. Xato qayerda? "Ichma-ich ikkita sikl bor, demak $O(n^2)$." Tashqi sikl $n$ marta, ichki sikl doim 10 marta ishlaydi.

<details>
<summary>Javoblarni ko'rish</summary>

1. 6: hamma $\frac{4\cdot3}{2}=6$ juftlikning yig'indisi 0.
2. $O(n^2)$. Ketma-ket ishlar qo'shiladi: $n+n^2$, eng tez o'sadigan qismi $n^2$.
3. $n\le300$ da ishlaydi: uchta ichma-ich siklda $\frac{300\cdot299\cdot298}{6}=4\,455\,100$ ta uchlik bor. $n=10^5$ da esa $1{,}7\cdot10^{14}$ ta — sig'maydi.
4. Jami $10n$ qadam, ya'ni $O(n)$. Sikllar sonini emas, qadamlar sonini sanash kerak.

</details>
