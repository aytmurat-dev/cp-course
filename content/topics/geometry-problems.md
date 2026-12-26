---
summary: "Kesmalar kesishishi barcha chegaraviy holatlari bilan, ko'pburchak ichidagi nuqta, Pik teoremasi va qavariq qobiq."
prerequisites: [signed-area, gcd-lcm]
---

## Kirish

Shahar xaritasiga yangi velosiped yo'lagi chizilmoqda. Yo'lak eski quvur bilan kesishadimi? Ular bir nuqtada kesishishi, faqat uchlari bilan tegishishi, qisman ustma-ust tushishi yoki umuman uchrashmasligi mumkin.

Bu darsda oldingi darsdagi burilish ishorasi yordamida ikki kesma kesishishini hamma chegaraviy holatlari bilan aniqlashni o'rganasiz.

## Muammo

Ikki uchi bilan berilgan to'g'ri chiziq bo'lagi **kesma (segment)** deyiladi, uchlari ham unga kiradi. Uchlari ustma-ust tushsa, kesma bitta nuqta bo'lib qoladi.

$t$ ta test berilgan. Har birida $AB$ va $CD$ kesmalari bor. Ularning kamida bitta umumiy nuqtasi bormi?

- **Kirish:** birinchi qatorda $t$, keyingi $t$ ta qatorda sakkizta butun son: $x_A\ y_A\ x_B\ y_B\ x_C\ y_C\ x_D\ y_D$.
- **Chiqish:** har bir test uchun alohida qatorda `YES` yoki `NO`.
- **Cheklovlar:** $1\le t\le10^5$, $|x|,|y|\le10^9$. Kesmalar bitta chiziqda yotishi, uchlari bilan tegishishi va nol uzunlikda bo'lishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
7
0 0 4 4 0 4 4 0
0 0 2 0 3 1 4 -1
0 0 2 2 2 2 4 0
0 0 4 0 2 0 2 3
0 0 2 0 1 0 5 0
0 0 2 2 3 3 5 5
1 1 1 1 0 0 2 2
```

Chiqish:

```text
YES
NO
YES
YES
YES
NO
YES
```

7-testda $AB$ — bitta nuqta, u $CD$ ustida yotadi. Qolganlarini G'oya bo'limida rasmda ko'ramiz.

Sodda usul — ikkala to'g'ri chiziq tenglamasini $y=kx+m$ ko'rinishida yozib, kesishish nuqtasini topish. Keyin u ikkala kesmada yotishini tekshirish. Amallar soni kam: $10^5$ ta testga bir necha million.

Lekin alohida holatlar ko'p. Vertikal kesmada $k$ yo'q, parallel chiziqlarda nolga bo'linadi, nuqta-kesmada chiziqning o'zi yo'q. Kesishish nuqtasi esa kasr son, u yaxlitlanadi.

Xato qayerdan kelyapti? Bizdan nuqtaning o'zi so'ralmagan, biz esa uni hisoblayapmiz. "Ha" yoki "yo'q" uchun ishoralar yetadi.

## G'oya

### Kim qaysi tomonda?

![Namunadagi birinchi olti test. Kesishadi: 1, 3, 4, 5. Kesishmaydi: 2, 6.](/topics/geometry-problems/geometry-problems-holatlar.svg)

Ko'k — $AB$, binafsha — $CD$. 5-testda kesmalar aslida bitta chiziqda, ko'rinishi uchun sal surib chizilgan.

$AB$ ni ikki tomonga davom ettiramiz va qaraymiz: $C$ va $D$ uning qaysi tomonida? Buni oldingi darsdagi vektor ko'paytma aytadi: chap — $+$, o'ng — $-$, chiziq ustida — 0. Keyin $CD$ ni davom ettirib, $A$ va $B$ ni ham shunday tekshiramiz.

| № | $C$ | $D$ | $A$ | $B$ | Javob |
|---|---|---|---|---|---|
| 1 | $+$ | $-$ | $-$ | $+$ | `YES` |
| 2 | $+$ | $-$ | $-$ | $-$ | `NO` |
| 3 | $0$ | $-$ | $-$ | $0$ | `YES` |
| 4 | $0$ | $+$ | $+$ | $-$ | `YES` |
| 5 | $0$ | $0$ | $0$ | $0$ | `YES` |
| 6 | $0$ | $0$ | $0$ | $0$ | `NO` |

1. $C$ va $D$ ko'k chiziqning ikki tomonida, $A$ va $B$ ham binafsha chiziqning ikki tomonida. Kesmalar "X" bo'lib kesishgan.
2. $C$ va $D$ ko'k chiziqning ikki tomonida, lekin $A$ va $B$ binafsha chiziqning bir tomonida. Ko'k kesma binafshaga yetib bormagan.
3. $C$ da nol: u ko'k chiziq ustida. Bu nuqta ko'k kesmaning uchi ham — tegishadi.
4. $C$ yana ko'k chiziqda, aynan kesmaning o'rtasida.
5. Hammasi bitta chiziqda, $C$ ko'k kesma ichida.
6. Hammasi yana bitta chiziqda, lekin birorta uch ikkinchi kesmada emas.

**Ikkala juftlik ham qarama-qarshi tomonda bo'lsa, kesmalar kesishadi. Nol chiqsa, bitta savol qoladi: birorta uch ikkinchi kesmaning ustidami?**

### Usul

To'rtta ishorani $d_1,d_2,d_3,d_4$ deb belgilaymiz, jadvaldagi $C$, $D$, $A$, $B$ ustunlari tartibida:

- $d_1$ va $d_2$ — $\vec{AB}\times\vec{AC}$ va $\vec{AB}\times\vec{AD}$ ishoralari;
- $d_3$ va $d_4$ — $\vec{CD}\times\vec{CA}$ va $\vec{CD}\times\vec{CB}$ ishoralari.

1. $d_1$ va $d_2$ qarama-qarshi, $d_3$ va $d_4$ ham qarama-qarshi bo'lsa — `YES`. Bu — **ichki kesishish (proper intersection)**: umumiy nuqta ikkala kesmaning ham ichida.
2. Aks holda to'rtta uchni tekshiramiz: $C$ yoki $D$ $AB$ da, $A$ yoki $B$ $CD$ da yotsa — `YES`. Buni "Uchburchakning ishorali yuzi" darsidagi `onSegment` bajaradi.
3. Aks holda — `NO`.

> [!NOTE]
> To'xtang va o'ylang: 1-qadamda nollarga ham ruxsat bersak, ya'ni $d_1d_2\le0$ va $d_3d_4\le0$ deb yozsak, 2-qadam kerak bo'lmay qoladimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. 6-testda hamma ishora nol, shart bajariladi va dastur `YES` deydi. Kesmalar orasida esa bo'shliq bor. 5- va 6-testlarning ishoralari bir xil, demak ishoralarning o'zi ularni ajrata olmaydi.

</details>

Shuning uchun bitta chiziqdagi kesmalarda `onSegment` tekshiruvi shart.

### Nega bu to'g'ri?

1-testda $C$ va $D$ ko'k chiziqning ikki tomonida, demak binafsha kesma ko'k chiziqni kesadi. $A$ va $B$ haqida ham shunday: ko'k kesma binafsha chiziqni kesadi. Ikki chiziqning umumiy nuqtasi bitta, demak u ikkala kesmada ham yotadi.

Kesmalar boshqacha uchrashsa, umumiy qismda albatta biror uch bor: tegishish nuqtasi yoki ustma-ust qismning cheti. Uni 2-qadam topadi.

<details>
<summary>To'liq isbot</summary>

Kesmalarning umumiy nuqtasi $X$ bo'lsin. $X$ biror kesmaning uchi bo'lsa, 2-qadam uni topadi. Aks holda $X$ ikkala kesmaning ichida.

Kesmalar bitta chiziqda bo'lsa, umumiy qism ham kesma va uning cheti kesmalardan birining uchi — yana 2-qadam. Chiziqlar har xil bo'lsa, $C$ $AB$ chizig'ida yotmaydi: aks holda ikki chiziqda ikkita umumiy nuqta $C$ va $X$ bo'lib, ular ustma-ust tushardi. $D$ ham shunday. $X$ esa $C$ va $D$ orasida, demak ular turli tomonda. $A$ va $B$ uchun ham shu mulohaza — 1-qadam `YES` deydi.

</details>

## Amalga oshirish

`struct P` va `onSegment` — oldingi darslardagining o'zi. `sgn` sonning ishorasini 1, 0 yoki $-1$ qilib qaytaradi.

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

int sgn(long long v) {
    if (v > 0) return 1;
    if (v < 0) return -1;
    return 0;
}

bool onSegment(P a, P b, P p) {
    return (b - a).cross(p - a) == 0 && (a - p).dot(b - p) <= 0;
}

bool intersect(P a, P b, P c, P d) {
    int d1 = sgn((b - a).cross(c - a)), d2 = sgn((b - a).cross(d - a));
    int d3 = sgn((d - c).cross(a - c)), d4 = sgn((d - c).cross(b - c));
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;  // ichki kesishish
    return onSegment(a, b, c) || onSegment(a, b, d) ||
           onSegment(c, d, a) || onSegment(c, d, b);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    cin >> t;
    while (t--) {
        P a, b, c, d;
        cin >> a.x >> a.y >> b.x >> b.y >> c.x >> c.y >> d.x >> d.y;
        cout << (intersect(a, b, c, d) ? "YES" : "NO") << '\n';
    }
    return 0;
}
```

- `d1 * d2 < 0` — ishoralar qarama-qarshi: bittasi 1, ikkinchisi $-1$.
- Bo'lish ham, kasr son ham yo'q, shuning uchun javob doim aniq.
- Nuqta-kesma alohida tekshirilmaydi. $A=B$ bo'lsa, `d1 = d2 = 0` va 2-qadam ishlaydi.

## Misol

Yangi to'rtta test. Jadvalda vektor ko'paytmalarning o'zi, dastur ulardan faqat ishorani oladi:

1. $AB$: $(0,0)$–$(6,3)$, $CD$: $(2,1)$–$(4,5)$
2. $AB$: $(0,0)$–$(4,0)$, $CD$: $(1,1)$–$(3,1)$
3. $AB$: $(0,0)$–$(4,2)$, $CD$: $(0,2)$–$(4,0)$
4. $AB$: $(3,3)$–$(3,3)$, $CD$: $(0,0)$–$(2,2)$

| № | $d_1$ | $d_2$ | $d_3$ | $d_4$ | Javob |
|---|---|---|---|---|---|
| 1 | $0$ | $18$ | $6$ | $-12$ | `YES` |
| 2 | $4$ | $4$ | $-2$ | $-2$ | `NO` |
| 3 | $8$ | ? | ? | $8$ | ? |
| 4 | ? | ? | ? | ? | ? |

1-testda $d_1=0$, shuning uchun 1-qadam bajarilmaydi. Lekin $C=(2,1)$ $AB$ ning ustida yotadi, `onSegment` uni topadi. 2-testda kesmalar parallel: ikkala juftlik ham bir tomonda.

Qolganini o'zingiz to'ldiring. 4-testda $AB$ — nuqta: u $CD$ chizig'idami, $CD$ kesmasida-chi?

<details>
<summary>Tekshirish</summary>

| № | $d_1$ | $d_2$ | $d_3$ | $d_4$ | Javob |
|---|---|---|---|---|---|
| 3 | $8$ | $-8$ | $-8$ | $8$ | `YES` |
| 4 | $0$ | $0$ | $0$ | $0$ | `NO` |

3-testda ichki kesishish. 4-testda $(3,3)$ nuqta $CD$ chizig'ida, lekin kesmadan tashqarida: $(-3,-3)\cdot(-1,-1)=6>0$.

</details>

## Murakkablik

Har bir testga 1-qadamda 4 ta vektor ko'paytma, 2-qadamda ko'pi bilan 4 ta `onSegment` ketadi. Bu $O(1)$, jami vaqt **$O(t)$**: $t=10^5$ da ko'pi bilan $1{,}2\cdot10^6$ ta vektor va skalyar ko'paytma. Sodda usul ham shuncha tez, lekin u bo'ladi, yaxlitlaydi va har bir maxsus holatga alohida `if` talab qiladi.

Qo'shimcha xotira **$O(1)$**.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `struct P` va `onSegment` tayyor. Ko'pburchakning `n` ta uchi `p` da aylanib chiqish tartibida, tomonlari kesishmaydi.

### Nuqta ko'pburchak ichidami?

"Hudud chegarasi ko'pburchak bilan berilgan. Telefon signali hudud ichidami?"

$q$ dan o'ngga nur chiqaramiz va u nechta tomonni kesishini sanaymiz. Har bir kesishishda ichkaridan tashqariga yoki aksincha o'tamiz. Toq son — ichkarida, juft son — tashqarida. Bu — **nur otish usuli (ray casting)**.

![O'yilgan beshburchak. q1(1,2) dan chiqqan nur tomonlarni 3 marta kesadi, q2(2,3) dan chiqqani 2 marta.](/topics/geometry-problems/geometry-problems-nur.svg)

Sariq nuqtalar — kesishishlar: $q_1$ ichkarida (3 ta), $q_2$ tashqarida (2 ta).

```cpp
// 0 — tashqarida, 1 — ichkarida, 2 — chegarada
int inPolygon(const vector<P>& p, P q) {
    int n = p.size();
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        P a = p[i], b = p[(i + 1) % n];
        if (onSegment(a, b, q)) return 2;
        if (a.y > b.y) swap(a, b);  // a — pastki uch
        if (a.y <= q.y && q.y < b.y && (b - a).cross(q - a) > 0) cnt++;
    }
    return cnt % 2;
}
```

Tomonning pastki uchi sanaladi, yuqorisi yo'q: bu — yarim ochiq oraliq. Shunda nur uchdan o'tsa ham, sanoq buzilmaydi. `cross > 0` — $q$ tomondan chapda, ya'ni kesishish o'ngda. Bitta nuqta $O(n)$ vaqt oladi.

### Panjara nuqtalari va Pik teoremasi

"Ko'pburchakning uchlari butun koordinatali. Uning ichida nechta butun koordinatali nuqta bor?"

Bunday nuqta **panjara nuqtasi (lattice point)** deyiladi. $S$ — yuz, $B$ — chegaradagi, $I$ — ichkaridagi panjara nuqtalari soni bo'lsin. **Pik teoremasi (Pick's theorem)**: $S=I+\frac B2-1$. Uni isbotsiz qabul qilamiz.

Yuzni Gauss formulasi beradi. $B$ uchun har bir tomonda EKUB kerak: $(6,4)$ vektorda $\gcd(6,4)=2$, ya'ni u ikkita $(3,2)$ qadamdan iborat. Bitta uchini sanamasak, tomonga aynan $\gcd$ ta nuqta to'g'ri keladi.

```cpp
long long s2 = 0, B = 0;
for (int i = 0; i < n; i++) {
    P a = p[i], b = p[(i + 1) % n];
    s2 += a.cross(b);
    B += gcd(llabs(b.x - a.x), llabs(b.y - a.y));
}
long long I = (llabs(s2) - B + 2) / 2;
```

$(0,0)$, $(4,0)$, $(0,4)$ uchburchagida $2S=16$, $B=12$, $I=3$: $(1,1)$, $(1,2)$, $(2,1)$.

### Qavariq qobiq

"Maydonda $n$ ta daraxt bor. Hammasini o'raydigan eng qisqa devor uzunligini toping."

Devor — mixlar atrofiga tortilgan rezinka shaklida. Bu — **qavariq qobiq (convex hull)**. Uni topish yechimning birinchi qadami, keyin tomonlar uzunligini qo'shamiz.

![9 ta nuqta va ularning qavariq qobig'i: (0,0), (4,0), (4,4), (0,4) uchli kvadrat.](/topics/geometry-problems/geometry-problems-qobiq.svg)

Nuqtalarni $x$ bo'yicha saralaymiz va chapdan o'ngga yurib, pastki zanjirni quramiz. Yangi nuqtaga chapga burilmasdan borilsa, oldingi nuqta ortiqcha — olib tashlaymiz. Keyin orqaga qaytib, yuqori zanjirni xuddi shunday quramiz.

```cpp
bool byX(const P& a, const P& b) {  // sort uchun: a oldin turadimi?
    if (a.x != b.x) return a.x < b.x;
    return a.y < b.y;
}

vector<P> convexHull(vector<P> p) {  // nuqtalar har xil
    if (p.size() <= 1) return p;
    sort(p.begin(), p.end(), byX);
    vector<P> h;
    for (int pass = 0; pass < 2; pass++) {
        int start = h.size();  // shu zanjir boshlangan joy
        for (P q : p) {
            while ((int)h.size() >= start + 2) {
                P a = h[h.size() - 2], b = h.back();
                if ((b - a).cross(q - a) > 0) break;  // chapga burildi
                h.pop_back();
            }
            h.push_back(q);
        }
        h.pop_back();  // keyingi zanjir shu nuqtadan boshlanadi
        reverse(p.begin(), p.end());
    }
    return h;
}
```

`sort` ning uchinchi argumenti — solishtirish funksiyasi. Vaqt $O(n\log n)$, asosan saralash.

## Ko'p uchraydigan xatolar

### Faqat ichki kesishishni tekshirish

`onSegment` qatori unutilsa, tegishgan kesmalar yo'qoladi. Namunadagi 3-, 4-, 5- va 7-testlarda `YES` o'rniga `NO` chiqadi. Tuzatish: 2-qadamni yozing. Shartda "ichki nuqtada kesishadimi?" deyilsa, aksincha, 2-qadam kerak emas.

### Nur uchdan o'tganda ikki marta sanash

`q.y < b.y` o'rniga `q.y <= b.y` yozilsa, uch ikkala tomonda ham sanaladi. Qarshi misol: $(2,0),(4,2),(2,4),(0,2)$ rombi va markazi $(2,2)$. 1 o'rniga 0 chiqadi. Tuzatish: pastki uch kiradi, yuqorisi kirmaydi.

### Pik teoremasida $B$ ni uchlar soni deb olish

$B$ — chegaradagi *hamma* panjara nuqtalari. $(0,0),(4,0),(0,4)$ da uchlar 3 ta, $B$ esa 12. $B=3$ olinsa, 3 o'rniga 7 chiqadi. Tuzatish: har bir tomonda EKUB.

### Vektor ko'paytmalarning o'zini ko'paytirish

> [!WARNING]
> `sgn` siz `d1 * d2 < 0` yozilsa, kichik testlar o'tadi, kattalarida ko'paytma to'lib ketadi. Qarshi misol: $(-65536,0)$–$(65536,0)$ va $(0,65536)$–$(0,-65536)$. Kesmalar "+" bo'lib kesishadi, lekin $d_1d_2=-2^{66}$ `long long` da odatda 0 bo'lib qoladi va `NO` chiqadi. Tuzatish: avval `sgn`, keyin ko'paytirish.

## Xulosa

- Kesmalar kesishadi: ikkala juftlik qarama-qarshi tomonda yoki birorta uch ikkinchi kesmada yotadi.
- Kesishish nuqtasini hisoblash shart emas, ishoralar yetadi.
- Nol ishora "kesishadi" degani emas: `onSegment` bilan tekshiring.
- Nur otish, Pik teoremasi va qavariq qobiq ham o'sha vektor ko'paytmaga tayanadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "yo'llar kesishadimi?", "to'siqqa urilmaydimi?" | to'rtta ishora va `onSegment` |
| "nuqta hudud ichidami?" | nur otish, $O(n)$ |
| "ichida nechta butun nuqta?" | Pik teoremasi va EKUB |
| "hammasini o'raydigan eng qisqa devor" | qavariq qobiq |
| koordinatalar butun, javob "ha" yoki "yo'q" | bo'lishsiz, `long long` da |

**Ishlamaydi:** kesishish nuqtasining o'zi so'ralsa. Unda bo'lish kerak va javob kasr chiqadi. $10^5$ ta kesma ichidan kesishadigan juftlikni topishda ham har bir juftlikni tekshirib bo'lmaydi: ular $5\cdot10^9$ ga yaqin.

**Adashtirmang:** "nuqta chiziqning qaysi tomonida?" — bitta vektor ko'paytma, "kesma chiziqni kesadimi?" — ikkita, "kesma kesmani kesadimi?" — to'rtta.

Bu — kursning oxirgi darsi. Vektor amallari sizga aylanalar va qavariq ko'pburchaklar haqidagi murakkabroq masalalarda ham kerak bo'ladi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Kesma | Segment | Ikki uchi bilan berilgan to'g'ri chiziq bo'lagi. |
| Ichki kesishish | Proper intersection | Umumiy nuqta ikkala kesmaning ham ichida, uchlarida emas. |
| Nur otish usuli | Ray casting | Nur kesgan tomonlar sonining juft-toqligidan nuqta o'rnini aniqlash. |
| Panjara nuqtasi | Lattice point | Ikkala koordinatasi butun nuqta. |
| Pik teoremasi | Pick's theorem | $S=I+\frac B2-1$: yuz va panjara nuqtalari orasidagi bog'lanish. |
| Qavariq qobiq | Convex hull | Hamma nuqtalarni o'raydigan eng kichik qavariq ko'pburchak. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $AB$ — $(0,0)$–$(4,4)$, $CD$ — $(1,3)$–$(2,2)$. $d_1,\dots,d_4$ ishoralari qanday, javob qaysi qadamda chiqadi?
2. $(0,0)$, $(5,0)$, $(5,3)$, $(0,3)$ to'rtburchagida Pik teoremasi bilan $I$ ni toping va sanab tekshiring.
3. Bu yerda shu usul ishlaydimi? "Ikki yo'l qaysi nuqtada kesishadi?" "Robot to'g'ri yurib, devorga uriladimi?"
4. Xato qayerda? `if (d1 * d2 <= 0 && d3 * d4 <= 0) return true;`
5. $(-3,2)$–$(9,-7)$ kesmada uchlari bilan birga nechta panjara nuqtasi bor?

<details>
<summary>Javoblarni ko'rish</summary>

1. $d_1=+$, $d_2=0$; $d_3$ va $d_4$ qarama-qarshi: $-$ va $+$. 1-qadam bajarilmaydi, 2-qadamda $D=(2,2)$ $AB$ da yotadi: `YES`.
2. $2S=30$, $B=5+3+5+3=16$, $I=(30-16+2)/2=8$. Sanash: $4\cdot2=8$.
3. Birinchisiga yetmaydi: nuqtani hisoblash kerak. Ikkinchisiga ha.
4. Bitta chiziqdagi ajralgan kesmalarda ham `YES` chiqadi, 6-test kabi.
5. $\gcd(12,9)+1=4$.

</details>
