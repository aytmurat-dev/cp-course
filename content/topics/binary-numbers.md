---
summary: "Ikkilik yozuvdagi xona qiymatlarini tushunish, sonni ikkilikka va ikkilik satrni songa o'tkazish."
prerequisites: [brute-force]
---

## Kirish

Sizda 1, 2, 4 va 8 grammli to'rtta tosh bor, har biridan bittadan. 13 grammni qanday yig'asiz? 8, 4 va 1 ni olasiz, 2 ni qoldirasiz. Endi har bir tosh uchun "oldim" ni 1, "olmadim" ni 0 deb yozing. Kattasidan boshlasangiz, `1101` chiqadi.

Kompyuter sonlarni aynan shunday saqlaydi. Bu darsda sonni 0 va 1 bilan yozishni va bunday yozuvni qayta songa aylantirishni o'rganasiz.

## Muammo

Manfiy bo'lmagan butun son $n$ berilgan. Uni 1, 2, 4, 8, 16, … toshlardan yig'ing. Har bir toshdan ko'pi bilan bittasini olish mumkin. Kattasidan boshlab, olingan toshga 1, olinmaganiga 0 yozing. Shu yozuvni va undagi 1 lar sonini chiqaring.

- **Kirish:** bitta butun son $n$.
- **Chiqish:** birinchi qatorda 0 va 1 lardan iborat yozuv, ikkinchi qatorda 1 lar soni.
- **Cheklovlar:** $0\le n\le10^{18}$. Yozuv boshida ortiqcha nol bo'lmasin. 0 soni `0` deb yoziladi.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
13
```

Chiqish:

```text
1101
3
```

$13=8+4+1$: uchta tosh olindi, 2 grammlisi qoldi.

Eng sodda usul — 0 dan boshlab bittalab sanash: `0`, `1`, `10`, `11`, `100`, … Keyingi yozuvga o'tish uchun oxiridagi 1 larni 0 qilamiz, ulardan oldingi 0 ni esa 1 qilamiz. "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagi `chosen` hisoblagichi ham shunday ishlagan.

$n$ ga yetish uchun $n$ ta qadam kerak. $n=10^{18}$ da bu $10^{18}$ ta qadam. Kompyuter soniyasiga $10^9$ ta qadam bajarsa ham, 30 yildan ko'proq vaqt ketadi.

Vaqt qayerga ketyapti? Bizga faqat bitta sonning yozuvi kerak. Sodda usul esa undan kichik hamma sonlarni ham yozib chiqadi.

## G'oya

### Eng kichik toshdan boshlaymiz

Toshlarni bitta savol bilan aniqlaymiz: 1 grammli tosh kerakmi? Qolgan toshlar — 2, 4, 8 — juft. Faqat juft toshlardan toq son chiqmaydi. 13 toq, demak 1 grammli tosh albatta kerak.

Uni olib qo'ysak, 12 gramm qoladi. Endi qolgan hamma narsani ikkiga bo'lamiz: 12 o'rniga 6 gramm, 2, 4, 8 toshlar o'rniga 1, 2, 4. Yana o'sha masala chiqdi, faqat son kichraydi. Shu ishni takrorlaymiz:

| № | Son | Belgi | Tosh | Qoldi |
|---|---|---|---|---|
| 1 | $13$ | $1$ | $1$ | $6$ |
| 2 | $6$ | $0$ | $2$ | $3$ |
| 3 | $3$ | $1$ | $4$ | $1$ |
| 4 | $1$ | $1$ | $8$ | $0$ |

"Tosh" ustunida boshlang'ich toshning og'irligi yozilgan. 0 qolganda to'xtaymiz.

Belgilar eng kichik toshdan boshlab chiqdi: 1, 0, 1, 1. Masala esa kattasidan boshlashni so'raydi. Teskari o'qiymiz: `1101`.

**Son toq bo'lsa, oxirgi belgi 1, juft bo'lsa 0. Sonni ikkiga bo'lsak, oxirgi belgi tushib qoladi.**

### Ikkilik yozuv

Odatdagi yozuvda ham xonalarning o'z qiymati bor: $345=3\cdot100+4\cdot10+5\cdot1$. Raqamning hissasi uning o'rniga bog'liq. Bunday yozish qoidasi **pozitsion sanoq sistemasi (positional numeral system)** deyiladi. Har bir xona o'ngdagi qo'shnisidan 10 baravar katta. Shu 10 soni sistemaning **asosi (base)** deyiladi.

Toshlarimizda qo'shni xonalar 2 baravar farq qiladi, raqamlar esa faqat 0 va 1. Bu — asosi 2 bo'lgan **ikkilik sanoq sistemasi (binary numeral system)**. Undagi bitta raqam **bit (bit)** deyiladi.

| Bit o'rni | $3$ | $2$ | $1$ | $0$ |
|---|---|---|---|---|
| Xona qiymati | $8$ | $4$ | $2$ | $1$ |
| 13 ning biti | $1$ | $1$ | $0$ | $1$ |
| Hissasi | $8$ | $4$ | $0$ | $1$ |

Bitlar **o'ngdan, 0 dan boshlab** raqamlanadi. $k$-bitning qiymati $2^k$: 3-bitniki $2^3=8$. Yozuv ikkilik ekanini pastdagi 2 bildiradi: $1101_2=13$.

C++ da `n % 2` qoldiqni, ya'ni oxirgi bitni beradi. Butun sonlarda `n / 2` esa shu bitsiz qolgan sonni beradi: `13 / 2` — 6. Endi usulni yozamiz:

1. $n=0$ bo'lsa, javob `0`.
2. `n % 2` ni satr oxiriga qo'shamiz.
3. `n` ni `n / 2` ga almashtiramiz. U hali 0 bo'lmasa, 2-qadamga qaytamiz.
4. Satrni teskari aylantiramiz.

> [!NOTE]
> To'xtang va o'ylang: 6 uchun belgilar 0, 1, 1 tartibida chiqadi. Teskari aylantirmay `011` deb chiqarsak, qaysi son hosil bo'ladi?

<details>
<summary>Javobni ko'rish</summary>

$011_2=2+1=3$. To'g'ri yozuv `110`: $4+2=6$. Birinchi topilgan bit eng o'ngda turishi kerak.

</details>

### Nega bu to'g'ri?

Har qadamda son ikki qismga ajraladi: $13=2\cdot6+1$. Oxirgi bit — qoldiq, qolgan bitlar esa 6 ning ichida. Demak, topilgan bitlar va qolgan son birgalikda doim 13 ni beradi.

Musbat son ikkiga bo'linganda kichrayadi, shuning uchun oxiri 0 ga yetamiz. Undan oldingi son doim 1 bo'ladi. U yozuvning boshiga tushadi, shu sababli boshida ortiqcha nol qolmaydi.

## Amalga oshirish

Jadvaldagi "Son" ustuni kodda — `n`, "Belgi" ustuni — `digits` satri.

> [!NOTE] C++ eslatma: `reverse` va `for (char digit : binary)`
> `reverse(digits.begin(), digits.end())` satrni joyida teskari aylantiradi. `for (char digit : binary)` satrdagi belgilarni chapdan o'ngga birma-bir `digit` ga oladi. Indeks kerak bo'lmaganda bu yozuv qulay; `vector` da ham ishlaydi.

```cpp
#include <bits/stdc++.h>
using namespace std;

string toBinary(long long n) {
    if (n == 0) return "0";

    string digits;
    while (n > 0) {
        // Oxirgi bitni '0' yoki '1' belgisiga aylantiramiz.
        digits.push_back(char('0' + n % 2));
        n /= 2;
    }

    // Bitlar o'ngdan chapga yig'ildi.
    reverse(digits.begin(), digits.end());
    return digits;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long n;
    cin >> n;
    string binary = toBinary(n);

    int ones = 0;
    for (char digit : binary) {
        if (digit == '1') ones++;
    }

    cout << binary << '\n' << ones << '\n';
    return 0;
}
```

- `long long` shart: $10^{18}$ soni `int` ga sig'maydi.
- `'0'` — belgi, 0 — son. `'0' + 1` ifodasi `'1'` belgisining kodini beradi, `char(...)` uni belgiga aylantiradi.
- `toBinary` ichida `n` ning nusxasi o'zgaradi. `main` dagi `n` o'z holicha qoladi.

## Misol

$n=10$ ni olaylik. U juft, shuning uchun birinchi yig'ilgan belgi 0 bo'ladi.

| № | `n` | `n % 2` | `n / 2` | $\mathtt{digits}$ |
|---|---|---|---|---|
| 1 | $10$ | $0$ | $5$ | `0` |
| 2 | $5$ | $1$ | $2$ | `01` |
| 3 | ? | ? | ? | ? |
| 4 | ? | ? | ? | ? |

Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | `n` | `n % 2` | `n / 2` | $\mathtt{digits}$ |
|---|---|---|---|---|
| 3 | $2$ | $0$ | $1$ | `010` |
| 4 | $1$ | $1$ | $0$ | `0101` |

Teskari aylantirsak, `1010` chiqadi: $8+2=10$. Birlar soni 2.

</details>

Natijani xona qiymatlari bilan tekshirish qulay: 1 turgan o'rinlarning qiymatlarini qo'shsak, boshlang'ich son qaytishi kerak. Boshidagi va oxiridagi belgini ham solishtiring. Yozuv 1 dan boshlanadi, juft sonda esa 0 bilan tugaydi.

Chegaraviy holat — $n=0$. Sikl bir marta ham aylanmaydi, shuning uchun `toBinary` uni birinchi qatorda alohida qaytaradi. Dastur `0` va birlar soni 0 ni chiqaradi.

## Murakkablik

Har bir qadam sonni ikki baravar kichraytiradi. Demak, qadamlar soni yozuvdagi bitlar soniga teng. Vaqt ham, satr uchun xotira ham **$O(\log n)$**.

Bitlarni aniq sanaymiz. $8=1000_2$ da 4 ta bit bor, $\log_28$ esa 3. Umuman, musbat $n$ da $\lfloor\log_2n\rfloor+1$ ta bit bor. $\lfloor x\rfloor$ — $x$ dan oshmaydigan eng katta butun son: $\lfloor3{,}7\rfloor=3$.

$2^{59}\le10^{18}<2^{60}$, shuning uchun eng katta $n$ da ham 60 ta qadam yetadi. Sodda usulda $10^{18}$ ta qadam kerak edi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar.

### Ikkilik satrdan son olish

"0 va 1 lardan iborat, uzunligi 60 gacha satr berilgan. U qaysi sonning ikkilik yozuvi?"

Satrni chapdan o'ngga o'qiymiz. Yangi bit qo'shilsa, oldingi xonalar qiymati ikki baravar oshadi. `1101` da qiymat shunday o'sadi: 1, keyin $1\cdot2+1=3$, $3\cdot2+0=6$, $6\cdot2+1=13$.

```cpp
long long toDecimal(string binary) {
    long long value = 0;
    for (char digit : binary) {
        value = value * 2 + (digit - '0');
    }
    return value;
}
```

`digit - '0'` belgini songa qaytaradi: `'1' - '0'` — 1.

### Boshqa asosdagi yozuv

"$n$ sonini $b$ asosida yozing, $2\le b\le9$."

Usul o'zgarmaydi, faqat 2 o'rniga $b$ turadi:

```cpp
digits.push_back(char('0' + n % b));
n /= b;
```

$n=13$, $b=3$ da `111` chiqadi: $9+3+1=13$.

### Ikki tugmali hisoblagich

"Ekranda 0 turibdi. Bir tugma songa 1 qo'shadi, ikkinchisi uni ikkiga ko'paytiradi. $n$ ni hosil qilish uchun eng kamida necha marta bosish kerak?"

Bu yerda ikkilik yozuv — yechimning bir qadami. Ikkiga ko'paytirish yozuv oxiriga 0 qo'shadi, 1 qo'shish esa uni 1 ga aylantiradi. Har bir 1 uchun bitta qo'shish, birinchi bitdan keyingi har bir bit uchun bitta ko'paytirish kerak:

```cpp
// n >= 1; binary va ones asosiy dasturdagidek.
int presses = ones + (int)binary.size() - 1;
```

13 uchun $3+4-1=6$ marta: $1,2,3,6,12,13$.

## Ko'p uchraydigan xatolar

### Nolni alohida ko'rmaslik

`if (n == 0) return "0";` qatori yozilmasa, $n=0$ da sikl aylanmaydi va bo'sh satr chiqadi. Tuzatish: shu holatni sikldan oldin qaytaring.

### Belgi o'rniga son qo'shish

`digits.push_back(n % 2)` yozilsa, satrga `'0'` va `'1'` emas, kodi 0 va 1 bo'lgan ko'rinmas belgilar tushadi. $n=13$ da birinchi qatorda o'qib bo'ladigan narsa chiqmaydi, birlar soni esa 0 bo'ladi. Tuzatish: `char('0' + n % 2)`.

### Bit o'rni bilan satr indeksini adashtirish

2-bit kerak bo'lganda `binary[2]` yozilsa, sanoq chapdan ketadi. $13=1101_2$ da `binary[2]` — `'0'`, 2-bit esa 1. Tuzatish: $k$-bit satrda `binary[binary.size() - 1 - k]` o'rnida turadi.

### Qiymatni `int` da yig'ish

> [!WARNING]
> `toDecimal` ichida `int value = 0;` yozilsa, qisqa satrlarda javob to'g'ri, uzunlarida esa buziladi. Qarshi misol: 32 ta 1 dan iborat satr. Javob $4\,294\,967\,295$, lekin to'lib ketish sababli odatda $-1$ chiqadi. Tuzatish: `long long`. U 62 tagacha bitni xavfsiz sig'diradi.

## Xulosa

- Ikkilik yozuvda $k$-bitning qiymati $2^k$, bitlar o'ngdan 0 dan boshlab raqamlanadi.
- `n % 2` oxirgi bitni beradi, `n / 2` uni olib tashlaydi.
- Bitlar o'ngdan chapga chiqadi, shuning uchun satr oxirida teskari aylantiriladi.
- Qaytishda har bir yangi bit uchun `value = value * 2 + bit`.
- $10^{18}$ gacha bo'lgan sonda ko'pi bilan 60 ta bit bor.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "ikkilik yozuvi", "nechta 1 bor", "ikkining darajalari yig'indisi" | `n % 2` va `n / 2` bilan bitlarni ajrating |
| 0 va 1 lardan iborat satr son deb o'qiladi | `value * 2 + bit` |
| "$b$ asosida yozing" | 2 o'rniga `b` |
| amallar: "1 qo'shish" va "ikkiga ko'paytirish" yoki "ikkiga bo'lish" | sonning ikkilik yozuviga qarang |
| $n\le10^{18}$, sodda usul 1 dan $n$ gacha yuradi | bitlar atigi 60 ta: ular bo'yicha yuring |

**Ishlamaydi:** son `long long` ga ham sig'masa, masalan 1000 xonali bo'lsa. Unda `n % 2` va `n / 2` ni bitta amal bilan hisoblab bo'lmaydi. Raqamlarni satrda saqlab, bo'lishni ustun shaklida bajarish kerak.

**Adashtirmang:** "Rekursiya asoslari" darsida `% 10` va `/ 10` o'nlik raqamlarni ajratgan edi. Usul o'sha, faqat asos boshqa. Masala o'nlik raqamlar haqida bo'lsa, 10 ni qoldiring.

Keyingi darsda bitlarni satrga yozmasdan, to'g'ridan-to'g'ri sonning o'zida tekshiramiz va o'zgartiramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Pozitsion sanoq sistemasi | Positional numeral system | Raqamning hissasi uning yozuvdagi o'rniga bog'liq bo'lgan yozish qoidasi. |
| Asos | Base | Har bir xona o'ngdagi qo'shnisidan necha marta katta ekanini bildiradigan son. |
| Ikkilik sanoq sistemasi | Binary numeral system | Asosi 2 bo'lgan, faqat 0 va 1 ishlatiladigan sistema. |
| Bit | Bit | Ikkilik yozuvdagi bitta raqam. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: 25 ning ikkilik yozuvi, bitlar soni va birlar soni qanday?
2. $100110_2$ qaysi son?
3. Xato qayerda? Dastur 8 ning yozuvida $\log_28=3$ ta bit bor deb, atigi 3 ta qadam bajaradi.
4. Bu yerda shu usul ishlaydimi? $n\le10^{18}$ soni ikkining turli darajalari yig'indisi qilib yozilsin. Darajalar kattasidan boshlab chiqarilsin.

<details>
<summary>Javoblarni ko'rish</summary>

1. Qoldiqlar 1, 0, 0, 1, 1. Yozuv `11001`, 5 ta bit, 3 ta bir: $16+8+1=25$.
2. $32+4+2=38$.
3. Musbat $n$ da $\lfloor\log_2n\rfloor+1$ ta bit bor, 8 uchun 4 ta. Uchta qadamda faqat `000` yig'iladi, boshidagi 1 yo'qoladi.
4. Ha. 1 ga teng har bir bit bitta darajani beradi. Masalan, $13=2^3+2^2+2^0$.

</details>
