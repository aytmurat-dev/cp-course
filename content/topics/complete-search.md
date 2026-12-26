---
summary: "Qism to'plamlar va permutatsiyalarni to'liq sanash, har birini tekshirish va eng yaxshi javobni tanlash."
prerequisites: [brute-force]
---

## Kirish

Ikki do'st yuklarni ko'tarib ketmoqchi. Og'irliklari 3, 2 va 7 kg. Ikkalasiga imkon qadar teng yuk tushishi kerak. Uchta yukda hamma bo'linishni qo'lda ko'rsa bo'ladi. Yigirmata yukda esa bo'linishlar milliondan oshadi.

Bu darsda barcha tanlovlarni bitta ham qoldirmay ko'rib chiqadigan dastur yozishni o'rganasiz. Dars oxirida barcha *tartiblarni* ham sanay olasiz.

## Muammo

$n$ ta yukning og'irliklari $p_0,p_1,\dots,p_{n-1}$ berilgan. Har bir yukni ikki guruhdan biriga qo'ying. Guruhlarning jami og'irliklari orasidagi farq eng kamida qancha bo'ladi? Guruhlardan biri bo'sh qolishi ham mumkin.

- **Kirish:** birinchi qatorda $n$, ikkinchi qatorda $n$ ta og'irlik.
- **Chiqish:** mumkin bo'lgan eng kichik farq.
- **Cheklovlar:** $1\le n\le20$, $1\le p_i\le10^9$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3
3 2 7
```

Chiqish:

```text
2
```

Birinchi guruhga 3 va 2, ikkinchisiga 7 tushsa, og'irliklar 5 va 7 bo'ladi. Farq 2.

"Brute force va Big-O" darsida ikkita element tanlaganmiz va ikkita sikl yozganmiz. Bu yerda har bir yuk uchun qaror bor: 1 — birinchi guruhga, 0 — ikkinchisiga. Uchta yukka uchta ichma-ich sikl yetadi:

```cpp
for (int x = 0; x <= 1; x++)
    for (int y = 0; y <= 1; y++)
        for (int z = 0; z <= 1; z++) {
            long long first = x * p[0] + y * p[1] + z * p[2];
            best = min(best, abs(first - (total - first)));
        }
```

$n=20$ da $2^{20}=1\,048\,576$ ta variant chiqadi. Har birida 20 ta yukni ko'rsak, taxminan $2{,}1\cdot10^7$ amal. Bu vaqtga sig'adi.

Muammo boshqa joyda: 20 ta yukka 20 ta ichma-ich sikl kerak. $n$ esa har bir testda har xil. Sikllar sonini kodga oldindan yozib qo'yib bo'lmaydi.

## G'oya

### Yuklarni birma-bir joylaymiz

Yuklarni 3, 2, 7 tartibida olamiz. Har biri uchun 0 yoki 1 deb qaror qilamiz. Quyidagi chizmada har bir qator — bitta yuk. Pastga qarab har safar chapga (0) yoki o'ngga (1) yuramiz.

```text
yuk 3:         0               1
             /   \           /   \
yuk 2:     0       1       0       1
          / \     / \     / \     / \
yuk 7:   0   1   0   1   0   1   0   1

1-guruh: 0   7   2   9   3  10   5  12
2-guruh: 12  5  10   3   9   2   7   0
farq:    12  2   8   6   6   8   2  12
```

1. 3 kg li yuk uchun 2 ta yo'l bor: 0 yoki 1.
2. Har biridan keyin 2 kg li yuk uchun yana 2 ta yo'l. Jami 4 ta.
3. 7 kg li yuk har birini yana ikkiga ajratadi. Jami 8 ta yo'l.

Bitta yo'lni o'qiymiz: 1, 1, 0. Demak, 3 va 2 birinchi guruhda, 7 ikkinchisida. Og'irliklar 5 va 7, farq 2. Eng pastki qatorda bundan kichik son yo'q, javob 2.

Endi oxirgi yo'llarni chapdan o'ngga yozib chiqamiz:

```text
000 001 010 011 100 101 110 111
```

Bu hisoblagichga o'xshaydi: `011` dan keyin `100` keladi. Avtomobil yurgan yo'lni sanaydigan asbobda ham `099` dan keyin `100` keladi. Farqi shuki, bizda faqat 0 va 1 raqamlari bor.

**Har bir variant — 0 va 1 lardan iborat qator, keyingi variant esa hisoblagichni bittaga oshirish bilan olinadi.**

### Qism to'plamlar

Berilgan elementlardan ayrimlarini tanlab olsak, **qism to'plam (subset)** hosil bo'ladi. Hech birini olmaslik ham, hammasini olish ham qism to'plam. Har bir yangi element variantlarni ikki baravar ko'paytiradi, shuning uchun $n$ ta elementda $2^n$ ta qism to'plam bor.

Birinchi guruh — bitta qism to'plam. Ikkinchisiga qolgan yuklar tushadi, uni alohida tanlash shart emas.

Yuklarning jami og'irligi $T$, birinchi guruhniki $S$ bo'lsin. Ikkinchi guruhniki $T-S$. Farq manfiy chiqmasligi uchun ishorasini tashlaymiz. Sonning ishorasiz kattaligi **mutlaq qiymat (absolute value)** deyiladi: $|{-8}|=8$. Demak, farq $|S-(T-S)|$. Yuqoridagi yo'lda $|5-7|=2$.

1. Hamma qaror 0 bo'lgan variantdan boshlaymiz.
2. Joriy variantda farqni hisoblab, eng kichigini saqlaymiz.
3. Keyingi variantga o'tamiz: o'ngdan boshlab ketma-ket 1 larni 0 qilamiz, birinchi uchragan 0 ni 1 qilamiz.
4. 0 topilmasa, hamma variant ko'rilgan — to'xtaymiz. Aks holda 2-qadamga qaytamiz.

> [!NOTE]
> To'xtang va o'ylang: `0111` dan keyin qaysi variant keladi? `1111` dan keyin-chi?

<details>
<summary>Javobni ko'rish</summary>

`0111` da o'ngdagi uchta 1 nolga aylanadi, chapdagi 0 esa 1 bo'ladi: `1000`. `1111` da hamma raqam 1, almashtiradigan 0 yo'q. Bu oxirgi variant.

</details>

### Nega bu to'g'ri?

Hisoblagich `000` dan `111` gacha bittalab oshadi va hech bir qatorni sakrab o'tmaydi. Har bir bo'linish esa aynan bitta qatorga mos keladi. Demak, 8 ta bo'linishning hammasi ko'riladi. `best` ularning ichidagi eng kichik farqni saqlaydi, shuning uchun javob to'g'ri.

`001` va `110` bir xil farq beradi: guruhlar o'rin almashgan, xolos. Eng kichigini qidirganda takror zarar qilmaydi.

## Amalga oshirish

Chizmadagi 0 va 1 lar kodda `chosen` massivida turadi. `chosen[i] = 1` — $i$-yuk birinchi guruhda. $S$ — `first`, $T$ — `total`.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<long long> p(n);
    long long total = 0;
    for (int i = 0; i < n; i++) {
        cin >> p[i];
        total += p[i];
    }

    vector<int> chosen(n, 0);
    long long best = total;

    while (true) {
        // Joriy variantni tekshiramiz.
        long long first = 0;
        for (int i = 0; i < n; i++) {
            if (chosen[i] == 1) first += p[i];
        }
        long long second = total - first;
        best = min(best, abs(first - second));

        // Keyingi variant: o'ngdagi 1 larni 0 qilamiz.
        int pos = n - 1;
        while (pos >= 0 && chosen[pos] == 1) {
            chosen[pos] = 0;
            pos--;
        }
        if (pos < 0) break;  // hammasi 1 edi
        chosen[pos] = 1;
    }

    cout << best << '\n';
    return 0;
}
```

- `abs(x)` sonning mutlaq qiymatini qaytaradi.
- `long long` kerak: jami og'irlik $20\cdot10^9=2\cdot10^{10}$ gacha yetadi.
- Avval tekshiramiz, keyin hisoblagichni oshiramiz. Shunda birinchi variant ham, oxirgisi ham qolib ketmaydi.
- `best = total` — hamma yuk bitta guruhda bo'lgandagi farq.

## Misol

Endi $p=[4,4,1]$ bo'lsin, ikkita yuk teng. Jami og'irlik 9. Ikkinchi guruh og'irligi — 9 dan `first` ni ayirgani. Masalan, `001` da guruhlar 1 va 8, farq 7.

| `chosen` | `first` | Farq | `best` |
|---|---|---|---|
| `000` | 0 | 9 | 9 |
| `001` | 1 | 7 | 7 |
| `010` | 4 | 1 | 1 |
| `011` | 5 | 1 | 1 |
| `100` | 4 | 1 | 1 |
| `101` | 5 | 1 | 1 |
| ? | ? | ? | ? |
| ? | ? | ? | ? |

`010` va `100` da raqamlar bir xil, lekin bu ikki xil variant: birida ikkinchi yuk olingan, ikkinchisida birinchisi.

Farq 0 bo'lishi mumkin emas. Jami 9 — toq son, uni ikkita teng butun songa ajratib bo'lmaydi. Demak, 1 dan yaxshi javob yo'q, lekin dastur buni bilmaydi va oxirigacha tekshiradi.

Oxirgi ikki qatorni o'zingiz to'ldiring. Javob o'zgaradimi?

<details>
<summary>Tekshirish</summary>

| `chosen` | `first` | Farq | `best` |
|---|---|---|---|
| `110` | 8 | 7 | 1 |
| `111` | 9 | 9 | 1 |

`best` o'zgarmaydi, dastur 1 chiqaradi.

</details>

## Murakkablik

$2^n$ ta variant bor. Har birida `first` ni hisoblash $n$ qadam, hisoblagichni oshirish ham ko'pi bilan $n$ qadam oladi. Vaqt **$O(n\cdot2^n)$**. $n=20$ da og'irliklar $20\cdot2^{20}=20\,971\,520$ marta ko'riladi.

Xotira $O(n)$: faqat joriy variant saqlanadi.

Har bir yangi yuk ishni ikki baravardan ham ko'proq oshiradi. $n=30$ da $30\cdot2^{30}\approx3{,}2\cdot10^{10}$ amal kerak va bu vaqtga sig'maydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda kirish allaqachon o'qilgan.

### Tartib muhim bo'lsa: permutatsiyalar

"1 dan $n$ gacha sonlarni bir qatorga necha xil tartibda terish mumkin? Yonma-yon sonlar farqi kamida 2 bo'lsin. $n\le9$."

Bu yerda hamma son ishtirok etadi, faqat tartibi o'zgaradi. Har bir element aynan bir marta qatnashadigan tartib **permutatsiya (permutation)** deyiladi. Birinchi o'ringa $n$ ta sondan biri, ikkinchisiga qolgan $n-1$ tadan biri tushadi va hokazo. Jami $n!$ ta permutatsiya bor. $n=3$ da ular 6 ta:

```text
123  132  213  231  312  321
```

Bular **lug'aviy tartibda (lexicographic order)** yozilgan: ikki qator birinchi farq qilgan o'rni bo'yicha solishtiriladi. `132` qatori `213` dan oldin turadi, chunki $1<2$.

> [!NOTE] C++ eslatma: `next_permutation`
> `next_permutation(v.begin(), v.end())` massivni lug'aviy tartibdagi keyingi permutatsiyaga almashtiradi va `true` qaytaradi. Keyingisi bo'lmasa, `false` qaytaradi. `do { … } while (shart);` sikli avval ishni bajaradi, keyin shartni tekshiradi.

```cpp
vector<int> order(n);
for (int i = 0; i < n; i++) order[i] = i + 1;  // eng kichik tartib

long long count = 0;
do {
    bool valid = true;
    for (int i = 0; i + 1 < n; i++)
        if (abs(order[i] - order[i + 1]) < 2) valid = false;
    if (valid) count++;
} while (next_permutation(order.begin(), order.end()));
```

$n=4$ da ikkita tartib mos keladi: `2 4 1 3` va `3 1 4 2`. Vaqt $O(n\cdot n!)$: $9!=362\,880$, lekin $12!=479\,001\,600$.

> [!IMPORTANT]
> "Qaysilarini olamiz?" — qism to'plam, $2^n$ ta variant. "Qaysi tartibda?" — permutatsiya, $n!$ ta variant.

### Ishoralarni tanlash

"$n$ ta son bir qatorda turibdi. Ular orasiga `+` yoki `-` qo'yib, $x$ hosil qilib bo'ladimi?"

Sonlar orasida $n-1$ ta joy bor. Hisoblagich endi yuklarni emas, amallarni tanlaydi. Tanlash — yechimning bir qadami, keyin ifodani hisoblaymiz:

```cpp
// chosen da n - 1 ta raqam bor: 0 — plyus, 1 — minus
long long value = a[0];
for (int i = 1; i < n; i++) {
    if (chosen[i - 1] == 0) value += a[i];
    else value -= a[i];
}
if (value == x) found = true;
```

## Ko'p uchraydigan xatolar

### Chegarani kech tekshirish

`while (chosen[pos] == 1 && pos >= 0)` yozilsa, oxirgi variantda `chosen[-1]` o'qiladi. Bu **massiv chegarasidan chiqish (out of bounds)**: massivda yo'q katakka murojaat. $n=1$ da ham shunday bo'ladi. Dastur to'xtab qolishi yoki noto'g'ri javob berishi mumkin. Tuzatish: `pos >= 0` ni birinchi yozing.

### Birinchi permutatsiyani o'tkazib yuborish

`while (next_permutation(…)) { … }` tekshirishdan oldin tartibni o'zgartiradi. Yuqoridagi masalada $n=1$ bo'lsa, 1 o'rniga 0 chiqadi. Tuzatish: `do … while`.

### Saralanmagan massivdan boshlash

> [!WARNING]
> `next_permutation` faqat oldinga yuradi. `[2,1,3]` dan boshlasak, 6 ta o'rniga 4 ta permutatsiya ko'riladi: `123` va `132` qolib ketadi. Tuzatish: sikldan oldin `sort`.

### Teng elementlar

`[1,1,2]` da `next_permutation` 6 ta emas, 3 ta tartib beradi: `112`, `121`, `211`. Ikkita 1 har xil odam yoki buyum bo'lsa, javob kam chiqadi. Tuzatish: qiymatlarni emas, indekslarni (0, 1, 2) tartiblang.

## Xulosa

- Har bir elementda "olamiz yoki olmaymiz" qarori bo'lsa, $2^n$ ta variant bor.
- 0 va 1 li hisoblagich ularni $n$ ta ichma-ich siklsiz sanaydi.
- Tartib muhim bo'lsa, $n!$ ta permutatsiyani `next_permutation` beradi.
- Avval joriy variantni tekshiring, keyin keyingisiga o'ting.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "ayrimlarini tanlang", "ikki guruhga bo'ling", $n\le20$ | barcha qism to'plamlar: $2^n$ |
| "qaysi tartibda", "navbatga tering", $n\le9$ | barcha permutatsiyalar: $n!$ |
| sonlar orasiga ikki xil amaldan biri qo'yiladi | amallar ustidagi 0/1 hisoblagich |
| kerakli ichma-ich sikllar soni $n$ ga teng | sikllar o'rniga bitta hisoblagich |

**Ishlamaydi:** $n$ kattaroq bo'lsa. $n=40$ da $2^{40}\approx1{,}1\cdot10^{12}$ ta qism to'plam bor. Bunday masalalarga kursning keyingi qismlaridagi usullar kerak.

**Adashtirmang:** tanlanadigan elementlar soni aniq 2 ta bo'lsa, "Brute force va Big-O" darsidagi ikki sikl yetadi. U $n=5000$ da ham ishlaydi.

Keyingi darsda rekursiyani o'rganamiz: funksiya o'zini o'zi chaqiradi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Qism to'plam | Subset | Elementlardan tanlab olingan qism; bo'sh bo'lishi ham mumkin. |
| Mutlaq qiymat | Absolute value | Sonning ishorasiz kattaligi. |
| Permutatsiya | Permutation | Har bir element aynan bir marta qatnashadigan tartib. |
| Lug'aviy tartib | Lexicographic order | Birinchi farq qilgan o'rin bo'yicha solishtirish tartibi. |
| Massiv chegarasidan chiqish | Out of bounds | Massivda yo'q indeksga murojaat qilish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: `chosen = 10111` bo'lsa, keyingi variant qanday? Beshta elementda jami nechta variant bor?
2. Og'irliklar $[5,5]$ bo'lsa, javob qancha? $[5]$ bo'lsa-chi?
3. Bu yerda shu usul ishlaydimi? 20 ta kitobning barcha tartiblarini tekshirish kerak.
4. Xato qayerda? Dastur sikl boshida hisoblagichni oshiradi, keyin variantni tekshiradi.

<details>
<summary>Javoblarni ko'rish</summary>

1. `11000`. Jami $2^5=32$ ta variant.
2. $[5,5]$ da 0. $[5]$ da 5: guruhlardan biri bo'sh qoladi.
3. Yo'q. $20!\approx2{,}4\cdot10^{18}$. Qism to'plamlar esa $2^{20}$, atigi million atrofida.
4. `00…0` varianti tekshirilmaydi. "Hech narsa olmaslik" eng yaxshi javob bo'lgan masalada natija noto'g'ri chiqadi.

</details>
