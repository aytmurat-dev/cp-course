---
summary: "Sonni tub ko'paytuvchilarga O(√n) da ajratish va yoyilmadan bo'luvchilar soni hamda yig'indisini topish."
prerequisites: [primes]
---

## Kirish

Qadimgi Bobilda aylana 360 qismga bo'lingan va biz hozir ham gradusdan foydalanamiz. 360 ning qulayligi — bo'luvchilari ko'pligida: aylanani 2, 3, 4, 5, 6, 8, 9, 10, 12 va yana ko'p teng bo'lakka butun gradusda bo'lish mumkin. Bu bo'luvchilarning hammasi bitta yozuvdan kelib chiqadi: $360=2^3\cdot3^2\cdot5$. Sonni shunday tub "g'ishtlar"ga ajratsak, uning bo'luvchilari soni, yig'indisi va boshqa xossalari sodda formulalar bilan topiladi. Bu darsda $10^{12}$ gacha bo'lgan sonni tub ko'paytuvchilarga tez ajratishni va bu yozuvdan foydalanishni o'rganasiz.

## Muammo

"Tub sonlar" darsida $n$ ning tubligini va bo'luvchilarini $O(\sqrt n)$ da topgan edik. Endi $n$ ni tub sonlar ko'paytmasi shaklida yozamiz. Ko'paytmadagi har bir tub son $n$ ning **tub ko'paytuvchisi (prime factor)**, sonni shunday ko'paytmaga ajratish esa **faktorizatsiya (factorization)** deyiladi. Bir xil ko'paytuvchilarni daraja ko'rinishida yig'ib, tub sonlarni o'sish tartibida yozsak, **kanonik yoyilma (canonical factorization)** hosil bo'ladi:

$$
n=p_1^{e_1}\cdot p_2^{e_2}\cdots p_k^{e_k},\qquad p_1<p_2<\dots<p_k,\quad e_i\ge1.
$$

Masalan, $360=2^3\cdot3^2\cdot5^1$: bu yerda $k=3$, daraja ko'rsatkichlari 3, 2 va 1. $n=1$ uchun ko'paytma bo'sh, ya'ni $k=0$.

Musbat butun $n$ berilgan. Uning kanonik yoyilmasini, bo'luvchilari soni $d(n)$ ni va bo'luvchilari yig'indisi $\sigma(n)$ ni toping.

- **Kirish:** bitta butun son $n$.
- **Chiqish:** birinchi qatorda $k$; keyingi $k$ ta qatorda $p_i$ va $e_i$ ($p_i$ o'sish tartibida); oxirgi qatorda $d(n)$ va $\sigma(n)$.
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

$360=2^3\cdot3^2\cdot5$. Uning 24 ta bo'luvchisi bor: 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120, 180, 360. Ularning yig'indisi 1170.

Eng sodda usul — $i=2,3,4,\dots$ ni ketma-ket olib, $n$ ni $i$ ga bo'linguncha bo'lish va $n=1$ bo'lganda to'xtash. 360 uchun bu tez tugaydi. Lekin $n=999\,999\,999\,989$ tub son: uning 1 dan katta yagona bo'luvchisi — o'zi, va sikl $i=n$ ga yetguncha, ya'ni taxminan $10^{12}$ qadam ishlaydi. "Brute force va Big-O" darsidagi soniyasiga $10^8$ amal mo'ljali bo'yicha bu ikki yarim soatdan ortiq. $d(n)$ va $\sigma(n)$ ni "Tub sonlar" darsidagi juftlash usuli $O(\sqrt n)$ da beradi, lekin yoyilmani bermaydi. Yoyilma esa, quyida ko'rasiz, ancha murakkab savollarni ham formula bilan hal qiladi.

## G'oya

### Eng kichik bo'luvchini qayta-qayta ajratamiz

"Tub sonlar" darsining "Variantlar" bo'limida $n\ge2$ ning 1 dan katta eng kichik bo'luvchisi doim tub ekanini ko'rgan edik. Uni ajratib olamiz va bo'linma bilan ishni davom ettiramiz:

$$
360\xrightarrow{:2}180\xrightarrow{:2}90\xrightarrow{:2}45\xrightarrow{:3}15\xrightarrow{:3}5\xrightarrow{:5}1.
$$

Ajratilgan sonlar 2, 2, 2, 3, 3, 5 — bu aynan yoyilma. Keyingi bo'luvchini har safar 2 dan qidirish shart emas: 2 ga bo'lishlar tugagach, qolgan son endi hech qachon 2 ga bo'linmaydi. Shuning uchun bitta $i$ sanagichini oshirib boramiz va har bir $i$ da $n$ ni $i$ ga bo'linguncha bo'lamiz. Bo'lishlar soni — $i$ ning daraja ko'rsatkichi.

### Qachon to'xtash mumkin?

Asosiy tejash shu yerda: $i\cdot i>n$ bo'lishi bilan to'xtaymiz, bunda $n$ — **hozirgi**, kichraygan son. 360 misolida $n=5$ bo'lganda $i=4$ va $4\cdot4>5$. Demak, 5 ning $[2,\sqrt5]$ oralig'ida bo'luvchisi yo'q va "Tub sonlar" darsidagi mezon bo'yicha u tub. U yoyilmaga daraja 1 bilan qo'shiladi.

1. $i=2$ dan boshlab, $i\cdot i\le n$ ekan:
   - $n$ soni $i$ ga bo'linsa, bo'linguncha bo'lamiz va $(i,e)$ juftini yozamiz, $e$ — bo'lishlar soni;
   - $i$ ni bittaga oshiramiz.
2. Sikldan keyin $n>1$ bo'lsa, $(n,1)$ juftini qo'shamiz.

Bu "Tub sonlar" darsidagi sinab bo'lishning o'zi. Farqi shundaki, bo'luvchi topilganda to'xtamaymiz: uni ajratib, kichraygan son bilan davom etamiz.

> [!NOTE]
> To'xtang va o'ylang: sikl $i=4$ yoki $i=6$ ga yetganda `n % i == 0` bo'lishi mumkinmi?

Mumkin emas. $i=4$ ga kelganda 2 ga bo'lishlar allaqachon tugagan, $4\mid n$ bo'lsa esa $2\mid n$ bo'lardi. Umuman, murakkab $i$ ning o'zidan kichik tub bo'luvchisi bor va u $n$ dan butunlay chiqarib bo'lingan. Shuning uchun yozilgan har bir $i$ tub son — uni alohida tekshirish kerak emas.

### Bo'luvchilar soni va yig'indisi

$360=2^3\cdot3^2\cdot5$ ning har bir bo'luvchisi $2^a\cdot3^b\cdot5^c$ ko'rinishida, bunda $0\le a\le3$, $0\le b\le2$, $0\le c\le1$. Masalan, $1=2^0\cdot3^0\cdot5^0$, $12=2^2\cdot3^1\cdot5^0$. $a$ ni 4 usulda, $b$ ni 3 usulda, $c$ ni 2 usulda tanlaymiz va "Kombinatorikaga kirish" darsidagi ko'paytma qoidasi bo'yicha $4\cdot3\cdot2=24$ ta bo'luvchi chiqadi. Umumiy holda:

$$
d(n)=(e_1+1)(e_2+1)\cdots(e_k+1).
$$

Yig'indi uchun quyidagi ko'paytmadagi qavslarni ochib ko'ring:

$$
\sigma(360)=(1+2+4+8)(1+3+9)(1+5)=15\cdot13\cdot6=1170.
$$

Qavslar ochilganda har bir qo'shiluvchi har bir qavsdan bittadan had olib ko'paytirishdan hosil bo'ladi, ya'ni $2^a\cdot3^b\cdot5^c$ ko'rinishida. Har bir bo'luvchi aynan bir marta chiqadi. Umumiy formula:

$$
\sigma(n)=\prod_{i=1}^{k}\left(1+p_i+p_i^2+\dots+p_i^{e_i}\right).
$$

> [!TIP]
> $d(n)$ toq bo'lishi uchun har bir $e_i+1$ toq, ya'ni har bir $e_i$ juft bo'lishi kerak — bu $n$ to'liq kvadrat degani. "Tub sonlar" darsidagi kuzatish yoyilma orqali shunday isbotlanadi.

### Nega bu to'g'ri?

**Arifmetikaning asosiy teoremasi (fundamental theorem of arithmetic)** ni isbotsiz qabul qilamiz: har bir $n\ge2$ tub sonlar ko'paytmasiga ajraladi va bu ajratish ko'paytuvchilar tartibigacha yagona. Yagonalik tufayli $n$ ning har bir bo'luvchisi yoyilmasida faqat $p_1,\dots,p_k$ qatnashadi va $p_i$ ning darajasi $e_i$ dan oshmaydi. $d(n)$ va $\sigma(n)$ formulalari shunga tayanadi.

Algoritmning o'zgarmas sharti: har bir $i$ oldidan **boshlang'ich son = (yozilgan juftlar ko'paytmasi) $\times$ (hozirgi $n$)**, hozirgi $n$ ning esa $i$ dan kichik tub bo'luvchisi yo'q. $i$ ga bo'lish ko'paytmani saqlaydi, bo'lishlar tugagach $i$ ham "chiqarib bo'lingan" sonlar qatoriga o'tadi. Sikl $i\cdot i>n$ da to'xtaganda $n>1$ murakkab bo'lishi mumkin emas: aks holda uning $\sqrt n<i$ dan oshmaydigan tub bo'luvchisi bo'lardi, bu esa o'zgarmas shartga zid. Demak, qoldiq tub. Bundan yana bir fakt chiqadi: boshlang'ich $n$ ning $\sqrt n$ dan katta tub ko'paytuvchisi ko'pi bilan bitta va uning darajasi 1, chunki ikkitasining ko'paytmasi $n$ dan oshib ketardi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

// n ni tub ko'paytuvchilarga ajratadi: {p, e} juftlari, p o'sish tartibida.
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
    if (n > 1) f.push_back({n, 1});   // qolgan qism — tub son
    return f;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long n;
    cin >> n;

    vector<pair<long long, int>> f = factorize(n);

    long long cnt = 1, sum = 1;
    for (auto [p, e] : f) {
        cnt *= e + 1;
        // term = 1 + p + p^2 + ... + p^e
        long long term = 1, pw = 1;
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

- `n` va `i` — `long long`: $n\le10^{12}$, `i * i` esa $10^{12}$ gacha boradi ("Tub sonlar" darsidagi kabi). Ko'rsatkich `e` uchun `int` yetadi: $2^{40}>10^{12}$, demak $e\le39$.
- `factorize` `n` ning nusxasini oladi va uni kichraytiradi; `main` dagi `n` o'zgarmaydi.
- `sum` ham `long long`: $\sigma(n)$ $n$ dan bir necha baravar katta bo'lishi mumkin, masalan $\sigma(963\,761\,198\,400)=5\,531\,765\,944\,320\approx5{,}5\cdot10^{12}$. `pw` esa $p^e\le n$ dan oshmaydi.
- $n=1$ da sikl ishlamaydi, `f` bo'sh, javob `0` va `1 1`. $n$ tub bo'lsa, sikl hech narsa topmaydi va butun $n$ qoldiq sifatida qo'shiladi.
- `auto [p, e]` — C++17 dagi juftni ikki o'zgaruvchiga ajratib olish yozuvi.

## Misol

$n=360$ uchun `factorize` siklini kuzatamiz:

| $i$ | $i\cdot i\le n$? | Bo'lishlar | Yozilgan juft | Keyingi $n$ |
|---|---|---|---|---|
| 2 | $4\le360$, ha | $360\to180\to90\to45$ | $(2,3)$ | 45 |
| 3 | $9\le45$, ha | $45\to15\to5$ | $(3,2)$ | 5 |
| 4 | $16>5$, yo'q | — | sikl tugadi | 5 |

Sikldan keyin $n=5>1$, shuning uchun $(5,1)$ qo'shiladi. $n$ tez kichraygani uchun sikl atigi ikki marta aylandi va $i=4$ dayoq to'xtadi — boshlang'ich $\sqrt{360}\approx19$ gacha bormadi.

Endi `main` dagi hisob:

| $p$ | $e$ | $e+1$ | `term` $=1+p+\dots+p^e$ | `cnt` | `sum` |
|---|---|---|---|---|---|
| 2 | 3 | 4 | $1+2+4+8=15$ | 4 | 15 |
| 3 | 2 | 3 | $1+3+9=13$ | 12 | 195 |
| 5 | 1 | 2 | $1+5=6$ | 24 | 1170 |

Javob: `24 1170`, namunadagi bilan bir xil.

## Murakkablik

Tashqi sikl boshlang'ich $n$ bo'yicha ko'pi bilan $\lfloor\sqrt n\rfloor-1$ marta aylanadi. Ichki `while` dagi muvaffaqiyatli bo'lishlar jami $\log_2n$ dan oshmaydi: har birida $n$ kamida ikki baravar kichrayadi. Vaqt **$O(\sqrt n)$** — $n\le10^{12}$ da $10^6$ tadan kam qadam.

Eng yomon holat — $n$ deyarli kichraymaydigan sonlar. $999\,999\,999\,989$ tub, unda sikl $999\,998$ marta aylanadi. $999\,962\,000\,357=999\,979\cdot999\,983$ da $n$ faqat $i=999\,979$ da kichrayadi, jami $999\,978$ qadam. Ikkala test bizning kompyuterda 10 millisekunddan kam vaqtda ishladi. Eng yaxshi holat — kichik tub sonning darajasi: $2^{39}=549\,755\,813\,888$ da 39 ta bo'lishdan keyin $n=1$ va sikl $i=3$ da to'xtaydi.

Xotira **$O(\log n)$**, amalda juda kam. $2\cdot3\cdot5\cdots31=200\,560\,490\,130\le10^{12}$, keyingi tub son 37 ga ko'paytirsak $10^{12}$ dan oshadi. Demak, $10^{12}$ gacha sonda turli tub ko'paytuvchilar 11 tadan oshmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda yuqoridagi `factorize` funksiyasi tayyor deb hisoblaymiz.

### Eyler funksiyasi

$\gcd(a,n)=1$ bo'lsa, $a$ va $n$ **o'zaro tub (coprime)** deyiladi. $1$ dan $n$ gacha bo'lgan, $n$ bilan o'zaro tub sonlar soni **Eyler funksiyasi (Euler's totient function)** deyiladi va $\varphi(n)$ deb yoziladi. Masalan, $\varphi(12)=4$: bular 1, 5, 7, 11. Yoyilma orqali (formulani isbotsiz qabul qilamiz):

$$
\varphi(n)=n\cdot\Big(1-\frac1{p_1}\Big)\Big(1-\frac1{p_2}\Big)\cdots\Big(1-\frac1{p_k}\Big).
$$

Tub $p$ uchun formula $\varphi(p)=p-1$ beradi: 1 dan $p-1$ gacha hamma son $p$ bilan o'zaro tub. Ko'paytuvchilarni topa turib, darhol hisoblaymiz:

```cpp
long long phi(long long n) {
    long long res = n;
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            while (n % i == 0) n /= i;
            res = res / i * (i - 1);   // res ni (1 - 1/i) ga ko'paytiramiz
        }
    }
    if (n > 1) res = res / n * (n - 1);
    return res;
}
```

$\varphi(360)=360\cdot\frac12\cdot\frac23\cdot\frac45=96$. "EKUB, EKUK va Evklid algoritmi" darsidagidek avval bo'lamiz, keyin ko'paytiramiz: `res` $i$ ga qoldiqsiz bo'linadi. Teskari tartibda oxirgi qatordagi `res * (n - 1)` $10^{24}$ gacha yetib, to'lib ketardi, chunki qoldiq $n$ $10^{12}$ ga yaqin bo'lishi mumkin. Vaqt $O(\sqrt n)$.

### Ko'paytmaning bo'luvchilari

Masala: $m\le100$ ta son berilgan, har biri $10^{12}$ gacha. Ularning ko'paytmasi $A=a_1a_2\cdots a_m$ ning bo'luvchilari sonining $10^9+7$ ga bo'lgandagi qoldig'ini toping. $A$ 1200 ga yaqin xonali bo'lishi mumkin — uni hisoblab ham, bo'luvchilarini sanab ham bo'lmaydi. Lekin ko'paytirishda daraja ko'rsatkichlari qo'shiladi: $12\cdot18\cdot10=(2^2\cdot3)(2\cdot3^2)(2\cdot5)=2^4\cdot3^3\cdot5$. Har bir sonni alohida ajratib, ko'rsatkichlarni `map` da yig'amiz (`a` — o'qilgan sonlar):

```cpp
const long long MOD = 1000000007;
map<long long, long long> total;   // tub son -> A dagi daraja
for (long long x : a) {
    for (auto [p, e] : factorize(x)) total[p] += e;
}
long long ans = 1;
for (auto [p, e] : total) ans = ans * (e + 1) % MOD;
```

$[12,18,10]$ uchun $d(2160)=5\cdot4\cdot2=40$. Ko'rsatkichlar $39\cdot100=3900$ dan oshmaydi, shuning uchun `ans * (e + 1)` `long long` ga sig'adi. Vaqt eng yomon holatda $m\cdot10^6=10^8$ ta qadam. Xuddi shu g'oya darajalarga ham ishlaydi: $n^t$ ning yoyilmasida har bir ko'rsatkich $t$ marta katta, demak $d(n^t)=\prod(t\,e_i+1)$.

### Yoyilmadan barcha bo'luvchilar

Yoyilma ma'lum bo'lsa, bo'luvchilarni ko'paytma qoidasidagidek yasaymiz. Ro'yxatda avval faqat 1 turadi. Har bir $(p,e)$ uchun mavjud bo'luvchilarni $p,p^2,\dots,p^e$ ga ko'paytirib, ro'yxatga qo'shamiz:

```cpp
vector<long long> divs = {1};
for (auto [p, e] : factorize(n)) {
    int sz = divs.size();          // p qatnashmagan bo'luvchilar
    long long pw = 1;
    for (int j = 1; j <= e; j++) {
        pw *= p;                   // pw = p^j
        for (int t = 0; t < sz; t++) divs.push_back(divs[t] * pw);
    }
}
sort(divs.begin(), divs.end());
```

$12=2^2\cdot3$ uchun ro'yxat $[1]\to[1,2,4]\to[1,2,4,3,6,12]$ bo'ladi, saralangach `1 2 3 4 6 12`. Faktorizatsiyadan keyingi ish $O(d(n)\log d(n))$, $10^{12}$ gacha sonlarda esa $d(n)\le6720$. Yoyilma tezroq usulda topilsa (keyingi darslarda $10^7$ gacha sonlar uchun shunday usulni ko'ramiz), bo'luvchilar ham tez chiqadi.

## Ko'p uchraydigan xatolar

### Sikldan keyingi qoldiqni unutish

`if (n > 1)` qatori bo'lmasa, $14=2\cdot7$ ning yoyilmasi faqat $2^1$ bo'lib chiqadi: $n=7$ bo'lganda sikl $i=3$ da to'xtaydi ($9>7$). Tub $n$ uchun esa yoyilma butunlay bo'sh qoladi. Kodni tub sonda va $2p$ ko'rinishidagi sonda sinab ko'ring.

### `while` o'rniga `if`

`if (n % i == 0) n /= i;` har bir $i$ da $n$ ni faqat bir marta bo'ladi. 360 uchun $i=2$ dan keyin $n=180$, $i=3$ dan keyin $n=60$, $i=4$ da esa `60 % 4 == 0` — murakkab 4 "tub ko'paytuvchi" bo'lib yoziladi, qoldiq 15 ham. Murakkab $i$ lar o'z-o'zidan tushib qolishi uchun har bir tub $i$ $n$ dan butunlay chiqarilishi shart.

### Yig'indini yopiq formula bilan hisoblash

$1+p+\dots+p^e=\dfrac{p^{e+1}-1}{p-1}$ formulasi qog'ozda qulay, kodda esa xavfli. Qoldiq tub son $p\approx10^{12}$ bo'lsa, $p^2\approx10^{24}$ `long long` ga sig'maydi; `pow` esa "Modulli arifmetika va tez darajaga ko'tarish" darsida ko'rganimizdek `double` da yaxlitlaydi. Yig'indini `term += pw` bilan yig'ing: `pw` hech qachon $n$ dan oshmaydi.

### Ko'p sonni sinab bo'lish bilan ajratish

Bitta son uchun $10^6$ qadam arzon, lekin sonlar ko'p bo'lsa, bu xarajat ko'payadi.

> [!WARNING]
> $10^5$ ta son, har biri $10^{12}$ gacha bo'lsa, eng yomon holatda $10^5\cdot10^6=10^{11}$ qadam kerak — bu vaqtga sig'maydi. Sonlar $10^7$ gacha bo'lsa, keyingi ikki darsdagi g'alvir va eng kichik tub bo'luvchilar jadvali har bir sonni $O(\log n)$ qadamda ajratadi.

## Xulosa

- Kanonik yoyilma $n=p_1^{e_1}\cdots p_k^{e_k}$ yagona (arifmetikaning asosiy teoremasi).
- Faktorizatsiya: $i\cdot i\le n$ (hozirgi $n$) ekan, har bir $i$ ni bo'linguncha ajratamiz; sikldan keyin $n>1$ bo'lsa, u tub. Vaqt $O(\sqrt n)$.
- Murakkab $i$ hech qachon $n$ ni bo'lmaydi, shuning uchun alohida tublik tekshiruvi kerak emas.
- $d(n)=\prod(e_i+1)$, $\sigma(n)=\prod(1+p_i+\dots+p_i^{e_i})$, $\varphi(n)=n\prod(1-1/p_i)$.
- Sonlar ko'paytirilganda ko'rsatkichlar qo'shiladi: ulkan ko'paytma va darajalar haqidagi savollar yoyilma orqali yechiladi.

**Qachon kerak?** "Bo'luvchilar soni yoki yig'indisi", "ko'paytmaning (darajaning) bo'luvchilari", "to'liq kvadratmi", "$n$ bilan nechta son o'zaro tub" kabi savollar bitta yoki bir nechta katta son haqida berilganda. Keyingi darsda bitta son emas, $10^7$ gacha bo'lgan barcha tub sonlarni birdaniga topadigan Eratosfen g'alvirini o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Tub ko'paytuvchi | Prime factor | Sonni bo'ladigan tub son. |
| Faktorizatsiya | Factorization | Sonni tub ko'paytuvchilar ko'paytmasiga ajratish. |
| Kanonik yoyilma | Canonical factorization | $p_1^{e_1}\cdots p_k^{e_k}$ yozuvi, $p_1<\dots<p_k$. |
| Daraja ko'rsatkichi | Exponent | Tub ko'paytuvchi yoyilmada necha marta qatnashishi, $e_i$. |
| Arifmetikaning asosiy teoremasi | Fundamental theorem of arithmetic | Har bir $n\ge2$ tub sonlar ko'paytmasiga yagona usulda ajraladi. |
| O'zaro tub | Coprime | EKUB i 1 ga teng sonlar. |
| Eyler funksiyasi | Euler's totient function | 1 dan $n$ gacha $n$ bilan o'zaro tub sonlar soni, $\varphi(n)$. |

### O'zingizni tekshiring

1. 1001 va 1024 ning kanonik yoyilmasini yozing. Har biri uchun $d(n)$ va $\sigma(n)$ ni toping.
2. $n=1\,999\,966=2\cdot999\,983$ ($999\,983$ tub). `factorize` sikli necha marta aylanadi? Sikl shartida boshlang'ich $n$ ishlatilsa-chi?
3. Nega yoyilmada $\sqrt n$ dan katta tub ko'paytuvchi ko'pi bilan bitta va uning darajasi 1?
4. `while` o'rniga `if` yozilsa, 72 uchun qanday "yoyilma" chiqadi?
5. $360^2$ ning nechta bo'luvchisi bor? $\varphi(100)$ nechaga teng?

<details>
<summary>Javoblarni ko'rish</summary>

1. $1001=7\cdot11\cdot13$: $d=2\cdot2\cdot2=8$, $\sigma=8\cdot12\cdot14=1344$. $1024=2^{10}$: $d=11$, $\sigma=1+2+\dots+1024=2047$.
2. $i=2$ da $n$ $999\,983$ ga aylanadi, keyin sikl $i\cdot i\le999\,983$, ya'ni $i\le999$ gacha davom etadi: $i=2,\dots,999$ — 998 marta. Boshlang'ich $n$ bilan $i\le\lfloor\sqrt{1\,999\,966}\rfloor=1414$ gacha, ya'ni 1413 marta aylanardi; javob o'zgarmaydi, faqat ish ko'payadi.
3. $p,q>\sqrt n$ ikkita tub ko'paytuvchi (yoki $p^2$) bo'lsa, ularning ko'paytmasi $n$ dan katta bo'lardi, lekin u $n$ ni bo'lishi kerak.
4. $i=2$: $n=36$, 2 yoziladi; $i=3$: $n=12$, 3 yoziladi; $i=4$ da $16>12$, sikl tugaydi va qoldiq 12 "tub" deb qo'shiladi: $2\cdot3\cdot12$ — noto'g'ri.
5. $360^2=2^6\cdot3^4\cdot5^2$, $d=7\cdot5\cdot3=105$. $100=2^2\cdot5^2$, $\varphi(100)=100\cdot\frac12\cdot\frac45=40$.

</details>
