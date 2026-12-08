---
summary: "Holati ikki sondan iborat DP: panjaradagi eng yaxshi yo'l, to'siqli yo'llar soni, LCS va ikki qatorli xotira."
prerequisites: [dp-intro]
---

## Kirish

Kompyuter o'yinida qahramon to'rtburchak xaritaning chap yuqori burchagidan o'ng pastki burchagiga boradi va faqat o'ngga yoki pastga yura oladi. Har bir katakda tanga yoki tuzoq bor, qahramon bosgan kataklarning hammasi hisobga olinadi. Qaysi yo'l eng ko'p ochko beradi? "Dinamik dasturlashga kirish" darsida holat bitta son — tosh raqami edi. Endi qahramonning o'rni ikki son, qator va ustun bilan aniqlanadi. Bu darsda ikki o'lchamli DP jadvalini tuzish, uni to'g'ri tartibda to'ldirish va keraksiz qatorlarni tashlab xotirani tejashni o'rganasiz.

## Muammo

$n$ ta qator va $m$ ta ustundan iborat jadval berilgan, $i$-qator $j$-ustundagi katakda butun son $a_{i,j}$ yozilgan. Qatorlar yuqoridan pastga, ustunlar chapdan o'ngga 1 dan boshlab raqamlangan. $(1,1)$ katakdan $(n,m)$ katakka har qadamda bitta katak o'ngga yoki pastga yurib boriladi. Yo'lning qiymati — u o'tgan barcha kataklardagi sonlar yig'indisi, birinchi va oxirgi katak ham kiradi. Eng katta qiymatni toping.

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

Eng yaxshi yo'l birinchi qator bo'ylab o'ngga, keyin pastga boradi: $3-7+0+8+2+5=11$. Unda $-7$ tuzog'iga ham bosiladi — busiz 8 ga yetib bo'lmaydi. Har qadamda kattaroq qo'shniga yuradigan greedy esa pastga, 1 va 7 ga tushadi, keyin pastki qatordagi tuzoqlardan qochib qutula olmaydi: $3+1+7-7-8+5=1$.

Sodda usul — barcha yo'llarni sinash. Har bir yo'l $n-1$ ta pastga va $m-1$ ta o'ngga qadamdan iborat, shuning uchun "Binomial koeffitsiyentlar" darsidagi panjara yo'llari kabi ularning soni $C_{n+m-2}^{n-1}$. Namunada $C_5^2=10$ ta yo'l, $n=m=20$ da $C_{38}^{19}=35\,345\,263\,800$ ta, $n=m=1000$ da esa 600 xonali son. Bunday sanab chiqish imkonsiz.

## G'oya

### Oxirgi qadamga qaraymiz

Qurbaqa masalasidagi savolni takrorlaymiz: oxirgi qadam qayerdan keldi? $(i,j)$ katakka qadam yo yuqoridagi $(i-1,j)$ katakdan, yo chapdagi $(i,j-1)$ katakdan keladi. Holat endi katak, ya'ni ikki son: $dp_{i,j}$ — $(1,1)$ dan $(i,j)$ gacha bo'lgan yo'llarning eng katta qiymati. Holati ikki parametrdan iborat DP **ikki o'lchamli DP (2D DP)** deyiladi, uning jadvali ham ikki o'lchamli bo'ladi.

$$
dp_{i,j}=a_{i,j}+\max\bigl(dp_{i-1,j},\ dp_{i,j-1}\bigr).
$$

Boshlang'ich holat $dp_{1,1}=a_{1,1}$. Birinchi qatordagi kataklarga faqat chapdan, birinchi ustundagilarga faqat yuqoridan kelinadi: mavjud bo'lmagan qo'shni formulada qatnashmaydi. Javob $dp_{n,m}$ katagida.

Greedy har qadamda faqat ikki qo'shniga qaraydi va bitta yo'lni quradi. DP esa har bir katak uchun "bu yerga eng yaxshi qanday kelinadi" degan savolga javobni saqlaydi, shuning uchun oldinda turgan 8 li katakni ham hisobga oladi.

### Jadvalni qaysi tartibda to'ldiramiz?

$dp_{i,j}$ yuqoridagi va chapdagi katakka tayanadi. Qatorlarni yuqoridan pastga, har bir qatorni esa chapdan o'ngga to'ldirsak, ikkalasi ham tayyor bo'ladi: yuqoridagi katak oldingi qatorda, chapdagisi shu qatorda bir qadam oldin hisoblangan. Kodda bu ikki ichma-ich sikl: tashqarida `i`, ichkarida `j`.

> [!NOTE]
> To'xtang va o'ylang: jadvalni ustunma-ustun (har bir ustunni yuqoridan pastga) to'ldirsak ham to'g'ri bo'ladimi? Har bir qatorni o'ngdan chapga to'ldirsak-chi?

Ustunma-ustun ham to'g'ri: chapdagi katak oldingi ustunda, yuqoridagisi shu ustunda oldinroq hisoblangan. O'ngdan chapga esa noto'g'ri: $dp_{i,j}$ hisoblanayotganda $dp_{i,j-1}$ hali tayyor emas. Qoida o'tgan darsdagidek — har bir katak o'zi tayanadigan kataklardan keyin hisoblanadi. Faqat ikki o'lchamda bunday tartiblar bir nechta bo'lishi mumkin.

### Nega bu to'g'ri?

Hisoblash tartibi bo'yicha induksiya qilamiz. $(i,j)$ ga boradigan yo'llarni oxirgi qadamiga qarab ikki guruhga bo'lamiz: yuqoridan kelganlar va chapdan kelganlar. Yuqoridan kelgan yo'lning qiymati — uning $(i-1,j)$ gacha qismining qiymati va $a_{i,j}$ yig'indisi, ya'ni ko'pi bilan $dp_{i-1,j}+a_{i,j}$. Bu chegaraga erishiladi: $(i-1,j)$ gacha eng yaxshi yo'lga bitta pastga qadam qo'shamiz. Chapdan kelganlar uchun ham xuddi shunday.

Demak, $dp_{i,j}$ — ikki guruhdagi eng yaxshi qiymatlarning kattasi, aynan formuladagi son. Birinchi qator va birinchi ustunda guruhlardan biri bo'sh, shuning uchun u hisobga olinmaydi. To'ldirish tartibi esa $dp_{i-1,j}$ va $dp_{i,j-1}$ ishlatilganda ular allaqachon to'g'ri ekanini kafolatlaydi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<vector<long long>> a(n + 1, vector<long long>(m + 1));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) cin >> a[i][j];
    }

    // dp[i][j] — (1,1) dan (i,j) gacha yo'llarning eng katta qiymati.
    vector<vector<long long>> dp(n + 1, vector<long long>(m + 1));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (i == 1 && j == 1) {
                dp[i][j] = a[i][j];                       // boshlang'ich holat
            } else if (i == 1) {
                dp[i][j] = dp[i][j - 1] + a[i][j];        // faqat chapdan
            } else if (j == 1) {
                dp[i][j] = dp[i - 1][j] + a[i][j];        // faqat yuqoridan
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]) + a[i][j];
            }
        }
    }

    cout << dp[n][m] << '\n';
    return 0;
}
```

- Qatorlar va ustunlar 1-indeksli, 0-qator va 0-ustun ishlatilmaydi.
- Chegaradagi kataklar alohida tarmoqlarda hisoblanadi, jadvaldan tashqaridagi katak hech qachon o'qilmaydi. 0-qatorni nol bilan qoldirib, umumiy formulani hamma joyda qo'llash bu masalada xato — buni "Ko'p uchraydigan xatolar"da ko'ramiz.
- `long long` kerak: yo'l $n+m-1\le1999$ ta katakdan o'tadi va yig'indi $1999\cdot10^9\approx2\cdot10^{12}$ gacha yetadi.
- `a` alohida saqlanmasa ham bo'lardi — `dp[i][j]` ni son o'qilishi bilan hisoblash mumkin. Bu yerda aniqlik uchun ikki jadval ajratildi.

## Misol

Namunadagi jadval uchun $dp$ ni qatorma-qator, chapdan o'ngga to'ldiramiz:

| $dp_{i,j}$ | $j=1$ | $j=2$ | $j=3$ | $j=4$ |
|---|---|---|---|---|
| $i=1$ | 3 | −4 | −4 | 4 |
| $i=2$ | 4 | 3 | −6 | 6 |
| $i=3$ | 11 | 4 | −4 | **11** |

- Birinchi qator faqat chapdan: $dp_{1,2}=3-7=-4$, $dp_{1,3}=-4+0=-4$, $dp_{1,4}=-4+8=4$.
- Birinchi ustun faqat yuqoridan: $dp_{2,1}=3+1=4$, $dp_{3,1}=4+7=11$.
- $dp_{2,2}=\max(dp_{1,2},\ dp_{2,1})+a_{2,2}=\max(-4,4)-1=3$ — chapdan kelish foydaliroq.
- $dp_{2,4}=\max(4,-6)+2=6$: 8 li katakdan pastga tushgan yo'l yutadi.
- $dp_{3,4}=\max(dp_{2,4},\ dp_{3,3})+a_{3,4}=\max(6,-4)+5=11$.

Pastki chap burchakda ham 11 turibdi: greedy aynan shu yerga keldi. Lekin u yerdan o'ngga yurish $-7$ va $-8$ ni olib keladi, shuning uchun $dp_{3,4}$ ni yuqoridagi 6 belgiladi. Jadvaldan orqaga qarab yo'l ham ko'rinadi: $dp_{3,4}$ va $dp_{2,4}$ yuqoridan, birinchi qatordagilar chapdan olingan. Yo'lni dasturda tiklashni keyingi darsda o'rganamiz.

## Murakkablik

Holatlar $nm$ ta, har birida 2 ta o'tish: vaqt **$O(nm)$**. $n=m=1000$ da bu $10^6$ ta katak va taxminan $2\cdot10^6$ ta solishtirish. Xotira **$O(nm)$**: `a` va `dp` — har biri $1001\cdot1001$ ta `long long`, taxminan 8 MB, jami 16 MB.

"Memoizatsiyali rekursiya" darsidagi qoida o'zgarmadi: vaqt = holatlar soni × o'tishlar soni. Holat ikki parametrli bo'lgani uchun holatlar soni ikki chegaraning ko'paytmasi bo'ladi. Shuning uchun 2D DP masalalarida cheklovlar ko'pincha $n,m\le5000$ atrofida bo'ladi: $n=m=5000$ da $2{,}5\cdot10^7$ ta katak.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda kirish ma'lumotlari o'qilgan, `MOD` $=10^9+7$ deb hisoblaymiz.

### To'siqli panjarada yo'llar soni

"Memoizatsiyali rekursiya" darsidagi masala: `.` — bo'sh katak, `#` — devor, faqat o'ngga yoki pastga yurib, $(1,1)$ dan $(n,m)$ gacha nechta yo'l bor ($10^9+7$ bo'yicha)? Endi uni jadval bilan yechamiz. Bu sanash masalasi, jadvaldan tashqaridagi qo'shni esa 0 ta yo'l beradi. Shuning uchun 0-qator va 0-ustunni nol qoldirsak, chegaralarni alohida tekshirish shart emas:

```cpp
// grid — n ta satr, har biri m uzunlikda (satrlar 0-indeksli)
vector<vector<long long>> cnt(n + 1, vector<long long>(m + 1, 0));
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
        if (grid[i - 1][j - 1] == '#') continue;  // devor: cnt[i][j] = 0
        if (i == 1 && j == 1) cnt[i][j] = 1;      // boshlang'ich holat
        else cnt[i][j] = (cnt[i - 1][j] + cnt[i][j - 1]) % MOD;
    }
}
// javob: cnt[n][m]
```

$3\times3$ bo'sh panjarada 6 ta yo'l ($C_4^2=6$), markazda devor bo'lsa 2 ta — memoizatsiyadagi bilan bir xil. Vaqt $O(nm)$, rekursiya chuqurligi muammosi esa yo'qoldi.

### Eng uzun umumiy qism ketma-ketlik

Satrdan ba'zi belgilarni qolganlarining tartibini saqlagan holda o'chirsak, **qism ketma-ketlik (subsequence)** hosil bo'ladi: `ACE` — `ABCDE` ning qism ketma-ketligi, `AEC` esa emas. Ikki satrning **eng uzun umumiy qism ketma-ketligi (longest common subsequence, LCS)** — ikkalasining ham qism ketma-ketligi bo'lgan eng uzun satr. Uzunligi $n$ bo'lgan $s$ va uzunligi $m$ bo'lgan $t$ uchun LCS uzunligini topamiz.

Holat — ikki prefiks: $dp_{i,j}$ — $s$ ning birinchi $i$ ta belgisi va $t$ ning birinchi $j$ ta belgisi uchun LCS uzunligi. Boshlang'ich holat $dp_{0,j}=dp_{i,0}=0$: bo'sh satr bilan umumiy qism bo'sh. O'tish prefikslarning oxirgi belgilari $s_i$ va $t_j$ ga qaraydi:

$$
dp_{i,j}=\begin{cases}dp_{i-1,j-1}+1, & s_i=t_j,\\ \max\bigl(dp_{i-1,j},\ dp_{i,j-1}\bigr), & s_i\ne t_j.\end{cases}
$$

Oxirgi belgilar teng bo'lsa, ularni bir-biriga juftlashtirish zarar qilmaydi: optimal umumiy qism ketma-ketlikning oxirgi juftligini "Greedy algoritmlar" darsidagi almashtirish usuli bilan $(s_i,t_j)$ ga almashtirish mumkin. Teng bo'lmasa, $s_i$ va $t_j$ dan kamida bittasi umumiy qismda qatnashmaydi — uni tashlab, ikki holatning kattasini olamiz.

```cpp
// s, t — satrlar; n = s.size(), m = t.size()
vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
        if (s[i - 1] == t[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
        else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
    }
}
// javob: dp[n][m]
```

Bu yerda 0-qator va 0-ustun haqiqiy holatlar — bo'sh prefikslar, shuning uchun ularning nollari to'g'ri. `ABCBDAB` va `BDCABA` uchun javob 4, masalan `BCBA`. Vaqt va xotira $O(nm)$: $n=m=5000$ da $2{,}5\cdot10^7$ ta katak, `int` jadval taxminan 100 MB.

### Xotirani tejash: ikki qator

LCS jadvalining $i$-qatori faqat $(i-1)$-qatorga va o'ziga tayanadi. Demak, butun jadval o'rniga ikki qator yetadi: `prev` — oldingi qator, `cur` — hozirgisi:

```cpp
vector<int> prev(m + 1, 0), cur(m + 1, 0);
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= m; j++) {
        if (s[i - 1] == t[j - 1]) cur[j] = prev[j - 1] + 1;
        else cur[j] = max(prev[j], cur[j - 1]);
    }
    swap(prev, cur);  // hozirgi qator endi "oldingi" bo'ladi
}
// javob: prev[m]
```

Xotira $O(m)$ ga tushdi. $n=m=10^4$ da to'liq `int` jadval $10^8\cdot4$ bayt, ya'ni taxminan 400 MB — 256 MB ga sig'maydi, ikki qator esa taxminan 80 KB. Vaqt o'zgarmaydi: $10^8$ ta katak bizda taxminan 0,2 soniyada hisoblandi. Asosiy masalada hatto bitta qator yetadi: `dp[j] = max(dp[j], dp[j - 1]) + a[i][j]` da `dp[j]` hali yuqoridagi, `dp[j - 1]` esa shu qatorning yangi qiymatini saqlaydi.

> [!TIP]
> Ikki qatorli usul faqat javob sonini beradi. Eski qatorlar o'chirilgani uchun LCS ning o'zini (qaysi belgilar) tiklab bo'lmaydi — buning uchun to'liq jadval kerak.

## Ko'p uchraydigan xatolar

### Chegarani 0 bilan to'ldirish

Umumiy formulani hamma kataklarga qo'llash uchun 0-qator va 0-ustunni nol qoldirish qulay ko'rinadi. Lekin maksimum izlanganda bu "jadvaldan tashqaridan 0 ochko bilan kirish" degani. Namunada shunday qilinsa, $dp_{1,3}=0+\max(0,-4)=0$ bo'ladi — go'yo qahramon $(1,3)$ dan boshlagandek — va javob 11 o'rniga 15 chiqadi. Sanashda tashqari 0 to'g'ri, maksimumda esa chegarani alohida tekshiring.

### Noto'g'ri to'ldirish tartibi

Ichki siklni `for (int j = m; j >= 1; j--)` deb yozsak, $dp_{i,j}$ hisoblanayotganda chapdagi $dp_{i,j-1}$ hali 0. Namunada bu ham 11 o'rniga 15 beradi. Sikllarni yozgandan keyin har bir o'tish uchun "bu katak oldinroq hisoblanganmi?" deb tekshiring.

### Indekslarni aralashtirish

Jadval $(n+1)\times(m+1)$, satr esa 0-indeksli: $s_i$ — bu `s[i - 1]`. `s[i]` yozilsa, barcha taqqoslashlar bitta belgiga siljiydi va $i=n$ da satrdan tashqariga chiqiladi. $dp_{i,j}$ ning ma'nosini — "birinchi $i$ ta belgi" — kodning yonida izoh qilib yozib qo'ying.

### Javobni noto'g'ri qatordan olish

Ikki qatorli kodda oxirgi `swap` dan keyin javob `prev[m]` da. `cur[m]` da esa $(n-1)$-qatorning qiymati qolgan. Kichik testda ($n=1$) tekshirsangiz, xato darhol ko'rinadi.

> [!WARNING]
> Asosiy masalada bitta katak `int` ga sig'adi, yo'l yig'indisi esa sig'maydi: $1999\cdot10^9\approx2\cdot10^{12}$. Jadval turini kataklarga emas, eng katta yo'l qiymatiga qarab tanlang. LCS da esa javob $\min(n,m)$ dan oshmaydi va `int` yetadi — bu `long long` ga nisbatan ikki baravar kam xotira.

## Xulosa

- Holat ikki sondan iborat bo'lsa, jadval ikki o'lchamli; $dp_{i,j}$ ning ma'nosini so'z bilan yozing.
- Panjarada $dp_{i,j}=a_{i,j}+\max(dp_{i-1,j},\ dp_{i,j-1})$, vaqt $O(nm)$; chegarada mavjud bo'lmagan qo'shni hisobga olinmaydi.
- Tartib: har bir katak yuqori va chap qo'shnisidan keyin — qatorma-qator chapdan o'ngga yoki ustunma-ustun.
- LCS: $s_i=t_j$ da $dp_{i-1,j-1}+1$, aks holda $\max(dp_{i-1,j},\ dp_{i,j-1})$; $dp_{0,j}=dp_{i,0}=0$.
- Qator faqat oldingi qatorga tayansa, ikki qator yetadi va xotira $O(m)$ bo'ladi.

**Qachon kerak?** Holat ikki parametr bilan aniqlansa: panjaradagi katak, ikki satr yoki ikki massivning prefikslari, "nechta element ko'rildi va qancha joy qoldi" kabi juftliklar. Keyingi darsda jadvaldan faqat javob sonini emas, yechimning o'zini — yo'lni yoki umumiy qism ketma-ketlikni — tiklashni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ikki o'lchamli DP | 2D DP | Holati ikki parametrdan iborat, jadvali ikki o'lchamli DP. |
| Qism ketma-ketlik | Subsequence | Satrdan ba'zi belgilarni qolganlarining tartibini saqlab o'chirish natijasi. |
| Eng uzun umumiy qism ketma-ketlik | Longest common subsequence (LCS) | Ikki satrning ikkalasida ham qism ketma-ketlik bo'lgan eng uzun satr. |
| Ikki qatorli jadval | Rolling array | Faqat oxirgi ikki qatorni saqlab, xotirani $O(m)$ ga tushirish usuli. |

### O'zingizni tekshiring

1. $2\times3$ jadval: birinchi qator $1,2,3$, ikkinchi qator $4,5,6$. $dp$ jadvalini to'ldiring. Javob va yo'l qanday?
2. $1\times3$ jadval $[-2,-5,-1]$. To'g'ri javob nechaga teng? Chegarasi nol bilan to'ldirilgan kod nima chiqaradi?
3. $dp$ ni diagonallar bo'yicha — avval $i+j=2$, keyin $i+j=3$ va hokazo kataklarni — to'ldirish to'g'rimi? Nega?
4. `ABCA` va `ACBA` satrlarining LCS uzunligi nechaga teng? Bitta LCS ni yozing.
5. $n=m=10^4$ bo'lgan LCS masalasida nechta katak hisoblanadi? To'liq `int` jadval va ikki qatorli usul qancha xotira oladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. Birinchi qator: $1,3,6$; ikkinchi qator: $5$, $\max(3,5)+5=10$, $\max(6,10)+6=16$. Javob 16, yo'l $1\to4\to5\to6$ (pastga, o'ngga, o'ngga).
2. Yagona yo'l bor: $-2-5-1=-8$. Nol chegarali kod $-1$ chiqaradi: $dp_{1,3}=-1+\max(0,-5)=-1$, go'yo yo'l oxirgi katakdan boshlangandek.
3. To'g'ri. $(i,j)$ ning ikkala qo'shnisida $i+j$ bittaga kichik, demak ular oldingi diagonalda allaqachon hisoblangan.
4. 3. Masalan, `ABA` yoki `ACA`.
5. $10^8$ ta katak. To'liq jadval taxminan $4\cdot10^8$ bayt (400 MB) — 256 MB ga sig'maydi; ikki qator $2\cdot10\,001\cdot4\approx80$ KB.

</details>
