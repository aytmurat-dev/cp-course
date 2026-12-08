---
summary: "Saralangan massivda kerakli o'rinni O(log n) da topish: lo/hi o'zgarmas sharti, lower_bound va upper_bound."
prerequisites: [brute-force]
---

## Kirish

Do'stingiz 1 dan 1000 gacha bitta son o'yladi. Siz istalgan $x$ ni aytib, "O'ylagan soning $x$ dan kichik emasmi?" deb so'rashingiz mumkin, u esa faqat "ha" yoki "yo'q" deb javob beradi. Sonlarni 2, 3, 4, … tartibida so'rasangiz, 999 ta savol kerak bo'lishi mumkin. Har safar qolgan nomzodlarning o'rtasini so'rasangiz, har bir javob ularning yarmini chiqarib tashlaydi va 10 ta savol yetadi, chunki $2^{10}=1024\ge1000$. Bu darsda shu g'oyani saralangan massivga qo'llashni, chegaralarni xatosiz yuritishni va standart `lower_bound`, `upper_bound` funksiyalaridan foydalanishni o'rganasiz.

## Muammo

$n$ ta butun sondan iborat massiv berilgan. Keyin $q$ ta so'rov keladi: har birida $l$ va $r$ beriladi, qiymati $l\le a_i\le r$ shartni qanoatlantiradigan elementlar sonini chiqarish kerak. E'tibor bering: bu yerda $l$ va $r$ — indekslar emas, **qiymatlar** chegarasi. So'rovlar davomida massiv o'zgarmaydi.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $n$ ta butun son, keyingi $q$ ta qatorda $l$ va $r$.
- **Chiqish:** har bir so'rovga alohida qatorda $[l,r]$ oralig'iga tushadigan elementlar soni.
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

$[3,7]$ oralig'iga 5, 3, 7, 3, 5 tushadi. 4 ga teng element yo'q. $[10,100]$ ga faqat 12, $[-5,3]$ ga esa 1, 3, 3 tushadi.

Eng sodda usul — har bir so'rovda massivni boshidan oxirigacha ko'rib, mos elementlarni sanash. Jami $nq=200\,000\cdot200\,000=4\cdot10^{10}$ ta tekshiruv — "Brute force va Big-O" darsidagi baho bo'yicha bu vaqtga sig'maydi. Qiymatlar kichik bo'lganda "Chastota massivi" va "Prefiks yig'indi" darslaridagi usullar bilan har bir so'rovga $O(1)$ da javob berish mumkin edi. Lekin bu yerda qiymatlar $-10^9$ dan $10^9$ gacha: jadvalga $2\cdot10^9+1$ ta katak, `int` bilan taxminan 8 GB xotira kerak bo'ladi.

## G'oya

### Saralash nima beradi?

Massivni saralaymiz va indekslarni koddagidek 0 dan boshlaymiz. Endi $[3,7]$ oralig'idagi elementlar massivda **yonma-yon** turadi:

| $i$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| $a_i$ | 1 | 3 | 3 | 5 | 5 | 7 | 9 | 12 |
| $a_i\ge3$? | yo'q | ha | ha | ha | ha | ha | ha | ha |
| $a_i>7$? | yo'q | yo'q | yo'q | yo'q | yo'q | yo'q | ha | ha |

Mos elementlar 1-o'rindan boshlanadi (birinchi $a_i\ge3$) va 6-o'rindan oldin tugaydi (birinchi $a_i>7$). Javob — shu ikki o'rinning farqi: $6-1=5$. Demak, masala bitta savolga keldi: **saralangan massivda shartni qanoatlantiradigan birinchi o'rinni tez topish.**

### Monoton predikat va birinchi "ha"

Har bir indeks $i$ ga "ha" yoki "yo'q" javob beradigan shart **predikat (predicate)** deyiladi. Masalan, $P(i)$: "$a_i\ge x$". Massiv saralangani uchun biror o'rinda $a_i\ge x$ bo'lsa, undan o'ngdagi hamma elementlar ham $x$ dan kichik emas. Demak, $P$ avval faqat "yo'q", keyin faqat "ha" beradi. Bunday shart **monoton predikat (monotone predicate)** deyiladi:

```text
yo'q yo'q ... yo'q | ha ha ... ha
```

O'rtadagi indeks $mid$ ni tekshiramiz. $P(mid)$ "ha" bo'lsa, birinchi "ha" $mid$ ning o'zida yoki undan chapda — o'ng yarmini tashlaymiz. "Yo'q" bo'lsa, birinchi "ha" $mid$ dan o'ngda — chap yarmini tashlaymiz. Har qadamda qidiruv sohasini ikki baravar qisqartiradigan bu usul **ikkilik qidiruv (binary search)** deyiladi.

### O'zgarmas shart: `lo` chapda, `hi` o'ngda

Ikkilik qidiruvdagi xatolarning aksariyati chegaralarning ma'nosi noaniq bo'lishidan kelib chiqadi. Shuning uchun ikkita o'zgaruvchiga qat'iy ma'no beramiz:

- $P(lo)$ har doim "yo'q" — `lo` chap guruhda;
- $P(hi)$ har doim "ha" — `hi` o'ng guruhda.

Algoritm davomida har qadamda saqlanib qoladigan bunday tasdiqni "Ikki ko'rsatkich" darsida o'zgarmas shart deb atagan edik. Boshida $lo=-1$, $hi=n$. Massivda bunday indekslar yo'q: $(-1)$-o'rinda $-\infty$, $n$-o'rinda $+\infty$ turibdi deb tasavvur qilamiz. Shunda $P(-1)$ "yo'q", $P(n)$ "ha" va o'zgarmas shart boshidanoq bajariladi.

Har qadamda $mid=lo+\lfloor(hi-lo)/2\rfloor$ ni tekshiramiz: $P(mid)$ "ha" bo'lsa $hi=mid$, aks holda $lo=mid$. $hi-lo=1$ bo'lganda to'xtaymiz: $lo$ — oxirgi "yo'q", $hi$ — birinchi "ha".

> [!IMPORTANT]
> Bu kursda ikkilik qidiruv doim bitta shablon bilan yoziladi: `lo` har doim chap guruhda, `hi` — o'ng guruhda, sikl `hi - lo > 1` bo'lguncha davom etadi, `mid = lo + (hi - lo) / 2`. Oxirida `lo` — chap guruhning oxirgisi, `hi` — o'ng guruhning birinchisi.

Predikat $a_i\ge x$ uchun birinchi "ha" — $x$ dan kichik bo'lmagan birinchi element o'rni; standart kutubxonada uni **`lower_bound`** topadi. Undan oldin aynan $x$ dan kichik elementlar turadi, demak bu o'rin ularning soniga teng. Predikat $a_i>x$ uchun esa **`upper_bound`** — $x$ dan katta birinchi element o'rni, ya'ni $x$ dan katta bo'lmaganlar soni. $[l,r]$ dagilar — "$r$ dan katta bo'lmaganlar" ichidan "$l$ dan kichiklar"ni olib tashlaganda qolganlari:

$$
\text{javob}(l,r)=\text{upper}(r)-\text{lower}(l).
$$

> [!NOTE]
> To'xtang va o'ylang: sikl ichida `mid` xayoliy $-1$ yoki $n$ indeksga teng bo'lib qolishi mumkinmi?

Yo'q. Sikl ishlayotganda $hi-lo\ge2$, demak $1\le\lfloor(hi-lo)/2\rfloor\le hi-lo-1$ va $lo<mid<hi$. `mid` doim haqiqiy indeks bo'ladi. Xayoliy chegaralar hech qachon o'qilmaydi — ular faqat mulohaza uchun kerak.

### Nega bu to'g'ri?

O'zgarmas shart boshida bajariladi va har qadamda saqlanadi: $hi$ ga faqat "ha" bergan $mid$, $lo$ ga faqat "yo'q" bergan $mid$ yoziladi. $lo<mid<hi$ bo'lgani uchun $hi-lo$ har qadamda kamayadi va sikl albatta tugaydi. Tugaganda $hi=lo+1$, $P(lo)$ "yo'q", $P(hi)$ "ha". Monotonlik tufayli $lo$ va undan chapdagi hamma o'rinlar "yo'q", $hi$ va undan o'ngdagilar "ha". Demak, $hi$ — aynan birinchi "ha".

Har qadamdan keyin $hi-lo$ ko'pi bilan $\lceil(hi-lo)/2\rceil$ ga tushadi. Boshida $hi-lo=n+1$, shuning uchun qadamlar soni ko'pi bilan $\lceil\log_2(n+1)\rceil$. $n=2\cdot10^5$ uchun bu 18, chunki $2^{18}=262\,144\ge200\,001$.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

// a[i] >= x bo'lgan birinchi indeks (bunday indeks bo'lmasa n).
int firstAtLeast(const vector<int>& a, int x) {
    int lo = -1, hi = (int)a.size();  // a[lo] < x, a[hi] >= x deb hisoblaymiz
    while (hi - lo > 1) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= x) hi = mid;
        else lo = mid;
    }
    return hi;
}

// a[i] > x bo'lgan birinchi indeks (bunday indeks bo'lmasa n).
int firstGreater(const vector<int>& a, int x) {
    int lo = -1, hi = (int)a.size();  // a[lo] <= x, a[hi] > x deb hisoblaymiz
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
        // (r dan katta bo'lmaganlar soni) - (l dan kichiklar soni)
        cout << firstGreater(a, r) - firstAtLeast(a, l) << '\n';
    }

    return 0;
}
```

- Indekslar 0 dan boshlanadi. Ikki funksiya bir-biridan faqat bitta belgi bilan farq qiladi: `>=` va `>`. Shartga mos element bo'lmasa, ikkalasi ham `n` qaytaradi va sanash formulasi baribir to'g'ri ishlaydi.
- `mid = lo + (hi - lo) / 2` qiymati $\lfloor(lo+hi)/2\rfloor$ bilan bir xil, lekin `lo + hi` yig'indisini hisoblamaydi va katta chegaralarda ham to'lib ketmaydi.
- `int` yetarli: $|a_i|\le10^9<2^{31}-1\approx2{,}1\cdot10^9$, qiymatlarni qo'shmaymiz, faqat solishtiramiz. Javob esa $n$ dan oshmaydi.

## Misol

Saralangan massiv $[1,3,3,5,5,7,9,12]$, $n=8$, birinchi so'rov $(3,7)$. Avval `firstAtLeast(a, 3)`:

| Qadam | `lo` | `hi` | `mid` | `a[mid]` | `a[mid] >= 3`? | O'zgarish |
|---|---|---|---|---|---|---|
| 1 | −1 | 8 | 3 | 5 | ha | `hi = 3` |
| 2 | −1 | 3 | 1 | 3 | ha | `hi = 1` |
| 3 | −1 | 1 | 0 | 1 | yo'q | `lo = 0` |

Endi $hi-lo=1$, natija 1. Keyin `firstGreater(a, 7)`:

| Qadam | `lo` | `hi` | `mid` | `a[mid]` | `a[mid] > 7`? | O'zgarish |
|---|---|---|---|---|---|---|
| 1 | −1 | 8 | 3 | 5 | yo'q | `lo = 3` |
| 2 | 3 | 8 | 5 | 7 | yo'q | `lo = 5` |
| 3 | 5 | 8 | 6 | 9 | ha | `hi = 6` |

Natija 6, javob $6-1=5$. Qolgan so'rovlar ham xuddi shunday hisoblanadi:

| So'rov $(l,r)$ | `firstAtLeast(a, l)` | `firstGreater(a, r)` | Javob |
|---|---|---|---|
| $(3,7)$ | 1 | 6 | 5 |
| $(4,4)$ | 3 | 3 | 0 |
| $(10,100)$ | 7 | 8 | 1 |
| $(-5,3)$ | 0 | 3 | 3 |

$(10,100)$ so'rovida $100$ dan katta element yo'q, `firstGreater` xayoliy $hi=8$ ni qaytaradi. $(4,4)$ da ikkala funksiya bir xil o'rinni topadi, ya'ni oraliq bo'sh.

## Murakkablik

Saralash $O(n\log n)$, har bir so'rov ikkita ikkilik qidiruv, ya'ni $O(\log n)$. Umumiy vaqt **$O((n+q)\log n)$**, xotira **$O(n)$**.

Bizning chegaralarda bitta qidiruv ko'pi bilan 18 qadam, barcha so'rovlar uchun $2\cdot18\cdot2\cdot10^5=7{,}2\cdot10^6$ ta taqqoslash. Saralash taxminan $2\cdot10^5\cdot18=3{,}6\cdot10^6$ ta taqqoslash oladi. Oldingi $4\cdot10^{10}$ bilan solishtiring. Xotira: $2\cdot10^5$ ta `int`, taxminan 0,8 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda saralangan `vector<int> a`, uning uzunligi `n` va yuqoridagi ikki funksiya tayyor deb hisoblaymiz.

### Standart `lower_bound` va `upper_bound`

Amalda ko'pincha kutubxona funksiyalari ishlatiladi. Ular iterator qaytaradi; `a.begin()` ni ayirsak, indeks chiqadi:

```cpp
int i = lower_bound(a.begin(), a.end(), x) - a.begin();  // birinchi a[i] >= x
int j = upper_bound(a.begin(), a.end(), x) - a.begin();  // birinchi a[j] > x
int cntX = j - i;                                        // x necha marta uchraydi
```

Ikkalasi ham $O(\log n)$ ishlaydi va `firstAtLeast`, `firstGreater` bilan aynan bir xil natija beradi. $[1,3,3,5,5,7,9,12]$ va $x=5$ uchun $i=3$, $j=5$, `cntX` $=2$.

> [!TIP]
> `set` va `multiset` uchun a'zo funksiyani chaqiring: `s.lower_bound(x)`. Umumiy `lower_bound(s.begin(), s.end(), x)` ham ishlaydi, lekin `set` iteratori o'rtaga "sakray" olmaydi va bu chaqiruv $O(n)$ vaqt oladi.

### Element bormi va qo'shni qiymatlar

```cpp
int i = firstAtLeast(a, x);
bool found = (i < n && a[i] == x);  // x massivda bormi?

int j = firstGreater(a, x) - 1;     // oxirgi a[j] <= x
if (j >= 0) cout << a[j] << '\n';   // x dan katta bo'lmagan eng katta element
else cout << "yo'q\n";
```

$x$ dan kichik bo'lmagan eng kichik element — `a[i]` (agar $i<n$). Unga eng yaqin elementni topish uchun `a[i]` va `a[i - 1]` ni solishtirish yetarli. Farqni `long long` da hisoblang: $a_i-x$ ayirmasi $2\cdot10^9$ gacha yetadi va `int` ga sig'maydi.

### Umumiy shablon va prefiks yig'indilar

Shablon faqat massiv elementlari bilan ishlamaydi: o'rinlar bo'yicha monoton har qanday shart bo'lsa yetadi. Masalan, $n$ kunlik musbat daromadlar uchun "Prefiks yig'indi" darsidagi `p` massivi tuzilgan: $p_0=0<p_1<\dots<p_n$. Jami daromad birinchi marta $S\ge1$ ga yetadigan kunni topamiz:

```cpp
int lo = 0, hi = n + 1;  // p[0] = 0 < S — "yo'q"; n + 1 — xayoliy "ha"
while (hi - lo > 1) {
    int mid = lo + (hi - lo) / 2;
    if (p[mid] >= S) hi = mid;
    else lo = mid;
}
// hi — eng kichik k (p[k] >= S); hi == n + 1 bo'lsa, S ga yetilmaydi
```

Bu yerda `lo` xayoliy emas: $p_0<S$ ekanini aniq bilganimiz uchun undan boshladik. Chegara sifatida guruhi ma'lum bo'lgan istalgan o'rinni olish mumkin.

Shart teskari bo'lsa (avval "ha", keyin "yo'q"), shablon o'zgarmaydi: endi chap guruh "ha", `lo` ham "ha" tomonda turadi. Javob esa oxirgi "ha", ya'ni `lo`. Masalan, oxirgi $a_i\le x$ o'rni: `if (a[mid] <= x) lo = mid; else hi = mid;`, boshida `lo = -1`, `hi = n`. Natija `firstGreater(a, x) - 1` bilan bir xil.

## Ko'p uchraydigan xatolar

### Massivni saralashni unutish

Saralanmagan massivda predikat monoton emas va ikkilik qidiruv ma'nosiz javob beradi. Masalan, $[5,1,9,3]$ da `firstAtLeast(a, 3)` 2 ni qaytaradi, to'g'ri javob esa 0. Dastur xato bermaydi, jimgina noto'g'ri son chiqaradi — shuning uchun `sort` qatorini birinchi tekshiring.

### Chegaralarni `0` va `n - 1` dan boshlash

`lo = 0`, `hi = n - 1` o'zgarmas shartni tekshirmasdan qabul qiladi: go'yo `a[0] < x` va `a[n - 1] >= x`. $[5,6]$ va $x=1$ uchun sikl bir marta ham ishlamaydi va 1 qaytadi, to'g'risi 0. $x=10$ da ham 1 qaytadi, to'g'risi 2. Xayoliy chegaralar $-1$ va $n$ bu holatlarni o'z-o'zidan qamrab oladi.

### `while (lo < hi)` va cheksiz sikl

Bu shablonda sikl sharti `hi - lo > 1`. `lo < hi` deb yozsangiz, $hi=lo+1$ bo'lganda $mid=lo$ chiqadi va "yo'q" holatida `lo = mid` hech narsani o'zgartirmaydi — dastur osilib qoladi. Masalan, $[1,2]$ va $x=2$. Boshqa manbalardagi `lo = mid + 1` yoki `hi = mid - 1` qatorlari boshqa o'zgarmas shartga tegishli; ularni bu shablonga aralashtirmang.

### O'ng chegara uchun `firstAtLeast` ishlatish

$r$ ning o'zi ham oraliqqa kiradi. `firstAtLeast(a, 7) - firstAtLeast(a, 3)` $=5-1=4$ beradi: 7 ga teng element yo'qoldi. Qoida: chap chegara uchun "$\ge l$", o'ng chegara uchun "$>r$".

### `(lo + hi) / 2` va to'lib ketish

Keyingi darsda biz sonlarning o'zi bo'yicha qidiramiz va chegaralar $10^9$ dan oshadi. `int` da $lo=1{,}5\cdot10^9$, $hi=2\cdot10^9$ bo'lsa, $lo+hi=3{,}5\cdot10^9$ sig'maydi. `lo` va `hi` manfiy bo'lmasa, `hi - lo` hech qachon `hi` dan katta emas, shuning uchun `lo + (hi - lo) / 2` xavfsiz.

> [!WARNING]
> Ikkilik qidiruvdagi eng ayyor xato — **bittaga adashish (off-by-one)**: javob to'g'risidan 1 ga farq qiladi va oddiy misollarda ko'rinmay qoladi. Har bir yozgan qidiruvingizni uch holatda sinang: hammasi "ha", hammasi "yo'q" va $n=1$. Yana yaxshisi — kichik tasodifiy testlarda brute force bilan solishtiring.

## Xulosa

- Saralangan massivda "$a_i\ge x$" kabi shart monoton: avval "yo'q", keyin "ha". Ikkilik qidiruv birinchi "ha" ni $O(\log n)$ da topadi.
- O'zgarmas shart: `lo` chap guruhda, `hi` o'ng guruhda; boshida `lo = -1`, `hi = n`; sikl `hi - lo > 1`; `mid = lo + (hi - lo) / 2`; javob `hi`.
- `lower_bound` — birinchi $a_i\ge x$, `upper_bound` — birinchi $a_i>x$. $[l,r]$ dagi elementlar soni $\text{upper}(r)-\text{lower}(l)$.
- Qadamlar soni $\lceil\log_2(n+1)\rceil$: $n=2\cdot10^5$ uchun 18 ta.
- Saralashni unutmang va chegaraviy holatlarni alohida sinang.

**Qachon kerak?** "$x$ dan kichik nechta?", "$[l,r]$ oralig'ida nechta?", "$x$ bormi?", "$x$ ga eng yaqin qiymat qaysi?" kabi savollar katta qiymatlar va ko'p so'rovlar bilan kelganda. Keyingi darsda xuddi shu shablonni massiv indekslariga emas, masala javobining o'ziga qo'llaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ikkilik qidiruv | Binary search | Qidiruv sohasini har qadamda ikki baravar qisqartiruvchi usul. |
| Predikat | Predicate | Har bir o'ringa "ha" yoki "yo'q" javob beradigan shart. |
| Monoton predikat | Monotone predicate | Avval faqat "yo'q", keyin faqat "ha" beradigan shart. |
| O'zgarmas shart | Invariant | Algoritmning har qadamida saqlanib qoladigan shart. |
| `lower_bound` | Lower bound | Saralangan massivda $a_i\ge x$ bo'lgan birinchi o'rin. |
| `upper_bound` | Upper bound | Saralangan massivda $a_i>x$ bo'lgan birinchi o'rin. |
| Bittaga adashish | Off-by-one error | Indeks yoki chegarani 1 ga noto'g'ri olish xatosi. |

### O'zingizni tekshiring

1. $a=[2,4,4,4,8,10]$. `firstAtLeast(a, 4)`, `firstGreater(a, 4)` nimaga teng? $[3,8]$ oralig'ida nechta element bor?
2. Nega sikl ichida `a[mid]` o'qilganda massiv chegarasidan chiqib ketish xavfi yo'q?
3. Massivning hamma elementlari $x$ dan kichik bo'lsa, `firstAtLeast(a, x)` nima qaytaradi? Bu qiymat $[l,r]$ sanash formulasini buzadimi?
4. $n=10^6$ bo'lsa, bitta ikkilik qidiruv ko'pi bilan necha qadam bajaradi?
5. Kimdir `firstAtLeast` dagi shartni `while (lo < hi)` ga almashtirdi. $a=[1,2]$, $x=2$ uchun nima bo'ladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 1 va 4. $[3,8]$: `firstGreater(a, 8)` $-$ `firstAtLeast(a, 3)` $=5-1=4$ (4, 4, 4, 8).
2. Sikl ishlayotganda $hi-lo\ge2$, shuning uchun $lo<mid<hi$, ya'ni $0\le mid\le n-1$.
3. Xayoliy `n` ni qaytaradi. Formula buzilmaydi: masalan, $l$ hamma elementlardan katta bo'lsa, `firstGreater(a, r)` ham `n` bo'ladi va javob $n-n=0$.
4. $\lceil\log_2(10^6+1)\rceil=20$ qadam, chunki $2^{20}=1\,048\,576$.
5. $lo=-1$, $hi=2$: $mid=0$, `lo = 0`; $mid=1$, `hi = 1`. Endi $lo=0$, $hi=1$, lekin `lo < hi` hali rost: $mid=0$, `a[0] < 2`, `lo = 0` — hech narsa o'zgarmaydi, sikl cheksiz.

</details>
