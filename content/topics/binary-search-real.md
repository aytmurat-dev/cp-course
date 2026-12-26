---
summary: "Monoton uzluksiz funksiyada f(x)=C ni ikkilik qidiruv bilan yechish, qadamlar sonini tanlash va aniq chiqarish."
prerequisites: [binary-search, binary-search-on-answer]
---

## Kirish

Kalkulyatoringizda ildiz tugmasi yo'q, sizga esa $\sqrt2$ kerak. $1\cdot1=1$ — kam, $2\cdot2=4$ — ko'p. Demak, javob 1 bilan 2 orasida. O'rtasini sinaymiz: $1{,}5\cdot1{,}5=2{,}25$ — ko'p, javob $1{,}5$ dan kichik. Shunday davom etsangiz, 20 ta ko'paytirishdan keyin xato milliondan birdan kichik bo'ladi.

Bu darsda kasr javobni shu usul bilan topishni, nechta qadam yetishini hisoblashni va natijani to'g'ri chiqarishni o'rganasiz.

## Muammo

$C$ soni berilgan. $x^2+\sqrt{x}=C$ tenglamaning $x\ge0$ yechimini toping.

- **Kirish:** bitta haqiqiy son $C$.
- **Chiqish:** $x$ ning qiymati. Absolyut yoki nisbiy xatolik $10^{-6}$ dan oshmasin.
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

Tekshiramiz: $2{,}8814^2\approx8{,}3025$ va $\sqrt{2{,}8814}\approx1{,}6975$, yig'indisi 10.

Javob cheksiz kasr, uni oxirigacha yozib bo'lmaydi. Shuning uchun shartda ruxsat etilgan xato, ya'ni **aniqlik (precision)** berilgan. Chiqarilgan son $a$, to'g'risi $b$ bo'lsin. $|a-b|$ — **absolyut xatolik (absolute error)**, uni $|b|$ ga bo'lsak, **nisbiy xatolik (relative error)** chiqadi. Masalan, $b=1000$, $a=1000{,}5$ bo'lsa, ular $0{,}5$ va $0{,}0005$.

Eng sodda usul — $x$ ni mayda qadam bilan oshirib borish:

```cpp
double x = 0;
while (x * x + sqrt(x) < c) x += 1e-6;
```

$C=10^{10}$ da javob $10^5$ ga yaqin. Demak, $10^5/10^{-6}=10^{11}$ ta qadam kerak, bu taxminan 1000 soniya.

Vaqt qayerga ketyapti? $x=2$ kamlik qilsa, undan kichik sonlarning hammasi ham kamlik qiladi. Sodda usul esa ularni birma-bir sinab chiqadi.

## G'oya

### Oraliqni qisqartiramiz

Namunani qo'lda yechamiz, $C=10$. Qisqalik uchun $f(x)=x^2+\sqrt x$ deb yozamiz. $x$ oshsa, ikkala qo'shiluvchi ham oshadi, demak $f(x)$ ham oshadi.

$f(0)=0$ — kam. $f(10)\approx103$ — ko'p. Javob 0 bilan 10 orasida. `lo` — kam chiqqan chegara, `hi` — ko'p chiqqani, `mid` — ularning o'rtasi:

| № | $\mathtt{lo}$ | $\mathtt{hi}$ | $\mathtt{mid}$ | $f(\mathtt{mid})$ |
|---|---|---|---|---|
| 1 | $0$ | $10$ | $5$ | $27{,}24$ |
| 2 | $0$ | $5$ | $2{,}5$ | $7{,}83$ |
| 3 | $2{,}5$ | $5$ | $3{,}75$ | $16{,}00$ |
| 4 | $2{,}5$ | $3{,}75$ | $3{,}125$ | $11{,}53$ |
| 5 | $2{,}5$ | $3{,}125$ | $2{,}8125$ | $9{,}59$ |

1. $27{,}24$ — ko'p. 5 dan katta sonlar ham ko'p beradi: `hi = 5`.
2. $7{,}83$ — kam. Javob $2{,}5$ dan katta: `lo = 2.5`.
3. Ko'p: `hi = 3.75`.
4. Yana ko'p: `hi = 3.125`.
5. Kam: `lo = 2.8125`.

Beshta tekshiruvdan keyin javob $2{,}8125$ bilan $3{,}125$ orasida qoldi. Oraliq uzunligi 10 edi, endi $0{,}3125$.

**Har bir tekshiruv oraliqni ikki baravar qisqartiradi, javob esa doim uning ichida qoladi.**

### Haqiqiy sonlarda ikkilik qidiruv

Bu — "Ikkilik qidiruv asoslari" darsidagi usul. Predikat ham monoton: "$f(x)\ge C$ mi?" Farqi — $x$ endi butun emas, **haqiqiy son (real number)**, ya'ni sonlar o'qidagi istalgan son. Matematikada bu usul **bisektsiya usuli (bisection method)** deb ataladi.

Butun sonlarda `lo` va `hi` yonma-yon qolganda to'xtagan edik. Haqiqiy sonlar orasida esa "yonma-yon" degan narsa yo'q: oraliqni yana bo'lish mumkin. Shuning uchun qadamlar sonini oldindan tanlaymiz. Siklning bitta qadami **iteratsiya (iteration)** deyiladi.

1. `lo` ga aniq "yo'q", `hi` ga aniq "ha" bo'lgan sonni yozamiz. Bizda bular 0 va $C$.
2. 100 marta takrorlaymiz: `mid = (lo + hi) / 2` ni tekshiramiz.
3. "Ha" bo'lsa, `hi = mid`, aks holda `lo = mid`.
4. Javob — `hi`.

Nega 100? Har 10 iteratsiya oraliqni $2^{10}=1024$, ya'ni taxminan 1000 baravar qisqartiradi. Eng katta oraliq $10^{10}$:

| Iteratsiya | Oraliq uzunligi, taxminan |
|---|---|
| $0$ | $10^{10}$ |
| $10$ | $10^7$ |
| $34$ | $0{,}6$ |
| $64$ | $5\cdot10^{-10}$ |
| $100$ | $8\cdot10^{-21}$ |

64 ta iteratsiya yetarli, 100 tasi — zaxira bilan. Vaqt baribir sezilmaydi.

> [!NOTE]
> To'xtang va o'ylang: sikldan keyin `hi` ni chiqardik. `lo` ni chiqarsak, javob noto'g'ri bo'ladimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. Butun sonlarda `lo` va `hi` bir-biridan 1 ga farq qilardi, shuning uchun tanlov muhim edi. Bu yerda ikkalasi ham bitta songa yaqinlashadi va farqi ruxsat etilgan xatolikdan ancha kichik.

</details>

### Nega bu to'g'ri?

O'zgarmas shart o'sha: `lo` da javob "yo'q", `hi` da "ha". 5-qadamdan keyin $f(2{,}8125)<10$ va $f(3{,}125)\ge10$, demak yechim shu ikki son orasida. Xato oraliq uzunligidan oshmaydi.

Boshlang'ich `hi` ham to'g'ri: $C\ge1$ bo'lgani uchun $f(C)\ge C^2\ge C$.

Yechim borligini esa $f$ ning grafigi beradi: uni qalamni uzmasdan chizish mumkin. Bunday funksiya **uzluksiz (continuous)** deyiladi. U 10 dan kichik qiymatdan kattasiga o'tayotganda 10 ning ustidan sakrab o'tolmaydi.

## Amalga oshirish

Jadvaldagi `lo`, `hi`, `mid` kodda ham shunday ataladi, $C$ esa — `c`.

> [!NOTE] C++ eslatma: `setprecision`
> `cout` kasr sonni odatda 6 ta raqam bilan chiqaradi. `cout << fixed << setprecision(9)` yozilsa, verguldan keyin aynan 9 ta raqam chiqadi.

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

- `while (hi - lo > 1)` o'rnida sobit sondagi `for` turibdi, u albatta tugaydi.
- `double` haqiqiy sonning taqribiy qiymatini saqlaydi: taxminan 15–16 ta raqam. Bunday son **suzuvchi nuqtali son (floating-point number)** deyiladi.
- `f(mid) == c` bo'lishini kutmang: yaxlitlash sababli aniq tenglik deyarli uchramaydi.

## Misol

Eng kichik kirishni olamiz: $C=1$. Bu yerda javob 1 dan kichik, chunki $f(1)=2$. Boshida `lo = 0`, `hi = 1`.

| № | $\mathtt{lo}$ | $\mathtt{hi}$ | $\mathtt{mid}$ | $f(\mathtt{mid})$ |
|---|---|---|---|---|
| 1 | $0$ | $1$ | $0{,}5$ | $0{,}96$ |
| 2 | $0{,}5$ | $1$ | $0{,}75$ | $1{,}43$ |
| 3 | ? | ? | ? | $1{,}18$ |
| 4 | ? | ? | ? | $1{,}07$ |

Har qadamda "$f(\mathtt{mid})\ge1$ mi?" deb so'raymiz. Javob qaysi chegara surilishini hal qiladi:

1. $0{,}96$ — kam, "yo'q": `lo = 0.5`. Demak, javob $0{,}5$ dan katta.
2. $1{,}43$ — ko'p, "ha": `hi = 0.75`.

Oxirgi ikki qatorda faqat $f(\mathtt{mid})$ berilgan, qolganini o'zingiz to'ldiring. To'rt qadamdan keyin oraliq qancha uzun?

<details>
<summary>Tekshirish</summary>

3-qadam: `lo = 0.5`, `hi = 0.75`, `mid = 0.625`. $1{,}18\ge1$, "ha": `hi = 0.625`.

4-qadam: `lo = 0.5`, `hi = 0.625`, `mid = 0.5625`. $1{,}07\ge1$, "ha": `hi = 0.5625`.

Oraliq — $0{,}5$ dan $0{,}5625$ gacha, uzunligi $1/2^4=0{,}0625$. 100 iteratsiyadan keyin dastur `0.524888599` ni chiqaradi.

</details>

## Murakkablik

Boshlang'ich oraliq uzunligi $L$, kerakli aniqlik $\varepsilon$ (epsilon) bo'lsin. $L$ ni $\log_2(L/\varepsilon)$ marta ikkiga bo'lsak, $\varepsilon$ ga yetamiz. Bizda $L=10^{10}$, $\varepsilon=10^{-9}$ uchun bu 64 iteratsiya.

Umumiy vaqt **$O(\log(L/\varepsilon))$**, xotira $O(1)$. Dastur 100 ta iteratsiya bajaradi, sodda usul esa $10^{11}$ ta qadam qilar edi.

Bitta tekshiruv $O(n)$ bo'lsa, vaqt $100\cdot n$ ta amal bo'ladi. $n=10^5$ da bu $10^7$ — bemalol sig'adi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, javob `fixed << setprecision(9)` bilan chiqariladi.

### Arqonlar: javob bo'yicha haqiqiy qidiruv

"$n$ ta arqondan bir xil uzunlikdagi $k$ ta bo'lak kesib oling. Bo'lak eng ko'pi bilan qancha uzun bo'ladi? Uzunlik kasr ham bo'lishi mumkin."

"Javob bo'yicha ikkilik qidiruv" darsidagidek tekshiruv tuzamiz: uzunlik $L$ bo'lsa, $k$ ta bo'lak chiqadimi? $L$ oshsa, bo'laklar kamayadi: avval "ha", keyin "yo'q". Demak, javob — `lo`.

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
```

$a=[802,743,457,539]$, $k=11$ da javob $200{,}5$: bo'laklar $4+3+2+2=11$.

### Eng katta o'rtacha qiymatli qism massiv

"Uzunligi kamida $d$ bo'lgan qism massivlar ichida o'rtacha qiymati eng kattasini toping."

O'rtacha qiymat $m$ ni qidiramiz. "O'rtachasi kamida $m$ bo'lgan qism bormi?" degan savol uchun har bir elementdan $m$ ni ayiramiz. Endi yig'indisi manfiy bo'lmagan qism kerak.

Bu yerda ikkilik qidiruv — yechimning birinchi qadami, ikkinchisi — "Prefiks yig'indi" darsidagi usul. Ayirishdan keyingi prefiks yig'indilar $b_i=p_i-i\cdot m$ bo'ladi. $r-j\ge d$ va $b_r\ge b_j$ bo'lgan juft kerak. Har bir $r$ uchun mumkin bo'lgan eng kichik $b_j$ ni tekshirish yetadi:

```cpp
// p[i] = a[1] + ... + a[i]
bool check(const vector<long long>& p, int d, double m) {
    int n = (int)p.size() - 1;
    double best = 1e18;  // eng kichik p[j] - j * m, j <= r - d
    for (int r = d; r <= n; r++) {
        best = min(best, p[r - d] - (r - d) * m);
        if (p[r] - r * m >= best) return true;
    }
    return false;
}
```

`lo` — eng kichik element ("ha"), `hi` — eng kattasidan 1 ga ko'p ("yo'q"), javob — `lo`. $a=[5,0,9,1,9]$, $d=2$ da $[9,1,9]$ tanlanadi: $19/3\approx6{,}333$.

## Ko'p uchraydigan xatolar

### `setprecision` siz chiqarish

`cout << hi` faqat 6 ta raqam beradi. $C=20\,000$ da javob $141{,}379311$ o'rniga `141.379` chiqadi. Nisbiy xatolik $2{,}2\cdot10^{-6}$ — ruxsat etilganidan katta. Tuzatish: `fixed << setprecision(9)`.

### Chegarani tekshirmasdan olish

$\sqrt a$ ni `lo = 0`, `hi = a` bilan izlasak, $a=0{,}25$ da $0{,}5$ o'rniga $0{,}25$ chiqadi. Ildiz bu yerda $a$ dan katta, `hi` esa "yo'q" guruhida. Tuzatish: `hi = max(1.0, a)`.

### Butun javobni `sqrt` bilan topish

$n=10^{18}-1$ da `(long long)sqrt(n)` $999\,999\,999$ o'rniga $10^9$ beradi: `double` 18 ta raqamni aniq saqlay olmaydi va $n$ ni $10^{18}$ ga yaxlitlaydi. Tuzatish: javob butun bo'lsa, qidiruvni ham `long long` da qiling.

### Oraliq uzunligi bo'yicha to'xtash

> [!WARNING]
> `while (hi - lo > 1e-12)` tugamasligi mumkin. $C=10^{10}$ da javob $10^5$ ga yaqin. U yerda yonma-yon ikki `double` orasi $1{,}5\cdot10^{-11}$. Oraliq bundan qisqarmaydi va sikl cheksiz aylanadi. $C=10$ da esa hammasi joyida, shuning uchun xato ko'rinmay qoladi. Tuzatish: 100 ta iteratsiyali `for`.

## Xulosa

- Kasr javobda ham ikkilik qidiruv o'sha: `lo` "yo'q" da, `hi` "ha" da, `mid = (lo + hi) / 2`.
- Sikl sharti o'rniga sobit 100 ta iteratsiya yozamiz.
- Har 10 iteratsiya oraliqni taxminan 1000 baravar qisqartiradi.
- Javobni `fixed << setprecision(9)` bilan chiqaring.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "xatolik $10^{-6}$ dan oshmasin", funksiya faqat oshadi yoki faqat kamayadi | $f(x)=C$ ni ikkilik qidiruv bilan yeching |
| "eng katta uzunlik", kasr bo'lishi mumkin | `canCut` kabi tekshiruv va 100 iteratsiya |
| "o'rtacha qiymati eng katta" | $m$ ni qidiring, har elementdan $m$ ni ayiring |
| $n\le10^5$, bitta tekshiruv $O(n)$ | $100\cdot n=10^7$ amal sig'adi |
| sodda usul javobni mayda qadam bilan oshiradi | tekshiruv monotonmi, qarang |

**Ishlamaydi:** funksiya avval kamayib, keyin oshsa. Bitta `mid` javob qaysi tomonda ekanini aytmaydi. Bunday funksiyaning eng kichik qiymatini keyingi darsda ternar qidiruv bilan topamiz.

**Adashtirmang:** javob butun bo'lsa, "Javob bo'yicha ikkilik qidiruv" darsidagi `hi - lo > 1` shabloni kerak. U yaxlitlash xatosisiz ishlaydi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Haqiqiy son | Real number | Sonlar o'qidagi istalgan son, butun bo'lishi shart emas. |
| Suzuvchi nuqtali son | Floating-point number | Haqiqiy sonning kompyuterdagi taqribiy ko'rinishi, masalan `double`. |
| Aniqlik | Precision | Javobda ruxsat etilgan xato. |
| Absolyut xatolik | Absolute error | $\lvert a-b\rvert$: javob bilan to'g'ri qiymat orasidagi masofa. |
| Nisbiy xatolik | Relative error | $\lvert a-b\rvert/\lvert b\rvert$: xatoning to'g'ri qiymatga nisbati. |
| Iteratsiya | Iteration | Siklning bitta qadami. |
| Bisektsiya usuli | Bisection method | Haqiqiy sonlardagi ikkilik qidiruvning matematik nomi. |
| Uzluksiz funksiya | Continuous function | Grafigi uzilmaydigan, sakramaydigan funksiya. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $C=18$, `lo = 0`, `hi = 18`. Birinchi uch qadamda `mid` lar qanday bo'ladi? Aniq javob nechaga teng?
2. Oraliq uzunligi $10^9$, kerakli aniqlik $10^{-9}$. Taxminan nechta iteratsiya kerak?
3. Xato qayerda? Oraliq $10^9$, dastur esa 30 ta iteratsiya qiladi.
4. Bu yerda shu usul ishlaydimi? "$f(x)=(x-3)^2$ ning eng kichik qiymatini toping."
5. Arqonlar variantida `lo = 0`. Nega nolga bo'lish xavfi yo'q?

<details>
<summary>Javoblarni ko'rish</summary>

1. $9$; $4{,}5$; $2{,}25$. Birinchi ikkitasi "ha", uchinchisi "yo'q". Aniq javob 4: $16+2=18$.
2. Oraliqni $10^{18}$ baravar qisqartirish kerak. Har 10 iteratsiya taxminan $10^3$ baravar, demak 60 ta.
3. 30 iteratsiyadan keyin uzunlik $10^9/2^{30}\approx0{,}93$. Xato deyarli 1 ga yetishi mumkin.
4. Yo'q. Funksiya 3 gacha kamayadi, keyin oshadi. $f(\mathtt{mid})$ ga qarab, 3 qaysi tomonda ekanini bilib bo'lmaydi.
5. Faqat `mid` tekshiriladi, u esa doim `lo` dan katta, ya'ni musbat.

</details>
