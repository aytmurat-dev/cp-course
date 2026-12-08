---
summary: "Avval kamayib, keyin o'sadigan funksiyaning eng kichik qiymatini ternar qidiruv bilan haqiqiy va butun sonlarda topish."
prerequisites: [binary-search-real]
---

## Kirish

Bir ko'chada yashaydigan uch do'st kechqurun uchrashmoqchi. Biri piyoda, biri velosipedda, biri samokatda, tezliklari har xil. Uchrashuv joyini bir chetga yaqin tanlasangiz, narigi chetdagi sekin do'st uzoq yuradi. Joyni o'rtaga sursangiz, kutish vaqti avval qisqaradi, ma'lum nuqtadan keyin esa yana uzayadi. Vaqt funksiyasi monoton emas, shuning uchun oldingi darslardagi ikkilik qidiruv uni to'g'ridan-to'g'ri minimallashtira olmaydi. Bu darsda shunday "avval pastga, keyin yuqoriga" yuradigan funksiyalarning eng kichik qiymatini topishni o'rganasiz.

## Muammo

To'g'ri yo'lda (son o'qida) $n$ ta do'st turibdi: $i$-si $x_i$ nuqtada va u bir birlik vaqtda ko'pi bilan $v_i$ masofa yura oladi. Hammasi bir vaqtda yo'lga chiqib, bitta nuqtada uchrashmoqchi. Uchrashuv nuqtasi $p$ istalgan haqiqiy son bo'lishi mumkin. Hamma yetib kelishi uchun kerak bo'ladigan eng kam vaqtni toping.

- **Kirish:** birinchi qatorda $n$, ikkinchi qatorda $x_1,\dots,x_n$, uchinchi qatorda $v_1,\dots,v_n$.
- **Chiqish:** eng kam vaqt; absolyut yoki nisbiy xatolik $10^{-6}$ dan oshmasin.
- **Cheklovlar:** $1\le n\le10^5$, $1\le x_i,v_i\le10^9$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3
1 6 10
2 1 3
```

Chiqish:

```text
1.800000000
```

$p=4{,}6$ nuqtada uchrashilsa, birinchi do'st $3{,}6/2=1{,}8$, ikkinchisi $1{,}4/1=1{,}4$, uchinchisi $5{,}4/3=1{,}8$ vaqt yuradi. Hamma $1{,}8$ da yig'iladi, bundan tezroq esa bo'lmaydi.

$p$ nuqtada uchrashish vaqti eng uzoq yuradigan do'stning vaqti:

$$
f(p)=\max_{1\le i\le n}\frac{|x_i-p|}{v_i}.
$$

Eng sodda usul — $p$ ni $10^{-6}$ qadam bilan sinab chiqish. Lekin $x_i$ lar $10^9$ gacha, demak $10^9/10^{-6}=10^{15}$ ta nuqta, har birida $n$ ta hisob. "Brute force va Big-O" darsidagi mo'ljal bo'yicha bu umuman sig'maydi.

## G'oya

### Funksiyaning shakli

Namunadagi $f(p)$ ni butun nuqtalarda hisoblaymiz:

| $p$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| $f(p)$ | 5 | 4 | 3 | 2 | 2 | 2,5 | 3 | 3,5 | 4 | 4,5 |

Funksiya avval kamayadi, keyin o'sadi; eng past nuqtasi 4 bilan 5 orasida ($p^*=4{,}6$, $f(p^*)=1{,}8$). Biror $p^*$ dan chapda qat'iy kamayadigan, o'ngda qat'iy o'sadigan funksiya **unimodal funksiya (unimodal function)** deyiladi. "$f(p)\le T$ mi?" predikati $p$ bo'yicha monoton emas — "yo'q…ha…yo'q" ko'rinishida, shuning uchun oddiy ikkilik qidiruv to'g'ridan-to'g'ri ishlamaydi.

### Ikki nuqta va uchdan birini tashlash

$[lo,hi]$ oralig'ini ikki nuqta bilan uch teng qismga bo'lamiz:

$$
m_1=lo+\frac{hi-lo}{3},\qquad m_2=hi-\frac{hi-lo}{3}.
$$

- $f(m_1)<f(m_2)$ bo'lsa, minimum $m_2$ dan o'ngda emas: `hi = m2`.
- Aks holda minimum $m_1$ dan chapda emas: `lo = m1`.

Har qadamda oraliqning uchdan biri tashlanadi va $2/3$ qismi qoladi. Bu usul **ternar qidiruv (ternary search)** deyiladi: "ternar" — "uchlik", oraliq uchga bo'linadi. Bu yerda `lo` va `hi` "ha/yo'q" tomonlarini emas, minimum yotgan kesmaning chetlarini bildiradi: o'zgarmas shart — $p^*\in[lo,hi]$. Eng katta qiymat izlansa, belgi teskari bo'ladi: `if (f(m1) > f(m2)) hi = m2; else lo = m1;`.

> [!NOTE]
> To'xtang va o'ylang: nega ikkilik qidiruvdagidek bitta `mid` yetmaydi?

Bitta qiymat minimum qaysi tomonda ekanini aytmaydi. Namunada $f(3)=f(7)=3$, lekin minimum 3 dan o'ngda va 7 dan chapda. Ikki nuqtani solishtirgandagina funksiya qaysi tomonga pasayayotgani ma'lum bo'ladi.

### Nechta qadam kerak?

$k$ qadamdan keyin oraliq $L\cdot(2/3)^k$ ga teng. $L=10^9$ dan $10^{-6}$ gacha qisqartirish uchun

$$
\left(\tfrac32\right)^k\ge10^{15}\iff k\ge\frac{15\ln10}{\ln1{,}5}\approx85{,}2,
$$

ya'ni 86 qadam kerak. Ikkilik qidiruvdagidan ancha ko'p: har qadam oraliqni 2 emas, $1{,}5$ marta qisqartiradi. Biz 100 qadam qilamiz: $10^9\cdot(2/3)^{100}\approx2{,}5\cdot10^{-9}$. Har bir $|x_i-p|/v_i$ qiymati $p$ siljiganda ko'pi bilan $|\Delta p|/v_i\le|\Delta p|$ ga o'zgaradi ($v_i\ge1$), shuning uchun vaqtdagi xatolik ham shu tartibda qoladi.

### Nega bu to'g'ri?

$f$ unimodal, $p^*$ — minimum nuqtasi bo'lsin. $f(m_1)<f(m_2)$ va $p^*>m_2$ deb faraz qilaylik. Unda $m_1<m_2<p^*$ — ikkala nuqta ham qat'iy kamayish qismida, demak $f(m_1)>f(m_2)$. Ziddiyat, shuning uchun $p^*\le m_2$. Xuddi shunday $f(m_1)>f(m_2)$ dan $p^*\ge m_1$ chiqadi. Tenglikda $m_1$ va $m_2$ bitta qat'iy monoton qismda yota olmaydi, demak $m_1\le p^*\le m_2$ va ikkala tanlov ham xavfsiz.

Endi $f$ nega unimodal? Har bir $g_i(p)=|x_i-p|/v_i$ — "V" harfi shaklidagi grafik. Bunday funksiya **qavariq (convex)**: grafikdagi ikki nuqtani tutashtiruvchi kesma grafikdan pastda emas, ya'ni $0\le\lambda\le1$ da $g_i(\lambda a+(1-\lambda)b)\le\lambda g_i(a)+(1-\lambda)g_i(b)$. O'ng tomon $\lambda f(a)+(1-\lambda)f(b)$ dan oshmaydi; $i$ bo'yicha maksimum olsak, $f$ ham qavariq ekani chiqadi. Qavariq funksiya avval kamayadi, keyin o'sadi, tekis qismi faqat eng pastda bo'lishi mumkin — bu holda ham yuqoridagi qoidalar kamida bitta minimum nuqtani saqlab qoladi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

// Hamma p nuqtaga yetib kelishi uchun kerak bo'ladigan vaqt.
double f(const vector<double>& x, const vector<double>& v, double p) {
    double t = 0;
    for (int i = 0; i < (int)x.size(); i++) t = max(t, fabs(x[i] - p) / v[i]);
    return t;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<double> x(n), v(n);
    for (int i = 0; i < n; i++) cin >> x[i];
    for (int i = 0; i < n; i++) cin >> v[i];

    double lo = *min_element(x.begin(), x.end());
    double hi = *max_element(x.begin(), x.end());
    for (int it = 0; it < 100; it++) {
        double m1 = lo + (hi - lo) / 3;
        double m2 = hi - (hi - lo) / 3;
        if (f(x, v, m1) < f(x, v, m2)) hi = m2;  // minimum m2 dan o'ngda emas
        else lo = m1;                            // minimum m1 dan chapda emas
    }

    cout << fixed << setprecision(9) << f(x, v, (lo + hi) / 2) << '\n';
    return 0;
}
```

- Chegaralar $lo=\min x_i$, $hi=\max x_i$: bu kesmadan tashqaridagi nuqtani kesmaga yaqinlashtirsak, har bir do'stgacha masofa kamayadi, demak minimum ichkarida.
- Har bir qadam `f` ni ikki marta chaqiradi: jami 200 ta chaqiruv, har biri $O(n)$.
- Oxirida nuqtani emas, vaqtni — $f$ ning qiymatini chiqaramiz.
- `double` yetarli: $x_i\le10^9$ butun sonlar `double` da aniq saqlanadi, javob esa $10^9$ dan oshmaydi.

## Misol

Namuna: $x=[1,6,10]$, $v=[2,1,3]$, boshida $lo=1$, $hi=10$. Qiymatlar 4 xonagacha yaxlitlangan:

| Qadam | `lo` | `hi` | $m_1$ | $m_2$ | $f(m_1)$ | $f(m_2)$ | O'zgarish |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 10 | 4 | 7 | 2 | 3 | `hi = m2` |
| 2 | 1 | 7 | 3 | 5 | 3 | 2 | `lo = m1` |
| 3 | 3 | 7 | 4,3333 | 5,6667 | 1,8889 | 2,3333 | `hi = m2` |
| 4 | 3 | 5,6667 | 3,8889 | 4,7778 | 2,1111 | 1,8889 | `lo = m1` |
| 5 | 3,8889 | 5,6667 | 4,4815 | 5,0741 | 1,8395 | 2,0370 | `hi = m2` |
| 6 | 3,8889 | 5,0741 | 4,2840 | 4,6790 | 1,9053 | 1,8395 | `lo = m1` |

Olti qadamdan keyin oraliq $[4{,}2840;\,5{,}0741]$, uzunligi $9\cdot(2/3)^6\approx0{,}79$, va $p^*=4{,}6$ uning ichida. Har qadamda minimum saqlanib qoldi: 3-qadamda $f(m_1)=1{,}8889$ kichikroq, shuning uchun o'ng qism tashlandi. 100 qadamdan keyin `lo` va `hi` deyarli ustma-ust tushadi va dastur $f(4{,}6)=1{,}8$ ni chiqaradi.

## Murakkablik

$K$ ta qadamning har birida $f$ ikki marta hisoblanadi. Umumiy vaqt **$O(K\cdot n)$**, bu yerda $K=\lceil\log_{3/2}(L/\varepsilon)\rceil$; xotira **$O(n)$**.

Bizda $K=100$, $n=10^5$: $2\cdot100\cdot10^5=2\cdot10^7$ ta amal. Xotira: $2\cdot10^5$ ta `double`, taxminan 1,6 MB. Oraliqni $10^{15}$ marta qisqartirish uchun ternar qidiruv $2\cdot85{,}2\approx170$ ta hisob qiladi, ikkilik qidiruv esa $\log_2 10^{15}\approx50$ ta. Shuning uchun monoton predikat topilsa, ikkilik qidiruv tezroq (pastdagi variantlarga qarang).

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish ma'lumotlari o'qilgan deb hisoblaymiz.

### Butun sonlarda: ustunlarni tenglashtirish

$n$ ta ($n\le10^5$) ustunning balandliklari $h_i$ ($0\le h_i\le10^9$). Ustunga bir birlik qo'shish $A$, olib tashlash $R$ turadi ($A,R\le10^4$). Hamma ustunni bir xil butun $H$ balandlikka keltirishning eng kam narxini toping. Har bir ustun narxi $H$ ga nisbatan "V" shaklida, yig'indisi qavariq — ternar qidiruv ishlaydi, lekin endi $H$ butun.

```cpp
// Hamma ustunlarni H balandlikka keltirish narxi.
long long cost(const vector<long long>& h, long long A, long long R, long long H) {
    long long s = 0;
    for (long long x : h) s += (x < H ? A * (H - x) : R * (x - H));
    return s;
}

long long lo = *min_element(h.begin(), h.end());
long long hi = *max_element(h.begin(), h.end());
while (hi - lo > 2) {
    long long m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
    if (cost(h, A, R, m1) < cost(h, A, R, m2)) hi = m2;
    else lo = m1;
}
long long ans = cost(h, A, R, lo);  // qolgan ko'pi bilan 3 ta nuqtani ko'rib chiqamiz
for (long long H = lo + 1; H <= hi; H++) ans = min(ans, cost(h, A, R, H));
```

$hi-lo\le2$ bo'lganda $(hi-lo)/3=0$, ya'ni $m_1=lo$, $m_2=hi$ va oraliq qisqarmay qoladi. Shuning uchun sikl shu yerda to'xtaydi va qolgan nuqtalar oddiy sikl bilan tekshiriladi. Masalan, $h=[1,2,4,8,9]$, $A=3$, $R=1$ uchun $H=2$, narx 18. Narx $10^5\cdot10^9\cdot10^4=10^{18}$ gacha yetadi, shuning uchun `long long`. $10^9$ oraliqda 50 ta qadam va jami 103 ta `cost` chaqiruvi bo'ladi.

### Ikkilik qidiruv: $f(x+1)-f(x)$ ishorasi

Butun sonlardagi unimodal yoki qavariq $f$ uchun "$f(x+1)\ge f(x)$ mi?" predikati monoton: minimumgacha "yo'q", undan keyin "ha". Birinchi "ha" — minimum nuqtasi. Bu "Ikkilik qidiruv asoslari" darsidagi shablonning aynan o'zi:

```cpp
long long lo = *min_element(h.begin(), h.end()) - 1;  // "yo'q" (xayoliy)
long long hi = *max_element(h.begin(), h.end());      // "ha": undan o'ngda narx kamaymaydi
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;
    if (cost(h, A, R, mid + 1) >= cost(h, A, R, mid)) hi = mid;
    else lo = mid;
}
// hi — eng arzon balandlik, javob cost(h, A, R, hi)
```

Har qadam oraliqni ikki baravar qisqartiradi va `cost` ni ikki marta chaqiradi: $10^9$ oraliqda taxminan 60 ta chaqiruv, ternar qidiruvdagi 103 ta o'rniga. Haqiqiy sonlarda ham shu g'oya ishlaydi, agar hosila $f'(x)$ ni formula bilan hisoblash mumkin bo'lsa: uning ishorasi bo'yicha ikkilik qidiruv qilinadi.

> [!TIP]
> Funksiya unimodal ekaniga ishonchingiz komil bo'lmasa, kichik kirishda uning qiymatlarini ketma-ket chop eting. "Avval kamayadi, keyin o'sadi" degan manzara ko'rinmasa, ternar qidiruv xato beradi.

### Javob bo'yicha ikkilik qidiruv bilan

Asosiy masalani "Javob bo'yicha ikkilik qidiruv" darsidagi usul bilan ham yechish mumkin. $T$ vaqtda $i$-do'st $[x_i-v_iT,\;x_i+v_iT]$ kesmadagi istalgan nuqtaga yetadi. Hamma uchrasha olishi — barcha kesmalarning umumiy nuqtasi borligi, ya'ni chap uchlarning eng kattasi o'ng uchlarning eng kichigidan oshmasligi:

```cpp
// T vaqtda hamma bitta nuqtaga yig'ila oladimi?
bool canMeet(const vector<double>& x, const vector<double>& v, double T) {
    double L = -1e18, R = 1e18;
    for (int i = 0; i < (int)x.size(); i++) {
        L = max(L, x[i] - v[i] * T);
        R = min(R, x[i] + v[i] * T);
    }
    return L <= R;
}
```

`canMeet` $T$ bo'yicha monoton. Chegaralar: $lo=0$ (hamma bir joyda tursa, javob 0 va `hi` unga yaqinlashadi), $hi=10^9$ (tezlik kamida 1, masofa $10^9$ dan kichik). Vaqt ham $O(100\cdot n)$. Monoton tekshiruv topilsa, ikkilik qidiruv odatda soddaroq; ternar qidiruv esa bunday tekshiruv bo'lmagan unimodal funksiyalar uchun kerak.

## Ko'p uchraydigan xatolar

### Ikkilik qidiruvdagi iteratsiyalar sonini ko'chirish

Ternar qidiruv oraliqni har qadamda faqat $1{,}5$ marta qisqartiradi. 60 qadamdan keyin $10^9$ uzunlik $10^9\cdot(2/3)^{60}\approx0{,}027$ bo'lib qoladi. Masalan, $x=[1,3,10^9]$, $v=[1,1,10^9]$ uchun to'g'ri javob 1, 60 qadamli dastur esa $1{,}0035$ chiqaradi. Qadamlar sonini $\log_{3/2}(L/\varepsilon)$ formula bilan hisoblang.

### Butun sonlarda `hi - lo > 1` sharti

$hi-lo=2$ bo'lsa, $m_1=lo$ va $m_2=hi$. $f(lo)<f(hi)$ bo'lganda `hi = m2` hech narsani o'zgartirmaydi va sikl cheksiz aylanadi. Butun ternar qidiruvni `hi - lo > 2` da to'xtatib, qolgan nuqtalarni qo'lda ko'rib chiqing.

### Unimodallikni isbotlamaslik

Funksiyada bir nechta **lokal minimum (local minimum)** — atrofidagi nuqtalardan past, lekin eng past bo'lishi shart bo'lmagan nuqta — bo'lsa, ternar qidiruv noto'g'risiga tushib qolishi mumkin. $f=[5,0,6,6,4,2,8]$ (indekslar 0 dan) uchun birinchi qadamda $m_1=2$, $m_2=4$, $f(2)=6>f(4)=4$, shuning uchun 0 qiymati turgan chap qism tashlanadi va javob 2 chiqadi. Qavariq funksiyalarning yig'indisi va maksimumi qavariq — unimodallikni isbotlashning eng qulay yo'li shu.

> [!WARNING]
> Funksiya o'zgarmay qoladigan tekis qism — **plato (plateau)** — faqat eng pastda bo'lsa xavfsiz. U yuqoriroqda bo'lsa, $f(m_1)=f(m_2)$ tengligi minimum qayerdaligini aytmaydi. $f=[3,1,7,7,7,7,7,7,9]$ uchun har qadamda $f(m_1)=f(m_2)=7$, qidiruv `lo` ni o'ngga suradi va 1 o'rniga 7 ni topadi. Bunday funksiyada hech qanday tenglik qoidasi yordam bermaydi.

## Xulosa

- Ternar qidiruv unimodal (avval qat'iy kamayadigan, keyin qat'iy o'sadigan) yoki qavariq funksiyaning minimumini topadi.
- $m_1=lo+(hi-lo)/3$, $m_2=hi-(hi-lo)/3$; $f(m_1)<f(m_2)$ bo'lsa `hi = m2`, aks holda `lo = m1`.
- Har qadam oraliqni $2/3$ ga ko'paytiradi: kerakli qadamlar $\lceil\log_{3/2}(L/\varepsilon)\rceil$, $10^9$ dan $10^{-6}$ gacha 86 ta.
- Butun sonlarda `hi - lo > 2` da to'xtab, qolgan nuqtalarni ko'rib chiqing yoki $f(x+1)-f(x)$ ishorasi bo'yicha ikkilik qidiruv qiling.
- Platolar va bir nechta lokal minimum ternar qidiruvni buzadi; unimodallikni isbotlang.

**Qachon kerak?** "Eng kam vaqt/masofa/narx" so'ralganda va javob bitta parametrga bog'liq, bu bog'liqlik esa avval kamayib, keyin o'ssa (ko'pincha qavariq funksiyalar yig'indisi yoki maksimumi). Keyingi darsda ikkilik qidiruvni ikkining darajalari bo'yicha sakrashlar ko'rinishida yozishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ternar qidiruv | Ternary search | Oraliqni ikki nuqta bilan uchga bo'lib, har qadamda bir qismini tashlaydigan usul. |
| Unimodal funksiya | Unimodal function | Bir nuqtagacha qat'iy kamayib, undan keyin qat'iy o'sadigan funksiya. |
| Qavariq funksiya | Convex function | Grafikdagi istalgan ikki nuqtani tutashtiruvchi kesma grafikdan pastda bo'lmagan funksiya. |
| Lokal minimum | Local minimum | Yaqin atrofidagi nuqtalardan kichik, lekin eng kichik bo'lishi shart bo'lmagan qiymat. |
| Plato | Plateau | Funksiya o'zgarmay qoladigan tekis qism. |

### O'zingizni tekshiring

1. $lo=0$, $hi=9$ bo'lsa, birinchi qadamda $m_1$ va $m_2$ qanday? Namunadagi $f$ uchun $f(2{,}5)$ ni hisoblang.
2. Oraliq uzunligi $10^6$, kerakli aniqlik $10^{-6}$. Ternar qidiruvga kamida nechta qadam kerak?
3. $f(x)=|x-3|+|x-10|$ funksiyasining $[0;20]$ dagi minimumini ternar qidiruv to'g'ri topadimi? Bu funksiyada plato bor-ku.
4. Butun sonlardagi ternar qidiruvda nega sikl `hi - lo > 2` bo'lganda to'xtaydi?
5. $f(x+1)-f(x)$ usulida `hi` ni nega $\max h_i$ deb olish mumkin?

<details>
<summary>Javoblarni ko'rish</summary>

1. $m_1=3$, $m_2=6$. $f(2{,}5)=\max(1{,}5/2;\,3{,}5/1;\,7{,}5/3)=\max(0{,}75;\,3{,}5;\,2{,}5)=3{,}5$.
2. $(3/2)^k\ge10^{12}$, $k\ge12\ln10/\ln1{,}5\approx68{,}1$ — 69 qadam.
3. Ha. Funksiya ikki "V" ning yig'indisi, demak qavariq. Uning platosi $[3;10]$ eng pastda (qiymati 7), qidiruv shu platodagi biror nuqtaga keladi va 7 ni topadi.
4. $hi-lo\le2$ da $(hi-lo)/3=0$, ya'ni $m_1=lo$, $m_2=hi$ — oraliq qisqarmaydi. Qolgan ko'pi bilan 3 ta nuqta oddiy sikl bilan tekshiriladi.
5. $H\ge\max h_i$ da hamma ustunga faqat qo'shiladi va har bir qo'shimcha birlik $nA\ge0$ turadi, ya'ni narx kamaymaydi. Demak, `cost(max + 1) >= cost(max)` — haqiqiy "ha".

</details>
