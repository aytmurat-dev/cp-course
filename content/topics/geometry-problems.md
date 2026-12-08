---
summary: "Kesmalar kesishishi barcha chegaraviy holatlari bilan, ko'pburchak ichidagi nuqta, Pik teoremasi va qavariq qobiq."
prerequisites: [signed-area, gcd-lcm]
---

## Kirish

Shahar xaritasiga yangi velosiped yo'lagi chizilmoqda. Muhandis bilishi kerak: yo'lak eski quvur bilan kesishadimi? Ikkalasi ham kesma. Ular bir nuqtada kesishishi, faqat uchlari bilan tegishishi, bitta chiziq ustida qisman ustma-ust tushishi yoki umuman uchrashmasligi mumkin. Bu darsda oldingi darsdagi orientatsiya testi yordamida ikki kesma kesishishini barcha chegaraviy holatlari bilan aniq hal qilishni o'rganasiz. Keyin shu g'oyalardan ko'pburchak ichidagi nuqta, kesmadagi butun nuqtalar, Pik teoremasi va qavariq qobiq masalalarida foydalanamiz.

## Muammo

Ikki uchi bilan berilgan to'g'ri chiziq bo'lagi **kesma (segment)** deyiladi; uchlari ham kesmaga tegishli. Uchlari ustma-ust tushgan kesma bitta nuqtadan iborat bo'ladi.

$t$ ta test berilgan. Har birida $AB$ va $CD$ kesmalari bor. Ularning kamida bitta umumiy nuqtasi bormi?

- **Kirish:** birinchi qatorda $t$, keyingi $t$ ta qatorning har birida sakkizta butun son $x_A\ y_A\ x_B\ y_B\ x_C\ y_C\ x_D\ y_D$.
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

1-testda kesmalar "X" shaklida $(2,2)$ da kesishadi. 3-testda ular umumiy uchga ega, 4-testda $C$ uchi $AB$ ning o'rtasiga tegadi. 5- va 6-testlarda kesmalar bitta chiziqda: birinchisida ustma-ust tushadi, ikkinchisida yo'q. 7-testda $AB$ — nuqta, u $CD$ ustida yotadi.

Odatiy birinchi fikr — to'g'ri chiziqlarni $y=kx+m$ ko'rinishida yozib, kesishish nuqtasini topish va u ikkala kesmada yotishini tekshirish. Amallar soni kam, lekin tarmoqlar ko'p: vertikal kesmada $k$ mavjud emas, parallel chiziqlarda nolga bo'linadi, ustma-ust chiziqlarda nuqta cheksiz ko'p, nol uzunlikdagi kesmada chiziqning o'zi yo'q. Kesishish nuqtasi kasr son bo'lib, `double` da taqqoslanadi. Quyidagi usul bo'lishni umuman ishlatmaydi: faqat vektor ko'paytmalarning ishoralari kerak.

## G'oya

### Ikki tomonda yotish

$CD$ kesmasi $AB$ to'g'ri chizig'ini kesib o'tsa, $C$ va $D$ bu chiziqning turli tomonlarida yotadi. "Uchburchakning ishorali yuzi" darsiga ko'ra, bu $\vec{AB}\times\vec{AC}$ va $\vec{AB}\times\vec{AD}$ ning ishoralari qarama-qarshi degani. Lekin 2-test bu yetarli emasligini ko'rsatadi: $C=(3,1)$ va $D=(4,-1)$ $AB$ chizig'ining turli tomonida, ammo $CD$ chizig'i bilan kesishish nuqtasi $(3{,}5;\,0)$ $AB$ kesmasidan tashqarida. Shuning uchun shartni ikkala kesma uchun tekshiramiz:

$$
d_1=\vec{AB}\times\vec{AC},\quad d_2=\vec{AB}\times\vec{AD},\quad d_3=\vec{CD}\times\vec{CA},\quad d_4=\vec{CD}\times\vec{CB}.
$$

$d_1,d_2$ noldan farqli va qarama-qarshi ishorali, $d_3,d_4$ ham shunday bo'lsa, kesmalar ikkalasining ham ichki nuqtasida kesishadi. Bu **ichki kesishish (proper intersection)** deyiladi.

### Chegaraviy holatlar

Biror $d_i=0$ bo'lsa, bitta uch ikkinchi kesmaning to'g'ri chizig'ida yotadi. Bunday holatlarning hammasini bitta savol hal qiladi: **birorta uch boshqa kesmada yotadimi?** Buni oldingi darsdagi `onSegment` tekshiradi. Algoritm:

1. $d_1d_2<0$ va $d_3d_4<0$ bo'lsa (ishoralar bo'yicha) — `YES`.
2. Aks holda $C$ yoki $D$ $AB$ da, yoki $A$ yoki $B$ $CD$ da yotsa — `YES`.
3. Aks holda — `NO`.

> [!NOTE]
> To'xtang va o'ylang: 1-qadamdagi qat'iy shartni "$d_1d_2\le0$ va $d_3d_4\le0$" deb soddalashtirsak, 2-qadam kerak bo'lmay qoladimi? 6-testga qarang.

6-testda to'rttala $d_i$ nol: kesmalar bitta chiziqda. Soddalashtirilgan shart `YES` deydi, lekin kesmalar orasida bo'shliq bor. Bir chiziqda yotgan kesmalar uchun orientatsiya hech narsa demaydi — 2-qadamdagi tekshiruv shart.

### Nega bu to'g'ri?

**1-qadam to'g'ri.** $C$ va $D$ $AB$ chizig'ining qat'iy turli tomonlarida, shuning uchun $CD$ kesmasi bu chiziqni $C$ va $D$ orasidagi $X$ nuqtada kesadi. Xuddi shunday, $AB$ kesmasi $CD$ chizig'ini $Y$ nuqtada kesadi. Chiziqlar parallel emas: parallel bo'lsa, $C$ va $D$ bir tomonda yoki chiziqning ustida bo'lardi. Ikki parallel bo'lmagan chiziq faqat bitta nuqtada kesishadi, $X$ ham, $Y$ ham ikkala chiziqda yotadi, demak $X=Y$ — bu nuqta ikkala kesmaga tegishli. 2-qadam esa umumiy nuqtani bevosita ko'rsatadi.

**Hech bir kesishish qolib ketmaydi.** Kesmalar $X$ nuqtada kesishsin. $X$ biror kesmaning uchi bo'lsa, uni 2-qadam topadi. Aks holda $X$ ikkala kesmaning ham ichida. Kesmalar bitta chiziqda yotsa, ularning umumiy qismi ham kesma va uning har bir chekkasi kesmalardan birining uchi — 2-qadam uni topadi. Chiziqlar har xil bo'lsa, $C$ $AB$ chizig'ida yotmaydi: aks holda $CD$ chizig'i $AB$ chizig'ining ikki nuqtasi $C$ va $X$ dan o'tib, u bilan ustma-ust tushardi. $D$ ham shunday. $X$ esa $C$ va $D$ orasida, demak ular qat'iy turli tomonda: $d_1d_2<0$. Simmetrik ravishda $d_3d_4<0$, va 1-qadam `YES` deydi. Nol uzunlikdagi kesmada ichki nuqta yo'q, shuning uchun u doim 2-qadamga tushadi.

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

int sgn(long long v) { return (v > 0) - (v < 0); }

bool onSegment(P a, P b, P p) {
    return (b - a).cross(p - a) == 0 && (a - p).dot(b - p) <= 0;
}

bool intersect(P a, P b, P c, P d) {
    int d1 = sgn((b - a).cross(c - a)), d2 = sgn((b - a).cross(d - a));
    int d3 = sgn((d - c).cross(a - c)), d4 = sgn((d - c).cross(b - c));
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;   // ichki kesishish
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

- `struct P` va `onSegment` — oldingi ikki darsdagining aynan o'zi.
- `sgn` faqat ishorani ($-1$, $0$, $1$) qaytaradi. Vektor ko'paytmalar $8\cdot10^{18}$ gacha yetadi, ularning ko'paytmasi `long long` ga sig'maydi; ishoralar ko'paytmasi esa xavfsiz.
- Dasturda bo'lish ham, haqiqiy son ham yo'q, shuning uchun javob aniq.
- Nol uzunlikdagi kesma alohida tekshirilmaydi: $A=B$ bo'lsa $d_1=d_2=0$, `onSegment(c, d, a)` esa nuqtaning $CD$ da yotishini to'g'ri aniqlaydi.

## Misol

Namunadagi testlar uchun $d_1,\dots,d_4$ qiymatlari (dastur ularning faqat ishorasini ishlatadi):

| № | $d_1$ | $d_2$ | $d_3$ | $d_4$ | 1-qadam | 2-qadam | Javob |
|---|---|---|---|---|---|---|---|
| 1 | 16 | −16 | −16 | 16 | ha | — | `YES` |
| 2 | 2 | −2 | −7 | −3 | yo'q | hech bir uch | `NO` |
| 3 | 0 | −8 | −8 | 0 | yo'q | $C$ $AB$ da | `YES` |
| 4 | 0 | 12 | 6 | −6 | yo'q | $C$ $AB$ da | `YES` |
| 5 | 0 | 0 | 0 | 0 | yo'q | $C$ $AB$ da | `YES` |
| 6 | 0 | 0 | 0 | 0 | yo'q | hech bir uch | `NO` |
| 7 | 0 | 0 | 0 | 0 | yo'q | $A$ $CD$ da | `YES` |

2-testda $d_1,d_2$ qarama-qarshi, lekin $d_3,d_4$ ikkalasi manfiy: $A$ va $B$ $CD$ chizig'ining bir tomonida. 5- va 6-testlar 1-qadamda bir xil ko'rinadi, ularni faqat 2-qadam ajratadi: $(1,0)$ nuqta $[(0,0),(2,0)]$ ichida, $(3,3)$ va $(5,5)$ esa $[(0,0),(2,2)]$ dan tashqarida.

## Murakkablik

Har bir test 1-qadamda 4 ta vektor ko'paytma, 2-qadamda eng ko'pi bilan 4 ta `onSegment` (har birida bitta vektor va bitta skalyar ko'paytma) oladi. Bu $O(1)$, jami vaqt **$O(t)$**: $t=10^5$ da eng ko'pi bilan $8\cdot10^5$ ta vektor va $4\cdot10^5$ ta skalyar ko'paytma. Qo'shimcha xotira **$O(1)$**.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `struct P`, `sgn` va `onSegment` e'lon qilingan, ko'pburchakning `n` ta uchi `p[0]`, …, `p[n-1]` aylanib chiqish tartibida berilgan va tomonlari o'zaro kesishmaydi deb hisoblaymiz.

### Nuqta ko'pburchak ichidami?

$q$ nuqtadan o'ngga gorizontal nur chiqaramiz va u ko'pburchak tomonlarini necha marta kesishini sanaymiz. Har bir kesishishda nur ichkaridan tashqariga yoki aksincha o'tadi, shuning uchun toq son — ichkarida, juft son — tashqarida. Bu **nur otish usuli (ray casting)** deyiladi. Avval chegarani tekshiramiz, keyin har bir tomonni pastki uchidan yuqori uchiga yo'naltiramiz. Tomon nurni kesadi, agar $q_y$ uning $[y_{\text{past}},\,y_{\text{yuqori}})$ yarim ochiq oralig'ida bo'lsa va $q$ tomondan chapda yotsa ($\vec{ab}\times\vec{aq}>0$), ya'ni kesishish nuqtasi $q$ dan o'ngda bo'lsa.

```cpp
// 0 — tashqarida, 1 — ichkarida, 2 — chegarada
int inPolygon(const vector<P>& p, P q) {
    int n = p.size();
    bool in = false;
    for (int i = 0; i < n; i++) {
        P a = p[i], b = p[(i + 1) % n];
        if (onSegment(a, b, q)) return 2;
        if (a.y > b.y) swap(a, b);                  // a — pastki uch
        if (a.y <= q.y && q.y < b.y && (b - a).cross(q - a) > 0) in = !in;
    }
    return in ? 1 : 0;
}
```

"O'yiq" beshburchak $(0,0)$, $(4,0)$, $(4,4)$, $(2,1)$, $(0,4)$ va $q=(1,1)$ ni olaylik. Nur o'yiqning pastki uchi $(2,1)$ dan o'tadi: bu uch ikkala qo'shni tomonning pastki uchi, shuning uchun ikki marta sanaladi va juft-toqlik o'zgarmaydi. Keyin nur $x=4$ dagi tomonni kesadi: jami 3 ta, toq — nuqta ichkarida. Gorizontal tomonlar yarim ochiq shart tufayli hech qachon sanalmaydi. Bitta so'rov $O(n)$ vaqt oladi.

### Kesmadagi butun nuqtalar

Ikkala koordinatasi butun bo'lgan nuqta **panjara nuqtasi (lattice point)** deyiladi. $A$ va $B$ panjara nuqtalari bo'lsa, $AB$ kesmada uchlari bilan birga $\gcd(|x_B-x_A|,\,|y_B-y_A|)+1$ ta panjara nuqtasi bor:

```cpp
long long cnt = gcd(llabs(b.x - a.x), llabs(b.y - a.y)) + 1;   // ikkala uchi ham
```

$g=\gcd(|dx|,|dy|)$ bo'lsin. $A$ dan $(dx/g,\,dy/g)$ qadam bilan yursak, $g$ qadamda $B$ ga yetamiz va $g+1$ ta panjara nuqtasidan o'tamiz. Boshqasi yo'q: kesmadagi nuqta $A+s\cdot(dx,dy)$ ko'rinishida, va u panjara nuqtasi bo'lsa, $s\cdot dx$ va $s\cdot dy$ butun. "EKUB, EKUK va Evklid algoritmi" darsidagi kengaytirilgan Evklid algoritmiga ko'ra, $dx\cdot x+dy\cdot y=g$ bo'ladigan butun $x,y$ mavjud. Demak, $s\cdot g=(s\cdot dx)\,x+(s\cdot dy)\,y$ ham butun va $s=k/g$. Masalan, $(0,0)$–$(6,4)$ da $\gcd(6,4)+1=3$ ta nuqta: $(0,0)$, $(3,2)$, $(6,4)$. $A=B$ bo'lsa, $\gcd(0,0)=0$ va javob 1.

### Pik teoremasi

Uchlari panjara nuqtalarida bo'lgan, tomonlari o'zaro kesishmaydigan ko'pburchak uchun **Pik teoremasi (Pick's theorem)** o'rinli:

$$
S=I+\frac B2-1,
$$

bunda $I$ — ichkaridagi, $B$ — chegaradagi panjara nuqtalari soni. $S$ ni Gauss formulasi, $B$ ni tomonlar bo'yicha EKUB lar yig'indisi beradi: har bir tomon o'zining bitta uchisiz sanaladi, shuning uchun uchlar ikki marta sanalmaydi. Shundan $I=(2S-B+2)/2$:

```cpp
long long s2 = 0, B = 0;
for (int i = 0; i < n; i++) {
    P a = p[i], b = p[(i + 1) % n];
    s2 += a.cross(b);
    B += gcd(llabs(b.x - a.x), llabs(b.y - a.y));
}
long long I = (llabs(s2) - B + 2) / 2;
```

$(0,0)$, $(4,0)$, $(0,4)$ uchburchagida $2S=16$, $B=4+4+4=12$, $I=(16-12+2)/2=3$: bular $(1,1)$, $(1,2)$, $(2,1)$. Teoremani isbotsiz qabul qilamiz. Vaqt $O(n\log C)$, bunda $C$ — koordinatalar chegarasi.

### Qavariq qobiq

Barcha nuqtalarni o'z ichiga olgan eng kichik qavariq ko'pburchak **qavariq qobiq (convex hull)** deyiladi: mixlar atrofiga tortilgan rezinka shaklini oladi. **Andrew algoritmi (monotone chain)** nuqtalarni $(x,y)$ bo'yicha saralaydi va chapdan o'ngga pastki zanjirni quradi. Yangi nuqta oxirgi ikki nuqta bilan chapga burilish hosil qilmasa ($\times\le0$), oxirgi nuqta tashlab yuboriladi. Keyin xuddi shu ish o'ngdan chapga yuqori zanjir uchun takrorlanadi.

```cpp
vector<P> convexHull(vector<P> p) {               // nuqtalar har xil
    if (p.size() <= 1) return p;
    sort(p.begin(), p.end(), [](const P& a, const P& b) {
        return a.x != b.x ? a.x < b.x : a.y < b.y;
    });
    vector<P> h;
    for (int pass = 0; pass < 2; pass++) {        // 0 — pastki, 1 — yuqori zanjir
        size_t start = h.size();
        for (const P& q : p) {
            while (h.size() >= start + 2 &&
                   (h.back() - h[h.size() - 2]).cross(q - h[h.size() - 2]) <= 0)
                h.pop_back();
            h.push_back(q);
        }
        h.pop_back();                             // u keyingi zanjirning boshi
        reverse(p.begin(), p.end());
    }
    return h;
}
```

Natija soat miliga teskari tartibda, bir chiziqda yotgan ortiqcha uchlarsiz chiqadi. `start` yuqori zanjir qurilayotganda pastki zanjirni o'chirib yubormaslik uchun kerak. $(0,0)$, $(2,1)$, $(4,0)$, $(3,2)$, $(4,4)$, $(1,3)$, $(0,4)$, $(2,2)$, $(2,0)$ uchun qobiq: $(0,0)$, $(4,0)$, $(4,4)$, $(0,4)$. Har bir nuqta har bir zanjirga bir marta qo'shilib, ko'pi bilan bir marta olinadi, shuning uchun saralashdan keyingi ish $O(n)$, jami $O(n\log n)$.

## Ko'p uchraydigan xatolar

### Faqat ichki kesishishni tekshirish

2-qadamni unutgan dastur namunadagi 3-, 4-, 5- va 7-testlarda `NO` deydi. Masala "kamida bitta umumiy nuqta" haqida bo'lsa, tegishish ham kesishishdir. Shartni o'qing: ba'zan aynan ichki kesishish so'raladi, unda 2-qadam olib tashlanadi.

### Shartni `<= 0` bilan soddalashtirish

G'oya bo'limidagi savolni eslang: bir chiziqda yotgan, lekin ajralgan kesmalar (6-test) uchun hamma $d_i=0$ va dastur `YES` deydi. Nol orientatsiya "kesishadi" degani emas — uchlarni `onSegment` bilan tekshiring.

### Nurning uchdan o'tishi

Ko'pburchak ichidagi nuqtada yopiq oraliq $[y_{\text{past}},\,y_{\text{yuqori}}]$ ishlatilsa, nur uchdan o'tganda ikki marta sanaladi. Romb $(2,0)$, $(4,2)$, $(2,4)$, $(0,2)$ va uning markazi $(2,2)$ uchun nur $(4,2)$ uchidan o'tadi: yopiq oraliq 2 ta kesishish beradi va markaz "tashqarida" bo'lib qoladi. Yarim ochiq oraliq to'g'ri 1 ni beradi.

### Pik teoremasida $B$ ni uchlar soni deb olish

$B$ — chegaradagi barcha panjara nuqtalari, faqat uchlar emas. Yuqoridagi uchburchakda uchlar 3 ta, lekin $B=12$. $B=3$ olinsa, $I=(16-3+2)/2$ butun ham chiqmaydi.

> [!WARNING]
> `d1 * d2 < 0` ni ishorasiz, to'g'ridan-to'g'ri vektor ko'paytmalar bilan yozmang. Koordinatalar $10^9$ gacha bo'lsa, har bir ko'paytma $8\cdot10^{18}$ gacha, ularning ko'paytmasi esa $6{,}4\cdot10^{37}$ gacha yetadi va `long long` to'lib ketadi. Avval `sgn` bilan ishoraga o'ting.

## Xulosa

- Ikki kesma kesishadi $\iff$ ichki kesishish ($d_1d_2<0$ va $d_3d_4<0$) yoki birorta uch boshqa kesmada yotadi.
- Bo'lish va haqiqiy sonlar kerak emas; ishoralarni `sgn` orqali solishtiring.
- Ko'pburchak ichidagi nuqta: avval chegara, keyin nur kesishishlarining juft-toqligi, yarim ochiq oraliq qoidasi bilan.
- Kesmada $\gcd(|dx|,|dy|)+1$ ta panjara nuqtasi bor; Pik teoremasi: $S=I+B/2-1$.
- Qavariq qobiq: saralash va ikki zanjir, $O(n\log n)$.

**Qachon kerak?** "Kesishadimi?", "to'siqqa urilmaydimi?", "nuqta hudud ichidami?", "nechta butun nuqta?", "hammasini o'rab oladigan eng kichik ko'pburchak" kabi savollarda. Bu kursning oxirgi darsi: endi siz bilgan vektor amallari aylanalar, yarim tekisliklar va qavariq ko'pburchaklar bilan ishlaydigan murakkabroq geometriya algoritmlarining poydevori bo'ladi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Kesma | Segment | Ikki uchi bilan berilgan to'g'ri chiziq bo'lagi. |
| Ichki kesishish | Proper intersection | Kesmalarning ikkalasining ham ichki nuqtasida kesishishi. |
| Nur otish usuli | Ray casting | Nurning ko'pburchak tomonlarini kesishlari soni juft-toqligidan foydalanish. |
| Panjara nuqtasi | Lattice point | Ikkala koordinatasi butun bo'lgan nuqta. |
| Pik teoremasi | Pick's theorem | $S=I+B/2-1$ — panjara ko'pburchagi yuzi va nuqtalari orasidagi bog'lanish. |
| Qavariq qobiq | Convex hull | Barcha nuqtalarni o'z ichiga olgan eng kichik qavariq ko'pburchak. |

### O'zingizni tekshiring

1. $AB$: $(0,0)$–$(6,3)$, $CD$: $(2,1)$–$(4,5)$. $d_1,\dots,d_4$ ni toping. Javob qaysi qadamda aniqlanadi?
2. $(-3,2)$–$(9,-7)$ kesmada nechta panjara nuqtasi bor?
3. $(0,0)$, $(5,0)$, $(5,3)$, $(0,3)$ to'rtburchagi uchun $I$ ni Pik teoremasi bilan toping va sanab tekshiring.
4. Qavariq qobiq kodida `<= 0` ni `< 0` ga almashtirsak, yuqoridagi misolda nima o'zgaradi?
5. $n$ uchli ko'pburchak va $q$ ta nuqta so'rovi uchun nur otish usuli qancha vaqt oladi? Nega chegarani alohida, birinchi bo'lib tekshiramiz?

<details>
<summary>Javoblarni ko'rish</summary>

1. $d_1=(6,3)\times(2,1)=0$, $d_2=(6,3)\times(4,5)=18$, $d_3=(2,4)\times(-2,-1)=6$, $d_4=(2,4)\times(4,2)=-12$. 1-qadam bajarilmaydi ($d_1=0$), lekin 2-qadamda $C=(2,1)$ $AB$ da yotadi: $(-2,-1)\cdot(4,2)=-10\le0$. Javob `YES`.
2. $\gcd(12,9)+1=3+1=4$ ta: $(-3,2)$, $(1,-1)$, $(5,-4)$, $(9,-7)$.
3. $2S=30$, $B=5+3+5+3=16$, $I=(30-16+2)/2=8$. Sanash: $x\in\{1,2,3,4\}$, $y\in\{1,2\}$ — $4\cdot2=8$.
4. Bir chiziqda yotgan chegara nuqtalari ham qobiqqa kiradi: $(0,0)$, $(2,0)$, $(4,0)$, $(4,4)$, $(0,4)$.
5. Har bir so'rov $O(n)$, jami $O(nq)$. Chegaradagi nuqta uchun nurning juft-toqligi ma'nosiz: tomon ustidagi nuqtani ichkari yoki tashqari deb hisoblash tasodifga bog'liq bo'lib qoladi.

</details>
