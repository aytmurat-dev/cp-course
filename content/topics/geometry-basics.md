---
summary: "Nuqta va vektorlar, masofa kvadrati va skalyar ko'paytma: uchburchak burchaklarini butun sonlarda aniq topish."
prerequisites: [brute-force]
---

## Kirish

Quruvchilar poydevor burchagini "3–4–5" qoidasi bilan tekshiradi: bir devor bo'ylab 3 metr, ikkinchisi bo'ylab 4 metr o'lchanadi. Belgilar orasi aynan 5 metr chiqsa, burchak to'g'ri, chunki $3^2+4^2=5^2$. Kompyuterda nuqtalar koordinatalar bilan beriladi va bu tekshiruvni bir zumda bajarish mumkin. Lekin `sqrt` ishlatilsa, $\sqrt2\cdot\sqrt2$ ham 2 ga teng chiqmay qolishi mumkin. Bu darsda nuqta va vektorlarni kodda ifodalashni hamda masofa kvadrati va skalyar ko'paytma yordamida burchaklarni faqat butun sonlarda, xatosiz solishtirishni o'rganasiz.

## Muammo

Tekislikdagi **nuqta (point)** ikkita butun koordinata $(x,y)$ bilan beriladi. Uchburchakning hamma burchaklari $90^\circ$ dan kichik bo'lsa, u **o'tkir burchakli (acute)**, bitta burchagi aynan $90^\circ$ bo'lsa — **to'g'ri burchakli (right)**, bitta burchagi $90^\circ$ dan katta bo'lsa — **o'tmas burchakli (obtuse)** deyiladi.

$t$ ta uchburchak berilgan. Har birining turini aniqlang.

- **Kirish:** birinchi qatorda $t$, keyingi $t$ ta qatorning har birida oltita butun son $x_A\ y_A\ x_B\ y_B\ x_C\ y_C$ — uchburchak uchlari.
- **Chiqish:** har bir uchburchak uchun alohida qatorda `ACUTE`, `RIGHT` yoki `OBTUSE`.
- **Cheklovlar:** $1\le t\le10^5$, barcha koordinatalar $|x|,|y|\le10^9$; har bir uchburchakning uchta uchi bitta to'g'ri chiziqda yotmaydi.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4
0 0 4 0 0 3
0 0 1 1 2 0
0 0 5 0 2 4
0 0 6 0 1 1
```

Chiqish:

```text
RIGHT
RIGHT
ACUTE
OBTUSE
```

Birinchisi — "3–4–5" uchburchagi, to'g'ri burchak $(0,0)$ uchida. Ikkinchisida to'g'ri burchak $(1,1)$ uchida, to'rtinchisida esa $(1,1)$ uchidagi burchak o'tmas.

Maktabdagi usul: tomon uzunliklarini $\sqrt{(x_B-x_A)^2+(y_B-y_A)^2}$ formulasi bilan topib, eng katta tomon $c$ uchun $a^2+b^2$ ni $c^2$ bilan solishtirish. Har bir uchburchakka bir necha o'nta amal, jami bir necha million — tezlik muammo emas. Muammo aniqlikda. Ikkinchi uchburchakda $a=b=\sqrt2$, $c=2$. `double` da $\sqrt2\cdot\sqrt2=2{,}0000000000000004$, demak $a^2+b^2=4{,}0000000000000009>4=c^2$ va dastur `ACUTE` deb xato javob beradi. Kosinuslar teoremasidan `acos` bilan burchakni topsak, $89{,}99999999999998\ldots^\circ$ chiqadi — yana xato. Bizga ildizsiz, faqat butun sonlarda ishlaydigan tekshiruv kerak.

## G'oya

### Nuqta va vektor

$A$ nuqtadan $B$ nuqtaga yo'nalgan "o'q" **vektor (vector)** deyiladi va $\vec{AB}$ deb yoziladi. Uning koordinatalari — oxiri minus boshi:

$$
\vec{AB}=B-A=(x_B-x_A,\;y_B-y_A).
$$

Masalan, $A=(1,1)$, $B=(4,5)$ bo'lsa, $\vec{AB}=(3,4)$: o'ngga 3, yuqoriga 4 qadam. Vektor ham ikkita son bilan saqlanadi, shuning uchun kodda nuqta va vektor uchun bitta tur ishlatamiz. Nuqtaga vektor qo'shilsa, nuqta suriladi: $A+\vec{AB}=B$.

Vektor uzunligi Pifagor teoremasidan: $|\vec{AB}|=\sqrt{3^2+4^2}=5$. Lekin ko'p masalada ildizning o'zi kerak emas. Uzunliklar manfiy emas, shuning uchun $|AB|<|CD|\iff|AB|^2<|CD|^2$. **Masofa kvadrati (squared distance)** $|AB|^2=(x_B-x_A)^2+(y_B-y_A)^2$ esa butun son va aniq hisoblanadi.

### Skalyar ko'paytma

Ikki vektorning **skalyar ko'paytmasi (dot product)** — mos koordinatalar ko'paytmalari yig'indisi:

$$
\vec u\cdot\vec v=u_xv_x+u_yv_y=|\vec u|\,|\vec v|\cos\theta,
$$

bunda $\theta$ — vektorlar orasidagi burchak. Ikkinchi tenglikni pastda isbotlaymiz. Uzunliklar musbat, shuning uchun ko'paytmaning ishorasi faqat $\cos\theta$ ga bog'liq:

| $\vec u\cdot\vec v$ | $\theta$ | Burchak |
|---|---|---|
| $>0$ | $0^\circ\le\theta<90^\circ$ | o'tkir |
| $=0$ | $\theta=90^\circ$ | to'g'ri |
| $<0$ | $90^\circ<\theta\le180^\circ$ | o'tmas |

Masalan, $(3,4)\cdot(-4,3)=-12+12=0$ — bu vektorlar perpendikulyar. Vektorni o'ziga ko'paytirsak, masofa kvadrati chiqadi: $\vec u\cdot\vec u=u_x^2+u_y^2=|\vec u|^2$.

### Uchburchakka qo'llash

$A$ uchidagi burchak — $A$ dan chiqqan $\vec{AB}$ va $\vec{AC}$ vektorlari orasidagi burchak. Har bir uch uchun bitta skalyar ko'paytma olamiz:

$$
d_A=\vec{AB}\cdot\vec{AC},\qquad d_B=\vec{BA}\cdot\vec{BC},\qquad d_C=\vec{CA}\cdot\vec{CB}.
$$

Uchburchak burchaklari yig'indisi $180^\circ$, shuning uchun ko'pi bilan bitta burchak $90^\circ$ yoki undan katta. Demak, birorta $d$ nolga teng bo'lsa — `RIGHT`, birortasi manfiy bo'lsa — `OBTUSE`, aks holda `ACUTE`. Ikkinchi uchburchakda $d_B=(-1,-1)\cdot(1,-1)=-1+1=0$: hech qanday ildizsiz, aniq nol.

> [!NOTE]
> To'xtang va o'ylang: "uchta uch bitta to'g'ri chiziqda yotmaydi" kafolati bo'lmasa, dastur $(0,0)$, $(1,0)$, $(2,0)$ uchun nima chiqaradi?

$d_A=(1,0)\cdot(2,0)=2$, $d_B=(-1,0)\cdot(1,0)=-1$, $d_C=(-2,0)\cdot(-1,0)=2$. $B$ dagi "burchak" $180^\circ$, dastur `OBTUSE` deydi. Ikki uch ustma-ust tushsa, vektorlardan biri nol va dastur `RIGHT` deydi. Bunday **buzilgan uchburchak (degenerate triangle)** ni skalyar ko'paytma bilan ajratib bo'lmaydi — buning uchun keyingi darsdagi vektor ko'paytma kerak.

### Butun sonlar va `long double`

Geometriyada aniqlik — alohida mavzu. Uchta qoidaga amal qiling:

1. **Kirish butun bo'lsa, butun sonlarda qoling.** Ayirish, ko'paytirish va qo'shish natijasi aniq. `sqrt`, bo'lish va trigonometriya faqat javobni chiqarishda, eng oxirida kerak bo'lsin.
2. **Qiymatlar chegarasini baholang.** $|x|\le10^9$ bo'lsa, vektor koordinatalari $2\cdot10^9$ gacha, ularning ko'paytmasi $4\cdot10^{18}$ gacha, skalyar ko'paytma esa $8\cdot10^{18}$ gacha yetadi. Bu `long long` chegarasidan (taxminan $9{,}22\cdot10^{18}$) kichik.
3. **Haqiqiy son muqarrar bo'lsa, `long double` va eps ishlating.** `double` taxminan 15–16 ta, odatdagi x86 kompyuterdagi GCC ning `long double` i esa 18–19 ta o'nli raqamni saqlaydi. Lekin `long double` da ham $\sqrt2\cdot\sqrt2=1{,}99999999999999999989$. Shuning uchun $a=b$ o'rniga $|a-b|<\varepsilon$, $a<b$ o'rniga $a<b-\varepsilon$ tekshiriladi. Bu kichik son **epsilon (eps)** deyiladi. U yig'ilgan yaxlitlash xatosidan katta, lekin ma'noli farqlardan kichik bo'lishi kerak; qiymatlar $10^4$ atrofida bo'lsa, odatda $10^{-9}$ mos keladi.

### Nega bu to'g'ri?

$\vec u=\vec{AB}$, $\vec v=\vec{AC}$ bo'lsin. Unda $\vec{BC}=C-B=\vec v-\vec u$. Koordinatalarda qavslarni ochamiz:

$$
|BC|^2=(v_x-u_x)^2+(v_y-u_y)^2=|\vec u|^2+|\vec v|^2-2\,\vec u\cdot\vec v.
$$

Demak, $2d_A=|AB|^2+|AC|^2-|BC|^2$. Maktabdagi kosinuslar teoremasi esa $|BC|^2=|AB|^2+|AC|^2-2\,|AB|\,|AC|\cos A$ deydi. Ikkalasini solishtirsak, $d_A=|AB|\,|AC|\cos A$ chiqadi. Shunday qilib, $d_A$ ning ishorasi — "3–4–5" tekshiruvining o'zi: $|AB|^2+|AC|^2$ ni $|BC|^2$ bilan solishtirish. Faqat u ildizsiz va ikki baravar kichik son bilan bajariladi.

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

    int t;
    cin >> t;
    while (t--) {
        P a, b, c;
        cin >> a.x >> a.y >> b.x >> b.y >> c.x >> c.y;

        // Har bir uchdagi burchak: shu uchdan chiqqan ikki vektorning skalyar ko'paytmasi.
        long long dA = (b - a).dot(c - a);
        long long dB = (a - b).dot(c - b);
        long long dC = (a - c).dot(b - c);

        if (dA == 0 || dB == 0 || dC == 0) cout << "RIGHT\n";
        else if (dA < 0 || dB < 0 || dC < 0) cout << "OBTUSE\n";
        else cout << "ACUTE\n";
    }
    return 0;
}
```

- `struct P` ham nuqtani, ham vektorni saqlaydi: `b - a` — bu $\vec{AB}$. `+` bu dasturda ishlatilmaydi, `cross` esa keyingi darsning mavzusi. Struktura shu ko'rinishda keyingi ikki darsda ham o'zgarmaydi.
- Koordinatalar `long long`: vektor koordinatalari $2\cdot10^9$ gacha, ko'paytmalar $4\cdot10^{18}$ gacha. `int` ga $2\cdot10^9$ zo'rg'a sig'adi, ko'paytma esa sig'maydi.
- `(b - a).dot(c - a)` da ikkala vektor ham $A$ dan chiqadi — burchak aynan shu uchda o'lchanadi.
- Cheklovga ko'ra ko'pi bilan bitta $d$ musbat emas, shuning uchun ikki tekshiruvning tartibi muhim emas.

## Misol

Namunadagi to'rtta uchburchak uchun barcha skalyar ko'paytmalar:

| № | $d_A=\vec{AB}\cdot\vec{AC}$ | $d_B=\vec{BA}\cdot\vec{BC}$ | $d_C=\vec{CA}\cdot\vec{CB}$ | Javob |
|---|---|---|---|---|
| 1 | $(4,0)\cdot(0,3)=0$ | $(-4,0)\cdot(-4,3)=16$ | $(0,-3)\cdot(4,-3)=9$ | `RIGHT` |
| 2 | $(1,1)\cdot(2,0)=2$ | $(-1,-1)\cdot(1,-1)=0$ | $(-2,0)\cdot(-1,1)=2$ | `RIGHT` |
| 3 | $(5,0)\cdot(2,4)=10$ | $(-5,0)\cdot(-3,4)=15$ | $(-2,-4)\cdot(3,-4)=10$ | `ACUTE` |
| 4 | $(6,0)\cdot(1,1)=6$ | $(-6,0)\cdot(-5,1)=30$ | $(-1,-1)\cdot(5,-1)=-4$ | `OBTUSE` |

To'rtinchi uchburchakda isbotdagi tenglikni tekshiramiz: $|CA|^2=2$, $|CB|^2=26$, $|AB|^2=36$, va $2d_C=2+26-36=-8$. Qo'lda tekshirish uchun yana bir qulay belgi: uchta tenglikni qo'shsak, $d_A+d_B+d_C=\frac12\left(|AB|^2+|BC|^2+|CA|^2\right)$ chiqadi. To'rtinchi qatorda $6+30-4=32=\frac12(36+26+2)$.

## Murakkablik

Har bir uchburchakka 6 ta vektor ayirmasi (12 ta ayirish), 6 ta ko'paytirish va 3 ta qo'shish kerak. Bu $O(1)$, jami vaqt **$O(t)$**: $t=10^5$ da taxminan $2\cdot10^6$ ta sodda amal. Asosiy vaqtni $6\cdot10^5$ ta sonni o'qish oladi.

Uchburchaklar saqlanmaydi: o'qiladi, tekshiriladi va unutiladi. Qo'shimcha xotira **$O(1)$**.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda yuqoridagi `struct P` e'lon qilingan va nuqtalar o'qib olingan deb hisoblaymiz.

### Teng yonli uchburchak

Ikki tomon teng bo'lishi uchun ularning kvadratlari teng bo'lishi yetarli. Uchta masofa kvadratini butun sonlarda solishtiramiz:

```cpp
long long ab = (b - a).dot(b - a);
long long bc = (c - b).dot(c - b);
long long ca = (a - c).dot(a - c);
bool isosceles = (ab == bc || bc == ca || ca == ab);
```

$(0,0)$, $(2,0)$, $(1,5)$ uchun $ab=4$, $bc=1+25=26$, $ca=26$ — uchburchak teng yonli. Ildizlar bilan solishtirish esa xato berishi mumkin: $(0,0)$, $(10^9,0)$, $(1,10^9)$ da ikki tomon kvadrati $10^{18}$ va $10^{18}+1$, lekin `double` ularni farqlamaydi va uchburchak teng yonli deb topiladi. Vaqt $O(1)$.

### Nuqta va aylana

Markazi $c$, radiusi butun $r$ bo'lgan aylana va $p$ nuqta berilgan. Nuqta aylana ichidami, ustidami yoki tashqarisidami? Masofani emas, uning kvadratini $r^2$ bilan solishtiramiz:

```cpp
long long d2 = (p - c).dot(p - c);
long long r2 = r * r;
if (d2 < r2) cout << "INSIDE\n";
else if (d2 == r2) cout << "ON\n";
else cout << "OUTSIDE\n";
```

$c=(0,0)$, $r=5$ bo'lsa: $(3,4)$ uchun $d2=25$ — `ON`, $(4,4)$ uchun $32$ — `OUTSIDE`, $(1,-2)$ uchun $5$ — `INSIDE`. "Berilgan nuqtaga eng yaqin nuqtani toping" kabi masalalar ham xuddi shu solishtirish bilan $O(n)$ da yechiladi.

### Burchakni gradusda chiqarish

Javobning o'zi haqiqiy son bo'lsa, masalan $A$ uchidagi burchak gradusda so'ralsa, ildiz va `acos` dan qochib bo'lmaydi. Shunda butun sonlarda imkon qadar ko'p hisoblab, `long double` ga eng oxirida o'tamiz:

```cpp
P u = b - a, v = c - a;
long double cosA = u.dot(v) / (sqrtl(u.dot(u)) * sqrtl(v.dot(v)));
cosA = max(-1.0L, min(1.0L, cosA));   // [-1, 1] dan chiqmasin
long double deg = acosl(cosA) * 180 / acosl(-1.0L);
cout << fixed << setprecision(6) << deg << '\n';
```

Kodda `a` — burchagi so'ralayotgan uch. To'rtinchi uchburchakdagi $(1,1)$ uchini `a`, qolgan ikkitasini `b` va `c` qilib bersak, $\vec u=(-1,-1)$, $\vec v=(5,-1)$, $\cos=-4/\sqrt{52}\approx-0{,}5547$ va dastur `123.690068` chiqaradi. Cheklash qatori shart: $\vec u=(1,1)$, $\vec v=(2,2)$ uchun yaxlitlash tufayli $\cos$ birdan $10^{-19}$ ga katta chiqadi va `acosl` NaN qaytaradi. $\pi$ ni `acosl(-1.0L)` bilan olamiz. Burchak $0^\circ$ yoki $180^\circ$ ga yaqin bo'lsa, `acos` ning aniqligi pasayadi; keyingi darsdagi vektor ko'paytma bilan yaxshiroq formula yoziladi.

## Ko'p uchraydigan xatolar

### Haqiqiy sonlarni `==` bilan solishtirish

`sqrt` dan keyin $a^2+b^2==c^2$ yoki burchak $==90$ deb tekshirish ishonchsiz: namunadagi ikkinchi uchburchak buni ko'rsatdi. Kirish butun bo'lsa, javobni ham butun sonlarda toping. Haqiqiy sonlarda esa doim eps bilan solishtiring.

### Koordinatalarni `int` da saqlash

`struct` maydonlari `int` bo'lsa, `x * o.x` ko'paytmasi `int` da bajariladi va $2\cdot10^9\cdot2\cdot10^9=4\cdot10^{18}$ to'lib ketadi. Natijani `long long` o'zgaruvchiga yozish yordam bermaydi — xato ko'paytirish paytida sodir bo'ladi. Koordinatalarni boshidanoq `long long` da saqlang.

### Vektorlarni turli uchlardan olish

$A$ dagi burchak uchun ikkala vektor $A$ dan chiqishi shart. `(b - a).dot(a - c)` — bu $\vec{AB}\cdot\vec{CA}=-d_A$: ishora teskari bo'ladi va o'tkir burchak o'tmas deb topiladi. Formulani yozgach, namunadagi "3–4–5" uchburchagida tekshiring.

### Tomonlar kvadratlarini qo'shish

Pifagor tekshiruvini so'zma-so'z $|AB|^2+|AC|^2$ ni $|BC|^2$ bilan solishtirib yozsangiz, yig'indi $1{,}6\cdot10^{19}$ gacha yetadi. Masalan, $A=(-10^9,-10^9)$, $B=(10^9,10^9)$, $C=(10^9,0)$ da $|AB|^2+|AC|^2=8\cdot10^{18}+5\cdot10^{18}=1{,}3\cdot10^{19}$ — `long long` ga sig'maydi. Skalyar ko'paytma esa xuddi shu ishorani beradi va ikki baravar kichik: $d_A=6\cdot10^{18}$.

> [!WARNING]
> `long long` ni `double` ga o'tkazish ham aniqlikni yo'qotadi: `double` $2^{53}\approx9\cdot10^{15}$ dan katta butun sonlarning hammasini aniq saqlay olmaydi. Skalyar ko'paytma $8\cdot10^{18}$ gacha yetadi, shuning uchun uning ishorasini faqat `long long` da tekshiring.

## Xulosa

- Nuqta va vektor — bitta `struct P`; $\vec{AB}=B-A$.
- Masofalarni ularning kvadratlari bilan solishtiring: $|AB|^2=\vec{AB}\cdot\vec{AB}$ — butun son.
- $\vec u\cdot\vec v=u_xv_x+u_yv_y=|\vec u|\,|\vec v|\cos\theta$: ishorasi burchak o'tkir, to'g'ri yoki o'tmasligini aytadi.
- Koordinatalar $10^9$ gacha bo'lsa, skalyar ko'paytma $8\cdot10^{18}$ gacha yetadi — `long long` kerak.
- Haqiqiy sonlar faqat oxirida: `long double`, eps bilan solishtirish va `acos` uchun $[-1,1]$ ga cheklash.

**Qachon kerak?** "Perpendikulyarmi?", "to'g'ri burchakli uchburchakmi?", "qaysi nuqta yaqinroq?", "nuqta aylana ichidami?" kabi savollarda. Keyingi darsda ikkinchi muhim ko'paytma — vektor ko'paytma bilan uchburchak yuzini va burilish yo'nalishini topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Nuqta | Point | Tekislikda koordinatalar juftligi $(x,y)$ bilan berilgan joy. |
| Vektor | Vector | Yo'nalish va uzunlikka ega kesma; $\vec{AB}=B-A$. |
| Masofa kvadrati | Squared distance | $\lvert AB\rvert^2=(x_B-x_A)^2+(y_B-y_A)^2$; ildizsiz, butun son. |
| Skalyar ko'paytma | Dot product | $u_xv_x+u_yv_y=\lvert\vec u\rvert\,\lvert\vec v\rvert\cos\theta$. |
| O'tkir / to'g'ri / o'tmas burchak | Acute / right / obtuse angle | $90^\circ$ dan kichik / teng / katta burchak. |
| Buzilgan uchburchak | Degenerate triangle | Uchlari bitta to'g'ri chiziqda yotgan "uchburchak". |
| Epsilon | Epsilon (eps) | Haqiqiy sonlarni solishtirishda yo'l qo'yiladigan kichik xato chegarasi. |

### O'zingizni tekshiring

1. $A=(1,2)$, $B=(4,6)$, $C=(-3,5)$. $d_A$, $d_B$, $d_C$ ni toping. Uchburchak qaysi turga kiradi?
2. Nega buzilmagan uchburchakda $d_A$, $d_B$, $d_C$ dan ikkitasi bir vaqtda manfiy bo'la olmaydi?
3. Koordinatalar $|x|,|y|\le2\cdot10^9$ bo'lsa, skalyar ko'paytma `long long` ga sig'adimi?
4. `(a - b).dot(a - b) < (a - c).dot(a - c)` sharti nimani tekshiradi?
5. Asosiy dastur $(0,0)$, $(2,2)$, $(5,5)$ uchun nima chiqaradi? Nega?

<details>
<summary>Javoblarni ko'rish</summary>

1. $\vec{AB}=(3,4)$, $\vec{AC}=(-4,3)$, $d_A=-12+12=0$; $d_B=(-3,-4)\cdot(-7,-1)=25$; $d_C=(4,-3)\cdot(7,1)=25$. Uchburchak to'g'ri burchakli (`RIGHT`), to'g'ri burchak $A$ da. Tekshiruv: $0+25+25=\frac12(25+50+25)$.
2. Ikkita burchak $90^\circ$ dan katta bo'lsa, ularning yig'indisi $180^\circ$ dan oshadi. Lekin uchala burchak yig'indisi $180^\circ$ va har bir burchak musbat.
3. Yo'q. Vektor koordinatalari $4\cdot10^9$ gacha, skalyar ko'paytma $2\cdot(4\cdot10^9)^2=3{,}2\cdot10^{19}$ gacha yetadi — bu $9{,}22\cdot10^{18}$ dan katta.
4. $B$ nuqta $A$ ga $C$ nuqtadan qat'iy yaqinroq ekanini: $|AB|^2<|AC|^2$.
5. $d_A=20$, $d_B=(-2,-2)\cdot(3,3)=-12$, $d_C=30$, shuning uchun `OBTUSE`. Nuqtalar bitta to'g'ri chiziqda yotadi va $B$ dagi "burchak" $180^\circ$ — bu kirish cheklovni buzadi.

</details>
