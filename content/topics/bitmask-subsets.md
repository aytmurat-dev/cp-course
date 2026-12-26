---
summary: "Qism to'plamni bitmask bilan ifodalash, barcha tanlovlarni takrorsiz sanash va ularning yig'indisini tekshirish."
prerequisites: [complete-search, binary-numbers, bit-operations]
---

## Kirish

Do'konda uchta sovg'a bor: 1, 2 va 3 ming so'mlik. Cho'ntagingizda 3 ming so'm. Pulni qoldirmay sarflashning necha xil yo'li bor? Birinchi va ikkinchi sovg'ani yoki faqat uchinchisini olish mumkin: ikki xil.

Har bir sovg'a uchun savol bitta: olamizmi yoki yo'q? Javob — bitta bit. Bu darsda butun tanlovni bitta sonda saqlab, hamma tanlovlarni oddiy `for` sikli bilan ko'rib chiqishni o'rganasiz.

## Muammo

$n$ ta manfiy bo'lmagan butun son va $S$ berilgan. Yig'indisi aynan $S$ ga teng qism to'plamlar sonini toping. Har bir elementni ko'pi bilan bir marta olish mumkin, olish tartibi muhim emas.

Teng sonlar ham alohida elementlar: $[2,2]$ da yig'indisi 2 bo'lgan ikkita tanlov bor. Hech narsa olmaslik ham tanlov, uning yig'indisi 0.

- **Kirish:** birinchi qatorda $n$ va $S$, ikkinchi qatorda $n$ ta son.
- **Chiqish:** mos qism to'plamlar soni.
- **Cheklovlar:** $1\le n\le20$, $0\le a_i\le10^9$, $0\le S\le2\cdot10^{10}$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3 3
1 2 3
```

Chiqish:

```text
2
```

Mos tanlovlar: $1+2$ va $3$.

Eng sodda usul — har bir elementga bittadan sikl. `x0 = 1` bo'lsa, `a[0]` olinadi, 0 bo'lsa, olinmaydi:

```cpp
for (int x2 = 0; x2 <= 1; x2++)
    for (int x1 = 0; x1 <= 1; x1++)
        for (int x0 = 0; x0 <= 1; x0++)
            if (x0 * a[0] + x1 * a[1] + x2 * a[2] == S) answer++;
```

$n=20$ da $2^{20}=1\,048\,576$ ta tanlov bor. Har birida 20 ta element ko'rilsa, taxminan $2{,}1\cdot10^7$ ta amal chiqadi. Bu 2 soniyaga sig'adi.

Muammo vaqtda emas, yozuvda: 20 ta element uchun 20 ta ichma-ich sikl kerak. $n$ esa oldindan ma'lum emas. "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsida buni `chosen` massivi va qo'lda yozilgan hisoblagich hal qilgan. Unda ham ortiqcha ish bor: 0 va 1 larni o'zimiz ko'chirib yurdik. Kompyuter esa `mask++` da bitlarni o'zi ko'chiradi.

## G'oya

### Sikllar nimani sanayapti

Namunadagi uchta siklni qo'lda yurgizamiz. Eng ichki sikl — `x0`, shuning uchun u eng tez o'zgaradi. Har bir qatorda `x2`, `x1`, `x0` ni yonma-yon yozamiz:

| № | Bitlar | Olindi | Yig'indi |
|---|---|---|---|
| 0 | `000` | — | $0$ |
| 1 | `001` | $1$ | $1$ |
| 2 | `010` | $2$ | $2$ |
| 3 | `011` | $1,2$ | $3$ |
| 4 | `100` | $3$ | $3$ |
| 5 | `101` | $1,3$ | $4$ |
| 6 | `110` | $2,3$ | $5$ |
| 7 | `111` | $1,2,3$ | $6$ |

Yig'indisi 3 bo'lgan qatorlar — 3 va 4. Javob 2.

Endi birinchi ikki ustunga qarang. 3 ning ikkilik yozuvi — `011`, 5 niki — `101`, 6 niki — `110`. "Bitlar" ustuni — qator raqamining o'zi, faqat ikkilikda.

**0 dan $2^n-1$ gacha sonlar $n$ ta elementning hamma tanlovini beradi, har birini bir martadan.**

Demak, ichma-ich sikllar kerak emas: bitta sikl shu sonlarni birma-bir oladi.

### Bitmask

Har bir biti bitta elementning olingan-olinmaganini bildiradigan son **bitmask (bitmask)** deyiladi. Qisqacha *maska* deymiz, kodda u — `mask`. $i$-bit $a_i$ elementga tegishli: 0-bit $a_0$ ga, 1-bit $a_1$ ga.

Masalan, `mask = 5` ni o'qiymiz. $5=101_2$: 0-bit va 2-bit yoqilgan. Demak, $a_0=1$ va $a_2=3$ olingan, yig'indi 4. Maskaning o'zi 5 ekaniga qaramang: u yig'indi emas, tanlov raqami.

> [!IMPORTANT]
> Bitlar o'ngdan sanaladi, massiv esa chapdan yoziladi. `110` yozuvida o'ngdagi 0 — $a_0$ ga, chapdagi 1 — $a_2$ ga tegishli.

$i$-bitni "Bit amallari" darsidagi ifoda bilan o'qiymiz: `(mask >> i) & 1`. Siljitish kerakli bitni eng o'ngga keltiradi, AND qolganlarini olib tashlaydi.

1. `mask` ni 0 dan $2^n-1$ gacha oshiramiz.
2. Har bir maskada yig'indini 0 dan boshlaymiz.
3. $i=0,\dots,n-1$ bitlarni tekshiramiz. $i$-bit 1 bo'lsa, $a_i$ ni qo'shamiz.
4. Yig'indi $S$ ga teng bo'lsa, javobni 1 ga oshiramiz.

> [!NOTE]
> To'xtang va o'ylang: jadvalga to'rtinchi element qo'shilsa, nechta qator bo'ladi? Yangi elementni olmagan tanlovlar qaysi qatorlarda turadi?

<details>
<summary>Javobni ko'rish</summary>

16 ta qator: eski 8 ta tanlovning har birida yangi element olinmaydi yoki olinadi. Olinmagan tanlovlarda 3-bit 0, ular 0–7-qatorlarda. 8–15-qatorlarda esa yangi element olingan.

</details>

Har bir yangi element qatorlar sonini ikki baravar oshiradi.

### Nega bu to'g'ri?

Tanlovni bilsak, bitlarini yozib, bitta maska hosil qilamiz. Maskani bilsak, bitlaridan bitta tanlovni o'qiymiz. Masalan, 1 va 3 ni olish — faqat `101`, `101` esa — faqat 1 va 3 ni olish. Demak, maskalar va tanlovlar juft-juft mos keladi.

Sikl har bir maskani bir marta oladi. Shuning uchun hech bir tanlov qolib ketmaydi va ikki marta sanalmaydi.

## Amalga oshirish

Jadvaldagi "№" ustuni — `mask`, "Yig'indi" — `sum`. Qatorlar soni $2^n$ — `limit`, shartdagi $S$ esa — `target`. `uint64_t` turi "Bit amallari" darsida kiritilgan.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long target;
    cin >> n >> target;
    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    uint64_t limit = uint64_t{1} << n;
    long long answer = 0;

    for (uint64_t mask = 0; mask < limit; mask++) {
        // Har bir tanlovning yig'indisi noldan hisoblanadi.
        long long sum = 0;
        for (int i = 0; i < n; i++) {
            if ((mask >> i) & 1) sum += a[i];
        }
        if (sum == target) answer++;
    }

    cout << answer << '\n';
    return 0;
}
```

- `uint64_t{1} << n` — $2^n$. 1 ni $n$ xona chapga surdik.
- `if` ichida 1 — rost, 0 — yolg'on. Shuning uchun `!= 0` yozish shart emas.
- `mask < limit`: `limit` ning o'zi tanlov emas. $n=3$ da oxirgi maska 7, `limit` esa 8.
- `answer` ko'pi bilan $2^{20}$ bo'ladi. Hamma son 0 va $S=0$ bo'lsa, shunday chiqadi.
- Yig'indi $20\cdot10^9=2\cdot10^{10}$ gacha yetadi, `sum` va `target` uchun `long long` kerak.

## Misol

$a=[0,5,5]$, $S=5$. Bu yerda nol ham, teng elementlar ham bor. "Bitlar" ustuni $a_2,a_1,a_0$ tartibida.

| `mask` | Bitlar | `sum` | `answer` |
|---|---|---|---|
| 0 | `000` | $0$ | $0$ |
| 1 | `001` | $0$ | $0$ |
| 2 | `010` | $5$ | $1$ |
| 3 | `011` | $5$ | $2$ |
| 4 | `100` | $5$ | $3$ |
| 5 | `101` | $5$ | $4$ |
| 6 | `110` | ? | ? |
| 7 | `111` | ? | ? |

2 va 4-maskalar turli 5 larni oladi, shuning uchun ikkalasi ham sanaldi. 2 va 3-maskalar esa faqat nol bilan farq qiladi. Nol yig'indini o'zgartirmaydi, lekin uni olish yoki olmaslik — baribir ikki xil tanlov.

Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| `mask` | Bitlar | `sum` | `answer` |
|---|---|---|---|
| 6 | `110` | $10$ | $4$ |
| 7 | `111` | $10$ | $4$ |

Ikkala maskada ham ikkita 5 olingan, yig'indi 10. Dastur 4 chiqaradi. Boshqacha sanasak ham shu: bitta 5 ni ikki xil, nolni ikki xil tanlash mumkin, $2\cdot2=4$.

</details>

## Murakkablik

Tashqi sikl $2^n$ marta, ichkisi har safar $n$ marta aylanadi. Vaqt **$O(n2^n)$**. Bitmask tanlovlar sonini kamaytirmaydi, faqat ularni sanashni osonlashtiradi. Xotira $O(n)$: maskalar saqlanmaydi, bittasi tekshirilib, keyingisiga o'tiladi.

| $n$ | Maskalar | Bit tekshiruvlari |
|---|---|---|
| $10$ | $1\,024$ | $10\,240$ |
| $20$ | $1\,048\,576$ | $\approx2{,}1\cdot10^7$ |
| $25$ | $\approx3{,}4\cdot10^7$ | $\approx8{,}4\cdot10^8$ |
| $30$ | $\approx1{,}1\cdot10^9$ | $\approx3{,}2\cdot10^{10}$ |

$n=20$ bemalol sig'adi, $n=30$ sig'maydi. 60 ta elementning tanlovi ham bitta `uint64_t` ga joylashadi, lekin $2^{60}$ ta maskani sanab chiqib bo'lmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `mask`, `limit`, `a` va `n` asosiy dasturdagidek.

### Aynan $k$ ta elementni tanlash

"$n$ ta sondan aynan $k$ tasini oling, yig'indisi $S$ bo'lsin. Necha xil yo'l bor?"

Olingan elementlar soni — maskadagi 1 lar soni. Ichki siklda uni ham sanaymiz:

```cpp
int selected = 0;
for (int i = 0; i < n; i++) {
    if ((mask >> i) & 1) {
        sum += a[i];
        selected++;
    }
}
if (selected == k && sum == target) answer++;
```

"Bit amallari" darsidagi `countOnes(mask)` ham shu sonni beradi.

### Ikki guruhga ajratish

"Bolalarni ikki jamoaga ajrating, kuchlari farqi eng kichik bo'lsin."

Maska birinchi jamoani bildiradi. Qolganlar ikkinchi jamoa — **to'ldiruvchi qism to'plam (complement)**. Uning maskasini ham XOR beradi:

```cpp
uint64_t full = limit - 1;        // n ta bitning hammasi 1
uint64_t other = full ^ mask;     // olinganlar o'chadi, qolganlar yonadi
```

$n=3$ da `001` ning to'ldiruvchisi `110`. Bu yerda `~mask` to'g'ri kelmaydi: u 64 ta bitning hammasini almashtiradi, yo'q elementlarni ham "oladi".

Yig'indini esa ikki marta hisoblash shart emas: ikkinchi jamoa kuchi — umumiy yig'indidan `sum` ni ayirgani.

### Eng kam kalit

"$n\le15$ ta kalit bor, har biri ayrim qulflarni ochadi, qulflar 60 tagacha. Hamma qulfni ochish uchun eng kami bilan nechta kalit kerak?"

Bu yerda kalitlarni sanash — yechimning bir qadami. Har bir kalit ochadigan qulflarni ham maskada saqlaymiz: `locks[i]`. Tanlangan kalitlarning qulflari OR bilan birlashadi:

```cpp
uint64_t opened = 0;
for (int i = 0; i < n; i++) {
    if ((mask >> i) & 1) opened |= locks[i];
}
if (opened == allLocks) best = min(best, countOnes(mask));
```

`allLocks` — hamma qulfning biti yoqilgan son, `best` boshida $n+1$.

### Maskaning o'z qism maskalari

"Ayrim sovg'alar allaqachon tanlangan: `mask`. Faqat ularning ichidan olinadigan hamma tanlovlarni ko'ring."

Hamma maskalarni sanab, keraksizini tashlash shart emas. `sub - 1` keyingi kichik songa o'tadi, `& mask` esa ortiqcha bitlarni o'chiradi:

```cpp
for (uint64_t sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // sub — mask ning bo'sh bo'lmagan qism maskasi
}
```

`mask = 5`, ya'ni `101` da `sub` ketma-ket `101`, `100`, `001` bo'ladi. Bo'sh tanlov, ya'ni 0 bu siklga kirmaydi. U kerak bo'lsa, alohida ko'riladi.

## Ko'p uchraydigan xatolar

### Bitta ortiqcha maska

`mask <= limit` yozilsa, $2^n$ ham tekshiriladi. Uning pastki $n$ ta biti 0, shuning uchun bo'sh tanlov ikki marta sanaladi. Qarshi misol: $a=[1]$, $S=0$ — 1 o'rniga 2 chiqadi. Tuzatish: `mask < limit`.

### Yig'indini nollamaslik

> [!WARNING]
> `long long sum = 0;` tashqi sikldan oldin yozilsa, oldingi tanlovlar yig'indisi yangisiga qo'shilib ketadi. Qarshi misol: namunada `sum` 0, 1, 3, 6, … bo'lib o'sadi va 2 o'rniga 1 chiqadi. Tuzatish: `sum` ni tashqi sikl ichida e'lon qiling.

### Bo'sh tanlovni tashlab ketish

Sikl `mask = 1` dan boshlansa, hech narsa olinmagan holat ko'rilmaydi. Qarshi misol: $a=[1]$, $S=0$ — 1 o'rniga 0 chiqadi. Sikl faqat shart "kamida bitta element" desa, 1 dan boshlanadi.

## Xulosa

- Tanlov — bitta son: $i$-bit $a_i$ olingan-olinmaganini bildiradi.
- 0 dan $2^n-1$ gacha sonlar hamma tanlovni bir martadan beradi.
- `(mask >> i) & 1` — $i$-element olinganmi.
- Maska — tanlov raqami, elementlar yig'indisi emas.
- Vaqt $O(n2^n)$: $n=20$ sig'adi, $n=30$ sig'maydi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| har bir element "olinadi yoki olinmaydi", $n\le20$ | hamma maskalarni sanash |
| "aynan $k$ tasini tanlang" | maskadagi 1 lar soni $k$ ga teng bo'lsin |
| "ikki guruhga ajrating" | maska va uning to'ldiruvchisi |
| "eng kam nechta … hammasini qoplaydi" | har bir tanlovning natijasini OR bilan yig'ing |
| "tanlanganlarning ichidan yana tanlang" | `sub = (sub - 1) & mask` sikli |
| elementlar soni qancha bo'lsa, shuncha ichma-ich sikl kerak | bitta `mask` sikli |

**Ishlamaydi:** $n$ katta bo'lsa. $n=40$ da $2^{40}\approx10^{12}$ ta maska bor. Bunday masalalarda tanlovlarni birma-bir ko'rib bo'lmaydi, kursning keyingi qismlaridagi usullar kerak, masalan dinamik dasturlash.

**Adashtirmang:** elementlar *tartibi* muhim bo'lsa, maska yetmaydi. U nima olinganini biladi, qaysi tartibda olinganini bilmaydi. Unda permutatsiyalar kerak. Tanlovning boshida ko'p shoxni kesish mumkin bo'lsa, "Backtracking" darsidagi usul tezroq ishlaydi.

Keyingi darsda sonlarni sanashga o'tamiz: massivda qaysi qiymat necha marta uchrashini bitta yurishda bilib olamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Bitmask | Bitmask | Har bir biti bitta element olingan-olinmaganini bildiradigan son; qisqacha maska. |
| To'ldiruvchi qism to'plam | Complement | Tanlovga kirmagan hamma elementlar. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $n=5$, `mask = 13`. Qaysi indekslar olingan? To'ldiruvchi maska nechaga teng?
2. $a=[2,2,2]$, $S=4$ da javob qancha? $a=[0,0,0]$, $S=0$ da-chi?
3. Xato qayerda? Dastur `if (mask & i)` sharti bilan $i$-elementni tekshiradi.
4. Bu yerda shu usul ishlaydimi? 18 ta masaladan bir nechtasi tanlanadi. Umumiy ball $L$ dan $R$ gacha, eng oson va eng qiyini orasidagi farq kamida $X$ bo'lsin. Nechta tanlov bor?

<details>
<summary>Javoblarni ko'rish</summary>

1. $13=01101_2$: 0, 2 va 3-indekslar. To'ldiruvchi $10010_2=18$.
2. 3 ta: `011`, `101`, `110`. Ikkinchisida $2^3=8$: har qanday tanlovning yig'indisi 0.
3. `mask & i` da $i$ ning o'zi niqob bo'lib qoladi. Masalan, $i=0$ da natija doim 0, ya'ni $a_0$ hech qachon olinmaydi. To'g'risi: `(mask >> i) & 1`.
4. Ha. $2^{18}=262\,144$ ta maska bor. Har birida yig'indi, eng kichik va eng katta qiymatni hisoblab, shartni tekshiramiz.

</details>
