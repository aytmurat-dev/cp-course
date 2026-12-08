---
summary: "Ikki son va massivning EKUB hamda EKUK ini Evklid algoritmi bilan O(log) vaqtda, to'lib ketishsiz topish."
prerequisites: [primes]
---

## Kirish

Bekatdan ikki avtobus soat 8:00 da birga jo'naydi: birinchisi har 12 daqiqada, ikkinchisi har 18 daqiqada qatnaydi. Ular yana qachon birga jo'naydi? 12 ga ham, 18 ga ham bo'linadigan eng kichik musbat son 36, demak 8:36 da. Boshqa savol: $18\times12$ o'lchamli taxtani bir xil kvadratlarga qoldiqsiz bo'lmoqchimiz — kvadrat tomoni eng ko'pi bilan qancha bo'ladi? Javob 6: u 18 ni ham, 12 ni ham bo'ladi. Maktabda bunday sonlarni tub ko'paytuvchilarga ajratib topgansiz. Bu darsda esa ularni $10^9$ gacha sonlar uchun bir necha o'nta amalda topadigan Evklid algoritmini o'rganasiz.

## Muammo

"Tub sonlar" darsidagi $d\mid a$ belgisini eslang. $d\mid a$ va $d\mid b$ bo'lsa, $d$ soni $a$ va $b$ ning **umumiy bo'luvchisi (common divisor)** deyiladi. Ularning eng kattasi **EKUB — eng katta umumiy bo'luvchi (greatest common divisor, gcd)** deyiladi va $\gcd(a,b)$ deb yoziladi. Masalan, 12 va 18 ning umumiy bo'luvchilari 1, 2, 3, 6, demak $\gcd(12,18)=6$.

$a\mid m$ bo'lsa, $m$ soni $a$ ning **karralisi (multiple)** deyiladi. $a$ ga ham, $b$ ga ham bo'linadigan eng kichik musbat son **EKUK — eng kichik umumiy karrali (least common multiple, lcm)** deyiladi, belgisi $\operatorname{lcm}(a,b)$. 12 ning karralilari 12, 24, 36, …, 18 niki 18, 36, …, shuning uchun $\operatorname{lcm}(12,18)=36$.

$n$ ta musbat butun son berilgan. Ularning barchasi uchun EKUB va EKUK ni toping.

- **Kirish:** birinchi qatorda $n$, ikkinchi qatorda $a_1,a_2,\dots,a_n$.
- **Chiqish:** birinchi qatorda EKUB, ikkinchi qatorda EKUK.
- **Cheklovlar:** $1\le n\le10^5$, $1\le a_i\le10^9$; javobdagi EKUK $10^{18}$ dan oshmasligi kafolatlanadi.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3
12 18 30
```

Chiqish:

```text
6
180
```

Uchala sonni bo'ladigan eng katta son 6. $180=12\cdot15=18\cdot10=30\cdot6$ esa uchalasiga bo'linadigan eng kichik musbat son.

Bir nechta sonning EKUB ini ketma-ket topish mumkin: $\gcd(a_1,a_2,a_3)=\gcd(\gcd(a_1,a_2),a_3)$, EKUK uchun ham xuddi shunday. Demak, asosiy ish — ikki sonning EKUB ini tez topish. Eng sodda yo'l — $d$ ni $\min(a,b)$ dan pastga qarab tekshirish, bu bitta juftga $10^9$ tagacha qadam. "Tub sonlar" darsidagi usul bilan $a$ ning bo'luvchilarini $O(\sqrt a)$ da sanab chiqish tezroq, lekin baribir har bir juftga $\sqrt{10^9}\approx31\,623$ qadam, $10^5$ ta son uchun esa taxminan $3{,}2\cdot10^9$ amal kerak. Bu sekin.

## G'oya

### Kvadratlarni kesib tashlaymiz

$18\times12$ taxtani olaylik. Tomoni $s$ bo'lgan kvadratlar uni qoldiqsiz qoplashi uchun $s\mid18$ va $s\mid12$ bo'lishi kerak. Taxtadan $12\times12$ kvadratni kesib olsak, $6\times12$ bo'lak qoladi. $s\mid12$ bo'lsa, "$s\mid18$" sharti "$s\mid6$" sharti bilan teng kuchli, chunki $18=12+6$. Demak, katta taxtani qoplaydigan kvadratlar aynan kichik bo'lakni qoplaydiganlar.

$6\times12$ bo'lakdan ikkita $6\times6$ kvadrat kesamiz va hech narsa qolmaydi. Javob 6. Har bir kesish — kattadan kichikni ayirish, bir xil kichik sonni ko'p marta ayirish esa qoldiq olish bilan barobar. $a$ ni $b$ ga bo'lgandagi qoldiqni $a\bmod b$ deb yozamiz (C++ da `a % b`). Shunda:

$$
\gcd(a,b)=\gcd(b,\;a\bmod b),\qquad \gcd(a,0)=a.
$$

Ikkinchi son 0 bo'lguncha $(a,b)$ juftini $(b,\;a\bmod b)$ ga almashtirib borish **Evklid algoritmi (Euclidean algorithm)** deyiladi. Taxta misolida: $(18,12)\to(12,6)\to(6,0)$, javob 6.

### EKUK — EKUB orqali

Maktabdan ma'lum yoyilmalarni olaylik: $12=2^2\cdot3$, $18=2\cdot3^2$. EKUB har bir tub ko'paytuvchining kichik darajasini oladi: $2\cdot3=6$. EKUK esa kattasini: $2^2\cdot3^2=36$. Har bir tub son uchun kichik va katta darajalar yig'indisi ikkala sondagi darajalar yig'indisiga teng, shuning uchun

$$
\gcd(a,b)\cdot\operatorname{lcm}(a,b)=a\cdot b.
$$

Tekshiramiz: $6\cdot36=216=12\cdot18$. Demak, $\operatorname{lcm}(a,b)=\dfrac{a}{\gcd(a,b)}\cdot b$. **Avval bo'lamiz, keyin ko'paytiramiz:** $a/\gcd(a,b)$ butun son, ko'paytma esa EKUK ning o'zi, undan katta oraliq qiymat yo'q. $a\cdot b$ ni avval hisoblasak, u EKUK dan $\gcd(a,b)$ marta katta bo'ladi va to'lib ketishi mumkin.

### Massiv uchun

$g=0$ dan boshlab har bir $a_i$ uchun $g\leftarrow\gcd(g,a_i)$, $l=1$ dan boshlab esa $l\leftarrow\operatorname{lcm}(l,a_i)$ qilamiz.

> [!NOTE]
> To'xtang va o'ylang: nega EKUB ni 0 dan boshlash mumkin, EKUK ni esa 1 dan boshlash kerak?

0 har qanday songa bo'linadi ($0=x\cdot0$), shuning uchun 0 va $x$ ning umumiy bo'luvchilari — $x$ ning bo'luvchilari, ya'ni $\gcd(0,x)=x$. Algoritm ham shuni beradi: $(0,x)\to(x,0)$. EKUK da esa 1 betaraf: $\operatorname{lcm}(1,x)=x$. $l=0$ dan boshlasak, formula $0/x\cdot x=0$ beradi va javob doim 0 bo'lib qoladi.

### Nega bu to'g'ri?

$a$ ni $b$ ga bo'lamiz: $a=qb+r$, bunda $r=a\bmod b$. Agar $d\mid a$ va $d\mid b$ bo'lsa, $d$ soni $r=a-qb$ ni ham bo'ladi. Aksincha, $d\mid b$ va $d\mid r$ bo'lsa, $d$ soni $a=qb+r$ ni ham bo'ladi. Demak, $(a,b)$ va $(b,r)$ juftlarining umumiy bo'luvchilari **bir xil to'plam**, ularning eng kattasi ham bir xil.

Har qadamda ikkinchi son kamayadi ($r<b$) va manfiy bo'lmaydi, shuning uchun bir kun 0 ga yetadi. $(g,0)$ juftining umumiy bo'luvchilari — $g$ ning bo'luvchilari, eng kattasi $g$. Bundan muhim natija chiqadi: **$a$ va $b$ ning har bir umumiy bo'luvchisi $\gcd(a,b)$ ni bo'ladi.** Massiv bo'yicha ketma-ket hisoblash shunga tayanadi: $d$ soni $a_1,a_2,a_3$ ni bo'lishi uchun $\gcd(a_1,a_2)$ va $a_3$ ni bo'lishi yetarli va zarur.

Tezlik. $a\ge b>0$ bo'lsa, $a\bmod b<a/2$. Haqiqatan, $b\le a/2$ bo'lsa, $a\bmod b<b\le a/2$; $b>a/2$ bo'lsa, $a\bmod b=a-b<a/2$. $(a,b)\to(b,r)\to(r,\dots)$: ikki qadamda birinchi son $a$ dan $r<a/2$ ga tushadi. Demak, qadamlar soni taxminan $2\log_2a$ dan oshmaydi, $10^9$ uchun bu 60 ga yaqin. Amalda bundan ham kam: $10^9\ge a\ge b$ bo'lsa, qadamlar 42 tadan oshmaydi, eng yomon holat esa qo'shni Fibonachchi sonlari, masalan $\gcd(701\,408\,733,\;433\,494\,437)$. Ko'pi bilan ikki qadamdan keyin ikkala son ham $\min(a,b)$ dan oshmaydi, shuning uchun vaqt $O(\log\min(a,b))$.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

long long euclid(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;

    long long g = 0, l = 1;   // gcd(0, x) = x, lcm(1, x) = x
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        g = euclid(g, x);
        l = l / euclid(l, x) * x;   // avval bo'lamiz, keyin ko'paytiramiz
    }

    cout << g << '\n' << l << '\n';
    return 0;
}
```

- $a<b$ bo'lsa, birinchi qadam sonlarni almashtiradi, chunki `a % b == a`: $(12,18)\to(18,12)$. Sonlarni oldindan tartiblash shart emas.
- `l / euclid(l, x) * x` natijasi yangi EKUK ga teng. Oraliq EKUK lar oxirgi javobning bo'luvchilari, demak ular ham $10^{18}$ dan oshmaydi va `long long` ga (taxminan $9{,}22\cdot10^{18}$ gacha) sig'adi.
- `l * x / euclid(l, x)` tartibida esa $l\cdot x$ $10^{18}\cdot10^9=10^{27}$ gacha yetib, to'lib ketadi.
- Massivning o'zini saqlamaymiz: har bir son o'qilishi bilan $g$ va $l$ ga qo'shiladi. $n=1$ da javob $a_1$ va $a_1$.

> [!TIP]
> C++17 da `<numeric>` sarlavhasida tayyor `gcd(a, b)` va `lcm(a, b)` bor (`bits/stdc++.h` ularni ham ulaydi). `lcm` ham avval bo'ladi, lekin natija turga sig'masa, u ham to'g'ri javob bermaydi.

## Misol

Evklid algoritmini kattaroq juftlikda, $\gcd(1071,462)$ da kuzatamiz:

| Qadam | $a$ | $b$ | $a=q\cdot b+r$ | $r=a\bmod b$ |
|---|---|---|---|---|
| 1 | 1071 | 462 | $1071=2\cdot462+147$ | 147 |
| 2 | 462 | 147 | $462=3\cdot147+21$ | 21 |
| 3 | 147 | 21 | $147=7\cdot21+0$ | 0 |
| 4 | 21 | 0 | — | to'xtaymiz |

$\gcd(1071,462)=21$. Yoyilmalar bilan tekshiramiz: $1071=3^2\cdot7\cdot17$, $462=2\cdot3\cdot7\cdot11$, umumiy qismi $3\cdot7=21$. EKUK: $1071/21\cdot462=51\cdot462=23\,562$.

Endi namunadagi massiv uchun asosiy sikl:

| $i$ | $a_i$ | yangi $g$ | $\gcd(l,a_i)$ | yangi $l$ |
|---|---|---|---|---|
| boshi | — | 0 | — | 1 |
| 1 | 12 | $\gcd(0,12)=12$ | $\gcd(1,12)=1$ | $1/1\cdot12=12$ |
| 2 | 18 | $\gcd(12,18)=6$ | $\gcd(12,18)=6$ | $12/6\cdot18=36$ |
| 3 | 30 | $\gcd(6,30)=6$ | $\gcd(36,30)=6$ | $36/6\cdot30=180$ |

Dastur 6 va 180 ni chiqaradi. 2-qatordagi $l=36$ — kirishdagi avtobuslar javobi bilan bir xil.

## Murakkablik

Har bir son uchun `euclid` ikki marta chaqiriladi. `euclid(g, x)` da ikkala son $10^9$ dan oshmaydi. `euclid(l, x)` da $l$ $10^{18}$ gacha bo'lsa ham, birinchi qadamdayoq juftlik $(x,\;l\bmod x)$ ga aylanadi va keyin sonlar $x\le10^9$ dan oshmaydi. Shuning uchun har bir chaqiruv 45 tadan kam qadam oladi.

Jami **$O(n\log A)$** vaqt, bunda $A=\max a_i$: eng ko'pi bilan $10^5\cdot2\cdot45=9\cdot10^6$ ta bo'lish amali. Massivni saqlamaganimiz uchun qo'shimcha xotira $O(1)$.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `euclid` funksiyasi tayyor, `a` esa 1-indeksli, uzunligi `n` bo'lgan `long long` massiv deb hisoblaymiz.

### Bitta elementsiz EKUB

Masala: massivdan bitta elementni o'chirib, qolganlarining EKUB ini eng katta qiling. Har bir $i$ uchun EKUB ni qaytadan hisoblash $O(n^2\log A)$ vaqt oladi. "Prefiks yig'indi" darsidagi g'oyani qo'llaymiz, faqat yig'indi o'rniga EKUB olamiz: $pre_i=\gcd(a_1,\dots,a_i)$, $suf_i=\gcd(a_i,\dots,a_n)$, $pre_0=suf_{n+1}=0$. Unda $a_i$ siz qolgan elementlar EKUB i $\gcd(pre_{i-1},suf_{i+1})$.

```cpp
vector<long long> pre(n + 2, 0), suf(n + 2, 0);
for (int i = 1; i <= n; i++) pre[i] = euclid(pre[i - 1], a[i]);
for (int i = n; i >= 1; i--) suf[i] = euclid(suf[i + 1], a[i]);

long long best = 0;
for (int i = 1; i <= n; i++) {
    best = max(best, euclid(pre[i - 1], suf[i + 1]));   // a[i] siz
}
```

$a=[12,18,7,30]$ uchun $pre=[12,6,1,1]$, $suf=[1,1,1,30]$. 7 ni o'chirsak, $\gcd(pre_2,suf_4)=\gcd(6,30)=6$ — bu eng yaxshi javob. Vaqt $O(n\log A)$. E'tibor bering: prefiks yig'indidagi $p_r-p_{l-1}$ kabi "ayirish" EKUB da yo'q, shuning uchun ixtiyoriy $[l,r]$ oraliq EKUB ini ikki prefiksdan olib bo'lmaydi.

### Kengaytirilgan Evklid algoritmi

Evklid algoritmi EKUB bilan birga shunday butun $x$ va $y$ ni ham topa oladi: $ax+by=\gcd(a,b)$. Bu **kengaytirilgan Evklid algoritmi (extended Euclidean algorithm)** deyiladi. Agar $(b,\;a\bmod b)$ jufti uchun $bx_1+(a\bmod b)y_1=g$ topilgan bo'lsa, $a\bmod b=a-\lfloor a/b\rfloor\cdot b$ ni qo'yib, $a\cdot y_1+b\cdot(x_1-\lfloor a/b\rfloor y_1)=g$ ni olamiz. "Rekursiya asoslari" darsidagidek yozamiz:

```cpp
long long extEuclid(long long a, long long b, long long& x, long long& y) {
    if (b == 0) { x = 1; y = 0; return a; }   // a*1 + 0*0 = a
    long long x1, y1;
    long long g = extEuclid(b, a % b, x1, y1);
    x = y1;
    y = x1 - (a / b) * y1;
    return g;
}
```

$\gcd(1071,462)$ uchun $x=-3$, $y=7$ chiqadi: $1071\cdot(-3)+462\cdot7=-3213+3234=21$. Rekursiya chuqurligi Evklid qadamlari soniga teng, ya'ni bir necha o'nta. Bu usul keyingi darsda modul bo'yicha bo'lishda yana uchraydi.

### Farqlarning EKUB i

Isbotdagi fikr ayirish uchun ham to'g'ri: $\gcd(u,v)=\gcd(u,\;v-u)$. Masala: massiv va $q$ ta so'rov beriladi; har bir so'rovda $x$ uchun $\gcd(a_1+x,\dots,a_n+x)$ ni toping. Har so'rovda $n$ ta EKUB olish $O(nq\log A)$ vaqt oladi. Lekin $(a_i+x)-(a_1+x)=a_i-a_1$ ayirmasi $x$ ga bog'liq emas:

$$
\gcd(a_1+x,\dots,a_n+x)=\gcd(a_1+x,\;D),\qquad D=\gcd(|a_2-a_1|,\dots,|a_n-a_1|).
$$

```cpp
long long D = 0;
for (int i = 2; i <= n; i++) D = euclid(D, llabs(a[i] - a[1]));
// har bir so'rov x uchun:
long long ans = euclid(a[1] + x, D);
```

$a=[1,25,121,169]$ uchun $D=\gcd(24,120,168)=24$. $x=1$ da $\gcd(2,24)=2$ — tekshiring: $\gcd(2,26,122,170)=2$. $x=7$ da $\gcd(8,24)=8$. Jami vaqt $O((n+q)\log A)$.

## Ko'p uchraydigan xatolar

### Avval ko'paytirib, keyin bo'lish

`a * b / gcd(a, b)` ikkita `int` uchun $a,b\approx10^5$ dayoq buziladi: $10^{10}$ `int` ga sig'maydi. `long long` da ham massiv bo'ylab $l\cdot x$ $10^{27}$ gacha o'sishi mumkin. Har doim `a / gcd(a, b) * b` tartibida yozing.

### EKUB ni 1 dan boshlash

`g = 1` bilan boshlansa, $\gcd(1,x)=1$ bo'lgani uchun javob doim 1 chiqadi. EKUB uchun boshlang'ich qiymat 0 yoki $a_1$, EKUK uchun 1 yoki $a_1$ bo'lsin. Xatoni namunadagi kabi umumiy bo'luvchisi 1 dan katta bo'lgan test darhol ko'rsatadi.

### Manfiy sonlar

C++ da `%` natijasi bo'linuvchining ishorasini oladi: `-18 % 12 == -6`. Shuning uchun `euclid(12, -18)` $-6$ qaytaradi, `euclid(-12, 18)` esa $6$. Ta'rif bo'yicha EKUB musbat: kirishda manfiy son bo'lishi mumkin bo'lsa, avval `llabs` bilan musbat qiling yoki modullar bilan ishlaydigan `std::gcd` dan foydalaning.

### EKUK chegarasini tekshirmaslik

> [!WARNING]
> EKUK juda tez o'sadi: 1 dan 43 gacha sonlarning EKUK i $9\,419\,588\,158\,802\,421\,600\approx9{,}4\cdot10^{18}$ — bu `long long` chegarasidan ($\approx9{,}22\cdot10^{18}$) katta. Shartda kafolat bo'lmasa, ko'paytirishdan oldin `l / g > LIMIT / x` ni tekshiring. Javobning, masalan, $10^9+7$ ga bo'lgandagi qoldig'i so'ralsa ham, $l$ ni oraliqda qoldiq bilan almashtirib bo'lmaydi: keyingi $\gcd(l,x)$ noto'g'ri chiqadi.

## Xulosa

- Evklid algoritmi: $\gcd(a,b)=\gcd(b,\;a\bmod b)$, $\gcd(a,0)=a$; vaqt $O(\log\min(a,b))$.
- Isbotning asosi: $(a,b)$ va $(b,\;a\bmod b)$ juftlarining umumiy bo'luvchilari bir xil.
- $\operatorname{lcm}(a,b)=a/\gcd(a,b)\cdot b$ — avval bo'lish, keyin ko'paytirish.
- Massiv uchun $g=0$ va $l=1$ dan boshlab ketma-ket hisoblaymiz.
- EKUB da ayirish yo'q, lekin prefiks va suffiks EKUB lari "bitta elementsiz" savoliga javob beradi.

**Qachon kerak?** "Teng bo'laklarga bo'ling", "eng katta umumiy o'lcham", "qachon yana birga uchrashadi", "kasrni qisqartiring" kabi shartlarda. Keyingi darsda qoldiqlar bilan hisoblashni — modulli arifmetikani — va katta darajalarni tez hisoblashni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Umumiy bo'luvchi | Common divisor | Ikkala sonni ham qoldiqsiz bo'ladigan son. |
| EKUB | Greatest common divisor (gcd) | Eng katta umumiy bo'luvchi. |
| Karrali | Multiple | Berilgan songa qoldiqsiz bo'linadigan son. |
| EKUK | Least common multiple (lcm) | Eng kichik musbat umumiy karrali. |
| Evklid algoritmi | Euclidean algorithm | $(a,b)$ ni $(b,\;a\bmod b)$ ga almashtirib, EKUB ni topish. |
| Kengaytirilgan Evklid algoritmi | Extended Euclidean algorithm | EKUB bilan birga $ax+by=\gcd(a,b)$ tenglikdagi $x,y$ ni topish. |

### O'zingizni tekshiring

1. $\gcd(84,36)$ ni Evklid algoritmi bilan toping, qadamlarni yozing. $\operatorname{lcm}(84,36)$ nechaga teng?
2. `euclid(5, 15)` qaysi juftliklardan o'tadi?
3. $l=6\cdot10^{17}$, $x=10^9$. Nega `l * x / euclid(l, x)` to'lib ketadi, `l / euclid(l, x) * x` esa yo'q? Natija nechaga teng?
4. $a=[8,12,20,9]$. Qaysi elementni o'chirsak, qolganlarining EKUB i eng katta bo'ladi? $pre$ va $suf$ ni yozing.
5. Nega Evklid algoritmi doim to'xtaydi? Nega qadamlar soni taxminan $2\log_2a$ dan oshmaydi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $84=2\cdot36+12$, $36=3\cdot12+0$, demak $\gcd=12$. $\operatorname{lcm}=84/12\cdot36=7\cdot36=252$.
2. $(5,15)\to(15,5)\to(5,0)$, javob 5. Birinchi qadam sonlarni almashtirdi.
3. $10^9\mid6\cdot10^{17}$, shuning uchun $\gcd=10^9$. $l\cdot x=6\cdot10^{26}$ `long long` ga sig'maydi, $l/10^9\cdot x=6\cdot10^8\cdot10^9=6\cdot10^{17}$ esa sig'adi. $x\mid l$ bo'lgani uchun EKUK $l$ ning o'zi.
4. $pre=[8,4,4,1]$, $suf=[1,1,1,9]$. 9 ni o'chirsak, $\gcd(pre_3,suf_5)=\gcd(4,0)=4$; boshqa elementlarni o'chirganda javob 1. Demak, 9 ni o'chiramiz, javob 4.
5. Ikkinchi son har qadamda qat'iy kamayadi va manfiy bo'lmaydi. $a\ge b$ da $a\bmod b<a/2$, shuning uchun har ikki qadamda birinchi son kamida ikki baravar kichrayadi.

</details>
