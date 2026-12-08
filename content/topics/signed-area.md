---
summary: "Vektor ko'paytma: uchburchakning ishorali yuzi, burilish yo'nalishi (orientatsiya) va ko'pburchak yuzi butun sonlarda."
prerequisites: [geometry-basics]
---

## Kirish

Navigator "100 metrdan keyin chapga buriling" deydi. Buning uchun u yo'lning keyingi nuqtasi hozirgi yo'nalishga nisbatan chapdami yoki o'ngdami — aniqlashi kerak. Fermer esa uchburchak shaklidagi dalasining uchta burchagini GPS bilan o'lchab, maydonini bilmoqchi. Ikkala savolga ham bitta formula javob beradi. Bu darsda vektor ko'paytma yordamida uchburchak yuzini butun sonlarda aniq hisoblashni, uchta nuqta chapga, o'ngga burilishini yoki bitta to'g'ri chiziqda yotishini aniqlashni o'rganasiz.

## Muammo

$A$, $B$, $C$ nuqtalar berilgan. $A\to B\to C$ yo'li $B$ da chapga burilsa, uchlar **soat miliga teskari (counterclockwise, CCW)** aylanadi; o'ngga burilsa — **soat mili bo'yicha (clockwise, CW)**. Uchala nuqta bitta to'g'ri chiziqda yotsa, ular **bir chiziqda yotuvchi (collinear)** deyiladi. Shu uch holatdan qaysi biri yuz berishi uchlik **orientatsiyasi (orientation)** deyiladi.

$q$ ta so'rov berilgan. Har birida uchta nuqta uchun orientatsiyani va $ABC$ uchburchak yuzini chiqaring.

- **Kirish:** birinchi qatorda $q$, keyingi $q$ ta qatorning har birida oltita butun son $x_A\ y_A\ x_B\ y_B\ x_C\ y_C$.
- **Chiqish:** har bir so'rovga alohida qatorda `CCW`, `CW` yoki `COLLINEAR` so'zi va yuz. Yuz butun bo'lsa, butun son, aks holda `.5` bilan chiqariladi.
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

Birinchi ikki so'rovda bitta uchburchak ikki xil yo'nalishda aylanib chiqilgan: yuz bir xil, yo'nalish teskari. Uchinchisining yuzi $2{,}5$ — butun son emas. To'rtinchi so'rovdagi nuqtalar $y=x$ to'g'ri chizig'ida yotadi.

Maktabdagi Geron formulasi $S=\sqrt{p(p-a)(p-b)(p-c)}$ tomonlarni bilishni talab qiladi, tomonlar esa ildiz orqali topiladi. To'rtinchi so'rovga o'xshash $(0,0)$, $(1,1)$, $(3,3)$ nuqtalar uchun `double` dagi Geron formulasi $0$ o'rniga taxminan $1{,}2\cdot10^{-7}$ beradi va nuqtalar bir chiziqda emas degan xulosa chiqadi. Bundan tashqari, Geron formulasi yo'nalish haqida hech narsa aytmaydi. "Asosiy geometriya" darsidagi kabi, bizga faqat butun sonlarda ishlaydigan formula kerak.

## G'oya

### Parallelogramm yuzi

Bitta nuqtadan chiqqan $\vec u$ va $\vec v$ vektorlari parallelogramm hosil qiladi. Eng sodda holatni olaylik: $\vec u=(a,0)$ gorizontal, $\vec v=(b,c)$. Asos $a$ ga, balandlik $c$ ga teng, yuz esa $ac$. Umumiy holat uchun **vektor ko'paytma (cross product)** ni kiritamiz:

$$
\vec u\times\vec v=u_xv_y-u_yv_x.
$$

Sodda holatda $a\cdot c-0\cdot b=ac$ — aynan parallelogramm yuzi. Umuman, $|\vec u\times\vec v|$ har doim $\vec u$ va $\vec v$ ga qurilgan parallelogramm yuziga teng; buni pastda isbotlaymiz. Masalan, $(3,1)\times(1,2)=3\cdot2-1\cdot1=5$.

### Ishora — burilish yo'nalishi

Ko'paytuvchilar o'rnini almashtirsak, ishora o'zgaradi: $\vec v\times\vec u=-(\vec u\times\vec v)$. Shuning uchun ishora yuzdan tashqari yana bir ma'lumot beradi — $\vec v$ vektori $\vec u$ ga nisbatan qaysi tomonda turganini:

| $\vec u\times\vec v$ | $\vec v$ ning holati | Misol |
|---|---|---|
| $>0$ | $\vec u$ dan chapda (CCW) | $(1,0)\times(0,1)=1$ |
| $=0$ | $\vec u$ bilan bir chiziqda | $(1,1)\times(2,2)=0$ |
| $<0$ | $\vec u$ dan o'ngda (CW) | $(0,1)\times(1,0)=-1$ |

$x$ o'qidan $y$ o'qiga soat miliga teskari $90^\circ$ burilib o'tiladi, shuning uchun $(1,0)\times(0,1)$ musbat.

### Uchburchak va orientatsiya

$ABC$ uchburchak — $\vec{AB}$ va $\vec{AC}$ ga qurilgan parallelogrammning yarmi. Shuning uchun

$$
S_{ABC}=\frac12\,\vec{AB}\times\vec{AC}=\frac12\,(B-A)\times(C-A).
$$

Bu son **ishorali yuz (signed area)** deyiladi: $A\to B\to C$ soat miliga teskari bo'lsa musbat, soat mili bo'yicha bo'lsa manfiy, nuqtalar bir chiziqda bo'lsa nol. Demak, orientatsiya — shu sonning ishorasi, yuz esa uning moduli.

**Ikkilangan yuz $2S=(B-A)\times(C-A)$ — butun son.** Uni butunligicha saqlaymiz va faqat chiqarishda 2 ga bo'lamiz: juft bo'lsa butun javob, toq bo'lsa `.5` qo'shiladi. Bundan muhim xulosa: butun koordinatali uchburchak yuzi doim butun yoki yarim butun son.

> [!NOTE]
> To'xtang va o'ylang: uchlarni $B$, $C$, $A$ tartibida bersak, $2S$ o'zgaradimi? $A$, $C$, $B$ tartibida-chi?

Siklik siljitishda aylanish yo'nalishi saqlanadi, shuning uchun $2S$ o'zgarmaydi: uchinchi so'rovda $(C-B)\times(A-B)=(-2,1)\times(-3,-1)=2+3=5$. Ikki uchning o'rni almashsa, yo'nalish teskari bo'ladi va $2S$ ishorasini o'zgartiradi — birinchi va ikkinchi so'rovlardagi $12$ va $-12$ kabi. Qavslarni ochib tekshirish mumkin: $(B-A)\times(C-A)=A\times B+B\times C+C\times A$ — bu ifoda siklik siljitishda o'zgarmaydi.

### Nega bu to'g'ri?

**Yuz.** Qavslarni ochib, quyidagi tenglikni tekshirish oson:

$$
(\vec u\times\vec v)^2+(\vec u\cdot\vec v)^2=(u_x^2+u_y^2)(v_x^2+v_y^2)=|\vec u|^2|\vec v|^2.
$$

"Asosiy geometriya" darsidan $\vec u\cdot\vec v=|\vec u|\,|\vec v|\cos\theta$. Uni qo'ysak, $(\vec u\times\vec v)^2=|\vec u|^2|\vec v|^2(1-\cos^2\theta)$, ya'ni $|\vec u\times\vec v|=|\vec u|\cdot|\vec v|\sin\theta$. Bu asos $|\vec u|$ ning balandlik $|\vec v|\sin\theta$ ga ko'paytmasi, ya'ni parallelogramm yuzi.

**Ishora.** $\vec u$ ni soat miliga teskari $90^\circ$ ga burasak, $\vec u^{\perp}=(-u_y,u_x)$ hosil bo'ladi: masalan, $(1,0)$ vektori $(0,1)$ ga o'tadi. Endi $\vec u^{\perp}\cdot\vec v=-u_yv_x+u_xv_y=\vec u\times\vec v$. $\vec u^{\perp}$ vektori $\vec u$ dan chapga qaraydi. Oldingi darsdagi jadvalga ko'ra, $\vec u\times\vec v>0$ bo'lishi $\vec u^{\perp}$ va $\vec v$ orasidagi burchak o'tkir bo'lishini, ya'ni $\vec v$ ning $\vec u$ dan chap tomonda turishini bildiradi. Nol esa $\vec v\perp\vec u^{\perp}$, ya'ni $\vec v$ ning $\vec u$ bilan bir chiziqda yotishini bildiradi.

## Amalga oshirish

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

        long long s2 = (b - a).cross(c - a);   // ikkilangan ishorali yuz
        if (s2 > 0) cout << "CCW ";
        else if (s2 < 0) cout << "CW ";
        else cout << "COLLINEAR ";

        long long s = llabs(s2);
        cout << s / 2 << (s % 2 == 1 ? ".5" : "") << '\n';
    }
    return 0;
}
```

- `struct P` — "Asosiy geometriya" darsidagining aynan o'zi. Endi uning `cross` metodi ishga tushdi.
- Vektor koordinatalari $2\cdot10^9$ gacha, ikki ko'paytmaning ayirmasi esa $8\cdot10^{18}$ gacha — `long long` ga sig'adi. `llabs(s2)` ham xavfsiz: $|s2|\le8\cdot10^{18}$.
- Bo'lish faqat chiqarishda: `s / 2` butun qismini, `s % 2` esa `.5` kerakligini beradi. Haqiqiy son umuman ishlatilmaydi.
- $(B-A)\times(C-A)$ tartibi muhim: teskari tartib CCW va CW ni almashtirib qo'yadi.

## Misol

Namunadagi to'rtta so'rov:

| № | $B-A$ | $C-A$ | $2S=(B-A)\times(C-A)$ | Orientatsiya | Yuz |
|---|---|---|---|---|---|
| 1 | $(4,0)$ | $(0,3)$ | $4\cdot3-0\cdot0=12$ | `CCW` | 6 |
| 2 | $(0,3)$ | $(4,0)$ | $0\cdot0-3\cdot4=-12$ | `CW` | 6 |
| 3 | $(3,1)$ | $(1,2)$ | $3\cdot2-1\cdot1=5$ | `CCW` | 2.5 |
| 4 | $(2,2)$ | $(4,4)$ | $2\cdot4-2\cdot4=0$ | `COLLINEAR` | 0 |

Birinchi uchburchak — katetlari 4 va 3 bo'lgan to'g'ri burchakli uchburchak, yuzi $\frac12\cdot4\cdot3=6$: formula maktab usuli bilan mos keldi. Uchinchi so'rovda $s=5$ toq, shuning uchun `2` va `.5` chiqariladi.

## Murakkablik

Har bir so'rovda 4 ta ayirish (ikki vektor), 2 ta ko'paytirish va 1 ta ayirish bajariladi — $O(1)$. Jami **$O(q)$**: $q=10^5$ da taxminan $7\cdot10^5$ ta sodda amal. So'rovlar saqlanmaydi, qo'shimcha xotira **$O(1)$**.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `struct P` e'lon qilingan, nuqtalar esa o'qib olingan deb hisoblaymiz.

### Ko'pburchak yuzi: Gauss formulasi

$n$ ta uchi aylanib chiqish tartibida berilgan, tomonlari o'zaro kesishmaydigan ko'pburchak yuzi **Gauss formulasi (shoelace formula)** bilan topiladi:

$$
2S=\sum_{i=0}^{n-1}p_i\times p_{i+1},\qquad p_n=p_0.
$$

Bu yerda har bir $p_i$ koordinata boshidan chiqqan vektor sifatida olinadi. Har bir had — $O$, $p_i$, $p_{i+1}$ uchburchagining ikkilangan ishorali yuzi. Ko'pburchakdan tashqaridagi bo'laklar bir marta musbat, bir marta manfiy ishora bilan qo'shilib, qisqarib ketadi. Uchburchak uchun bu yuqorida ko'rgan $A\times B+B\times C+C\times A$ ifodasining o'zi.

```cpp
long long s2 = 0;
for (int i = 0; i < n; i++) s2 += p[i].cross(p[(i + 1) % n]);
// s2 > 0 — uchlar soat miliga teskari berilgan; yuz = |s2| / 2
```

$(0,0)$, $(4,0)$, $(4,4)$, $(2,1)$, $(0,4)$ — "o'yiq" beshburchak. Hadlar: $0$, $16$, $4-8=-4$, $8$, $0$; yig'indi $20$, yuz $10$. Tekshiruv: $4\times4$ kvadratdan yuzi $6$ bo'lgan uchburchak o'yib olingan, $16-6=10$. Vaqt $O(n)$. Koordinatalar $|x|,|y|\le10^6$ va $n\le10^5$ bo'lsa, har bir had $2\cdot10^{12}$ dan, yig'indi $2\cdot10^{17}$ dan oshmaydi.

### Nuqta to'g'ri chiziqqa nisbatan

$A$ dan $B$ ga yo'nalgan to'g'ri chiziq va $P$ nuqta berilgan. $P$ chiziqdan chapdami, o'ngdami yoki chiziq ustidami? Bu asosiy masalaning o'zi, faqat $C$ o'rnida $P$:

```cpp
long long s = (b - a).cross(p - a);
cout << (s > 0 ? "LEFT" : s < 0 ? "RIGHT" : "TOUCH") << '\n';
```

$A=(0,0)$, $B=(4,2)$ uchun $(1,3)$ — `LEFT`, $(3,0)$ — `RIGHT`, $(6,3)$ — `TOUCH`. Ikki nuqta chiziqning bir tomonida yotishi uchun ularning ishoralari bir xil bo'lishi kerak — keyingi darsda kesmalar kesishishi shunga quriladi.

> [!TIP]
> Nuqtadan chiziqqacha masofa ham shu sondan chiqadi: parallelogramm yuzi $|s|$, asosi $|AB|$, demak balandlik $h=|s|/|AB|$. Ildiz faqat oxirida kerak: `fabsl((long double)s) / sqrtl((b - a).dot(b - a))`. $A=(0,0)$, $B=(4,3)$, $P=(4,-2)$ uchun $s=-20$, $|AB|=5$, $h=4$.

### Nuqta kesmada yotadimi?

$P$ nuqta $AB$ kesmada yotishi uchun ikki shart kerak: u $AB$ to'g'ri chizig'ida yotadi ($\vec{AB}\times\vec{AP}=0$) va $A$ bilan $B$ orasida turadi. Ikkinchi shartni oldingi darsdagi skalyar ko'paytma beradi: $P$ kesma ichida bo'lsa, $\vec{PA}$ va $\vec{PB}$ qarama-qarshi tomonga qaraydi, ya'ni $\vec{PA}\cdot\vec{PB}\le0$.

```cpp
bool onSegment(P a, P b, P p) {
    return (b - a).cross(p - a) == 0 && (a - p).dot(b - p) <= 0;
}
```

$A=(0,0)$, $B=(4,2)$: $P=(2,1)$ uchun ikkala shart bajariladi ($\vec{PA}\cdot\vec{PB}=-4-1=-5$); $P=(6,3)$ chiziqda, lekin $(-6,-3)\cdot(-2,-1)=15>0$ — kesmadan tashqarida; $P=B$ da skalyar ko'paytma 0 — uchi ham kesmaga tegishli. Funksiya $A=B$ bo'lganda ham to'g'ri ishlaydi: unda $\vec{PA}\cdot\vec{PB}=|PA|^2\le0$ faqat $P=A$ da. Vaqt $O(1)$.

## Ko'p uchraydigan xatolar

### Yuzni darhol 2 ga bo'lish

`long long area = s2 / 2;` uchinchi so'rovda `2.5` o'rniga `2` beradi. Manfiy son bilan yana ham chalkash: C++ da `-5 / 2 == -2`. Ikkilangan yuzni oxirigacha butun saqlang, bo'lishni faqat chiqarishda bajaring.

### Ko'paytuvchilar tartibini adashtirish

`(c - a).cross(b - a)` — bu $-2S$: barcha `CCW` va `CW` javoblar almashib qoladi, yuz esa to'g'ri chiqadi, shuning uchun xato sezilmay qolishi mumkin. Formulani $(0,0)$, $(1,0)$, $(0,1)$ da tekshiring: bu uchlik soat miliga teskari, $2S=1$ chiqishi kerak.

### Vektor ko'paytmani `double` da hisoblash

$\vec u=(999\,999\,999;\,10^9)$, $\vec v=(999\,999\,998;\,999\,999\,999)$ uchun aniq javob $\vec u\times\vec v=1$. `double` da esa ikkala ko'paytma $10^{18}$ atrofida va $2^{53}\approx9\cdot10^{15}$ dan katta, oxirgi raqamlari yo'qoladi — natija $0$ chiqadi. Burilish chapga bo'lsa ham, dastur `COLLINEAR` deydi.

### Gauss formulasida xatolar

Ikki xato ko'p uchraydi: yopuvchi had $p_{n-1}\times p_0$ ni unutish va har bir hadning modulini olish. Hadlar ishorasi bilan qo'shilishi shart — "o'yiq" beshburchakdagi $-4$ ana shunday had. Modul faqat oxirida, butun yig'indidan olinadi.

> [!WARNING]
> Koordinatalar haqiqiy son bo'lsa, `s2 == 0` tekshiruvi yaroqsiz: uni `fabsl(s2) < EPS` bilan almashtiring. Vektor ko'paytma ikki uzunlikning ko'paytmasi, shuning uchun eps ham koordinatalar kvadrati miqyosida tanlanadi. Masalan, $|x|,|y|\le10^3$ bo'lsa, $|2S|\le8\cdot10^6$ va `long double` da $10^{-9}$ eps odatda yetarli.

## Xulosa

- $\vec u\times\vec v=u_xv_y-u_yv_x$: moduli — parallelogramm yuzi, ishorasi — $\vec v$ ning $\vec u$ ga nisbatan tomoni.
- $2S_{ABC}=(B-A)\times(C-A)$ — butun son; yuz $|2S|/2$, butun yoki yarim butun.
- Orientatsiya: $2S>0$ — CCW, $2S<0$ — CW, $2S=0$ — bir chiziqda.
- Ko'pburchak yuzi: $2S=\sum p_i\times p_{i+1}$, hadlar ishorasi bilan qo'shiladi.
- $P$ kesmada: $\vec{AB}\times\vec{AP}=0$ va $\vec{PA}\cdot\vec{PB}\le0$.

**Qachon kerak?** "Chapga yoki o'ngga buriladi?", "yuzni toping", "nuqtalar bir chiziqda yotadimi?", "ko'pburchak yuzi", "nuqta chiziqning qaysi tomonida?" kabi savollarda. Keyingi darsda orientatsiya testi yordamida kesmalar kesishishini, nuqtaning ko'pburchak ichida yotishini va qavariq qobiqni topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Vektor ko'paytma | Cross product | $u_xv_y-u_yv_x$; moduli parallelogramm yuziga teng. |
| Ishorali yuz | Signed area | Aylanish yo'nalishiga qarab musbat yoki manfiy olinadigan yuz. |
| Orientatsiya | Orientation | Uchta nuqtaning CCW, CW yoki bir chiziqda yotish holati. |
| Soat miliga teskari | Counterclockwise (CCW) | Chapga burilish; ishorali yuz musbat. |
| Soat mili bo'yicha | Clockwise (CW) | O'ngga burilish; ishorali yuz manfiy. |
| Bir chiziqda yotuvchi | Collinear | Bitta to'g'ri chiziqda yotgan nuqtalar; ishorali yuz nol. |
| Gauss formulasi | Shoelace formula | Ko'pburchak yuzi: $2S=\sum p_i\times p_{i+1}$. |

### O'zingizni tekshiring

1. $A=(1,1)$, $B=(5,2)$, $C=(2,4)$. $2S$ ni, orientatsiyani va yuzni toping.
2. Nega butun koordinatali uchburchakning yuzi $\frac13$ ga teng bo'la olmaydi?
3. Nega uchala uchi butun koordinatali teng tomonli uchburchak mavjud emas? (Ishora: tomon kvadrati $d$ butun, teng tomonli uchburchak yuzi $\frac{\sqrt3}{4}d$.)
4. $s2=-5$ bo'lsa, `s2 / 2` nima qaytaradi? To'g'ri yuz qancha?
5. $(0,0)$, $(0,2)$, $(2,2)$, $(2,0)$ ko'pburchagi uchun Gauss formulasi qanday $2S$ beradi? Uchlar qaysi yo'nalishda berilgan?

<details>
<summary>Javoblarni ko'rish</summary>

1. $B-A=(4,1)$, $C-A=(1,3)$, $2S=4\cdot3-1\cdot1=11$. Orientatsiya `CCW`, yuz $5{,}5$.
2. $2S$ butun son, shuning uchun yuz $k/2$ ko'rinishida bo'ladi. $\frac13$ bunday ko'rinishga ega emas.
3. Unda $2S$ butun bo'lishi kerak, lekin $2S=\frac{\sqrt3}{2}d$ va $d>0$ butun bo'lganda bu son irratsional.
4. C++ da bo'lish nol tomonga yaxlitlanadi, shuning uchun `-2`. To'g'ri yuz $|{-5}|/2=2{,}5$.
5. Hadlar: $0$, $0\cdot2-2\cdot2=-4$, $2\cdot0-2\cdot2=-4$, $0$; $2S=-8$, yuz 4. Ishora manfiy — uchlar soat mili bo'yicha berilgan.

</details>
