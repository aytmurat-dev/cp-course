---
summary: "Rekursiyada takrorlanadigan chaqiruvlar javobini eslab qolib, eksponensial vaqtni holatlar soniga tushirish."
prerequisites: [recursion]
---

## Kirish

Do'stingiz sizdan $17\cdot23$ nechaligini so'radi. Hisoblab, 391 deb javob berdingiz. Bir daqiqadan keyin u xuddi shu savolni yana berdi. Endi qayta hisoblamaysiz, oldingi javobni aytasiz.

Oddiy rekursiya esa bunday qilmaydi: bir xil savolni har safar boshidan hisoblaydi. Bu darsda rekursiyaga hisoblangan javoblarni eslab qolishni o'rgatasiz va juda sekin yechimni tez yechimga aylantirasiz.

## Muammo

Zinapoyada $n$ ta pog'ona bor, ular pastdan yuqoriga 1 dan $n$ gacha raqamlangan. Siz yerda, ya'ni 0-pog'onada turibsiz. Bir qadamda 1, 2 yoki 3 pog'ona ko'tarilish mumkin. $k$ ta pog'ona singan, ularga bosib bo'lmaydi. $n$-pog'onaga necha xil usulda chiqish mumkin? Bosilgan pog'onalari farq qilsa, usullar har xil. Javobning $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring.

- **Kirish:** birinchi qatorda $n$ va $k$, ikkinchi qatorda $k$ ta singan pog'ona raqami.
- **Chiqish:** usullar sonining $10^9+7$ ga bo'lgandagi qoldig'i.
- **Cheklovlar:** $1\le n\le10^5$, $0\le k<n$. Singan pog'onalar turli va 1 dan $n-1$ gacha.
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

2-pog'onaga bosib bo'lmaydi. Usullar beshta: 1-3-4-5, 1-3-5, 1-4-5, 3-4-5 va 3-5.

Sodda usul — "Rekursiya asoslari" darsidagidek funksiya. $i$-pog'onaga oxirgi qadam $i-1$, $i-2$ yoki $i-3$ dan keladi, shuning uchun uch javobni qo'shamiz:

```cpp
long long ways(int i) {
    if (i < 0) return 0;      // bunday pog'ona yo'q
    if (i == 0) return 1;     // yerda turibmiz
    if (broken[i]) return 0;  // singan pog'ona
    return (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD;
}
```

Singan pog'ona bo'lmasa, $n=20$ da bu funksiya $433\,993$ marta, $n=40$ da esa $85\,206\,376\,417$ marta chaqiriladi. $n=10^5$ da u amalda hech qachon tugamaydi.

Vaqt qayerga ketyapti? Pog'onalar atigi $n$ ta, chaqiruvlar esa milliardlab. Demak, bitta pog'ona haqidagi savol qayta-qayta hisoblanadi.

## G'oya

### Chaqiruvlarni chizamiz

Namunada `ways(5)` qanday chaqiruvlar qilishini chizamiz. Har bir chaqiruv ostida o'ngroqda u chaqirgan funksiyalar turadi. Darhol 0 qaytaradiganlari (singan 2-pog'ona va manfiy raqamlar) chizilmagan. `ways(1)` ning ichi ham ochilmagan: uning javobi 1.

```text
ways(5)
+- ways(4)
|  +- ways(3)
|  |  +- ways(1)
|  |  +- ways(0)
|  +- ways(1)
+- ways(3)
   +- ways(1)
   +- ways(0)
```

`ways(3)` ikki joyda turibdi. Ikkalasining ostidagi shoxlar ham, javobi ham bir xil: $1+1=2$. Ikkinchisini hisoblash — behuda ish. `ways(1)` esa uch marta uchraydi.

Endi daftar tutamiz. Pog'ona javobi birinchi marta topilganda uni yozib qo'yamiz. Rekursiya avval eng pastga tushadi, shuning uchun birinchi bo'lib 1-pog'ona javobi yoziladi. Jadvalda × — singan pog'ona:

| № | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|
| 1 | $1$ | × | | | |
| 2 | $1$ | × | $2$ | | |
| 3 | $1$ | × | $2$ | $3$ | |
| 4 | $1$ | × | $2$ | $3$ | $5$ |

1. 1-pog'onaga faqat yerdan chiqiladi: 1 ta usul.
2. 3-pog'ona: 1-pog'onadan 1 ta usul va yerdan 1 ta usul, jami 2.
3. 4-pog'ona: 3-pog'onadan 2 ta, 1-pog'onadan 1 ta. Ikkinchi son daftardan olindi.
4. 5-pog'ona: 4-pog'onadan 3 ta, 3-pog'onadan 2 ta. Bu yerda `ways(3)` shoxini qayta yurmadik, tayyor 2 ni o'qidik.

**Chaqiruvlar ko'p, lekin turli savollar kam: har biriga bir marta javob topib, yozib qo'yish yetadi.**

### Memoizatsiya

Yuqoridagi chizma **chaqiruvlar daraxti (call tree)** deyiladi. Bir xil kichik masalaga bir necha marta murojaat qilinsa, bu **takrorlanuvchi qism masalalar (overlapping subproblems)** deyiladi. Hisoblangan javobni saqlab, qayta so'ralganda tayyorini qaytarish esa **memoizatsiya (memoization)** deyiladi.

Savolni to'liq aniqlaydigan ma'lumot — **holat (state)**. Bu so'z "Murakkab implementatsiyali masalalar" darsidagi robotda ham uchragan. Bizda holat bitta son: pog'ona raqami $i$. Shu holatning javobini $f(i)$ deb belgilaymiz, kodda bu `ways(i)`.

Holat javobini kichikroq holatlardan hisoblaydigan formula **o'tish (transition)** deyiladi:

$$
f(i)=f(i-1)+f(i-2)+f(i-3)
$$

Masalan, $f(5)=f(4)+f(3)+f(2)=3+2+0=5$. Javobi ma'lum holatlar: $f(0)=1$, singan yoki manfiy $i$ uchun esa $f(i)=0$.

Funksiya har bir chaqiruvda shu tartibda ishlaydi:

1. Asos holati bo'lsa, javobni darhol qaytaradi.
2. Javob daftarda bo'lsa, o'shani qaytaradi.
3. Aks holda o'tish formulasi bilan hisoblaydi.
4. Natijani daftarga yozadi va qaytaradi.

> [!NOTE]
> To'xtang va o'ylang: ketma-ket ikki marta 3 pog'onalik qadam tashlash taqiqlansin. Endi holat sifatida faqat $i$ yetadimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. $i$-pog'onaga 3 pog'onalik qadam bilan kelgan odam yana 3 pog'ona sakray olmaydi, boshqacha kelgan odam esa sakraydi. Demak, "oxirgi qadam 3 edimi" degan belgi ham kerak. Holat ikkita bo'ladi: pog'ona raqami va shu belgi.

</details>

Holatga javobga ta'sir qiladigan hamma narsa kirishi kerak.

### Nega bu to'g'ri?

`ways(3)` ning javobi faqat 3 soniga bog'liq: singan pog'onalar dastur davomida o'zgarmaydi. Shuning uchun ikkinchi hisob ham albatta 2 beradi va uni daftardan olish javobni o'zgartirmaydi. Doim to'g'ri qoladigan narsa bitta: **daftarda yozilgan har bir son — o'sha pog'onaning to'g'ri javobi.**

Formula ham hech bir usulni tashlab ketmaydi. Har bir usulning oxirgi qadami 1, 2 yoki 3 pog'onalik, demak u uch qo'shiluvchidan aynan bittasida sanaladi.

## Amalga oshirish

Daftar kodda — `memo` massivi, `broken[i]` esa $i$-pog'ona singanini bildiradi. `assign` ni "Backtracking" darsida ko'rgansiz: u massivga o'lcham beradi va bir xil son bilan to'ldiradi.

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

vector<int> broken;      // broken[i] = 1 — i-pog'ona singan
vector<long long> memo;  // memo[i] = -1 — hali hisoblanmagan

// 0-pog'onadan i-pog'onaga chiqish usullari soni.
long long ways(int i) {
    if (i < 0) return 0;                // yerdan pastda pog'ona yo'q
    if (i == 0) return 1;               // yerda turibmiz: bitta usul
    if (broken[i]) return 0;
    if (memo[i] != -1) return memo[i];  // javob daftarda bor

    long long res = (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD;
    memo[i] = res;                      // keyingi safar uchun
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

- `-1` "hali hisoblanmagan" degan belgi. Haqiqiy javob bo'la olmaydigan bunday son **belgi qiymat (sentinel value)** deyiladi.
- `i < 0` tekshiruvi birinchi turadi. Aks holda `broken[-1]` o'qilib, massivdan chiqib ketardik.
- `long long` kerak: uch qoldiq yig'indisi $3\cdot10^9$ ga yaqinlashadi, `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi.

## Misol

Endi $n=7$, 1- va 3-pog'onalar singan. Jadvalda `memo` ga yozish tartibi, o'rtadagi uch ustun — uch chaqiruv qaytargan javoblar:

| № | $i$ | $i-1$ | $i-2$ | $i-3$ | $\mathtt{memo}$ |
|---|---|---|---|---|---|
| 1 | $2$ | $0$ | $1$ | $0$ | $1$ |
| 2 | $4$ | $0$ | $1$ | $0$ | $1$ |
| 3 | $5$ | $1$ | $0$ | $1$ | $2$ |
| 4 | $6$ | ? | ? | ? | ? |
| 5 | $7$ | ? | ? | ? | ? |

1. 2-pog'onaga faqat yerdan bir qadamda chiqiladi: 1-pog'ona singan.
2. 4-pog'onaga faqat 2-pog'onadan chiqiladi.
3. 5-pog'onada `ways(4)` hozirgina hisoblandi, `ways(2)` esa daftardan olindi.

Oxirgi ikki qatorni o'zingiz to'ldiring. Qaysi sonlar daftardan olinadi?

<details>
<summary>Tekshirish</summary>

| № | $i$ | $i-1$ | $i-2$ | $i-3$ | $\mathtt{memo}$ |
|---|---|---|---|---|---|
| 4 | $6$ | $2$ | $1$ | $0$ | $3$ |
| 5 | $7$ | $3$ | $2$ | $1$ | $6$ |

4-qatorda `ways(4)`, 5-qatorda `ways(5)` va `ways(4)` daftardan olinadi. Javob 6.

</details>

`memo[1]` va `memo[3]` oxirigacha $-1$ bo'lib qoladi: singan pog'onada funksiya daftargacha yetib bormaydi. Bu misolda 16 ta chaqiruv bo'ldi, daftarsiz esa 43 ta.

## Murakkablik

Har bir pog'ona ko'pi bilan bir marta hisoblanadi va o'shanda 3 ta chaqiruv qiladi. Qolgan chaqiruvlar darhol javob qaytaradi. Demak, chaqiruvlar $3n+1$ tadan oshmaydi va vaqt **$O(n)$**. $n=10^5$ da bu $300\,001$ ta chaqiruv.

> [!IMPORTANT]
> Memoizatsiyada vaqt = holatlar soni × bitta holatdagi o'tishlar soni. Bizda $n$ ta holat va 3 ta o'tish.

Xotira **$O(n)$**. `memo` 0,8 MB oladi, lekin chaqiruvlar steki ham bor. `ways(n)`, `ways(n-1)`, …, `ways(0)` bir vaqtda kutib turadi, ya'ni chuqurlik $n+1$. Biz o'lchaganimizda $n=10^5$ uchun 4 MB stek yetdi, 3 MB yetmadi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, `memo` esa $-1$ bilan to'ldirilgan deb hisoblaymiz.

### Ikki parametrli holat: panjaradagi yo'llar

"$h\times w$ panjarada `.` — bo'sh katak, `#` — devor. Chap yuqori katakdan o'ng pastki katakka faqat o'ngga yoki pastga yurib, necha xil yo'l bilan boriladi?"

Oxirgi qadam yuqoridan yoki chapdan keladi. Holat endi ikki son — qator va ustun, shuning uchun `memo` ham jadval:

```cpp
long long paths(int r, int c) {
    if (r < 0 || c < 0 || grid[r][c] == '#') return 0;
    if (r == 0 && c == 0) return 1;
    if (memo[r][c] != -1) return memo[r][c];
    memo[r][c] = (paths(r - 1, c) + paths(r, c - 1)) % MOD;
    return memo[r][c];
}
// Javob: paths(h - 1, w - 1)
```

$3\times3$ bo'sh panjarada 6 ta yo'l bor, markazda devor bo'lsa — 2 ta. Holatlar $hw$ ta, vaqt $O(hw)$.

### Sanash o'rniga eng kam narx

"$i$-pog'onaga bosish `cost[i]` so'm turadi. Sizda $B$ so'm bor. Eng baland qaysi pog'onaga chiqa olasiz?"

Avval har bir pog'onaga chiqishning eng kam narxini topamiz: yig'indi o'rniga `min` olinadi. Chiqib bo'lmaydigan pog'ona uchun juda katta son — `INF` qaytaramiz. `1e18` yozuvi $10^{18}$ degani.

```cpp
const long long INF = 1e18;  // "chiqib bo'lmaydi"

long long best(int i) {
    if (i < 0) return INF;
    if (i == 0) return 0;
    if (broken[i]) return INF;
    if (memo[i] != -1) return memo[i];
    long long res = min(best(i - 1), min(best(i - 2), best(i - 3)));
    if (res != INF) res += cost[i];
    memo[i] = res;
    return res;
}
```

Memoizatsiya bu yerda yechimning bir qadami. Undan keyin pog'onalarni ko'rib chiqamiz:

```cpp
int top = 0;
for (int i = 1; i <= n; i++)
    if (best(i) <= B) top = i;
```

`memo` chaqiruvlar orasida saqlanadi, shuning uchun hamma `best(i)` birga $O(n)$ vaqt oladi.

### Katta argument: `map` bilan memo

"$f(0)=1$, $f(k)=f(\lfloor k/2\rfloor)+f(\lfloor k/3\rfloor)$. $f(N)$ ni toping, $N\le10^{18}$."

$\lfloor\ \rfloor$ belgisi butun qismni bildiradi, xuddi C++ dagi `k / 2` kabi. $10^{18}$ katakli massiv yaratib bo'lmaydi, lekin uchraydigan holatlar juda kam. Faqat ularni `map` da saqlaymiz:

```cpp
map<long long, long long> memo;

long long f(long long k) {
    if (k == 0) return 1;
    if (memo.count(k)) return memo[k];
    long long res = f(k / 2) + f(k / 3);
    memo[k] = res;
    return res;
}
```

$N=10^{18}$ da `map` ga atigi 1011 ta holat yoziladi.

## Ko'p uchraydigan xatolar

### Javobni `memo` ga yozmaslik

`memo[i] = res;` qatori unutilsa, javob to'g'ri chiqadi, lekin tezlik oddiy rekursiyadagidek qoladi. $n=20$ da 61 ta o'rniga $433\,993$ ta chaqiruv bo'ladi. Tuzatish: har bir `return` dan oldin natija yozilganini tekshiring.

### "Hisoblanmagan" belgisi sifatida 0

1-, 2- va 3-pog'onalar singan bo'lsa, qolgan javoblar ham 0. Dastur "0 — hali hisoblanmagan" deb, ularni qayta-qayta hisoblaydi. $n=30$ da $30\,905\,041$ ta chaqiruv bo'ldi, $-1$ bilan esa 82 ta. Tuzatish: haqiqiy javob bo'la olmaydigan son tanlang.

### Holatga kirmagan ma'lumotga tayanish

Ketma-ket ikkita 3 taqiqlangan masalada oxirgi qadam funksiyaga berilsa-yu, `memo` faqat $i$ bo'yicha tuzilsa, javob buziladi. Singan pog'onasiz $n=6$ da 23 o'rniga 24 chiqadi: taqiqlangan 3-6 usuli ham sanalib ketadi. Tuzatish: funksiyaning har bir parametri `memo` indeksida ham bo'lsin.

### Rekursiya chuqurligini unutish

> [!WARNING]
> Memoizatsiya chaqiruvlar sonini kamaytiradi, chuqurlikni emas. Bizda $n=10^6$ va 8 MB stekda dastur yiqildi. Tuzatish: `ways(1)`, `ways(2)`, …, `ways(n)` ni shu tartibda chaqiring. Har bir chaqiruv kichik javoblarni daftarda topadi va chuqurga tushmaydi.

## Xulosa

- Rekursiya bir xil savolni qayta-qayta hisoblasa, javoblarni eslab qoling.
- Tartib: asos holati → `memo` da bormi → hisoblash → yozish → qaytarish.
- Holatga javobga ta'sir qiladigan hamma narsa kiradi.
- Vaqt = holatlar soni × o'tishlar soni. Xotira = `memo` va rekursiya chuqurligi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "necha xil usul bilan", oxirgi qadam bir necha xil | rekursiya va `memo`, javoblar qo'shiladi |
| "eng kam narx", oldingi tanlovlardan faqat turgan joy muhim | shu usul, yig'indi o'rniga `min` |
| panjara, faqat o'ngga va pastga yurish | holat — qator va ustun |
| son $10^{18}$ gacha, har qadamda bir necha marta kichrayadi | `memo` o'rnida `map` |
| rekursiv yechim to'g'ri, lekin $n=40$ da tugamaydi | turli argumentlarni sanang: ular kam bo'lsa, eslab qoling |

**Ishlamaydi:** chaqiruvlar takrorlanmasa. "Backtracking" darsidagi masalalarda holatga qaysi elementlar ishlatilgani ham kiradi. Bunday holatlar juda ko'p va daftar deyarli yordam bermaydi.

**Adashtirmang:** "Prefiks yig'indi" darsida hamma javobni oldindan, sikl bilan tayyorlagan edik. Memoizatsiya esa javobni birinchi so'ralganda hisoblaydi.

Kursning keyingi qismida shu formulalarni rekursiyasiz, jadvalni sikl bilan to'ldirib hisoblaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Chaqiruvlar daraxti | Call tree | Har bir chaqiruv va u chaqirgan funksiyalar chizmasi. |
| Takrorlanuvchi qism masalalar | Overlapping subproblems | Bir xil kichik masalaga bir necha marta murojaat qilinishi. |
| Memoizatsiya | Memoization | Hisoblangan javobni saqlab, qayta so'ralganda tayyorini qaytarish. |
| Holat | State | Kichik masalani to'liq aniqlaydigan ma'lumot. |
| O'tish | Transition | Holat javobini kichikroq holatlardan hisoblaydigan formula. |
| Belgi qiymat | Sentinel value | "Hali hisoblanmagan" degan, haqiqiy javob bo'la olmaydigan son. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $n=5$, singan pog'onalar 2 va 4. Javob nechaga teng?
2. Fibonachchi sonlari: `fib(n) = fib(n - 1) + fib(n - 2)`, `fib(0) = 0`, `fib(1) = 1`. Oddiy rekursiyada `fib(6)` ichida `fib(2)` necha marta chaqiriladi? Memoizatsiya bilan-chi?
3. Xato qayerda? `if (memo[i] != -1) return memo[i];` qatori `if (i < 0) return 0;` dan oldinga qo'yilgan.
4. Bu yerda shu usul ishlaydimi? `digitSum(n)` funksiyasi `n` ning raqamlari yig'indisini `digitSum(n / 10)` orqali topadi. Memoizatsiya uni tezlashtiradimi?
5. Panjarada $h=w=1000$. Nechta holat bor va `long long` turidagi `memo` qancha xotira oladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 2. $f(1)=1$, $f(3)=2$, $f(4)=0$, $f(5)=0+2+0=2$. Usullar: 1-3-5 va 3-5.
2. Oddiy rekursiyada 5 marta. Memoizatsiya bilan 2 marta: `fib(3)` ichida hisoblanadi, `fib(4)` ichida daftardan olinadi.
3. `ways(1)` ichida `ways(-1)` chaqiriladi va dastur `memo[-1]` ni o'qiydi, ya'ni massivdan chiqadi.
4. Yo'q. Bitta chaqiruv ichida har bir argument bir marta uchraydi, takrorlanadigan savol yo'q.
5. $10^6$ ta holat, taxminan 8 MB.

</details>
