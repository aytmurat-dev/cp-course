---
summary: "Ikki son va massivning EKUB hamda EKUK ini Evklid algoritmi bilan O(log) vaqtda, to'lib ketishsiz topish."
prerequisites: [primes]
---

## Kirish

Bekatdan soat 8:00 da ikki avtobus birga jo'naydi. Birinchisi har 12 daqiqada, ikkinchisi har 18 daqiqada qatnaydi. Ular yana qachon birga jo'naydi? 36 daqiqadan keyin: 36 soni 12 ga ham, 18 ga ham bo'linadi.

Yana bir savol: $18\times12$ o'lchamli taxtani bir xil kvadratlarga qoldiqsiz kesmoqchimiz. Kvadrat eng ko'pi bilan qancha katta bo'ladi?

Bu darsda ikkala savolga ham javob topishni o'rganasiz. Sonlar $10^9$ gacha bo'lsa ham, bir necha o'nta amal yetadi.

## Muammo

"Tub sonlar" darsidagi $d\mid a$ belgisini eslang: $a$ soni $d$ ga qoldiqsiz bo'linadi.

- $d\mid a$ va $d\mid b$ bo'lsa, $d$ soni $a$ va $b$ ning **umumiy bo'luvchisi (common divisor)** deyiladi. 12 va 18 da ular 1, 2, 3, 6.
- Ularning eng kattasi — **EKUB, eng katta umumiy bo'luvchi (greatest common divisor, gcd)**. Yozilishi: $\gcd(12,18)=6$.
- $a\mid m$ bo'lsa, $m$ soni $a$ ning **karralisi (multiple)** deyiladi. 12 ning karralilari 12, 24, 36, …
- Ikkala songa ham karrali eng kichik musbat son — **EKUK, eng kichik umumiy karrali (least common multiple, lcm)**. Yozilishi: $\operatorname{lcm}(12,18)=36$.

$n$ ta musbat butun son berilgan. Hammasining EKUB va EKUK ini toping.

- **Kirish:** birinchi qatorda $n$, ikkinchi qatorda $a_1,a_2,\dots,a_n$.
- **Chiqish:** birinchi qatorda EKUB, ikkinchi qatorda EKUK.
- **Cheklovlar:** $1\le n\le10^5$, $1\le a_i\le10^9$. EKUK $10^{18}$ dan oshmasligi kafolatlanadi.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3
12 18 30
```

Chiqish:

```text
6
180
```

6 soni uchala sonni ham bo'ladi. 180 esa uchalasiga bo'linadi: $180=12\cdot15=18\cdot10=30\cdot6$.

Ikki sonning EKUB i uchun eng sodda usul — kichik sondan pastga qarab sinash:

```cpp
long long d = min(a, b);
while (a % d != 0 || b % d != 0) d--;
// d — EKUB
```

$a=10^9$, $b=10^9-1$ da EKUB 1 ga teng. Sikl deyarli $10^9$ marta aylanadi va bu 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? $18$ ni 12 ga bo'lsak, 6 qoldi. Sodda usul bu qoldiqqa qaramaydi. U 12 yaramaganini bilib, 11, 10, 9 ni sinashga o'tadi.

## G'oya

### Taxtadan kvadratlar kesamiz

$18\times12$ taxtadan eng katta kvadratni — $12\times12$ ni kesib olamiz. O'ng tomonda $6\times12$ bo'lak qoladi. Undan ikkita $6\times6$ kvadrat chiqadi:

```text
+-----------+-----+
|           | 6x6 |
|   12x12   +-----+
|           | 6x6 |
+-----------+-----+
```

Hech narsa ortib qolmadi. Butun taxta tomoni 6 bo'lgan kvadratlarga bo'linadi, demak javob 6.

Har bir kesishda katta sondan kichigini ayirdik. Bir xil sonni ketma-ket ayirish o'rniga birdaniga qoldiqni olish mumkin. $a$ ni $b$ ga bo'lgandagi qoldiqni $a\bmod b$ deb yozamiz, C++ da bu `a % b`.

Namunaning hammasini shunday yechamiz. Avval 12 va 18 ning EKUB ini topamiz. Keyin chiqqan 6 bilan 30 ning EKUB ini topamiz:

| № | $a$ | $b$ | $a\bmod b$ | Izoh |
|---|---|---|---|---|
| 1 | $18$ | $12$ | $6$ | 6 qoldi |
| 2 | $12$ | $6$ | $0$ | qoldiq yo'q |
| 3 | $6$ | $0$ | — | javob 6 |
| 4 | $30$ | $6$ | $0$ | qoldiq yo'q |
| 5 | $6$ | $0$ | — | javob 6 |

Har qadamda katta son ketadi, uning o'rniga qoldiq keladi. $b=0$ bo'lganda $a$ — javob.

**$a$ ni $a\bmod b$ ga almashtirsak, umumiy bo'luvchilar o'zgarmaydi, sonlar esa tez kichrayadi.**

### Evklid algoritmi

Bu usul **Evklid algoritmi (Euclidean algorithm)** deyiladi:

$$
\begin{aligned}
\gcd(a,b)&=\gcd(b,\;a\bmod b),\\
\gcd(a,0)&=a.
\end{aligned}
$$

1. $b=0$ bo'lsa, javob $a$.
2. Aks holda $r=a\bmod b$ ni hisoblaymiz.
3. $a$ ga $b$ ni, $b$ ga $r$ ni yozamiz va 1-qadamga qaytamiz.

Masalan, $\gcd(18,12)=\gcd(12,6)=\gcd(6,0)=6$.

### EKUK ni qanday topamiz?

Kichik sonlarda EKUB va EKUK ni yonma-yon yozamiz:

| $a$ | $b$ | $\gcd$ | $\operatorname{lcm}$ | $a\cdot b$ |
|---|---|---|---|---|
| $4$ | $6$ | $2$ | $12$ | $24$ |
| $5$ | $7$ | $1$ | $35$ | $35$ |
| $12$ | $18$ | $6$ | $36$ | $216$ |

Har bir qatorda $\gcd\cdot\operatorname{lcm}=a\cdot b$. Sababi shunday: $12=6\cdot2$, $18=6\cdot3$. $12\cdot18$ ko'paytmada umumiy qism 6 ikki marta qatnashadi, eng kichik umumiy karralida esa bir marta yetadi: $6\cdot2\cdot3=36$. Demak,

$$
\operatorname{lcm}(a,b)=\frac{a}{\gcd(a,b)}\cdot b.
$$

> [!IMPORTANT]
> Avval bo'lamiz, keyin ko'paytiramiz. Shunda EKUK dan katta oraliq son chiqmaydi.

Massivda sonlarni birma-bir qo'shib boramiz. `g` — shu paytgacha ko'rilgan sonlar EKUB i, `l` — EKUK i.

> [!NOTE]
> To'xtang va o'ylang: birinchi son o'qilishidan oldin `g` va `l` nechaga teng bo'lishi kerak?

<details>
<summary>Javobni ko'rish</summary>

`g = 0`: algoritmga ko'ra $\gcd(0,x)=\gcd(x,0)=x$. `l = 1`: $\operatorname{lcm}(1,x)=x$. `g = 1` desak, javob doim 1 chiqardi. `l = 0` desak, doim 0.

</details>

Shuning uchun `g` ni 0 dan, `l` ni 1 dan boshlaymiz.

### Nega bu to'g'ri?

$18=12+6$. 12 ni ham, 6 ni ham bo'ladigan son ularning yig'indisi 18 ni ham bo'ladi. Aksincha, 18 va 12 ni bo'ladigan son ularning ayirmasi 6 ni ham bo'ladi. Demak, $(18,12)$ va $(12,6)$ juftlarining umumiy bo'luvchilari bir xil. Bu har qadamda saqlanadi.

$b$ har safar kamayadi, chunki qoldiq bo'luvchidan kichik. Shuning uchun u albatta 0 ga yetadi.

<details>
<summary>To'liq isbot</summary>

$a=qb+r$, $r=a\bmod b$. $d\mid a$ va $d\mid b$ bo'lsa, $d\mid a-qb=r$. $d\mid b$ va $d\mid r$ bo'lsa, $d\mid qb+r=a$. Ikkala juftning umumiy bo'luvchilari bir xil, eng kattasi ham.

Oxirgi $(g,0)$ juftida ular $g$ ning bo'luvchilaridir. Demak, har bir umumiy bo'luvchi EKUB ni bo'ladi. Shu sababli $\gcd(a_1,a_2,a_3)=\gcd(\gcd(a_1,a_2),a_3)$.

Tezlik: $a\ge b$ da $a\bmod b<a/2$. $b\le a/2$ bo'lsa, qoldiq $b$ dan kichik. $b>a/2$ bo'lsa, qoldiq $a-b<a/2$. Demak, har ikki qadamda son kamida ikki baravar kichrayadi.

</details>

## Amalga oshirish

Jadvaldagi `a` va `b` ustunlari kodda ham shu nomda, qoldiq — `r`.

```cpp
#include <bits/stdc++.h>
using namespace std;

long long euclid(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;

    long long g = 0, l = 1;   // gcd(0, x) = x, lcm(1, x) = x
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        g = euclid(g, x);
        l = l / euclid(l, x) * x;   // avval bo'lamiz
    }

    cout << g << '\n' << l << '\n';
    return 0;
}
```

- Sonlarni oldindan tartiblash shart emas. $a<b$ bo'lsa, birinchi qadam ularni almashtiradi: `12 % 18` — 12, juft $(18,12)$ ga aylanadi.
- `l` hech qachon oxirgi EKUK dan oshmaydi, demak $10^{18}$ ham `long long` ga sig'adi.
- Massivni saqlamaymiz: har bir son o'qilishi bilan ishlatiladi.

> [!TIP]
> C++17 da tayyor `gcd(a, b)` va `lcm(a, b)` funksiyalari bor. Ikkala songa ham bir xil tur bering, masalan `long long`. Natija turga sig'masa, `lcm` ham noto'g'ri javob beradi.

## Misol

Kattaroq sonlar: `euclid(1071, 462)`.

| № | `a` | `b` | `r` | Bo'lish |
|---|---|---|---|---|
| 1 | $1071$ | $462$ | $147$ | $2\cdot462+147$ |
| 2 | $462$ | $147$ | $21$ | $3\cdot147+21$ |
| 3 | ? | ? | ? | ? |
| 4 | ? | ? | ? | ? |

Oxirgi ikki qatorni o'zingiz to'ldiring. EKUB qancha? Shu ikki sonning EKUK i-chi?

<details>
<summary>Tekshirish</summary>

| № | `a` | `b` | `r` | Bo'lish |
|---|---|---|---|---|
| 3 | $147$ | $21$ | $0$ | $7\cdot21+0$ |
| 4 | $21$ | $0$ | — | sikl tugadi |

EKUB 21. EKUK: $1071/21\cdot462=51\cdot462=23\,562$.

</details>

Endi asosiy siklni $[8,12,9]$ massivida ko'ramiz. Bu yerda uchala sonning umumiy bo'luvchisi faqat 1:

| `x` | `g` | `euclid(l, x)` | `l` |
|---|---|---|---|
| — | $0$ | — | $1$ |
| 8 | $8$ | $1$ | $1/1\cdot8=8$ |
| 12 | $4$ | $4$ | $8/4\cdot12=24$ |
| 9 | $1$ | $3$ | $24/3\cdot9=72$ |

Dastur 1 va 72 ni chiqaradi. `g` 1 ga tushgach, endi o'zgarmaydi: 1 dan kichik umumiy bo'luvchi yo'q. `l` esa faqat o'sadi yoki o'z joyida qoladi.

Chegaraviy holat — $n=1$. Unda EKUB ham, EKUK ham o'sha yagona sonning o'zi.

## Murakkablik

Har ikki qadamda son kamida ikki baravar kichrayadi. Shuning uchun `euclid(a, b)` vaqti **$O(\log\min(a,b))$**. $10^9$ gacha sonlarda qadamlar 43 tadan oshmaydi. Sodda usulda $10^9$ ta edi.

Har bir son uchun `euclid` ikki marta chaqiriladi. Jami $O(n\log A)$, bunda $A$ — eng katta element. $n=10^5$ da bu ko'pi bilan $10^7$ ga yaqin amal. Qo'shimcha xotira $O(1)$.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `euclid` tayyor, `a` massivi 1 dan indekslangan.

### Bitta elementsiz EKUB

"Massivdan bitta elementni o'chirib, qolganlarining EKUB ini eng katta qiling. $n\le10^5$."

"Prefiks yig'indi" darsidagi g'oyani olamiz, faqat yig'indi o'rnida EKUB turadi. `pre[i]` — birinchi $i$ ta elementniki, `suf[i]` — $i$-dan oxirigacha. $a_i$ siz qolgan EKUB shu ikkitasidan yig'iladi:

```cpp
vector<long long> pre(n + 2, 0), suf(n + 2, 0);
for (int i = 1; i <= n; i++) pre[i] = euclid(pre[i - 1], a[i]);
for (int i = n; i >= 1; i--) suf[i] = euclid(suf[i + 1], a[i]);

long long best = 0;
for (int i = 1; i <= n; i++)
    best = max(best, euclid(pre[i - 1], suf[i + 1]));   // a[i] siz
```

$[12,18,7,30]$ da 7 ni o'chiramiz: $\gcd(6,30)=6$.

### Farqlarning EKUB i

"$q$ ta so'rov: har birida $x$ beriladi, $\gcd(a_1+x,\dots,a_n+x)$ ni toping."

Ikki son o'rniga bittasini va ularning farqini olish mumkin. $(a_i+x)-(a_1+x)=a_i-a_1$ esa $x$ ga bog'liq emas. Farqlar EKUB ini bir marta hisoblaymiz:

```cpp
long long D = 0;
for (int i = 2; i <= n; i++) D = euclid(D, abs(a[i] - a[1]));
// har bir so'rovda:
long long ans = euclid(a[1] + x, D);
```

$[1,25,121,169]$ da `D = 24`. $x=7$ da javob $\gcd(8,24)=8$.

### Kengaytirilgan Evklid algoritmi

"$ax+by=\gcd(a,b)$ bo'ladigan butun $x$ va $y$ ni toping."

Bu usul **kengaytirilgan Evklid algoritmi (extended Euclidean algorithm)** deyiladi. Rekursiya $(b,\;a\bmod b)$ uchun javobni beradi, undan $(a,b)$ nikini yig'amiz. Funksiya $(x,y)$ ni "Ikki ko'rsatkich" darsidagi `pair` bilan qaytaradi:

```cpp
pair<long long, long long> extEuclid(long long a, long long b) {
    if (b == 0) return {1, 0};              // a * 1 + 0 * 0 = a
    pair<long long, long long> p = extEuclid(b, a % b);
    return {p.second, p.first - a / b * p.second};
}
```

1071 va 462 da $x=-3$, $y=7$: $1071\cdot(-3)+462\cdot7=21$. Tenglikning o'ng tomonida 21 o'rniga 42 tursa, $x$ va $y$ ni 2 ga ko'paytiramiz. 21 ga bo'linmaydigan son esa hech qachon chiqmaydi.

## Ko'p uchraydigan xatolar

### Avval ko'paytirib, keyin bo'lish

`a * b / gcd(a, b)` yozilsa, ko'paytma turga sig'may qolishi mumkin. Qarshi misol: `int` turida $a=b=100\,000$. Javob $100\,000$, lekin odatda $14\,100$ chiqadi. Tuzatish: `a / gcd(a, b) * b`.

### EKUB ni 1 dan boshlash

`g = 1` bo'lsa, natija doim 1. Namunada 6 o'rniga 1 chiqadi. Tuzatish: `g = 0`.

### Manfiy sonlar

C++ da `-18 % 12` — $-6$. Shu sababli `euclid(12, -18)` ham $-6$ qaytaradi, EKUB esa 6. Tuzatish: avval `abs` oling.

### EKUK chegarasini tekshirmaslik

> [!WARNING]
> EKUK juda tez o'sadi. 1 dan 43 gacha sonlarning EKUK i taxminan $9{,}4\cdot10^{18}$, bu `long long` ga sig'maydi. Shartda kafolat bo'lmasa, avval `l / g > LIMIT / x` ni tekshiring. Bu yerda `g` — `euclid(l, x)`, `LIMIT` — ruxsat etilgan eng katta son.

## Xulosa

- $\gcd(a,b)=\gcd(b,\;a\bmod b)$, $\gcd(a,0)=a$.
- Bu almashtirishda umumiy bo'luvchilar o'zgarmaydi, qadamlar esa bir necha o'nta.
- EKUK: `a / gcd(a, b) * b` — avval bo'lish.
- Massivda `g = 0` va `l = 1` dan boshlaymiz.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "teng bo'laklarga", "eng katta kvadrat", "kasrni qisqartiring" | EKUB |
| "yana qachon birga", "hammasiga bo'linadigan eng kichik son" | EKUK |
| "bitta elementni o'chirib, EKUB ni oshiring" | chapdan va o'ngdan yig'ilgan EKUB lar |
| hamma songa bir xil $x$ qo'shiladi | farqlarning EKUB i |
| "$ax+by=c$ butun yechimi bormi?" | $c$ soni $\gcd(a,b)$ ga bo'linishini tekshiring |

**Ishlamaydi:** $l$ dan $r$ gacha EKUB ni ikki prefiksdan topib bo'lmaydi. Yig'indidan keraksiz qismni ayirish mumkin edi, EKUB da bunday amal yo'q. Bunga kursning keyingi qismlaridagi ma'lumot tuzilmalari kerak.

**Adashtirmang:** barcha umumiy bo'luvchilar kerak bo'lsa, avval EKUB ni toping. Keyin uning bo'luvchilarini "Tub sonlar" darsidagi usul bilan chiqaring.

Keyingi darsda qoldiqlar bilan hisoblashni va katta darajalarni tez topishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Umumiy bo'luvchi | Common divisor | Ikkala sonni ham qoldiqsiz bo'ladigan son. |
| EKUB | Greatest common divisor (gcd) | Eng katta umumiy bo'luvchi. |
| Karrali | Multiple | Berilgan songa qoldiqsiz bo'linadigan son. |
| EKUK | Least common multiple (lcm) | Eng kichik musbat umumiy karrali. |
| Evklid algoritmi | Euclidean algorithm | $(a,b)$ ni $(b,\;a\bmod b)$ ga almashtirib, EKUB ni topish. |
| Kengaytirilgan Evklid algoritmi | Extended Euclidean algorithm | $ax+by=\gcd(a,b)$ tenglikdagi $x$ va $y$ ni ham topish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $\gcd(84,36)$ va $\operatorname{lcm}(84,36)$.
2. `euclid(5, 15)` qaysi juftlardan o'tadi?
3. Xato qayerda? $l=6\cdot10^{17}$, $x=10^9$, dastur `l * x / euclid(l, x)` ni hisoblaydi.
4. Bu yerda shu usul ishlaydimi? Uzunligi 84 va 36 sm bo'lgan ikki tasmani bir xil, eng uzun bo'laklarga qoldiqsiz kesish kerak. Jami nechta bo'lak chiqadi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $(84,36)\to(36,12)\to(12,0)$, EKUB 12. EKUK: $84/12\cdot36=252$.
2. $(5,15)\to(15,5)\to(5,0)$, javob 5.
3. $l\cdot x=6\cdot10^{26}$ `long long` ga sig'maydi. Avval bo'lsak, $\gcd=10^9$ va javob $6\cdot10^{17}$ to'g'ri chiqadi.
4. Ha. Bo'lak uzunligi $\gcd(84,36)=12$ sm, jami $7+3=10$ ta bo'lak.

</details>
