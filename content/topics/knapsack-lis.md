---
summary: "Ikki klassik DP: 0/1 ryukzak bitta massiv bilan O(nW) da va eng uzun o'suvchi qism ketma-ketlik O(n log n) da."
prerequisites: [dp-2d, binary-search]
---

## Kirish

Sayohatga chiqyapsiz: ryukzak 6 kg dan ortiq ko'tarmaydi, narsalarning har biri o'z og'irligi va foydasiga ega. Qaysilarini olsangiz, umumiy foyda eng katta bo'ladi? Boshqa vaziyat: sportchining har kungi natijalari ketma-ket yozilgan va siz natija har safar yaxshilangan eng uzun kunlar tanlanmasini qidiryapsiz: ba'zi kunlarni tashlab ketish mumkin, tartibni buzish esa mumkin emas. Ikkala masalada ham greedy adashadi. Bu darsda ryukzak masalasini bitta massiv bilan yechishni va eng uzun o'suvchi qism ketma-ketlikni ikkilik qidiruv yordamida $O(n\log n)$ da topishni o'rganasiz.

## Muammo

### Ryukzak

$n$ ta buyum bor, $i$-buyumning og'irligi $w_i$, qiymati $v_i$. Ryukzakning **sig'imi (capacity)** $W$: tanlangan buyumlarning umumiy og'irligi $W$ dan oshmasligi kerak. Har bir buyum yo olinadi, yo olinmaydi. Umumiy qiymatning eng kattasini toping. Bu **0/1 ryukzak masalasi (0/1 knapsack problem)** deyiladi.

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

1- va 3-buyumlar: og'irlik $2+4=6$, qiymat $3+5=8$. Qiymat/og'irlik nisbati eng kattasidan boshlab oladigan greedy avval 1-buyumni ($1{,}5$), keyin 2-buyumni oladi va 7 da to'xtaydi: 4-buyum ($1{,}4$) ham, 3-buyum ham endi sig'maydi. Barcha qism to'plamlarni sinash $2^n$ ta variant, $n=100$ da $2^{100}\approx1{,}3\cdot10^{30}$.

### LIS

$n$ ta butun sondan iborat $a_1,\dots,a_n$ massiv berilgan. "2D dinamik dasturlash" darsidagi kabi, qism ketma-ketlik — ba'zi elementlarni ularning tartibini saqlagan holda tanlash. Uning har bir elementi oldingisidan qat'iy katta bo'lsa, u **o'suvchi (increasing)** deyiladi. Eng uzun o'suvchi qism ketma-ketlik uzunligini toping. Bu **eng uzun o'suvchi qism ketma-ketlik (longest increasing subsequence, LIS)** masalasi.

- **Kirish:** birinchi qatorda $n$, ikkinchi qatorda $a_1,\dots,a_n$.
- **Chiqish:** LIS uzunligi.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $|a_i|\le10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
8
3 1 4 1 5 9 2 6
```

Chiqish:

```text
4
```

Masalan, `1 4 5 9` yoki `3 4 5 6`; beshta elementli o'suvchi qism ketma-ketlik yo'q. Barcha qism ketma-ketliklar $2^n$ ta. Quyida ko'radigan $O(n^2)$ DP ham $n=2\cdot10^5$ da $\frac{n(n-1)}{2}\approx2\cdot10^{10}$ ta solishtirish qiladi — vaqtga sig'maydi.

## G'oya

### Ryukzak: holat va o'tish

$dp_{i,c}$ — birinchi $i$ ta buyumdan og'irligi $c$ dan oshmaydigan to'plam tanlanganda eng katta qiymat. Boshlang'ich holat $dp_{0,c}=0$: hech narsa olinmagan. $i$-buyum yo olinmaydi, yo olinadi:

$$
dp_{i,c}=\max\bigl(dp_{i-1,c},\ dp_{i-1,c-w_i}+v_i\bigr),
$$

ikkinchi variant faqat $c\ge w_i$ bo'lganda. Javob $dp_{n,W}$. Bu "2D dinamik dasturlash" darsidagi kabi jadval: $(n+1)\times(W+1)$ katak, vaqt $O(nW)$.

### Ryukzak: bitta massiv va teskari sikl

$i$-qator faqat $(i-1)$-qatorga tayanadi, shuning uchun o'tgan darsdagidek ikki qator, hatto bitta massiv `dp[c]` yetadi. $dp_{i,c}$ uchun ikki katak kerak: yuqoridagi $dp_{i-1,c}$ va undan chapdagi $dp_{i-1,c-w_i}$. Massivni **o'ngdan chapga**, $c=W$ dan $c=w_i$ gacha yangilasak, `dp[c]` hisoblanayotganda `dp[c]` ham, `dp[c - w]` ham hali eski, $(i-1)$-qatorga tegishli qiymatni saqlaydi: indeksi kichik kataklarga navbat hali kelmagan.

> [!NOTE]
> To'xtang va o'ylang: $c$ ni $w_i$ dan $W$ gacha o'sish tartibida yursak nima bo'ladi?

`dp[c - w]` bu safar allaqachon $i$-buyum bilan yangilangan, demak buyum yana bir marta olinadi. Namunada 1-buyumdan keyinoq $dp_4=6$ va $dp_6=9$ chiqadi: 1-buyum ikki va uch marta olingan, javob 8 o'rniga 9. Bu boshqa masalaning yechimi: har bir buyumdan istalgancha olish mumkin bo'lgan **cheklanmagan ryukzak (unbounded knapsack)** aynan shunday yechiladi — "Dinamik dasturlashga kirish" darsidagi tangalar varianti kabi.

### LIS: $O(n^2)$ yechim

$f_i$ — $a_i$ bilan tugaydigan eng uzun o'suvchi qism ketma-ketlik uzunligi. Undan oldingi element biror $a_j$ ($j<i$, $a_j<a_i$) bo'ladi yoki umuman bo'lmaydi:

$$
f_i=1+\max\{f_j:\ j<i,\ a_j<a_i\},
$$

bunday $j$ bo'lmasa, $f_i=1$. Javob $f_n$ emas, $\max f_i$: LIS istalgan elementda tugashi mumkin. Namunada $f=1,1,2,1,3,4,2,4$.

```cpp
vector<int> f(n, 1);  // f[i] — a[i] bilan tugaydigan eng uzun o'suvchi qism ketma-ketlik
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++)
        if (a[j] < a[i]) f[i] = max(f[i], f[j] + 1);
int ans = *max_element(f.begin(), f.end());
```

### LIS: `tails` massivi

Uzunligi bir xil ikki o'suvchi qism ketma-ketlikdan oxiri kichigi foydaliroq. Namunada 2 o'qilgach, uzunligi 2 bo'lgan ketma-ketliklar orasida `1 4` ham, `1 2` ham bor. Keyin 3 kelsa, uni faqat `1 2` ga ulash mumkin. Demak, har bir uzunlik uchun faqat eng kichik oxirni eslab qolish yetarli: `tails[k]` — shu paytgacha o'qilgan elementlardan tuzilgan, uzunligi $k+1$ bo'lgan o'suvchi qism ketma-ketliklar oxirgi elementining eng kichigi.

`tails` uzunligi — o'qilgan qismning LIS uzunligi. Algoritmning o'zgarmas sharti: har bir element qayta ishlangach, `tails` yana shu ta'rifga mos keladi va qat'iy o'sadi (isboti pastda). O'sgani uchun yangi $x$ uchun "Ikkilik qidiruv asoslari" darsidagi `lower_bound` bilan birinchi `tails[p] >= x` o'rinni $O(\log n)$ da topamiz:

- $p$ massiv oxiri bo'lsa, $x$ hamma oxirlardan katta: u eng uzun ketma-ketlikni davom ettiradi, `tails` ga qo'shiladi.
- Aks holda `tails[p] = x`: uzunligi $p$ bo'lgan, `tails[p - 1]` $<x$ bilan tugaydigan ketma-ketlikka ($p=0$ da bo'sh ketma-ketlikka) $x$ ni ulasak, uzunligi $p+1$ va oxiri $x\le$ `tails[p]` bo'ladi.

> [!NOTE]
> To'xtang va o'ylang: namunada oxirida `tails` $=[1,2,5,6]$. Bu LIS ning o'zimi?

Yo'q: massivda 2 soni 5 va 9 dan keyin keladi, shuning uchun `1 2 5 6` qism ketma-ketlik emas. `tails` ning har bir katagi boshqa-boshqa ketma-ketlikning oxiri, ularning faqat soni to'g'ri. LIS ning o'zini "DP'da yo'lni tiklash" darsidagi ota usuli bilan tiklaymiz — "Variantlar" bo'limida.

### Nega bu to'g'ri?

**Ryukzak.** Birinchi $i$ ta buyumdan og'irligi $c$ dan oshmaydigan har bir to'plam yo $i$-buyumsiz (eng yaxshisi $dp_{i-1,c}$), yo u bilan (qolgani birinchi $i-1$ ta buyumdan, og'irligi $c-w_i$ dan oshmaydi, eng yaxshisi $dp_{i-1,c-w_i}$). Bitta massivda kamayish tartibi `dp[c]` va `dp[c - w]` ning eski qiymatlari ishlatilishini kafolatlaydi, ya'ni har bir o'tish $(i-1)$-qatordan $i$-qatorni aynan formula bo'yicha hosil qiladi.

**LIS.** `tails` qat'iy o'sadi: agar `tails[k]` $\ge$ `tails[k + 1]` bo'lsa, `tails[k + 1]` bilan tugaydigan ketma-ketlikning oxirgi elementini olib tashlaymiz. Uzunligi $k+1$ va oxiri `tails[k + 1]` dan kichik ketma-ketlik qoladi — `tails[k]` eng kichik degan ta'rifga zid. Yangilash o'zgarmas shartni saqlaydi, chunki faqat `tails[p]` o'zgaradi. $x$ bilan tugaydigan ketma-ketlik uzunligi $p+1$ dan oshmaydi: uzunroq bo'lishi uchun oxiri $x$ dan kichik, uzunligi $p+1$ bo'lgan ketma-ketlik kerak edi, lekin bunday oxirlarning eng kichigi `tails[p]` $\ge x$. Kichikroq uzunliklarda esa `tails[k]` $<x$, ya'ni $x$ ularni yaxshilamaydi.

## Amalga oshirish

### Ryukzak

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, W;
    cin >> n >> W;
    // dp[c] — ko'rilgan buyumlardan og'irligi c dan oshmaydigan to'plamning eng katta qiymati.
    vector<long long> dp(W + 1, 0);
    for (int i = 0; i < n; i++) {
        int w, v;
        cin >> w >> v;
        for (int c = W; c >= w; c--) {  // kamayish tartibi: buyum ko'pi bilan bir marta olinadi
            dp[c] = max(dp[c], dp[c - w] + v);
        }
    }

    cout << dp[W] << '\n';
    return 0;
}
```

- Buyumlar o'qilishi bilan qayta ishlanadi: `dp` ning $i$-o'tishdan keyingi holati jadvalning $i$-qatori.
- `dp` 0 bilan to'ldirilgan, chunki u "ko'pi bilan $c$" og'irlik uchun: hech narsa olmaslik ham to'g'ri to'plam.
- `dp` — `long long`: javob $100\cdot10^9=10^{11}$ gacha yetadi, `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi. Bitta $v_i\le10^9$ esa `int` ga sig'adi.

### LIS

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    // tails[k] — uzunligi k + 1 bo'lgan o'suvchi qism ketma-ketliklar oxirlarining eng kichigi.
    vector<int> tails;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        auto it = lower_bound(tails.begin(), tails.end(), x);  // birinchi tails[p] >= x
        if (it == tails.end()) tails.push_back(x);  // eng uzun ketma-ketlikni davom ettiradi
        else *it = x;                               // uzunligi p + 1 uchun kichikroq oxir
    }

    cout << tails.size() << '\n';
    return 0;
}
```

- `lower_bound` — "Ikkilik qidiruv asoslari" darsidagi `firstAtLeast` ning kutubxonadagi ko'rinishi: `lo = -1`, `hi = tails.size()` shabloni bilan yozilgan qidiruv ham aynan shu o'rinni beradi.
- `int` yetadi: qiymatlar faqat solishtiriladi, javob esa $n$ dan oshmaydi.

## Misol

### Ryukzak

Namunadagi buyumlar uchun har bir o'tishdan keyingi `dp` (bu 2D jadvalning qatorlari):

| `dp[c]` | $c=0$ | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| boshida | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1-buyum $(2,3)$ | 0 | 0 | 3 | 3 | 3 | 3 | 3 |
| 2-buyum $(3,4)$ | 0 | 0 | 3 | 4 | 4 | 7 | 7 |
| 3-buyum $(4,5)$ | 0 | 0 | 3 | 4 | 5 | 7 | **8** |
| 4-buyum $(5,7)$ | 0 | 0 | 3 | 4 | 5 | 7 | **8** |

2-buyumda $dp_5=\max(3,\ dp_2+4)=7$ — 1- va 2-buyumlar birga. 3-buyumda $dp_6=\max(7,\ dp_2+5)=8$ va $dp_4=\max(4,\ dp_0+5)=5$. 4-buyum hech narsani o'zgartirmaydi: $dp_6=\max(8,\ dp_1+7)=8$. 1-buyum qatorida $dp_4=3$, ya'ni buyum bir marta olingan; o'sish tartibidagi siklda bu katak 6 bo'lardi.

### LIS

Namunadagi massiv uchun `tails` ning o'zgarishi ($p$ — `lower_bound` topgan o'rin):

| $x$ | $p$ | Amal | `tails` |
|---|---|---|---|
| 3 | 0 | qo'shiladi | $[3]$ |
| 1 | 0 | 3 → 1 | $[1]$ |
| 4 | 1 | qo'shiladi | $[1,4]$ |
| 1 | 0 | 1 → 1 | $[1,4]$ |
| 5 | 2 | qo'shiladi | $[1,4,5]$ |
| 9 | 3 | qo'shiladi | $[1,4,5,9]$ |
| 2 | 1 | 4 → 2 | $[1,2,5,9]$ |
| 6 | 3 | 9 → 6 | $[1,2,5,6]$ |

Javob — `tails` uzunligi, 4. Ikkinchi 1 hech narsani o'zgartirmadi: qat'iy o'sishda teng element ketma-ketlikni uzaytirmaydi, `lower_bound` esa uni teng qiymat o'rniga qo'yadi. 2 dan keyin `tails[1]` $=2$: uzunligi 2 bo'lgan eng yaxshi ketma-ketlik endi `1 2`.

## Murakkablik

### Ryukzak

Har bir buyum uchun ichki sikl $W-w_i+1\le W$ marta ishlaydi: vaqt **$O(nW)$**, eng ko'pi $100\cdot10^5=10^7$ ta amal. Xotira **$O(W)$**: $100\,001$ ta `long long`, taxminan 0,8 MB. To'liq 2D jadval $101\cdot100\,001$ katak, ya'ni taxminan 81 MB olardi.

### LIS

Har bir element uchun bitta ikkilik qidiruv, ko'pi bilan $\lceil\log_2(n+1)\rceil=18$ qadam: vaqt **$O(n\log n)$**, taxminan $2\cdot10^5\cdot18=3{,}6\cdot10^6$ ta solishtirish ($O(n^2)$ da $2\cdot10^{10}$ edi). Xotira **$O(n)$**: `tails` ko'pi bilan $n$ ta `int`, 0,8 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, massivlar 0-indeksli deb hisoblaymiz.

### Ryukzak: katta sig'im, kichik qiymatlar

$W\le10^9$, lekin $v_i\le10^3$ bo'lsin ($n\le100$). $O(nW)$ endi $10^{11}$. Holat va qiymat o'rnini almashtiramiz: `mn[x]` — umumiy qiymati aynan $x$ bo'lgan to'plamning eng kichik og'irligi. Qiymatlar yig'indisi $V=\sum v_i\le10^5$:

```cpp
const long long INF = 1e18;
vector<long long> mn(V + 1, INF);
mn[0] = 0;
for (int i = 0; i < n; i++) {
    for (int x = V; x >= v[i]; x--) {  // yana kamayish tartibi
        if (mn[x - v[i]] != INF) mn[x] = min(mn[x], mn[x - v[i]] + w[i]);
    }
}
int ans = 0;  // og'irligi W ga sig'adigan eng katta qiymat
for (int x = 0; x <= V; x++) if (mn[x] <= W) ans = x;
```

Bu yerda "aynan $x$" kerak, shuning uchun boshlang'ich qiymatlar INF va javob `mn[V]` emas, og'irligi $W$ ga sig'adigan eng katta $x$. Og'irliklar yig'indisi $100\cdot10^9$ gacha — `long long`. Vaqt $O(nV)=10^7$. Namunada ham javob 8: `mn[8]` $=6$, `mn[9]` $=7>6$.

### LIS: kamaymaydigan qism ketma-ketlik

Teng qo'shni elementlarga ruxsat berilsa ($a_{i_1}\le a_{i_2}\le\dots$), qism ketma-ketlik **kamaymaydigan (non-decreasing)** deyiladi. Endi $x$ ga teng oxir ham davom ettirilishi mumkin. Shuning uchun birinchi `tails[p] > x` o'rin qidiriladi: asosiy koddagi `lower_bound` o'rniga `upper_bound(tails.begin(), tails.end(), x)` yoziladi, qolgani o'zgarmaydi. $[2,2,2]$ uchun `lower_bound` 1, `upper_bound` 3 beradi. Kamayuvchi ketma-ketlik kerak bo'lsa, har bir elementni $-a_i$ ga almashtirish yetarli.

### LIS ning o'zini tiklash

Har bir `tails[k]` qaysi elementdan kelganini `tailIdx[k]` da saqlaymiz. $a_i$ joylashganda undan oldingi element — shu paytdagi `tailIdx[p - 1]`, uni `parent[i]` ga yozamiz:

```cpp
vector<int> tails, tailIdx;   // tailIdx[k] — tails[k] qiymatli elementning indeksi
vector<int> parent(n, -1);    // parent[i] — LIS da a[i] dan oldingi element indeksi
for (int i = 0; i < n; i++) {
    int p = lower_bound(tails.begin(), tails.end(), a[i]) - tails.begin();
    if (p == (int)tails.size()) { tails.push_back(a[i]); tailIdx.push_back(i); }
    else { tails[p] = a[i]; tailIdx[p] = i; }
    if (p > 0) parent[i] = tailIdx[p - 1];  // uzunligi p bo'lgan eng yaxshi ketma-ketlik oxiri
}
vector<int> lis;
for (int i = tailIdx.back(); i != -1; i = parent[i]) lis.push_back(a[i]);
reverse(lis.begin(), lis.end());
```

`parent[i]` yozilgan paytda `tailIdx[p - 1]` — uzunligi $p$ bo'lgan zanjirning oxiri, uning indeksi $i$ dan, qiymati $a_i$ dan kichik. Keyinchalik `tailIdx` o'zgarsa ham, `parent` o'zgarmaydi va zanjir buzilmaydi. Namunada zanjir $7\to4\to2\to1$ (0-indeksli), javob `1 4 5 6`. Qo'shimcha vaqt va xotira $O(n)$. Ryukzakda tanlangan buyumlarni tiklash uchun esa bitta massiv yetmaydi: "DP'da yo'lni tiklash" darsidagidek to'liq 2D jadval kerak.

## Ko'p uchraydigan xatolar

### Ryukzakda sikl yo'nalishi

`for (int c = w; c <= W; c++)` deb yozilsa, buyum bir necha marta olinadi: namunada 8 o'rniga 9. Kod jimgina "juda yaxshi" javob beradi. Qoida: 0/1 ryukzak — kamayish, cheklanmagan — o'sish.

### "Aynan" va "ko'pi bilan" ni aralashtirish

`dp` ni $-10^{18}$ ("imkonsiz") bilan to'ldirib, faqat `dp[0] = 0` qilsangiz, `dp[c]` "og'irligi aynan $c$" ma'nosini oladi va javob — barcha `dp[c]` ning kattasi. Bunday jadvaldan `dp[W]` ni chiqarish xato: bitta buyum $w=2$ va $W=3$ bo'lsa, `dp[3]` buyum qiymati o'rniga $-10^{18}$ ga yaqin manfiy son bo'lib qoladi.

### `tails` ni LIS sifatida chiqarish

`tails` massivi qism ketma-ketlik bo'lishi shart emas: namunada `1 2 5 6` massivda bu tartibda uchramaydi. Ketma-ketlikning o'zi so'ralsa, `parent` bilan tiklang.

> [!WARNING]
> Shartdagi "o'suvchi" so'zini diqqat bilan o'qing: qat'iy o'sish ($<$) uchun `lower_bound`, kamaymaslik ($\le$) uchun `upper_bound`. Kodlar bitta so'z bilan farq qiladi, lekin $[1,3,3,2,3]$ uchun javoblar 3 va 4. Takrorlanuvchi qiymatli test bilan tekshiring.

## Xulosa

- 0/1 ryukzak: `dp[c] = max(dp[c], dp[c - w] + v)`, $c$ — $W$ dan $w$ gacha kamayib; vaqt $O(nW)$, xotira $O(W)$.
- Sikl yo'nalishi masalani belgilaydi: kamayish — har bir buyum bir marta, o'sish — istalgancha.
- $W$ katta, qiymatlar kichik bo'lsa, holatni qiymat bo'yicha olamiz: `mn[x]` — eng kichik og'irlik, vaqt $O(n\sum v_i)$.
- LIS: `tails[k]` — uzunligi $k+1$ bo'lgan ketma-ketliklarning eng kichik oxiri; u qat'iy o'sadi, har bir element `lower_bound` bilan joylanadi, vaqt $O(n\log n)$.
- `tails` faqat uzunlikni beradi; LIS ning o'zi `parent` zanjiri bilan tiklanadi.

**Qachon kerak?** Ryukzak — "cheklangan sig'im yoki budjet, har bir narsani olish yoki olmaslik", "berilgan yig'indini tanlash mumkinmi". LIS — "eng uzun o'suvchi", "bir-birining ichiga joylashadigan narsalar zanjiri", "massivni o'suvchi qilish uchun eng kam nechta elementni o'chirish kerak" (javob $n-\text{LIS}$). Kursning keyingi bo'limida sonlar nazariyasiga qaytib, sonlarni tub ko'paytuvchilarga ajratishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ryukzak masalasi | Knapsack problem | Sig'im chegarasida umumiy qiymatni eng katta qiladigan buyumlarni tanlash. |
| 0/1 ryukzak | 0/1 knapsack | Har bir buyum ko'pi bilan bir marta olinadigan ryukzak. |
| Cheklanmagan ryukzak | Unbounded knapsack | Har bir buyumdan istalgancha olish mumkin bo'lgan ryukzak. |
| Sig'im | Capacity | Tanlangan buyumlar og'irligining yuqori chegarasi. |
| Eng uzun o'suvchi qism ketma-ketlik | Longest increasing subsequence (LIS) | Elementlari qat'iy o'sib boradigan eng uzun qism ketma-ketlik. |
| Kamaymaydigan | Non-decreasing | Har bir element oldingisidan kichik bo'lmaydigan ($\le$) tartib. |

### O'zingizni tekshiring

1. Namunadagi to'rtta buyum uchun $W=8$ bo'lsa, javob nechaga teng? Qaysi buyumlar olinadi?
2. Bitta buyum: $w=2$, $v=3$, $W=5$. Kamayish va o'sish tartibidagi sikllar qanday javob beradi? Qaysi biri qaysi masalaga to'g'ri?
3. $a=[2,5,3,7,11,8,10,13,6]$ uchun `tails` ning oxirgi holatini va LIS uzunligini toping. Oxirgi `tails` LIS bo'ladimi?
4. $[1,3,3,2,3]$ uchun `lower_bound` va `upper_bound` versiyalari qanday javob beradi? Mos qism ketma-ketliklarni yozing.

<details>
<summary>Javoblarni ko'rish</summary>

1. 11: 2- va 4-buyumlar, og'irlik $3+5=8$, qiymat $4+7=11$.
2. Kamayishda 3 (0/1 ryukzak). O'sishda 6 — buyum ikki marta olingan; bu cheklanmagan ryukzak uchun to'g'ri javob.
3. `tails` $=[2,3,6,8,10,13]$, uzunlik 6. Yo'q: 6 massiv oxirida turibdi. LIS, masalan, `2 3 7 8 10 13`.
4. `lower_bound` — 3 (`1 2 3`), `upper_bound` — 4 (`1 3 3 3`).

</details>
