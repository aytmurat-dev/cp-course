---
summary: "Saralangan massiv bo'ylab ikkita indeksni surib, kerakli juftlikni O(n^2) o'rniga O(n) vaqtda topish."
prerequisites: [brute-force, prefix-sums]
---

## Kirish

Sizga 15 ming so'mlik sovg'a sertifikati berildi, lekin do'kon qaytim bermaydi. Mahsulotlar narxi arzonidan qimmatiga qarab tartiblangan ro'yxatda yozilgan. Siz ikkita turli mahsulot olib, sertifikatni so'mi-so'migacha ishlatmoqchisiz. Barcha juftliklarni tekshirib chiqish mumkin, ammo ro'yxat tartiblangani bu ishni ancha qisqartiradi. Bu darsda saralangan massivning ikki chetidan bir-biriga qarab yuradigan ikkita indeks yordamida kerakli juftlikni chiziqli, ya'ni $O(n)$ vaqtda topishni o'rganasiz.

## Muammo

$n$ ta butun son **kamaymaydigan tartibda (non-decreasing order)** berilgan: $a_1\le a_2\le\dots\le a_n$. Ya'ni har bir element oldingisidan kichik emas, teng qiymatlar ham bo'lishi mumkin. Shuningdek, $x$ soni berilgan. $i<j$ va $a_i+a_j=x$ shartini qanoatlantiradigan ikkita o'rinni toping.

- **Kirish:** birinchi qatorda $n$ va $x$, ikkinchi qatorda kamaymaydigan tartibdagi $n$ ta son.
- **Chiqish:** bitta qatorda $i$ va $j$ ($i<j$). Bir nechta javob bo'lsa, istalganini chiqaring. Bunday juftlik bo'lmasa, $-1$.
- **Cheklovlar:** $2\le n\le2\cdot10^5$, $1\le a_i\le10^9$, $1\le x\le2\cdot10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 15
1 2 4 7 11 15
```

Chiqish:

```text
3 5
```

$a_3+a_5=4+11=15$. Bu yagona mos juftlik: masalan, $1+15=16$ va $7+11=18$ ortiqcha, $2+11=13$ esa yetmaydi.

"Brute force va Big-O" darsidagi kabi barcha juftliklarni tekshirsak, $n(n-1)/2$ ta tekshiruv kerak. $n=2\cdot10^5$ da bu $19\,999\,900\,000$ ta — vaqt chegarasiga sig'maydi. Bundan tashqari, bu usul massiv saralanganidan umuman foydalanmaydi: aralash tartibdagi $[15,1,7,2,11,4]$ uchun ham xuddi shuncha ish qiladi.

## G'oya

### Eng arzon va eng qimmat

Sertifikat misoliga qaytamiz. Eng arzon va eng qimmat mahsulotni olamiz: $1+15=16$ — sertifikatdan 1 ming ortiq. Bundan 15 ming so'mlik mahsulot haqida qat'iy xulosa chiqadi: u eng arzon mahsulot bilan ham sig'madi, qolganlari esa undan arzon emas. Demak, 15 hech qanday mos juftlikka kirmaydi va uni ro'yxatdan o'chiramiz.

Qolgan ro'yxatda yana chetdagilarni olamiz: $1+11=12$, bu safar 3 ming yetmaydi. Endi 1 ni o'chiramiz: u hatto qolganlarning eng qimmati bilan ham yetmadi. $2+11=13$ — yana kam, 2 ni o'chiramiz. $4+11=15$ — topdik.

Har bir taqqoslash bitta mahsulotni butunlay chiqarib tashladi. $n$ ta mahsulotda ko'pi bilan $n-1$ ta taqqoslashdan keyin yo juftlik topiladi, yo bitta mahsulot qoladi.

### Ikki ko'rsatkich

Biz faqat chetlardan o'chiramiz, shuning uchun qolgan ro'yxat har doim massivning uzluksiz bo'lagi $a_l,a_{l+1},\dots,a_r$ bo'ladi. Uni ikkita indeks bilan ifodalaymiz: `l` — chap chet, `r` — o'ng chet. Massiv bo'ylab yuradigan bunday indeks **ko'rsatkich (pointer)** deyiladi, usulning o'zi esa **ikki ko'rsatkich (two pointers)**. Bu yerdagi ko'rsatkich oddiy `int` indeks, C++ dagi `int*` kabi ko'rsatkich turi emas.

1. $l=1$, $r=n$ qo'yamiz.
2. $l<r$ ekan, $a_l+a_r$ ni $x$ bilan solishtiramiz:
   - teng bo'lsa, javob $(l,r)$;
   - kichik bo'lsa, $l$ ni bittaga oshiramiz;
   - katta bo'lsa, $r$ ni bittaga kamaytiramiz.
3. Ko'rsatkichlar uchrashsa ($l=r$), juftlik yo'q.

**Yig'indi kichik bo'lsa — chap ko'rsatkich o'ngga, katta bo'lsa — o'ng ko'rsatkich chapga.**

> [!NOTE]
> To'xtang va o'ylang: $a_l+a_r>x$ bo'lganda $r$ o'rniga $l$ ni o'ngga sursak nima bo'ladi?

Massiv saralangani uchun $a_{l+1}\ge a_l$, demak $a_{l+1}+a_r\ge a_l+a_r>x$. Yig'indi kamaymaydi: biz $x$ dan uzoqlashamiz yoki joyimizda qolamiz. Yig'indini kamaytirishning yagona yo'li — $r$ ni chapga surish.

### Nega bu to'g'ri?

Har bir o'chirilgan element hech qanday mos juftlikka kirmasligini ko'rsatamiz. Faraz qilaylik, $a_l+a_r>x$. Qolgan har qanday $i$ ($l\le i<r$) uchun $a_i\ge a_l$, shuning uchun $a_i+a_r\ge a_l+a_r>x$. Demak, $a_r$ qolgan elementlarning hech biri bilan $x$ bermaydi. $a_l+a_r<x$ holi simmetrik: har qanday $j$ ($l<j\le r$) uchun $a_l+a_j\le a_l+a_r<x$.

Shunday qilib, har qadamdan keyin quyidagi tasdiq to'g'ri qoladi: **o'rinlaridan kamida bittasi $[l,r]$ dan tashqarida bo'lgan juftlik javob bo'la olmaydi.** Algoritm davomida saqlanib qoladigan bunday tasdiq **o'zgarmas shart (invariant)** deyiladi. Boshida u o'z-o'zidan to'g'ri: tashqarida element yo'q. Ko'rsatkichlar uchrashganda $[l,r]$ ichida juftlik qolmaydi, demak $-1$ to'g'ri javob. Mos juftlik bor bo'lsa, algoritm uni o'tkazib yubormaydi.

Mulohaza bitta xossaga tayanadi: chap ko'rsatkich o'ngga yurganda $a_l$ kamaymaydi, o'ng ko'rsatkich chapga yurganda $a_r$ oshmaydi. Bu **monotonlik (monotonicity)** — ikki ko'rsatkich usulining asosi. Massiv saralanmagan bo'lsa, monotonlik yo'qoladi va usul javobni o'tkazib yuborishi mumkin.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long x;
    cin >> n >> x;

    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    int l = 0, r = n - 1;
    while (l < r) {
        long long sum = a[l] + a[r];
        if (sum == x) {
            cout << l + 1 << ' ' << r + 1 << '\n';
            return 0;
        }
        if (sum < x) l++;  // a[l] qolganlarning eng kattasi bilan ham yetmadi
        else r--;          // a[r] qolganlarning eng kichigi bilan ham oshib ketdi
    }

    cout << -1 << '\n';
    return 0;
}
```

- Kodda indekslar 0 dan boshlanadi; javob chiqarilganda `l + 1` va `r + 1` — shartdagi 1-indeksli o'rinlar.
- `l < r` sharti elementni o'zi bilan juftlashga yo'l qo'ymaydi.
- Yig'indi $2\cdot10^9$ gacha yetadi. Bu `int` ning eng katta qiymati $2\,147\,483\,647$ ga juda yaqin: $a_i$ chegarasi $1{,}1\cdot10^9$ bo'lganida ham to'lib ketardi. Shuning uchun elementlar va yig'indi `long long` da.
- Har bir qadamda `l` oshadi yoki `r` kamayadi, shuning uchun sikl albatta tugaydi.

## Misol

$a=[1,2,4,7,11,15]$, $x=15$. Jadvalda o'rinlar 1 dan raqamlangan.

| Qadam | $l$ | $r$ | $a_l$ | $a_r$ | $a_l+a_r$ | Harakat |
|---|---|---|---|---|---|---|
| 1 | 1 | 6 | 1 | 15 | 16 | $16>15$: 15 o'chiriladi, $r=5$ |
| 2 | 1 | 5 | 1 | 11 | 12 | $12<15$: 1 o'chiriladi, $l=2$ |
| 3 | 2 | 5 | 2 | 11 | 13 | $13<15$: 2 o'chiriladi, $l=3$ |
| 4 | 3 | 5 | 4 | 11 | 15 | teng: javob `3 5` |

To'rt qadamda javob topildi, to'liq tanlash esa $6\cdot5/2=15$ ta juftlikni ko'rib chiqardi. Masalan, $(1,3)$ yoki $(2,4)$ juftligi hech qachon tekshirilmadi: ular o'chirilgan element orqali allaqachon rad etilgan edi.

## Murakkablik

Boshida $r-l=n-1$. Javob topilmagan har bir qadamda bu ayirma aynan bittaga kamayadi va 0 ga yetganda sikl to'xtaydi. Demak, qadamlar soni ko'pi bilan $n-1$, vaqt **$O(n)$**. Xotira — massivning o'zi, $O(n)$; qo'shimcha xotira $O(1)$.

Bizning chegaralarda bu ko'pi bilan $199\,999$ ta qadam — to'liq tanlashdagi $19\,999\,900\,000$ ta tekshiruvdan aynan $10^5$ marta kam. Massiv $2\cdot10^5$ ta `long long`, taxminan 1,6 MB.

Tezlikning sababi: ko'rsatkichlar hech qachon orqaga qaytmaydi. Har bir ko'rsatkich massiv bo'ylab ko'pi bilan bir marta o'tadi, shuning uchun ularning jami yurgan yo'li $2n$ dan oshmaydi. Bu fikr keyingi variantlarda ham, keyingi darsda ham asosiy baholash vositasi bo'ladi.

Massiv saralanmagan holda berilsa, avval `sort` qilinadi: $O(n\log n)$, taxminan $2\cdot10^5\cdot18\approx3{,}6\cdot10^6$ amal. Unda umumiy vaqtni saralash belgilaydi, ikki ko'rsatkich qismi baribir $O(n)$.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda massiv `a` (0-indeksli, `vector<long long>`), uning uzunligi `n` va masaladagi boshqa sonlar allaqachon o'qilgan deb hisoblaymiz.

### Massiv saralanmagan bo'lsa

Ko'p masalalarda massiv aralash tartibda beriladi, javob esa **asl** o'rinlar bilan so'raladi. Unda har bir qiymatni o'z o'rni bilan juftlab, juftliklarni saralaymiz:

```cpp
vector<pair<long long, int>> b(n);
for (int i = 0; i < n; i++) b[i] = {a[i], i + 1};  // qiymat va asl o'rin (1 dan)
sort(b.begin(), b.end());

int l = 0, r = n - 1;
while (l < r && b[l].first + b[r].first != x) {
    if (b[l].first + b[r].first < x) l++;
    else r--;
}
if (l < r) cout << min(b[l].second, b[r].second) << ' ' << max(b[l].second, b[r].second) << '\n';
else cout << -1 << '\n';
```

`pair` lar avval birinchi maydon bo'yicha saralanadi, shuning uchun `b[i].first` kamaymaydigan tartibda turadi. Masalan, $[15,1,7,2,11,4]$, $x=15$ uchun `5 6` chiqadi: $a_5+a_6=11+4$. Saralash tufayli vaqt $O(n\log n)$.

### Ikki saralangan massivni birlashtirish

Kamaymaydigan tartibdagi `a` ($n$ ta) va `b` ($m$ ta) massivlardan bitta saralangan massiv hosil qilamiz. Bu amal **birlashtirish (merge)** deyiladi. Ikkala massiv boshiga bittadan ko'rsatkich qo'yamiz va har qadamda kichik elementni olamiz:

```cpp
vector<long long> c;
int i = 0, j = 0;
while (i < n && j < m) {
    if (a[i] <= b[j]) c.push_back(a[i++]);
    else c.push_back(b[j++]);
}
while (i < n) c.push_back(a[i++]);  // qolgan elementlar
while (j < m) c.push_back(b[j++]);
```

Bu yerda ko'rsatkichlar ikki xil massivda, lekin ikkalasi ham bir tomonga yuradi. Har qadamda ulardan biri bittaga suriladi, jami $n+m$ qadam: vaqt $O(n+m)$. Masalan, $[1,4,9]$ va $[2,3,10]$ dan $[1,2,3,4,9,10]$ chiqadi. Kutubxonadagi `merge` funksiyasi ham xuddi shu ishni bajaradi.

### Ayirmasi $k$ dan oshmaydigan juftliklar

Saralangan massivda $i<j$ va $a_j-a_i\le k$ bo'lgan juftliklar sonini topamiz ($k\ge0$). Endi ikkala ko'rsatkich ham o'ngga yuradi. Har bir $j$ uchun eng chapdagi mos $i$ ni izlaymiz: $a_j-a_i>k$ bo'lsa, $a_i$ juda kichik va $i$ ni oshiramiz. Shundan keyin $i$ dan $j-1$ gacha barcha o'rinlar $j$ bilan mos keladi:

```cpp
long long cnt = 0;
int i = 0;
for (int j = 0; j < n; j++) {
    while (a[j] - a[i] > k) i++;  // a[i] keyingi j lar bilan ham mos kelmaydi
    cnt += j - i;                 // i, i+1, ..., j-1 — hammasi mos
}
```

Nega $i$ ni orqaga qaytarish kerak emas? $a_j-a_i>k$ bo'lsa, har qanday $j'>j$ uchun $a_{j'}-a_i\ge a_j-a_i>k$: $a_i$ endi hech qachon kerak bo'lmaydi. Bu yana monotonlik.

`for` ichida `while` bor, lekin vaqt $O(n^2)$ emas. `i` faqat oshadi va $j$ dan o'tmaydi ($a_j-a_j=0\le k$), shuning uchun `i++` jami ko'pi bilan $n$ marta bajariladi. Bitta $j$ uchun ish ko'p bo'lishi mumkin, lekin biz barcha qadamlarning yig'indisini baholaymiz. Bunday hisob **amortizatsiyalangan tahlil (amortized analysis)** deyiladi; umumiy vaqt $O(n)$. Javob $n(n-1)/2$ gacha yetadi, shuning uchun `cnt` — `long long`.

### Yig'indisi $x$ dan oshmaydigan juftliklar soni

Asosiy masaladagi qarama-qarshi ko'rsatkichlar sanash uchun ham ishlaydi. $a_l+a_r\le x$ bo'lsa, $a_l$ ning $a_{l+1},\dots,a_r$ bilan yig'indilari ham $x$ dan oshmaydi — $r-l$ ta juftlik birdaniga sanaladi va $a_l$ o'chiriladi. Aks holda $a_r$ qolganlarning eng kichigi bilan ham $x$ dan oshadi va o'chiriladi:

```cpp
long long cnt = 0;
int l = 0, r = n - 1;
while (l < r) {
    if (a[l] + a[r] <= x) { cnt += r - l; l++; }  // (l, l+1), ..., (l, r)
    else r--;
}
```

Vaqt $O(n)$. Yig'indisi $[L,R]$ oralig'idagi juftliklar sonini ham shu funksiya bilan topish mumkin: "$\le R$" lar sonidan "$\le L-1$" lar sonini ayiramiz.

## Ko'p uchraydigan xatolar

### Saralanmagan massivda ishlatish

$a=[4,1,3]$, $x=4$ uchun algoritm $4+3>4$ dan keyin $r$ ni, $4+1>4$ dan keyin yana $r$ ni kamaytiradi va $-1$ chiqaradi. Holbuki $a_2+a_3=1+3=4$. Usul faqat saralangan massivda to'g'ri ishlaydi; shart buni kafolatlamasa, avval saralang.

### `l <= r` deb yozish

Shunda ko'rsatkichlar uchrashganda element o'zi bilan juftlanadi. $a=[1,4,6]$, $x=8$ uchun algoritm $l=r=2$ ga yetib, $4+4=8$ ni topadi va noto'g'ri `2 2` chiqaradi. To'g'ri javob $-1$, chunki ikkita turli o'rin kerak.

### Saralashdan keyin asl o'rinlarni yo'qotish

Massivni shunchaki `sort` qilsak, topilgan indekslar saralangan massivdagi o'rinlar bo'ladi, kirishdagi emas. Javob o'rinlar bilan so'ralsa, "Variantlar"dagi kabi qiymat va o'rin juftliklarini saralang. Faqat "bormi?" yoki "nechta?" deb so'ralsa, o'rinlar kerak emas.

### Juftliklar sonini `int` da saqlash

Sanash variantlarida javob $n(n-1)/2$ gacha yetadi: $n=2\cdot10^5$ da $19\,999\,900\,000$, bu `int` chegarasidan taxminan 9 marta katta. Hisoblagichni `long long` da oching.

> [!WARNING]
> Ko'rsatkichni qaysi tomonga surishni taxmin bilan tanlamang. Har bir surishdan oldin o'zingizdan so'rang: "Tashlab yuborilayotgan element haqiqatan hech qanday javobga kirmaydimi?" Bunga monotonlikka asoslangan aniq javob bo'lmasa, usul to'g'ri juftlikni o'tkazib yuborishi mumkin.

## Xulosa

- Ikki ko'rsatkich usulida har bir qadam bitta elementni butunlay chiqarib tashlaydi, shuning uchun qadamlar soni $O(n)$.
- Juftlik yig'indisi masalasida: $a_l+a_r<x$ bo'lsa `l++`, $a_l+a_r>x$ bo'lsa `r--`, tenglikda javob topildi.
- To'g'rilik monotonlikka tayanadi: massiv saralangan bo'lishi shart, aks holda avval $O(n\log n)$ saralash.
- Ko'rsatkichlar orqaga qaytmaydi: ichma-ich `while` bo'lsa ham ularning jami yurishi $O(n)$ (amortizatsiyalangan tahlil).
- Ko'rsatkichlar qarama-qarshi (juftlik yig'indisi) yoki bir tomonga (birlashtirish, ayirmasi $k$ dan oshmaydigan juftliklar) yurishi mumkin.

**Qachon kerak?** Masalada saralangan (yoki saralash mumkin bo'lgan) massiv va "yig'indisi yoki ayirmasi … bo'lgan juftlik", "nechta juftlik", "ikki ro'yxatni birlashtirish" kabi savollar bo'lsa. Keyingi darsda ikkala ko'rsatkich bir tomonga yurib, massivning uzluksiz bo'lagi — sirpanuvchi oyna chegaralarini belgilaydi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Kamaymaydigan tartib | Non-decreasing order | Har bir element oldingisidan kichik emas: $a_1\le a_2\le\dots\le a_n$. |
| Ko'rsatkich | Pointer | Massiv bo'ylab yuradigan indeks. |
| Ikki ko'rsatkich | Two pointers | Ikkita ko'rsatkichni orqaga qaytarmasdan surib, keraksiz variantlarni chiqarib tashlash usuli. |
| O'zgarmas shart | Invariant | Algoritmning har qadamidan keyin to'g'ri qoladigan tasdiq. |
| Monotonlik | Monotonicity | Ko'rsatkich bir tomonga yurganda qiymatning faqat oshishi (yoki faqat kamayishi). |
| Birlashtirish | Merge | Ikki saralangan massivdan bitta saralangan massiv hosil qilish. |
| Amortizatsiyalangan tahlil | Amortized analysis | Alohida qadamlarni emas, barcha qadamlarning jami ishini baholash. |

### O'zingizni tekshiring

1. $a=[1,2,4,7,11,15]$, $x=10$ uchun algoritmni qadam-baqadam bajaring. Nechta qadamdan keyin to'xtaydi va nima chiqaradi?
2. Nega sikl sharti `l < r`, `l <= r` emas? Misol keltiring.
3. $a=[4,1,3]$, $x=4$ uchun asosiy kod nima chiqaradi? Nega?
4. $a=[1,3,3,5]$, $k=2$ uchun "ayirmasi $k$ dan oshmaydigan juftliklar" kodi qanday javob beradi?
5. Shu variantda `for` ichida `while` bor. Nega vaqt $O(n^2)$ emas, $O(n)$?

<details>
<summary>Javoblarni ko'rish</summary>

1. $(1,6)$: $16>10$, $r=5$; $(1,5)$: $12>10$, $r=4$; $(1,4)$: $8<10$, $l=2$; $(2,4)$: $9<10$, $l=3$; $(3,4)$: $11>10$, $r=3$. Endi $l=r$: 5 qadamdan keyin $-1$ chiqadi. Bu $n-1$ — qadamlar sonining eng ko'p qiymati.
2. `l <= r` bo'lsa, element o'zi bilan juftlanadi: $[1,4,6]$, $x=8$ da `2 2` chiqadi, to'g'ri javob esa $-1$.
3. $-1$. Birinchi qadamda $4+3>4$, shuning uchun 3 o'chiriladi, garchi u 1 bilan javob bersa ham. Saralanmagan massivda $a_l$ eng kichik element emas, demak "$a_r$ qolganlarning eng kichigi bilan ham oshib ketdi" degan xulosa noto'g'ri.
4. 5. Mos juftliklar qiymatlari: $(1,3)$ ikki marta, $(3,3)$ bir marta, $(3,5)$ ikki marta. Kodda: $j=2$ da 1 ta, $j=3$ da 2 ta, $j=4$ da $i$ bittaga surilib yana 2 ta (o'rinlar 1 dan).
5. `i` faqat oshadi va $n$ dan oshib ketmaydi, shuning uchun `while` ichidagi `i++` butun dastur davomida ko'pi bilan $n$ marta bajariladi. `for` esa $n$ marta aylanadi — jami $O(n)$.

</details>
