---
summary: "Nuqta va vektorlar, masofa kvadrati, skalyar ko'paytma va vektorni burish: burchaklar butun sonlarda aniq."
prerequisites: [brute-force]
---

## Kirish

Quruvchi poydevor burchagini shunday tekshiradi: bir devor bo'ylab 3 metr, ikkinchisi bo'ylab 4 metr o'lchaydi. Belgilar orasi aynan 5 metr chiqsa, burchak to'g'ri, chunki $3^2+4^2=5^2$. Bizda esa ruletka o'rniga nuqtalarning koordinatalari bor.

Bu darsda koordinatalar bilan burchakning turini faqat butun sonlarda, birorta ildizsiz aniqlashni o'rganasiz.

## Muammo

Tekislikdagi **nuqta (point)** ikkita son — $(x,y)$ koordinatalari bilan beriladi. Uchburchakning hamma burchaklari $90^\circ$ dan kichik bo'lsa, u o'tkir burchakli. Bitta burchagi aynan $90^\circ$ bo'lsa — to'g'ri burchakli, $90^\circ$ dan katta bo'lsa — o'tmas burchakli.

$t$ ta uchburchak berilgan. Har birining turini aniqlang.

- **Kirish:** birinchi qatorda $t$, keyingi $t$ ta qatorda oltita butun son: $x_A\ y_A\ x_B\ y_B\ x_C\ y_C$.
- **Chiqish:** har bir uchburchak uchun alohida qatorda `ACUTE` (o'tkir), `RIGHT` (to'g'ri) yoki `OBTUSE` (o'tmas).
- **Cheklovlar:** $1\le t\le10^5$, $|x|,|y|\le10^9$. Uchburchakning uchta uchi bitta to'g'ri chiziqda yotmaydi.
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

Birinchisi — quruvchining "3–4–5" uchburchagi. Ikkinchisida to'g'ri burchak $(1,1)$ uchida, to'rtinchisida o'tmas burchak ham $(1,1)$ da.

Sodda usul — Pifagor teoremasi bilan uchta tomonni topib, eng kattasi $c$ uchun $a^2+b^2$ ni $c^2$ bilan solishtirish:

```cpp
double a = sqrt(dx * dx + dy * dy);  // b va c ham shunday
if (a * a + b * b == c * c) cout << "RIGHT\n";
```

Amallar soni kam: $10^5$ ta uchburchakka bir necha million. Lekin javob noto'g'ri chiqadi. Ikkinchi uchburchakda $a=b=\sqrt2$, kompyuterda esa $\sqrt2\cdot\sqrt2=2{,}0000000000000004$. Yig'indi 4 dan sal katta bo'lib, dastur `ACUTE` deydi.

Xato qayerdan kelyapti? Ildiz yaxlitlanadi, biz esa uni darhol yana kvadratga ko'taramiz. Ildiz umuman kerak emas edi.

## G'oya

### Ildizsiz tekshiramiz

Burchakning uchidan ikkita o'q chiqaramiz. O'qni ikki son bilan yozamiz: necha qadam o'ngga va necha qadam yuqoriga. Uchinchi uchburchakda $A$ dan $B$ ga o'q $(5,0)$, $A$ dan $C$ ga o'q $(2,4)$.

![Uchinchi uchburchak: A nuqtadan B ga (5, 0) va C ga (2, 4) o'qlari chiqqan, A dagi burchak yashil yoy bilan belgilangan.](/topics/geometry-basics/geometry-basics-vektor.svg)

Ko'k va binafsha — ikki o'q, yashil yoy — tekshirilayotgan burchak. O'q uzunligining kvadrati — butun son: $2^2+4^2=20$.

Uchta burchakni tekshiramiz. $u$ va $v$ — o'qlar, $s$ — ular uzunliklari kvadratlarining yig'indisi, $c^2$ — qarshi tomon kvadrati:

| № | $u$ | $v$ | $s$ | $c^2$ |
|---|---|---|---|---|
| 1 | $(4,0)$ | $(0,3)$ | $25$ | $25$ |
| 3 | $(5,0)$ | $(2,4)$ | $45$ | $25$ |
| 4 | $(-1,-1)$ | $(5,-1)$ | $28$ | $36$ |

- 1-uchburchak, $A$ burchagi: $s=c^2$, burchak to'g'ri.
- 3-uchburchak, $A$ burchagi: $s>c^2$, burchak o'tkir.
- 4-uchburchak, $C$ burchagi: $s<c^2$, burchak o'tmas.

$s-c^2$ farqlari 0, 20 va $-8$, yarmi esa 0, 10 va $-4$. Endi o'qlarning mos koordinatalarini ko'paytirib qo'shamiz:

- $4\cdot0+0\cdot3=0$;
- $5\cdot2+0\cdot4=10$;
- $(-1)\cdot5+(-1)\cdot(-1)=-4$.

Yana o'sha sonlar chiqdi!

**Mos koordinatalar ko'paytmalarining yig'indisi burchak turini ishorasi bilan aytadi: musbat — o'tkir, nol — to'g'ri, manfiy — o'tmas.**

### Vektor va skalyar ko'paytma

Bunday o'q **vektor (vector)** deyiladi. $A$ dan $B$ ga vektor — oxiri minus boshi: $\vec{AB}=B-A=(x_B-x_A,\;y_B-y_A)$. Uning uzunligi $|\vec{AB}|$, uzunlikning kvadrati — **masofa kvadrati (squared distance)**.

Biz topgan yig'indi — **skalyar ko'paytma (dot product)**:

$$
\vec u\cdot\vec v=u_xv_x+u_yv_y
$$

![Uch holat: o'tkir burchakda skalyar ko'paytma musbat, to'g'ri burchakda nol, o'tmas burchakda manfiy.](/topics/geometry-basics/geometry-basics-burchaklar.svg)

1. Har bir uchdan qolgan ikki uchga vektor chiqaramiz.
2. Uchta skalyar ko'paytmani topamiz: $d_A=\vec{AB}\cdot\vec{AC}$, $d_B=\vec{BA}\cdot\vec{BC}$, $d_C=\vec{CA}\cdot\vec{CB}$.
3. Bittasi nol bo'lsa — `RIGHT`, bittasi manfiy bo'lsa — `OBTUSE`, aks holda — `ACUTE`.

Ikkinchi uchburchakda $d_B=(-1)\cdot1+(-1)\cdot(-1)=0$: ildizsiz, aniq nol.

> [!NOTE]
> To'xtang va o'ylang: bitta uchburchakda $d_A$, $d_B$, $d_C$ dan ikkitasi manfiy bo'la oladimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. Unda ikkita burchak $90^\circ$ dan katta bo'lib, yig'indisi $180^\circ$ dan oshardi. Uchala burchak yig'indisi esa aynan $180^\circ$. Xuddi shunday, bitta nol va bitta manfiy ham birga uchramaydi.

</details>

Demak, 3-qadamdagi tekshiruvlar bir-biriga xalaqit bermaydi.

### Nega bu to'g'ri?

Qavslarni ochsak, farqning yarmi doim shu yig'indiga teng chiqadi: $|AB|^2+|AC|^2-|BC|^2=2d_A$. 3-uchburchakda $45-25=20=2\cdot10$. Demak, $d_A$ ning ishorasi — quruvchi tekshiruvining o'zi, faqat ildizsiz.

Maktabdagi kosinuslar teoremasi bilan solishtirsak, yana bir muhim formula chiqadi. Unda $\theta$ — vektorlar orasidagi burchak:

$$
\vec u\cdot\vec v=|\vec u|\,|\vec v|\cos\theta
$$

<details>
<summary>To'liq isbot</summary>

$\vec u=\vec{AB}$, $\vec v=\vec{AC}$ bo'lsin. Unda $\vec{BC}=\vec v-\vec u$ va

$$
|BC|^2=(v_x-u_x)^2+(v_y-u_y)^2
$$

Qavslarni ochsak, $|BC|^2=|\vec u|^2+|\vec v|^2-2\,\vec u\cdot\vec v$ chiqadi.

Kosinuslar teoremasi: $|BC|^2=|\vec u|^2+|\vec v|^2-2|\vec u||\vec v|\cos\theta$. Ikkalasini solishtirsak, $\vec u\cdot\vec v=|\vec u||\vec v|\cos\theta$. Uzunliklar musbat, demak ishora $\cos\theta$ niki: o'tkir burchakda musbat, $90^\circ$ da nol, o'tmas burchakda manfiy.

</details>

## Amalga oshirish

Nuqta ham, vektor ham ikki sondan iborat. Ikkalasini "Bellman–Ford algoritmi" darsidagi kabi `struct` da saqlaymiz, nomi — `P`.

> [!NOTE] C++ eslatma: `operator-`
> `struct` ichidagi `P operator-(const P& o) const` funksiyasi `b - a` yozuviga ma'no beradi: ikki `P` ni ayirganda shu funksiya ishlaydi. `x` — chapdagi `b` niki, `o.x` — o'ngdagi `a` niki. Oxiridagi `const` — funksiya `b` ni o'zgartirmaydi degani. `(b - a).dot(c - a)` — shu natijaning `dot` funksiyasini chaqirish.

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

        // Ikkala vektor ham bitta uchdan chiqadi.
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

- `P` keyingi ikki darsda ham shu ko'rinishda ishlatiladi. `+` variantlarda, `cross` esa keyingi darsda kerak bo'ladi.
- Vektor koordinatalari $2\cdot10^9$ gacha, skalyar ko'paytma $8\cdot10^{18}$ gacha. `long long` $9{,}2\cdot10^{18}$ gacha sig'adi.
- Kvadratlarni qo'shib solishtirsak, yig'indi $1{,}3\cdot10^{19}$ ga yetishi mumkin va sig'maydi. Skalyar ko'paytma shu tomondan ham qulay.

## Misol

To'rtta uchburchak: $(1,2),(4,6),(-3,5)$; $(-2,0),(2,0),(0,3)$; $(0,0),(1,0),(-3,1)$; $(0,0),(2,2),(5,5)$.

| № | `dA` | `dB` | `dC` | Javob |
|---|---|---|---|---|
| 1 | $0$ | $25$ | $25$ | `RIGHT` |
| 2 | $8$ | $8$ | $5$ | `ACUTE` |
| 3 | ? | $4$ | $13$ | ? |
| 4 | $20$ | ? | $30$ | ? |

1-qatorda $\vec{AB}=(3,4)$, $\vec{AC}=(-4,3)$, shuning uchun `dA` $=-12+12=0$. Tomonlar qiya bo'lsa ham, to'g'ri burchak aniq topildi. 2-uchburchak teng yonli: asosidagi ikki burchak bir xil, `dA` va `dB` ham teng. Uchala son musbat, demak hamma burchaklar o'tkir.

4-uchburchak cheklovni buzadi: uchala nuqta bitta to'g'ri chiziqda. Bu — **buzilgan uchburchak (degenerate triangle)**. So'roq belgilarini o'zingiz to'ldiring. Dastur 4-qatorda nima deydi?

<details>
<summary>Tekshirish</summary>

3-qator: `dA` $=(1,0)\cdot(-3,1)=-3$, javob `OBTUSE`.

4-qator: `dB` $=(-2,-2)\cdot(3,3)=-12$, javob `OBTUSE`. $B$ dagi "burchak" $180^\circ$ bo'lib qoldi. Bunday uchburchakni ajratish uchun keyingi darsdagi vektor ko'paytma kerak.

</details>

## Murakkablik

Har bir uchburchakka 12 ta ayirish, 6 ta ko'paytirish va 3 ta qo'shish ketadi. Bu $O(1)$, jami vaqt **$O(t)$**: $t=10^5$ da taxminan $2\cdot10^6$ ta amal. Bu 1 soniyaga bemalol sig'adi, vaqtning ko'p qismi sonlarni o'qishga ketadi. Sodda usul ham shuncha tez edi: biz tezlikda emas, aniqlikda yutdik.

Uchburchaklar saqlanmaydi, qo'shimcha xotira **$O(1)$**.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `struct P` e'lon qilingan, nuqtalar o'qilgan.

### Nuqta va aylana

"Markazi $c$, radiusi $r$ bo'lgan aylana berilgan. $p$ nuqta uning ichidami, ustidami yoki tashqarisidami?"

Masofani emas, uning kvadratini $r^2$ bilan solishtiramiz. Vektorni o'ziga ko'paytirsak, aynan masofa kvadrati chiqadi:

```cpp
long long d2 = (p - c).dot(p - c);
if (d2 < r * r) cout << "INSIDE\n";
else if (d2 == r * r) cout << "ON\n";
else cout << "OUTSIDE\n";
```

$c=(0,0)$, $r=5$ da $(3,4)$ — `ON`, $(4,4)$ — `OUTSIDE`. "Eng yaqin nuqta" yoki "teng tomonlar" haqidagi savollarda ham kvadratlarni solishtirish yetadi.

### Vektorni burish

"Kvadratning ikki qo'shni uchi $A$ va $B$ berilgan. Qolgan ikki uchini toping."

$(x,y)$ ni soat miliga teskari $90^\circ$ ga bursak, $(-y,x)$ chiqadi. Uzunlik o'zgarmaydi, skalyar ko'paytma esa $-xy+xy=0$.

![Ko'k vektor (3, 1) soat miliga teskari uch marta 90 gradusga burilgan: (-1, 3), (-3, -1), (1, -3).](/topics/geometry-basics/geometry-basics-burish.svg)

| Burchak | Formula | $(3,1)$ dan |
|---|---|---|
| $90^\circ$ | $(-y,x)$ | $(-1,3)$ |
| $180^\circ$ | $(-x,-y)$ | $(-3,-1)$ |
| $270^\circ$ | $(y,-x)$ | $(1,-3)$ |

Burish — bu yerda yechimning bir qadami: $\vec{AB}$ ni buramiz va uni ikkala nuqtaga qo'shamiz.

```cpp
P rot90(P v) { return {-v.y, v.x}; }
// kvadrat: a, b, c, d
P c = b + rot90(b - a);
P d = a + rot90(b - a);
```

$A=(1,1)$, $B=(4,2)$ da $C=(3,5)$, $D=(0,4)$.

Istalgan $\alpha$ burchak uchun formula: $(x\cos\alpha-y\sin\alpha,\;x\sin\alpha+y\cos\alpha)$. Bu yerda kasr sonlar kerak. `long double` — `double` dan aniqroq tur, `cosl`, `sinl`, `acosl` — uning funksiyalari. Ular burchakni gradusda emas, radianda oladi:

```cpp
const long double PI = acosl(-1.0L);
long double r = deg * PI / 180;  // gradusdan radianga
long double nx = x * cosl(r) - y * sinl(r);
long double ny = x * sinl(r) + y * cosl(r);
```

$(3,1)$ ni $60^\circ$ ga bursak, taxminan $(0{,}634;\,3{,}098)$ chiqadi. Boshqa $c$ nuqta atrofida burish uchun avval $c$ ni ayiring, keyin buring, oxirida $c$ ni qaytarib qo'shing.

### Burchakni gradusda chiqarish

"$A$ uchidagi burchakni gradusda chiqaring."

Endi javobning o'zi kasr. $\cos\theta$ ni skalyar ko'paytma formulasidan topamiz:

```cpp
P u = b - a, v = c - a;
long double cosA = u.dot(v) / (sqrtl(u.dot(u)) * sqrtl(v.dot(v)));
cosA = max(-1.0L, min(1.0L, cosA));  // yaxlitlash 1 dan oshirib yubormasin
long double deg = acosl(cosA) * 180 / acosl(-1.0L);
```

Namunadagi to'rtinchi uchburchakning o'tmas burchagi taxminan $123{,}69^\circ$.

## Ko'p uchraydigan xatolar

### Vektorlarni turli uchlardan olish

`(b - a).dot(a - c)` yozilsa, ikkinchi vektor teskari qaraydi va ishora almashadi. Qarshi misol: $(0,0),(5,0),(2,4)$ da 10 o'rniga $-10$, o'tkir burchak o'tmas bo'lib qoladi. Tuzatish: ikkala vektor ham burchak uchidan chiqsin.

### Koordinatalarni `int` da saqlash

`x * o.x` ko'paytmasi `int` da hisoblanadi va to'lib ketadi. Qarshi misol: $(0,0),(65536,0),(131072,1)$. `dA` aslida $2^{33}$, `int` da esa odatda 0 bo'lib qoladi: `OBTUSE` o'rniga `RIGHT` chiqadi. Tuzatish: maydonlar `long long`.

### `cos` ga gradus berish

`cosl(90)` nol emas, taxminan $-0{,}448$: funksiya 90 ni radian deb tushunadi. Tuzatish: avval $\pi/180$ ga ko'paytiring.

### Kasr sonlarni `==` bilan solishtirish

> [!WARNING]
> Muammo bo'limidagi usul "3–4–5" da to'g'ri ishlaydi, shuning uchun xato sezilmaydi. $(0,0),(1,1),(2,0)$ da esa `RIGHT` o'rniga `ACUTE` chiqadi. Tuzatish: kirish butun bo'lsa, butun sonlarda qoling. Kasr son muqarrar bo'lsa, `a == b` o'rniga `fabsl(a - b) < eps` deb yozing. **Epsilon (eps)** — yo'l qo'yiladigan kichik xato, odatda $10^{-9}$.

## Xulosa

- Nuqta ham, vektor ham — bitta `struct P`; $\vec{AB}=B-A$.
- Masofalarni ildizsiz, kvadratlari bilan solishtiring.
- Skalyar ko'paytma $u_xv_x+u_yv_y$ ishorasi: musbat — o'tkir, nol — to'g'ri, manfiy — o'tmas burchak.
- $90^\circ$ ga burish: $(x,y)\to(-y,x)$, butun sonlarda.
- Kasr sonlar faqat oxirida, solishtirish esa `eps` bilan.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "perpendikulyarmi?", "burchak o'tkirmi?" | skalyar ko'paytmaning ishorasi |
| "aylana ichidami?", "eng yaqin nuqta" | masofa kvadratlarini solishtirish |
| "kvadratning qolgan uchlari", "nuqtani $d$ gradusga buring" | burish: $(-y,x)$ yoki $\cos$, $\sin$ |
| "burchakni gradusda chiqaring" | `acosl`, $[-1,1]$ ga cheklab |
| koordinatalar butun, $10^9$ gacha | `long long`, ildizsiz |

**Ishlamaydi:** burilish chapgami yoki o'nggami degan savolda. $(1,0)$ bilan $(0,1)$ ham, $(1,0)$ bilan $(0,-1)$ ham 0 beradi, holbuki ular turli tomonga burilgan. Buning uchun keyingi darsdagi vektor ko'paytma kerak.

Keyingi darsda vektor ko'paytma bilan uchburchak yuzini va burilish yo'nalishini topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Nuqta | Point | Tekislikda $(x,y)$ koordinatalari bilan berilgan joy. |
| Vektor | Vector | Yo'nalishi va uzunligi bor o'q; $\vec{AB}=B-A$. |
| Masofa kvadrati | Squared distance | $(x_B-x_A)^2+(y_B-y_A)^2$; ildizsiz, butun son. |
| Skalyar ko'paytma | Dot product | $u_xv_x+u_yv_y$; ishorasi burchak turini aytadi. |
| O'tkir / to'g'ri / o'tmas burchak | Acute / right / obtuse angle | $90^\circ$ dan kichik / teng / katta burchak. |
| Buzilgan uchburchak | Degenerate triangle | Uchala uchi bitta to'g'ri chiziqda yotgan "uchburchak". |
| Epsilon | Epsilon (eps) | Kasr sonlarni solishtirishda yo'l qo'yiladigan kichik xato. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $A=(0,0)$, $B=(2,1)$, $C=(-1,3)$. $d_A$ nechaga teng va $A$ dagi burchak qanday?
2. $(2,-5)$ ni soat miliga teskari $90^\circ$ ga buring. $(1,1)$ nuqta atrofida $(4,3)$ ni shunday bursak-chi?
3. Bu yerda shu usul ishlaydimi? "To'rtta nuqta berilgan tartibda to'g'ri to'rtburchak hosil qiladimi?" "$B$ da yo'l chapga buriladimi?"
4. Xato qayerda? Koordinatalar $2\cdot10^9$ gacha, skalyar ko'paytma `long long` da.
5. `(a - b).dot(a - b) < (a - c).dot(a - c)` sharti nimani tekshiradi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $2\cdot(-1)+1\cdot3=1$, o'tkir.
2. $(5,2)$. Ikkinchisida: ayiramiz $(3,2)$, buramiz $(-2,3)$, qo'shamiz $(-1,4)$.
3. Birinchisiga ha: uchta burchakda skalyar ko'paytma nol bo'lsa yetadi, nuqtalar har xil bo'lsa. Ikkinchisiga yo'q, vektor ko'paytma kerak.
4. Vektor koordinatalari $4\cdot10^9$ gacha, yig'indi $3{,}2\cdot10^{19}$ gacha yetadi va `long long` ga sig'maydi.
5. $B$ nuqta $A$ ga $C$ dan yaqinroqmi.

</details>
