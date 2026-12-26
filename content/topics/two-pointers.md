---
summary: "Saralangan massivda ikkita indeksni surib, kerakli juftlikni O(n^2) o'rniga O(n) vaqtda topish."
prerequisites: [brute-force, prefix-sums]
---

## Kirish

Sizga 15 ming so'mlik sovg'a sertifikati berildi, lekin do'kon qaytim bermaydi. Mahsulotlar ro'yxati arzonidan qimmatiga qarab tartiblangan. Siz ikkita mahsulot olib, sertifikatni so'mi-so'migacha ishlatmoqchisiz. Hamma juftlikni sinab chiqish mumkin, lekin ro'yxat uzun bo'lsa, bu juda ko'p vaqt oladi.

Bu darsda saralangan massivning ikki chetidan bir-biriga qarab yurib, kerakli juftlikni bir o'tishda topishni o'rganasiz.

## Muammo

$n$ ta butun son o'sish tartibida berilgan, teng sonlar ham bo'lishi mumkin: $a_1\le a_2\le\dots\le a_n$. Bunday tartib **kamaymaydigan tartib (non-decreasing order)** deyiladi. Yana $x$ soni berilgan. $i<j$ va $a_i+a_j=x$ bo'lgan ikkita o'rinni toping.

- **Kirish:** birinchi qatorda $n$ va $x$, ikkinchi qatorda kamaymaydigan tartibdagi $n$ ta son.
- **Chiqish:** bitta qatorda $i$ va $j$ ($i<j$). Javob bir nechta bo'lsa, istalganini chiqaring. Bunday juftlik bo'lmasa, $-1$.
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

$a_3+a_5=4+11=15$. Boshqa mos juftlik yo'q.

Eng sodda usul — barcha juftliklarni tekshirish:

```cpp
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        if (a[i] + a[j] == x) { /* javob: i + 1 va j + 1 */ }
```

Tekshiruvlar soni $n(n-1)/2$. $n=2\cdot10^5$ da bu taxminan $2\cdot10^{10}$ — 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? Bu usul massiv saralanganidan foydalanmaydi. $1+15$ katta chiqqanini ko'rgach ham, 15 ni qolgan hamma element bilan tekshirib chiqadi. Ular esa 1 dan kichik emas.

## G'oya

### Chetlardan boshlaymiz

Namunani qo'lda yechamiz. Eng kichik va eng katta elementni olamiz, keyin har safar bittasini chiqarib tashlaymiz. Jadvalda `l` va `r` — hozir qaralayotgan ikki element, × — chiqarilgan element:

| № | $1$ | $2$ | $4$ | $7$ | $11$ | $15$ |
|---|---|---|---|---|---|---|
| 1 | `l` | | | | | `r` |
| 2 | `l` | | | | `r` | × |
| 3 | × | `l` | | | `r` | × |
| 4 | × | × | `l` | | `r` | × |

1. $1+15=16$ — 15 dan katta. 15 eng kichik element bilan ham oshib ketdi. Demak, u hech kim bilan juft bo'lolmaydi: chiqaramiz.
2. $1+11=12$ — kichik. 1 qolganlarning eng kattasi bilan ham yetmadi: chiqaramiz.
3. $2+11=13$ — yana kichik, 2 ham chiqadi.
4. $4+11=15$ — topildi.

Olti elementda 15 ta juftlik bor, biz esa 4 tasini tekshirdik. Masalan, 7 va 15 ni qo'shib ko'rmadik: 15 birinchi qadamdayoq chiqib ketgan edi.

**Har bir taqqoslash bitta elementni butunlay chiqarib tashlaydi, shuning uchun $n$ ta elementga ko'pi bilan $n-1$ ta taqqoslash yetadi.**

### Ikki ko'rsatkich

Massiv bo'ylab yuradigan indeks **ko'rsatkich (pointer)** deyiladi. Bu oddiy `int`, C++ dagi `int*` turi emas. Ikkita ko'rsatkichni orqaga qaytarmasdan surish usuli **ikki ko'rsatkich (two pointers)** deyiladi. Bizda `l` — chap ko'rsatkich, `r` — o'ng ko'rsatkich.

1. `l` ni birinchi, `r` ni oxirgi elementga qo'yamiz.
2. $a_l+a_r=x$ bo'lsa, javob topildi.
3. Yig'indi kichik bo'lsa, `l` ni bitta o'ngga suramiz.
4. Yig'indi katta bo'lsa, `r` ni bitta chapga suramiz.
5. `l` va `r` uchrashguncha 2–4-qadamlarni takrorlaymiz. Uchrashsa, juftlik yo'q.

> [!NOTE]
> To'xtang va o'ylang: 1-qadamda yig'indi katta chiqdi. `r` o'rniga `l` ni o'ngga sursak, yig'indi kamayadimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. Massiv saralangan, shuning uchun `l` o'ngga yursa, $a_l$ kamaymaydi: $2+15=17$, $4+15=19$. Yig'indini kamaytirishning yagona yo'li — `r` ni chapga surish.

</details>

Saralangan massivda `l` o'ngga yursa, $a_l$ faqat oshadi yoki teng qoladi. `r` chapga yursa, $a_r$ faqat kamayadi yoki teng qoladi. Bunday bir tomonlama o'zgarish **monotonlik (monotonicity)** deyiladi. Qaysi ko'rsatkichni surishni aynan shu xossa aytib beradi.

### Nega bu to'g'ri?

Chiqarilgan har bir element haqiqatan ham keraksiz. 1-qadamda $1+15$ katta chiqdi. 1 — qolganlarning eng kichigi, demak 15 boshqa har qanday element bilan ham 15 dan katta yig'indi beradi.

Shuning uchun algoritm davomida bitta narsa doim to'g'ri qoladi: **chiqarilgan elementlar hech qanday javobga kirmaydi.** Har qadamdan keyin ham to'g'ri qoladigan bunday tasdiq **o'zgarmas shart (invariant)** deyiladi.

<details>
<summary>To'liq isbot</summary>

$a_l+a_r>x$ bo'lsin. Qolgan har qanday $i$ ($l\le i<r$) uchun $a_i\ge a_l$, shuning uchun $a_i+a_r\ge a_l+a_r>x$. Demak, $a_r$ qolgan hech bir element bilan $x$ bermaydi.

$a_l+a_r<x$ bo'lsa, har qanday $j$ ($l<j\le r$) uchun $a_l+a_j\le a_l+a_r<x$. Demak, $a_l$ ham keraksiz.

Ko'rsatkichlar uchrashganda bitta element qoladi, undan juftlik tuzib bo'lmaydi. Shuning uchun $-1$ to'g'ri javob.

</details>

## Amalga oshirish

Yurgizishdagi `l` va `r` kodda ham shu nomda. × belgisi alohida saqlanmaydi: `l` dan chapda va `r` dan o'ngda turgan hamma element chiqarilgan.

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

- Kodda indekslar 0 dan boshlanadi, javobda esa 1 dan. Shuning uchun `l + 1` va `r + 1` chiqariladi.
- `l < r` sharti elementni o'zi bilan juftlashga yo'l qo'ymaydi.
- Yig'indi $2\cdot10^9$ gacha yetadi. Bu `int` chegarasiga juda yaqin, shuning uchun `long long` ishonchliroq.
- Har qadamda `l` oshadi yoki `r` kamayadi, demak sikl albatta tugaydi.

## Misol

$n=4$, $a=[1,3,3,8]$, $x=7$. Bu safar mos juftlik yo'q va teng elementlar bor.

| № | `l` | `r` | `sum` | Harakat |
|---|---|---|---|---|
| 1 | 0 | 3 | $9$ | katta: `r--` |
| 2 | 0 | 2 | $4$ | kichik: `l++` |
| 3 | ? | ? | ? | ? |
| 4 | ? | ? | ? | ? |

1-qadamda $1+8=9$, ya'ni 8 chiqib ketadi. 2-qadamda $1+3=4$, endi 1 chiqadi. Ikkita 3 qoldi.

Oxirgi ikki qatorni o'zingiz to'ldiring: sikl qachon to'xtaydi va dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | `l` | `r` | `sum` | Harakat |
|---|---|---|---|---|
| 3 | 1 | 2 | $6$ | kichik: `l++` |
| 4 | 2 | 2 | — | sikl tugadi |

4-qatorda `l < r` bajarilmaydi, shuning uchun yig'indi hisoblanmaydi. Dastur `-1` chiqaradi.

</details>

Teng elementlar xalaqit bermadi: 3-qadamda ikkita *turli* o'rindagi 3 qo'shildi.

## Murakkablik

Boshida `l` va `r` orasi $n-1$. Har bir qadam uni bittaga kamaytiradi. Demak, qadamlar ko'pi bilan $n-1$ ta va vaqt **$O(n)$**.

Eng katta cheklovda bu $199\,999$ ta qadam. Sodda usulda taxminan $2\cdot10^{10}$ ta tekshiruv edi — $100\,000$ baravar ko'p.

Massivni saqlash uchun $O(n)$ xotira kerak, undan tashqari faqat bir nechta o'zgaruvchi bor.

Massiv saralanmagan bo'lsa, avval `sort` qilinadi. Bu $O(n\log n)$: $2\cdot10^5\cdot18=3{,}6\cdot10^6$ atrofida amal. Unda umumiy vaqtni saralash belgilaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda massiv `a` (0 dan indekslangan, `vector<long long>`), `n` va boshqa sonlar allaqachon o'qilgan.

### Massiv saralanmagan bo'lsa

"Massiv aralash tartibda. Yig'indisi $x$ ga teng ikki elementning o'rinlarini toping."

Avval saralash kerak. Lekin saralashda elementlar joyidan siljiydi, javobda esa **asl** o'rinlar so'ralgan. Shuning uchun har bir qiymatni o'z o'rni bilan birga saqlaymiz.

> [!NOTE] C++ eslatma: `pair`
> `pair<long long, int>` — ikkita qiymatdan iborat juftlik. Birinchisi `.first`, ikkinchisi `.second` orqali olinadi, `{7, 3}` yozuvi juftlik yaratadi. `sort` juftliklarni avval `.first` bo'yicha, u teng bo'lsa `.second` bo'yicha tartiblaydi.

```cpp
vector<pair<long long, int>> b(n);
for (int i = 0; i < n; i++) b[i] = {a[i], i + 1};  // qiymat va asl o'rin
sort(b.begin(), b.end());
// Keyin asosiy sikl: a[l] o'rniga b[l].first,
// javobda esa l + 1 o'rniga b[l].second (r uchun ham shunday).
```

Bu yerda ikki ko'rsatkich — saralashdan keyingi qadam. Topilgan ikki o'rinning kichigini birinchi chiqarishni unutmang.

### Ikki saralangan massivni birlashtirish

"Ikkita saralangan ro'yxatdan bitta saralangan ro'yxat tuzing."

Bu amal **birlashtirish (merge)** deyiladi. Har bir massiv boshiga bittadan ko'rsatkich qo'yamiz va har qadamda kichik elementni olamiz. `b` massivda $m$ ta element bor:

```cpp
vector<long long> c;
int i = 0, j = 0;
while (i < n || j < m) {
    // b tugagan bo'lsa yoki a[i] kichikroq bo'lsa, a dan olamiz
    if (j == m || (i < n && a[i] <= b[j])) {
        c.push_back(a[i]);
        i++;
    } else {
        c.push_back(b[j]);
        j++;
    }
}
```

$[1,4,9]$ va $[2,3,10]$ dan $[1,2,3,4,9,10]$ chiqadi. Har qadamda bitta ko'rsatkich suriladi, vaqt $O(n+m)$.

### Ayirmasi $k$ dan oshmaydigan juftliklar

"Saralangan massivda $i<j$ va $a_j-a_i\le k$ bo'lgan nechta juftlik bor?" Bu yerda $k\ge0$.

Endi ikkala ko'rsatkich ham o'ngga yuradi. Har bir `j` uchun eng chapdagi mos `i` ni topamiz. Unda `i` dan `j - 1` gacha hamma o'rin `j` bilan mos, ularni birdaniga sanaymiz:

```cpp
long long cnt = 0;
int i = 0;
for (int j = 0; j < n; j++) {
    while (a[j] - a[i] > k) i++;  // a[i] keyingi j larga ham to'g'ri kelmaydi
    cnt += j - i;
}
```

`for` ichida `while` bor, lekin vaqt $O(n^2)$ emas. `i` faqat oshadi va `j` dan o'tmaydi. Demak, `i++` butun dastur davomida $n$ martadan kam bajariladi. Alohida qadamni emas, hamma qadamlarning jami ishini baholash **amortizatsiyalangan tahlil (amortized analysis)** deyiladi. Umumiy vaqt $O(n)$.

## Ko'p uchraydigan xatolar

### `l <= r` deb yozish

Ko'rsatkichlar uchrashganda element o'zi bilan juftlanadi. Qarshi misol: $a=[1,4,6]$, $x=8$. $4+4=8$ topiladi va $-1$ o'rniga `2 2` chiqadi. Tuzatish: `l < r`.

### Asl o'rinlarni yo'qotish

`sort` dan keyin `l + 1` — saralangan massivdagi o'rin. Qarshi misol: $a=[15,1,7]$, $x=8$. To'g'ri javob `2 3`, dastur esa `1 2` chiqaradi. Tuzatish: qiymatni o'rni bilan birga `pair` da saralang.

### Juftliklar sonini `int` da saqlash

Hamma juftlik mos kelsa, javob $n(n-1)/2$ ga yetadi. $n=2\cdot10^5$ va hamma element teng bo'lsa, bu $19\,999\,900\,000$ — `int` ga sig'maydi. Tuzatish: `long long cnt`.

### Saralanmagan massivda ishlatish

> [!WARNING]
> Massiv saralanmagan bo'lsa, dastur xato bermaydi — jimgina noto'g'ri javob chiqaradi. Qarshi misol: $a=[3,1,4]$, $x=5$. $3+4=7$ katta — `r--`; $3+1=4$ kichik — `l++`; dastur `-1` chiqaradi. Holbuki $1+4=5$. Tuzatish: avval `sort`.

## Xulosa

- Chetlardagi ikki element yig'indisi kichik bo'lsa `l++`, katta bo'lsa `r--`.
- Har bir qadam bitta elementni butunlay chiqarib tashlaydi, shuning uchun vaqt $O(n)$.
- Usul monotonlikka tayanadi: massiv saralangan bo'lishi shart.
- Ko'rsatkichlar bir-biriga qarab ham, bir tomonga ham yurishi mumkin. Muhimi — orqaga qaytmaydi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| saralangan massiv va "yig'indisi $x$ ga teng juftlik" | chetlardan bir-biriga qarab yuradigan ikki ko'rsatkich |
| massiv saralanmagan, lekin javob elementlar tartibiga bog'liq emas | avval `sort`, keyin shu usul |
| "ikki saralangan ro'yxatni birlashtiring" | har bir ro'yxatda bittadan ko'rsatkich |
| "nechta juftlikda ayirma $k$ dan oshmaydi" | bir tomonga yuradigan ko'rsatkichlar, juftliklar to'plab sanaladi |
| $n\le2\cdot10^5$, sodda usul esa hamma juftlikni ko'radi | bitta indeks oldinga yursa, ikkinchisi orqaga qaytmasligini tekshiring |

**Ishlamaydi:** masalada elementlar tartibi muhim bo'lib, massivni saralab bo'lmasa. Unda ko'rsatkich surilganda yig'indi goh oshadi, goh kamayadi va usul javobni o'tkazib yuboradi.

**Adashtirmang:** $n\le5000$ bo'lsa, "Brute force va Big-O" darsidagi to'liq tanlash ham vaqtga sig'adi.

Keyingi darsda ikkala ko'rsatkich bir tomonga yurib, uzluksiz oraliqning chegaralarini belgilaydi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Kamaymaydigan tartib | Non-decreasing order | Har bir element oldingisidan kichik emas: $a_1\le a_2\le\dots\le a_n$. |
| Ko'rsatkich | Pointer | Massiv bo'ylab yuradigan indeks. |
| Ikki ko'rsatkich | Two pointers | Ikkita ko'rsatkichni orqaga qaytarmasdan surib, keraksiz variantlarni chiqarib tashlash usuli. |
| O'zgarmas shart | Invariant | Algoritmning har qadamidan keyin to'g'ri qoladigan tasdiq. |
| Monotonlik | Monotonicity | Ko'rsatkich bir tomonga yurganda qiymatning ham faqat bir tomonga o'zgarishi. |
| Birlashtirish | Merge | Ikki saralangan massivdan bitta saralangan massiv tuzish. |
| Amortizatsiyalangan tahlil | Amortized analysis | Alohida qadamni emas, hamma qadamlarning jami ishini baholash. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $a=[1,2,4,7,11,15]$, $x=10$. Necha marta yig'indi hisoblanadi va dastur nima chiqaradi?
2. Xato qayerda? Siklda `if (sum > x) l++; else r--;` yozilgan. $a=[1,2,3]$, $x=3$ da nima chiqadi?
3. Bu yerda shu usul ishlaydimi? Aralash tartibdagi massivda yig'indisi $x$ ga teng *uzluksiz oraliq* so'raladi, sonlar manfiy ham bo'lishi mumkin. Avval saralasak-chi?
4. $a=[1,3,3,5]$, $k=2$ uchun ayirmasi $k$ dan oshmaydigan nechta juftlik bor?

<details>
<summary>Javoblarni ko'rish</summary>

1. Besh marta: $1+15=16$, $1+11=12$, $1+7=8$, $2+7=9$, $4+7=11$. Keyin ko'rsatkichlar uchrashadi va `-1` chiqadi.
2. $1+3=4$ katta, lekin `l` suriladi. $2+3=5$ — yana `l` suriladi va `-1` chiqadi. To'g'ri javob `1 2`: $1+2=3$.
3. Yo'q. Saralash elementlar joyini o'zgartiradi va oraliqlar buziladi. "Prefiks yig'indi" darsidagi prefikslar chastotasi mos keladi.
4. Beshta. Qiymatlari: $(1,3)$ ikki marta, $(3,3)$ bir marta, $(3,5)$ ikki marta.

</details>
