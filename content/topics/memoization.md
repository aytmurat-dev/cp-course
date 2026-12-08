---
summary: "Rekursiyadagi takrorlanuvchi chaqiruvlar javobini eslab qolib, eksponensial vaqtni holatlar soniga keltirish."
prerequisites: [recursion]
---

## Kirish

"Rekursiya asoslari" darsida masalani xuddi shu turdagi kichikroq masalaga bog'laydigan funksiyalar yozdingiz. Fibonachchi sonlari ta'rifi ham shunday: $F_n=F_{n-1}+F_{n-2}$. Uni so'zma-so'z funksiyaga aylantirsak, `fib(30)` bir zumda javob beradi, `fib(50)` esa 40 milliarddan ortiq chaqiruv bajaradi. Holbuki turli savollar atigi 51 ta: $F_0,F_1,\dots,F_{50}$. Bu darsda har bir kichik masalaning javobini bir marta hisoblab, eslab qolishni va shu bilan eksponensial rekursiyani tez yechimga aylantirishni o'rganasiz.

## Muammo

Zinapoyada $n$ ta pog'ona bor, ular pastdan yuqoriga 1 dan $n$ gacha raqamlangan. Siz yerda, ya'ni 0-pog'onada turibsiz. Bir qadamda 1, 2 yoki 3 pog'ona yuqoriga ko'tarilish mumkin. $k$ ta pog'ona singan — ularga qadam qo'yib bo'lmaydi. $n$-pog'onaga necha xil usulda chiqish mumkin? Qadamlar ketma-ketligi farq qilsa, usullar har xil hisoblanadi. Javob juda katta bo'lishi mumkin, shuning uchun uning $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring.

- **Kirish:** birinchi qatorda $n$ va $k$, ikkinchi qatorda $k$ ta singan pog'ona raqami.
- **Chiqish:** usullar sonining $10^9+7$ ga bo'lgandagi qoldig'i.
- **Cheklovlar:** $1\le n\le10^5$, $0\le k<n$; singan pog'onalar turli va 1 dan $n-1$ gacha, ya'ni yuqori pog'ona butun.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
5 1
2
```

Chiqish:

```text
5
```

2-pog'onaga bosib bo'lmaydi. Bosilgan pog'onalar bo'yicha beshta usul bor: 1-3-4-5, 1-3-5, 1-4-5, 3-4-5 va 3-5.

"Rekursiya asoslari" darsidagidek javobni kichikroq masalalarga bog'lash oson: $n$-pog'onaga oxirgi qadam $n-1$, $n-2$ yoki $n-3$ dan keladi. Lekin oddiy rekursiya har bir usulni alohida "yurib chiqadi": har bir to'g'ri usul 0-pog'onadagi asos holatiga bitta chaqiruv bilan tugaydi. Demak, chaqiruvlar soni usullar sonidan kam emas. Singan pog'ona bo'lmasa, $n=40$ da ham usullar soni $23\,837\,527\,729$ ta, $n=10^5$ da esa bu son 26 mingdan ortiq xonali. Bunday rekursiya amalda hech qachon tugamaydi.

## G'oya

### Fibonachchi: bir xil savol qayta-qayta

Ta'rifni to'g'ridan-to'g'ri kodga ko'chiramiz:

```cpp
long long fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}
```

`fib(5)` chaqirilganda qanday chaqiruvlar bo'lishini daraxt ko'rinishida chizamiz. Har bir qatorda chaqiruv, uning ostida esa u chaqirgan funksiyalar:

```text
fib(5)
├── fib(4)
│   ├── fib(3)
│   │   ├── fib(2)
│   │   │   ├── fib(1)
│   │   │   └── fib(0)
│   │   └── fib(1)
│   └── fib(2)
│       ├── fib(1)
│       └── fib(0)
└── fib(3)
    ├── fib(2)
    │   ├── fib(1)
    │   └── fib(0)
    └── fib(1)
```

Bu **chaqiruvlar daraxti (call tree)** da 15 ta chaqiruv bor, lekin turli argumentlar atigi oltita: 0 dan 5 gacha. `fib(3)` ikki marta, `fib(2)` uch marta to'liq qayta hisoblangan. Katta masala bir xil kichik masalalarga bir necha marta murojaat qilsa, ular **takrorlanuvchi qism masalalar (overlapping subproblems)** deyiladi.

Chaqiruvlar soni $C_n$ uchun $C_n=1+C_{n-1}+C_{n-2}$, $C_0=C_1=1$. Bundan $C_n+1=(C_{n-1}+1)+(C_{n-2}+1)$ va $C_0+1=C_1+1=2$, ya'ni $C_n+1$ Fibonachchi qoidasi bilan o'sadi: $C_n=2F_{n+1}-1$. Ish miqdori javobning o'zi kabi eksponensial o'sadi.

### Memoizatsiya: javobni eslab qolamiz

Daftar tutamiz: `fib(k)` birinchi marta hisoblanganda javobni yozib qo'yamiz, keyingi safar esa daftardan o'qiymiz. Hisoblangan javoblarni saqlab, qayta so'ralganda tayyorini qaytarish **memoizatsiya (memoization)** deyiladi. Daftar sifatida massiv ishlatamiz:

```cpp
vector<long long> memo(91, -1);  // -1 — hali hisoblanmagan

long long fib(int n) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];  // oldin hisoblangan
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}
```

Bu yerda $n\le90$: $F_{90}\approx2{,}9\cdot10^{18}$ hali `long long` ga sig'adi. Endi har bir `fib(k)` ning tanasi ko'pi bilan bir marta bajariladi va ikki chaqiruv qiladi. $n\ge1$ uchun jami chaqiruvlar $2n-1$ ta:

| $n$ | $F_n$ | Oddiy rekursiya chaqiruvlari | Memoizatsiya bilan |
|---|---|---|---|
| 10 | 55 | 177 | 19 |
| 20 | $6\,765$ | $21\,891$ | 39 |
| 30 | $832\,040$ | $2\,692\,537$ | 59 |
| 40 | $102\,334\,155$ | $331\,160\,281$ | 79 |

Kodga atigi bir necha qator qo'shildi, ish miqdori esa $n=40$ da 4 million marta kamaydi.

### Holat va o'tish

Zinapoyaga qaytamiz. $f(i)$ — 0-pog'onadan $i$-pog'onaga chiqish usullari soni bo'lsin. Uning qiymati faqat $i$ ga bog'liq: singan pog'onalar ro'yxati butun dastur davomida o'zgarmaydi. Kichik masalani to'liq aniqlaydigan parametrlar to'plami ham **holat** deyiladi — "Murakkab implementatsiyali masalalar" darsidagi robot holati kabi. Bu yerda holat — bitta son $i$.

$i$-pog'onaga chiqadigan har bir usulning oxirgi qadami 1, 2 yoki 3 pog'onali. Shu bo'yicha barcha usullar uch guruhga bo'linadi: guruhlar kesishmaydi va birgalikda hamma usullarni qamraydi. Holatni kichikroq holatlar orqali ifodalovchi formula **o'tish (transition)** deyiladi:

$$
f(i)=f(i-1)+f(i-2)+f(i-3),\qquad f(0)=1,\qquad f(i)=0,\ \text{agar } i<0 \text{ yoki } i \text{ singan}.
$$

$f(0)=1$: yerda turish uchun hech qanday qadam kerak emas — bu bitta, bo'sh usul. Agar qadamlar faqat 1 yoki 2 bo'lib, singan pog'ona bo'lmasa, $f(n)=F_{n+1}$ chiqadi — yuqoridagi Fibonachchining o'zi.

> [!NOTE]
> To'xtang va o'ylang: ketma-ket ikki marta 3 pog'onali qadam tashlash taqiqlansa, holat sifatida faqat $i$ yetarlimi?

Yetarli emas. $i$-pog'onaga 3 pog'onali qadam bilan kelgan usuldan keyin yana 3 pog'onali qadam tashlab bo'lmaydi, boshqa usullardan esa mumkin. Holatga "oxirgi qadam 3 edimi" belgisini qo'shish kerak: $f(i,t)$, $t\in\{0,1\}$, jami $2(n+1)$ ta holat. Qoida: **holat javobga ta'sir qiladigan hamma narsani o'z ichiga olishi kerak.**

### Ish miqdorini baholash

Memoizatsiyada har bir holatning tanasi ko'pi bilan bir marta bajariladi, qolgan murojaatlar $O(1)$ da tayyor javobni oladi. Shuning uchun vaqtni chaqiruvlar daraxtidan emas, holatlardan hisoblaymiz.

> [!IMPORTANT]
> Vaqt = holatlar soni × bitta holatdagi o'tishlar soni. Xotira = memo massivi + chaqiruvlar stekining eng katta chuqurligi.

Zinapoyada $n+1$ ta holat va har birida 3 ta o'tish bor: jami $O(n)$.

### Nega bu to'g'ri?

$f(i)$ ni hisoblaydigan `ways(i)` funksiyasining natijasi faqat $i$ ga bog'liq: u holatga kirmagan hech qanday o'zgaruvchini o'zgartirmaydi va ularga tayanmaydi. Shuning uchun $f(i)$ ni ikkinchi marta hisoblash birinchisi bilan aynan bir xil natija berardi, uni daftardan olish esa javobni o'zgartirmaydi.

Rasmiyroq, $i$ bo'yicha induksiya: asos holatlari to'g'ri qiymat qaytaradi. $f(i-1)$, $f(i-2)$, $f(i-3)$ to'g'ri hisoblangan bo'lsa, ularning yig'indisi yuqoridagi guruhlarga bo'lish tufayli $f(i)$ ga teng va `memo[i]` ga aynan shu son yoziladi. Har bir chaqiruv argumenti kamida bittaga kamayadi, demak rekursiya asos holatlarida albatta tugaydi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

vector<char> broken;     // broken[i] = 1 — i-pog'ona singan
vector<long long> memo;  // memo[i] = -1 — ways(i) hali hisoblanmagan

// ways(i) — 0-pog'onadan i-pog'onaga chiqish usullari soni (MOD bo'yicha).
long long ways(int i) {
    if (i < 0) return 0;        // zinapoyadan pastga tushib ketdik
    if (i == 0) return 1;       // yerda turibmiz: bitta (bo'sh) usul
    if (broken[i]) return 0;    // singan pog'onaga qadam qo'yib bo'lmaydi
    if (memo[i] != -1) return memo[i];  // oldin hisoblangan

    long long res = (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD;
    memo[i] = res;  // javobni eslab qolamiz
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, k;
    cin >> n >> k;
    broken.assign(n + 1, 0);
    for (int j = 0; j < k; j++) {
        int x;
        cin >> x;
        broken[x] = 1;
    }

    memo.assign(n + 1, -1);
    cout << ways(n) << '\n';
    return 0;
}
```

- Pog'onalar 1-indeksli, shuning uchun `broken` va `memo` uzunligi $n+1$.
- −1 — "hali hisoblanmagan" degan **belgi qiymat (sentinel value)**. Haqiqiy javoblar 0 dan $10^9+6$ gacha, ular hech qachon −1 bo'lmaydi. 0 esa yaramaydi: $f(i)$ haqiqatan 0 bo'lishi mumkin.
- Tekshiruvlar tartibi muhim: `i < 0` birinchi turadi, aks holda `memo[-1]` ga murojaat qilinardi.
- `long long` kerak: uchta qoldiqning yig'indisi $3\cdot(10^9+6)\approx3\cdot10^9$ gacha yetadi, `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi. Qoldiqni har bir qo'shishdan keyin olish "Modulli arifmetika va tez darajaga ko'tarish" darsidagi qoidaga asoslanadi.

## Misol

Namunada $n=5$, 2-pog'ona singan. `ways(5)` dan boshlaymiz, lekin birinchi bo'lib eng chuqurdagi holat hisoblanadi: `ways(5)` → `ways(4)` → `ways(3)` → `ways(1)`. Jadvalda `memo` ga yozilish tartibi:

| Tartib | Holat | $f(i-1)$ | $f(i-2)$ | $f(i-3)$ | Yozildi |
|---|---|---|---|---|---|
| 1 | $i=1$ | $f(0)=1$, asos | $f(-1)=0$ | $f(-2)=0$ | `memo[1] = 1` |
| 2 | $i=3$ | $f(2)=0$, singan | $f(1)=1$, 1-qatorda hisoblandi | $f(0)=1$, asos | `memo[3] = 2` |
| 3 | $i=4$ | $f(3)=2$, 2-qatorda hisoblandi | $f(2)=0$, singan | $f(1)=1$, memo'dan | `memo[4] = 3` |
| 4 | $i=5$ | $f(4)=3$, 3-qatorda hisoblandi | $f(3)=2$, memo'dan | $f(2)=0$, singan | `memo[5] = 5` |

Javob 5 — namunadagi beshta usul. `memo[2]` −1 ligicha qoladi: singan pog'ona memo tekshiruvigacha 0 qaytaradi. Jami 13 ta chaqiruv bajarildi; memoizatsiyasiz shu kichik misolda ham 22 ta bo'lardi. Ikki marta "memo'dan" olingan javob — aynan oddiy rekursiyada qayta hisoblanadigan shoxlar.

## Murakkablik

Holatlar $0,1,\dots,n$ — jami $n+1$ ta, har birida 3 ta o'tish. Har bir holat tanasi ko'pi bilan bir marta bajarilib, 3 ta chaqiruv qiladi, shuning uchun chaqiruvlar soni $3n+1$ dan oshmaydi. Vaqt **$O(n)$**: $n=10^5$ da taxminan $3\cdot10^5$ ta chaqiruv.

Xotira **$O(n)$**: `memo` — $10^5+1$ ta `long long`, ya'ni taxminan 0,8 MB, `broken` — 0,1 MB. Lekin stekni ham hisoblash kerak: `ways(n)` → `ways(n-1)` → … → `ways(0)` zanjiri bir vaqtda faol, ya'ni rekursiya chuqurligi $n+1$. Biz `-O2` bilan o'lchaganimizda $n=10^5$ uchun 4 MB stek yetdi, 3 MB esa yetmadi: bitta chaqiruv taxminan 30–40 bayt oladi. Optimallashsiz kompilyatsiyada bu taxminan ikki baravar ko'p.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `MOD` va massivlar asosiy dasturdagidek e'lon qilingan, kirish ma'lumotlari o'qib olingan, `memo` esa −1 bilan to'ldirilgan deb hisoblaymiz.

### Ikki parametrli holat: panjaradagi yo'llar

`h` ta qator va `w` ta ustundan iborat panjara berilgan: `.` — bo'sh katak, `#` — devor. Chap yuqori katakdan o'ng pastki katakka faqat o'ngga yoki pastga yurib necha xil yo'l bilan borish mumkin? $(r,c)$ katakka oxirgi qadam yuqoridan yoki chapdan keladi, shuning uchun holat — ikkita son $(r,c)$:

```cpp
// grid — vector<string>; memo — h x w, hammasi -1 bilan to'ldirilgan:
// vector<vector<long long>> memo(h, vector<long long>(w, -1));
long long paths(int r, int c) {
    if (r < 0 || c < 0 || grid[r][c] == '#') return 0;
    if (r == 0 && c == 0) return 1;
    if (memo[r][c] != -1) return memo[r][c];
    return memo[r][c] = (paths(r - 1, c) + paths(r, c - 1)) % MOD;
}
// javob: paths(h - 1, w - 1)
```

$3\times3$ bo'sh panjarada 6 ta yo'l, markazda devor bo'lsa 2 ta. Holatlar $hw$ ta, o'tishlar 2 ta: vaqt $O(hw)$. $h=w=1000$ da bu $2\cdot10^6$ ga yaqin chaqiruv, memo 8 MB, chuqurlik esa ko'pi bilan $h+w-1=1999$.

### Sanash o'rniga eng kam narx

Har bir pog'onaga bosganda `cost[i]` so'm to'lanadi ($\text{cost}_i\ge0$). $n$-pog'onaga chiqishning eng kam narxi qancha? O'tishda yig'indi o'rniga eng kichigi olinadi:

```cpp
const long long INF = 1e18;  // "bu pog'onaga chiqib bo'lmaydi"

long long best(int i) {
    if (i < 0) return INF;
    if (i == 0) return 0;
    if (broken[i]) return INF;
    if (memo[i] != -1) return memo[i];
    long long res = min({best(i - 1), best(i - 2), best(i - 3)});
    if (res != INF) res += cost[i];
    return memo[i] = res;
}
// best(n) == INF bo'lsa, n-pog'onaga chiqib bo'lmaydi.
```

Endi ikki xil belgi bor: −1 — "hali hisoblanmagan", `INF` — "hisoblandi, lekin imkonsiz". Ularni aralashtirmang. Namunadagi zinapoyada 1–5-pog'onalar narxlari $4,1,2,7,3$ bo'lsa, eng arzon yo'l 3-5: $2+3=5$.

### Katta argument: `map` bilan memo

$f(0)=1$, $f(k)=f(\lfloor k/2\rfloor)+f(\lfloor k/3\rfloor)$ berilgan, $k\le10^{18}$. $10^{18}$ uzunlikdagi massiv yaratib bo'lmaydi, lekin rekursiyada faqat $\lfloor N/(2^a3^b)\rfloor$ ko'rinishidagi sonlar uchraydi, chunki $\lfloor\lfloor N/2\rfloor/3\rfloor=\lfloor N/6\rfloor=\lfloor\lfloor N/3\rfloor/2\rfloor$. Faqat uchragan holatlarni `map` da saqlaymiz:

```cpp
map<long long, long long> memo;

long long f(long long k) {
    if (k == 0) return 1;
    auto it = memo.find(k);
    if (it != memo.end()) return it->second;
    long long res = f(k / 2) + f(k / 3);
    memo[k] = res;
    return res;
}
```

$N=10^{18}$ da `map` ga atigi 1011 ta holat yoziladi. Chuqurlik esa ko'pi bilan 61: eng uzun zanjir sonni 0 gacha ikkiga bo'lib boradi, $2^{59}\le10^{18}<2^{60}$. Tekshirish uchun: $f(2)=3$, $f(100)=55$.

## Ko'p uchraydigan xatolar

### Javobni memo'ga yozmaslik

`return (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD;` deb yozib, `memo[i] = res` ni unutsangiz, dastur to'g'ri javob beradi, lekin eksponensial vaqtda. Kichik testlarda buni sezmaysiz. Tekshirish usuli: global hisoblagich bilan chaqiruvlarni sanang — $n=30$ da ular $3n+1=91$ dan oshmasligi kerak.

### "Hisoblanmagan" belgisi sifatida 0

1, 2, 3-pog'onalar singan bo'lsa, ulardan yuqoridagi barcha $f(i)$ lar 0 ga teng. `memo[i] != 0` tekshiruvi ularni hech qachon "eslab qolmaydi": biz o'lchaganimizda $n=30$ da $30\,905\,041$ ta chaqiruv bo'ldi, −1 bilan esa atigi 82 ta. Belgi qiymat sifatida haqiqiy javob bo'la olmaydigan son tanlang.

### Holatga kirmagan ma'lumotga tayanish

Funksiya rekursiya davomida o'zgarib turadigan global o'zgaruvchidan (masalan, "oxirgi qadam uzunligi") foydalansa, `memo[i]` boshqa sharoitda hisoblangan javobni qaytaradi. Javobga ta'sir qiladigan hamma narsa funksiya parametrlarida, ya'ni holatda bo'lishi kerak.

### Rekursiya chuqurligini hisobga olmaslik

> [!WARNING]
> Memoizatsiya chaqiruvlar sonini kamaytiradi, lekin chuqurlikni emas. Bizning o'lchovimizda $n=10^6$ uchun 8 MB stek yetmadi va dastur yiqildi, 64 MB stekda esa ishladi. Musobaqa tizimidagi stek hajmi har xil bo'ladi.

Chuqurlik $10^6$ ga yetadigan bo'lsa, `ways(1)`, `ways(2)`, …, `ways(n)` ni o'sish tartibida chaqirib chiqing. Har bir chaqiruv kichikroq holatlarni tayyor holda topadi va chuqurlik 2 dan oshmaydi. Kursning keyingi qismida bu fikrdan rekursiyasiz usul kelib chiqadi.

## Xulosa

- Rekursiya bir xil argumentlarni qayta-qayta hisoblasa (takrorlanuvchi qism masalalar), javoblarni eslab qoling.
- Shablon: asos holatlari → memo'da bormi? → hisoblash, yozish, qaytarish.
- Holat javobga ta'sir qiladigan hamma narsani o'z ichiga oladi; belgi qiymat (−1) haqiqiy javob bo'la olmasin.
- Vaqt = holatlar × o'tishlar; xotira = memo + rekursiya chuqurligi.
- Holatlar katta, lekin siyrak bo'lsa, massiv o'rniga `map` ishlating.

**Qachon kerak?** Rekursiv yechim tayyor, lekin u bir xil argumentlar bilan qayta-qayta chaqiriladi va turli argumentlar soni kichik: "necha xil usul", "eng kam narx", "yetib borish mumkinmi". Part 1 shu dars bilan yakunlanadi; kursning keyingi qismida xuddi shu holat va o'tishlarni rekursiyasiz, jadvalni kichik holatlardan boshlab to'ldirib hisoblaymiz — bu dinamik dasturlash deyiladi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Chaqiruvlar daraxti | Call tree | Har bir chaqiruv va u chaqirgan funksiyalarni ko'rsatuvchi sxema. |
| Takrorlanuvchi qism masalalar | Overlapping subproblems | Bir xil kichik masalaga bir necha marta murojaat qilinishi. |
| Memoizatsiya | Memoization | Hisoblangan javoblarni saqlab, qayta so'ralganda tayyorini qaytarish. |
| Holat | State | Kichik masalani to'liq aniqlaydigan parametrlar to'plami. |
| O'tish | Transition | Holatni kichikroq holatlar orqali ifodalovchi formula. |
| Belgi qiymat | Sentinel value | "Hali hisoblanmagan" ma'nosidagi, haqiqiy javob bo'la olmaydigan qiymat. |

### O'zingizni tekshiring

1. Namunadagi zinapoyada 4-pog'ona ham singan bo'lsa ($n=5$, singanlar 2 va 4), javob nechaga teng?
2. `fib(6)` hisoblanganda `fib(2)` oddiy rekursiyada necha marta chaqiriladi? Memoizatsiya bilan-chi?
3. Panjaradagi yo'llar variantida $h=w=1000$. Nechta holat bor? Memo qancha xotira oladi?
4. Asosiy koddagi `memo[i] = res;` qatori o'chirilsa, javob o'zgaradimi? $n=10^5$ da nima bo'ladi?
5. Nega `if (i < 0) return 0;` qatori `memo[i]` tekshiruvidan oldin turishi shart?

<details>
<summary>Javoblarni ko'rish</summary>

1. $f(0)=1$, $f(1)=1$, $f(2)=0$, $f(3)=2$, $f(4)=0$, $f(5)=f(4)+f(3)+f(2)=2$. Usullar: 1-3-5 va 3-5.
2. Oddiy rekursiyada 5 marta. Memoizatsiya bilan 2 marta: bir marta `fib(3)` ichida hisoblanadi, bir marta `fib(4)` ichida memo'dan olinadi.
3. $10^6$ ta holat; `long long` memo $8\cdot10^6$ bayt, ya'ni taxminan 8 MB.
4. Javob to'g'ri qoladi, lekin har bir holat qayta-qayta hisoblanadi va ish eksponensial bo'ladi — $n=10^5$ da dastur amalda hech qachon tugamaydi.
5. $i<0$ bo'lsa, `memo[i]` va `broken[i]` massivdan tashqaridagi katakka murojaat qiladi. Avval chegarani tekshirish kerak.

</details>
