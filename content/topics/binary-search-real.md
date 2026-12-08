---
summary: "Monoton uzluksiz funksiyada f(x)=C ni ikkilik qidiruv bilan yechish, iteratsiyalar sonini tanlash va aniq chiqarish."
prerequisites: [binary-search, binary-search-on-answer]
---

## Kirish

Kalkulyatoringizda faqat qo'shish, ayirish, ko'paytirish va bo'lish tugmalari ishlaydi, sizga esa $\sqrt2$ kerak. $1^2=1<2$ va $2^2=4>2$, demak $\sqrt2$ soni 1 bilan 2 orasida. O'rtasini tekshiramiz: $1{,}5^2=2{,}25>2$, ildiz $[1;\,1{,}5]$ da. Keyin $1{,}25^2=1{,}5625<2$, ildiz $[1{,}25;\,1{,}5]$ da. Har bir ko'paytirish oraliqni ikki baravar qisqartiradi va 20 qadamdan keyin uning uzunligi $2^{-20}\approx10^{-6}$ ga tushadi. Bu darsda shu usulni haqiqiy sonlar uchun yozishni, nechta qadam yetishini hisoblashni, javobni kerakli aniqlikda chiqarishni va kasr sonlardagi tuzoqlarni o'rganasiz.

## Muammo

$C$ soni berilgan. $x^2+\sqrt{x}=C$ tenglamaning $x\ge0$ yechimini toping.

$x\ge0$ da $f(x)=x^2+\sqrt{x}$ funksiyasi qat'iy o'sadi: $x$ kattalashsa, ikkala qo'shiluvchi ham kattalashadi. $f(0)=0$ va $f$ chegarasiz o'sadi, shuning uchun har bir $C\ge1$ uchun yechim bor va u yagona. Yechim odatda cheksiz kasr bo'ladi, shuning uchun masala javobni ma'lum **aniqlik (precision)** bilan so'raydi.

- **Kirish:** bitta haqiqiy son $C$.
- **Chiqish:** $x$ ning qiymati. Javobingiz $a$, to'g'ri javob $b$ bo'lsa, $\dfrac{|a-b|}{\max(1,|b|)}\le10^{-6}$ bajarilganda javob qabul qilinadi.
- **Cheklovlar:** $1\le C\le10^{10}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
10
```

Chiqish:

```text
2.881410786
```

Tekshiramiz: $2{,}881410786^2+\sqrt{2{,}881410786}\approx8{,}302528+1{,}697472=10$. Shartdagi $|a-b|$ — **absolyut xatolik (absolute error)**, uni $|b|$ ga bo'lsak, **nisbiy xatolik (relative error)** chiqadi. Javob 1 dan kichik bo'lsa absolyut, katta bo'lsa nisbiy xatolik $10^{-6}$ dan oshmasligi kerak — bu Codeforces'dagi odatiy talab.

Eng sodda usul — $x$ ni 0 dan boshlab $10^{-6}$ qadam bilan oshirib, birinchi marta $f(x)\ge C$ bo'lganda to'xtash. $x^2\le C$ bo'lgani uchun $x\le\sqrt C\le10^5$, demak $10^5/10^{-6}=10^{11}$ ta qadam kerak. "Brute force va Big-O" darsidagi soniyasiga $10^8$ amal mo'ljali bo'yicha bu taxminan 1000 soniya. Formula ham yordam bermaydi: $t=\sqrt x$ almashtirish $t^4+t=C$ ni beradi, to'rtinchi darajali tenglamaning umumiy formulasi esa juda og'ir.

## G'oya

### Butun sonlardagi shablonni ko'chiramiz

"Ikkilik qidiruv asoslari" darsidagi monoton predikat bu yerda ham bor: "$f(x)\ge C$ mi?". $f$ o'sgani uchun son o'qida avval "yo'q", keyin "ha" keladi, chegaradagi nuqta esa izlanayotgan yechim $x^*$. Farqi shundaki, endi $x$ butun emas, istalgan **haqiqiy son (real number)**. Oraliq $x^*$ atrofida cheksiz qisqarishi mumkin va hech qachon "qo'shni ikki butun son"ga kelmaydi, shuning uchun `hi - lo > 1` sharti ma'nosini yo'qotadi.

O'zgarmas shart esa o'sha: `lo` — "yo'q" tomonda ($f(lo)<C$), `hi` — "ha" tomonda ($f(hi)\ge C$). Boshlang'ich chegaralar:

- $lo=0$: $f(0)=0<1\le C$ — "yo'q";
- $hi=C$: $C\ge1$ bo'lgani uchun $f(C)=C^2+\sqrt C\ge C^2\ge C$ — "ha".

Har qadamda $mid=(lo+hi)/2$ ni tekshirib, mos chegarani unga suramiz. Butun sonlardagi `lo + (hi - lo) / 2` hiylasi shart emas: `double` $1{,}8\cdot10^{308}$ gacha sonlarni sig'diradi, bo'lishda esa kasr qism yo'qolmaydi. Matematikada bu usul **bisektsiya usuli (bisection method)** deb ham ataladi.

### Nechta qadam yetadi?

Har bir **iteratsiya (iteration)**, ya'ni sikl qadami, oraliqni aniq ikki baravar qisqartiradi. Boshlang'ich uzunlik $L=hi-lo$ bo'lsa, $k$ qadamdan keyin u $L/2^k$ ga teng. Bizda $L\le10^{10}$. Uzunlik $10^{-9}$ dan oshmasligi uchun

$$
\frac{10^{10}}{2^k}\le10^{-9}\iff2^k\ge10^{19}\iff k\ge19\log_2 10\approx63{,}1,
$$

ya'ni 64 ta qadam yetadi. Eslab qolish oson qoida: $2^{10}=1024\approx10^3$, demak har 10 qadam taxminan uchta o'nli raqam qo'shadi.

| Qadamlar $k$ | 0 | 10 | 34 | 54 | 64 | 100 |
|---|---|---|---|---|---|---|
| $10^{10}/2^k$ | $10^{10}$ | $\approx9{,}8\cdot10^6$ | $\approx0{,}58$ | $\approx5{,}6\cdot10^{-7}$ | $\approx5{,}4\cdot10^{-10}$ | $\approx7{,}9\cdot10^{-21}$ |

Amalda hisobni har safar qayta qilmaslik uchun **sobit sondagi iteratsiya (fixed number of iterations)**, masalan 100 ta, bajariladi. 100 qadam oraliqni $2^{100}\approx1{,}27\cdot10^{30}$ marta qisqartiradi — odatiy masalalar uchun katta zaxira, vaqt esa arzimas.

### `double` qanchalik aniq?

Kompyuter haqiqiy sonlarni **suzuvchi nuqtali son (floating-point number)** ko'rinishida saqlaydi. `double` da taxminan 15–16 ta ma'noli o'nli raqam bor: qo'shni ikki `double` orasidagi masofa son kattaligining taxminan $2^{-52}\approx2{,}2\cdot10^{-16}$ qismi. Masalan, $2{,}88$ atrofida bu masofa $4{,}4\cdot10^{-16}$, $10^5$ atrofida esa $2^{-36}\approx1{,}46\cdot10^{-11}$.

Demak, ma'lum qadamdan keyin `lo` va `hi` qo'shni `double` larga aylanadi, `mid` ulardan biriga yaxlitlanadi va oraliq boshqa qisqarmaydi. $C=10$ da bu 55 qadamdan keyin sodir bo'ladi. Sobit iteratsiyalarda bu zararsiz: qolgan qadamlar hech narsani o'zgartirmaydi, sikl esa baribir tugaydi.

> [!NOTE]
> To'xtang va o'ylang: sikl tugagach `lo` ni chiqarish kerakmi yoki `hi` ni?

Farqi yo'q. 100 qadamdan keyin ular qo'shni `double` lar, $x^*$ esa ular orasida. Butun sonlarda "eng kichik javob — `hi`" qoidasi muhim edi, chunki `lo` va `hi` bittaga farq qilardi. Haqiqiy sonlarda ikkala chegara ham bitta nuqtaga — $x^*$ ga — yaqinlashadi. Biz odatga ko'ra `hi` ni chiqaramiz.

### Nega bu to'g'ri?

O'zgarmas shart butun sonlardagidek saqlanadi: `hi` ga faqat "ha" bergan, `lo` ga faqat "yo'q" bergan nuqta yoziladi. $f(lo)<C$ bo'lgani uchun $lo<x^*$ (aks holda o'sish tufayli $f(x^*)\le f(lo)<C$ bo'lardi), $f(hi)\ge C$ bo'lgani uchun $x^*\le hi$. Demak, $x^*$ doim $(lo,hi]$ ichida va (yaxlitlashni hisobga olmaganda) $|hi-x^*|\le L/2^k$.

Yechim borligi uchun $f$ ning **uzluksiz (continuous)**, ya'ni grafigi uzilishsiz ekani kerak: shunda $f(0)<C\le f(C)$ dan $f(x^*)=C$ bo'ladigan nuqta borligi kelib chiqadi. Funksiya sakrasa, qidiruv baribir predikat "yo'q"dan "ha"ga o'tadigan nuqtani topadi, lekin u yerda $f(x)=C$ bajarilmasligi mumkin.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

double f(double x) {
    return x * x + sqrt(x);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    double c;
    cin >> c;

    double lo = 0, hi = c;  // f(lo) < c <= f(hi)
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2;
        if (f(mid) >= c) hi = mid;
        else lo = mid;
    }

    cout << fixed << setprecision(9) << hi << '\n';
    return 0;
}
```

- Javob $\sqrt C\le10^5$ dan oshmaydi, bu atrofda `double` ning qadami $1{,}46\cdot10^{-11}$ — talab qilingan $10^{-6}$ dan ancha kichik.
- 100 iteratsiya hisoblangan 64 tadan zaxira bilan ko'p. Butun sonlardagi `while (hi - lo > 1)` o'rnida oddiy `for` sikl turibdi.
- `fixed << setprecision(9)` verguldan keyin aynan 9 ta raqam chiqaradi. Busiz `cout` faqat 6 ta ma'noli raqam bosadi (pastda ko'ramiz).
- `f(mid) == c` bo'lganda to'xtashga urinmang: kasr sonlarda aniq tenglik deyarli bajarilmaydi, sikl esa baribir tez tugaydi.

## Misol

$C=10$, boshida $lo=0$, $hi=10$. Birinchi sakkiz qadam ($f$ qiymatlari 4 xonagacha yaxlitlangan):

| Qadam | `lo` | `hi` | `mid` | $f(\text{mid})$ | $f(\text{mid})\ge10$? |
|---|---|---|---|---|---|
| 1 | 0 | 10 | 5 | 27,2361 | ha |
| 2 | 0 | 5 | 2,5 | 7,8311 | yo'q |
| 3 | 2,5 | 5 | 3,75 | 15,9990 | ha |
| 4 | 2,5 | 3,75 | 3,125 | 11,5334 | ha |
| 5 | 2,5 | 3,125 | 2,8125 | 9,5872 | yo'q |
| 6 | 2,8125 | 3,125 | 2,96875 | 10,5365 | ha |
| 7 | 2,8125 | 2,96875 | 2,890625 | 10,0559 | ha |
| 8 | 2,8125 | 2,890625 | 2,8515625 | 9,8201 | yo'q |

Sakkiz qadamdan keyin $x^*\in(2{,}8515625;\,2{,}890625]$, oraliq uzunligi $10/2^8=0{,}0390625$. 20 qadamdan keyin uzunlik $10/2^{20}\approx9{,}5\cdot10^{-6}$, 30 qadamdan keyin $\approx9{,}3\cdot10^{-9}$. 55 qadamdan keyin `lo` va `hi` qo'shni `double` larga aylanadi, qolgan 45 qadam ularni o'zgartirmaydi va dastur `2.881410786` ni chiqaradi. Yuqori aniqlikdagi hisob $x^*=2{,}8814107862565\ldots$ beradi — chiqarilgan barcha raqamlar to'g'ri.

## Murakkablik

Bitta iteratsiya $O(1)$: ko'paytirish, ildiz va solishtirish. Boshlang'ich uzunlik $L$ va kerakli aniqlik $\varepsilon$ bo'lsa, iteratsiyalar soni $\lceil\log_2(L/\varepsilon)\rceil$. Umumiy vaqt **$O(\log(L/\varepsilon))$**, xotira **$O(1)$**. Bizda 100 iteratsiya — bir necha yuz amal.

Javob bo'yicha qidiruvda bitta tekshiruv $T$ vaqt olsa, umumiy vaqt $O(T\cdot\log(L/\varepsilon))$. Masalan, $O(n)$ tekshiruv, $n=10^5$ va 100 iteratsiya — $10^7$ amal.

> [!TIP]
> Tekshiruv qimmat bo'lsa, iteratsiyalar sonini hisoblab oling: $\lceil\log_2(L/\varepsilon)\rceil$ va yana 5–10 ta zaxira. Boshlang'ich oraliq $10^9$, aniqlik $10^{-9}$ bo'lsa, $2^k\ge10^{18}$ dan $k\ge18\log_2 10\approx59{,}8$, ya'ni 60 qadam; 70 ta yetarli.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan va javob `fixed << setprecision(9)` bilan chiqariladi deb hisoblaymiz.

### Kub ildiz va manfiy sonlar

$\sqrt[3]{a}$ ni topamiz, $a$ manfiy ham bo'lishi mumkin. $x^3$ butun son o'qida o'sadi, shuning uchun "$x^3\ge a$" predikati monoton. Chegaralarni $B=|a|+1$ orqali olamiz: $B^3\ge B>a$ — "ha", $(-B)^3=-B^3<-|a|\le a$ — "yo'q".

```cpp
double cubeRoot(double a) {
    double lo = -(fabs(a) + 1), hi = fabs(a) + 1;  // lo^3 < a <= hi^3
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2;
        if (mid * mid * mid >= a) hi = mid;
        else lo = mid;
    }
    return hi;
}
```

`cubeRoot(-8)` $-2$, `cubeRoot(2)` esa $1{,}259921050$ qaytaradi. $|a|\le10^{18}$ bo'lsa, boshlang'ich uzunlik $\approx2\cdot10^{18}$ va $10^{-9}$ gacha $\lceil\log_2(2\cdot10^{27})\rceil=91$ qadam kerak — 100 ta yetadi. Kvadrat ildizda esa $lo=0$ dan boshlang: $x^2$ manfiy sonlarda kamayadi va predikat monotonligini yo'qotadi.

### Arqonlar: javob bo'yicha haqiqiy qidiruv

$n$ ta arqonning uzunliklari $a_i$ (butun sonlar) berilgan. Ulardan bir xil uzunlikdagi $k$ ta bo'lak kesib olish kerak, qoldiqlar tashlanadi. Bo'lak uzunligi $L$ butun bo'lishi shart emas va u iloji boricha katta bo'lsin. "Javob bo'yicha ikkilik qidiruv" darsidagidek tekshiruv tuzamiz: $L$ uzunlikda $\sum\lfloor a_i/L\rfloor$ ta bo'lak chiqadi. $L$ kichraysa, bo'laklar ko'payadi: "ha…ha yo'q…yo'q", eng katta "ha" — `lo`.

```cpp
// Har biri L uzunlikdagi kamida k ta bo'lak chiqadimi?
bool canCut(const vector<int>& a, int k, double L) {
    long long pieces = 0;
    for (int x : a) {
        pieces += (long long)(x / L);
        if (pieces >= k) return true;
    }
    return false;
}

double lo = 0;                                     // "ha"
double hi = *max_element(a.begin(), a.end()) + 1;  // "yo'q"
for (int it = 0; it < 100; it++) {
    double mid = (lo + hi) / 2;
    if (canCut(a, k, mid)) lo = mid;
    else hi = mid;
}
// javob — lo
```

$L=0$ shartli ravishda "ha" (nol uzunlikdagi bo'laklar cheksiz ko'p), lekin u hech qachon tekshirilmaydi: `mid` doim musbat, nolga bo'lish ham yo'q. $L=\max a_i+1$ da birorta ham bo'lak chiqmaydi. Masalan, $a=[802,743,457,539]$, $k=11$ uchun javob $200{,}5$: bo'laklar $4+3+2+2=11$. Vaqt $O(100\cdot n)$.

### Eng katta o'rtacha qiymatli qism massiv

$n$ ta son ($n\le10^5$, $0\le a_i\le100$) va $d$ berilgan. Uzunligi kamida $d$ bo'lgan qism massivlar orasida o'rtacha qiymati eng kattasini toping. Barcha qismlarni ko'rib chiqish $O(n^2)$.

Asosiy hiyla: "$[l,r]$ ning o'rtachasi $\ge m$" sharti $\sum_{i=l}^{r}(a_i-m)\ge0$ bilan teng kuchli. "Prefiks yig'indi" darsidagi $p$ orqali $b_i=p_i-i\cdot m$ desak, shart $b_r\ge b_{l-1}$ bo'ladi. Har bir $r$ uchun $l-1\le r-d$ bo'lgan eng kichik $b_{l-1}$ ni yuritib borsak, bitta $m$ $O(n)$ da tekshiriladi:

```cpp
// p[i] = a[1] + ... + a[i]. Uzunligi kamida d, o'rtachasi kamida m bo'lgan qism bormi?
bool check(const vector<long long>& p, int d, double m) {
    int n = (int)p.size() - 1;
    double best = 1e18;  // j <= r - d bo'yicha eng kichik p[j] - j * m
    for (int r = d; r <= n; r++) {
        best = min(best, p[r - d] - (r - d) * m);
        if (p[r] - r * m >= best) return true;
    }
    return false;
}
// lo = min(a) — "ha", hi = max(a) + 1 — "yo'q"; check(p, d, mid) bo'lsa lo = mid, aks holda hi = mid.
```

$m$ ga erishilsa, undan kichik har qanday qiymatga ham erishiladi, shuning uchun javob — `lo`. Masalan, $a=[5,0,9,1,9]$, $d=2$ uchun javob $19/3\approx6{,}333333333$: bu $[9,1,9]$ qismi, uzunligi $d$ dan katta. Vaqt $O(100\cdot n)$, ya'ni $10^7$ amal. Bu yerda $p_i\le10^7$, shuning uchun yaxlitlash xatolari $10^{-9}$ atrofida; qiymatlar kattaroq bo'lsa, aniqlikni alohida baholang.

## Ko'p uchraydigan xatolar

### Javobni yetarli aniqlikda chiqarmaslik

`cout << hi` standart holatda faqat 6 ta ma'noli raqam chiqaradi, bu esa $5\cdot10^{-6}$ gacha nisbiy xatolik demak. $C=20\,000$ da javob $141{,}379311417$, `cout` esa `141.379` bosadi — nisbiy xatolik $2{,}2\cdot10^{-6}$ va javob rad etiladi. $10^{10}$ kabi sonlar esa `1e+10` bo'lib chiqadi. Har doim `cout << fixed << setprecision(9)` yozing.

### Chegarani tekshirmasdan olish

$\sqrt a$ uchun `hi = a` deb olish $a\ge1$ da to'g'ri, $a<1$ da esa yo'q: $\sqrt{0{,}25}=0{,}5>0{,}25$. Unda hamma `mid` lar "yo'q" beradi, `lo` `hi` ga yaqinlashadi va dastur $0{,}25$ ni chiqaradi. `hi = max(1.0, a)` oling va har bir chegara uchun $f(lo)<C\le f(hi)$ ni qog'ozda tekshiring.

### `float` va `==` bilan solishtirish

`float` faqat 6–7 ta ma'noli raqam saqlaydi: $99\,999{,}998418861$ unda $100\,000$ ga aylanadi. Kasr hisoblarda `double` (kerak bo'lsa `long double`) ishlating. Ikki kasr sonni `==` bilan solishtirmang: `0.1 + 0.2 == 0.3` yolg'on, chunki $0{,}1$ ikkilik sanoq sistemasida aniq yozilmaydi.

### Butun javobni `sqrt` bilan hisoblash

$n\le10^{18}$ uchun $\lfloor\sqrt n\rfloor$ ni `(long long)sqrt(n)` deb hisoblash xavfli: $n=10^{18}-1$ `double` ga o'tganda $10^{18}$ ga yaxlitlanadi va natija $10^9$ chiqadi, to'g'risi esa $999\,999\,999$. Javob butun bo'lsa, butun sonlarda ikkilik qidiruv qiling va to'lib ketmaslik uchun $mid^2\le n$ ni `mid <= n / mid` ko'rinishida tekshiring.

> [!WARNING]
> `while (hi - lo > eps)` sikli tugamasligi mumkin. Agar `eps` javob atrofidagi qo'shni `double` lar orasidan kichik bo'lsa, `hi - lo` hech qachon `eps` dan kichik bo'lmaydi. $C=10^{10}$ da javob $\approx10^5$, qo'shni `double` lar orasi $1{,}46\cdot10^{-11}$, shuning uchun `eps = 1e-12` bilan dastur osilib qoladi. Sobit iteratsiyalar soni bu xavfni butunlay yo'qotadi.

## Xulosa

- Monoton uzluksiz funksiyada $f(x)=C$ ni ikkilik qidiruv yechadi: `lo` "yo'q", `hi` "ha" tomonda, `mid = (lo + hi) / 2`.
- $k$ qadamdan keyin oraliq $L/2^k$; kerakli qadamlar soni $\lceil\log_2(L/\varepsilon)\rceil$. $10^{10}$ dan $10^{-9}$ gacha 64 ta, amalda sobit 100 ta qilinadi.
- `eps` bilan to'xtatish `double` aniqligi tufayli cheksiz siklga olib kelishi mumkin; sobit iteratsiyalar xavfsiz.
- Javobni `fixed << setprecision(9)` bilan chiqaring, `double` ishlating, `==` dan qoching.
- Javob bo'yicha qidiruv kasr javoblarda ham ishlaydi: tekshiruv o'sha, faqat sikl sobit sondagi qadamlardan iborat.

**Qachon kerak?** Shartda "javobni $10^{-6}$ aniqlikda chiqaring" deyilsa va javob monoton tenglama yechimi yoki uzunlik, vaqt, o'rtacha qiymat kabi kasr kattalikning eng kichik yoki eng katta qiymati bo'lsa. Keyingi darsda monoton bo'lmagan, lekin bitta eng kichik nuqtaga ega funksiyalarni ko'ramiz — ternar qidiruv.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Haqiqiy son | Real number | Butun bo'lishi shart bo'lmagan, son o'qidagi istalgan son. |
| Suzuvchi nuqtali son | Floating-point number | Haqiqiy sonning kompyuterdagi taqribiy ko'rinishi (`float`, `double`). |
| Aniqlik | Precision | Javobga qo'yiladigan ruxsat etilgan xatolik chegarasi. |
| Absolyut xatolik | Absolute error | $\lvert a-b\rvert$ — javob bilan to'g'ri qiymat orasidagi masofa. |
| Nisbiy xatolik | Relative error | $\lvert a-b\rvert/\lvert b\rvert$ — xatolikning to'g'ri qiymatga nisbati. |
| Iteratsiya | Iteration | Siklning bitta qadami. |
| Bisektsiya usuli | Bisection method | Haqiqiy sonlardagi ikkilik qidiruvning matematik nomi. |
| Uzluksiz funksiya | Continuous function | Grafigi uzilishsiz, sakrashlarsiz funksiya. |

### O'zingizni tekshiring

1. $C=18$ uchun $lo=0$, $hi=18$ dan boshlab birinchi uch qadamni bajaring. Aniq javob nechaga teng?
2. Boshlang'ich oraliq uzunligi $10^9$, kerakli aniqlik $10^{-9}$. Kamida nechta iteratsiya kerak?
3. Nega `while (hi - lo > 1e-12)` $C=10^{10}$ da tugamaydi, $C=10$ da esa tugaydi?
4. $\sqrt a$ ni `lo = 0`, `hi = a` bilan izlasak, $a=0{,}25$ uchun dastur nimani chiqaradi?
5. Arqonlar variantida `lo = 0` bo'lsa ham nega nolga bo'lish xavfi yo'q?

<details>
<summary>Javoblarni ko'rish</summary>

1. $mid=9$: $81+3=84\ge18$, `hi = 9`. $mid=4{,}5$: $\approx22{,}37\ge18$, `hi = 4.5`. $mid=2{,}25$: $\approx6{,}56<18$, `lo = 2.25`. Aniq javob 4: $16+2=18$.
2. $10^9/2^k\le10^{-9}$, ya'ni $2^k\ge10^{18}$, $k\ge18\log_2 10\approx59{,}8$ — 60 ta iteratsiya.
3. $10^5$ atrofida qo'shni `double` lar orasi $1{,}46\cdot10^{-11}>10^{-12}$, oraliq bundan qisqarmaydi. $2{,}88$ atrofida esa bu masofa $4{,}4\cdot10^{-16}$, va 44 qadamdan keyin $10/2^{44}\approx5{,}7\cdot10^{-13}<10^{-12}$ bo'ladi.
4. $0{,}25$: hamma `mid` lar $0{,}25$ dan kichik, $mid^2<0{,}25$ — doim "yo'q", `hi` joyidan qo'zg'almaydi. To'g'risi $0{,}5$.
5. Sikl `lo` ning o'zini emas, faqat `mid` ni tekshiradi. `lo = 0` bo'lib turganda `mid = hi / 2` musbat, `lo` siljigandan keyin esa `mid >= lo > 0`.

</details>
