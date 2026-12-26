---
summary: "Sonni tub ko'paytuvchilarga O(√n) da ajratish va yoyilmadan bo'luvchilar soni hamda yig'indisini topish."
prerequisites: [primes]
---

## Kirish

Aylana 360 gradusga bo'lingan. Bu son juda qulay: 360 ni 2, 3, 4, 5, 6, 8, 9, 10 va 12 ga qoldiqsiz bo'lish mumkin. Bunday bo'luvchilar jami 24 ta. Ularni bittalab izlash shart emas: hammasi $360=2\cdot2\cdot2\cdot3\cdot3\cdot5$ yozuvida yashiringan.

Bu darsda $10^{12}$ gacha bo'lgan sonni tub sonlar ko'paytmasiga ajratishni va bo'luvchilarini shu yozuv orqali sanashni o'rganasiz.

## Muammo

Musbat butun $n$ berilgan. Uni tub sonlar ko'paytmasi shaklida yozing va bir xil tub sonlarni daraja qilib yig'ing: $360=2^3\cdot3^2\cdot5^1$. Yana $n$ ning nechta bo'luvchisi borligini va ularning yig'indisini toping. Bo'luvchilar sonini $d(n)$, yig'indisini $\sigma(n)$ ("sigma") deb belgilaymiz.

- **Kirish:** bitta butun son $n$.
- **Chiqish:** birinchi qatorda turli tub sonlar soni $k$. Keyingi $k$ ta qatorda tub son $p_i$ va uning darajasi $e_i$, $p_i$ o'sish tartibida. Oxirgi qatorda $d(n)$ va $\sigma(n)$.
- **Cheklovlar:** $1\le n\le10^{12}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
360
```

Chiqish:

```text
3
2 3
3 2
5 1
24 1170
```

360 ning yoyilmasida uchta turli tub son bor: 2, 3 va 5. Bo'luvchilari 24 ta, yig'indisi 1170.

Sodda usul: 2 dan boshlab har bir songa bo'lib ko'ramiz va $n$ birga aylanganda to'xtaymiz.

```cpp
for (long long i = 2; n > 1; i++)
    while (n % i == 0) {
        n /= i;  // i — navbatdagi tub ko'paytuvchi
    }
```

360 da bu tez tugaydi. Lekin $n=999\,999\,999\,989$ — tub son. Sikl $i=n$ ga yetguncha, ya'ni $10^{12}$ ga yaqin qadam ishlaydi. Soniyasiga $10^8$ amal desak, bu ikki yarim soatdan ko'p.

Vaqt qayerga ketyapti? Qolgan son tub bo'lsa ham, sikl buni sezmaydi va behuda bo'luvchi izlayveradi.

## G'oya

### 360 ni bo'lib boramiz

$i=2$ dan boshlaymiz. $n$ soni $i$ ga bo'linsa, bo'lamiz. Bo'linmasa, $i$ ni bittaga oshiramiz. Jadvalda $n$ — hozir qolgan son:

| № | $n$ | $i$ | $i\cdot i$ | Natija |
|---|---|---|---|---|
| 1 | $360$ | $2$ | $4$ | $180$ |
| 2 | $180$ | $2$ | $4$ | $90$ |
| 3 | $90$ | $2$ | $4$ | $45$ |
| 4 | $45$ | $3$ | $9$ | $15$ |
| 5 | $15$ | $3$ | $9$ | $5$ |
| 6 | $5$ | $4$ | $16$ | to'xtaymiz |

- 1–3-qadamlar: 2 ga uch marta bo'lindi. 45 toq, demak 2 bilan ish tugadi.
- 4–5-qadamlar: 3 ga ikki marta bo'lindi.
- 6-qadam: 5 qoldi. $4\cdot4=16$ — 5 dan katta. 2 va 3 ga bo'lib bo'lganmiz, kattaroq $i$ ni sinash esa shart emas.

Oxirgi gap "Tub sonlar" darsidan tanish. Son murakkab bo'lsa, uning $i\cdot i\le n$ shartiga mos bo'luvchisi bo'ladi. 5 da bunday bo'luvchi yo'q, demak 5 tub. Uni ham yozib qo'yamiz: $360=2^3\cdot3^2\cdot5$.

**Bo'luvchi topilgan sari $n$ kichrayadi, $i\cdot i$ esa o'sadi: $i\cdot i$ hozirgi $n$ dan oshganda qolgan son yo 1, yo tub.**

### Faktorizatsiya

Sonni bo'ladigan tub son uning **tub ko'paytuvchisi (prime factor)** deyiladi. Sonni tub ko'paytuvchilar ko'paytmasiga ajratish — **faktorizatsiya (factorization)**. $2^3\cdot3^2\cdot5$ kabi yozuv, ya'ni tub sonlar o'sish tartibida va darajalari bilan, **kanonik yoyilma (canonical factorization)** deyiladi. Undagi 3, 2 va 1 — **daraja ko'rsatkichlari (exponents)**.

1. $i=2$ dan boshlaymiz.
2. $i\cdot i\le n$ ekan, $n$ ni $i$ ga bo'linguncha bo'lamiz. Bo'lishlar soni — $i$ ning daraja ko'rsatkichi.
3. $i$ ni bittaga oshirib, 2-qadamni takrorlaymiz.
4. Oxirida $n>1$ qolsa, u tub: uni 1-daraja bilan yozamiz.

> [!NOTE]
> To'xtang va o'ylang: $i=4$ yoki $i=6$ ga ham navbat keladi. `n % i == 0` bo'lib, murakkab son yozilib qolmaydimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. $n$ soni 4 ga bo'linsa, 2 ga ham bo'linadi. Lekin $i=4$ ga kelganda 2 larning hammasi chiqarib bo'lingan. 6 da ham shunday: undan oldin 2 va 3 chiqarilgan.

</details>

Demak, yozilgan har bir $i$ o'z-o'zidan tub, uni alohida tekshirmaymiz.

### Bo'luvchilarni sanaymiz

Kichik son olamiz: $12=2^2\cdot3$. Bo'luvchilarini jadvalga joylaymiz. Ustun — nechta 2 olganimiz, qator — nechta 3 olganimiz:

| | $2^0$ | $2^1$ | $2^2$ |
|---|---|---|---|
| $3^0$ | $1$ | $2$ | $4$ |
| $3^1$ | $3$ | $6$ | $12$ |

Har bir bo'luvchi aynan bitta katakda. Ikki 0, 1 yoki 2 marta olinadi — 3 usul, uch esa 0 yoki 1 marta — 2 usul. Jami $3\cdot2=6$ ta. Bu "Kombinatorikaga kirish" darsidagi ko'paytma qoidasi.

$$
d(n)=(e_1+1)(e_2+1)\cdots(e_k+1)
$$

360 da $d=(3+1)(2+1)(1+1)=24$.

Yig'indi ham shu jadvaldan chiqadi. Birinchi qator yig'indisi $1+2+4=7$. Ikkinchi qator uning 3 baravari. Jami $(1+2+4)(1+3)=28$. Demak, har bir tub son uchun darajalari yig'indisini topib, natijalarni ko'paytiramiz. 360 uchun:

$$
\begin{aligned}
&(1+2+4+8)(1+3+9)(1+5)\\
&=15\cdot13\cdot6=1170
\end{aligned}
$$

### Nega bu to'g'ri?

Algoritm davomida ikki narsa o'zgarmaydi. Yozilgan sonlar ko'paytmasi va qolgan $n$ birga doim boshlang'ich sonni beradi: 3-qadamdan keyin $2^3\cdot45=360$. Qolgan $n$ ning esa $i$ dan kichik bo'luvchisi yo'q (1 dan tashqari).

Boshqacha yoyilma chiqmaydimi? Yo'q: har bir $n\ge2$ tub sonlar ko'paytmasiga yagona usulda ajraladi, faqat ko'paytuvchilar o'rni almashishi mumkin. Bu **arifmetikaning asosiy teoremasi (fundamental theorem of arithmetic)**, uni isbotsiz qabul qilamiz.

<details>
<summary>To'liq isbot</summary>

Sikl $i\cdot i>n$ da to'xtadi va $n>1$ bo'lsin. $n$ murakkab deb faraz qilaylik: $n=a\cdot b$, $2\le a\le b$. U holda $a\cdot a\le n<i\cdot i$, ya'ni $a<i$. Lekin $n$ ning $i$ dan kichik bo'luvchisi qolmagan edi — ziddiyat. Demak, $n$ tub.

$d(n)$ uchun: yoyilma yagona, shuning uchun bo'luvchida faqat $p_1,\dots,p_k$ qatnashadi va $p_i$ ning darajasi 0 dan $e_i$ gacha. Turli tanlovlar turli bo'luvchi beradi.

</details>

## Amalga oshirish

Jadvaldagi $n$ va $i$ kodda ham shu nomda. `f` — topilgan (tub son, daraja) juftlari ro'yxati. `pair` "Ikki ko'rsatkich" darsida, `auto [p, e]` yozuvi "Greedy algoritmlar" darsida uchragan.

```cpp
#include <bits/stdc++.h>
using namespace std;

// n ning yoyilmasi: {p, e} juftlari, p o'sish tartibida.
vector<pair<long long, int>> factorize(long long n) {
    vector<pair<long long, int>> f;
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            int e = 0;
            while (n % i == 0) {
                n /= i;
                e++;
            }
            f.push_back({i, e});
        }
    }
    if (n > 1) f.push_back({n, 1});  // qolgan son tub
    return f;
}

int main() {
    long long n;
    cin >> n;
    vector<pair<long long, int>> f = factorize(n);

    long long cnt = 1, sum = 1;
    for (auto [p, e] : f) {
        cnt *= e + 1;
        long long term = 1, pw = 1;  // term = 1 + p + ... + p^e
        for (int j = 1; j <= e; j++) {
            pw *= p;
            term += pw;
        }
        sum *= term;
    }

    cout << f.size() << '\n';
    for (auto [p, e] : f) cout << p << ' ' << e << '\n';
    cout << cnt << ' ' << sum << '\n';
    return 0;
}
```

- `i * i <= n` da `n` — hozirgi, kichraygan son. Shuning uchun sikl erta tugaydi.
- `n`, `i` va `sum` — `long long`. Yig'indi $n$ dan katta: $n=963\,761\,198\,400$ da u $5{,}5\cdot10^{12}$ dan oshadi.
- $n=1$ da `f` bo'sh, dastur `0` va `1 1` chiqaradi.

## Misol

Endi $n=50$. Namunada oxirida 5 qolgan edi, bu safar esa hech narsa qolmaydi. Jadvalda `factorize` siklini kuzatamiz. $n$ ustuni — qadam boshidagi son, "Qoldi" — shu qadamdan keyingi son. "Harakat"dagi juft `f` ga yoziladi:

| `i` | $n$ | $i\cdot i$ | Qoldi | Harakat |
|---|---|---|---|---|
| 2 | $50$ | $4$ | $25$ | $(2,1)$ |
| 3 | $25$ | $9$ | $25$ | o'tamiz |
| 4 | $25$ | $16$ | $25$ | o'tamiz |
| 5 | ? | ? | ? | ? |
| 6 | ? | ? | ? | ? |

25 soni 3 ga ham, 4 ga ham bo'linmaydi, shuning uchun u ikki qadam o'zgarmay turdi.

Oxirgi ikki qatorni o'zingiz to'ldiring. Keyin `cnt` va `sum` ni hisoblang: 50 ning nechta bo'luvchisi bor va yig'indisi qancha?

<details>
<summary>Tekshirish</summary>

| `i` | $n$ | $i\cdot i$ | Qoldi | Harakat |
|---|---|---|---|---|
| 5 | $25$ | $25$ | $1$ | $(5,2)$ |
| 6 | $1$ | $36$ | $1$ | tamom |

$n=1$ qoldi, shuning uchun `if (n > 1)` hech narsa qo'shmaydi. $50=2\cdot5^2$: `cnt` $=2\cdot3=6$, `sum` $=(1+2)(1+5+25)=93$. Tekshiramiz: $1+2+5+10+25+50=93$.

</details>

$i=5$ da $i\cdot i$ aynan $n$ ga teng. Shartda `<` emas, `<=` turgani shu yerda kerak bo'ldi. `<` yozilsa, sikl to'xtab, 25 "tub" deb qo'shilardi.

## Murakkablik

`i` boshlang'ich $\sqrt n$ dan oshmaydi. `while` ichidagi bo'lishlar juda kam: har birida $n$ kamida ikki baravar kichrayadi, demak ular 39 tadan oshmaydi. Vaqt **$O(\sqrt n)$**: $n=10^{12}$ da ko'pi bilan $10^6$ ga yaqin qadam. Sodda usulda $10^{12}$ edi.

Eng yomon holat — $n$ kichraymasa. $999\,999\,999\,989$ tub, unda sikl $999\,998$ marta aylanadi.

Xotira **$O(\log n)$**: `f` da juda kam juft turadi. $10^{12}$ gacha sonda turli tub ko'paytuvchilar 11 tadan oshmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `factorize` funksiyasi tayyor deb hisoblaymiz.

### Eyler funksiyasi

"1 dan $n$ gacha $n$ bilan 1 dan boshqa umumiy bo'luvchisi yo'q nechta son bor?"

EKUB i 1 ga teng sonlar **o'zaro tub (coprime)** deyiladi. So'ralgan sanoq — **Eyler funksiyasi (Euler's totient function)**, u $\varphi(n)$ ("fi") deb yoziladi. $\varphi(12)=4$: bular 1, 5, 7, 11.

$12=2^2\cdot3$. 1 dan 12 gacha sonlardan 2 ga bo'linadiganlarini chiqarsak, yarmi qoladi: 6 ta. Ulardan 3 ga bo'linadiganlari uchdan bir: 4 ta qoladi. Har bir tub $p$ shu tarzda sonlarning $\frac1p$ qismini olib tashlaydi (umumiy formulani isbotsiz qabul qilamiz):

```cpp
long long phi(long long n) {
    long long res = n;
    for (auto [p, e] : factorize(n)) res = res / p * (p - 1);
    return res;
}
```

$\varphi(360)=360\cdot\frac12\cdot\frac23\cdot\frac45=96$. Avval bo'lamiz, keyin ko'paytiramiz: aks holda `res * (p - 1)` $10^{24}$ gacha yetib, to'lib ketadi.

### Ko'paytmaning bo'luvchilari

"$m\le100$ ta son berilgan, har biri $10^{12}$ gacha. Ularning ko'paytmasida nechta bo'luvchi bor? Javobni $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring."

Ko'paytma 1200 xonali bo'lishi mumkin, uni hisoblab bo'lmaydi. Faktorizatsiya bu yerda — birinchi qadam. Sonlar ko'paytirilsa, bir xil tub sonlarning darajalari qo'shiladi: $12\cdot18=(2^2\cdot3)(2\cdot3^2)=2^3\cdot3^3$. Darajalarni `map` da yig'amiz:

```cpp
const long long MOD = 1000000007;
map<long long, long long> total;  // tub son -> jami daraja
for (long long x : a) {           // a — berilgan sonlar
    for (auto [p, e] : factorize(x)) total[p] += e;
}
long long ans = 1;
for (auto [p, e] : total) ans = ans * (e + 1) % MOD;
```

$[12,18,10]$ da ko'paytma $2160=2^4\cdot3^3\cdot5$, javob $5\cdot4\cdot2=40$. Vaqt eng yomon holatda $100\cdot10^6=10^8$ qadam.

### Yoyilmadan barcha bo'luvchilar

"$n$ ning barcha bo'luvchilarini o'sish tartibida chiqaring, yoyilmasi tayyor."

Ro'yxatda avval faqat 1 turadi. Har bir $(p,e)$ juftida ro'yxatdagi sonlarni $p,p^2,\dots,p^e$ ga ko'paytirib, qo'shib boramiz. 12 da: $[1]\to[1,2,4]\to[1,2,4,3,6,12]$, oxirida saralaymiz.

```cpp
vector<long long> divs = {1};
for (auto [p, e] : factorize(n)) {
    int sz = divs.size();  // hali p qatnashmagan bo'luvchilar
    long long pw = 1;
    for (int j = 1; j <= e; j++) {
        pw *= p;
        for (int t = 0; t < sz; t++) divs.push_back(divs[t] * pw);
    }
}
sort(divs.begin(), divs.end());
```

## Ko'p uchraydigan xatolar

### Qolgan sonni unutish

`if (n > 1)` qatori yozilmasa, oxirgi tub ko'paytuvchi yo'qoladi. Qarshi misol: $n=14$. 2 ga bo'lingach 7 qoladi, $3\cdot3>7$ — sikl tugaydi. Yoyilmada faqat $2^1$ bor va dastur 4 o'rniga 2 ta bo'luvchi sanaydi. Tuzatish: sikldan keyin qoldiqni qo'shing.

### `while` o'rniga `if`

`if (n % i == 0) n /= i;` har bir $i$ ga faqat bir marta bo'ladi. Qarshi misol: $n=4$. Bitta 2 yoziladi, qolgan 2 esa alohida "yangi" tub son bo'lib qo'shiladi. $2^1\cdot2^1$ dan 3 o'rniga 4 ta bo'luvchi chiqadi. Tuzatish: bo'linguncha bo'ling.

### Yig'indini formula bilan hisoblash

$1+p+\dots+p^e$ ni $\dfrac{p^{e+1}-1}{p-1}$ deb ham topsa bo'ladi. Qog'ozda bu to'g'ri, kodda esa xavfli.

> [!WARNING]
> Kichik sonlarda formula to'g'ri ishlaydi, shuning uchun xato ko'rinmaydi. Qarshi misol: $n=999\,999\,999\,989$ (tub). Formulaga $p^2\approx10^{24}$ kerak, u `long long` ga sig'maydi va yig'indi buzilib chiqadi. To'g'ri javob — $999\,999\,999\,990$. Tuzatish: `term += pw` bilan yig'ing, `pw` hech qachon $n$ dan oshmaydi.

## Xulosa

- Har bir $i$ ni $n$ dan butunlay chiqarib bo'lamiz, shuning uchun topilgan $i$ lar doim tub.
- $i\cdot i$ hozirgi $n$ dan oshganda to'xtaymiz. $n>1$ qolsa, u ham tub ko'paytuvchi.
- Vaqt $O(\sqrt n)$: $10^{12}$ gacha son uchun ko'pi bilan $10^6$ ga yaqin qadam.
- $d(n)$ — barcha $e_i+1$ lar ko'paytmasi, $\sigma(n)$ — darajalar yig'indilari ko'paytmasi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "nechta bo'luvchisi bor", "bo'luvchilari yig'indisi", $n\le10^{12}$ | yoyilma va $d(n)$, $\sigma(n)$ formulalari |
| "$n$ bilan o'zaro tub sonlar soni" | Eyler funksiyasi |
| ulkan ko'paytma yoki darajaning bo'luvchilari | har bir sonni ajratib, darajalarni qo'shish |
| yoyilma tayyor, barcha bo'luvchilar kerak | ro'yxatni tub sonlar darajalariga ko'paytirib kengaytirish |
| sikl $n$ gacha boradi, $n$ esa kichrayib boryapti | $i\cdot i>n$ da to'xtash |

**Ishlamaydi:** sonlar juda ko'p bo'lsa. $10^5$ ta son, har biri $10^{12}$ gacha bo'lsa, $10^{11}$ qadam kerak. Sonlar $10^7$ gacha bo'lsa, buni "Eng kichik tub bo'luvchi" darsidagi jadval hal qiladi.

**Adashtirmang:** "Tub sonlar" darsidagi `isPrime` birinchi bo'luvchida to'xtaydi. Bu yerda esa uni chiqarib tashlab, davom etamiz.

Keyingi darsda bitta sonni emas, $10^7$ gacha hamma tub sonlarni birdaniga topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Tub ko'paytuvchi | Prime factor | Sonni qoldiqsiz bo'ladigan tub son. |
| Faktorizatsiya | Factorization | Sonni tub ko'paytuvchilar ko'paytmasiga ajratish. |
| Kanonik yoyilma | Canonical factorization | Tub sonlar o'sish tartibida, darajalari bilan yozilgan ko'paytma. |
| Daraja ko'rsatkichi | Exponent | Tub son yoyilmada necha marta qatnashishi, $e_i$. |
| Arifmetikaning asosiy teoremasi | Fundamental theorem of arithmetic | Har bir $n\ge2$ tub sonlarga yagona usulda ajraladi. |
| O'zaro tub | Coprime | EKUB i 1 ga teng sonlar. |
| Eyler funksiyasi | Euler's totient function | 1 dan $n$ gacha $n$ bilan o'zaro tub sonlar soni, $\varphi(n)$. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: 1001 va 1024 ning kanonik yoyilmasi, $d(n)$ va $\sigma(n)$.
2. $n=14$ da `factorize` sikli qaysi $i$ da to'xtaydi va $n$ da qaysi son qoladi?
3. Xato qayerda? Sikl shartida kichraygan $n$ o'rniga boshlang'ich son ishlatilgan. Javob buziladimi? $n=1\,999\,966=2\cdot999\,983$ da qadamlar soni qanday o'zgaradi?
4. Bu yerda shu usul ishlaydimi? $n\le10^{12}$ berilgan. $n$ ga ko'paytirganda to'liq kvadrat chiqadigan eng kichik musbat sonni toping.
5. $360^2$ ning nechta bo'luvchisi bor? $\varphi(100)$ nechaga teng?

<details>
<summary>Javoblarni ko'rish</summary>

1. $1001=7\cdot11\cdot13$: $d=8$, $\sigma=8\cdot12\cdot14=1344$. $1024=2^{10}$: $d=11$, $\sigma=2047$.
2. $i=2$ dan keyin $n=7$. $i=3$ da $9>7$ — to'xtaydi, 7 qoladi va tub deb yoziladi.
3. Javob buzilmaydi, faqat ish ko'payadi: 998 o'rniga 1413 marta aylanadi.
4. Ishlaydi. Yoyilmada toq darajali tub sonlarni bir martadan ko'paytiramiz. 360 da bular 2 va 5: javob 10, $3600=60^2$.
5. $360^2=2^6\cdot3^4\cdot5^2$, $7\cdot5\cdot3=105$ ta. $\varphi(100)=100\cdot\frac12\cdot\frac45=40$.

</details>
