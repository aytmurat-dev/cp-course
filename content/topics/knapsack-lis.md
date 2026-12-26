---
summary: "Ikki klassik DP: 0/1 ryukzak bitta massiv bilan O(nW) da va eng uzun o'suvchi qism ketma-ketlik O(n log n) da."
prerequisites: [dp-2d, binary-search]
---

## Kirish

Sayohatga chiqyapsiz. Ryukzak 6 kg dan ortiq ko'tarmaydi, har bir narsaning o'z og'irligi va foydasi bor. Qaysilarini olasiz?

Boshqa vaziyat: sportchining har kungi natijalari yozilgan. Ba'zi kunlarni tashlab, natija faqat o'sib boradigan eng uzun ro'yxatni topmoqchisiz.

Ikkalasi ham DP ning mashhur masalasi. Bu darsda birinchisini bitta massiv bilan, ikkinchisini ikkilik qidiruv yordamida tez yechishni o'rganasiz.

## Muammo

### Ryukzak

$n$ ta buyum bor, $i$-buyumning og'irligi $w_i$, qiymati $v_i$. Ryukzakning **sig'imi (capacity)** $W$: tanlangan buyumlar og'irligi jami $W$ dan oshmasin. Har bir buyumni yo olamiz, yo olmaymiz. Eng katta umumiy qiymatni toping. Bu **0/1 ryukzak (0/1 knapsack)** masalasi deyiladi.

- **Kirish:** birinchi qatorda $n$ va $W$, keyingi $n$ ta qatorda $w_i$ va $v_i$.
- **Chiqish:** eng katta umumiy qiymat.
- **Cheklovlar:** $1\le n\le100$, $1\le W\le10^5$, $1\le w_i\le W$, $1\le v_i\le10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4 6
2 3
3 4
4 5
5 7
```

Chiqish:

```text
8
```

1- va 3-buyumlarni olamiz: og'irlik $2+4=6$, qiymat $3+5=8$. Har kilogrammi eng foydalisidan boshlasak-chi? Avval 1-buyum, keyin 2-buyum olinadi. Boshqasi sig'maydi va 7 chiqadi: greedy adashdi.

Sodda usul — hamma to'plamlarni sinash. Ular $2^n$ ta, $n=100$ da taxminan $1{,}3\cdot10^{30}$. Vaqt qayerga ketyapti? Og'irligi bir xil bo'lgan minglab to'plam alohida-alohida davom ettiriladi, holbuki ulardan eng qimmati yetadi.

### Eng uzun o'suvchi qism ketma-ketlik

$n$ ta sondan iborat $a_1,\dots,a_n$ massiv berilgan. "2D dinamik dasturlash" darsidagidek, ba'zi elementlarni o'chirib, qolganlarining tartibini saqlaymiz. Har bir qolgan son oldingisidan qat'iy katta bo'lsin. Eng ko'pi bilan nechta son qoladi? Bu **eng uzun o'suvchi qism ketma-ketlik (longest increasing subsequence, LIS)** masalasi.

- **Kirish:** birinchi qatorda $n$, ikkinchi qatorda $a_1,\dots,a_n$.
- **Chiqish:** LIS uzunligi.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $|a_i|\le10^9$. Vaqt va xotira chegarasi o'sha.

Kirish:

```text
8
3 1 4 1 5 9 2 6
```

Chiqish:

```text
4
```

Masalan, `1 4 5 9` yoki `3 4 5 6`.

Sodda usul — bir o'lchamli DP. `f[i]` — `a[i]` bilan tugaydigan eng uzun o'suvchi qism ketma-ketlik uzunligi:

```cpp
vector<int> f(n, 1);
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++)
        if (a[j] < a[i]) f[i] = max(f[i], f[j] + 1);
// Javob: f dagi eng katta son
```

$n=2\cdot10^5$ da bu $2\cdot10^{10}$ ta solishtirish, vaqtga sig'maydi. Vaqt qayerga ketyapti? Har bir yangi son oldingi hamma sonlar bilan solishtiriladi.

## G'oya

### Ryukzak: buyumlarni bittalab qo'shamiz

Ustun — ryukzak sig'imi $c$. Katakda — shu sig'imga joylanadigan eng katta qiymat. 0-qatorda hali buyum yo'q. Keyingi har bir qatorda bitta yangi buyumga ruxsat beramiz:

| № | $0$ | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ |
|---|---|---|---|---|---|---|---|
| 0 | $0$ | $0$ | $0$ | $0$ | $0$ | $0$ | $0$ |
| 1 | $0$ | $0$ | $3$ | $3$ | $3$ | $3$ | $3$ |
| 2 | $0$ | $0$ | $3$ | $4$ | $4$ | $7$ | $7$ |
| 3 | $0$ | $0$ | $3$ | $4$ | $5$ | $7$ | $8$ |
| 4 | $0$ | $0$ | $3$ | $4$ | $5$ | $7$ | $8$ |

1. 1-buyum (2 kg, qiymati 3) sig'im 2 dan boshlab sig'adi.
2. 2-buyum (3 kg, 4). Sig'im 5 da uni olsak, 2 kg joy qoladi. Oldingi qatorda 2 kg ga 3 yozilgan: $3+4=7$.
3. 3-buyum (4 kg, 5). Sig'im 6 da olmasak 7, olsak $3+5=8$. Kattasi 8.
4. 4-buyum (5 kg, 7). Sig'im 6 da olsak, 1 kg joy qoladi: $0+7=7$. Olmaganimiz yaxshi, 8 qoladi.

**Har bir katak uchun oldingi qatordan ikki son yetadi: xuddi shu sig'imdagi va buyum og'irligicha chapdagi.**

Bu ikki o'lchamli DP. $dp_{i,c}$ — birinchi $i$ ta buyumdan, og'irligi $c$ dan oshmagan holda, eng katta qiymat:

$$
dp_{i,c}=\max(dp_{i-1,c},\ dp_{i-1,c-w_i}+v_i)
$$

Masalan, $dp_{3,6}=\max(7,\ 3+5)=8$. $c<w_i$ bo'lsa, buyum sig'maydi va faqat birinchi son qoladi.

Qator faqat oldingisiga tayanadi, shuning uchun bitta massiv `dp[c]` ham yetadi. Uni **o'ngdan chapga** yangilaymiz. Shunda `dp[c]` ga navbat kelganda chapdagi `dp[c - w]` hali eski, ya'ni oldingi qatordagi son bo'ladi.

> [!NOTE]
> To'xtang va o'ylang: massivni chapdan o'ngga yangilasak, 1-buyumdan (2 kg, qiymati 3) keyin `dp[4]` nechaga teng bo'ladi?

<details>
<summary>Javobni ko'rish</summary>

6 ga. `dp[2]` allaqachon 3 bo'lgan, `dp[4]` esa `dp[2] + 3`. Bitta buyum ikki marta olingan bo'lib qoladi. Namunada oxirgi javob 8 o'rniga 9 chiqadi.

</details>

Chapdan o'ngga yurish — boshqa masalaning yechimi. Har bir buyumdan istalgancha olish mumkin bo'lsa, masala **cheklanmagan ryukzak (unbounded knapsack)** deyiladi va aynan shunday yechiladi. "Dinamik dasturlashga kirish" darsidagi tangalar ham shunday edi.

### LIS: eng kichik oxirlar

Endi LIS namunasini qo'lda yechamiz. Uzunligi bir xil ketma-ketliklardan oxiri kichigi foydali: uni davom ettirish osonroq. Shuning uchun har bir uzunlikka bitta son yozamiz — shu uzunlikdagi ketma-ketliklarning eng kichik oxiri. "Son" — navbatdagi element, qolgan ustunlar — uzunliklar:

| Son | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|
| $3$ | $3$ | | | |
| $1$ | $1$ | | | |
| $4$ | $1$ | $4$ | | |
| $1$ | $1$ | $4$ | | |
| $5$ | $1$ | $4$ | $5$ | |
| $9$ | $1$ | $4$ | $5$ | $9$ |
| $2$ | $1$ | $2$ | $5$ | $9$ |
| $6$ | $1$ | $2$ | $5$ | $6$ |

- 4 kelganda u 1 dan katta: `1 4` hosil bo'ldi, yangi uzunlik ochildi. 5 va 9 da ham shunday.
- 2 kelganda `1 2` hosil bo'ldi. Uzunligi 2, oxiri 4 dan kichik, shuning uchun 4 o'rniga 2 yozildi.
- 6 kelganda `1 4 5 6` hosil bo'ldi va 9 o'rniga 6 yozildi.

To'rtta katak to'ldi, javob 4.

**Qator doim o'sib turadi, yangi son esa undagi o'zidan kichik bo'lmagan birinchi sonning o'rniga yoziladi.**

Shu qatorni `tails` deb ataymiz: `tails[k]` — uzunligi $k+1$ bo'lgan ketma-ketliklarning eng kichik oxiri. Har bir $x$ uchun:

1. `tails` da $x$ dan kichik bo'lmagan birinchi sonni ikkilik qidiruv bilan topamiz.
2. Topilsa, uni $x$ ga almashtiramiz.
3. Topilmasa, $x$ hammasidan katta: uni oxiriga qo'shamiz.

`tails` uzunligi — javob. Lekin uning o'zi LIS emas. Namunada oxirida `1 2 5 6` turibdi, massivda esa 2 soni 5 dan keyin keladi.

### Nega bu to'g'ri?

**Ryukzak.** Har bir to'plamda $i$-buyum yo bor, yo yo'q. Birinchi holda qolgan buyumlarga $c-w_i$ joy qoladi, ikkinchi holda hamma $c$ joy. Ikkalasining eng yaxshisi oldingi qatorda tayyor turibdi.

**LIS.** `tails` o'sib turishi tasodif emas. `1 4 5` ning oxirgi sonini olib tashlasak, oxiri 5 dan kichik, uzunligi 2 bo'lgan ketma-ketlik qoladi. Demak, uzunlik 2 dagi eng kichik oxir albatta uzunlik 3 dagidan kichik. Shuning uchun ikkilik qidiruv ishlaydi.

<details>
<summary>To'liq isbot</summary>

$x$ keldi va `tails[p]` — $x$ dan kichik bo'lmagan birinchi son bo'lsin. `tails[p - 1]` $<x$, demak uzunligi $p$ bo'lgan ketma-ketlikka $x$ ni ulab, uzunligi $p+1$, oxiri $x$ bo'lganini olamiz. `tails[p]` ni $x$ ga almashtirish to'g'ri. $x$ bilan tugaydigan uzunroq ketma-ketlik yo'q: buning uchun uzunligi $p+1$, oxiri $x$ dan kichigi kerak, lekin bunday oxirlarning eng kichigi `tails[p]` $\ge x$. Kichikroq uzunliklarda oxirlar $x$ dan kichik, ular o'zgarmaydi.

</details>

## Amalga oshirish

### Ryukzak

Jadvalning joriy qatori kodda — `dp`, sig'im — `c`.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, W;
    cin >> n >> W;

    // dp[c] — og'irligi c dan oshmaydigan to'plamning eng katta qiymati.
    vector<long long> dp(W + 1, 0);
    for (int i = 0; i < n; i++) {
        int w, v;
        cin >> w >> v;
        for (int c = W; c >= w; c--) {  // kamayib: dp[c - w] hali eski
            dp[c] = max(dp[c], dp[c - w] + v);
        }
    }

    cout << dp[W] << '\n';
    return 0;
}
```

- Buyum o'qilishi bilan ishlatiladi, `w` va `v` ni massivda saqlash shart emas.
- `long long` kerak: javob $100\cdot10^9=10^{11}$ gacha yetadi.

### LIS

Bu funksiya LIS uzunligini qaytaradi. `main` da massivni o'qib, uni chaqirish yetadi. `lower_bound` — "Ikkilik qidiruv asoslari" darsidagi funksiya: `x` dan kichik bo'lmagan birinchi o'rinni topadi.

```cpp
int lisLength(vector<int> a) {
    // tails[k] — uzunligi k + 1 bo'lgan ketma-ketliklarning eng kichik oxiri.
    vector<int> tails;
    for (int x : a) {
        int p = lower_bound(tails.begin(), tails.end(), x) - tails.begin();
        if (p == (int)tails.size()) tails.push_back(x);  // yangi uzunlik
        else tails[p] = x;                               // kichikroq oxir
    }
    return tails.size();
}
```

- `p` — topilgan o'rin. Bunday son bo'lmasa, `p` massiv uzunligiga teng bo'ladi.

## Misol

**Ryukzak:** $W=5$, buyumlar $(2,3)$, $(3,4)$, $(4,6)$. Har bir buyumdan keyingi `dp`:

| № | $0$ | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|---|
| 1 | $0$ | $0$ | $3$ | $3$ | $3$ | $3$ |
| 2 | $0$ | $0$ | $3$ | $4$ | $4$ | $7$ |
| 3 | $0$ | $0$ | ? | ? | ? | ? |

**LIS:** $a=[5,5,2,7,3,3]$, takrorlanadigan sonlar bor:

| $x$ | `p` | `tails` |
|---|---|---|
| $5$ | 0 | $5$ |
| $5$ | 0 | $5$ |
| $2$ | 0 | $2$ |
| $7$ | 1 | $2,7$ |
| $3$ | ? | ? |
| $3$ | ? | ? |

Ikkinchi 5 yangi uzunlik ochmadi: qat'iy o'sish kerak, teng son davom ettirmaydi. So'roq belgilarini o'zingiz to'ldiring.

<details>
<summary>Tekshirish</summary>

Ryukzakning 3-qatori: $0,0,3,4,6,7$. Sig'im 5 da $\max(7,\ 0+6)=7$: eng qimmat buyum javobga kirmadi.

LIS da ikkala 3 uchun ham `p = 1`, `tails` $=2,3$. Javob 2.

</details>

## Murakkablik

**Ryukzak.** Har bir buyum uchun ko'pi bilan $W$ ta katak yangilanadi. Vaqt **$O(nW)$**: $100\cdot10^5=10^7$ ta amal. Xotira **$O(W)$**, taxminan 0,8 MB. To'liq jadval 81 MB olardi.

**LIS.** Har bir son uchun bitta ikkilik qidiruv, ko'pi bilan 18 qadam. Vaqt **$O(n\log n)$**: taxminan $3{,}6\cdot10^6$ ta solishtirish, sodda usuldagi $2\cdot10^{10}$ o'rniga. Xotira **$O(n)$**.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, massivlar 0 dan indekslangan.

### Ryukzak: katta sig'im, kichik qiymatlar

"$W\le10^9$, lekin har bir qiymat 1000 dan oshmaydi, $n\le100$."

Sig'im bo'yicha jadval endi juda katta. O'rinlarni almashtiramiz: `mn[x]` — qiymati aynan $x$ bo'lgan to'plamning eng kichik og'irligi. $V$ — hamma qiymatlar yig'indisi, ko'pi bilan $10^5$:

```cpp
const long long INF = 1e18;  // "bunday qiymat yig'ilmaydi"
vector<long long> mn(V + 1, INF);
mn[0] = 0;
for (int i = 0; i < n; i++)
    for (int x = V; x >= v[i]; x--)
        mn[x] = min(mn[x], mn[x - v[i]] + w[i]);
int ans = 0;
for (int x = 0; x <= V; x++)
    if (mn[x] <= W) ans = x;  // sig'adigan eng katta qiymat
```

### LIS: kamaymaydigan qism ketma-ketlik

"Eng kam nechta sonni o'chirsak, qolganlari kamaymaydigan tartibda turadi?"

Har bir son oldingisidan kichik bo'lmasa, tartib **kamaymaydigan (non-decreasing)** deyiladi. Eng ko'p nechta son qolishini topsak, javob — $n$ dan shuni ayirish. LIS bu yerda yechimning bir qadami.

Endi teng son ham davom ettiradi. Shuning uchun $x$ dan *katta* birinchi o'rin kerak: `lower_bound` o'rniga `upper_bound` yozamiz, qolgani o'zgarmaydi. $[1,3,3,2,3]$ da 4 ta son qoladi (`1 3 3 3`), demak 1 tasi o'chiriladi.

### LIS ning o'zini tiklash

"Eng uzun o'suvchi qism ketma-ketlikning o'zini chiqaring."

"DP'da yo'lni tiklash" darsidagi ota usuli kerak. `tailIdx[k]` — `tails[k]` dagi sonning massivdagi o'rni. Son `p` ga yozilsa, undan oldingisi — shu paytdagi `tailIdx[p - 1]`:

```cpp
vector<int> tails, tailIdx;
vector<int> parent(n, -1);  // -1: oldingisi yo'q
for (int i = 0; i < n; i++) {
    int p = lower_bound(tails.begin(), tails.end(), a[i]) - tails.begin();
    if (p == (int)tails.size()) {
        tails.push_back(a[i]);
        tailIdx.push_back(i);
    } else {
        tails[p] = a[i];
        tailIdx[p] = i;
    }
    if (p > 0) parent[i] = tailIdx[p - 1];
}
vector<int> lis;
for (int i = tailIdx.back(); i != -1; i = parent[i]) lis.push_back(a[i]);
reverse(lis.begin(), lis.end());
```

Namunada `1 4 5 6` chiqadi.

## Ko'p uchraydigan xatolar

### Ryukzakda sikl yo'nalishi

`for (int c = w; c <= W; c++)` yozilsa, bitta buyum bir necha marta olinadi. Qarshi misol: bitta buyum $(1,1)$, $W=2$ — 1 o'rniga 2 chiqadi. Tuzatish: 0/1 ryukzakda $c$ kamayib boradi.

### "Aynan" va "ko'pi bilan" ni aralashtirish

`dp` ni $-10^{18}$ bilan to'ldirib, faqat `dp[0] = 0` qilinsa, `dp[c]` "og'irligi *aynan* $c$" degani bo'ladi. Qarshi misol: bitta buyum $(2,3)$, $W=3$. `dp[3]` da 3 emas, katta manfiy son turadi. Tuzatish: hamma kataklarni 0 dan boshlang yoki javobni barcha `dp[c]` dan izlang.

### `tails` ni LIS deb chiqarish

Qarshi misol: $a=[2,3,1]$. `tails` oxirida `1 3`, massivda esa 1 soni 3 dan keyin keladi. To'g'ri javob — `2 3`. Tuzatish: LIS ning o'zi kerak bo'lsa, `parent` bilan tiklang.

### `lower_bound` va `upper_bound` ni almashtirish

> [!WARNING]
> Hamma sonlar har xil bo'lsa, ikkalasi bir xil javob beradi va xato ko'rinmaydi. Qarshi misol: $[2,2]$ — `lower_bound` 1, `upper_bound` 2 beradi. Tuzatish: shartni qayta o'qing. "O'suvchi" bo'lsa `lower_bound`, "kamaymaydigan" bo'lsa `upper_bound`.

## Xulosa

- 0/1 ryukzak: `dp[c] = max(dp[c], dp[c - w] + v)`, $c$ kamayib boradi, vaqt $O(nW)$.
- Sikl yo'nalishi masalani belgilaydi: kamayish — har buyum bir marta, o'sish — istalgancha.
- LIS: har bir uzunlik uchun eng kichik oxirni saqlaymiz, vaqt $O(n\log n)$.
- `tails` faqat uzunlikni beradi, LIS ning o'zi `parent` bilan tiklanadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "har birini olish yoki olmaslik", sig'im yoki budjet, $nW\le10^8$ | 0/1 ryukzak, $c$ kamayib boradi |
| "har biridan istalgancha" | cheklanmagan ryukzak, $c$ o'sib boradi |
| sig'im $10^9$, qiymatlar kichik | jadval qiymat bo'yicha |
| "eng uzun o'suvchi", $n\le2\cdot10^5$ | `tails` va ikkilik qidiruv |
| "eng kam nechtasini o'chirsak, tartibda turadi" | $n$ dan eng uzun qism ketma-ketlikni ayirish |

**Ishlamaydi:** sig'im ham, qiymatlar ham $10^9$ atrofida bo'lsa, jadval sig'maydi. $n\le20$ bo'lsa, "Bitmask bilan qism to'plamlarni sanash" darsidagidek hamma to'plamlarni sinang.

**Adashtirmang:** o'suvchi qism *ketma-ketlikda* sonlar yonma-yon turishi shart emas. Yonma-yon turishi kerak bo'lsa, bitta sikl yetadi, `tails` kerak emas.

Keyingi darsda sonlar nazariyasiga qaytamiz: sonni tub ko'paytuvchilarga ajratamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ryukzak masalasi | Knapsack problem | Sig'imdan oshmay, eng katta qiymatli buyumlarni tanlash. |
| 0/1 ryukzak | 0/1 knapsack | Har bir buyum ko'pi bilan bir marta olinadigan ryukzak. |
| Cheklanmagan ryukzak | Unbounded knapsack | Har bir buyumdan istalgancha olinadigan ryukzak. |
| Sig'im | Capacity | Tanlangan buyumlar og'irligining chegarasi. |
| Eng uzun o'suvchi qism ketma-ketlik | Longest increasing subsequence (LIS) | Har bir soni oldingisidan qat'iy katta bo'lgan eng uzun qism ketma-ketlik. |
| Kamaymaydigan | Non-decreasing | Har bir soni oldingisidan kichik bo'lmagan tartib. |

### O'zingizni tekshiring

1. Namunadagi to'rtta buyum uchun $W=8$ bo'lsa, javob nechaga teng? Qaysi buyumlar olinadi?
2. Qo'lda hisoblang: $a=[2,5,3,7,11,8,10,13,6]$ uchun `tails` ning oxirgi holati va LIS uzunligi. Oxirgi `tails` LIS bo'ladimi?
3. Xato qayerda? Sodda LIS kodida javob sifatida `f[n - 1]` chiqarilgan.
4. Bu yerda shu usul ishlaydimi? $n\le100$ ta toshning og'irligi berilgan, har biri 1000 gacha. Ularni og'irligi teng ikki to'daga bo'lish mumkinmi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 11: 2- va 4-buyumlar, og'irlik $3+5=8$, qiymat $4+7=11$.
2. `tails` $=[2,3,6,8,10,13]$, uzunlik 6. Yo'q: 6 massiv oxirida turibdi. LIS, masalan, `2 3 7 8 10 13`.
3. LIS oxirgi elementda tugashi shart emas. $[1,2,1]$ da 2 o'rniga 1 chiqadi. Javob — `f` dagi eng katta son.
4. Ha. Jami og'irlik $S\le10^5$. $S$ juft bo'lsa, sig'imi $S/2$ va qiymati og'irligiga teng ryukzak yechamiz. Javob $S/2$ chiqsa, bo'lish mumkin.

</details>
