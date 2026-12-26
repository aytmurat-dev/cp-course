---
summary: "Uzluksiz oraliqning ikki chetini o'ngga surib, shartga mos eng qisqa yoki eng uzun oraliqni O(n) vaqtda topish."
prerequisites: [two-pointers, prefix-sums, frequency-array]
---

## Kirish

Yuguruvchi har kuni necha kilometr yugurganini daftarga yozib boradi. Murabbiy so'raydi: "Ketma-ket kunlarda jami kamida 7 km yugurgan eng qisqa davring necha kun?" Hamma davrni tekshirish mumkin. Lekin daftarda yuz minglab kun bo'lsa, davrlar soni milliardlarga yetadi.

Bu darsda davrning boshi va oxirini faqat oldinga surib, eng qisqa yoki eng uzun mos davrni bir o'tishda topishni o'rganasiz.

## Muammo

$n$ ta musbat butun son $a_1,a_2,\dots,a_n$ va $S$ soni berilgan. Yig'indisi kamida $S$ bo'lgan eng qisqa oraliqning uzunligini toping. Oraliq — "Prefiks yig'indi" darsidagidek, massivning $l$-elementdan $r$-elementgacha uzluksiz qismi. Uni **qism massiv (subarray)** ham deyishadi. Uning uzunligi $r-l+1$.

- **Kirish:** birinchi qatorda $n$ va $S$, ikkinchi qatorda $n$ ta son.
- **Chiqish:** eng qisqa oraliq uzunligi. Bunday oraliq bo'lmasa, $-1$.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $1\le a_i\le10^9$, $1\le S\le10^{15}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 7
2 1 5 2 3 2
```

Chiqish:

```text
2
```

3- va 4-kunlarda $5+2=7$ km yugurilgan. Bir kunning o'zida 7 km yo'q: eng kattasi 5. Shuning uchun javob 1 bo'lolmaydi.

Sodda usul — har bir boshlanishdan o'ngga yurib, yig'indi $S$ ga yetguncha qo'shish:

```cpp
for (int l = 0; l < n; l++) {
    long long sum = 0;
    for (int r = l; r < n; r++) {
        sum += a[r];
        if (sum >= s) { best = min(best, r - l + 1); break; }
    }
}
```

$S$ juda katta bo'lsa, ichki sikl har safar oxirigacha boradi. Bu $n(n+1)/2$ ta qo'shish. $n=2\cdot10^5$ da taxminan $2\cdot10^{10}$ — 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? 1-kundan boshlab $2+1+5$ ni qo'shdik. 2-kundan boshlaganda $1+5$ ni yana noldan qo'shamiz. Holbuki oldingi yig'indidan 2 ni ayirish yetarli edi.

## G'oya

### Davrni surib boramiz

Namunani qo'lda yechamiz. 1-kundan boshlaymiz va har qadamda bitta ish qilamiz. Yig'indi 7 dan kichik bo'lsa, o'ngdan bitta kun qo'shamiz. 7 ga yetgan bo'lsa, uzunlikni yozib, chapdan bitta kunni chiqaramiz.

Jadvalda ■ — hozirgi davrga kirgan kun, sarlavhada — kunlik masofalar:

| № | $2$ | $1$ | $5$ | $2$ | $3$ | $2$ |
|---|---|---|---|---|---|---|
| 1 | ■ | | | | | |
| 2 | ■ | ■ | | | | |
| 3 | ■ | ■ | ■ | | | |
| 4 | | ■ | ■ | | | |
| 5 | | ■ | ■ | ■ | | |
| 6 | | | ■ | ■ | | |
| 7 | | | | ■ | | |

1. Yig'indi 2 — kam, o'ngdan qo'shamiz.
2. $2+1=3$ — yana kam.
3. $3+5=8$ — yetdi. Uzunlik 3 ni yozamiz va chapdagi 2 ni chiqaramiz.
4. $8-2=6$ — kam, o'ngdan qo'shamiz.
5. $6+2=8$ — yetdi, uzunlik yana 3. Chapdagi 1 ni chiqaramiz.
6. $8-1=7$ — hali ham yetadi. Uzunlik 2 — yangi eng yaxshi natija. 5 ni chiqaramiz.
7. $7-5=2$ — kam, yana o'ngdan qo'shamiz.

Keyin $2+3=5$ — kam, $5+2=7$ — yetdi, lekin uzunlik 3. 2 dan yaxshisi chiqmadi: javob 2.

**Yig'indi yetmasa o'ng chet, yetsa chap chet suriladi. Ikkala chet ham faqat o'ngga yuradi, yig'indi esa har safar bitta qo'shish yoki ayirish bilan yangilanadi.**

### Sirpanuvchi oyna

Massiv bo'ylab suriladigan oraliq **oyna (window)** deyiladi. Masala shartiga mos oyna — **yaroqli oyna (valid window)**: bizda yig'indisi kamida $S$ bo'lgani. Oynani surib, yig'indisini har qadamda yangilab borish usuli **sirpanuvchi oyna (sliding window)** deyiladi. Oynaning chap cheti — `l`, o'ng cheti — `r`.

1. Bo'sh oynadan boshlaymiz: yig'indi 0.
2. `r` ni bitta o'ngga suramiz va yangi elementni yig'indiga qo'shamiz.
3. Oyna yaroqli ekan, uzunligini javob bilan solishtiramiz. Keyin chap elementni ayirib, `l` ni suramiz.
4. Oyna yaroqsiz bo'lgach, 2-qadamga qaytamiz. `r` massiv oxiriga yetsa, to'xtaymiz.

> [!NOTE]
> To'xtang va o'ylang: 3-qatorda oyna yaroqli bo'ldi. Nega chap elementni chiqarishdan oldin o'ngdan yana kun qo'shib ko'rmadik?

<details>
<summary>Javobni ko'rish</summary>

O'ngdan qo'shsak, oyna uzunroq bo'ladi. Bizga esa eng qisqasi kerak. 1-kundan boshlanadigan eng qisqa yaroqli davr allaqachon topildi: uzunligi 3.

</details>

> [!IMPORTANT]
> Usul elementlar musbat bo'lgani uchun ishlaydi. Shunda element qo'shilsa yig'indi doim oshadi, element chiqsa doim kamayadi. "Ikki ko'rsatkich" darsida bunday monotonlikni saralash bergan edi, bu yerda uni musbat sonlar beradi.

### Nega bu to'g'ri?

3-qatorda 1-kunni chiqarib yubordik. U keyin kerak bo'lib qolmaydimi? Yo'q: 1-kundan boshlanadigan davr 3-kunda birinchi marta 7 ga yetdi. Keyinroq tugaydigani faqat uzunroq bo'ladi.

Har bir chiqarilgan kun bilan shunday. Demak, bitta tasdiq doim to'g'ri qoladi: **chiqarilgan kundan boshlanadigan eng yaxshi davr allaqachon yozilgan.** Bu — algoritmning o'zgarmas sharti.

<details>
<summary>To'liq isbot</summary>

Algoritm faqat yaroqli oynalarni yozadi, demak natija haqiqiy javobdan kichik bo'lmaydi.

Eng qisqa yaroqli oyna $[i,j]$ bo'lsin. `l` ning $i$ dan o'tishi uchun biror $r$ da $[i,r]$ yaroqli bo'lishi kerak. $r<j$ bo'lsa, $[i,r]$ undan ham qisqa bo'lardi — ziddiyat. Demak, $r=j$ ga yetganda $l\le i$.

Elementlar musbat, shuning uchun $l\le i$ bo'lsa, $[l,j]$ ham yaroqli. Ichki sikl `l` ni $i$ gacha suradi va $[i,j]$ uzunligini yozadi.

</details>

## Amalga oshirish

Oyna chetlari kodda ham `l` va `r`, oyna yig'indisi — `sum`, eng qisqa uzunlik — `best`. Shartdagi $S$ kodda `s` deb yozilgan.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long s;
    cin >> n >> s;

    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    int best = n + 1;   // n + 1 — "hali topilmadi" belgisi
    long long sum = 0;  // a[l] dan a[r] gacha yig'indi
    int l = 0;
    for (int r = 0; r < n; r++) {
        sum += a[r];
        while (sum >= s) {  // oyna yaroqli: yozamiz va qisqartiramiz
            best = min(best, r - l + 1);
            sum -= a[l];
            l++;
        }
    }

    if (best == n + 1) best = -1;
    cout << best << '\n';
    return 0;
}
```

- Indekslar 0 dan boshlanadi. Javob uzunlik bo'lgani uchun unga 1 qo'shilmaydi.
- `if` emas, `while`: bitta yangi element bir nechta eski elementni ortiqcha qilishi mumkin.
- `long long` shart: `sum` $2\cdot10^{14}$ gacha, `s` esa $10^{15}$ gacha yetadi.
- `while` albatta to'xtaydi: oyna bo'shasa, `sum` 0 bo'ladi, $S$ esa kamida 1.

## Misol

$n=4$, $S=6$, $a=[1,2,7,4]$. Bu safar bitta elementning o'zi yetadi. Har bir qatorda `while` sharti tekshirilayotgan payt ko'rsatilgan. `best` — shu qator bajarilgandan keyingi qiymat, u boshida $n+1=5$.

| № | `r` | `l` | $\mathtt{sum}$ | $\mathtt{best}$ | Harakat |
|---|---|---|---|---|---|
| 1 | $0$ | $0$ | $1$ | $5$ | kam |
| 2 | $1$ | $0$ | $3$ | $5$ | kam |
| 3 | $2$ | $0$ | $10$ | $3$ | $1$ chiqadi |
| 4 | $2$ | $1$ | $9$ | $2$ | $2$ chiqadi |
| 5 | $2$ | $2$ | $7$ | $1$ | $7$ chiqadi |
| 6 | ? | ? | ? | ? | ? |
| 7 | ? | ? | ? | ? | ? |

3–5-qatorlarda `r` joyida turibdi, `l` esa uch marta surildi. Bitta katta element oldingi hamma elementni ortiqcha qilib qo'ydi. Shuning uchun `while` kerak.

Oxirgi ikki qatorni o'zingiz to'ldiring. 7 chiqqandan keyin oynada nechta element qoladi?

<details>
<summary>Tekshirish</summary>

- 6-qator: `r = 2`, `l = 3`, `sum = 0`, `best = 1` — kam.
- 7-qator: `r = 3`, `l = 3`, `sum = 4`, `best = 1` — kam.

6-qatorda oyna bo'sh: `l` endi `r` dan katta. Keyin `r` ham 3 ga keladi, lekin $4<6$. Dastur 1 chiqaradi.

</details>

## Murakkablik

`for` ichida `while` bor, lekin vaqt $O(n^2)$ emas. `r` jami $n$ marta suriladi. `l` ham faqat oshadi, shuning uchun u ko'pi bilan $n$ marta suriladi. Bu — "Ikki ko'rsatkich" darsidagi amortizatsiyalangan tahlil. Umumiy vaqt **$O(n)$**.

Eng katta cheklovda bu $2n=4\cdot10^5$ tagacha surish. Sodda usulda $2\cdot10^{10}$ ta qo'shish edi.

Xotira $O(n)$: chiqayotgan `a[l]` ni ayirish uchun massiv saqlanadi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda massiv `a` (0 dan indekslangan), `n` va boshqa sonlar allaqachon o'qilgan.

### Uzunligi $k$ ga teng oynalar

"Ketma-ket $k$ kundagi eng katta jami masofani toping."

Oyna uzunligi o'zgarmaydi. Har qadamda bitta element kiradi va bittasi chiqadi:

```cpp
long long sum = 0;
for (int i = 0; i < k; i++) sum += a[i];  // birinchi oyna
long long best = sum;
for (int r = k; r < n; r++) {
    sum += a[r];
    sum -= a[r - k];
    best = max(best, sum);
}
```

Namuna massivida $k=3$ bo'lsa, yig'indilar $8,8,10,7$ — javob 10. Bu ko'rinish manfiy sonlarda ham ishlaydi, chunki hamma oyna ko'riladi.

### Yig'indisi $S$ dan oshmaydigan eng uzun oraliq

"Musbat sonlar berilgan. Yig'indisi $S$ dan oshmaydigan eng uzun oraliqni toping."

Endi oyna *yaroqsiz* bo'lganda qisqartiramiz. Javobni esa qisqartirib bo'lgandan keyin yozamiz:

```cpp
long long sum = 0;
int l = 0, best = 0;
for (int r = 0; r < n; r++) {
    sum += a[r];
    while (sum > s) {
        sum -= a[l];
        l++;
    }
    best = max(best, r - l + 1);  // bu yerda oyna yaroqli
}
```

Shunday oraliqlar *soni* so'ralsa, `best` qatori o'rniga `cnt += r - l + 1` yoziladi. Bu — `r` da tugaydigan yaroqli oraliqlar soni. `cnt` uchun `long long` kerak.

### Ko'pi bilan $k$ xil qiymat

"Ko'pi bilan $k$ ta turli qiymat qatnashgan eng uzun oraliqni toping", $0\le a_i\le10^6$, $k\ge1$.

Yig'indi o'rniga oynadagi turli qiymatlar sonini kuzatamiz. "Chastota massivi" darsidagi `freq` bu yerda oyna uchun yuritiladi:

```cpp
vector<int> freq(1000001, 0);
int distinct = 0, l = 0, best = 0;
for (int r = 0; r < n; r++) {
    freq[a[r]]++;
    if (freq[a[r]] == 1) distinct++;      // yangi qiymat kirdi
    while (distinct > k) {
        freq[a[l]]--;
        if (freq[a[l]] == 0) distinct--;  // qiymat butunlay chiqdi
        l++;
    }
    best = max(best, r - l + 1);
}
```

$[1,2,1,3,3,2,2]$, $k=2$ uchun javob 4: $[3,3,2,2]$.

*Aynan* $k$ xil qiymatli oraliqlar soni so'ralsa, oyna yechimning bir qadami bo'ladi. "Ko'pi bilan $k$" lar sonidan "ko'pi bilan $k-1$" lar sonini ayiramiz.

## Ko'p uchraydigan xatolar

### `while` o'rniga `if`

Har bir yangi elementdan keyin faqat bitta eski element chiqadi. Qarshi misol: $a=[1,1,1,10]$, $S=10$ — 1 o'rniga 4 chiqadi. Tuzatish: `while`.

### Javobni noto'g'ri joyda yozish

Eng uzun oraliqda `best` ni `while` dan oldin yangilasak, yaroqsiz oyna ham yozilib qoladi. Qarshi misol: $a=[5]$, $S=3$ — 0 o'rniga 1 chiqadi. Tuzatish: `best` ni faqat oyna yaroqli paytda yangilang. Eng qisqasida bu — `while` ichida, eng uzunida — `while` dan keyin.

### Yig'indini `int` da saqlash

Qarshi misol: $a=[10^9,10^9,10^9]$, $S=3\cdot10^9$. `sum` to'lib ketadi va odatda 3 o'rniga $-1$ chiqadi. Tuzatish: `long long sum`.

### Manfiy sonlarda ishlatish

> [!WARNING]
> Manfiy son bo'lsa, dastur jimgina noto'g'ri javob beradi. Qarshi misol: $a=[-5,3,3]$, $S=6$. `sum` navbat bilan $-5,-2,1$ bo'ladi va dastur $-1$ chiqaradi. Holbuki $3+3=6$, javob 2. Tuzatish: avval cheklovni o'qing. $|a_i|\le10^9$ manfiy son bo'lishi mumkinligini bildiradi, unda boshqa usul kerak.

## Xulosa

- Oyna — ikki cheti faqat o'ngga suriladigan oraliq. Kirgan element qo'shiladi, chiqqani ayiriladi.
- Eng qisqa oyna: yaroqli ekan, yozamiz va qisqartiramiz.
- Eng uzun oyna: yaroqsiz ekan, qisqartiramiz, keyin yozamiz.
- Har bir element bir marta kiradi va ko'pi bilan bir marta chiqadi: $O(n)$.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| musbat sonlar, "yig'indisi kamida $S$ bo'lgan eng qisqa oraliq" | yaroqli ekan qisqaradigan oyna |
| "yig'indisi $S$ dan oshmaydigan eng uzun oraliq" yoki ularning soni | yaroqsiz ekan qisqaradigan oyna |
| "ketma-ket $k$ ta element" | uzunligi o'zgarmas oyna |
| "ko'pi bilan $k$ xil qiymatli oraliq" | oyna va chastota massivi |
| $n\le2\cdot10^5$, sodda usul har bir boshlanishdan qayta qo'shadi | chap chet orqaga qaytmasligini tekshiring |

**Ishlamaydi:** manfiy sonlar bor va oyna uzunligi berilmagan bo'lsa. Yig'indisi *aynan* $k$ ga teng oraliqlar soni uchun "Prefiks yig'indi" darsidagi prefikslar chastotasi mos keladi. Eng qisqa yoki eng uzun oraliq uchun esa kursning keyingi qismlaridagi usullar kerak.

**Adashtirmang:** ikki alohida element, ya'ni juftlik so'ralsa — "Ikki ko'rsatkich" darsidagi usul. Orasidagi hamma element ham kerak bo'lsa — sirpanuvchi oyna.

Keyingi bo'limda saralangan massivdan kerakli elementni juda tez topadigan ikkilik qidiruvni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Qism massiv | Subarray | Massivning uzluksiz qismi, ya'ni oraliq. |
| Oyna | Window | Massiv bo'ylab suriladigan, chetlari `l` va `r` bo'lgan oraliq. |
| Sirpanuvchi oyna | Sliding window | Oynani surib, uning yig'indisi yoki boshqa xossasini har qadamda yangilab borish usuli. |
| Yaroqli oyna | Valid window | Masala shartiga mos oyna. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $a=[3,1,4,1,5,9]$, $S=10$ uchun eng qisqa oraliq uzunligi nechaga teng?
2. $a=[4,2,1,3,5]$, $S=6$. Yig'indisi $S$ dan oshmaydigan eng uzun oraliq uzunligini va bunday oraliqlar sonini toping.
3. Xato qayerda? Asosiy kodda `best` avval emas, `sum -= a[l]; l++;` dan *keyin* yangilanadi. $a=[7]$, $S=7$ da nima chiqadi?
4. Bu yerda shu usul ishlaydimi? $|a_i|\le10^9$. Birinchi masalada ketma-ket $k$ ta elementning eng katta yig'indisi so'raladi. Ikkinchisida — yig'indisi kamida $S$ bo'lgan eng qisqa oraliq.

<details>
<summary>Javoblarni ko'rish</summary>

1. 2: $5+9=14$. Bitta element yetmaydi, chunki eng kattasi $9<10$.
2. Eng uzuni 3: $2+1+3=6$. Soni 9: `r` bo'yicha $1+2+2+3+1$.
3. `l` allaqachon surilgan, shuning uchun uzunlik bittaga kam chiqadi: 1 o'rniga 0.
4. Birinchisida ishlaydi: uzunlik o'zgarmaydi va hamma oyna ko'riladi. Ikkinchisida ishlamaydi: manfiy son chiqsa yig'indi oshadi, ya'ni monotonlik yo'q.

</details>
