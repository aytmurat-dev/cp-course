---
summary: "DP jadvalidan javob sonini emas, optimal yechimning o'zini tiklash: orqaga yurish va ota massivi."
prerequisites: [dp-2d]
---

## Kirish

Navigator "manzilgacha eng tez yo'l 40 daqiqa" deb aytadi-yu, qaysi ko'chalardan yurishni ko'rsatmasa, undan foyda kam. Oldingi darslardagi DP jadvallari ham shunday: ular eng kam narxni yoki LCS uzunligini berdi, lekin yechimning o'zini emas. Masalalarda esa ko'pincha "yo'lni chiqaring" yoki "satrning o'zini chiqaring" deb so'raladi. Bu darsda tayyor DP jadvalidan optimal yechimni tiklashni — jadval bo'ylab orqaga yurishni va har bir holatda qilingan tanlovni saqlashni — o'rganasiz.

## Muammo

Katta lotin harflaridan iborat $s$ va $t$ satrlari berilgan, uzunliklari $n$ va $m$. Ularning eng uzun umumiy qism ketma-ketligidan (LCS) birini chiqaring. LCS bir nechta bo'lsa, istalganini chiqarish mumkin. "2D dinamik dasturlash" darsida biz faqat LCS uzunligini topgan edik, endi satrning o'zi kerak.

- **Kirish:** birinchi qatorda $s$, ikkinchi qatorda $t$.
- **Chiqish:** bitta LCS; umumiy belgi bo'lmasa, bo'sh qator.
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

LCS uzunligi 4 ekanini o'tgan darsda ko'rgan edik. To'rt harfli umumiy qism ketma-ketliklar uchta: `BCBA`, `BCAB` va `BDAB`. Ulardan istalgani to'g'ri javob.

Sodda usul — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagidek $s$ ning $2^n$ ta qism ketma-ketligini sanab chiqib, har birini $t$ da $O(m)$ da tekshirish. $n=3000$ da $2^{3000}$ — 904 xonali son. Uzunlikni esa $O(nm)$ da topishni bilamiz; savol — jadvaldan satrning o'zini qanday olish.

## G'oya

### Jadval nimani eslab qoladi?

"Dinamik dasturlashga kirish" darsining "Misol" bo'limida qurbaqa yo'lini jadvaldan qo'lda o'qigan edik: $dp_6$ 5-toshdan, $dp_5$ 3-toshdan, $dp_3$ esa 1-toshdan kelib olingan. Har bir katak qiymati bir nechta imkoniyatning eng yaxshisi. Qaysi imkoniyat yutganini bilsak, optimal yechimning oxirgi qadamini bilamiz; undan oldingi holatda yana shu savolni beramiz va hokazo — boshlang'ich holatgacha. DP jadvalidan optimal yechimning o'zini shu tarzda chiqarib olish **yo'lni tiklash (path reconstruction)** deyiladi. Jadvalni qayta hisoblash shart emas: "qaysi imkoniyat yutgan?" degan savolga katak qiymatini o'tish formulasidagi variantlar bilan solishtirib javob beramiz.

### Orqaga yurish

LCS jadvalida $dp_{i,j}$ — $s$ ning birinchi $i$ ta va $t$ ning birinchi $j$ ta belgisi uchun LCS uzunligi. $(n,m)$ katakdan boshlaymiz va $(i,j)$ katakda formulaning qaysi qatori bajarilganini aniqlaymiz:

1. $s_i=t_j$ bo'lsa, $dp_{i,j}=dp_{i-1,j-1}+1$: bu belgi LCS ga kiradi. Uni yozib, $(i-1,j-1)$ ga o'tamiz.
2. Aks holda $dp_{i,j}=\max(dp_{i-1,j},\ dp_{i,j-1})$. Kattasi tomon yuramiz: $dp_{i-1,j}\ge dp_{i,j-1}$ bo'lsa $(i-1,j)$ ga ($s_i$ tashlanadi), aks holda $(i,j-1)$ ga ($t_j$ tashlanadi).

$i=0$ yoki $j=0$ bo'lganda to'xtaymiz: bo'sh prefiks bilan umumiy qism bo'sh. Belgilar oxiridan boshlab yig'iladi, shuning uchun natijani teskari o'giramiz. Jadval bo'ylab oxirgi holatdan boshlang'ich holat tomon bunday yurish **orqaga yurish (traceback)** deyiladi. "Backtracking" darsidagi usuldan farqli o'laroq, bu yerda hech narsa sinab ko'rilmaydi: har qadamda to'g'ri yo'l jadvaldan aniq.

> [!IMPORTANT]
> Orqaga yurishning umumiy qoidasi: joriy katak qiymatini aynan hosil qilgan o'tishni toping va o'sha holatga o'ting. Bunday o'tishlar bir nechta bo'lsa, istalgani to'g'ri — ular turli optimal javoblarga olib boradi.

2-holatda ikkala qo'shni teng bo'lishi mumkin. Biz yuqoriga yurishni tanladik ($\ge$); `>` yozilsa, dastur namunada `BDAB` ni chiqaradi — u ham to'g'ri. Teng holatlarda qaysi variantni olish **teng holat qoidasi (tie-breaking)** deyiladi. Masala aniq bitta javobni talab qilsa, bu qoida muhim bo'ladi.

> [!NOTE]
> To'xtang va o'ylang: nega $(n,m)$ dan orqaga yuramiz? $(0,0)$ dan boshlab oldinga yurib bo'lmaydimi?

$dp_{i,j}$ prefikslar haqida: u $(i,j)$ ga eng yaxshi qanday yetib kelishni biladi, lekin undan keyin qaysi tomonga yurish foydali ekanini bilmaydi. $(0,0)$ da birinchi qadamni tanlash uchun "bu yo'nalishda oxirigacha qancha yig'ish mumkin?" degan ma'lumot kerak. U satrlarning oxirgi qismlari — **suffikslar (suffix)** bo'yicha tuzilgan jadvalda bo'ladi. Shunday jadvalni "Variantlar" bo'limida quramiz.

### Ikkinchi usul: tanlovni saqlash

Orqaga yurishda o'tish formulasini qayta tekshirdik. Boshqa yo'l — jadvalni to'ldirayotganda har bir holat uchun qaysi variant yutganini alohida massivga yozib qo'yish, masalan `from[i][j]` ga 0 (diagonal), 1 (yuqoridan) yoki 2 (chapdan). Holat qaysi holatdan kelganini bildiruvchi bunday qiymat **ota (parent)** deyiladi. Tiklashda formula takrorlanmaydi, faqat otalar bo'ylab yuriladi.

O'tishni tekshirish arzon bo'lsa (LCS, panjara), orqaga yurish yetarli va qo'shimcha xotira olmaydi. O'tishlar ko'p yoki murakkab bo'lsa, otani saqlash qulayroq va xatoga kamroq yo'l qo'yadi.

### Nega bu to'g'ri?

O'zgarmas shart: har qadam oldidan yig'ilgan belgilar soni va $dp_{i,j}$ yig'indisi $dp_{n,m}$ ga teng, yig'ilgan belgilar (teskari o'qilganda) esa $s$ ning $i$-o'rindan keyingi va $t$ ning $j$-o'rindan keyingi qismlari uchun umumiy qism ketma-ketlik. Boshida hech narsa yig'ilmagan va $(i,j)=(n,m)$ — shart bajariladi.

1-holatda bitta belgi qo'shiladi va $dp$ aynan 1 ga kamayadi. $s_i$ va $t_j$ avval yig'ilgan belgilarning o'rinlaridan chapda turadi, shuning uchun tartib buzilmaydi. 2-holatda yig'ilganlar o'zgarmaydi, tanlangan qo'shni esa maksimumga, ya'ni $dp_{i,j}$ ga teng. Har qadamda $i+j$ kamayadi, demak sikl ko'pi bilan $n+m$ qadamda tugaydi. Oxirida $i=0$ yoki $j=0$, u yerda $dp=0$. Demak, yig'ilgan satr uzunligi $dp_{n,m}$ va u umumiy qism ketma-ketlik, ya'ni LCS.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s, t;
    cin >> s >> t;
    int n = s.size(), m = t.size();

    // dp[i][j] — s ning birinchi i ta va t ning birinchi j ta belgisi uchun LCS uzunligi.
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (s[i - 1] == t[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }

    // (n, m) dan orqaga yurib, LCS belgilarini oxiridan boshlab yig'amiz.
    string ans;
    int i = n, j = m;
    while (i > 0 && j > 0) {
        if (s[i - 1] == t[j - 1]) {
            ans += s[i - 1];  // bu belgi javobga kiradi
            i--;
            j--;
        } else if (dp[i - 1][j] >= dp[i][j - 1]) {
            i--;  // s[i - 1] ni tashlaymiz
        } else {
            j--;  // t[j - 1] ni tashlaymiz
        }
    }
    reverse(ans.begin(), ans.end());

    cout << ans << '\n';
    return 0;
}
```

- Jadval "2D dinamik dasturlash" darsidagidek: $(n+1)\times(m+1)$, 0-qator va 0-ustun — bo'sh prefikslar, $s_i$ esa `s[i - 1]`.
- Jadval to'liq saqlanadi: ikki qator faqat uzunlikni beradi, tiklash uchun barcha qatorlar kerak.
- `ans` ga belgilar oxiridan qo'shiladi va `reverse` ularni to'g'ri tartibga keltiradi; boshiga qo'shish har safar butun satrni surardi.
- `int` yetadi: jadvaldagi qiymatlar $\min(n,m)\le3000$ dan oshmaydi.
- Umumiy belgi bo'lmasa, `ans` bo'sh qoladi va bo'sh qator chiqadi.

## Misol

Namunadagi jadval. Orqaga yurishda bosib o'tilgan kataklar qalin yozilgan:

| $dp_{i,j}$ | 0 | 1 `B` | 2 `D` | 3 `C` | 4 `A` | 5 `B` | 6 `A` |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 `A` | **0** | 0 | 0 | 0 | 1 | 1 | 1 |
| 2 `B` | 0 | **1** | **1** | 1 | 1 | 2 | 2 |
| 3 `C` | 0 | 1 | 1 | **2** | **2** | 2 | 2 |
| 4 `B` | 0 | 1 | 1 | 2 | 2 | **3** | 3 |
| 5 `D` | 0 | 1 | 2 | 2 | 2 | **3** | 3 |
| 6 `A` | 0 | 1 | 2 | 2 | 3 | 3 | **4** |
| 7 `B` | 0 | 1 | 2 | 2 | 3 | 4 | **4** |

Yurish qadamlari:

| $(i,j)$ | $s_i$, $t_j$ | Tekshiruv | Harakat | `ans` |
|---|---|---|---|---|
| $(7,6)$ | `B`, `A` | $dp_{6,6}=4\ge dp_{7,5}=4$ | yuqoriga | — |
| $(6,6)$ | `A`, `A` | teng belgilar | `A` olinadi | `A` |
| $(5,5)$ | `D`, `B` | $dp_{4,5}=3\ge dp_{5,4}=2$ | yuqoriga | `A` |
| $(4,5)$ | `B`, `B` | teng belgilar | `B` olinadi | `AB` |
| $(3,4)$ | `C`, `A` | $dp_{2,4}=1<dp_{3,3}=2$ | chapga | `AB` |
| $(3,3)$ | `C`, `C` | teng belgilar | `C` olinadi | `ABC` |
| $(2,2)$ | `B`, `D` | $dp_{1,2}=0<dp_{2,1}=1$ | chapga | `ABC` |
| $(2,1)$ | `B`, `B` | teng belgilar | `B` olinadi | `ABCB` |

$(1,0)$ katakda $j=0$, sikl to'xtaydi; `ABCB` ni teskari o'girsak, `BCBA` chiqadi. Belgi olingan qadamlarda qalin qiymat aynan 1 ga kamaydi, boshqalarida o'zgarmadi — o'zgarmas shart shuni aytadi. $(7,6)$ katakda ikkala qo'shni 4 ga teng edi; faqat shu yerda chapga yurilsa, `BCAB` hosil bo'ladi.

## Murakkablik

Jadvalni to'ldirish **$O(nm)$**, orqaga yurish **$O(n+m)$**: har qadamda $i$ yoki $j$ kamayadi. $n=m=3000$ da $3001^2\approx9\cdot10^6$ ta katak va ko'pi bilan $6000$ ta qadam; dastur bizda taxminan 0,04 soniyada ishladi. Xotira **$O(nm)$**: $9\,006\,001$ ta `int`, taxminan 36 MB. Faqat uzunlik uchun ikki qator yetardi; to'liq jadval — tiklashning asosiy narxi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, qurbaqa va panjara massivlari "Dinamik dasturlashga kirish" va "2D dinamik dasturlash" darslaridagidek 1-indeksli deb hisoblaymiz.

### Qurbaqa yo'li: `parent` massivi

Qurbaqa masalasida eng kam narx bilan birga toshlar ketma-ketligini ham chiqaraylik. `dp[i]` qaysi toshdan kelib olinganini `parent[i]` ga yozamiz:

```cpp
vector<long long> dp(n + 1);
vector<int> parent(n + 1, 0);  // parent[i] — i-toshga qaysi toshdan sakradik
dp[1] = 0;                     // parent[1] = 0: 1-toshning otasi yo'q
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

Namunada ($h=[50,60,30,70,20,10]$) `parent[2..6]` $=1,1,2,3,5$; $6\to5\to3\to1$ zanjiri teskari o'girilgach, `1 3 5 6` chiqadi — o'sha darsda qo'lda topgan yo'limiz. `parent[1] = 0` to'xtash belgisi: toshlar 1 dan raqamlangan, 0 hech qaysi tosh emas. Vaqt va qo'shimcha xotira $O(n)$.

### Panjaradagi yo'l: harakatlar satri

"2D dinamik dasturlash" darsidagi eng katta yig'indili yo'lni `D` (pastga) va `R` (o'ngga) harflari satri sifatida chiqaramiz. O'sha darsdagi `dp` jadvali tayyor:

```cpp
string moves;
int i = n, j = m;
while (i > 1 || j > 1) {
    if (i == 1) { moves += 'R'; j--; }        // birinchi qator: faqat chapdan
    else if (j == 1) { moves += 'D'; i--; }   // birinchi ustun: faqat yuqoridan
    else if (dp[i - 1][j] >= dp[i][j - 1]) { moves += 'D'; i--; }
    else { moves += 'R'; j--; }
}
reverse(moves.begin(), moves.end());
```

Chegarada jadval to'ldirilgandagidek faqat bitta qo'shni ko'riladi. O'sha darsning namunasi uchun `RRRDD` chiqadi: birinchi qator bo'ylab o'ngga, keyin ikki marta pastga. Vaqt $O(n+m)$.

### Leksikografik eng kichik LCS

Endi "bir nechta LCS bo'lsa, leksikografik eng kichigini chiqaring" deyilsin. Leksikografik tartib — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagi lug'aviy tartib: satrlar birinchi farq qiladigan o'rindagi harf bo'yicha solishtiriladi. Namunada `BCAB` < `BCBA` < `BDAB`. Bizning dastur `BCBA` ni, `>` qoidasi esa `BDAB` ni beradi — `BCAB` ni hech biri bermaydi. Sababi: orqaga yurish avval oxirgi harfni hal qiladi, leksikografik tartibda esa birinchi harf eng muhim.

Shuning uchun javobni boshidan quramiz. "Dinamik dasturlashga kirish" darsidagi $g_i$ kabi suffikslar bo'yicha jadval tuzamiz: `suf[i][j]` — `s[i..n-1]` va `t[j..m-1]` uchun LCS uzunligi. Keyin $(0,0)$ dan oldinga yurib, har qadamda keyingi harf sifatida `A`, `B`, … ni sinaymiz. Harf $c$ ning $s$ da $i$-o'rindan, $t$ da $j$-o'rindan boshlab birinchi o'rinlari $p$ va $q$ bo'lsa, $c$ ni olish mumkin, qachonki `suf[p + 1][q + 1]` qiymati `suf[i][j]` dan bitta kam bo'lsa:

```cpp
// suf[i][j] — s[i..n-1] va t[j..m-1] uchun LCS uzunligi (satrlar 0-indeksli).
vector<vector<int>> suf(n + 1, vector<int>(m + 1, 0));
for (int i = n - 1; i >= 0; i--) {
    for (int j = m - 1; j >= 0; j--) {
        if (s[i] == t[j]) suf[i][j] = suf[i + 1][j + 1] + 1;
        else suf[i][j] = max(suf[i + 1][j], suf[i][j + 1]);
    }
}
// ns[i][c] — s da i-o'rindan boshlab birinchi ('A' + c) harfi o'rni (yo'q bo'lsa n).
vector<array<int, 26>> ns(n + 1), nt(m + 1);
ns[n].fill(n);
for (int i = n - 1; i >= 0; i--) { ns[i] = ns[i + 1]; ns[i][s[i] - 'A'] = i; }
nt[m].fill(m);
for (int j = m - 1; j >= 0; j--) { nt[j] = nt[j + 1]; nt[j][t[j] - 'A'] = j; }

string ans;
int i = 0, j = 0;
while (suf[i][j] > 0) {
    for (int c = 0; c < 26; c++) {  // eng kichik harfdan boshlab
        int p = ns[i][c], q = nt[j][c];
        if (p < n && q < m && suf[p + 1][q + 1] == suf[i][j] - 1) {
            ans += char('A' + c);
            i = p + 1;
            j = q + 1;
            break;
        }
    }
}
```

Birinchi uchragan o'rinlar yetarli: keyingilari qisqaroq suffiks qoldiradi va `suf` kattalashmaydi. Barcha LCS lar bir xil uzunlikda, shuning uchun har o'ringa davom ettirish mumkin bo'lgan eng kichik harfni qo'yish leksikografik eng kichik javobni beradi. Namunada `A` birinchi harf bo'la olmaydi: undan keyin qolgan `BCBDAB` va `BA` uchun LCS atigi 2, kerak esa 3. `B` bo'la oladi, va oxirida `BCAB` chiqadi. Vaqt $O(nm+26(n+m))$.

## Ko'p uchraydigan xatolar

### Natijani teskari o'girmaslik

`reverse` unutilsa, namunada `BCBA` o'rniga `ABCB` chiqadi; uzunlik to'g'ri bo'lgani uchun xato ko'zga tashlanmaydi. Qurbaqa va panjara variantlarida ham yo'l teskari yig'iladi.

### Ikki qatorli jadval bilan tiklashga urinish

"2D dinamik dasturlash" darsidagi `prev`/`cur` usuli eski qatorlarni o'chiradi, orqaga yurishga esa ular kerak. $n=m=10^4$ da to'liq `int` jadval taxminan 400 MB va sig'maydi. Unda qiymatlarni ikki qatorda hisoblab, faqat tanlovni (0, 1 yoki 2) to'liq `char` jadvalda saqlang: $10^8$ bayt, taxminan 100 MB.

### Otani faqat bitta tarmoqda yozish

Qurbaqa kodida `parent[i] = i - 1;` qatori tushib qolsa, $(i-1)$-toshdan kelingan holatlarda `parent[i]` 0 ligicha qoladi. Namunada `parent[6]` 0 bo'ladi va yo'l faqat `6` dan iborat chiqadi. Qiymat qayerda yozilsa, ota ham o'sha yerda yozilsin.

### Chegarada noto'g'ri qo'shniga o'tish

Panjara variantida `i == 1` va `j == 1` tekshiruvlari olib tashlansa, $(1,4)$ katakda $dp_{0,4}=0\ge dp_{1,3}=-4$ bo'lib, yo'l 0-qatorga chiqadi, keyingi qadamda esa $dp_{-1,4}$ o'qiladi. Tiklashda faqat jadvalni to'ldirishda ko'rilgan o'tishlardan foydalaning.

> [!WARNING]
> Tiklash kodi xato bo'lsa ham javob soni (uzunlik, narx) to'g'ri chiqadi, shuning uchun namunadan o'tish hech narsani kafolatlamaydi. Chiqarilgan yechimni alohida tekshiring: uzunligi yoki narxi DP javobiga tengmi va u shartni bajaradimi? Eng ishonchlisi — kichik tasodifiy testlarda brute force bilan solishtirish.

## Xulosa

- Yo'lni tiklash: oxirgi holatdan boshlab, har qadamda joriy qiymatni hosil qilgan o'tishga o'tamiz va yechimni teskari tartibda yig'amiz.
- LCS: $s_i=t_j$ da belgini olib $(i-1,j-1)$ ga, aks holda kattaroq qo'shniga; tiklash $O(n+m)$, lekin jadval to'liq saqlanadi.
- Ikkinchi usul — ota massivi: har bir holat qaysi holatdan kelganini jadval to'ldirilayotganda yozib qo'yamiz.
- Teng holat qoidasi qaysi optimal javob chiqishini belgilaydi; "istalganini chiqaring" bo'lsa, istalgan qoida to'g'ri.
- Leksikografik eng kichik javob uchun suffikslar bo'yicha DP tuzib, boshidan oldinga yuramiz va har qadamda eng kichik mumkin bo'lgan variantni olamiz.

**Qachon kerak?** Chiqishda yechimning o'zi so'ralsa: "yo'lni chiqaring", "tanlangan elementlarni chiqaring", "bir nechta bo'lsa, leksikografik eng kichigini". Keyingi darsda ikki klassik DP — ryukzak va eng uzun o'suvchi qism ketma-ketlik — bilan tanishamiz; ikkinchisining o'zini ham shu darsdagi ota usuli bilan tiklaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Yo'lni tiklash | Path reconstruction | DP jadvalidan optimal yechimning o'zini chiqarib olish. |
| Orqaga yurish | Traceback | Oxirgi holatdan boshlab, qiymatni hosil qilgan o'tishlar bo'ylab boshlang'ich holatga yurish. |
| Ota | Parent | Holat qaysi holatdan kelib hisoblanganini bildiruvchi saqlangan qiymat. |
| Teng holat qoidasi | Tie-breaking | Bir nechta optimal o'tish bo'lganda qaysi birini olishni belgilovchi qoida. |
| Suffiks | Suffix | Satr yoki massivning oxirgi qismi. |
| Leksikografik tartib | Lexicographic order | Satrlarni birinchi farq qiladigan harf bo'yicha solishtiruvchi lug'at tartibi. |

### O'zingizni tekshiring

1. `ABCA` va `ACBA` uchun asosiy dastur nimani chiqaradi? `>=` o'rniga `>` yozilsa-chi?
2. Qurbaqa: $h=[10,40,20,50,30]$. `parent[2..5]` va chiqadigan yo'lni yozing.
3. Nega orqaga yurish $n+m$ qadamdan oshmaydi?
4. Namunadagi satrlar uchun leksikografik eng kichik LCS qaysi? Nega asosiy dasturdagi orqaga yurish uni bermadi?
5. $n=m=10^4$. To'liq `int` jadval qancha xotira oladi? Qiymatlar ikki qatorda, tanlovlar esa `char` jadvalda saqlansa-chi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `ABA` (LCS uzunligi 3). `>` bilan `ACA` — u ham to'g'ri LCS, faqat teng holat boshqacha hal qilingan.
2. `parent` $=1,1,3,3$: $dp_4$ da ikkala variant 40 ga teng va qat'iy `<` sabab $(i-1)$-tosh qoladi. Zanjir $5\to3\to1$, yo'l `1 3 5`, narx 20.
3. Boshida $i+j=n+m$, har qadamda u kamida 1 ga kamayadi, sikl esa $i$ yoki $j$ nolga yetganda to'xtaydi.
4. `BCAB`. Orqaga yurish harflarni oxiridan boshlab tanlaydi va teng holatlarni boshidagi harflarga qaramay hal qiladi: `>=` bilan `BCBA`, `>` bilan `BDAB` chiqadi. Leksikografik tartibni esa birinchi harflar belgilaydi, shuning uchun javob boshidan quriladi.
5. $10^8\cdot4$ bayt, taxminan 400 MB — sig'maydi. Ikki qator taxminan 80 KB, `char` tanlovlar jadvali $10^8$ bayt, taxminan 100 MB.

</details>
