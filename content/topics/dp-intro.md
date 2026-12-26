---
summary: "Memoizatsiyadagi holat va o'tishni jadvalga aylantirib, uni to'g'ri tartibda oddiy sikl bilan to'ldirish."
prerequisites: [memoization]
---

## Kirish

Daryoda toshlar bir qatorda turibdi, balandligi har xil. Qurbaqa birinchi toshdan oxirgisiga o'tmoqchi. U keyingi toshga yoki bitta toshni oshib sakraydi. Balandliklar farqi qancha katta bo'lsa, sakrash shuncha ko'p kuch oladi.

"Memoizatsiyali rekursiya" darsida bunday masalalarni rekursiya bilan yechdingiz. Bu darsda o'sha formulani jadvalga aylantirib, rekursiyasiz, bitta sikl bilan hisoblashni o'rganasiz.

## Muammo

$n$ ta tosh chapdan o'ngga 1 dan $n$ gacha raqamlangan, $i$-toshning balandligi $h_i$. Qurbaqa 1-toshda turibdi. $i$-toshdan u $(i+1)$- yoki $(i+2)$-toshga sakray oladi. $i$-toshdan $j$-toshga sakrash narxi $|h_i-h_j|$. $n$-toshga yetib borishning eng kam umumiy narxini toping.

- **Kirish:** birinchi qatorda $n$, ikkinchi qatorda $h_1,h_2,\dots,h_n$.
- **Chiqish:** eng kam umumiy narx.
- **Cheklovlar:** $2\le n\le10^6$, $1\le h_i\le10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6
50 60 30 70 20 10
```

Chiqish:

```text
40
```

Eng arzon yo'l — $1\to3\to5\to6$: $20+10+10=40$. Har safar arzonroq sakrashni tanlasak-chi? $1\to2\to4\to5\to6$ yo'li chiqadi va $10+10+50+10=80$ turadi. Greedy bu yerda adashadi.

Sodda usul — rekursiya. $i$-toshga oxirgi sakrash $(i-1)$- yoki $(i-2)$-toshdan keladi:

```cpp
long long best(int i) {
    if (i == 1) return 0;
    long long res = best(i - 1) + abs(h[i] - h[i - 1]);
    if (i >= 3) res = min(res, best(i - 2) + abs(h[i] - h[i - 2]));
    return res;
}
```

$n=50$ da bu $25\,172\,538\,049$ ta chaqiruv, vaqtga sig'maydi. Javoblarni `memo` da eslab qolsak, vaqt $O(n)$ ga tushadi. Lekin yangi to'siq chiqadi: `best(n)` dan `best(1)` gacha hamma chaqiruv bir vaqtda kutib turadi. Biz sinaganimizda $n=10^6$ va 8 MB stekda dastur yiqildi.

Stek nimaga ketyapti? Rekursiya oxirgi toshdan birinchisigacha tushib boradi va yo'lda hech narsa hisoblamaydi. Hisob faqat qaytishda, 1-toshdan boshlab ketadi.

## G'oya

### Birinchi toshdan boshlaymiz

Pastga tushmasdan, darhol 1-toshdan boshlaymiz. Har bir tosh ostiga unga yetib borishning eng kam narxini yozamiz. "Bir" qatori — oldingi toshdan kelish narxi, "Ikki" qatori — bitta toshni oshib kelish narxi. "Narx" — shu ikkisining kichigi.

| Tosh | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ |
|---|---|---|---|---|---|---|
| $h_i$ | $50$ | $60$ | $30$ | $70$ | $20$ | $10$ |
| Bir | — | $10$ | $40$ | $60$ | $70$ | $40$ |
| Ikki | — | — | $20$ | $20$ | $30$ | $80$ |
| Narx | $0$ | $10$ | $20$ | $20$ | $30$ | $40$ |

1. 1-tosh: qurbaqa shu yerda, narx 0.
2. 2-tosh: faqat 1-toshdan, $0+10=10$.
3. 3-tosh: 2-toshdan $10+30=40$, 1-toshdan $0+20=20$. Kichigi 20.
4. 4-tosh: 3-toshdan $20+40=60$, 2-toshdan $10+10=20$. Kichigi 20.
5. 5-tosh: 4-toshdan $20+50=70$, 3-toshdan $20+10=30$. Kichigi 30.
6. 6-tosh: 5-toshdan $30+10=40$, 4-toshdan $20+60=80$. Kichigi 40.

Javob — oxirgi katak, 40. Yo'lning o'zini ham jadvaldan orqaga qarab o'qiymiz. 6-toshga 5-toshdan, 5-toshga 3-toshdan, 3-toshga 1-toshdan kelganmiz.

**Har bir tosh narxi faqat oldingi ikki tosh narxidan topiladi, shuning uchun jadvalni chapdan o'ngga bir marta to'ldirish yetadi.**

### Dinamik dasturlash

Masalani holatlarga bo'lib, har birining javobini kichikroq holatlardan bir marta hisoblash va saqlash **dinamik dasturlash (dynamic programming, DP)** deyiladi. Javoblar turadigan massiv — **DP jadvali (DP table)**. Uning $i$-katagini $dp_i$ deb belgilaymiz, kodda bu `dp[i]`.

Demak, memoizatsiya ham DP. U katta holatdan boshlab kichiklariga tushadi: bu **yuqoridan pastga (top-down)** usul. Jadvalni eng kichik holatdan boshlab sikl bilan to'ldirish esa **pastdan yuqoriga (bottom-up)** usul deyiladi.

DP yechimini yozishdan oldin beshta savolga javob beramiz:

1. **Holat:** $dp_i$ nimani bildiradi? 1-toshdan $i$-toshga yetib borishning eng kam narxi.
2. **Boshlang'ich holat (base case):** qaysi katakni hisoblamasdan yozamiz? $dp_1=0$. Rekursiyada buni asos holati degan edik.
3. **O'tish:** qolgan kataklar qanday topiladi? Oldingi ikki katakdan, quyidagi formula bilan.
4. **Hisoblash tartibi (evaluation order):** kataklarni qaysi ketma-ketlikda to'ldiramiz? $i=2,3,\dots,n$.
5. **Javob:** qaysi katakda? $dp_n$ da.

$$
\begin{aligned}
dp_i=\min\bigl(&dp_{i-1}+|h_i-h_{i-1}|,\\
&dp_{i-2}+|h_i-h_{i-2}|\bigr)
\end{aligned}
$$

Masalan, $dp_4=\min(20+40,\ 10+10)=20$. $i=2$ da ikkinchi qism yo'q.

> [!NOTE]
> To'xtang va o'ylang: jadval nollar bilan yaratilgan. Siklni teskari, $i=6$ dan 2 gacha yurgizsak, namunada nima chiqadi?

<details>
<summary>Javobni ko'rish</summary>

Birinchi bo'lib $dp_6=\min(dp_5+10,\ dp_4+60)$ hisoblanadi. $dp_5$ va $dp_4$ hali 0, shuning uchun $dp_6=10$. Go'yo 5-toshga bepul yetib kelingandek. To'g'ri javob esa 40.

</details>

> [!IMPORTANT]
> Katak hisoblanayotganda u tayanadigan hamma kataklar tayyor bo'lishi kerak. To'ldirish tartibini shu qoida belgilaydi.

### Nega bu to'g'ri?

Sikl davomida bitta narsa doim to'g'ri: **to'ldirilgan har bir katakda o'sha toshga eng kam narx turibdi.** 6-toshga har qanday yo'l oxirida 5- yoki 4-toshdan sakraydi. 5-toshgacha 30 dan arzon yo'l yo'q, 4-toshgacha 20 dan arzon yo'l yo'q. Demak, 6-toshga $30+10$ va $20+60$ ning kichigidan arzon yetib bo'lmaydi.

Bu fikr bitta xossaga tayanadi: eng arzon yo'lning boshi ham o'z oxirigacha eng arzon. U **optimal qism tuzilma (optimal substructure)** deyiladi.

<details>
<summary>To'liq isbot</summary>

$dp_1=0$ to'g'ri. $dp_1,\dots,dp_{i-1}$ to'g'ri bo'lsin. $i$-toshga boradigan ixtiyoriy yo'lning oxirgi sakrashi $j$-toshdan bo'lsin, bu yerda $j=i-1$ yoki $j=i-2$. Yo'lning $j$ gacha qismi $dp_j$ dan arzon emas, demak butun yo'l $dp_j+|h_i-h_j|$ dan arzon emas. Aksincha, $j$ gacha eng arzon yo'lga shu sakrashni qo'shsak, narxi aynan shunday yo'l hosil bo'ladi. Demak, formuladagi minimum — eng kam narx.

</details>

## Amalga oshirish

Jadvaldagi "Narx" qatori kodda — `dp`. "Bir" qiymati darhol `dp[i]` ga yoziladi, keyin "Ikki" qiymati bilan solishtiriladi.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<long long> h(n + 1);
    for (int i = 1; i <= n; i++) cin >> h[i];

    // dp[i] — 1-toshdan i-toshga yetib borishning eng kam narxi.
    vector<long long> dp(n + 1);
    dp[1] = 0;  // qurbaqa shu yerda turibdi
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + abs(h[i] - h[i - 1]);
        if (i >= 3) {  // 2-toshga uzun sakrash bilan kelib bo'lmaydi
            dp[i] = min(dp[i], dp[i - 2] + abs(h[i] - h[i - 2]));
        }
    }

    cout << dp[n] << '\n';
    return 0;
}
```

- Toshlar 1 dan indekslangan, 0-katak ishlatilmaydi.
- `long long` kerak. Balandliklar $1,10^9,10^9,1$ tartibida takrorlansa, $n=10^6$ da javob $499\,999\,999\,500\,000$ bo'ladi. `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi.
- Rekursiya yo'q, stek to'lmaydi. Shu testda dastur bizda taxminan 0,06 soniya ishladi.

## Misol

Endi $n=6$, $h=[20,20,60,10,50,50]$. Bu yerda teng balandliklar ham, teng narxlar ham uchraydi. "Bir" va "Ikki" ustunlari — G'oya'dagi ikki kelish narxi:

| $i$ | $h_i$ | Bir | Ikki | $dp_i$ |
|---|---|---|---|---|
| 1 | $20$ | — | — | $0$ |
| 2 | $20$ | $0$ | — | $0$ |
| 3 | $60$ | $40$ | $40$ | $40$ |
| 4 | $10$ | $90$ | $10$ | $10$ |
| 5 | $50$ | ? | ? | ? |
| 6 | $50$ | ? | ? | ? |

- 2-toshga sakrash bepul: balandliklar teng.
- 3-toshga 1-toshdan ham, 2-toshdan ham 40 ga kelinadi. Qaysi birini olsak ham narx bir xil.
- 4-toshga 2-toshdan $0+10=10$ ga kelamiz, 3-toshdan esa $40+50=90$.

Oxirgi ikki qatorni o'zingiz to'ldiring. Javob nechaga teng?

<details>
<summary>Tekshirish</summary>

| $i$ | $h_i$ | Bir | Ikki | $dp_i$ |
|---|---|---|---|---|
| 5 | $50$ | $50$ | $50$ | $50$ |
| 6 | $50$ | $50$ | $50$ | $50$ |

$dp_5=\min(10+40,\ 40+10)=50$, $dp_6=\min(50+0,\ 10+40)=50$. Javob 50.

</details>

## Murakkablik

Holatlar $n$ ta, har birida 2 ta o'tish. Vaqt **$O(n)$**: $n=10^6$ da taxminan $2\cdot10^6$ ta solishtirish. Xotira **$O(n)$**: `h` va `dp` birga 16 MB oladi.

Memoizatsiya ham $O(n)$ vaqt oladi, farq boshqa joyda. Jadvalga stek kerak emas va oddiy sikl odatda tezroq. Memoizatsiyada esa hisoblash tartibini o'ylash shart emas, uni rekursiya o'zi topadi. Yana u faqat kerakli holatlarni hisoblaydi. Tartib aniq bo'lsa, jadvalni tanlang.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, massivlar 1 dan indekslangan, `MOD` $=10^9+7$ deb hisoblaymiz.

### Usullar sonini sanash

"$n$ pog'onali zinapoyaga 1, 2 yoki 3 pog'onalik qadamlar bilan chiqiladi, ba'zi pog'onalar singan. Necha xil usul bor?"

Bu "Memoizatsiyali rekursiya" darsidagi masala: $f(i)=f(i-1)+f(i-2)+f(i-3)$, $f(0)=1$. Endi `min` o'rniga yig'indi, boshlang'ich qiymat 0 o'rniga 1:

```cpp
vector<long long> ways(n + 1, 0);
ways[0] = 1;  // yerda turish — bitta usul
for (int i = 1; i <= n; i++) {
    if (broken[i]) continue;  // ways[i] = 0 bo'lib qoladi
    for (int s = 1; s <= 3 && s <= i; s++)
        ways[i] = (ways[i] + ways[i - s]) % MOD;
}
```

$n=5$, 2-pog'ona singan bo'lsa, jadval $1,1,0,2,3,5$. Javob o'sha darsdagidek 5.

### Eng kam tanga

"Tangalar berilgan, har biridan istalgancha bor. $x$ so'mni eng kam nechta tanga bilan yig'ish mumkin?"

"Greedy algoritmlar" darsida $\{1,3,4\}$ tangalari va $x=6$ da greedy adashgan edi. Holat — summa: $dp_s$ — $s$ ni yig'ish uchun eng kam tangalar soni. Oxirgi tanga $v$ bo'lsa, undan oldin $s-v$ yig'ilgan:

```cpp
const int INF = 1e9;  // "yig'ib bo'lmaydi"
vector<int> dp(x + 1, INF);
dp[0] = 0;
for (int s = 1; s <= x; s++) {
    for (int v : c) {  // c — tangalar
        if (v <= s && dp[s - v] != INF)
            dp[s] = min(dp[s], dp[s - v] + 1);
    }
}
```

Jadval: $0,1,2,1,1,2,2$. Javob $dp_6=2$, ya'ni $3+3$. Vaqt — summa va tangalar soni ko'paytmasi.

### Har bir tosh orqali eng arzon yo'l

"Har bir $i$ uchun ayting: qurbaqa $i$-toshga albatta bossa, eng arzon yo'l qancha turadi?"

Yo'l ikki qismga bo'linadi: $i$-toshgacha va $i$-toshdan keyin. Birinchisi — $dp_i$. Ikkinchisini $g_i$ deymiz: $i$-toshdan $n$-toshgacha eng kam narx. Endi har bir katak o'ngdagilarga tayanadi, shuning uchun sikl teskari yuradi:

```cpp
vector<long long> g(n + 1);
g[n] = 0;
for (int i = n - 1; i >= 1; i--) {
    g[i] = g[i + 1] + abs(h[i] - h[i + 1]);
    if (i + 2 <= n) g[i] = min(g[i], g[i + 2] + abs(h[i] - h[i + 2]));
}
// i-tosh uchun javob: dp[i] + g[i]
```

Namunada javoblar $40,60,40,80,40,40$. DP bu yerda yechimning bir qadami: ikki jadval tuzib, ularni qo'shdik.

## Ko'p uchraydigan xatolar

### Tayyor bo'lmagan katakni o'qish

Sikl teskari yozilsa, dastur yiqilmaydi, noto'g'ri javob beradi. Qarshi misol: $h=[1,5,9]$ — 8 o'rniga 4 chiqadi. Tuzatish: har bir o'tishda "bu katak oldinroq hisoblanganmi?" deb so'rang.

### Mavjud bo'lmagan holatdan o'tish

`if (i >= 3)` sharti unutilsa, $i=2$ da `dp[0]` va `h[0]` o'qiladi, ikkalasi ham 0. Qarshi misol: $h=[100,1]$ — 99 o'rniga 1 chiqadi. Tuzatish: har bir o'tishda chegarani tekshiring.

### Minimum izlashda jadvalni 0 bilan to'ldirish

Tangalar kodida `dp` nollar bilan yaratilsa, `min` doim 0 ni qoldiradi. $\{1,3,4\}$ va $x=6$ da 2 o'rniga 0 chiqadi. Tuzatish: `min` bilan yangilanadigan kataklar `INF` dan boshlansin.

### `INF` ni juda katta olish

> [!WARNING]
> `INF` o'rniga `INT_MAX` (eng katta `int`) olib, `!= INF` shartini ham unutsangiz, `dp[s - v] + 1` to'lib ketadi. Odatda katta manfiy son chiqadi va `min` uni tanlaydi. Qarshi misol: tanga 3, $x=4$. Tuzatish: $10^9$ yoki $10^{18}$ oling va imkonsiz holatdan o'tmang.

## Xulosa

- DP yechimi besh qismdan iborat: holat, boshlang'ich holat, o'tish, hisoblash tartibi, javob katagi.
- Memoizatsiya va jadval bir xil formulani hisoblaydi, jadvalga rekursiya kerak emas.
- Har bir katak o'zi tayanadigan kataklardan keyin hisoblanadi.
- Sanashda qo'shamiz va 1 dan boshlaymiz. Eng kam narxda `min` olamiz va 0 dan boshlaymiz.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "eng kam narx", har qadamda bir necha tanlov | $dp_i$ — $i$ ga yetishning eng kam narxi, `min` |
| "necha xil usul" | o'sha jadval, `min` o'rniga yig'indi |
| "summani eng kam tanga bilan yig'ing" | holat — yig'ilgan summa |
| "shu joydan albatta o'tsin" | boshidan va oxiridan ikki jadval |
| $n\le10^6$, rekursiyada chuqurlik $n$ ga yetadi | `memo` o'rniga jadval va sikl |

**Ishlamaydi:** keyingi qadamga faqat turgan tosh emas, o'tgan yo'l ham ta'sir qilsa. Masalan, uzun sakrash ko'pi bilan 3 marta mumkin bo'lsa, $dp_i$ yetmaydi. Holatga "nechta uzun sakrash qilindi" degan ikkinchi sonni qo'shish kerak.

**Adashtirmang:** greedy har qadamda bitta tanlov qiladi va unga qaytmaydi, DP esa hamma tanlovni solishtiradi. Greedy uchun qarshi misol topilsa, DP ni sinang.

Keyingi darsda holat ikki sondan iborat bo'ladi: panjaradagi yo'llar va ikki satr.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Dinamik dasturlash | Dynamic programming (DP) | Har bir holat javobini kichikroq holatlardan bir marta hisoblab saqlash usuli. |
| DP jadvali | DP table | Holatlar javoblari saqlanadigan massiv. |
| Boshlang'ich holat | Base case | Qiymati hisoblanmasdan, to'g'ridan-to'g'ri yoziladigan holat. |
| Hisoblash tartibi | Evaluation order | Kataklar to'ldiriladigan ketma-ketlik. |
| Yuqoridan pastga | Top-down | Katta holatdan rekursiya bilan kichiklariga tushish (memoizatsiya). |
| Pastdan yuqoriga | Bottom-up | Jadvalni kichik holatlardan boshlab sikl bilan to'ldirish. |
| Optimal qism tuzilma | Optimal substructure | Eng yaxshi yechimning qismi ham o'z masalasi uchun eng yaxshi bo'lishi. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $h=[10,40,20,50,30]$ uchun $dp_1,\dots,dp_5$. Eng arzon yo'l qaysi?
2. Tangalar $\{1,5,6\}$, summa 10. DP nechta tanga beradi? Har safar eng katta sig'adigan tangani olsak-chi?
3. Xato qayerda? Zinapoya kodida `ways[0] = 1` o'rniga `ways[0] = 0` yozilgan.
4. Qurbaqa $k$ tagacha tosh oldinga sakray olsa, o'tish qanday o'zgaradi? $n=10^5$, $k=100$ da taxminan nechta o'tish bo'ladi?
5. Bu yerda shu usul ishlaydimi? Qurbaqa orqaga ham sakray oladi, $i$-toshdan $i-1$, $i+1$ va $i+2$ ga.

<details>
<summary>Javoblarni ko'rish</summary>

1. $dp=[0,30,10,40,20]$. Yo'l $1\to3\to5$.
2. DP 2 ta beradi: $5+5$. Eng kattasidan boshlasak, $6+1+1+1+1$ — 5 ta.
3. Hamma kataklar 0 bo'lib qoladi: har bir usul yerdan boshlanadi, 0 larning yig'indisi esa 0.
4. $dp_i$ oldingi $k$ ta toshning hammasidan `min` olib topiladi. Jami taxminan $nk=10^7$ ta o'tish.
5. Bu ko'rinishda yo'q. $dp_i$ endi $dp_{i+1}$ ga ham, $dp_{i+1}$ esa $dp_i$ ga tayanadi, to'g'ri hisoblash tartibi yo'q.

</details>
