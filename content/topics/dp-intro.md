---
summary: "Memoizatsiyadagi holat va o'tishlarni jadvalga aylantirib, uni to'g'ri tartibda oddiy sikl bilan to'ldirish."
prerequisites: [memoization]
---

## Kirish

Daryo ustida bir qatorda toshlar turibdi, ularning balandligi har xil. Qurbaqa birinchi toshdan oxirgisiga o'tmoqchi: u keyingi toshga yoki bitta toshni oshib sakray oladi, har bir sakrash esa ikki tosh balandliklari farqicha kuch talab qiladi. Har safar arzonroq sakrashni tanlash ba'zan qimmatga tushadi, barcha yo'llarni sinash esa juda uzoq. "Memoizatsiyali rekursiya" darsida bunday masalalarni holat va o'tish orqali yechgan edingiz, lekin katta $n$ da rekursiya stekni to'ldirib yuborishi mumkin edi. Bu darsda o'sha formulani jadvalga aylantirib, uni kichik holatlardan boshlab oddiy sikl bilan to'ldirishni — dinamik dasturlashni o'rganasiz.

## Muammo

$n$ ta tosh chapdan o'ngga 1 dan $n$ gacha raqamlangan, $i$-toshning balandligi $h_i$. Qurbaqa 1-toshda turibdi. $i$-toshdan u $(i+1)$- yoki $(i+2)$-toshga sakray oladi; $i$-toshdan $j$-toshga sakrash narxi $|h_i-h_j|$. Qurbaqa $n$-toshga yetib borishi uchun to'laydigan eng kam umumiy narxni toping.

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

Eng arzon yo'l $1\to3\to5\to6$: $|30-50|+|20-30|+|10-20|=20+10+10=40$. Har safar arzonroq sakrashni tanlaydigan greedy esa $1\to2\to4\to5\to6$ yo'lini oladi va $10+10+50+10=80$ to'laydi: 4-toshga arzon yetamiz, lekin undan keyingi sakrash juda qimmat.

Barcha yo'llarni sinab ko'rish mumkin. $n$-toshga oxirgi sakrash $(n-1)$- yoki $(n-2)$-toshdan keladi, shuning uchun yo'llar soni $P_n=P_{n-1}+P_{n-2}$, $P_1=P_2=1$ — bu Fibonachchi sonlari, $P_n=F_n$. $n=50$ da ham $F_{50}=12\,586\,269\,025$ ta yo'l bor, $n=10^6$ da esa bu son 200 mingdan ortiq xonali. Holbuki turli savollar atigi $n$ ta: "$i$-toshga eng arzon qanday yetib boriladi?"

## G'oya

### Memoizatsiya bilan yechim

$dp_i$ — 1-toshdan $i$-toshga yetib borishning eng kam narxi bo'lsin. "Memoizatsiyali rekursiya" darsidagi atamalar bilan aytsak, holat — bitta son $i$. $i$-toshga oxirgi sakrash yoki $(i-1)$-toshdan, yoki $(i-2)$-toshdan keladi; o'tish shu ikki imkoniyatning arzonini oladi:

$$
dp_i=\min\bigl(dp_{i-1}+|h_i-h_{i-1}|,\ dp_{i-2}+|h_i-h_{i-2}|\bigr),\qquad dp_1=0.
$$

$i=2$ da ikkinchi had yo'q: 2-toshga faqat 1-toshdan kelish mumkin. O'sha darsdagidek bu formulani memoizatsiyali funksiyaga aylantiramiz (`memo` −1 bilan to'ldirilgan):

```cpp
long long best(int i) {
    if (i == 1) return 0;                 // asos holati
    if (memo[i] != -1) return memo[i];
    long long res = best(i - 1) + abs(h[i] - h[i - 1]);
    if (i >= 3) res = min(res, best(i - 2) + abs(h[i] - h[i - 2]));
    return memo[i] = res;
}
```

Bu yechim $O(n)$ vaqt oladi, lekin `best(n)` → `best(n-1)` → … → `best(1)` zanjiri bir vaqtda faol bo'ladi. Biz o'lchaganimizda $n=10^6$ da 8 MB stek yetmadi va dastur yiqildi.

### Memo qaysi tartibda to'ldiriladi?

`best(6)` chaqirilganda u `best(5)` ni, u esa `best(4)` ni chaqiradi va hokazo `best(1)` gacha. Bu paytda hech bir qiymat hali yozilmagan. Birinchi bo'lib `best(2)` tugaydi va `memo[2]` yoziladi, keyin `memo[3]`, `memo[4]`, `memo[5]` va `memo[6]`. "Memoizatsiyali rekursiya" darsidagi zinapoya misolida ham `memo` kichik indeksdan kattasiga qarab to'lgan edi.

Demak, rekursiya bitta ish qildi: holatlarni to'g'ri tartibda hisobladi. Har bir `memo[i]` yozilayotganda u tayanadigan `memo[i-1]` va `memo[i-2]` allaqachon tayyor edi. Bu tartibni biz oldindan bilamiz — $i=2,3,\dots,n$, shuning uchun rekursiya kerak emas:

```cpp
dp[1] = 0;
for (int i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + abs(h[i] - h[i - 1]);
    if (i >= 3) dp[i] = min(dp[i], dp[i - 2] + abs(h[i] - h[i - 2]));
}
```

Masalani holatlarga bo'lib, har bir holat javobini kichikroq holatlar javoblaridan bir marta hisoblash va saqlash **dinamik dasturlash (dynamic programming, DP)** deyiladi. Javoblar saqlanadigan `dp` massivi — **DP jadvali (DP table)**. Memoizatsiya ham DP ning bir ko'rinishi: u katta holatdan boshlab kerakli kichik holatlarga tushadi, bu **yuqoridan pastga (top-down)** usul. Jadvalni eng kichik holatlardan boshlab sikl bilan to'ldirish esa **pastdan yuqoriga (bottom-up)** usul deyiladi.

Rekursiyadagi asos holati jadvalda **boshlang'ich holat (base case)** bo'ladi: uning qiymati boshqa holatlarsiz, to'g'ridan-to'g'ri yoziladi. Bizda bu $dp_1=0$ — qurbaqa allaqachon 1-toshda va hali hech narsa to'lamagan.

### Hisoblash tartibi

Pastdan yuqoriga usulda tartibni rekursiya emas, siz tanlaysiz. Holatlar hisoblanadigan ketma-ketlik **hisoblash tartibi (evaluation order)** deyiladi va u bitta qoidaga bo'ysunadi: **$dp_i$ hisoblanayotganda u tayanadigan barcha kataklar allaqachon tayyor bo'lishi kerak.** Bizda $dp_i$ faqat $dp_{i-1}$ va $dp_{i-2}$ ga tayanadi, shuning uchun $i$ ning o'sish tartibi to'g'ri.

> [!NOTE]
> To'xtang va o'ylang: siklni `for (int i = n; i >= 2; i--)` deb teskari yozsak, namunada nima chiqadi?

`dp` nollar bilan yaratilgan bo'lsa, birinchi bo'lib $dp_6=\min(dp_5+10,\ dp_4+60)$ hisoblanadi, lekin $dp_5$ va $dp_4$ hali 0. Natijada $dp_6=10$ chiqadi — go'yo 5-toshga bepul yetib kelingandek, holbuki to'g'ri javob 40. Tartib buzilsa, dastur yiqilmaydi, shunchaki noto'g'ri sonni hisoblaydi.

Tartib har doim "o'sish bo'yicha" degani emas. Holatni boshqacha ta'riflaymiz: $g_i$ — $i$-toshdan $n$-toshgacha eng kam narx. Unda boshlang'ich holat $g_n=0$, o'tish $g_i=\min\bigl(g_{i+1}+|h_{i+1}-h_i|,\ g_{i+2}+|h_{i+2}-h_i|\bigr)$, javob esa $g_1$. Endi har bir katak o'ngdagilarga tayanadi va sikl $n-1$ dan 1 gacha kamayib yuradi. Tartibni holatlar orasidagi bog'liqlik belgilaydi.

> [!IMPORTANT]
> DP yechimini yozishdan oldin beshta savolga javob bering: holat — `dp[i]` nimani bildiradi (so'z bilan yozing); boshlang'ich holat; o'tish; hisoblash tartibi; javob qaysi katakda.

### Nega bu to'g'ri?

$i$ bo'yicha induksiya qilamiz. $dp_1=0$ to'g'ri. $dp_1,\dots,dp_{i-1}$ to'g'ri hisoblangan bo'lsin. $i$-toshga boradigan har qanday yo'lning oxirgi sakrashi biror $j\in\{i-1,i-2\}$ toshdan. Bunday yo'lning narxi — $j$-toshgacha bo'lgan qismining narxi va $|h_i-h_j|$ yig'indisi. Birinchi qo'shiluvchi $dp_j$ dan kam emas, chunki $dp_j$ — $j$-toshgacha eng kam narx. Demak, hech bir yo'l formuladagi qiymatdan arzon emas.

Aksincha, $j$-toshgacha eng arzon yo'lga oxirgi sakrashni qo'shsak, narxi aynan $dp_j+|h_i-h_j|$ bo'lgan yo'l hosil bo'ladi. Shuning uchun formula eng kam narxning o'zini beradi. Isbot muhim xossaga tayandi: optimal yo'lning boshlang'ich qismi ham o'z oxirigacha optimal. Bu xossa **optimal qism tuzilma (optimal substructure)** deyiladi. Hisoblash tartibi esa $dp_j$ ishlatilayotganda u allaqachon to'g'ri ekanini kafolatlaydi.

## Amalga oshirish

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
    dp[1] = 0;  // boshlang'ich holat: qurbaqa shu toshda turibdi
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + abs(h[i] - h[i - 1]);  // i-1 dan sakradi
        if (i >= 3) {                               // i-2 dan sakradi
            dp[i] = min(dp[i], dp[i - 2] + abs(h[i] - h[i - 2]));
        }
    }

    cout << dp[n] << '\n';
    return 0;
}
```

- Toshlar 1-indeksli: `h[i]` va `dp[i]` — $i$-tosh uchun, 0-katak ishlatilmaydi.
- `if (i >= 3)` sharti $i=2$ da mavjud bo'lmagan "0-tosh"dan sakrashni taqiqlaydi.
- `dp[i]` ga avval birinchi had yoziladi, keyin u `min` bilan solishtiriladi. Shuning uchun jadvalni oldindan katta son bilan to'ldirish shart emas.
- `long long` kerak. Balandliklar 1, $10^9$, $10^9$, 1 tartibida takrorlansa, har to'rt toshda kamida ikki marta $10^9-1$ to'lanadi va $n=10^6$ da javob $499\,999\,999\,500\,000$ bo'ladi. `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi.
- Rekursiya yo'q, demak stek muammosi ham yo'q: $n=10^6$ da dastur bizda taxminan 0,06 soniyada ishladi.

## Misol

Namunadagi $h=[50,60,30,70,20,10]$ uchun jadvalni chapdan o'ngga to'ldiramiz. Har bir ustunda $i$-toshga ikki xil kelish narxi va ularning kichigi $dp_i$ yozilgan:

| $i$ | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| $h_i$ | 50 | 60 | 30 | 70 | 20 | 10 |
| $(i-1)$-toshdan | — | $0+10=10$ | $10+30=40$ | $20+40=60$ | $20+50=70$ | $30+10=40$ |
| $(i-2)$-toshdan | — | — | $0+20=20$ | $10+10=20$ | $20+10=30$ | $20+60=80$ |
| $dp_i$ | 0 | 10 | 20 | 20 | 30 | 40 |

Har bir $dp_i$ — shu ustundagi ikki narxning kichigi. Masalan, $dp_4=20$: 3-toshdan kelish 60 turadi, 2-toshdan esa $dp_2=10$ ga atigi 10 qo'shiladi. Javob $dp_6=40$.

Qaysi yo'l 40 berganini jadvaldan orqaga qarab o'qish mumkin: $dp_6$ 5-toshdan, $dp_5$ 3-toshdan, $dp_3$ esa 1-toshdan kelib olingan. Yo'l $1\to3\to5\to6$. Greedy ham 4-toshga eng arzon narxda ($dp_4=20$) yetgan edi, lekin u faqat bitta yo'lni ko'radi. DP esa har bir tosh uchun eng yaxshi kelish narxini eslab qoladi va qaysi toshdan o'tishni keyinroq hal qiladi. Yo'lni dasturda tiklashni shu bo'limning keyingi darslarida ko'ramiz.

## Murakkablik

Holatlar $n$ ta, har birida 2 ta o'tish: vaqt **$O(n)$**, $n=10^6$ da taxminan $2\cdot10^6$ ta solishtirish. Xotira **$O(n)$**: `h` va `dp` — $2\cdot(10^6+1)$ ta `long long`, taxminan 16 MB. $dp_i$ faqat ikki oldingi qiymatga tayangani uchun butun jadval o'rniga uchta o'zgaruvchi ham yetadi. Bunday tejashni keyingi darsda ikki o'lchamli jadvallar uchun ko'ramiz.

Ikki usulni solishtiramiz:

| | Memoizatsiya (yuqoridan pastga) | Jadval (pastdan yuqoriga) |
|---|---|---|
| Hisoblash tartibi | Rekursiya o'zi topadi | Siz tanlaysiz |
| Qaysi holatlar hisoblanadi | Faqat javobga keraklilari | Odatda hammasi |
| Stek | Chuqurlik $n$ gacha, katta $n$ da xavfli | Kerak emas |
| Tezlik | Chaqiruvlar qo'shimcha vaqt oladi | Oddiy sikl, odatda tezroq |

Holatlar kam va ulardan faqat ozi kerak bo'lsa yoki tartibni topish qiyin bo'lsa, memoizatsiya qulay. Tartib aniq bo'lsa, jadval tezroq va xavfsizroq.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda kirish ma'lumotlari o'qilgan, massivlar 1-indeksli, `MOD` $=10^9+7$ deb hisoblaymiz.

### Bir sakrashda $k$ tagacha tosh

Qurbaqa $i$-toshdan $i+1,\dots,i+k$ toshlarga sakray olsa, oxirgi sakrash $k$ ta toshning biridan keladi:

$$
dp_i=\min_{\max(1,\,i-k)\le j<i}\bigl(dp_j+|h_i-h_j|\bigr).
$$

```cpp
const long long INF = 1e18;
vector<long long> dp(n + 1, INF);
dp[1] = 0;
for (int i = 2; i <= n; i++) {
    for (int j = max(1, i - k); j < i; j++) {
        dp[i] = min(dp[i], dp[j] + abs(h[i] - h[j]));
    }
}
```

Endi `dp[i]` bir nechta qiymatning eng kichigi, shuning uchun u oldindan INF bilan to'ldirilgan. Holatlar $n$ ta, har birida $k$ tagacha o'tish: vaqt $O(nk)$, $n=10^5$, $k=100$ da taxminan $10^7$ amal. $k=2$ da asosiy masala chiqadi.

### Usullar sonini sanash

"Memoizatsiyali rekursiya" darsidagi zinapoyani (qadam 1, 2 yoki 3 pog'ona, singan pog'onalar `broken`, javob $10^9+7$ bo'yicha) pastdan yuqoriga yechamiz. Holat va o'tish o'sha: $f(i)=f(i-1)+f(i-2)+f(i-3)$, $f(0)=1$.

```cpp
vector<long long> ways(n + 1, 0);
ways[0] = 1;  // boshlang'ich holat: bo'sh usul
for (int i = 1; i <= n; i++) {
    if (broken[i]) continue;  // ways[i] = 0 bo'lib qoladi
    for (int s = 1; s <= 3 && s <= i; s++) {
        ways[i] = (ways[i] + ways[i - s]) % MOD;
    }
}
// javob: ways[n]
```

O'sha namuna ($n=5$, 2-pog'ona singan) uchun jadval $1,1,0,2,3,5$, javob yana 5. Rekursiya yo'q, shuning uchun $n=10^6$ da ham stek to'lmaydi. Sanash va optimallashtirish masalalarida jadval bir xil tuziladi, faqat bir nechta joy farq qiladi:

| | Sanash | Optimallashtirish |
|---|---|---|
| Savol | "Necha xil usul?" | "Eng kam (eng ko'p) narx?" |
| O'tish | Yig'indi (modul bo'yicha) | `min` yoki `max` |
| Boshlang'ich holat | 1 — bo'sh usul | 0 — hech narsa to'lanmagan |
| Imkonsiz holat | 0 | INF (maksimumda −INF) |

### Eng kam tanga

"Greedy algoritmlar" darsida $\{1,3,4\}$ tangalari va $x=6$ summada greedy 3 ta tanga olishini, holbuki $3+3$ yetarli ekanini ko'rgan edik. Har bir nominaldan istalgancha olish mumkin bo'lsa, masala DP bilan yechiladi. Holat — summa $s$: $dp_s$ — $s$ ni yig'ish uchun eng kam tangalar soni. Oxirgi olingan tanga $v$ bo'lsa, undan oldin $s-v$ yig'ilgan:

$$
dp_s=\min_{v\le s}\bigl(dp_{s-v}+1\bigr),\qquad dp_0=0.
$$

```cpp
// c — nominallar, x — summa
const int INF = 1e9;  // "bu summani yig'ib bo'lmaydi"
vector<int> dp(x + 1, INF);
dp[0] = 0;
for (int s = 1; s <= x; s++) {
    for (int v : c) {
        if (v <= s && dp[s - v] != INF) {
            dp[s] = min(dp[s], dp[s - v] + 1);
        }
    }
}
// dp[x] == INF bo'lsa, summani yig'ib bo'lmaydi
```

$\{1,3,4\}$ uchun $dp_0,\dots,dp_6$: $0,1,2,1,1,2,2$ — javob 2. Nominallar soni $t$ bo'lsa, vaqt $O(xt)$. Har bir tangani ko'pi bilan bir marta olish mumkin bo'lsa, masala boshqacha bo'ladi — uni shu bo'limning keyingi darslarida ryukzak masalasi sifatida ko'ramiz.

## Ko'p uchraydigan xatolar

### Tayyor bo'lmagan katakni o'qish

Hisoblash tartibi bog'liqlikka mos kelmasa, `dp[i - 1]` hali boshlang'ich qiymatida (0 yoki INF) turadi. Dastur yiqilmaydi, faqat noto'g'ri javob beradi: teskari siklda namunadan 40 o'rniga 10 chiqqanini ko'rdik. Har bir o'tish uchun "bu katak mendan oldin hisoblanganmi?" deb so'rang.

### Minimum izlashda jadvalni 0 bilan to'ldirish

$k$ sakrashli variantda `dp` ni 0 bilan to'ldirsangiz, `min(dp[i], ...)` har doim 0 ni qoldiradi va javob 0 chiqadi. Minimum izlanadigan kataklar INF bilan, maksimum izlanadiganlari −INF bilan boshlanadi; haqiqiy qiymatni faqat boshlang'ich holat oladi.

### Mavjud bo'lmagan holatdan o'tish

Asosiy koddagi `if (i >= 3)` shartini olib tashlasak, $i=2$ da `dp[0]` va `h[0]` ishlatiladi — ikkalasi ham 0. Kirish `2` va `100 1` uchun dastur 99 o'rniga $\min(0+99,\ 0+|1-0|)=1$ ni chiqaradi: qurbaqa yo'q "0-tosh"dan sakragandek. Holatlar chegarasini har bir o'tishda tekshiring.

### INF ga qo'shish

Imkonsiz holat INF bilan belgilangan bo'lsa, undan o'tishda unga son qo'shiladi. INF juda katta tanlansa, bu qo'shish turning chegarasidan chiqib ketadi.

> [!WARNING]
> INF sifatida `INT_MAX` yoki `LLONG_MAX` ni olmang. Tangalar variantida `dp[s - v] + 1` hisoblanganda `INT_MAX + 1` to'lib ketadi, odatda katta manfiy son hosil bo'ladi va `min` uni eng yaxshi javob deb tanlaydi. INF ni qo'shishga joy qoladigan qilib tanlang ($10^9$ yoki $10^{18}$) va imkonsiz holatdan o'tishni `!= INF` sharti bilan o'tkazib yuboring.

## Xulosa

- DP yechimi beshta qismdan iborat: holat (`dp[i]` ning ma'nosi so'z bilan), boshlang'ich holat, o'tish, hisoblash tartibi, javob katagi.
- Memoizatsiya (yuqoridan pastga) va jadval (pastdan yuqoriga) bir xil formulani hisoblaydi; jadvalda rekursiya ham, stek muammosi ham yo'q.
- Har bir katak o'zi tayanadigan kataklardan keyin hisoblanadi — tartibni bog'liqlik belgilaydi.
- Qurbaqa: $dp_i=\min\bigl(dp_{i-1}+|h_i-h_{i-1}|,\ dp_{i-2}+|h_i-h_{i-2}|\bigr)$, $dp_1=0$, vaqt $O(n)$.
- Sanashda o'tish — yig'indi va boshlang'ich qiymat 1; optimallashtirishda `min`/`max`, boshlang'ich qiymat 0, imkonsiz holat INF.

**Qachon kerak?** "Eng kam narx", "eng ko'p foyda" yoki "necha xil usul" so'ralsa va keyingi qadamlar faqat hozirgi holatga (masalan, qurbaqa turgan toshga) bog'liq bo'lsa — ayniqsa greedy uchun qarshi misol topilsa. Keyingi darsda holat ikki sondan iborat bo'ladi: panjaradagi yo'llar va ikki satrning umumiy qism ketma-ketligi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Dinamik dasturlash | Dynamic programming (DP) | Masalani holatlarga bo'lib, har bir holat javobini kichikroq holatlardan bir marta hisoblab saqlash usuli. |
| DP jadvali | DP table | Holatlar javoblari saqlanadigan massiv. |
| Boshlang'ich holat | Base case | Qiymati boshqa holatlarsiz to'g'ridan-to'g'ri yoziladigan holat. |
| Hisoblash tartibi | Evaluation order | Holatlar hisoblanadigan ketma-ketlik: har bir katak o'zi tayanganlardan keyin keladi. |
| Yuqoridan pastga | Top-down | Katta holatdan boshlab rekursiya bilan kerakli kichik holatlarga tushish (memoizatsiya). |
| Pastdan yuqoriga | Bottom-up | Jadvalni eng kichik holatlardan boshlab sikl bilan to'ldirish. |
| Optimal qism tuzilma | Optimal substructure | Optimal yechimning qismlari ham o'z qism masalasi uchun optimal bo'lishi. |

### O'zingizni tekshiring

1. $h=[10,40,20,50,30]$ uchun $dp_1,\dots,dp_5$ ni hisoblang. Eng arzon yo'l qaysi?
2. Namunadagi toshlar uchun $g_i$ ($i$-toshdan $n$-toshgacha eng kam narx) qiymatlarini hisoblang. Sikl qaysi yo'nalishda yuradi, javob qaysi katakda?
3. Nominallar $\{1,5,6\}$, summa 10. DP nechta tanga beradi? Har safar eng katta sig'adigan tangani olsak-chi?
4. $k$ sakrashli variantda $n=10^5$, $k=100$. Taxminan nechta o'tish bajariladi? Nega u yerda `dp` INF bilan to'ldiriladi, asosiy kodda esa bu shart emas?
5. Zinapoya kodida `ways[0] = 1` o'rniga `ways[0] = 0` yozilsa, javob nima bo'ladi va nega?

<details>
<summary>Javoblarni ko'rish</summary>

1. $dp=[0,30,10,40,20]$: $dp_3=\min(30+20,\ 0+10)=10$, $dp_4=\min(10+30,\ 30+10)=40$, $dp_5=\min(40+20,\ 10+10)=20$. Yo'l $1\to3\to5$.
2. $g_6=0$, $g_5=10$, $g_4=\min(10+50,\ 0+60)=60$, $g_3=\min(60+40,\ 10+10)=20$, $g_2=\min(20+30,\ 60+10)=50$, $g_1=\min(50+10,\ 20+20)=40$. Sikl $n-1$ dan 1 gacha kamayadi, javob $g_1=40$.
3. DP: 2 ta ($5+5$). Eng katta tangani olsak, $6+1+1+1+1$ — 5 ta.
4. Har bir holatda $\min(k,\,i-1)$ ta o'tish, jami $9\,994\,950\approx10^7$. U yerda `dp[i]` sikl ichida faqat `min` bilan yangilanadi, shuning uchun boshida INF bo'lishi kerak. Asosiy kodda `dp[i]` ga avval haqiqiy qiymat yoziladi, keyin solishtiriladi.
5. Javob 0 bo'ladi: har qanday usul bo'sh usulni davom ettiradi, $f(0)=0$ bo'lsa, barcha yig'indilar nolligicha qoladi.

</details>
