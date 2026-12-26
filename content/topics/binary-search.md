---
summary: "Saralangan massivda kerakli o'rinni O(log n) da topish: lo/hi o'zgarmas sharti, lower_bound va upper_bound."
prerequisites: [brute-force]
---

## Kirish

Do'stingiz 1 dan 1000 gacha bitta son o'yladi. Siz "O'ylagan soning 500 dan kichikmi?" kabi savol berasiz, u "ha" yoki "yo'q" deydi. Sonlarni birma-bir so'rasangiz, 999 ta savol ketishi mumkin. Har safar qolgan sonlarning o'rtasini so'rasangiz, har bir javob ularning yarmini chiqarib tashlaydi. Shunda 10 ta savol yetadi.

Bu darsda saralangan massivda kerakli o'rinni shu usul bilan topishni va chegaralarda adashmaslikni o'rganasiz.

## Muammo

$n$ ta butun sondan iborat massiv berilgan. Keyin $q$ ta so'rov keladi. Har birida $l$ va $r$ beriladi, qiymati $l\le a_i\le r$ bo'lgan elementlar sonini chiqarish kerak. Bu yerda $l$ va $r$ — o'rinlar emas, **qiymatlar** chegarasi. So'rovlar davomida massiv o'zgarmaydi.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $n$ ta butun son, keyingi $q$ ta qatorda $l$ va $r$.
- **Chiqish:** har bir so'rovga alohida qatorda mos elementlar soni.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $|a_i|\le10^9$, $-10^9\le l\le r\le10^9$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
8 4
5 1 9 3 7 3 12 5
3 7
4 4
10 100
-5 3
```

Chiqish:

```text
5
0
1
3
```

$(3,7)$ so'roviga 5, 3, 7, 3, 5 mos keladi. 4 ga teng element yo'q. $(10,100)$ ga faqat 12, $(-5,3)$ ga esa 1, 3, 3 mos.

Eng sodda usul — har bir so'rovda butun massivni ko'rib chiqish:

```cpp
int cnt = 0;
for (int i = 0; i < n; i++)
    if (l <= a[i] && a[i] <= r) cnt++;
```

Jami $nq=200\,000\cdot200\,000=4\cdot10^{10}$ ta tekshiruv bo'ladi. Bu 2 soniyaga sig'maydi.

Vaqt qayerga ketyapti? Har bir tekshiruv faqat bitta element haqida xabar beradi: "12 katta ekan" degan javobdan qolgan elementlar haqida hech narsa bilmaymiz.

## G'oya

### Yarmini tashlab yuboramiz

Avval massivni saralaymiz: $1,3,3,5,5,7,9,12$. Endi $(3,7)$ so'roviga mos elementlar yonma-yon turadi. Demak, ikkita o'rinni topish yetadi: birinchi "3 dan kichik emas" element va birinchi "7 dan katta" element.

Birinchisini qo'lda qidiramiz. O'rinlar kodda bo'lgani kabi 0 dan boshlanadi. Ikkita belgi qo'yamiz: `lo` turgan joyda son 3 dan kichik, `hi` turgan joyda esa kichik emas. Boshida hali hech narsa bilmaymiz, shuning uchun ularni massivdan tashqariga qo'yamiz: $-1$ va $8$ ga. `mid` — hozir tekshirilayotgan o'rin, `#` — tashlab yuborilgan joy.

```text
-1   0   1   2   3   4   5   6   7   8
     1   3   3   5   5   7   9  12
--------------------------------------
lo             mid                  hi
lo     mid      hi   #   #   #   #   #
lo mid  hi   #   #   #   #   #   #   #
 #  lo  hi   #   #   #   #   #   #   #
```

1. O'rtadagi element 5, u 3 dan kichik emas. O'ngdagilar undan ham kichik bo'lolmaydi, demak birinchi mos o'rin 3 dan o'ngda emas: `hi = 3`.
2. Qolgan qismning o'rtasida 3 turibdi. U ham mos: `hi = 1`.
3. O'rtada 1 turibdi, u kichik. Chapga qarashning foydasi yo'q: `lo = 0`.
4. `lo` va `hi` yonma-yon qoldi. Ular orasida tekshirilmagan element yo'q, javob — `hi`, ya'ni 1.

Sakkizta element uchun uchta tekshiruv yetdi. Endi xuddi shunday 7 dan katta birinchi elementni qidiramiz:

```text
-1   0   1   2   3   4   5   6   7   8
     1   3   3   5   5   7   9  12
--------------------------------------
lo             mid                  hi
 #   #   #   #  lo     mid          hi
 #   #   #   #   #   #  lo mid      hi
 #   #   #   #   #   #  lo  hi   #   #
```

5 katta emas, 7 ham katta emas — ikki marta chap qism tashlandi. 9 katta, javob — 6. Mos elementlar 1-o'rindan boshlanib, 6-o'rindan oldin tugaydi: $6-1=5$ ta.

**Saralangan massivda o'rtadagi bitta tekshiruv qolgan elementlarning yarmini chiqarib tashlaydi.**

### Ikkilik qidiruv

Har bir o'ringa "ha" yoki "yo'q" javob beradigan shart **predikat (predicate)** deyiladi. Bizda ikkita predikat bor: "$a_i\ge3$" va "$a_i>7$". Saralangan massivda ikkalasi ham avval faqat "yo'q", keyin faqat "ha" beradi. Bunday shart **monoton predikat (monotone predicate)** deyiladi:

```text
yo'q yo'q ... yo'q | ha ha ... ha
```

Chegaradagi birinchi "ha" ni har safar yarmini tashlab topish usuli **ikkilik qidiruv (binary search)** deyiladi.

1. `lo = -1`, `hi = n` qo'yamiz.
2. `hi - lo > 1` ekan, o'rtadagi `mid` ni olamiz.
3. `mid` da javob "ha" bo'lsa, `hi = mid`. Aks holda `lo = mid`.
4. Sikl tugagach, `hi` — birinchi "ha", `lo` — oxirgi "yo'q".

> [!IMPORTANT]
> Bu kursda ikkilik qidiruv doim bitta shablon bilan yoziladi. `lo` har doim chap guruhda, `hi` har doim o'ng guruhda. Sikl sharti — `hi - lo > 1`, o'rtasi — `mid = lo + (hi - lo) / 2`.

$x$ dan kichik bo'lmagan birinchi o'rinni $\text{lower}(x)$, $x$ dan katta birinchi o'rinni $\text{upper}(x)$ deb belgilasak:

$$
\text{javob}(l,r)=\text{upper}(r)-\text{lower}(l)
$$

Namunada $\text{upper}(7)-\text{lower}(3)=6-1=5$.

> [!NOTE]
> To'xtang va o'ylang: massivda $-1$ va $n$ o'rinlari yo'q. Sikl ichida `mid` ularga teng bo'lib qolishi mumkinmi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. Sikl ishlayotganda `lo` va `hi` orasida kamida bitta o'rin bor. `mid` doim shu oraliqdan olinadi: `lo < mid < hi`. Demak, $-1$ va $n$ hech qachon o'qilmaydi.

</details>

### Nega bu to'g'ri?

Har qadamdan keyin bitta narsa to'g'ri qoladi: **`lo` da javob "yo'q", `hi` da "ha".** Bunday tasdiq **o'zgarmas shart (invariant)** deyiladi. Biz `lo` ga faqat "yo'q" chiqqan `mid` ni, `hi` ga faqat "ha" chiqqan `mid` ni yozamiz.

Oxirida `lo = 0`, `hi = 1` bo'ldi: 0-o'rinda "yo'q", 1-o'rinda "ha". Oraliqda boshqa o'rin qolmagani uchun 1 — birinchi "ha".

<details>
<summary>To'liq isbot</summary>

Boshida $-1$-o'rinda $-\infty$, $n$-o'rinda $+\infty$ turibdi deb hisoblaymiz, shuning uchun o'zgarmas shart bajariladi. Har qadamda $lo<mid<hi$, demak $hi-lo$ kamayadi va sikl tugaydi. Oxirida $hi=lo+1$. Predikat monoton: $lo$ va undan chapdagi hamma o'rinlar "yo'q", $hi$ va undan o'ngdagilar "ha". Demak, $hi$ — birinchi "ha".

Har qadamda $hi-lo$ ko'pi bilan $\lceil(hi-lo)/2\rceil$ ga tushadi. Boshida u $n+1$ ga teng, shuning uchun qadamlar soni $\lceil\log_2(n+1)\rceil$ dan oshmaydi.

</details>

## Amalga oshirish

Chizmadagi ikki qidiruv — ikkita funksiya: `firstAtLeast` (kichik bo'lmagan birinchisi) va `firstGreater` (katta birinchisi).

> [!NOTE] C++ eslatma: `const vector<int>& a`
> `&` belgisi massivni nusxalamasdan, o'zini uzatadi. U bo'lmasa, har bir chaqiruvda $n$ ta element nusxalanib, vaqt behuda ketardi. `const` esa funksiya massivni o'zgartirmasligini bildiradi.

```cpp
#include <bits/stdc++.h>
using namespace std;

// a[i] >= x bo'lgan birinchi o'rin (bunday o'rin bo'lmasa n).
int firstAtLeast(const vector<int>& a, int x) {
    int lo = -1, hi = (int)a.size();
    while (hi - lo > 1) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= x) hi = mid;
        else lo = mid;
    }
    return hi;
}

// a[i] > x bo'lgan birinchi o'rin (bunday o'rin bo'lmasa n).
int firstGreater(const vector<int>& a, int x) {
    int lo = -1, hi = (int)a.size();
    while (hi - lo > 1) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > x) hi = mid;
        else lo = mid;
    }
    return hi;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    sort(a.begin(), a.end());

    for (int i = 0; i < q; i++) {
        int l, r;
        cin >> l >> r;
        cout << firstGreater(a, r) - firstAtLeast(a, l) << '\n';
    }

    return 0;
}
```

- Ikki funksiyaning farqi — bitta belgi: `>=` va `>`.
- `mid` ni `(lo + hi) / 2` deb ham topish mumkin. Lekin katta chegaralarda `lo + hi` yig'indisi `int` ga sig'masligi mumkin, `lo + (hi - lo) / 2` esa xavfsiz.
- `int` yetadi: qiymatlar $10^9$ dan oshmaydi va ular qo'shilmaydi, faqat solishtiriladi.

## Misol

$a=[9,4,6,4]$, so'rov $(1,6)$. Saralangach: $[4,4,6,9]$. Massivda 1 dan kichik element yo'q. `firstAtLeast(a, 1)`:

| № | $\mathtt{lo}$ | $\mathtt{hi}$ | $\mathtt{mid}$ | $\mathtt{a[mid]}$ | Harakat |
|---|---|---|---|---|---|
| 1 | $-1$ | $4$ | $1$ | $4$ | ha: `hi = 1` |
| 2 | $-1$ | $1$ | $0$ | $4$ | ha: `hi = 0` |

`hi - lo` 1 ga teng bo'ldi, natija 0. `lo` joyidan qimirlamadi: "yo'q" degan o'rin umuman uchramadi.

Endi `firstGreater(a, 6)`:

| № | $\mathtt{lo}$ | $\mathtt{hi}$ | $\mathtt{mid}$ | $\mathtt{a[mid]}$ | Harakat |
|---|---|---|---|---|---|
| 1 | $-1$ | $4$ | $1$ | $4$ | yo'q: `lo = 1` |
| 2 | ? | ? | ? | ? | ? |
| 3 | ? | ? | ? | ? | ? |

Oxirgi ikki qadamni o'zingiz to'ldiring. Dastur bu so'rovga nima chiqaradi? $(10,20)$ so'roviga-chi?

<details>
<summary>Tekshirish</summary>

2-qadam: `lo = 1`, `hi = 4`, `mid = 2`. `a[2] = 6` katta emas — `lo = 2`.

3-qadam: `lo = 2`, `hi = 4`, `mid = 3`. `a[3] = 9` katta — `hi = 3`.

Natija 3, javob $3-0=3$: 4, 4 va 6. $(10,20)$ so'rovida ikkala funksiya ham 4 qaytaradi, chunki 10 dan kichik bo'lmagan element yo'q. Javob $4-4=0$.

</details>

## Murakkablik

Bitta qidiruvda har qadam qolgan qismni ikki baravar qisqartiradi. $n=2\cdot10^5$ da ko'pi bilan 18 qadam kerak, chunki $2^{18}=262\,144$. Demak, bitta so'rov $O(\log n)$.

Saralash $O(n\log n)$ vaqt oladi. Umumiy vaqt **$O((n+q)\log n)$**, xotira $O(n)$.

| Usul | So'rovlardagi tekshiruvlar |
|---|---|
| Sodda usul | $4\cdot10^{10}$ |
| Ikkilik qidiruv | $2\cdot18\cdot2\cdot10^5=7{,}2\cdot10^6$ |

Saralash bunga taxminan $3{,}6\cdot10^6$ ta amal qo'shadi va hammasi 2 soniyaga bemalol sig'adi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `vector<int> a` saralangan, `n` — uning uzunligi, yuqoridagi ikki funksiya tayyor.

### Standart `lower_bound` va `upper_bound`

"$x$ soni massivda necha marta uchraydi?"

C++ da ikkala qidiruv tayyor turibdi: **`lower_bound`** — bizning `firstAtLeast`, **`upper_bound`** — `firstGreater`. Ular o'rin raqamini emas, elementga ko'rsatkichni (iteratorni) qaytaradi. Undan `a.begin()` ni ayirsak, o'rin raqami chiqadi:

```cpp
int i = lower_bound(a.begin(), a.end(), x) - a.begin();  // birinchi a[i] >= x
int j = upper_bound(a.begin(), a.end(), x) - a.begin();  // birinchi a[j] > x
int cntX = j - i;
```

Namunadagi massivda $x=5$ uchun $i=3$, $j=5$, demak 5 ikki marta uchraydi. `set` da esa `s.lower_bound(x)` deb yoziladi: umumiy funksiya u yerda $O(n)$ ishlaydi.

### Element bormi va qo'shni qiymatlar

"Har bir so'rovda $x$ ga eng yaqin elementni toping."

$x$ dan kichik bo'lmagan eng kichik element — `a[i]`, undan oldingi `a[i - 1]` esa $x$ dan kichik. Eng yaqin element shu ikkitadan biri:

```cpp
int i = firstAtLeast(a, x);
int best;
if (i == 0) best = a[0];           // chapda element yo'q
else if (i == n) best = a[n - 1];  // o'ngda element yo'q
else if ((long long)a[i] - x < (long long)x - a[i - 1]) best = a[i];
else best = a[i - 1];
```

Ayirma $2\cdot10^9$ gacha yetgani uchun `long long` da hisoblanadi. $x$ ning o'zi bor-yo'qligini `i < n && a[i] == x` sharti aytadi.

### Umumiy shablon va prefiks yig'indilar

"Do'kon har kuni musbat daromad qiladi. Jami daromad birinchi marta nechanchi kuni $S$ ga yetadi?" ($S\ge1$)

Bu yerda ikkilik qidiruv — yechimning ikkinchi qadami. Avval "Prefiks yig'indi" darsidagi `p` massivini tuzamiz. Daromadlar musbat, demak `p` o'sadi va "$p_k\ge S$" sharti monoton:

```cpp
int lo = 0, hi = n + 1;  // p[0] = 0 < S — "yo'q"; n + 1 — massivdan tashqarida
while (hi - lo > 1) {
    int mid = lo + (hi - lo) / 2;
    if (p[mid] >= S) hi = mid;
    else lo = mid;
}
// hi — birinchi mos kun; hi == n + 1 bo'lsa, S ga yetilmaydi
```

Shablon massiv elementlariga bog'liq emas: shart monoton bo'lsa, yetadi. Shart avval "ha", keyin "yo'q" bersa ham sikl o'zgarmaydi. Unda `lo` "ha" guruhida turadi va javob — oxirgi "ha", ya'ni `lo`.

## Ko'p uchraydigan xatolar

### Massivni saralashni unutish

Dastur xato bermaydi, jimgina noto'g'ri son chiqaradi. Qarshi misol: $a=[5,1,9,3]$, so'rov $(3,9)$ — 3 o'rniga 2 chiqadi. Tuzatish: so'rovlardan oldin `sort`.

### `0` va `n - 1` dan boshlash

`lo = 0`, `hi = n - 1` deb yozsak, chetdagi elementlar tekshirilmay qoladi. Qarshi misol: $a=[5,6]$ da `firstAtLeast(a, 1)` 0 o'rniga 1 qaytaradi. Tuzatish: `lo = -1`, `hi = n`.

### `while (lo < hi)` deb yozish

`hi = lo + 1` bo'lganda `mid` yana `lo` ga teng chiqadi va `lo = mid` hech narsani o'zgartirmaydi. $a=[1,2]$, $x=2$ da sikl cheksiz aylanadi. Tuzatish: `while (hi - lo > 1)`. Boshqa kitoblardagi `lo = mid + 1` boshqa shablonga tegishli, ularni aralashtirmang.

### O'ng chegarada ham `firstAtLeast` ishlatish

> [!WARNING]
> `firstAtLeast(a, r) - firstAtLeast(a, l)` yozilsa, $r$ ga teng elementlar yo'qoladi. Namunadagi $(3,7)$ so'rovida 5 o'rniga 4 chiqadi. Javob to'g'risidan 1 ga farq qiladigan bunday xato **bittaga adashish (off-by-one)** deyiladi. $(4,4)$ so'rovida esa javob to'g'ri chiqadi, shuning uchun xato ko'rinmay qolishi mumkin. Tuzatish: o'ng chegara uchun `firstGreater`.

## Xulosa

- Saralangan massivda bitta tekshiruv qolgan elementlarning yarmini chiqarib tashlaydi, qidiruv $O(\log n)$.
- `lo` doim "yo'q" da, `hi` doim "ha" da turadi. Boshida `lo = -1`, `hi = n`, sikl — `hi - lo > 1`.
- $[l,r]$ dagi elementlar soni: `firstGreater(a, r) - firstAtLeast(a, l)`.
- Qidiruvni uch holatda sinang: hammasi "ha", hammasi "yo'q" va $n=1$.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "qiymati $l$ dan $r$ gacha nechta", "$x$ dan kichik nechta" | `sort`, keyin ikkita o'rin farqi |
| "$x$ necha marta uchraydi", "$x$ bormi" | `lower_bound` va `upper_bound` |
| "$x$ ga eng yaqin element" | topilgan o'rin va uning chap qo'shnisi |
| musbat sonlar va "yig'indi birinchi marta qachon $S$ ga yetadi" | prefiks yig'indi ustida ikkilik qidiruv |
| $n,q\le2\cdot10^5$, sodda usul har so'rovda butun massivni ko'radi | saralash mumkinmi, tekshiring |

**Ishlamaydi:** shart monoton bo'lmasa. Masalan, saralanmagan massivda o'rtadagi element qolganlari haqida hech narsa aytmaydi. So'rovlar orasida massiv o'zgarib tursa ham bu usul yaramaydi: har safar qayta saralash qimmat.

**Adashtirmang:** qiymatlar $10^6$ gacha bo'lsa, "Chastota massivi" va "Prefiks yig'indi" darslaridagi usullar so'rovga $O(1)$ da javob beradi. Qiymatlar $10^9$ gacha bo'lsa, bunday jadval xotiraga sig'maydi — ikkilik qidiruv kerak.

Keyingi darsda shu shablonni massiv o'rinlariga emas, masala javobining o'ziga qo'llaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ikkilik qidiruv | Binary search | Har qadamda qolgan nomzodlarning yarmini tashlab qidirish usuli. |
| Predikat | Predicate | Har bir o'ringa "ha" yoki "yo'q" javob beradigan shart. |
| Monoton predikat | Monotone predicate | Avval faqat "yo'q", keyin faqat "ha" beradigan shart. |
| O'zgarmas shart | Invariant | Algoritmning har qadamidan keyin to'g'ri qoladigan tasdiq. |
| `lower_bound` | Lower bound | Saralangan massivda $a_i\ge x$ bo'lgan birinchi o'rin. |
| `upper_bound` | Upper bound | Saralangan massivda $a_i>x$ bo'lgan birinchi o'rin. |
| Bittaga adashish | Off-by-one error | O'rin yoki chegarani 1 ga noto'g'ri olish xatosi. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $a=[2,4,4,4,8,10]$. `firstAtLeast(a, 4)` va `firstGreater(a, 4)` nimaga teng? $(3,8)$ so'roviga javob nechta?
2. Xato qayerda? $a=[1,2]$, `firstAtLeast` da sikl sharti `while (lo < hi)`. $x=2$ da `lo` va `hi` qanday o'zgaradi?
3. Bu yerda shu usul ishlaydimi? Massivni saralash mumkin emas, har bir so'rovda "$l$-o'rindan $r$-o'ringacha elementlar yig'indisi" so'raladi.
4. $n=10^6$ bo'lsa, bitta qidiruv ko'pi bilan necha qadam bajaradi?
5. Hamma elementlar $x$ dan kichik. `firstAtLeast(a, x)` nima qaytaradi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 1 va 4. Javob: `firstGreater(a, 8)` $=5$, `firstAtLeast(a, 3)` $=1$, farqi 4.
2. Boshida `lo = -1`, `hi = 2`. Keyin `lo = 0`, so'ng `hi = 1`. Endi `mid = 0`, `lo = 0` — hech narsa o'zgarmaydi, sikl tugamaydi.
3. Yo'q. Bu yerda qiymat emas, o'rinlar oralig'i berilgan va qidiradigan narsa yo'q. Prefiks yig'indi kerak.
4. 20 qadam: $2^{20}=1\,048\,576$, $10^6+1$ dan kam emas.
5. `n` ni, ya'ni massivdan tashqaridagi o'rinni. Shuning uchun `a[i]` ni o'qishdan oldin `i < n` ni tekshiring.

</details>
