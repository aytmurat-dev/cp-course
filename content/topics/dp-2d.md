---
summary: "Holati ikki sondan iborat DP: panjaradagi eng yaxshi yo'l, to'siqli yo'llar soni, LCS va ikki qatorli xotira."
prerequisites: [dp-intro]
---

## Kirish

Kompyuter o'yinida qahramon xaritaning chap yuqori burchagidan o'ng pastki burchagiga boradi. U faqat o'ngga yoki pastga yura oladi. Har bir katakda tanga yoki tuzoq bor, bosilgan kataklarning hammasi hisobga olinadi. Qaysi yo'l eng ko'p ochko beradi?

"Dinamik dasturlashga kirish" darsida holat bitta son — tosh raqami edi. Bu darsda holati ikki son bo'lgan jadvalni tuzish va to'ldirishni o'rganasiz.

## Muammo

$n$ ta qator va $m$ ta ustundan iborat panjara berilgan. $i$-qator $j$-ustundagi katakda butun son $a_{i,j}$ yozilgan. $(1,1)$ katakdan $(n,m)$ katakka boramiz, har qadamda bitta katak o'ngga yoki pastga yuramiz. Yo'lning qiymati — bosilgan hamma kataklar yig'indisi, birinchi va oxirgi katak ham kiradi. Eng katta qiymatni toping.

- **Kirish:** birinchi qatorda $n$ va $m$, keyingi $n$ ta qatorda $m$ tadan son.
- **Chiqish:** yo'lning eng katta qiymati.
- **Cheklovlar:** $1\le n,m\le1000$, $|a_{i,j}|\le10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3 4
3 -7 0 8
1 -1 -9 2
7 -7 -8 5
```

Chiqish:

```text
11
```

Eng yaxshi yo'l birinchi qator bo'ylab o'ngga, keyin pastga boradi: $3-7+0+8+2+5=11$. Unda $-7$ tuzog'iga ham bosamiz, busiz 8 ga yetib bo'lmaydi. Har qadamda kattaroq qo'shniga yurilsa, qahramon 1 va 7 ga tushadi. Keyin uni $-7$ va $-8$ kutadi, jami $3+1+7-7-8+5=1$.

Sodda usul — hamma yo'lni sinash. "Binomial koeffitsiyentlar" darsidagi panjara yo'llari kabi, ularning soni $C_{n+m-2}^{n-1}$. Namunada bu 10 ta, $n=m=20$ da $35\,345\,263\,800$ ta. $n=m=1000$ da esa bu 600 xonali son.

Vaqt qayerga ketyapti? Bitta katakdan minglab yo'l o'tadi. Sodda usul o'sha katakkacha bo'lgan qismni har bir yo'l uchun qayta qo'shib chiqadi.

## G'oya

### Har bir katakka eng yaxshi kelish

Namunada har bir katak uchun bitta son topamiz: $(1,1)$ dan shu katakkacha eng katta yig'indi. Katakka yo chapdan, yo yuqoridan kelinadi. Ikkisidan kattasini olib, katakdagi sonni qo'shamiz. Jadvalda → — chapdan kelindi, ↓ — yuqoridan kelindi:

| | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|
| $1$ | $3$ | $\to-4$ | $\to-4$ | $\to4$ |
| $2$ | $\downarrow4$ | $\to3$ | $\to-6$ | $\downarrow6$ |
| $3$ | $\downarrow11$ | $\to4$ | $\to-4$ | $\downarrow11$ |

Qatorlarni yuqoridan pastga, har birini chapdan o'ngga to'ldirdik:

1. Birinchi qatorga faqat chapdan kelinadi: $3-7=-4$, $-4+0=-4$, $-4+8=4$.
2. Birinchi ustunga faqat yuqoridan kelinadi: $3+1=4$, keyin $4+7=11$.
3. $(2,2)$: yuqorida $-4$, chapda 4. Kattasi 4, javob $4-1=3$.
4. $(2,4)$: yuqorida 4, chapda $-6$. Kattasi 4, javob $4+2=6$.
5. $(3,4)$: yuqorida 6, chapda $-4$. Kattasi 6, javob $6+5=11$.

Pastki chap burchakda ham 11 turibdi. Kattaroq qo'shniga yuradigan qahramon aynan shu yerga kelgan edi. Jadval esa ikkala tomonni ham hisobga oldi va 8 li katakdan o'tgan yo'lni yo'qotmadi.

**Katakkacha eng yaxshi yo'lni bilish uchun faqat ikki qo'shni kerak: yuqoridagi va chapdagi.**

### Ikki o'lchamli DP

Holati ikki sondan iborat DP **ikki o'lchamli DP (2D DP)** deyiladi. "Dinamik dasturlashga kirish" darsidagi beshta savolga javob beramiz:

1. **Holat:** $dp_{i,j}$ — $(1,1)$ dan $(i,j)$ gacha yo'lning eng katta qiymati.
2. **Boshlang'ich holat:** $dp_{1,1}=a_{1,1}$.
3. **O'tish:** ikki qo'shnining kattasi va katakdagi son.
4. **Hisoblash tartibi:** qatorma-qator, har bir qator chapdan o'ngga.
5. **Javob:** $dp_{n,m}$.

$$
dp_{i,j}=a_{i,j}+\max(dp_{i-1,j},\ dp_{i,j-1})
$$

Masalan, $dp_{2,2}=-1+\max(-4,\ 4)=3$. Birinchi qator va birinchi ustunda qo'shni bitta, `max` kerak emas.

> [!NOTE]
> To'xtang va o'ylang: jadvalni ustunma-ustun, har bir ustunni yuqoridan pastga to'ldirsak ham bo'ladimi? Har bir qatorni o'ngdan chapga to'ldirsak-chi?

<details>
<summary>Javobni ko'rish</summary>

Ustunma-ustun bo'ladi: chapdagi katak oldingi ustunda, yuqoridagisi shu ustunda oldinroq hisoblangan. O'ngdan chapga bo'lmaydi: $dp_{i,j}$ navbati kelganda chapdagi $dp_{i,j-1}$ hali tayyor emas.

</details>

To'g'ri tartib bir nechta bo'lishi mumkin. Muhimi — ikkala qo'shni oldin hisoblangan bo'lsin.

### Nega bu to'g'ri?

Doim to'g'ri qoladigan narsa: **to'ldirilgan har bir katakda o'sha yergacha eng katta yig'indi turibdi.** $(3,4)$ ga har qanday yo'l oxirgi qadamda $(2,4)$ dan yoki $(3,3)$ dan keladi. Birinchisigacha 6 dan, ikkinchisigacha $-4$ dan ko'p yig'ib bo'lmaydi. Demak, $(3,4)$ da $6+5=11$ dan katta yig'indi yo'q, 11 ga esa yetish mumkin.

## Amalga oshirish

G'oya'dagi jadval kodda — `dp`, panjara — `a`. Chegaradagi kataklar alohida shartlarda hisoblanadi.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<vector<long long>> a(n + 1, vector<long long>(m + 1));
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++) cin >> a[i][j];

    // dp[i][j] — (1,1) dan (i,j) gacha yo'llarning eng katta qiymati.
    vector<vector<long long>> dp(n + 1, vector<long long>(m + 1));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (i == 1 && j == 1) {
                dp[i][j] = a[i][j];                 // yo'l boshi
            } else if (i == 1) {
                dp[i][j] = dp[i][j - 1] + a[i][j];  // faqat chapdan
            } else if (j == 1) {
                dp[i][j] = dp[i - 1][j] + a[i][j];  // faqat yuqoridan
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]) + a[i][j];
            }
        }
    }

    cout << dp[n][m] << '\n';
    return 0;
}
```

- Qator va ustunlar 1 dan indekslangan, 0-qator va 0-ustun ishlatilmaydi.
- `long long` kerak. Yo'l $n+m-1$ ta katakdan o'tadi, bu ko'pi bilan 1999 ta. Yig'indi $2\cdot10^{12}$ ga yaqinlashadi.
- Yo'q qo'shni hech qachon o'qilmaydi. Shartlarsiz yozish bu masalada xato bo'lardi, sababini xatolar bo'limida ko'ramiz.

## Misol

Endi $n=2$, $m=3$. Birinchi qator $-1,-2,4$, ikkinchi qator $-3,5,-6$. Bu safar ko'p sonlar manfiy. ↓ ustuni — yuqoridagi `dp[i-1][j]`, → ustuni — chapdagi `dp[i][j-1]`:

| $i$ | $j$ | $a_{i,j}$ | $\downarrow$ | $\to$ | $dp_{i,j}$ |
|---|---|---|---|---|---|
| 1 | 1 | $-1$ | — | — | $-1$ |
| 1 | 2 | $-2$ | — | $-1$ | $-3$ |
| 1 | 3 | $4$ | — | $-3$ | $1$ |
| 2 | 1 | $-3$ | $-1$ | — | $-4$ |
| 2 | 2 | $5$ | ? | ? | ? |
| 2 | 3 | $-6$ | ? | ? | ? |

Chiziqcha — bunday qo'shni yo'q. Uning o'rniga 0 olsak bo'lmaydi: birinchi qatorda $dp_{1,2}$ aynan $-1-2=-3$ bo'lishi kerak.

Oxirgi ikki qatorni o'zingiz to'ldiring. Eng yaxshi yo'l qaysi?

<details>
<summary>Tekshirish</summary>

| $i$ | $j$ | $a_{i,j}$ | $\downarrow$ | $\to$ | $dp_{i,j}$ |
|---|---|---|---|---|---|
| 2 | 2 | $5$ | $-3$ | $-4$ | $2$ |
| 2 | 3 | $-6$ | $1$ | $2$ | $-4$ |

Javob $-4$. Yo'l o'ngga, pastga, o'ngga: $-1-2+5-6=-4$.

</details>

## Murakkablik

Holatlar $nm$ ta, har birida ko'pi bilan 2 ta o'tish. Vaqt **$O(nm)$**: $n=m=1000$ da $10^6$ ta katak. Xotira ham **$O(nm)$**: `a` va `dp` birga taxminan 16 MB.

"Memoizatsiyali rekursiya" darsidagi qoida o'zgarmadi: vaqt = holatlar soni × o'tishlar soni. Faqat endi holatlar soni ikki chegaraning ko'paytmasi. Shuning uchun bunday masalalarda cheklov ko'pincha 5000 gacha bo'ladi: $5000\cdot5000=2{,}5\cdot10^7$ ta katak.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, `MOD` $=10^9+7$ deb hisoblaymiz. Satrlar 0 dan indekslangan.

### To'siqli panjarada yo'llar soni

"`.` — bo'sh katak, `#` — devor. Faqat o'ngga yoki pastga yurib, $(1,1)$ dan $(n,m)$ ga necha xil yo'l bor?"

"Memoizatsiyali rekursiya" darsida buni rekursiya bilan yechgan edik. Endi `max` o'rniga yig'indi olamiz. Panjaradan tashqarida 0 ta yo'l bor, shuning uchun 0-qator va 0-ustunni nol qoldirsak, chegara shartlari kerak emas:

```cpp
vector<vector<long long>> cnt(n + 1, vector<long long>(m + 1, 0));
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
        if (grid[i - 1][j - 1] == '#') continue;  // 0 ta yo'l
        if (i == 1 && j == 1) cnt[i][j] = 1;
        else cnt[i][j] = (cnt[i - 1][j] + cnt[i][j - 1]) % MOD;
    }
}
```

$3\times3$ bo'sh panjarada 6 ta yo'l, markazda devor bo'lsa 2 ta — o'sha darsdagi javoblar.

### Eng uzun umumiy qism ketma-ketlik

"Ikki satr berilgan. Ikkalasidan ham ba'zi harflarni o'chirib, bir xil satr hosil qiling. U eng ko'pi bilan necha harfli bo'ladi?"

Ba'zi elementlarni o'chirib, qolganlarining tartibini saqlasak, **qism ketma-ketlik (subsequence)** hosil bo'ladi. `ACE` — `ABCDE` ning qism ketma-ketligi, `AEC` esa emas. Masalada so'ralgan satr **eng uzun umumiy qism ketma-ketlik (longest common subsequence, LCS)** deyiladi.

Satrlar $s$ va $t$, uzunliklari $n$ va $m$. Holat — ikki prefiks: $dp_{i,j}$ — $s$ ning birinchi $i$ ta va $t$ ning birinchi $j$ ta harfi uchun javob. Oxirgi harflarga qaraymiz:

- Teng bo'lsa, ularni juftlaymiz: $dp_{i,j}=dp_{i-1,j-1}+1$.
- Farq qilsa, ikkalasi birga oxirgi juft bo'lolmaydi. Bittasini tashlaymiz: $dp_{i,j}=\max(dp_{i-1,j},\ dp_{i,j-1})$.

```cpp
vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
        if (s[i - 1] == t[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
        else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
    }
}
```

Bu yerda 0-qator va 0-ustun haqiqiy holat: bo'sh prefiks, javobi 0. `ABCBDAB` va `BDCABA` uchun javob 4, masalan `BCBA`. Vaqt va xotira $O(nm)$.

### Xotirani tejash: ikki qator

"Bitta amalda satrdan harf o'chirish yoki satrga harf qo'shish mumkin. $s$ ni $t$ ga eng kam nechta amalda aylantirasiz? $n,m\le10^4$."

O'zgarmay qoladigan harflar — LCS. Qolganlarini $s$ dan o'chiramiz, $t$ dagilarini qo'shamiz: javob $n+m-2\cdot\text{LCS}$. LCS bu yerda yechimning bir qadami.

Lekin $10^4\times10^4$ jadval `int` da 400 MB oladi. Har bir qator faqat oldingisiga tayanadi, shuning uchun ikki qator yetadi. Bu usul **ikki qatorli jadval (rolling array)** deyiladi.

> [!NOTE] C++ eslatma: `swap`
> `swap(prev, cur)` ikki o'zgaruvchining qiymatini almashtiradi. `vector` larda ham ishlaydi va elementlarni ko'chirmaydi, shuning uchun juda tez.

```cpp
vector<int> prev(m + 1, 0), cur(m + 1, 0);
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
        if (s[i - 1] == t[j - 1]) cur[j] = prev[j - 1] + 1;
        else cur[j] = max(prev[j], cur[j - 1]);
    }
    swap(prev, cur);  // hozirgi qator endi "oldingi"
}
int ans = n + m - 2 * prev[m];
```

Xotira $O(m)$, taxminan 80 KB. $10^8$ ta katak bizda taxminan 0,15 soniyada hisoblandi. Eski qatorlar o'chib ketadi, shuning uchun LCS ning o'zini bu usul bilan tiklab bo'lmaydi.

## Ko'p uchraydigan xatolar

### Yo'q qo'shni o'rniga 0 olish

> [!WARNING]
> Chegara shartlarini tashlab, 0-qator va 0-ustunni nol qoldirsangiz, yo'l istalgan chegara katagidan "boshlanib" qoladi. Qarshi misol: $1\times2$ panjara $[-1,-1]$ — $-2$ o'rniga $-1$ chiqadi. Namunada 11 o'rniga 15. Tuzatish: chegarada faqat bor qo'shnini oling. Sanashda 0 to'g'ri, eng katta yig'indida — yo'q.

### Qatorni teskari to'ldirish

Ichki sikl $m$ dan 1 gacha yurgizilsa, chapdagi katak hali 0 bo'ladi. Qarshi misol: $[5,5]$ — 10 o'rniga 5 chiqadi. Tuzatish: sikl yo'nalishini o'tishga qarab tanlang.

### LCS da `s[i]` ni solishtirish

Satr 0 dan indekslangan, $i$-harf — `s[i - 1]`. `s[i] == t[j]` yozilsa, harflar bittaga siljiydi. Qarshi misol: `A` va `B` — 0 o'rniga 1 chiqadi, chunki satrlar oxiridan keyingi belgilar solishtirildi. Tuzatish: `s[i - 1] == t[j - 1]`.

### Javobni `cur[m]` dan olish

Oxirgi `swap` dan keyin tayyor qator `prev` da turadi, `cur` da esa eskisi. Qarshi misol: `A` va `A` — LCS 1 o'rniga 0 chiqadi. Tuzatish: javobni `prev[m]` dan oling.

## Xulosa

- Holat ikki son bo'lsa, jadval ham ikki o'lchamli. $dp_{i,j}$ ning ma'nosini so'z bilan yozib qo'ying.
- Panjarada katak yuqori va chap qo'shnisidan keyin hisoblanadi, vaqt $O(nm)$.
- LCS da harflar teng bo'lsa, diagonal katakka 1 qo'shamiz. Aks holda yuqori va chapdan kattasini olamiz.
- Qator faqat oldingisiga tayansa, ikki qator yetadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| panjara, faqat o'ngga va pastga yurish, "eng katta yig'indi" | $dp_{i,j}$ — katakkacha eng yaxshisi |
| o'sha panjara, "necha xil yo'l" | `max` o'rniga yig'indi |
| ikki satr, "umumiy qism ketma-ketlik" | holat — ikki prefiks |
| "harf o'chirib va qo'shib, $s$ dan $t$ hosil qiling" | LCS yechimning bir qadami |
| $n,m\le10^4$, to'liq jadval xotiraga sig'maydi | ikki qator |

**Ishlamaydi:** to'rt tomonga yurish mumkin bo'lsa. Unda qo'shni kataklar bir-biriga tayanadi va to'g'ri hisoblash tartibi yo'q. Bunday masalalar uchun graflardagi yurishlar kerak, ular shu qismda keyinroq keladi.

**Adashtirmang:** "2D prefiks yig'indi" ham jadvalni qatorma-qator to'ldiradi. Lekin u to'rtburchakdagi hamma sonni qo'shadi, bu yerda esa bitta yo'l tanlanadi.

Keyingi darsda jadvaldan yo'lning o'zini tiklaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ikki o'lchamli DP | 2D DP | Holati ikki sondan iborat DP. |
| Qism ketma-ketlik | Subsequence | Ba'zi elementlarni o'chirib, qolganlarining tartibini saqlash natijasi. |
| Eng uzun umumiy qism ketma-ketlik | Longest common subsequence (LCS) | Ikki satrning ikkalasida ham qism ketma-ketlik bo'lgan eng uzun satr. |
| Ikki qatorli jadval | Rolling array | Faqat oxirgi ikki qatorni saqlab, xotirani tejash usuli. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: birinchi qator $1,2,3$, ikkinchi qator $4,5,6$. `dp` jadvalini to'ldiring. Javob va yo'l qanday?
2. `ABCA` va `ACBA` satrlarining LCS uzunligi nechaga teng? Bittasini yozing.
3. Xato qayerda? Hamma sonlari manfiy panjarada dastur haqiqiy javobdan katta son chiqaradi. Kodda chegara shartlari yo'q.
4. Bu yerda shu usul ishlaydimi? Panjarada o'ngga, pastga yoki diagonal bo'ylab o'ngga-pastga yurish mumkin.
5. $n=m=10^4$ da LCS uchun nechta katak hisoblanadi? To'liq `int` jadval va ikki qator qancha xotira oladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. Birinchi qator $1,3,6$, ikkinchi qator $5,10,16$. Javob 16, yo'l $1\to4\to5\to6$.
2. 3, masalan `ABA` yoki `ACA`.
3. Yo'q qo'shni o'rniga 0 olingan, yo'l o'rtadan "boshlanib" qolgan. $[-2,-5,-1]$ da $-8$ o'rniga $-1$ chiqadi.
4. Ha. O'tishga uchinchi qo'shni $dp_{i-1,j-1}$ qo'shiladi, u ham oldin hisoblangan.
5. $10^8$ ta katak. To'liq jadval 400 MB, ikki qator taxminan 80 KB.

</details>
