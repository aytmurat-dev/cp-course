---
summary: "G'alvirda har bir sonning eng kichik tub bo'luvchisini saqlab, 10^7 gacha istalgan sonni O(log x) da ajratish."
prerequisites: [sieve, factorization]
---

## Kirish

Telefon kitobchasida ism bo'yicha raqam qidirish oson, chunki kitobcha bir marta tartiblab tayyorlangan. Har safar shahardagi hamma uyni aylanib chiqib so'rash esa juda uzoq ish bo'lardi. Sonlar bilan ham shunday: "Faktorizatsiya" darsidagi sinab bo'lish bitta son uchun yaxshi, lekin yuz minglab son kelganda har birini boshidan bo'lib chiqish qimmat. Eratosfen g'alviri esa har bir murakkab sonni kim "o'chirganini" biladi — bu ma'lumotni yozib qo'ysak, tayyor "kitobcha" hosil bo'ladi. Bu darsda shu kitobchani tuzishni va $10^7$ gacha bo'lgan istalgan sonni 23 tadan ko'p bo'lmagan qadamda tub ko'paytuvchilarga ajratishni o'rganasiz.

## Muammo

$q$ ta son berilgan. Har birini tub ko'paytuvchilarga ajrating.

- **Kirish:** birinchi qatorda $q$, keyingi $q$ ta qatorda bittadan son $x$.
- **Chiqish:** har bir $x$ uchun alohida qatorda uning tub ko'paytuvchilari o'sish tartibida, takrorlanishi bilan.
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

$360=2^3\cdot3^2\cdot5$, shuning uchun 2 uch marta, 3 ikki marta yoziladi. 97 tub. $1001=7\cdot11\cdot13$.

"Faktorizatsiya" darsidagi sinab bo'lish bilan har bir son $O(\sqrt x)$ qadam oladi. Eng yomon holat — hamma $x$ lar $10^7$ ga yaqin tub son, masalan $9\,999\,991$: har biri uchun $i=2,\dots,3162$, ya'ni $3161$ ta bo'lish. Jami $2\cdot10^5\cdot3161\approx6{,}3\cdot10^8$ ta bo'lish. Bizning kompyuterda bu test 2,2 soniya ishladi — vaqt chegarasidan ikki baravar ko'p.

## G'oya

### G'alvir kim o'chirganini biladi

"Eratosfen g'alviri" darsidagi g'alvirni eslang: tub sonlarni o'sish tartibida olib, ularning karralilarini o'chirgan edik. Har bir murakkab $j$ ni **birinchi** bo'lib o'chirgan tub son — uning eng kichik tub bo'luvchisi. Masalan, 30 ni avval 2, keyin 3, keyin 5 o'chiradi; birinchisi 2. Endi `false` o'rniga shu sonni yozib qo'yamiz. $x\ge2$ ni bo'ladigan eng kichik tub son uning **eng kichik tub bo'luvchisi (smallest prime factor, SPF)** deyiladi, uni `spf[x]` massivida saqlaymiz. Tub $p$ uchun `spf[p] = p`.

G'alvirga ikki o'zgartirish kiritamiz:

1. `spf[j]` ga faqat u hali 0 bo'lsa yozamiz — shunda birinchi kelgan, ya'ni eng kichik tub son saqlanadi.
2. Tashqi sikl $\sqrt n$ da emas, $n$ gacha boradi: $\sqrt n$ dan katta tub sonlar ham `spf[p] = p` qiymatini olishi kerak. Ichki sikl esa avvalgidek faqat $p\cdot p\le n$ bo'lganda ishlaydi.

> [!NOTE]
> To'xtang va o'ylang: `if (spf[j] == 0)` tekshiruvi olib tashlansa, $n=30$ da `spf[30]` nechaga teng bo'ladi? 30 qanday ajraladi?

30 ga $p=2$, $p=3$ va $p=5$ ($30\ge25$) yozadi, oxirgisi qoladi: `spf[30] = 5`. Ajratish baribir to'g'ri ko'paytuvchilarni beradi, chunki 5 ham tub bo'luvchi: $30\to6\to3\to1$, ya'ni `5 2 3`. Lekin tartib buziladi va "eng kichik" ma'nosi yo'qoladi — bunga tayangan kod xato ishlaydi.

### Jadval bo'yicha ajratish

`spf` tayyor bo'lsa, faktorizatsiya qidiruvsiz bajariladi: $p=$ `spf[x]` ni yozamiz, $x$ ni $p$ ga bo'lamiz va $x=1$ bo'lguncha takrorlaymiz. "Faktorizatsiya" darsidagi "eng kichik bo'luvchini qayta-qayta ajratamiz" g'oyasining o'zi, faqat eng kichik bo'luvchini qidirmaymiz — jadvaldan o'qiymiz:

$$
360\xrightarrow{\;2\;}180\xrightarrow{\;2\;}90\xrightarrow{\;2\;}45\xrightarrow{\;3\;}15\xrightarrow{\;3\;}5\xrightarrow{\;5\;}1.
$$

Har bir qadamda $x$ kamida ikki baravar kichrayadi, shuning uchun qadamlar soni $\log_2x$ dan oshmaydi. $2^{23}=8\,388\,608\le10^7<2^{24}$, demak $10^7$ gacha sonda ko'pi bilan 23 qadam — $8\,388\,608$ ning o'zi uchun.

### Nega bu to'g'ri?

Qurilgandan keyin har bir $x\ge2$ uchun `spf[x]` — $x$ ning eng kichik tub bo'luvchisi.

- $x$ tub bo'lsa, undan kichik hech bir tub son uni bo'lmaydi va `spf[x]` ga hech kim yozmaydi. Tashqi sikl $x$ ga yetganda `spf[x] == 0`, shuning uchun `spf[x] = x`.
- $x$ murakkab va $p$ — uning eng kichik tub bo'luvchisi bo'lsin. "Eratosfen g'alviri" darsidagi mulohaza bo'yicha $x\ge p^2$, demak $p$ ning ichki sikli $x$ ga tushadi. $p$ dan kichik tub sonlar $x$ ni bo'lmaydi va unga tegmaydi. Shuning uchun `spf[x]` ga birinchi bo'lib $p$ yoziladi, keyingilarni esa tekshiruv to'xtatadi. Tashqi sikl $x$ ga yetganda `spf[x]` allaqachon 0 emas — murakkab son tub deb hisoblanmaydi.

Ajratish to'g'riligi: $x=p\cdot(x/p)$, shuning uchun $x/p$ ning ko'paytuvchilarini yozish qoldi. $x/p$ ning har bir tub bo'luvchisi $x$ ni ham bo'ladi, demak u $p$ dan kichik emas — ko'paytuvchilar o'z-o'zidan o'sish tartibida chiqadi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

const int MAXV = 10000000;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // spf[x] — x ning eng kichik tub bo'luvchisi (x >= 2 uchun).
    vector<int> spf(MAXV + 1, 0);
    for (int p = 2; p <= MAXV; p++) {
        if (spf[p] != 0) continue;            // p murakkab, spf[p] allaqachon yozilgan
        spf[p] = p;                           // p tub
        if (1LL * p * p > MAXV) continue;     // p^2 > MAXV: o'chiradigan karrali yo'q
        for (int j = p * p; j <= MAXV; j += p) {
            if (spf[j] == 0) spf[j] = p;      // faqat birinchi kelgan, ya'ni eng kichik p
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

- Jadval so'rovlardan oldin, bir marta, `MAXV` $=10^7$ gacha quriladi. Keyin har bir so'rov faqat jadvaldan o'qiydi.
- `spf` — `int`: tub $p$ uchun `spf[p] = p` $10^7$ gacha boradi, `char` yoki `short` ga sig'maydi.
- `1LL * p * p`: bu yerda tashqi sikl $10^7$ gacha boradi va $p\ge46\,341$ da `p * p` `int` ga sig'maydi. Tekshiruvdan o'tgan $p\le3162$ uchun esa `j = p * p` xavfsiz.
- Indeks — sonning o'zi: `spf[x]` $x$ haqida, 0 va 1 kataklari ishlatilmaydi.
- `f` da ko'pi bilan 23 ta son bo'ladi. Shartda $x\ge2$; $x=1$ kelsa, sikl ishlamaydi va bo'sh qator chiqadi.

## Misol

Avval kichik jadvalni, $n=30$ uchun `spf` qurilishini kuzatamiz:

| $p$ | `spf[p]` | `spf[j] = p` yozilgan $j$ lar | `spf[j]` band, o'tkazilgan $j$ lar |
|---|---|---|---|
| 2 | 2 | 4, 6, 8, …, 28, 30 (14 ta) | — |
| 3 | 3 | 9, 15, 21, 27 | 12, 18, 24, 30 |
| 4 | — | murakkab, `spf[4] = 2` | — |
| 5 | 5 | 25 | 30 |
| 7, 11, 13, 17, 19, 23, 29 | o'zi | ichki sikl yo'q ($p^2>30$) | — |

Natijada juft sonlarda `spf` $=2$, 9, 15, 21, 27 da 3, 25 da 5, tub sonlarda esa sonning o'zi. 6 va 8 da tashqi sikl `continue` qiladi, chunki ular allaqachon band.

Endi $10^7$ gacha qurilgan jadval bilan namunadagi $x=360$ ni ajratamiz:

| Qadam | $x$ | `spf[x]` | `f` ga qo'shildi | $x$ / `spf[x]` |
|---|---|---|---|---|
| 1 | 360 | 2 | 2 | 180 |
| 2 | 180 | 2 | 2 | 90 |
| 3 | 90 | 2 | 2 | 45 |
| 4 | 45 | 3 | 3 | 15 |
| 5 | 15 | 3 | 3 | 5 |
| 6 | 5 | 5 | 5 | 1 |

Olti qadam — 360 ning tub ko'paytuvchilari soni (takrorlanishi bilan). $x=1001$ da `spf[1001] = 7`, `spf[143] = 11`, `spf[13] = 13`: uch qadam. $x=97$ da `spf[97] = 97`: bir qadam.

## Murakkablik

Jadvalni qurish — g'alvirning o'zi: **$O(n\log\log n)$**. $n=10^7$ da tashqi sikl $10^7$ qadam, ichki sikl esa "Eratosfen g'alviri" darsidagidek $22\,850\,051$ marta aylanadi. Bizning kompyuterda qurish taxminan 0,1 soniya oladi. Har bir so'rov **$O(\log x)$**, ko'pi bilan 23 qadam; $2\cdot10^5$ ta so'rov uchun $4{,}6\cdot10^6$ qadamdan oshmaydi. Sinab bo'lishli usul 2,2 soniya ishlagan eng yomon test bu dastur bilan 0,16 soniyada tugadi.

Xotira **$O(n)$**, lekin bu safar qimmatroq. `spf` — $10^7+1$ ta `int`, taxminan 40 MB. Oddiy g'alvirdagi `vector<bool>` esa 1,25 MB edi: 32 baravar kam. 256 MB chegarada 40 MB bemalol sig'adi, lekin $n=10^8$ da `spf` 400 MB talab qiladi.

> [!IMPORTANT]
> Bu "Prefiks yig'indi" darsida tanishgan oldindan hisoblash g'oyasining tipik namunasi: bir marta $O(n\log\log n)$ vaqt va $O(n)$ xotira sarflab, keyin har bir so'rovni deyarli bepul bajaramiz. So'rovlar kam bo'lsa yoki sonlar $10^7$ dan ancha katta bo'lsa (masalan, $10^{12}$ gacha), "Faktorizatsiya" darsidagi sinab bo'lish yaxshiroq.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda asosiy koddagi `MAXV` va tayyor `spf` jadvali global deb hisoblaymiz (oxirgi variant bundan mustasno), ikkinchi variantda esa `a` — berilgan sonlar.

### Ko'p sonlarning bo'luvchilari soni

"Faktorizatsiya" darsidagi $d(x)=\prod(e_i+1)$ formulasini `spf` bilan hisoblaymiz. Bir xil tub sonlar ketma-ket keladi, shuning uchun ularni guruhlab sanaymiz:

```cpp
int divisorCount(int x) {          // 1 <= x <= MAXV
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

`divisorCount(360)` $=4\cdot3\cdot2=24$, `divisorCount(97)` $=2$, `divisorCount(1)` $=1$. $10^7$ gacha eng ko'p bo'luvchi $8\,648\,640$ da — 448 ta, shuning uchun `int` yetadi. Bitta so'rov $O(\log x)$. Agar 1 dan $n$ gacha **hamma** sonlar uchun $d(x)$ kerak bo'lsa, `spf` siz ham bo'ladi: har bir $k$ ning karralilariga bittadan qo'shamiz. Bu $\frac n1+\frac n2+\dots+\frac nn\approx n\ln n$ amal, $n=10^7$ da $1{,}6\cdot10^8$.

### Umumiy tub bo'luvchi

Masala: $m\le10^5$ ta son berilgan, $2\le a_i\le10^7$. EKUB i 1 dan katta bo'lgan eng katta qism to'plam necha elementdan iborat? Qism to'plamning EKUB i 1 dan katta bo'lishi uchun qandaydir tub $p$ uning hamma elementlarini bo'lishi kerak va yetarli. Demak, javob — biror $p$ ga bo'linadigan elementlarning eng ko'p soni. Har bir sonning **turli** tub bo'luvchilarini `spf` bilan topib, sanaymiz:

```cpp
vector<int> cnt(MAXV + 1, 0);        // cnt[p] — p ga bo'linadigan elementlar soni
for (int x : a) {
    while (x > 1) {
        int p = spf[x];
        cnt[p]++;
        while (x % p == 0) x /= p;   // p ni har bir son uchun bir marta sanaymiz
    }
}
int best = 0;
for (int p = 2; p <= MAXV; p++) best = max(best, cnt[p]);
```

$a=[2,3,4,6,7]$ da `cnt[2] = 3` (2, 4, 6), `cnt[3] = 2`, `cnt[7] = 1`, javob 3. Ichki `while` o'rniga bitta `x /= p` yozilsa, 4 soni `cnt[2]` ni ikki marta oshirib yuborardi. Vaqt $O(m\log A+A)$, bunda $A=10^7$; xotira yana 40 MB, jami 80 MB.

### Chiziqli g'alvir

Eratosfen g'alvirida 30 kabi sonlar bir necha marta o'tiladi. Har bir murakkab sonni **aynan bir marta** yozadigan usul ham bor — **chiziqli g'alvir (linear sieve)**. Har bir murakkab $x$ yagona ko'rinishda yoziladi: $x=p\cdot i$, bunda $p=\text{spf}(x)$ va $i=x/p$. Bunda $p\le\text{spf}(i)$. Shuning uchun har bir $i$ uchun faqat $\text{spf}(i)$ dan oshmaydigan tub $p$ larni olib, `spf[i * p] = p` yozamiz:

```cpp
vector<int> spf(n + 1, 0), primes;
for (int i = 2; i <= n; i++) {
    if (spf[i] == 0) {               // hech kim yozmagan: i tub
        spf[i] = i;
        primes.push_back(i);
    }
    for (int p : primes) {
        if (p > spf[i] || 1LL * i * p > n) break;
        spf[i * p] = p;              // i * p ning eng kichik tub bo'luvchisi — p
    }
}
```

Masalan, `spf[360]` $i=180$, $p=2$ da, `spf[45]` esa $i=15$, $p=3$ da yoziladi. $n=10^7$ da $9\,335\,420$ ta yozuv bo'ladi — bu aynan murakkab sonlar soni, vaqt **$O(n)$**. Bonus sifatida `primes` ro'yxati ham tayyor. Amalda farq kichik: bizda chiziqli g'alvir 70 ms, Eratosfen usuli 95 ms ishladi; xotira esa `primes` hisobiga 2,7 MB ko'proq.

## Ko'p uchraydigan xatolar

### Tashqi siklni $\sqrt n$ da to'xtatish

"Eratosfen g'alviri" darsidagi `p * p <= n` shartini ko'chirib olsangiz, $\sqrt n$ dan katta tub sonlarda `spf[p] = p` yozilmaydi. $x=9\,999\,991$ (tub) uchun `spf[x] == 0` va `x /= spf[x]` nolga bo'lishga aylanadi.

> [!WARNING]
> Bu xato kichik testlarda ko'rinmaydi: 360 to'g'ri ajraladi, chunki uning tub bo'luvchilari $\sqrt n$ dan kichik. $9\,999\,991$ da esa dastur nolga bo'lishdan halokatli to'xtaydi (biz sinaganimizda `Floating point exception`). Jadvalni qurgandan keyin bitta katta tub son va $2^{23}$ ni albatta sinab ko'ring.

### `spf[j]` ni qayta yozish

`if (spf[j] == 0)` tekshiruvisiz `spf[j]` da $p^2\le j$ shartini qanoatlantiradigan **eng katta** tub bo'luvchi $p$ qoladi. Ko'paytuvchilar baribir tub, lekin tartib buziladi (30 → `5 2 3`), "eng kichik tub bo'luvchi"ga tayanadigan kod esa noto'g'ri javob beradi.

### `p * p` ning to'lib ketishi

Bu darsda tashqi sikl $n$ gacha boradi, shuning uchun `p * p` `int` da hisoblansa, $p\ge46\,341$ da to'lib ketadi. Natijada `j` manfiy bo'lib, massivdan tashqariga yoziladi. Tekshiruvni `1LL * p * p > MAXV` ko'rinishida yozing.

### Xotirani hisoblamaslik

$n=10^8$ uchun `vector<int> spf` 400 MB oladi va 256 MB ga sig'maydi. Sonlar $10^8$ gacha, so'rovlar esa kam bo'lsa, "Eratosfen g'alviri" darsidagi bitli g'alvir bilan $10^4$ gacha tub sonlarni (1229 ta) toping va har bir sonni faqat shularga sinab bo'ling.

## Xulosa

- `spf[x]` — $x$ ning eng kichik tub bo'luvchisi; uni g'alvirda "birinchi o'chirgan" tub son sifatida yozamiz.
- Tashqi sikl $n$ gacha (tub sonlarga `spf[p] = p`), ichki sikl faqat $p\cdot p\le n$ da, yozish faqat `spf[j] == 0` bo'lganda.
- Faktorizatsiya: `x /= spf[x]` ni $x=1$ bo'lguncha takrorlaymiz; ko'pi bilan $\log_2x$ qadam, $10^7$ gacha 23 ta.
- Qurish $O(n\log\log n)$ (chiziqli g'alvir bilan $O(n)$), so'rov $O(\log x)$, xotira $10^7$ uchun 40 MB.
- Bo'luvchilar soni, turli tub bo'luvchilar, umumiy tub bo'luvchi kabi savollar ko'p sonlar uchun `spf` orqali tez yechiladi.

**Qachon kerak?** Ko'p sonni (yuz minglab) faktorizatsiya qilish kerak bo'lsa va sonlar $10^7$ atrofidan oshmasa: "har bir elementning tub bo'luvchilari", "bo'luvchilar soni", "umumiy tub bo'luvchili elementlar". Keyingi darsda sonlar nazariyasidan graflarga o'tamiz va grafni chuqurlik bo'yicha aylanib chiqishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Eng kichik tub bo'luvchi | Smallest prime factor (SPF) | $x\ge2$ ni bo'ladigan eng kichik tub son; tub $x$ uchun $x$ ning o'zi. |
| Oldindan hisoblash | Precomputation | So'rovlarni tez bajarish uchun ma'lumotni avvaldan tayyorlab qo'yish. |
| Chiziqli g'alvir | Linear sieve | Har bir murakkab sonni bir marta yozib, `spf` va tub sonlarni $O(n)$ da topish. |

### O'zingizni tekshiring

1. `spf[49]`, `spf[77]`, `spf[91]` va `spf[97]` nechaga teng?
2. 1024 va $9\,699\,690$ ni `spf` bilan ajratish necha qadam oladi?
3. Nega bu darsda tashqi sikl $\sqrt n$ da emas, $n$ gacha boradi? Aks holda $x=9\,999\,991$ da nima bo'ladi?
4. Umumiy tub bo'luvchi variantida $a=[6,10,15]$ bo'lsa, `cnt[2]`, `cnt[3]`, `cnt[5]` va javob nechaga teng?
5. Chiziqli g'alvirda `spf[84]` qaysi $i$ va $p$ da yoziladi? Nega $i=28$, $p=3$ da yozilmaydi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 7, 7, 7 va 97: $49=7^2$, $77=7\cdot11$, $91=7\cdot13$, 97 esa tub.
2. $1024=2^{10}$ — 10 qadam. $9\,699\,690=2\cdot3\cdot5\cdot7\cdot11\cdot13\cdot17\cdot19$ — 8 qadam.
3. $\sqrt n$ dan katta tub sonlarda `spf[p] = p` yozilishi kerak. Aks holda `spf[9999991] == 0` bo'lib qoladi va `x /= spf[x]` nolga bo'lishga aylanadi.
4. `cnt[2] = 2` (6, 10), `cnt[3] = 2` (6, 15), `cnt[5] = 2` (10, 15). Javob 2: uchala sonning EKUB i 1, lekin istalgan ikkitasiniki 1 dan katta.
5. $84=2\cdot42$: $i=42$, $p=2$. $i=28$ da `spf[28] = 2`, shuning uchun sikl $p=2$ dan keyin to'xtaydi ($3>2$) va $28\cdot3$ ga yozmaydi.

</details>
