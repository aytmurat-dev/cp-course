---
summary: "Sonning tub ekanini tekshirish va barcha bo'luvchilarini juftlab, O(√n) vaqtda topish."
prerequisites: [brute-force]
---

## Kirish

Maktab zaliga 36 ta stul terish kerak. Har bir qatorda stullar soni bir xil bo'lsin. 4 qator 9 tadan, 6 qator 6 tadan, 3 qator 12 tadan — yo'l ko'p. Stullar 37 ta bo'lsa-chi? Endi faqat bitta uzun qator yoki bittadan stulli 37 ta qator chiqadi.

Bu darsda sonning barcha bo'luvchilarini topishni va u 37 kabi "bo'linmas" ekanini tekshirishni o'rganasiz. Son $10^{12}$ bo'lsa ham, dastur tez ishlaydi.

## Muammo

$n$ soni $d$ ga qoldiqsiz bo'linsa, $d$ soni $n$ ning **bo'luvchisi (divisor)** deyiladi. Bu $d\mid n$ deb yoziladi. Masalan, $3\mid12$, lekin 5 soni 12 ning bo'luvchisi emas. C++ da bu shart `n % d == 0`.

Aynan ikkita bo'luvchisi — 1 va o'zi — bor son **tub son (prime number)** deyiladi: 2, 3, 5, 7, 11, 13, … 1 dan katta, lekin tub bo'lmagan son **murakkab son (composite number)** deyiladi: 4, 6, 8, 9, … 1 ning bo'luvchisi bitta, shuning uchun u tub ham, murakkab ham emas.

Musbat butun $n$ berilgan. U tub sonmi? Uning barcha bo'luvchilarini ham toping.

- **Kirish:** bitta butun son $n$.
- **Chiqish:** birinchi qatorda $n$ tub bo'lsa `YES`, aks holda `NO`. Ikkinchi qatorda bo'luvchilar soni. Uchinchi qatorda bo'luvchilar o'sish tartibida.
- **Cheklovlar:** $1\le n\le10^{12}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
36
```

Chiqish:

```text
NO
9
1 2 3 4 6 9 12 18 36
```

36 ning to'qqizta bo'luvchisi bor, demak u murakkab.

Eng sodda usul — 1 dan $n$ gacha har bir sonni tekshirish:

```cpp
for (long long d = 1; d <= n; d++)
    if (n % d == 0) { /* d — bo'luvchi */ }
```

$n=10^{12}$ da bu $10^{12}$ ta bo'lish amali. Soniyasiga $10^8$ ta amal desak, ikki yarim soatdan ko'p vaqt ketadi.

Vaqt qayerga ketyapti? $36=4\cdot9$ ekanini bilsak, 9 ning bo'luvchi ekani ham ma'lum. Sodda usul esa 9 ni qaytadan qidiradi.

## G'oya

### Stullarni qatorlarga teramiz

36 ta stulni 1 qator, 2 qator, 3 qator qilib terib ko'ramiz. Jadvalda $d$ — qatorlar soni, $36/d$ — bitta qatordagi stullar.

| $d$ | $36/d$ | Natija |
|---|---|---|
| $1$ | $36$ | yangi juft |
| $2$ | $18$ | yangi juft |
| $3$ | $12$ | yangi juft |
| $4$ | $9$ | yangi juft |
| $5$ | — | bo'linmaydi |
| $6$ | $6$ | yangi juft |
| $9$ | $4$ | takror |
| $12$ | $3$ | takror |

1. $d=4$ da ikki bo'luvchi birdan topildi: 4 va 9. Zalni yon tomondan qarasak, 4 qator 9 tadan — bu 9 qator 4 tadan.
2. $d$ o'sgan sari qator qisqaradi. $d=6$ da ikkala son tenglashdi.
3. Undan keyin sonlar o'rin almashadi. 9 va 4 jufti bizga $d=4$ da uchragan edi.

Demak, 6 dan keyin tekshirish shart emas. Beshta juftdan hamma bo'luvchi chiqdi: 1, 36, 2, 18, 3, 12, 4, 9 va 6. Oxirgi juftda ikkala son bir xil, shuning uchun 6 bir marta yoziladi.

**Bo'luvchilar juft-juft keladi: $d$ va $n/d$. Har bir juftning kichigi $\sqrt n$ dan oshmaydi.**

37 da ham shunday tekshiramiz. $d=1$ da 1 va 37 jufti bor. 2, 3, 4, 5, 6 ga 37 bo'linmaydi, $7\cdot7=49$ esa 37 dan katta. Boshqa juft yo'q, demak 37 tub.

### Sinab bo'lish

Bo'luvchini kichik sonlarga birma-bir bo'lib qidirish **sinab bo'lish (trial division)** deyiladi. Biz $d\cdot d\le n$ bo'lguncha tekshiramiz.

Barcha bo'luvchilarni topish:

1. $d=1$ dan boshlaymiz.
2. $n$ soni $d$ ga bo'linsa, $d$ ni ham, $n/d$ ni ham yozamiz. Ular teng bo'lsa, bittasini yozamiz.
3. $d$ ni 1 ga oshiramiz. $d\cdot d>n$ bo'lsa, to'xtaymiz.

Tublikni tekshirish bundan ham oson. Bizga 1 va $n$ dan boshqa bitta bo'luvchi topilsa yetadi:

1. $n<2$ bo'lsa, son tub emas.
2. $i=2$ dan boshlab, $i\cdot i\le n$ bo'lguncha tekshiramiz.
3. $n$ soni $i$ ga bo'linsa, u murakkab — darhol to'xtaymiz.
4. Bo'luvchi topilmasa, son tub.

> [!NOTE]
> To'xtang va o'ylang: 97 ni tekshirishda qaysi $i$ lar sinaladi? 91 da-chi?

<details>
<summary>Javobni ko'rish</summary>

$9\cdot9=81\le97$, lekin $10\cdot10=100>97$. Demak, 2 dan 9 gacha sinaymiz. Hech biri bo'lmaydi: 97 tub. 91 da esa $i=7$ da to'xtaymiz, chunki $91=7\cdot13$. U tubga o'xshaydi, aslida murakkab.

</details>

### Nega bu to'g'ri?

Juftdagi ikkala son ham 6 dan katta bo'lsa, ko'paytmasi 36 dan oshib ketadi. Shuning uchun har bir juftda 6 dan oshmaydigan son bor va sikl uni albatta uchratadi. Kattasini esa $n/d$ beradi.

Tublikda ham shu fikr ishlaydi. Son murakkab bo'lsa, uni 1 dan katta ikki songa ko'paytma qilib yozish mumkin. Ulardan kichigi $\sqrt n$ dan oshmaydi. Demak, 2 dan $\sqrt n$ gacha bo'luvchi topilmasa, son tub.

<details>
<summary>To'liq isbot</summary>

$d\mid n$ va $e=n/d$ bo'lsin. $d>\sqrt n$ va $e>\sqrt n$ bo'lsa, $d\cdot e>n$ — ziddiyat. Demak, $\min(d,e)\le\sqrt n$. $d=e$ faqat $n=d^2$ da bo'ladi.

$n$ murakkab bo'lsa, $n=a\cdot b$, $2\le a\le b$. Unda $a\cdot a\le a\cdot b=n$, ya'ni $a$ soni $[2,\sqrt n]$ oraliqda. Sikl $a$ da yoki undan oldin to'xtaydi. $n$ tub bo'lsa, bu oraliqda bo'luvchi yo'q va sikl oxirigacha boradi.

</details>

## Amalga oshirish

Jadvaldagi birinchi ustun kodda `small` ga, ikkinchi ustun `large` ga tushadi.

```cpp
#include <bits/stdc++.h>
using namespace std;

bool isPrime(long long n) {
    if (n < 2) return false;
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

vector<long long> divisors(long long n) {
    vector<long long> small, large;
    for (long long d = 1; d * d <= n; d++) {
        if (n % d == 0) {
            small.push_back(d);
            // d * d == n bo'lsa, juftdagi ikki son teng.
            if (d != n / d) large.push_back(n / d);
        }
    }
    // large kamayish tartibida yig'ilgan.
    reverse(large.begin(), large.end());
    for (long long x : large) small.push_back(x);
    return small;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long n;
    cin >> n;

    if (isPrime(n)) cout << "YES\n";
    else cout << "NO\n";

    vector<long long> d = divisors(n);
    cout << d.size() << '\n';
    for (long long x : d) cout << x << ' ';
    cout << '\n';
    return 0;
}
```

- `n` uchun `long long` kerak: $10^{12}$ soni `int` ga sig'maydi.
- `i` va `d` o'zi $10^6$ dan oshmaydi, lekin `i * i` $10^{12}$ ga yetadi. Shuning uchun ular ham `long long`.
- `small` o'sish tartibida, `large` kamayish tartibida to'ladi. `large` ni teskari aylantirib qo'shsak, `sort` kerak bo'lmaydi.
- `reverse` va `for (long long x : large)` yozuvlari "Ikkilik sonlar" darsidan tanish.

## Misol

$n=20$ da `divisors` siklini kuzatamiz. Bu son butun sonning kvadrati emas, shuning uchun teng juft uchramaydi.

| `d` | `d * d` | `small` | `large` |
|---|---|---|---|
| 1 | $1$ | $1$ | $20$ |
| 2 | $4$ | $1,2$ | $20,10$ |
| 3 | $9$ | $1,2$ | $20,10$ |
| 4 | ? | ? | ? |
| 5 | ? | ? | ? |

$d=3$ da hech narsa qo'shilmadi, chunki `20 % 3` — 2. Oxirgi ikki qatorni o'zingiz to'ldiring. Sikl qaysi `d` da to'xtaydi va dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| `d` | `d * d` | `small` | `large` |
|---|---|---|---|
| 4 | $16$ | $1,2,4$ | $20,10,5$ |
| 5 | $25$ | — | — |

$25>20$, sikl to'xtaydi. `large` teskari aylanadi: $5,10,20$. Dastur `NO`, `6` va `1 2 4 5 10 20` ni chiqaradi.

</details>

Chegaraviy holat — $n=1$. `isPrime` birinchi qatorda `false` qaytaradi. Bo'luvchilar ro'yxatida faqat 1 bo'ladi. Dastur `NO`, `1`, `1` chiqaradi.

## Murakkablik

`divisors` sikli $\sqrt n$ marta aylanadi, `isPrime` esa undan ko'p aylanmaydi. Vaqt **$O(\sqrt n)$**. $n=10^{12}$ da ikkala funksiya birga ko'pi bilan $2\cdot10^6$ ta bo'lish bajaradi. Sodda usulda $10^{12}$ ta edi.

`isPrime` uchun eng og'ir holat — tub son, chunki u erta to'xtamaydi. $10^{12}$ dan kichik eng katta tub son $999\,999\,999\,989$. Unda $999\,998$ ta tekshiruv bo'ladi. Juft sonda esa bitta tekshiruv yetadi.

Xotira bo'luvchilar soniga teng. $10^{12}$ gacha sonlarda ko'pi bilan $6720$ ta bo'luvchi bor, bu juda kam joy.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `n` allaqachon o'qilgan.

### Bo'luvchilar soni va yig'indisi

"$n$ ning nechta bo'luvchisi bor? Ularning yig'indisi qancha?"

Ro'yxat kerak emas. Juft topilishi bilan uni hisobga qo'shamiz:

```cpp
long long cnt = 0, sum = 0;
for (long long d = 1; d * d <= n; d++) {
    if (n % d != 0) continue;
    cnt++;
    sum += d;
    if (d != n / d) {
        cnt++;
        sum += n / d;
    }
}
```

36 da `cnt = 9`, `sum = 91`.

Har bir juft `cnt` ga 2 qo'shadi. Faqat teng juft 1 qo'shadi. Teng juft bo'lishi uchun $n$ biror butun sonning kvadrati bo'lishi kerak. Bunday son **to'liq kvadrat (perfect square)** deyiladi: 1, 4, 9, 16, 25, 36, … Demak, bo'luvchilar soni faqat to'liq kvadratda toq bo'ladi: 36 da 9 ta, 12 da 6 ta.

### Eng kichik bo'luvchi har doim tub

"$n\ge2$ berilgan. Uning 1 dan katta eng kichik bo'luvchisini toping."

`isPrime` aynan shu bo'luvchida to'xtaydi. Endi `false` o'rniga uning o'zini qaytaramiz:

```cpp
long long smallestDivisor(long long n) {   // n >= 2
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) return i;
    }
    return n;   // bo'luvchi topilmadi: n tub
}
```

91 da 7, 97 da 97, 36 da 2 qaytadi. Topilgan son doim tub. Aks holda uning o'zidan kichik bo'luvchisi bo'lardi va u $n$ ni ham bo'lardi. Sikl esa o'sha kichik sonda oldinroq to'xtardi.

### Qoldiq berilgan, bo'luvchi noma'lum

"$n$ ni $d$ ga bo'lganda qoldiq $r$ chiqdi, $0\le r<n$. Nechta $d$ mos keladi?"

Bu yerda bo'luvchilarni topish — yechimning bir qadami. $n$ dan $r$ ni ayirsak, natija $d$ ga qoldiqsiz bo'linadi. Qoldiq esa doim $d$ dan kichik. Demak, $n-r$ ning $r$ dan katta bo'luvchilarini sanaymiz:

```cpp
long long answer = 0;
for (long long d : divisors(n - r)) {
    if (d > r) answer++;
}
```

$n=20$, $r=2$ da 18 ning bo'luvchilari 1, 2, 3, 6, 9, 18. 2 dan kattalari to'rtta: 3, 6, 9, 18.

## Ko'p uchraydigan xatolar

### 1 ni tub deb hisoblash

`if (n < 2) return false;` yozilmasa, $n=1$ da sikl aylanmaydi va `true` qaytadi. Dastur 1 uchun `YES` chiqaradi. Tuzatish: shu holatni birinchi qatorda tekshiring.

### Oxirgi sonni o'tkazib yuborish

`i * i < n` yozilsa, $i=\sqrt n$ tekshirilmay qoladi. Qarshi misol: $n=49$. $i=7$ sinalmaydi va 49 "tub" bo'lib chiqadi. Tuzatish: `i * i <= n`.

### Bitta bo'luvchini ikki marta yozish

`d != n / d` tekshiruvi bo'lmasa, 36 da 6 ikki marta yoziladi va 9 o'rniga 10 ta bo'luvchi chiqadi. Tuzatish: juftdagi sonlar tengligini tekshiring.

### `int` sanagich

> [!WARNING]
> `for (int i = 2; i * i <= n; i++)` kichik sonlarda to'g'ri ishlaydi. Lekin `i = 46341` da `i * i` — $2\,147\,488\,281$, u `int` ga sig'maydi. To'lib ketishdan keyin natijani oldindan aytib bo'lmaydi. $n=999\,999\,999\,989$ da sikl juda uzoq ishlashi mumkin. Tuzatish: sanagichni ham `long long` qiling.

## Xulosa

- $d$ soni $n$ ning bo'luvchisi bo'lsa, $n/d$ ham bo'luvchi.
- Har bir juftning kichigi $\sqrt n$ dan oshmaydi, shuning uchun `d * d <= n` gacha tekshirish yetadi.
- Tub sonda 2 dan $\sqrt n$ gacha bo'luvchi yo'q. 1 tub emas.
- $n$ ham, sanagich ham `long long` bo'lsin.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "$n$ tubmi?", bitta son, $n\le10^{12}$ | 2 dan $\sqrt n$ gacha sinab bo'lish |
| "bo'luvchilari", "teng qatorlarga tering" | $d$ va $n/d$ juftlari |
| "bo'luvchilar soni toqmi?" | $n$ to'liq kvadratmi, shuni tekshiring |
| "1 dan katta eng kichik bo'luvchi" | sikl birinchi topganida to'xtaydi |
| "bo'lganda qoldiq $r$ chiqadi, $d$ ni toping" | $n-r$ ning $r$ dan katta bo'luvchilari |

**Ishlamaydi:** sonlar juda ko'p bo'lsa. $10^6$ ta sonning har biri $10^7$ atrofida bo'lsa, taxminan $10^6\cdot3162\approx3{,}2\cdot10^9$ ta bo'lish kerak. Bunday masalalar uchun kursning keyingi qismida "Eratosfen g'alviri" darsi bor.

**Adashtirmang:** $n\le10^6$ va son bitta bo'lsa, 1 dan $n$ gacha oddiy sikl ham vaqtga sig'adi.

Keyingi darsda ikki sonning umumiy bo'luvchilariga o'tamiz va eng kattasini bundan ham tez topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Bo'luvchi | Divisor | $n$ ni qoldiqsiz bo'ladigan son; $d\mid n$ deb yoziladi. |
| Tub son | Prime number | Aynan ikkita bo'luvchisi (1 va o'zi) bor son. |
| Murakkab son | Composite number | 1 dan katta, lekin tub bo'lmagan son. |
| Sinab bo'lish | Trial division | Sonni kichik sonlarga birma-bir bo'lib, bo'luvchi qidirish. |
| To'liq kvadrat | Perfect square | Biror butun sonning kvadrati: 1, 4, 9, 16, … |

### O'zingizni tekshiring

1. Qo'lda hisoblang: 100 ning bo'luvchilarini juftlab yozing. Nechta chiqdi?
2. 221 tubmi? `isPrime` qaysi `i` da to'xtaydi?
3. Bu yerda shu usul ishlaydimi? $n\le10^{18}$ berilgan, u tubmi yoki yo'qmi, 1 soniyada ayting.
4. Xato qayerda? Dastur `n % 2 == 0` bo'lsa, darhol `false` qaytaradi, keyin faqat toq `i` larni sinaydi.

<details>
<summary>Javoblarni ko'rish</summary>

1. $1\cdot100$, $2\cdot50$, $4\cdot25$, $5\cdot20$, $10\cdot10$. Jami 9 ta, chunki 10 bir marta sanaladi.
2. Yo'q, $221=13\cdot17$. Sikl $i=13$ da to'xtaydi.
3. Yo'q. $\sqrt n=10^9$, tub sonda $10^9$ ta bo'lish kerak va bu 1 soniyaga sig'maydi.
4. $n=2$ da xato: 2 juft, lekin tub. To'g'risi: juft sonda `return n == 2;`.

</details>
