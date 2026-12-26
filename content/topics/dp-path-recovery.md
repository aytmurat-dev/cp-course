---
summary: "DP jadvalidan javob sonini emas, eng yaxshi yechimning o'zini tiklash: orqaga yurish va ota massivi."
prerequisites: [dp-2d]
---

## Kirish

Navigator "manzilgacha eng tez yo'l 40 daqiqa" dedi, lekin qaysi ko'chalardan yurishni aytmadi. Bunday javobdan foyda kam. Oldingi darslardagi DP dasturlari ham shunday: ular eng kam narxni yoki uzunlikni chiqaradi, xolos.

Masalalarda esa ko'pincha yo'lning yoki satrning o'zi so'raladi. Bu darsda tayyor DP jadvalidan eng yaxshi yechimning o'zini o'qib olishni o'rganasiz.

## Muammo

Katta lotin harflaridan iborat $s$ va $t$ satrlari berilgan, uzunliklari $n$ va $m$. Ularning eng uzun umumiy qism ketma-ketligidan (LCS) birini chiqaring. Bir nechta bo'lsa, istalgani to'g'ri. "2D dinamik dasturlash" darsida faqat LCS uzunligini topgan edik, endi satrning o'zi kerak.

- **Kirish:** birinchi qatorda $s$, ikkinchi qatorda $t$.
- **Chiqish:** bitta LCS. Umumiy harf bo'lmasa, bo'sh qator.
- **Cheklovlar:** $1\le n,m\le3000$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
ABCBDAB
BDCABA
```

Chiqish:

```text
BCBA
```

LCS uzunligi 4. To'rt harfli umumiy qism ketma-ketliklar uchta: `BCBA`, `BCAB` va `BDAB`. Istalganini chiqarish mumkin.

Sodda usul — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagidek $s$ ning hamma qism ketma-ketliklarini sinash. Ular $2^n$ ta. $n=3000$ da bu 904 xonali son, vaqtga sig'maydi.

Vaqt qayerga ketyapti? Sodda usul hamma satrni noldan tekshiradi. Holbuki LCS uzunligini topgan jadvalda har bir katak uchun eng yaxshi tanlov allaqachon qilingan. Biz faqat uni o'qimadik.

## G'oya

### Jadval bo'ylab iz

O'tgan darsdagi LCS jadvalini eslaymiz. $dp_{i,j}$ — $s$ ning birinchi $i$ ta va $t$ ning birinchi $j$ ta harfi uchun LCS uzunligi. Oxirgi harflar teng bo'lsa, diagonal katakka 1 qo'shilgan. Farq qilsa, yuqori va chap qo'shnining kattasi olingan.

Namuna jadvali quyida. $\mathtt{C}_3$ — satrning 3-harfi `C`. Orqaga yurganda bosiladigan kataklar qalin yozilgan:

| | $0$ | $\mathtt{B}_1$ | $\mathtt{D}_2$ | $\mathtt{C}_3$ | $\mathtt{A}_4$ | $\mathtt{B}_5$ | $\mathtt{A}_6$ |
|---|---|---|---|---|---|---|---|
| $0$ | $0$ | $0$ | $0$ | $0$ | $0$ | $0$ | $0$ |
| $\mathtt{A}_1$ | $\mathbf{0}$ | $0$ | $0$ | $0$ | $1$ | $1$ | $1$ |
| $\mathtt{B}_2$ | $0$ | $\mathbf{1}$ | $\mathbf{1}$ | $1$ | $1$ | $2$ | $2$ |
| $\mathtt{C}_3$ | $0$ | $1$ | $1$ | $\mathbf{2}$ | $\mathbf{2}$ | $2$ | $2$ |
| $\mathtt{B}_4$ | $0$ | $1$ | $1$ | $2$ | $2$ | $\mathbf{3}$ | $3$ |
| $\mathtt{D}_5$ | $0$ | $1$ | $2$ | $2$ | $2$ | $\mathbf{3}$ | $3$ |
| $\mathtt{A}_6$ | $0$ | $1$ | $2$ | $2$ | $3$ | $3$ | $\mathbf{4}$ |
| $\mathtt{B}_7$ | $0$ | $1$ | $2$ | $2$ | $3$ | $4$ | $\mathbf{4}$ |

O'ng pastki burchakdan boshlaymiz va har safar so'raymiz: "bu son qayerdan kelgan?"

1. $(7,6)$: `B` va `A` farq qiladi. Yuqorida 4, chapda ham 4. Yuqoriga yuramiz.
2. $(6,6)$: `A` va `A` teng. Harfni olamiz va diagonal bo'ylab yuramiz.
3. $(5,5)$: `D` va `B`. Yuqorida 3, chapda 2. Demak, 3 yuqoridan kelgan.
4. $(4,5)$: `B` va `B` teng, harfni olamiz.
5. $(3,4)$: `C` va `A`. Yuqorida 1, chapda 2. Chapga yuramiz.
6. $(3,3)$: `C` va `C` teng, harfni olamiz.
7. $(2,2)$: `B` va `D`. Yuqorida 0, chapda 1. Chapga yuramiz.
8. $(2,1)$: `B` va `B` teng, harfni olamiz.

$(1,0)$ katakka keldik: $t$ dan harf qolmadi. Olingan harflar `A`, `B`, `C`, `B`. Oxiridan yig'ganmiz, shuning uchun teskari o'qiymiz: `BCBA`.

**Katakdagi son qaysi qo'shnidan kelganini jadvalning o'zi aytadi, shu iz bo'ylab yursak, javob oxiridan boshlab yig'iladi.**

### Yo'lni tiklash

DP jadvalidan yechimning o'zini chiqarib olish **yo'lni tiklash (path reconstruction)** deyiladi. Oxirgi holatdan boshlang'ich holat tomon bunday yurish esa **orqaga yurish (traceback)** deyiladi. LCS uchun qadamlar:

1. $(n,m)$ katakdan boshlaymiz.
2. Harflar teng bo'lsa, harfni yozib, $(i-1,j-1)$ ga o'tamiz.
3. Farq qilsa, yuqori va chap qo'shnidan kattasiga o'tamiz.
4. $i=0$ yoki $j=0$ bo'lsa, to'xtaymiz va yozilganini teskari o'giramiz.

1-qadamda ikkala qo'shni teng edi. Bunday paytda qaysi birini olish **teng holat qoidasi (tie-breaking)** deyiladi. Biz yuqorini tanladik. Teng holatda doim chapga yursak, `BDAB` chiqadi, u ham to'g'ri javob.

> [!NOTE]
> To'xtang va o'ylang: nega oxiridan orqaga yuramiz? Shu jadval bilan $(0,0)$ dan oldinga yurib bo'lmaydimi?

<details>
<summary>Javobni ko'rish</summary>

Bo'lmaydi. $dp_{i,j}$ satrlarning boshi haqida: shu yergacha qancha harf yig'ish mumkin. Oldinga yurish uchun esa "bu yerdan oxirigacha yana qancha yig'iladi?" degan son kerak. U boshqa jadvalda bo'ladi.

</details>

### Ota: tanlovni yozib qo'yish

Ikkinchi yo'l ham bor. Jadvalni to'ldirayotganda har bir holat yoniga u qaysi holatdan kelganini yozib qo'yamiz. Bu yozuv **ota (parent)** deyiladi. Tiklashda hech narsani solishtirmaymiz, faqat otadan otaga o'tamiz. O'tishlar ko'p bo'lsa, bu usul qulayroq. Uni variantlarda ko'ramiz.

### Nega bu to'g'ri?

Har qadamda bitta tenglik saqlanadi: **olingan harflar soni va turgan katakdagi son yig'indisi doim 4 ga teng.** Harf olsak, katakdagi son 1 ga kamayadi. Harf olmasak, xuddi shu sonli katakka o'tamiz. Oxirida katakda 0 qoladi, demak rosa 4 ta harf yig'ilgan.

Harflar tartibi ham buzilmaydi: $i$ va $j$ faqat kamayadi. Har bir yangi harf ikkala satrda ham oldingilaridan chapda turadi.

## Amalga oshirish

Turgan katagimiz kodda — `i` va `j`, yig'ilgan harflar — `ans`. `reverse` "Ikkilik sonlar" darsidan tanish: u satrni teskari o'giradi.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s, t;
    cin >> s >> t;
    int n = s.size(), m = t.size();

    // dp[i][j] — birinchi i ta va birinchi j ta harf uchun LCS uzunligi.
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (s[i - 1] == t[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }

    // Oxirgi katakdan orqaga yuramiz.
    string ans;
    int i = n, j = m;
    while (i > 0 && j > 0) {
        if (s[i - 1] == t[j - 1]) {
            ans += s[i - 1];  // bu harf javobga kiradi
            i--;
            j--;
        } else if (dp[i - 1][j] >= dp[i][j - 1]) {
            i--;  // s dagi harfni tashlaymiz
        } else {
            j--;  // t dagi harfni tashlaymiz
        }
    }
    reverse(ans.begin(), ans.end());  // harflar oxiridan yig'ilgan edi

    cout << ans << '\n';
    return 0;
}
```

- $s$ ning $i$-harfi — `s[i - 1]`: jadval 1 dan, satr 0 dan indekslangan.
- Jadval to'liq saqlanadi. Ikki qatorli usul bu yerda yaramaydi: orqaga yurishga hamma qatorlar kerak.
- Umumiy harf bo'lmasa, `ans` bo'sh qoladi va bo'sh qator chiqadi.

## Misol

Endi $s$ = `CBAD`, $t$ = `ABDA`. Avval `dp` jadvali:

| | $0$ | $\mathtt{A}_1$ | $\mathtt{B}_2$ | $\mathtt{D}_3$ | $\mathtt{A}_4$ |
|---|---|---|---|---|---|
| $0$ | $0$ | $0$ | $0$ | $0$ | $0$ |
| $\mathtt{C}_1$ | $0$ | $0$ | $0$ | $0$ | $0$ |
| $\mathtt{B}_2$ | $0$ | $0$ | $1$ | $1$ | $1$ |
| $\mathtt{A}_3$ | $0$ | $1$ | $1$ | $1$ | $2$ |
| $\mathtt{D}_4$ | $0$ | $1$ | $1$ | $2$ | $2$ |

Endi orqaga yuramiz. ↑ va ← — yuqori va chap qo'shnidagi son:

| № | `i` | `j` | ↑ | ← | Harakat |
|---|---|---|---|---|---|
| 1 | $4$ | $4$ | $2$ | $2$ | teng: `i--` |
| 2 | $3$ | $4$ | — | — | `A` olindi |
| 3 | $2$ | $3$ | $0$ | $1$ | `j--` |
| 4 | ? | ? | ? | ? | ? |
| 5 | ? | ? | ? | ? | ? |

Chiziqcha — harflar teng, qo'shnilarni solishtirish shart emas. Oxirgi ikki qadamni o'zingiz to'ldiring. Sikl qaysi katakda to'xtaydi va dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | `i` | `j` | ↑ | ← | Harakat |
|---|---|---|---|---|---|
| 4 | $2$ | $2$ | — | — | `B` olindi |
| 5 | $1$ | $1$ | $0$ | $0$ | teng: `i--` |

Sikl $(0,1)$ da to'xtaydi. `ans` — `AB`, teskarisi `BA`. Dastur `BA` chiqaradi.

</details>

## Murakkablik

Jadvalni to'ldirish $O(nm)$ vaqt oladi. Orqaga yurishda har qadamda `i` yoki `j` kamayadi, shuning uchun qadamlar $n+m$ tadan oshmaydi. Jami vaqt **$O(nm)$**: $n=m=3000$ da $9\cdot10^6$ ta katak va ko'pi bilan 6000 ta qadam.

Xotira **$O(nm)$**: $9\cdot10^6$ ta `int`, taxminan 36 MB. Faqat uzunlik kerak bo'lsa, ikki qator yetardi. To'liq jadval — tiklashning asosiy narxi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, massivlar "Dinamik dasturlashga kirish" va "2D dinamik dasturlash" darslaridagidek 1 dan indekslangan.

### Qurbaqa yo'li: `parent` massivi

"Qurbaqa eng arzon yo'ldan yuradi. U bosmagan toshlarni bo'yang."

Avval yo'lning o'zini tiklash kerak. `dp[i]` qaysi toshdan kelib olinganini `parent[i]` ga yozamiz:

```cpp
vector<long long> dp(n + 1);
vector<int> parent(n + 1, 0);  // parent[1] = 0: 1-toshning otasi yo'q
dp[1] = 0;
for (int i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + abs(h[i] - h[i - 1]);
    parent[i] = i - 1;
    if (i >= 3 && dp[i - 2] + abs(h[i] - h[i - 2]) < dp[i]) {
        dp[i] = dp[i - 2] + abs(h[i] - h[i - 2]);
        parent[i] = i - 2;
    }
}
vector<int> path;
for (int v = n; v != 0; v = parent[v]) path.push_back(v);
reverse(path.begin(), path.end());
```

$h=[50,60,30,70,20,10]$ da zanjir $6\to5\to3\to1$, `path` esa `1 3 5 6`. Demak, 2- va 4-toshlar bo'yaladi.

### Panjaradagi yo'l: harakatlar satri

"Panjarada eng katta yig'indili yo'lni `D` (pastga) va `R` (o'ngga) harflari bilan chiqaring."

`dp` jadvali o'tgan darsdagidek tayyor. Orqaga yurishda chegarada faqat bor qo'shniga o'tamiz:

```cpp
string moves;
int i = n, j = m;
while (i > 1 || j > 1) {
    if (i == 1) { moves += 'R'; j--; }
    else if (j == 1) { moves += 'D'; i--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) { moves += 'D'; i--; }
    else { moves += 'R'; j--; }
}
reverse(moves.begin(), moves.end());
```

O'sha darsning namunasida `RRRDD` chiqadi.

### Leksikografik eng kichik yo'l

"Eng yaxshi yo'llar bir nechta bo'lsa, harakatlar satri leksikografik eng kichigini chiqaring."

**Leksikografik tartib (lexicographic order)** — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagi lug'aviy tartib: birinchi farq qilgan harf hal qiladi. Demak, satrni boshidan tanlash kerak, orqaga yurish esa oxiridan tanlaydi.

Shuning uchun jadvalni teskari quramiz: `suf[i][j]` — $(i,j)$ dan $(n,m)$ gacha eng katta yig'indi. Bu yo'lning oxirgi qismi, ya'ni **suffiksi (suffix)** haqidagi jadval. "Dinamik dasturlashga kirish" darsidagi $g_i$ ham shunday edi. `suf` ni o'ng pastki burchakdan boshlab, pastki va o'ng qo'shnining kattasidan to'ldiramiz. Keyin $(1,1)$ dan oldinga yuramiz. Teng holatda `D` ni olamiz, chunki `D` alifboda `R` dan oldin:

```cpp
string moves;
int i = 1, j = 1;
while (i < n || j < m) {
    if (j == m || (i < n && suf[i + 1][j] >= suf[i][j + 1])) {
        moves += 'D'; i++;
    } else {
        moves += 'R'; j++;
    }
}
```

$2\times2$ nollar panjarasida bu kod `DR` beradi, orqaga yurish esa `RD`. Bu yerda `reverse` kerak emas.

## Ko'p uchraydigan xatolar

### Natijani teskari o'girmaslik

> [!WARNING]
> `reverse` unutilsa, uzunlik to'g'ri bo'lgani uchun xato ko'zga tashlanmaydi. Qarshi misol: `AB` va `AB` — `AB` o'rniga `BA` chiqadi. Namunada `ABCB`. Tuzatish: sikldan keyin `reverse`. Kichik testlarda javob haqiqatan ham umumiy qism ketma-ketlikmi, tekshiring.

### Otani faqat bitta shartda yozish

Qurbaqa kodida `parent[i] = i - 1;` unutilsa, ba'zi toshlar "otasiz" qoladi. Qarshi misol: $h=[1,5]$ — `1 2` o'rniga faqat `2` chiqadi. Tuzatish: `dp[i]` qayerda yozilsa, `parent[i]` ham o'sha yerda yozilsin.

### Chegarada yo'q qo'shniga o'tish

Panjara kodidan `i == 1` sharti olib tashlansa, yo'l 0-qatorga chiqib ketadi. Qarshi misol: $1\times2$ panjara $[-1,-1]$. $dp_{0,2}=0$ soni $dp_{1,1}=-1$ dan katta, keyingi qadamda `dp[-1][2]` o'qiladi. Tuzatish: jadvalni to'ldirishda qanday shartlar bo'lsa, tiklashda ham o'shalar bo'lsin.

### Ikki qatorli jadvaldan tiklash

`prev` va `cur` eski qatorlarni o'chiradi, orqaga yurishga esa ular kerak. $n=m=10^4$ da to'liq `int` jadval 400 MB, u ham sig'maydi. Tuzatish: sonlarni ikki qatorda hisoblang, har bir katakdagi tanlovni esa to'liq `char` jadvalga yozing. U 100 MB oladi.

## Xulosa

- Oxirgi holatdan boshlaymiz va har safar joriy son kelgan holatga o'tamiz.
- Yechim teskari tartibda yig'iladi, oxirida `reverse` kerak.
- Ota massivi tanlovni jadval to'ldirilayotganda yozib qo'yadi.
- Teng holat qoidasi qaysi eng yaxshi javob chiqishini belgilaydi.
- Tiklash uchun jadval to'liq saqlanadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "satrning o'zini chiqaring", "istalganini chiqaring" | DP jadvali va orqaga yurish |
| "qaysi toshlardan o'tgan", o'tishlar ko'p | `parent` massivi |
| "harakatlarni `D` va `R` bilan yozing" | panjarada orqaga yurish |
| "bir nechta bo'lsa, leksikografik eng kichigi" | suffikslar jadvali va oldinga yurish |
| $n,m\le3000$, to'liq jadval xotiraga sig'adi | uni saqlab, oxirida bir marta orqaga yuring |

**Ishlamaydi:** hamma eng yaxshi yechimlarni chiqarish kerak bo'lsa. Orqaga yurish bittasini beradi, ular esa juda ko'p bo'lishi mumkin. Faqat sonini topish uchun ikkinchi jadval — usullar soni jadvali tuziladi.

**Adashtirmang:** "Backtracking" darsida tanlovni sinab, yaramasa orqaga qaytardik. Orqaga yurishda esa hech narsa sinalmaydi: har qadam jadvaldan aniq.

Keyingi darsda ikki mashhur DP bilan tanishamiz: ryukzak va eng uzun o'suvchi qism ketma-ketlik.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Yo'lni tiklash | Path reconstruction | DP jadvalidan yechimning o'zini chiqarib olish. |
| Orqaga yurish | Traceback | Oxirgi holatdan boshlang'ich holatga, sonlar kelgan yo'l bo'ylab yurish. |
| Ota | Parent | Holat qaysi holatdan kelganini bildiruvchi yozuv. |
| Teng holat qoidasi | Tie-breaking | Teng yaxshi o'tishlardan qaysi birini olish qoidasi. |
| Suffiks | Suffix | Satr, massiv yoki yo'lning oxirgi qismi. |
| Leksikografik tartib | Lexicographic order | Birinchi farq qilgan harf bo'yicha solishtirish, lug'atdagi kabi. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: `ABCA` va `ACBA` uchun dastur nima chiqaradi? `>=` o'rniga `>` yozilsa-chi?
2. Qurbaqa uchun $h=[10,40,20,50,30]$. `parent` ning 2–5-kataklarini va yo'lni yozing.
3. Xato qayerda? Dastur `ans` ga harfni yozadi, lekin `i--` ni bajaradi, `j--` ni unutadi. `AA` va `A` uchun nima chiqadi?
4. Bu yerda shu usul ishlaydimi? Tangalar masalasida ("Dinamik dasturlashga kirish") eng kam tangalar soni emas, tangalarning o'zi so'ralgan.

<details>
<summary>Javoblarni ko'rish</summary>

1. `ABA`. `>` bilan `ACA`, u ham to'g'ri.
2. `parent` $=1,1,3,3$, yo'l `1 3 5`.
3. $t$ dagi bitta harf ikki marta olinadi: `A` o'rniga `AA` chiqadi.
4. Ha. Har bir summa uchun oxirgi olingan tangani `parent` kabi yozib qo'yamiz. Keyin $x$ dan boshlab, har safar shu tangani ayirib, 0 gacha boramiz.

</details>
