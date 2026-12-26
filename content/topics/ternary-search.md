---
summary: "Avval kamayib, keyin o'sadigan funksiyaning eng kichik qiymatini ternar qidiruv bilan haqiqiy va butun sonlarda topish."
prerequisites: [binary-search-real]
---

## Kirish

Bir ko'chada yashaydigan uch do'st kechqurun uchrashmoqchi. Biri piyoda, biri velosipedda, biri samokatda, tezliklari har xil. Uchrashuv joyi bir chetga yaqin bo'lsa, narigi chetdagi do'st uzoq yo'l bosadi. Joyni o'rtaga sursak, kutish vaqti avval qisqaradi, keyin esa yana uzayadi.

Bu darsda shunday "avval pastga, keyin yuqoriga" yuradigan funksiyaning eng past joyini topishni o'rganasiz.

## Muammo

Son o'qida $n$ ta do'st turibdi. $i$-do'st $x_i$ nuqtada, uning tezligi $v_i$, ya'ni bir birlik vaqtda ko'pi bilan $v_i$ masofa yuradi. Hamma bir vaqtda yo'lga chiqadi va bitta nuqtada uchrashadi. Uchrashuv nuqtasi istalgan haqiqiy son bo'lishi mumkin. Hamma yetib kelishi uchun eng kamida qancha vaqt kerak?

- **Kirish:** birinchi qatorda $n$, ikkinchi qatorda $x_1,\dots,x_n$, uchinchi qatorda $v_1,\dots,v_n$.
- **Chiqish:** eng kam vaqt. Absolyut yoki nisbiy xatolik $10^{-6}$ dan oshmasin.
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

$4{,}6$ nuqtada uchrashsak, do'stlar $3{,}6/2=1{,}8$, $1{,}4/1=1{,}4$ va $5{,}4/3=1{,}8$ vaqt yuradi. Eng sekin kelgani $1{,}8$ da yetadi.

Uchrashuv nuqtasi $p$ bo'lsa, kerakli vaqt — eng kech keladigan do'stning vaqti. Uni $f(p)$ deb belgilaymiz:

$$
f(p)=\max_{1\le i\le n}\frac{|x_i-p|}{v_i}
$$

Eng sodda usul — $p$ ni mayda qadam bilan surib, hamma nuqtani sinash:

```cpp
double best = 1e18;
for (double p = 1; p <= 1e9; p += 1e-6) best = min(best, f(p));
```

Bu $10^9/10^{-6}=10^{15}$ ta nuqta, har birida yana $n$ ta hisob. Vaqtga umuman sig'maydi.

Vaqt qayerga ketyapti? $f(8)=3{,}5$, $f(9)=4$, $f(10)=4{,}5$: qiymat oshib boryapti. O'ngga yurgan sari yomonlashishi ko'rinib turibdi, sodda usul esa u yerdagi hamma nuqtani baribir sinaydi.

## G'oya

### Ikki nuqtani solishtiramiz

Namunada bir necha nuqtadagi vaqtni hisoblaymiz:

| $p$ | $1$ | $3$ | $4$ | $5$ | $7$ | $10$ |
|---|---|---|---|---|---|---|
| $f(p)$ | $5$ | $3$ | $2$ | $2$ | $3$ | $4{,}5$ |

Vaqt avval kamayadi, keyin oshadi. Bitta nuqtaga qarab, eng past joy qaysi tomonda ekanini bilib bo'lmaydi: $f(3)=f(7)=3$, lekin u 3 dan o'ngda, 7 dan esa chapda. Shuning uchun ikkita nuqta olamiz. Ular $[1,10]$ oraliqni uchta teng qismga bo'ladi: 4 va 7.

![f(p) grafigi: 1 dan 4,6 gacha pasayadi, keyin 10 gacha ko'tariladi. m1 nuqtasi 4 da, m2 nuqtasi 7 da, 7 dan o'ngdagi qism tashlangan.](/topics/ternary-search/ternary-search-grafik.svg)

Ko'k nuqta — `m1`, u yerda vaqt 2. Binafsha nuqta — `m2`, u yerda vaqt 3. Yashil nuqta — biz izlayotgan eng past joy. Qizil, uzuq chiziqli qism tashlanadi. Nega?

`m2` da vaqt `m1` dagidan katta. Demak, bu ikki nuqta orasida funksiya allaqachon oshishni boshlagan. 7 dan o'ngda u faqat oshadi, eng past joy u yerda emas. `hi = 7` deb davom etamiz:

| № | $\mathtt{lo}$ | $\mathtt{hi}$ | $\mathtt{m1}$ | $\mathtt{m2}$ |
|---|---|---|---|---|
| 1 | $1$ | $10$ | $4$ | $7$ |
| 2 | $1$ | $7$ | $3$ | $5$ |
| 3 | $3$ | $7$ | $4{,}33$ | $5{,}67$ |
| 4 | $3$ | $5{,}67$ | $3{,}89$ | $4{,}78$ |

1. Vaqtlar 2 va 3. O'ng nuqta yomonroq: `hi = 7`.
2. Vaqtlar 3 va 2. Endi chap nuqta yomonroq: eng past joy 3 dan chapda emas, `lo = 3`.
3. $1{,}89$ va $2{,}33$: `hi = 5.67`.
4. $2{,}11$ va $1{,}89$: `lo = 3.89`.

To'rt qadamdan keyin $[3{,}89;\,5{,}67]$ oralig'i qoldi, $4{,}6$ uning ichida.

**Ikki nuqtadan yomonrog'i tomonidagi chet qismni tashlasak, eng past joy oraliqda qoladi.**

### Ternar qidiruv

Bir nuqtagacha faqat kamayib, undan keyin faqat o'sadigan funksiya **unimodal funksiya (unimodal function)** deyiladi. Uning eng past joyini oraliqni uchga bo'lib topish usuli — **ternar qidiruv (ternary search)**. "Ternar" — "uchlik" degani.

1. `lo` va `hi` ni eng past joy ular orasida bo'ladigan qilib tanlaymiz.
2. `m1 = lo + (hi - lo) / 3`, `m2 = hi - (hi - lo) / 3`.
3. $f(\mathtt{m1})<f(\mathtt{m2})$ bo'lsa, `hi = m2`, aks holda `lo = m1`.
4. 100 marta takrorlaymiz.

Eng katta qiymat kerak bo'lsa (funksiya avval o'sib, keyin kamaysa), solishtirish belgisini teskari qilamiz.

> [!NOTE]
> To'xtang va o'ylang: $f(\mathtt{m1})=f(\mathtt{m2})$ bo'lib qolsa, eng past joy qayerda? Qaysi chetni tashlash mumkin?

<details>
<summary>Javobni ko'rish</summary>

U `m1` bilan `m2` orasida: qiymat avval pasayib, keyin yana o'sha balandlikka qaytgan. Shuning uchun istalgan chetni tashlash mumkin. Bizning kodda `lo = m1` bajariladi.

</details>

### Nega bu to'g'ri?

Har qadamdan keyin eng past joy `lo` va `hi` orasida qoladi. 1-qadamda $f(4)<f(7)$ edi. Eng past joy 7 dan o'ngda bo'lganida, 4 ham, 7 ham pasayish qismida yotar va $f(4)>f(7)$ chiqar edi.

Bizning $f$ nega unimodal? Bitta do'stning vaqti $|x_i-p|/v_i$ — "V" harfi shaklidagi grafik. Bunday funksiya **qavariq (convex)** deyiladi: grafigidagi istalgan ikki nuqtani kesma bilan tutashtirsak, kesma grafikdan pastga tushmaydi. Qavariq funksiyalarning yig'indisi va maksimumi ham qavariq, $f$ esa "V" larning maksimumi. Qavariq funksiya avval kamayadi, keyin o'sadi, faqat eng pastida tekis joyi bo'lishi mumkin.

<details>
<summary>To'liq isbot</summary>

$p^*$ — minimum nuqtasi. $f(m_1)<f(m_2)$ va $p^*>m_2$ bo'lsin. Unda $m_1<m_2<p^*$ kamayish qismida, demak $f(m_1)>f(m_2)$ — ziddiyat. Shuning uchun $p^*\le m_2$. $f(m_1)>f(m_2)$ holi simmetrik. Tenglikda ikkala nuqta bitta qat'iy monoton qismda yotolmaydi, demak $m_1\le p^*\le m_2$.

Maksimum nega qavariq: $a$ va $b$ orasidagi $c$ nuqtada har bir $g_i(c)$ o'z kesmasidan baland emas. $g_i\le f$ bo'lgani uchun u kesma $f$ ning $a$ va $b$ ni tutashtirgan kesmasidan baland emas. Demak, $f(c)=\max g_i(c)$ ham undan oshmaydi.

</details>

## Amalga oshirish

Jadvaldagi `lo`, `hi`, `m1`, `m2` kodda ham shunday ataladi. `min_element` va `max_element` ni "Javob bo'yicha ikkilik qidiruv" darsida ko'rgan edik.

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
        if (f(x, v, m1) < f(x, v, m2)) hi = m2;  // eng past joy m2 dan o'ngda emas
        else lo = m1;                            // eng past joy m1 dan chapda emas
    }

    cout << fixed << setprecision(9) << f(x, v, (lo + hi) / 2) << '\n';
    return 0;
}
```

- Boshlang'ich chegaralar — chetdagi ikki do'st. Ulardan tashqarida uchrashish hammaga uzoqroq.
- Oxirida nuqtani emas, vaqtni chiqaramiz: `f` ning qiymati.
- `fabs` — kasr sonning mutlaq qiymati.

## Misol

Ikki do'st: $x=[1,82]$, tezliklari 1 ga teng. Bu safar birinchi qadamda vaqtlar teng chiqadi.

| № | $\mathtt{lo}$ | $\mathtt{hi}$ | $\mathtt{m1}$ | $\mathtt{m2}$ | Vaqtlar |
|---|---|---|---|---|---|
| 1 | $1$ | $82$ | $28$ | $55$ | $54$, $54$ |
| 2 | $28$ | $82$ | $46$ | $64$ | $45$, $63$ |
| 3 | $28$ | $64$ | $40$ | ? | ? |
| 4 | ? | ? | ? | ? | ? |

1. 28 da ikkinchi do'st $82-28=54$ vaqt yuradi. 55 da birinchisi $55-1=54$ vaqt yuradi. Teng, shuning uchun `lo = 28`.
2. 64 yomonroq: `hi = 64`.

Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur oxirida nima chiqaradi?

<details>
<summary>Tekshirish</summary>

3-qadam: `m2 = 52`, vaqtlar 42 va 51. 52 yomonroq: `hi = 52`.

4-qadam: `lo = 28`, `hi = 52`, `m1 = 36`, `m2 = 44`. Vaqtlar 46 va 43, demak `lo = 36`.

Do'stlar o'rtada, $41{,}5$ nuqtada uchrashadi. Dastur `40.500000000` ni chiqaradi.

</details>

## Murakkablik

Har bir iteratsiyada `f` ikki marta chaqiriladi, bitta chaqiruv — $n$ ta amal. Jami $2\cdot100\cdot10^5=2\cdot10^7$ ta amal.

Iteratsiya oraliqning uchdan ikki qismini qoldiradi. $10^9$ uzunlikdan $10^{-6}$ ga tushish uchun 86 ta iteratsiya kerak, 100 tasi zaxira bilan yetadi. Umuman, oraliq uzunligi $L$, aniqlik $\varepsilon$ bo'lsa, vaqt **$O(n\log(L/\varepsilon))$**, xotira $O(n)$.

Ikkilik qidiruvga bu yerda 50 ta iteratsiya yetar edi, chunki u oraliqni 2 baravar qisqartiradi. Ternar qidiruv esa atigi $1{,}5$ baravar.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, sonlar `long long`.

### Butun sonlarda: ustunlarni tenglashtirish

"$n$ ta ustunning balandligi $h_i$. Bitta ustunni 1 ga oshirish $A$, kamaytirish $R$ turadi. Hamma ustunni bir xil butun balandlikka eng arzon narxda keltiring."

Bitta ustunning narxi balandlik $H$ ga qarab "V" shaklida o'zgaradi. Yig'indi ham qavariq, demak ternar qidiruv ishlaydi:

```cpp
// Hamma ustunlarni H balandlikka keltirish narxi.
long long cost(const vector<long long>& h, long long A, long long R, long long H) {
    long long s = 0;
    for (long long x : h) {
        if (x < H) s += A * (H - x);
        else s += R * (x - H);
    }
    return s;
}

long long lo = *min_element(h.begin(), h.end());
long long hi = *max_element(h.begin(), h.end());
while (hi - lo > 2) {
    long long m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
    if (cost(h, A, R, m1) < cost(h, A, R, m2)) hi = m2;
    else lo = m1;
}
long long ans = cost(h, A, R, lo);  // qolgan ko'pi bilan 3 ta balandlik
for (long long H = lo + 1; H <= hi; H++) ans = min(ans, cost(h, A, R, H));
```

$h=[1,2,4,8,9]$, $A=3$, $R=1$ da eng yaxshi balandlik 2, narx 18.

### Ikkilik qidiruv: $f(x+1)-f(x)$ ishorasi

"Xuddi shu masala, lekin `cost` ni kamroq chaqiring."

Qo'shni ikki balandlikni solishtiramiz: "$H+1$ ga o'tish foydasizmi?" Qavariq funksiyada javoblar avval "yo'q", keyin "ha". Birinchi "ha" — eng arzon balandlik:

```cpp
long long lo = *min_element(h.begin(), h.end()) - 1;  // "yo'q"
long long hi = *max_element(h.begin(), h.end());      // "ha"
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;
    if (cost(h, A, R, mid + 1) >= cost(h, A, R, mid)) hi = mid;
    else lo = mid;
}
// javob — cost(h, A, R, hi)
```

Oraliq $10^9$ bo'lsa, taxminan 60 ta chaqiruv kerak, ternar qidiruvda esa 103 ta.

### Avval almashtirish, keyin qidiruv

"Sonlarni shunday o'zgartiringki, har keyingisi oldingisidan aynan 1 ga katta bo'lsin. Oshirish $A$, kamaytirish $R$ turadi."

Bu yerda ternar qidiruv — yechimning ikkinchi qadami. $i$-sondan $i$ ni ayirsak, talab "hamma son teng bo'lsin" ga aylanadi:

```cpp
for (int i = 0; i < n; i++) h[i] -= i;
// endi birinchi variantdagi qidiruv
```

$h=[3,1,4]$, $A=R=1$ da ayirishdan keyin $[3,0,2]$ chiqadi. Hammasini 2 ga tenglaymiz, narx 3. Natija: $2,3,4$.

## Ko'p uchraydigan xatolar

### Kam iteratsiya qilish

Ikkilik qidiruvga 60 ta iteratsiya yetgan joyda ternar qidiruvga yetmaydi. $x=[1,3,10^9]$, $v=[1,1,10^9]$ da javob 1, 60 iteratsiyali dastur esa $1{,}0035$ chiqaradi. Tuzatish: 100 ta iteratsiya.

### Butun sonlarda `hi - lo > 1` sharti

$hi-lo=2$ bo'lsa, `(hi - lo) / 3` nolga teng. Unda `m1 = lo`, `m2 = hi` va oraliq qisqarmaydi. Masalan, $h=[1,3]$ da sikl cheksiz aylanadi. Tuzatish: `hi - lo > 2`, qolgan balandliklarni oddiy sikl bilan ko'ring.

### Bir nechta pasayishi bor funksiya

Yaqin atrofidagi hamma nuqtadan past joy **lokal minimum (local minimum)** deyiladi. Ular bir nechta bo'lsa, qidiruv noto'g'risiga tushishi mumkin. $f(0),\dots,f(6)$ lar $5,0,6,6,4,2,8$ bo'lsin. Birinchi qadamda $f(2)=6$ va $f(4)=4$ solishtiriladi, chap qism 0 bilan birga tashlanadi. 0 o'rniga 2 chiqadi. Tuzatish: funksiya "V" larning yig'indisi yoki maksimumi ekanini ko'rsating.

### Yaxlitlangan funksiya va tekis joylar

> [!WARNING]
> Funksiya o'zgarmay turadigan tekis qism **plato (plateau)** deyiladi. U eng pastda bo'lsa, zararsiz. Yuqorida bo'lsa, $f(\mathtt{m1})=f(\mathtt{m2})$ tengligi aldaydi.
>
> Misol: $f(x)=x+\lceil81/(x+1)\rceil$, $x$ — butun, $0\le x\le81$. $\lceil\ \rceil$ — yuqoriga yaxlitlash. Eng kichik qiymat $f(8)=17$. Qidiruv $[7,13]$ oralig'iga kelganda $f(9)=f(11)=18$ chiqadi, `lo = 9` bo'ladi va 8 tashlanadi. Dastur 17 o'rniga 18 chiqaradi. $f(x+1)-f(x)$ usuli ham bu yerda 18 beradi.
>
> Tuzatish: yaxlitlashni oxiriga qoldiring. `m1` va `m2` ni yaxlitlanmagan $x+81/(x+1)$ bo'yicha, `double` da solishtiring: u qavariq va tekis joyi yo'q. Oxirgi 3 ta nomzodda esa yaxlitlangan qiymatni hisoblab, eng kichigini oling.

## Xulosa

- Ternar qidiruv avval kamayib, keyin o'sadigan funksiyaning eng kichik qiymatini topadi.
- $f(\mathtt{m1})<f(\mathtt{m2})$ bo'lsa `hi = m2`, aks holda `lo = m1`.
- Haqiqiy sonlarda 100 ta iteratsiya, butun sonlarda `hi - lo > 2` sharti va oxirgi nomzodlarni ko'rish.
- "V" shaklidagi funksiyalarning yig'indisi va maksimumi qavariq, ularda usul ishlaydi.
- Yaxlitlash plato hosil qiladi: avval qidiring, keyin yaxlitlang.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "eng kam vaqt yoki masofa", bitta nuqtani tanlash kerak | $f(p)$ ni yozing, unimodalmi, qarang |
| "hammasini bir xil qiymatga eng arzon keltiring" | butun sonlarda ternar qidiruv |
| `cost` qimmat, $x$ butun | $f(x+1)-f(x)$ bo'yicha ikkilik qidiruv |
| "har keyingisi oldingisidan 1 ga katta bo'lsin" | $i$ ni ayirib, tenglashtirishga keltiring |
| $n\le10^5$, sodda usul hamma nuqtani sinaydi | $200\cdot n$ amal sig'adi |

**Ishlamaydi:** funksiyada bir nechta lokal minimum yoki yuqorida plato bo'lsa. $\lceil d/(x+1)\rceil$ kabi yaxlitlashlar aynan shunday plato beradi. Yaxlitlanmagan ko'rinishiga o'ting.

**Adashtirmang:** monoton "ha/yo'q" tekshiruvi topilsa, "Haqiqiy sonlarda ikkilik qidiruv" tezroq. Do'stlar masalasida ham bor: "$T$ vaqtda hamma uchrasha oladimi?"

Keyingi darsda ikkilik qidiruvni `mid` siz, ikkining darajalari bilan sakrab bajaramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ternar qidiruv | Ternary search | Oraliqni ikki nuqta bilan uchga bo'lib, har qadamda bir chetini tashlash usuli. |
| Unimodal funksiya | Unimodal function | Bir nuqtagacha faqat kamayib, undan keyin faqat o'sadigan funksiya. |
| Qavariq funksiya | Convex function | Grafigidagi ikki nuqtani tutashtirgan kesma undan pastga tushmaydigan funksiya. |
| Lokal minimum | Local minimum | Yaqin atrofidagi nuqtalardan past, lekin eng past bo'lishi shart bo'lmagan joy. |
| Plato | Plateau | Funksiya o'zgarmay turadigan tekis qism. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: `lo = 0`, `hi = 9` bo'lsa, `m1` va `m2` nechaga teng? Namunadagi $f$ uchun $f(2{,}5)$ ni toping.
2. Bu yerda shu usul ishlaydimi? $f(x)=|x-3|+|x-10|$. 3 dan 10 gacha u o'zgarmaydi.
3. Xato qayerda? Eng *katta* qiymat kerak, kodda esa `if (f(m1) < f(m2)) hi = m2;` yozilgan.
4. Butun sonlarda sikl tugagach, nega faqat `cost(lo)` ni chiqarish yetmaydi?
5. $f(x)=x+\lceil d/(x+1)\rceil$ ni qanday qilib xavfsiz qidiramiz?

<details>
<summary>Javoblarni ko'rish</summary>

1. 3 va 6. $f(2{,}5)$ — $0{,}75$; $3{,}5$; $2{,}5$ ning eng kattasi, ya'ni $3{,}5$.
2. Ishlaydi. Bu ikki "V" ning yig'indisi, demak qavariq. Plato eng pastda, qidiruv uning biror nuqtasiga keladi va 7 ni topadi.
3. Qidiruv eng katta qiymat turgan qismni tashlab yuboradi. Belgi teskari bo'lishi kerak: `f(m1) > f(m2)`.
4. 3 tagacha balandlik qoladi. Eng arzoni ularning istalgan biri bo'lishi mumkin.
5. `m1` va `m2` ni yaxlitlanmagan $x+d/(x+1)$ bo'yicha solishtiramiz, oxirgi nomzodlarda yaxlitlaymiz.

</details>
