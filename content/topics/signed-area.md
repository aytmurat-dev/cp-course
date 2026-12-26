---
summary: "Vektor ko'paytma: uchburchakning ishorali yuzi, burilish yo'nalishi (orientatsiya) va ko'pburchak yuzi butun sonlarda."
prerequisites: [geometry-basics]
---

## Kirish

Navigator "100 metrdan keyin chapga buriling" deydi. Buning uchun u yo'lning keyingi nuqtasi chap tomondami yoki o'ng tomondami — bilishi kerak. Fermer esa uchburchak shaklidagi dalasining uch burchagini GPS bilan o'lchab, yuzini topmoqchi.

Ikkala savolga bitta formula javob beradi. Bu darsda uchburchak yuzini va burilish yo'nalishini faqat butun sonlarda topishni o'rganasiz.

## Muammo

$A$, $B$, $C$ nuqtalar berilgan. $A\to B\to C$ yo'li $B$ da chapga burilsa, uchlar **soat miliga teskari (counterclockwise, CCW)** aylanadi. O'ngga burilsa — **soat mili bo'yicha (clockwise, CW)**. Uchala nuqta bitta to'g'ri chiziqda bo'lsa, ular **bir chiziqda yotuvchi (collinear)** deyiladi.

$q$ ta so'rov beriladi. Har birida burilish yo'nalishini va $ABC$ uchburchak yuzini chiqaring.

- **Kirish:** birinchi qatorda $q$, keyingi $q$ ta qatorda oltita butun son: $x_A\ y_A\ x_B\ y_B\ x_C\ y_C$.
- **Chiqish:** har bir so'rovga `CCW`, `CW` yoki `COLLINEAR` so'zi va yuz. Yuz butun bo'lsa, butun son, aks holda `.5` bilan.
- **Cheklovlar:** $1\le q\le10^5$, $|x|,|y|\le10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4
0 0 4 0 0 3
0 0 0 3 4 0
0 0 3 1 1 2
-1 -1 1 1 3 3
```

Chiqish:

```text
CCW 6
CW 6
CCW 2.5
COLLINEAR 0
```

Birinchi ikki so'rovda uchburchak bitta, faqat aylanish yo'nalishi teskari. To'rtinchisida nuqtalar bitta chiziqda.

Sodda usul — maktabdagi Geron formulasi: uchta tomonni ildiz bilan topamiz, keyin $S=\sqrt{p(p-a)(p-b)(p-c)}$. Amallar kam: $10^5$ ta so'rovga bir necha million. Lekin $(0,0)$, $(1,1)$, $(3,3)$ nuqtalarda `double` 0 o'rniga taxminan $1{,}2\cdot10^{-7}$ beradi. Dastur nuqtalar bir chiziqda ekanini sezmaydi.

Xato qayerdan kelyapti? Ildizlar yaxlitlanadi. Bundan tashqari, tomonlar uzunligi burilish chapgami yoki o'nggami — aytmaydi. "Asosiy geometriya" darsidagi kabi ildizsiz formula kerak.

## G'oya

### Yuzni qirqib topamiz

Uchinchi so'rovni qo'lda yechamiz: $A=(0,0)$, $B=(3,1)$, $C=(1,2)$. Uchburchakni to'g'ri to'rtburchak ichiga olamiz va ortiqcha burchaklarini qirqib tashlaymiz.

![A(0,0), B(3,1), C(1,2) uchburchagi 3 ga 2 to'rtburchak ichida. Ortiqcha uchburchaklar yuzi 1.5, 1 va 1, ichkaridagisi 2.5.](/topics/signed-area/signed-area-yuz.svg)

Ko'k qism — bizning uchburchak, qizil qismlar — qirqiladigan uchta to'g'ri burchakli uchburchak. To'rtburchak yuzi $3\cdot2=6$. Qizil yuzlar $\frac{3\cdot1}2=1{,}5$, $\frac{2\cdot1}2=1$ va $\frac{1\cdot2}2=1$. Qoldi $6-3{,}5=2{,}5$.

Kasr chiqmasligi uchun yuzni ikkilantiramiz: 5. Endi bu sonni $\vec u=\vec{AB}$ va $\vec v=\vec{AC}$ koordinatalaridan qidiramiz. Bu safar "o'zinikiga" emas, "ko'ndalangiga" ko'paytiramiz va ayiramiz:

| № | $\vec u$ | $\vec v$ | $u_xv_y-u_yv_x$ |
|---|---|---|---|
| 1 | $(4,0)$ | $(0,3)$ | $12-0=12$ |
| 2 | $(0,3)$ | $(4,0)$ | $0-12=-12$ |
| 3 | $(3,1)$ | $(1,2)$ | $6-1=5$ |
| 4 | $(2,2)$ | $(4,4)$ | $8-8=0$ |

1. Birinchi uchburchak yuzi 6, ikkilangani 12. Mos keldi.
2. Uchburchak o'sha, lekin aylanish teskari. Son ham teskari ishorali.
3. $6-1=5$: qirqib topgan sonimiz.
4. Nuqtalar bir chiziqda, yuz 0.

**Farqning kattaligi — ikkilangan yuz, ishorasi esa — burilish yo'nalishi.**

### Vektor ko'paytma va ishorali yuz

Bu farq **vektor ko'paytma (cross product)** deyiladi:

$$
\vec u\times\vec v=u_xv_y-u_yv_x
$$

Uchlik uchun u $2S$ deb yoziladi: $2S=\vec{AB}\times\vec{AC}=(B-A)\times(C-A)$. $S$ — **ishorali yuz (signed area)**: chapga burilishda musbat, o'ngga burilishda manfiy. CCW, CW yoki bir chiziqda ekani uchlikning **orientatsiyasi (orientation)** deyiladi.

![Chapda AB dan AC ga burilish soat miliga teskari, son +12. O'ngda soat mili bo'yicha, son -12.](/topics/signed-area/signed-area-burilish.svg)

Ko'k vektor — $\vec{AB}$, binafsha — $\vec{AC}$, yoy — ko'kdan binafshaga burilish.

1. $\vec{AB}$ va $\vec{AC}$ ni topamiz.
2. $2S=\vec{AB}\times\vec{AC}$ ni hisoblaymiz.
3. Ishorasidan orientatsiyani aytamiz: $2S>0$ — `CCW`, $2S<0$ — `CW`, $2S=0$ — `COLLINEAR`.
4. Yuz — $|2S|/2$. $|2S|$ toq bo'lsa, `.5` chiqadi.

> [!NOTE]
> To'xtang va o'ylang: uchlarni $B$, $C$, $A$ tartibida bersak, $2S$ o'zgaradimi? $A$, $C$, $B$ tartibida-chi?

<details>
<summary>Javobni ko'rish</summary>

$B,C,A$ da aylanish yo'nalishi o'sha, son ham o'zgarmaydi. Uchinchi so'rovda $(C-B)\times(A-B)=(-2,1)\times(-3,-1)=2+3=5$. $A,C,B$ da esa ikki uch o'rin almashadi va yo'nalish teskari bo'ladi: $-5$.

</details>

Demak, ishora uchlar qaysi tartibda berilganiga bog'liq, yuz esa bog'liq emas.

> [!TIP] Ishorani eslab qolish
> $x$ o'qidan $y$ o'qiga chapga burilamiz: $(1,0)\times(0,1)=1$, musbat. Formulani yozib bo'lgach, shu ikki vektorda tekshiring. Manfiy chiqsa, ko'paytuvchilar o'rni almashib qolgan.

### Nega bu to'g'ri?

Rasmdagi qirqishni harflar bilan bajaramiz: $\vec u=(a,b)$, $\vec v=(c,d)$. To'rtburchak yuzi $ad$. Ikkilangan qizil yuzlar $ab$, $cd$ va $(a-c)(d-b)$. Ayirsak:

$$
2ad-ab-cd-(a-c)(d-b)
$$

Qavslarni ochsak, $ad-bc$ qoladi. Bu — vektor ko'paytmaning o'zi: $3\cdot2-1\cdot1=5$. Uchburchak boshqacha tursa ham, natija shunday chiqadi, buni quyidagi isbot ko'rsatadi.

<details>
<summary>To'liq isbot</summary>

**Yuz.** Qavslarni ochib tekshiriladi: $(\vec u\times\vec v)^2+(\vec u\cdot\vec v)^2=|\vec u|^2|\vec v|^2$. "Asosiy geometriya" darsidan $\vec u\cdot\vec v=|\vec u||\vec v|\cos\theta$. Demak, $|\vec u\times\vec v|=|\vec u||\vec v|\sin\theta$. Bu — asos $|\vec u|$ ning balandlik $|\vec v|\sin\theta$ ga ko'paytmasi, ya'ni ikkilangan uchburchak yuzi.

**Ishora.** $\vec u$ ni soat miliga teskari $90^\circ$ ga buramiz: $\vec w=(-u_y,u_x)$. U $\vec u$ dan chapga qaraydi va $\vec w\cdot\vec v=u_xv_y-u_yv_x=\vec u\times\vec v$. Skalyar ko'paytma musbat bo'lsa, $\vec v$ bilan $\vec w$ orasidagi burchak o'tkir, ya'ni $\vec v$ ham chap tomonda.

</details>

## Amalga oshirish

`struct P` — "Asosiy geometriya" darsidagining o'zi, endi uning `cross` funksiyasi ishga tushadi. Kodda `s2` — ikkilangan ishorali yuz $2S$.

```cpp
#include <bits/stdc++.h>
using namespace std;

struct P {
    long long x, y;
    P operator+(const P& o) const { return {x + o.x, y + o.y}; }
    P operator-(const P& o) const { return {x - o.x, y - o.y}; }
    long long dot(const P& o) const { return x * o.x + y * o.y; }
    long long cross(const P& o) const { return x * o.y - y * o.x; }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    cin >> q;
    while (q--) {
        P a, b, c;
        cin >> a.x >> a.y >> b.x >> b.y >> c.x >> c.y;

        long long s2 = (b - a).cross(c - a);
        if (s2 > 0) cout << "CCW ";
        else if (s2 < 0) cout << "CW ";
        else cout << "COLLINEAR ";

        long long s = llabs(s2);  // long long uchun mutlaq qiymat
        cout << s / 2;
        if (s % 2 == 1) cout << ".5";
        cout << '\n';
    }
    return 0;
}
```

- Vektor koordinatalari $2\cdot10^9$ gacha, `s2` esa $8\cdot10^{18}$ dan oshmaydi: `long long` ga sig'adi.
- Yuz 2 ga faqat chiqarishda bo'linadi. Kasr son umuman ishlatilmaydi.
- `s2` butun, shuning uchun yuz doim butun yoki yarim butun: boshqa kasr chiqmaydi.

## Misol

Boshqa to'rtta so'rov: $(1,1),(5,2),(2,4)$; $(0,0),(1,3),(5,1)$; $(-1,2),(3,-1),(1,3)$; $(2,3),(2,3),(5,1)$.

| № | $\vec{AB}$ | $\vec{AC}$ | `s2` | Javob |
|---|---|---|---|---|
| 1 | $(4,1)$ | $(1,3)$ | $11$ | `CCW 5.5` |
| 2 | $(1,3)$ | $(5,1)$ | $-14$ | `CW 7` |
| 3 | $(4,-3)$ | $(2,1)$ | ? | ? |
| 4 | ? | ? | ? | ? |

1-qatorda $4\cdot3-1\cdot1=11$. Son toq, shuning uchun `5` dan keyin `.5` chiqadi.

Buni qirqib ham tekshiramiz. $4\times3$ to'rtburchak yuzi 12. Ortiqcha uchburchaklar yuzi $\frac{4\cdot1}2=2$, $\frac{1\cdot3}2=1{,}5$ va $\frac{3\cdot2}2=3$. Qoladi $12-6{,}5=5{,}5$ — formula bilan bir xil.

2-qatorda $1\cdot1-3\cdot5=-14$: manfiy, demak o'ngga burilish, yuz esa 7.

Oxirgi ikki qatorni o'zingiz to'ldiring. 4-so'rovda $A$ va $B$ ustma-ust: dastur nima deydi?

<details>
<summary>Tekshirish</summary>

3-qator: $4\cdot1-(-3)\cdot2=4+6=10$, javob `CCW 5`.

4-qator: $\vec{AB}=(0,0)$, $\vec{AC}=(3,-2)$, `s2 = 0`, javob `COLLINEAR 0`. Ikki nuqta orqali doim to'g'ri chiziq o'tadi, shuning uchun bu to'g'ri.

</details>

## Murakkablik

Har bir so'rovga 4 ta ayirish, 2 ta ko'paytirish va yana 1 ta ayirish ketadi. Bu $O(1)$, jami vaqt **$O(q)$**: $q=10^5$ da taxminan $7\cdot10^5$ ta amal. Geron formulasi ham $O(1)$ edi, lekin u to'rtta ildiz oladi, xato qiladi va yo'nalishni aytmaydi.

So'rovlar saqlanmaydi, qo'shimcha xotira **$O(1)$**.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `struct P` e'lon qilingan, nuqtalar o'qilgan.

### Ko'pburchak yuzi: Gauss formulasi

"Ko'pburchakning $n$ ta uchi aylanib chiqish tartibida berilgan, tomonlari kesishmaydi. Yuzini toping."

![Beshburchak: p0(0,0), p1(4,0), p2(4,4), p3(2,1), p4(0,4). Yuqori tomoni ichkariga o'yilgan.](/topics/signed-area/signed-area-gauss.svg)

Har bir tomon koordinata boshi bilan uchburchak hosil qiladi. Ularning ikkilangan ishorali yuzlarini qo'shamiz. Ko'pburchakdan tashqaridagi bo'laklar bir marta musbat, bir marta manfiy qo'shilib, qisqarib ketadi. Bu — **Gauss formulasi (shoelace formula)**.

```cpp
long long s2 = 0;
for (int i = 0; i < n; i++) s2 += p[i].cross(p[(i + 1) % n]);
// yuz = |s2| / 2; s2 > 0 — uchlar soat miliga teskari berilgan
```

Rasmda $0+16-4+8+0=20$, yuz 10. Tekshiramiz: $4\times4$ kvadratdan yuzi 6 bo'lgan uchburchak o'yilgan, $16-6=10$. `% n` oxirgi uchni birinchisi bilan tutashtiradi. Yig'indi `long long` ga sig'ishi uchun koordinatalar kichikroq bo'lishi kerak: $10^6$ gacha bo'lsa, xavfsiz.

### Nuqta to'g'ri chiziqqa nisbatan

"$A$ dan $B$ ga daryo oqadi. $P$ uy uning chap qirg'og'idami yoki o'ng?"

Bu asosiy masalaning o'zi, $C$ o'rnida $P$ turadi:

```cpp
long long s = (b - a).cross(p - a);
if (s > 0) cout << "LEFT\n";
else if (s < 0) cout << "RIGHT\n";
else cout << "TOUCH\n";  // chiziq ustida
```

$A=(0,0)$, $B=(4,2)$ da $(1,3)$ — `LEFT`, $(3,0)$ — `RIGHT`, $(6,3)$ — `TOUCH`. $P$ dan chiziqqacha masofa so'ralsa, u $|s|/|AB|$: ikkilangan yuzni asosga bo'lamiz.

### Nuqta kesmada yotadimi?

"$P$ nuqta $A$ va $B$ ni tutashtirgan yo'lning ustidami?"

Vektor ko'paytma — bu yerda faqat birinchi qadam: $P$ chiziq ustida bo'lishi kerak. Ikkinchi shart — $P$ uchlar orasida. Unda $\vec{PA}$ va $\vec{PB}$ qarama-qarshi tomonga qaraydi, skalyar ko'paytma musbat bo'lmaydi:

```cpp
bool onSegment(P a, P b, P p) {
    return (b - a).cross(p - a) == 0 && (a - p).dot(b - p) <= 0;
}
```

$A=(0,0)$, $B=(4,2)$ da $(2,1)$ — ha. $(6,3)$ chiziqda, lekin $(-6,-3)\cdot(-2,-1)=15>0$ — yo'q. $P=B$ da ko'paytma 0: uchlar ham kesmaga kiradi.

## Ko'p uchraydigan xatolar

### Ko'paytuvchilar tartibini almashtirish

`(c - a).cross(b - a)` yozilsa, hamma `CCW` va `CW` almashib qoladi. Yuz esa to'g'ri chiqadi, shuning uchun xato sezilmaydi. Qarshi misol: $(0,0),(1,0),(0,1)$ — `CCW` o'rniga `CW`. Tuzatish: avval $\vec{AB}$, keyin $\vec{AC}$.

### Yuzni erta 2 ga bo'lish

`long long area = s2 / 2;` uchinchi so'rovda 2.5 o'rniga 2 beradi. Tuzatish: `s2` ni oxirigacha saqlang, 2 ga faqat chiqarishda bo'ling.

### Gauss formulasida har bir hadning modulini olish

"Yuz manfiy bo'lmaydi" deb `llabs` sikl ichiga yozilsa, o'yiqlar qo'shilib ketadi. Rasmdagi beshburchakda 20 o'rniga 28 chiqadi. Tuzatish: modul faqat oxirida, butun yig'indidan olinadi.

### Vektor ko'paytmani `double` da hisoblash

> [!WARNING]
> Kichik sonlarda hammasi to'g'ri, kattalarida esa oxirgi raqamlar yo'qoladi. Qarshi misol: $\vec u=(999\,999\,999;\,10^9)$, $\vec v=(999\,999\,998;\,999\,999\,999)$. Aniq javob 1, `double` da esa 0 chiqadi va dastur `CCW` o'rniga `COLLINEAR` deydi. Tuzatish: `long long`.

## Xulosa

- Vektor ko'paytma: $\vec u\times\vec v=u_xv_y-u_yv_x$, butun son.
- $2S=(B-A)\times(C-A)$: kattaligi — ikkilangan yuz, ishorasi — burilish yo'nalishi.
- Musbat — chapga (CCW), manfiy — o'ngga (CW), nol — bir chiziqda.
- Ko'pburchak yuzi — ketma-ket uchlar vektor ko'paytmalarining yig'indisi, hadlar ishorasi bilan.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "uchburchak yuzi", "nuqtalar bir chiziqdami?" | $2S=(B-A)\times(C-A)$ |
| "chapga yoki o'ngga buriladi?" | $2S$ ning ishorasi |
| "ko'pburchak yuzini toping" | Gauss formulasi |
| "chiziqning qaysi tomonida?", "bir tomondami?" | ishoralarni solishtirish |
| "nuqta kesma ustidami?" | `onSegment` |

**Ishlamaydi:** burchak o'tkirmi yoki o'tmasmi degan savolda. $(1,0)$ bilan $(1,1)$ da ham, $(1,0)$ bilan $(-1,1)$ da ham vektor ko'paytma 1, burchaklar esa $45^\circ$ va $135^\circ$. Bu "Asosiy geometriya" darsidagi skalyar ko'paytmaning ishi. O'zini o'zi kesib o'tadigan ko'pburchakda Gauss formulasi ham yaroqsiz.

**Adashtirmang:** skalyar ko'paytma — "perpendikulyarmi, oldindami?", vektor ko'paytma — "bir chiziqdami, qaysi tomonda?".

Keyingi darsda shu ishoralar yordamida kesmalar kesishishini aniqlaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Vektor ko'paytma | Cross product | $u_xv_y-u_yv_x$; kattaligi ikkilangan uchburchak yuziga teng. |
| Ishorali yuz | Signed area | Aylanish yo'nalishiga qarab musbat yoki manfiy olinadigan yuz. |
| Orientatsiya | Orientation | Uchlikning holati: CCW, CW yoki bir chiziqda. |
| Soat miliga teskari | Counterclockwise (CCW) | Chapga burilish, ishorali yuz musbat. |
| Soat mili bo'yicha | Clockwise (CW) | O'ngga burilish, ishorali yuz manfiy. |
| Bir chiziqda yotuvchi | Collinear | Bitta to'g'ri chiziqdagi nuqtalar, ishorali yuz nol. |
| Gauss formulasi | Shoelace formula | Ko'pburchak yuzini uchlar vektor ko'paytmalari yig'indisidan topish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $A=(2,1)$, $B=(6,3)$, $C=(3,5)$. $2S$, orientatsiya va yuz qanday?
2. $(0,0)$, $(0,2)$, $(2,2)$, $(2,0)$ uchun Gauss formulasi nima beradi? Uchlar qaysi yo'nalishda berilgan?
3. Bu yerda shu usul ishlaydimi? "Ikki nuqta devorning bir tomonidami?" "Uchburchakning burchagi $90^\circ$ mi?"
4. Xato qayerda? Yuz `cout << llabs(s2) / 2.0` bilan chiqarilgan, koordinatalar $10^9$ gacha.
5. Nega uchlari butun koordinatali uchburchak yuzi $\frac13$ bo'la olmaydi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $(4,2)\times(1,4)=16-2=14$, `CCW`, yuz 7.
2. $0-4-4+0=-8$: yuz 4, uchlar soat mili bo'yicha berilgan.
3. Birinchisiga ha: ikkala ishora bir xilmi — solishtiramiz. Ikkinchisiga skalyar ko'paytma kerak.
4. `2.0` ga bo'lish `double` ga o'tkazadi: katta yuz yaxlitlanadi va `3e+18` kabi ko'rinishda chiqadi. Butun bo'lib, `.5` ni alohida chiqaring.
5. $2S$ butun son, demak yuz butun yoki yarim butun bo'ladi.

</details>
