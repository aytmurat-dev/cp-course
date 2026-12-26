---
summary: "AND, OR, XOR va siljitish orqali bitlarni boshqarish hamda XOR bilan bir marta uchragan sonni topish."
prerequisites: [binary-numbers]
---

## Kirish

Garderobda har bir paypoqning jufti bor, faqat bittasi yolg'iz qolgan. Uni qanday topasiz? Har bir paypoqqa sherik qidirish mumkin, lekin paypoqlar million bo'lsa, bu juda uzoq.

Sonlarda buning qulay vositasi bor: ikkita teng son bir-birini yo'qotadigan amal. Bu darsda bitlar ustidagi amallarni qo'lda va kodda bajarishni, ular bilan yolg'iz sonni topishni o'rganasiz.

## Muammo

$n$ ta manfiy bo'lmagan butun son berilgan. Aynan bitta qiymat bir marta, qolgan har bir qiymat ikki marta uchraydi. Bir marta uchragan qiymatni toping.

- **Kirish:** birinchi qatorda toq son $n$, ikkinchi qatorda $n$ ta qiymat.
- **Chiqish:** bir marta uchragan qiymat.
- **Cheklovlar:** $1\le n\le10^6$, $0\le a_i\le10^{18}$. Takrorlanish sharti bajarilishi kafolatlangan.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
7
4 7 2 7 4 9 2
```

Chiqish:

```text
9
```

4, 7 va 2 ikki martadan bor, 9 esa yolg'iz.

Eng sodda usul — har bir son uchun butun massivda uning nusxalarini sanash:

```cpp
for (int i = 0; i < n; i++) {
    int count = 0;
    for (int j = 0; j < n; j++)
        if (a[j] == a[i]) count++;
    if (count == 1) { /* javob: a[i] */ }
}
```

Bu $n^2$ ta taqqoslash. $n=10^6$ da $10^{12}$ ta, 2 soniyaga sig'maydi. Sonlarni `map` da sanasak, tezroq bo'ladi, lekin yarim milliontagacha turli qiymatni xotirada saqlash kerak.

Vaqt va xotira qayerga ketyapti? Ikkala usul ham har bir qiymatni alohida eslab qoladi. Qolgan sonlar *aynan ikki martadan* uchrashidan esa foydalanmaydi.

## G'oya

### Bitlarni ustun qilib yozamiz

Namunadagi sonlarni ikkilik yozuvda ustma-ust yozamiz. Xonalar tekis tursin deb, boshiga nollar qo'shamiz: bu sonni o'zgartirmaydi. Oxirgi qatorda har bir ustundagi 1 lar soni:

```text
son    8  4  2  1
-----------------
 4     0  1  0  0
 7     0  1  1  1
 2     0  0  1  0
 7     0  1  1  1
 4     0  1  0  0
 9     1  0  0  1
 2     0  0  1  0
-----------------
1 lar  1  4  4  3
```

4 qiymatli ustunga qaraymiz. Undagi 1 larni ikkita 4 va ikkita 7 bergan. Teng sonlar har bir ustunga 1 ni juft-juft qo'shadi, shuning uchun ularning o'zi doim juft sanoq beradi.

1 qiymatli ustunda esa uchta 1 bor: ikkitasi 7 lardan, bittasi 9 dan. Sanoqni toq qilgan — yolg'iz son. Demak, javobda sanog'i toq ustunlarga 1, juftlariga 0 yozamiz: 1, 0, 0, 1. Bu $1001_2=9$.

**Juft marta uchragan sonlar hech bir ustunning toq-juftligini o'zgartirmaydi. Toq ustunlar yolg'iz sonning bitlarini beradi.**

### Bit amallari

Ustundagi sanoqning o'zi kerak emas, faqat toq yoki juftligi kerak. Uni bitta bitda saqlasa bo'ladi: 0 — juft, 1 — toq. Yangi 1 kelsa, bit almashadi, 0 kelsa, o'zgarmaydi. Ikki bit ustidagi bu amal **XOR (exclusive OR)** deyiladi: bitlar har xil bo'lsa 1, bir xil bo'lsa 0.

Sonning har bir ustuni bilan alohida ishlaydigan amal **bit amali (bitwise operation)** deyiladi. Yana ikkitasi ko'p kerak bo'ladi. **AND** faqat ikkala bit ham 1 bo'lsa, 1 beradi. **OR** kamida bittasi 1 bo'lsa, 1 beradi. C++ da AND `&`, OR `|`, XOR `^` deb yoziladi:

```text
   AND         OR          XOR
  1100        1100        1100
& 1010      | 1010      ^ 1010
------      ------      ------
  1000        1110        0110
```

Bu yerda $1100_2=12$, $1010_2=10$. Natijalar — 8, 14 va 6. Oddiy qo'shishdan farqi: qo'shni xonaga hech narsa ko'chmaydi.

Formulada XOR $\oplus$ deb yoziladi. Uning uch xossasi bizga yetadi:

- $x\oplus x=0$: bir xil bitlar 0 beradi;
- $x\oplus0=x$;
- sonlar tartibi va qavslar natijani o'zgartirmaydi.

Usul:

1. Javobni 0 dan boshlaymiz.
2. Har bir sonni javob bilan XOR qilamiz.
3. Oxirida juftlar yo'qoladi, yolg'iz son qoladi.

Namunada $(4\oplus4)\oplus(7\oplus7)\oplus(2\oplus2)\oplus9=0\oplus9=9$.

> [!NOTE]
> To'xtang va o'ylang: qolgan sonlar ikki emas, to'rt martadan uchrasa, usul ishlaydimi? Uch martadan uchrasa-chi?

<details>
<summary>Javobni ko'rish</summary>

To'rt martada ishlaydi: 4 — juft son, hammasi yo'qoladi. Uch martada ishlamaydi: $x\oplus x\oplus x=x$, ya'ni bunday son ham natijada qoladi.

</details>

Muhimi ikki marta emas, juft marta uchrash.

### Nega bu to'g'ri?

Har qadamdan keyin javobning har bir biti o'sha ustundagi 1 lar soni toq yoki juftligini ko'rsatadi. 4, 7, 2 dan keyin sanoqlar $0,2,2,1$, javob esa $0001_2=1$.

Hamma son o'qilgach, juft marta uchraganlari sanoqlarning toq-juftligiga ta'sir qilmaydi. Har bir ustunda faqat yolg'iz sonning biti qoladi. Shuning uchun natija aynan o'sha son.

## Amalga oshirish

Ustunlarning toq-juftligi kodda bitta songa sig'adi — `answer`.

> [!NOTE] C++ eslatma: `uint64_t`
> `uint64_t` — 64 bitli, faqat manfiy bo'lmagan sonlar uchun tur. U 0 dan $2^{64}-1$ gacha qiymat saqlaydi. Hamma 64 ta bit bir xil ma'noga ega, ishora uchun alohida bit yo'q. Shuning uchun bitlar bilan ishlashga qulay. `uint64_t{1}` — shu turdagi 1 soni.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;

    uint64_t answer = 0;
    for (int i = 0; i < n; i++) {
        uint64_t x;
        cin >> x;
        // Teng sonlar bir-birini yo'qotadi.
        answer ^= x;
    }

    cout << answer << '\n';
    return 0;
}
```

- `answer ^= x` — `answer = answer ^ x` ning qisqa shakli.
- Massiv kerak emas: har bir son o'qilgan zahoti ishlatiladi.
- Dastur shartdagi kafolatga tayanadi. Kirish unga mos kelmasa, u xato haqida xabar bermaydi.

## Misol

$n=5$, sonlar $5,0,3,5,3$. Bu safar yolg'iz son — 0. Uning bitlarida birorta ham 1 yo'q.

| № | `x` | Bitlari | `answer` | Soni |
|---|---|---|---|---|
| 1 | $5$ | `101` | `101` | $5$ |
| 2 | $0$ | `000` | `101` | $5$ |
| 3 | $3$ | `011` | `110` | $6$ |
| 4 | $5$ | `101` | ? | ? |
| 5 | $3$ | `011` | ? | ? |

"Soni" ustuni — `answer` ning o'nlikdagi qiymati. 3-qadamda 6 chiqdi, kirishda esa 6 umuman yo'q. Bu xato emas: oraliq natija hali juftini topmagan sonlar aralashmasi.

Oxirgi ikki qatorni o'zingiz to'ldiring. Bitlarni ustun qilib yozsangiz, adashmaysiz.

<details>
<summary>Tekshirish</summary>

| № | `x` | Bitlari | `answer` | Soni |
|---|---|---|---|---|
| 4 | $5$ | `101` | `011` | $3$ |
| 5 | $3$ | `011` | `000` | $0$ |

Javob 0. U haqiqatan ham kirishda bir marta bor.

</details>

## Murakkablik

Har bir son uchun bitta XOR bajaramiz: vaqt **$O(n)$**, $n=10^6$ da bir million amal. Sodda usulda $10^{12}$ ta taqqoslash kerak edi.

Qo'shimcha xotira $O(1)$: massiv ham, `map` ham yo'q, bitta `answer` yetadi.

XOR 64 ta ustunni birdaniga hisoblaydi, lekin biz uni bitta amal deb sanaymiz. Son kengligi doim 64 bit, u $n$ ga bog'liq emas. Shuning uchun 64 bitli son ustidagi bitta bit amali $O(1)$.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `x` turi `uint64_t`.

### Bitta bitni tekshirish va o'zgartirish

"64 ta chiroqning holati bitta sonda saqlanadi. So'rovlar: $k$-chiroqni yoqing, o'chiring, almashtiring yoki holatini ayting."

Avval faqat $k$-biti 1 bo'lgan son kerak. **Chapga siljitish (left shift)** `x << k` bitlarni $k$ xona chapga suradi, o'ngdan nollar kiradi: $101_2$ dan $k=2$ da $10100_2$. **O'ngga siljitish (right shift)** `x >> k` oxirgi $k$ ta bitni tashlab yuboradi: $1101_2$ dan $k=1$ da $110_2$.

Kerakli o'rinlarni ajratib turadigan bunday son **bit niqobi (bit mask)** deyiladi: `uint64_t mask = uint64_t{1} << k;`. O'chirish uchun **NOT** ham kerak: `~mask` har bir bitni teskarisiga aylantiradi. $x=13=1101_2$ da:

| Vazifa | Ifoda | Misol |
|---|---|---|
| tekshirish | `(x >> k) & 1` | $k=2$: $1$ |
| yoqish | `x \| mask` | $k=1$: $15$ |
| o'chirish | `x & ~mask` | $k=2$: $9$ |
| almashtirish | `x ^ mask` | $k=0$: $12$ |

NOT 64 ta bitning hammasini almashtiradi, faqat yozuvda ko'ringanlarini emas. Shuning uchun `~5` kichik son emas: undagi 62 ta bit 1 ga teng.

`x & 1` — oxirgi bit, `x >>= 1` esa uni olib tashlaydi. Manfiy bo'lmagan sonda bular "Ikkilik sonlar" darsidagi `x % 2` va `x /= 2` bilan bir xil.

### Eng o'ngdagi birni o'chirish

"Son ikkining darajasimi? Unda nechta 1 bor?"

$12=1100_2$ dan 1 ayirsak, $11=1011_2$. Eng o'ngdagi 1 nolga, undan keyingi nollar birga aylandi. Endi shu ikki sonni AND qilamiz: $1000_2$ chiqadi, eng o'ngdagi 1 o'chdi. Buni takrorlab, 1 larni sanaymiz:

```cpp
int countOnes(uint64_t x) {
    int count = 0;
    while (x != 0) {
        x &= x - 1;  // eng o'ngdagi 1 o'chadi
        count++;
    }
    return count;
}
```

C++ da buning tayyor vositasi ham bor: `__builtin_popcount(x)` sondagi 1 larni sanaydi. U `int` uchun, `long long` va `uint64_t` da `__builtin_popcountll(x)` yoziladi. Masalan, `__builtin_popcount(12)` — 2.

Ikkining darajasida aynan bitta 1 bor. Demak, bitta o'chirish yetadi:

```cpp
bool isPowerOfTwo(uint64_t x) {
    return x != 0 && (x & (x - 1)) == 0;
}
```

### Yo'qolgan son

"1 dan $n$ gacha sonlardan bittasi yo'qolgan, qolgan $n-1$ tasi aralash tartibda berilgan. Yo'qolganini toping."

Kirishda juftlar yo'q, ularni o'zimiz yasaymiz. Berilgan sonlarga 1 dan $n$ gacha hamma sonni ham qo'shib XOR qilamiz. Bor sonlar ikki martadan uchraydi, yo'qolgani bir marta:

```cpp
uint64_t answer = 0;
for (int i = 1; i <= n; i++) answer ^= i;
for (int i = 0; i < n - 1; i++) answer ^= a[i];
```

## Ko'p uchraydigan xatolar

### Qavslarni tashlab ketish

`if (x & 1 == 0)` yozilsa, avval `1 == 0` hisoblanadi. Shart doim yolg'on bo'ladi: $x=6$ ham toq deb topiladi. Tuzatish: `(x & 1) == 0`.

### XOR ni daraja deb o'ylash

`2 ^ 3` natijasi 8 emas, 1: $10_2\oplus11_2=01_2$. Ikkining darajasi uchun siljiting: `uint64_t{1} << 3` — 8.

### Niqob natijasini 1 bilan solishtirish

`(x & mask) == 1` yozilsa, $x=13$, $k=2$ da shart yolg'on chiqadi, holbuki 2-bit yoqilgan. `x & mask` bu yerda 4 ga teng. Tuzatish: `(x & mask) != 0`.

### `int` dagi 1 ni siljitish

> [!WARNING]
> `uint64_t mask = 1 << k;` kichik $k$ da to'g'ri ishlaydi. Lekin chapdagi 1 — `int`, unda atigi 32 ta bit bor. $k=40$ da $2^{40}$ o'rniga odatda 256 chiqadi. Tuzatish: `uint64_t{1} << k`. $k$ esa 0 dan 63 gacha bo'lsin: 64 xonaga siljitish mumkin emas.

## Xulosa

- AND umumiy 1 larni, OR kamida bittasida bor 1 larni, XOR farq qiladigan bitlarni beradi.
- $x\oplus x=0$, shuning uchun juft marta uchragan sonlar XOR da yo'qoladi.
- $k$-bit bilan ishlash uchun `uint64_t{1} << k` niqobi kerak.
- `x & (x - 1)` eng o'ngdagi 1 ni o'chiradi.
- Bit amallarini doim qavsga oling.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "hamma ikki marta, bittasi bir marta" | hammasini XOR qiling |
| "1 dan $n$ gacha sonlardan bittasi yo'q" | 1 dan $n$ gacha sonlarni qo'shib XOR qiling |
| "yoqish", "o'chirish", "almashtirish", belgilar 64 tagacha | bitta son va bit niqobi |
| "ikkining darajasimi", "nechta 1 bor" | `x & (x - 1)` |
| $n\le10^6$, har bir songa butun massivdan jufti qidiriladi | juftlar bir-birini yo'qotadigan amalni qidiring |

**Ishlamaydi:** yolg'iz son bittadan ko'p bo'lsa. $[5,5,7,9]$ da XOR 14 chiqadi: bu 7 ham, 9 ham emas, ularning aralashmasi. Uch martadan uchragan sonlar ham yo'qolmaydi. Bunday hollarda sonlarni `map` da sanash ishonchliroq.

Keyingi darsda bitlar yangi vazifa oladi: bitta son qaysi elementlar tanlanganini eslab qoladi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Bit amali | Bitwise operation | Sonning har bir biti bilan alohida ishlaydigan amal. |
| AND | Bitwise AND | Ikkala bit ham 1 bo'lgandagina 1 beradi. |
| OR | Bitwise OR | Kamida bitta bit 1 bo'lsa, 1 beradi. |
| XOR | Exclusive OR | Ikki bit har xil bo'lsa, 1 beradi. |
| NOT | Bitwise NOT | Turdagi har bir bitni teskarisiga aylantiradi. |
| Chapga siljitish | Left shift | Bitlarni chapga surish; o'ngdan nollar kiradi. |
| O'ngga siljitish | Right shift | Bitlarni o'ngga surish; oxirgi bitlar tashlanadi. |
| Bit niqobi | Bit mask | Kerakli bit o'rinlarini ajratib turadigan son. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: `6 & 3`, `6 | 3`, `6 ^ 3`.
2. $x=20$ ning 2-bitini o'chirsak, qaysi son qoladi?
3. Xato qayerda? `isPowerOfTwo` ichida faqat `(x & (x - 1)) == 0` tekshiriladi.
4. Bu yerda shu usul ishlaydimi? Bitta qiymat uch marta, qolgan hammasi ikki martadan uchraydi. Uch marta uchraganini toping.

<details>
<summary>Javoblarni ko'rish</summary>

1. $110_2$ va $011_2$ dan: 2, 7 va 5.
2. $20=10100_2$. 2-bit o'chsa, $10000_2=16$ qoladi.
3. $x=0$ da ham shart rost chiqadi, 0 esa ikkining darajasi emas. `x != 0` ni qo'shish kerak.
4. Ha. 3 — toq son: ikki nusxa yo'qoladi, bittasi qoladi. Qolgan sonlar juft marta uchragani uchun butunlay yo'qoladi.

</details>
