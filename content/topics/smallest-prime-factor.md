---
summary: "G'alvirda har bir sonning eng kichik tub bo'luvchisini saqlab, 10^7 gacha istalgan sonni O(log x) da ajratish."
prerequisites: [sieve, factorization]
---

## Kirish

Telefon kitobchasida kerakli odamning raqamini tez topamiz, chunki kitobcha oldindan yozib qo'yilgan. Kitobcha bo'lmasa, raqamni har safar odamlardan so'rab yurishga to'g'ri kelardi. Sonlarni tub ko'paytuvchilarga ajratishda ham shunday: yuz minglab son kelsa, har birini noldan bo'lib chiqish uzoq.

Bu darsda sonlar uchun shunday "kitobcha" tuzasiz. U bilan $10^7$ gacha istalgan sonni ko'pi bilan 23 qadamda ajratishni o'rganasiz.

## Muammo

$q$ ta son berilgan. Har birini tub ko'paytuvchilarga ajrating.

- **Kirish:** birinchi qatorda $q$, keyingi $q$ ta qatorda bittadan son $x$.
- **Chiqish:** har bir $x$ uchun alohida qatorda uning tub ko'paytuvchilari o'sish tartibida. Bir xil ko'paytuvchi necha marta qatnashsa, shuncha marta yoziladi.
- **Cheklovlar:** $1\le q\le2\cdot10^5$, $2\le x\le10^7$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3
360
97
1001
```

Chiqish:

```text
2 2 2 3 3 5
97
7 11 13
```

$360=2\cdot2\cdot2\cdot3\cdot3\cdot5$. 97 tub, uning yagona tub ko'paytuvchisi — o'zi. $1001=7\cdot11\cdot13$, uchala ko'paytuvchi ham bir martadan qatnashadi.

Sodda usul — har bir sonni "Faktorizatsiya" darsidagidek sinab bo'lish bilan ajratish:

```cpp
for (int i = 2; i * i <= x; i++)
    while (x % i == 0) {
        cout << i << ' ';
        x /= i;
    }
if (x > 1) cout << x;
```

Eng yomon holatda hamma $x$ — katta tub son, masalan $9\,999\,991$. Har biriga 3161 qadam ketadi. Jami $2\cdot10^5\cdot3161\approx6{,}3\cdot10^8$ qadam. Soniyasiga $10^8$ amal desak, bu 6 soniya, chegara esa 1 soniya.

Vaqt qayerga ketyapti? Asosiy ish — bo'luvchini **qidirish**. Uni har bir son uchun $i=2$ dan qaytadan boshlaymiz. Bir xil son ikki marta kelsa ham, qidiruv ikki marta takrorlanadi.

## G'oya

### Nuqta o'rniga ism

"Eratosfen g'alviri" darsida 30 gacha sonlarni yozib, o'chgan son o'rniga nuqta qo'ygan edik. Endi nuqta o'rniga uni o'chirgan tub sonni yozamiz. Avval 2 yuradi:

```text
 x :  2  3  4  5  6  7  8  9 10
      2  .  2  .  2  .  2  .  2

 x : 11 12 13 14 15 16 17 18 19 20
      .  2  .  2  .  2  .  2  .  2

 x : 21 22 23 24 25 26 27 28 29 30
      .  2  .  2  .  2  .  2  .  2
```

Bu safar nuqta — hali bo'sh katak. Keyin 3 yuradi: 9, 12, 15, 18, 21, 24, 27, 30. 12, 18, 24 va 30 kataklari band, ularga tegmaymiz. 9, 15, 21 va 27 ga 3 yozamiz. 5 esa 25 va 30 ga boradi, bo'shi faqat 25. Bo'sh qolgan kataklar — tub sonlar, ularga o'zini yozamiz:

```text
 x :  2  3  4  5  6  7  8  9 10
      2  3  2  5  2  7  2  3  2

 x : 11 12 13 14 15 16 17 18 19 20
     11  2 13  2  3  2 17  2 19  2

 x : 21 22 23 24 25 26 27 28 29 30
      3  2 23  2  5  2  3  2 29  2
```

Kitobcha tayyor. Endi 28 ni ajratamiz, hech narsa qidirmasdan:

| № | $x$ | Jadvalda | $x$ ni bo'lamiz |
|---|---|---|---|
| 1 | $28$ | $2$ | $28:2=14$ |
| 2 | $14$ | $2$ | $14:2=7$ |
| 3 | $7$ | $7$ | $7:7=1$ |

Uch qadam: $28=2\cdot2\cdot7$. Har qadamda ikkita ish bor: katakni o'qish va bitta bo'lish. Tub ko'paytuvchilar nechta bo'lsa, qadam ham shuncha.

Jadval $10^7$ gacha qurilsa, namunadagi 360 ham xuddi shunday ajraladi. Strelka ustida — jadvaldan o'qilgan son:

$$
\begin{aligned}
&360\xrightarrow{2}180\xrightarrow{2}90\xrightarrow{2}45\\
&45\xrightarrow{3}15\xrightarrow{3}5\xrightarrow{5}1
\end{aligned}
$$

**G'alvirda har bir murakkab sonni birinchi o'chirgan tub son — uning eng kichik tub bo'luvchisi. Uni yozib qo'ysak, keyin bo'luvchi qidirmaymiz.**

### Eng kichik tub bo'luvchi

$x$ ni bo'ladigan eng kichik tub son uning **eng kichik tub bo'luvchisi (smallest prime factor, SPF)** deyiladi. Uni `spf[x]` da saqlaymiz: `spf[28] = 2`, `spf[25] = 5`, `spf[7] = 7`.

Jadvalni qurish:

1. Hamma `spf[x]` — 0, ya'ni bo'sh.
2. $p=2$ dan $n$ gacha yuramiz. `spf[p]` band bo'lsa, $p$ murakkab: o'tkazib yuboramiz.
3. Bo'sh bo'lsa, $p$ tub: `spf[p] = p`.
4. $p\cdot p$ dan boshlab $p$ qadam bilan yuramiz va faqat **bo'sh** kataklarga $p$ ni yozamiz.

Sonni ajratish: $x>1$ ekan, `spf[x]` ni yozib, $x$ ni unga bo'lamiz.

> [!NOTE]
> To'xtang va o'ylang: band katakni ham qayta yozib yuborsak, `spf[30]` da qaysi son qoladi? 30 qanday tartibda ajraladi?

<details>
<summary>Javobni ko'rish</summary>

30 ga avval 2, keyin 3, oxirida 5 yoziladi va 5 qoladi. Ajratishda avval 5 chiqadi, qolgan 6 esa 2 va 3 ni beradi: `5 2 3`. Ko'paytuvchilar to'g'ri, lekin o'sish tartibi buzildi.

</details>

### Nega bu to'g'ri?

Tub sonlar o'sish tartibida yuradi, band katak esa o'zgarmaydi. Shuning uchun katakda doim **birinchi** kelgan, ya'ni eng kichik tub son turadi. 45 ga 3 ham, 5 ham boradi, lekin 3 oldin keladi.

Ajratishda tartib ham o'z-o'zidan chiqadi. $45$ ni 3 ga bo'lgach, 15 qoladi. Uning bo'luvchilari 45 ni ham bo'ladi, demak ular orasida 3 dan kichik tub son yo'q.

<details>
<summary>To'liq isbot</summary>

$x$ murakkab, $p$ — uning eng kichik tub bo'luvchisi bo'lsin. "Eratosfen g'alviri" darsida $x\ge p\cdot p$ ekanini ko'rganmiz, demak $p$ ning ichki sikli $x$ ga tushadi. $p$ dan kichik tub sonlar $x$ ni bo'lmaydi va unga yozmaydi. Shuning uchun birinchi yozilgan son — $p$.

$x$ tub bo'lsa, unga boshqa tub son yozmaydi. Sikl $x$ ga kelganda katak bo'sh va `spf[x] = x` bo'ladi.

</details>

## Amalga oshirish

Chizmadagi kataklar kodda — `spf`, bo'sh katak — 0. `f` ga bitta sonning ko'paytuvchilari yig'iladi.

```cpp
#include <bits/stdc++.h>
using namespace std;

const int MAXV = 10000000;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // spf[x] — x ning eng kichik tub bo'luvchisi, 0 — hali yozilmagan.
    vector<int> spf(MAXV + 1, 0);
    for (int p = 2; p <= MAXV; p++) {
        if (spf[p] != 0) continue;         // p murakkab
        spf[p] = p;
        if (1LL * p * p > MAXV) continue;  // karralilariga borish shart emas
        for (int j = p * p; j <= MAXV; j += p) {
            if (spf[j] == 0) spf[j] = p;
        }
    }

    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        vector<int> f;
        while (x > 1) {
            f.push_back(spf[x]);
            x /= spf[x];
        }
        for (int k = 0; k < (int)f.size(); k++) {
            if (k > 0) cout << ' ';
            cout << f[k];
        }
        cout << '\n';
    }
    return 0;
}
```

- Tashqi sikl `MAXV` gacha boradi, $\sqrt{\texttt{MAXV}}$ da to'xtamaydi. Katta tub sonlar ham `spf[p] = p` qiymatini olishi kerak.
- `p * p` katta $p$ da `int` ga sig'maydi. `1LL` — `long long` turidagi 1, shuning uchun `1LL * p * p` `long long` da hisoblanadi.
- Jadval so'rovlardan oldin bir marta quriladi. Kirishda faqat kichik sonlar bo'lsa ham, u `MAXV` gacha tayyorlanadi.
- `spf` turi `int`: katta tub sonda katakka $10^7$ ga yaqin son yoziladi.

## Misol

Avval kichik jadval: `MAXV` $=25$ bo'lsin. "Yangi" — shu qadamda birinchi marta to'lgan karralilar:

| `p` | Yangi | Harakat |
|---|---|---|
| 2 | $4,6,\dots,24$ | hammasi bo'sh |
| 3 | $9,15,21$ | 12, 18, 24 band |
| 4 | — | o'tamiz |
| 5 | $25$ | $25=5\cdot5$ |
| 7 | — | $49>25$ |

7 dan keyingi tub sonlar ham faqat o'z katagini to'ldiradi. Shuning uchun `spf[23] = 23`.

Endi to'liq jadval bilan $x=350$ ni ajratamiz:

| № | `x` | `spf[x]` | Yangi `x` |
|---|---|---|---|
| 1 | 350 | 2 | 175 |
| 2 | 175 | 5 | 35 |
| 3 | ? | ? | ? |
| 4 | ? | ? | ? |

Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur qanday qator chiqaradi? $x=23$ necha qadam oladi? E'tibor bering: 5 ketma-ket ikki marta uchraydi, chunki $350=2\cdot5\cdot5\cdot7$.

<details>
<summary>Tekshirish</summary>

| № | `x` | `spf[x]` | Yangi `x` |
|---|---|---|---|
| 3 | 35 | 5 | 7 |
| 4 | 7 | 7 | 1 |

Dastur `2 5 5 7` chiqaradi. 23 tub: `spf[23] = 23`, bitta qadamdan keyin $x=1$.

</details>

## Murakkablik

Jadval — o'sha g'alvirning o'zi: **$O(n\log\log n)$**, bu yerda $n=10^7$. Ichki sikl "Eratosfen g'alviri" darsidagidek $22\,850\,051$ marta aylanadi.

Har bir so'rov **$O(\log x)$**: har qadamda $x$ kamida ikki baravar kichrayadi. $2^{23}=8\,388\,608$ sig'adi, $2^{24}$ esa $10^7$ dan katta, demak ko'pi bilan 23 qadam. Hamma so'rovga $4{,}6\cdot10^6$ qadam yetadi, sodda usulda $6{,}3\cdot10^8$ edi. Bizda eng yomon test jadval bilan birga taxminan 0,1 soniya ishladi.

Xotira **$O(n)$**: $10^7$ ta `int` — 40 MB.

Bu — tanish g'oya, **oldindan hisoblash (precomputation)**. Bir marta jadval tuzamiz, keyin har bir so'rov arzon bo'ladi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Birinchi ikkitasida `MAXV` va tayyor `spf` global deb hisoblaymiz.

### Ko'p sonlarning bo'luvchilari soni

"$2\cdot10^5$ ta son berilgan. Har birining nechta bo'luvchisi bor?"

"Faktorizatsiya" darsidagi formula: har bir daraja ko'rsatkichiga 1 qo'shib, ko'paytiramiz. Bir xil tub sonlar ketma-ket chiqadi, ularni birga sanaymiz:

```cpp
int divisorCount(int x) {
    int res = 1;
    while (x > 1) {
        int p = spf[x], e = 0;
        while (x % p == 0) {
            x /= p;
            e++;
        }
        res *= e + 1;
    }
    return res;
}
```

$360=2^3\cdot3^2\cdot5$ da $4\cdot3\cdot2=24$.

### Umumiy tub bo'luvchi

"Sonlardan eng ko'p nechtasini tanlash mumkin, tanlanganlarning EKUB i 1 dan katta bo'lsin?"

EKUB 1 dan katta bo'lsa, uning tub bo'luvchisi bor. Demak, tanlangan sonlarning hammasi bitta tub $p$ ga bo'linadi. Har bir $p$ ga nechta son bo'linishini sanaymiz va eng kattasini olamiz. Ajratish bu yerda — yechimning bir qadami:

```cpp
vector<int> cnt(MAXV + 1, 0);  // cnt[p] — p ga bo'linadigan sonlar
for (int x : a) {              // a — berilgan sonlar
    while (x > 1) {
        int p = spf[x];
        cnt[p]++;
        while (x % p == 0) x /= p;  // p ni bu son uchun bir marta sanaymiz
    }
}
int best = *max_element(cnt.begin(), cnt.end());
```

$[2,3,4,6,7]$ da 2 ga uchta son bo'linadi: 2, 4, 6. Javob 3.

### Chiziqli g'alvir

"Jadvalni har bir katakka aynan bir marta yozib quring."

Oddiy g'alvir 30 ga uch marta boradi. **Chiziqli g'alvir (linear sieve)** da esa har bir murakkab son faqat bitta yo'l bilan hosil qilinadi: `i * p`, bu yerda $p$ — uning eng kichik tub bo'luvchisi. 30 faqat $15\cdot2$ dan chiqadi. Buning uchun har bir $i$ ni `spf[i]` dan katta bo'lmagan tub sonlarga ko'paytiramiz:

```cpp
vector<int> spf(n + 1, 0), primes;
for (int i = 2; i <= n; i++) {
    if (spf[i] == 0) {
        spf[i] = i;
        primes.push_back(i);
    }
    for (int p : primes) {
        if (p > spf[i] || 1LL * i * p > n) break;
        spf[i * p] = p;
    }
}
```

Vaqt $O(n)$, tub sonlar ro'yxati ham tayyor bo'ladi. Amalda farq kichik: $n=10^7$ da bizda 0,10 soniya, oddiy g'alvirda 0,11.

## Ko'p uchraydigan xatolar

### Tashqi siklni $\sqrt n$ da to'xtatish

> [!WARNING]
> O'tgan darsdagi `p * p <= n` sharti ko'chirib olinsa, katta tub sonlarning katagi 0 bo'lib qoladi. 360 va 1001 to'g'ri ajraladi, shuning uchun xato ko'rinmaydi. Qarshi misol: $x=9\,999\,991$ — `x /= spf[x]` nolga bo'ladi va dastur yiqiladi. Tuzatish: tashqi sikl `MAXV` gacha borsin.

### Band katakni qayta yozish

`if (spf[j] == 0)` unutilsa, katakda eng kichik tub bo'luvchi qolmaydi. Qarshi misol: $x=12$. Unga 2 dan keyin 3 yoziladi va `2 2 3` o'rniga `3 2 2` chiqadi. Tuzatish: faqat bo'sh katakka yozing.

### `p * p` ning to'lib ketishi

`if (p * p > MAXV)` yozilsa, ko'paytma `int` da hisoblanadi. Tashqi sikl katta $p$ larga ham boradi, $p=46\,349$ da kvadrat `int` ga sig'maydi va manfiy bo'lib qolishi mumkin. Unda `j` ham manfiy: dastur massivdan chiqadi. Tuzatish: `1LL * p * p`.

## Xulosa

- `spf[x]` — $x$ ning eng kichik tub bo'luvchisi, g'alvirda uni birinchi o'chirgan tub son.
- Jadval bir marta quriladi: tashqi sikl $n$ gacha, yozish faqat bo'sh katakka.
- Ajratish: $x=1$ bo'lguncha `x /= spf[x]`, $10^7$ gacha ko'pi bilan 23 qadam.
- Xotira: $n=10^7$ da 40 MB.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| sonlar $10^5$ tadan ko'p, har biri $10^7$ gacha, tub ko'paytuvchilari kerak | `spf` jadvali |
| "har bir sonning bo'luvchilari soni" | `spf` bilan ajratib, darajalarni sanash |
| "EKUB i 1 dan katta bo'lgan eng ko'p son" | har bir tub songa nechta son bo'linishini sanash |
| tub sonlar ro'yxati va `spf` birga kerak | chiziqli g'alvir |
| sodda usul har bir son uchun $i=2$ dan qayta qidiradi | bo'luvchini jadvaldan o'qing |

**Ishlamaydi:** sonlar $10^7$ dan ancha katta bo'lsa. $n=10^8$ da `spf` 400 MB oladi va 256 MB ga sig'maydi. $10^{12}$ gacha bitta son uchun "Faktorizatsiya" darsidagi sinab bo'lish kerak.

**Adashtirmang:** faqat "tubmi yoki yo'qmi" so'ralsa, "Eratosfen g'alviri" darsidagi `isPrime` yetadi. U 32 baravar kam xotira oladi.

Keyingi darsda sonlardan graflarga qaytamiz va graf bo'ylab chuqurlik bo'yicha yurishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Eng kichik tub bo'luvchi | Smallest prime factor (SPF) | $x$ ni bo'ladigan eng kichik tub son. Tub $x$ da — uning o'zi. |
| Oldindan hisoblash | Precomputation | So'rovlarni tez bajarish uchun ma'lumotni avvaldan tayyorlab qo'yish. |
| Chiziqli g'alvir | Linear sieve | Har bir murakkab songa bir marta yozib, `spf` ni $O(n)$ da topish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: `spf[49]`, `spf[77]`, `spf[91]`, `spf[97]`.
2. 1024 va 2310 ni `spf` bilan ajratish necha qadam oladi?
3. Xato qayerda? "Umumiy tub bo'luvchi" kodida ichki `while` o'rniga bitta `x /= p` yozilgan. $[4,3]$ da nima chiqadi?
4. Bu yerda shu usul ishlaydimi? 100 ta son berilgan, har biri $10^{12}$ gacha. Har birini ajrating.
5. Chiziqli g'alvirda 84 qaysi $i$ va $p$ da yoziladi? Nega $i=28$, $p=3$ da emas?

<details>
<summary>Javoblarni ko'rish</summary>

1. 7, 7, 7 va 97. $49=7\cdot7$, $77=7\cdot11$, $91=7\cdot13$, 97 tub.
2. $1024=2^{10}$ — 10 qadam. $2310=2\cdot3\cdot5\cdot7\cdot11$ — 5 qadam.
3. 1 o'rniga 2 chiqadi: 4 soni `cnt[2]` ni ikki marta oshiradi.
4. Yo'q: $10^{12}$ ta katak xotiraga sig'maydi. Sonlar kam, sinab bo'lish yetadi: $100\cdot10^6=10^8$ qadam.
5. $i=42$, $p=2$ da. `spf[28] = 2`, shuning uchun $i=28$ da sikl 3 ga yetmasdan to'xtaydi.

</details>
