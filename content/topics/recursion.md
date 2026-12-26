---
summary: "O'zini o'zi chaqiradigan funksiya yozish: asos holati, rekursiv qadam, chaqiruvlar steki va Hanoi minoralari."
prerequisites: [brute-force]
---

## Kirish

Doskada 4096 soni yozilgan. Uning raqamlari yig'indisini topish kerak. O'quvchi oxirgi raqam 6 ni eslab qoladi va qolgan 409 ni yonidagi o'rtog'iga beradi: "Sen buning yig'indisini top, men 6 ni qo'shaman." O'rtog'i ham xuddi shunday qiladi.

Bu darsda shu fikrni funksiyaga aylantirasiz: u ishning kichik qismini bajarib, qolganini o'ziga topshiradi.

## Muammo

Butun $n$ soni berilgan. Uning raqamlari yig'indisini toping.

- **Kirish:** bitta butun son $n$.
- **Chiqish:** raqamlar yig'indisi.
- **Cheklovlar:** $0\le n\le10^{18}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4096
```

Chiqish:

```text
19
```

$4+0+9+6=19$.

C++ da `4096 % 10` — 10 ga bo'lgandagi qoldiq, ya'ni oxirgi raqam 6. `4096 / 10` esa 409: butun sonlarni bo'lganda kasr qismi tashlanadi. Shu ikki amal bilan sodda usul — sikl — tayyor:

```cpp
int sum = 0;
while (n > 0) {
    sum += n % 10;  // oxirgi raqam
    n /= 10;        // uni o'chiramiz
}
```

$10^{18}$ da 19 ta raqam bor, demak sikl ko'pi bilan 19 marta aylanadi. Bu juda tez, sikl shu masalaga bemalol yetadi.

Unda nega boshqa usul kerak? Ba'zi masalalarda bitta kichik ishdan qaytib, keyin ikkinchisini bajarish kerak bo'ladi. Ularni bitta sikl bilan yozish qiyin, bunday masalani Variantlar bo'limida ko'rasiz. Yangi usulni esa javobini sikl bilan tekshirsa bo'ladigan sodda masalada o'rganamiz.

## G'oya

### O'quvchilar zanjiri

O'quvchilar bir qatorda turibdi. Har biri qo'liga son oladi, oxirgi raqamini eslab qoladi va qolganini keyingisiga uzatadi. Keyin javobni kutadi.

Chizmada o'ngga surilish — son keyingi o'quvchiga uzatildi. Chapga qaytish — javob orqaga ketyapti.

```text
4096: 6 ni eslaydi, 409 ni uzatadi
  409: 9 ni eslaydi, 40 ni uzatadi
    40: 0 ni eslaydi, 4 ni uzatadi
      4: 4 ni eslaydi, 0 ni uzatadi
        0: raqam yo'q, javob 0
      4: javob 4 + 0 = 4
    40: javob 0 + 4 = 4
  409: javob 9 + 4 = 13
4096: javob 6 + 13 = 19
```

1. Son yo'lda qisqarib boradi: 4096, 409, 40, 4, 0.
2. 0 da uzatadigan narsa qolmadi. Oxirgi o'quvchi hech kimni kutmaydi va darhol 0 deydi.
3. Javoblar teskari tartibda qaytadi. Har bir o'quvchi o'zi eslagan raqamni qo'shadi.

Birinchi o'quvchi ishni birinchi boshladi, lekin eng oxirida tugatdi. U o'rtog'ining javobi 13 ni bilmaguncha o'z javobini aytolmaydi.

**Hamma bir xil ish qiladi: oxirgi raqamga qolgan sonning javobini qo'shadi. Faqat son har safar kichikroq.**

### Rekursiya

Hamma bir xil ish qilgani uchun bitta funksiya yetadi. Uni `digitSum` deb ataymiz. U qolgan son uchun yana o'zini chaqiradi:

```cpp
int digitSum(long long n) {
    if (n == 0) return 0;
    return n % 10 + digitSum(n / 10);
}
```

Funksiyaning o'zini o'zi chaqirishi **rekursiya (recursion)** deyiladi. Unda ikki qism bor:

- **Asos holati (base case)** — javob yangi chaqiruvsiz ma'lum bo'lgan holat. Bizda `n == 0`, javob 0.
- **Rekursiv qadam (recursive step)** — javobni kichikroq masala javobidan yig'ish. Bizda `n % 10 + digitSum(n / 10)`.

Rekursiv funksiyani shu tartibda yozamiz:

1. Funksiya nimani qaytarishini bir jumlada aytamiz: "`digitSum(n)` — $n$ ning raqamlari yig'indisi".
2. Eng kichik holatni topib, javobini yozamiz.
3. Kichikroq masala javobi tayyor deb olamiz va undan katta javobni yig'amiz.
4. Har bir chaqiruv eng kichik holatga yaqinlashishini tekshiramiz.

### Kutib turgan chaqiruvlar

Kompyuter kutib turgan chaqiruvlarni **chaqiruvlar steki (call stack)** da saqlaydi. Buni ustma-ust qo'yilgan daftarlar deb tasavvur qiling. Yangi chaqiruv ustiga yangi daftar qo'yadi. Ish tugasa, eng ustki daftar olinadi va ostidagisi davom etadi.

Har bir chaqiruvning o'z daftari, demak o'z `n` qiymati bor. Ichki chaqiruvda `n` 409 bo'lsa ham, tashqisida u 4096 ligicha turadi.

Bir vaqtda kutib turgan chaqiruvlarning eng ko'p soni **rekursiya chuqurligi (recursion depth)** deyiladi, hozir ishlayotgani ham sanaladi. 4096 uchun bu 5: 4096, 409, 40, 4 va 0.

> [!NOTE]
> To'xtang va o'ylang: `if (n == 0) return 0;` qatorini o'chirsak, `digitSum(4)` qanday ishlaydi?

<details>
<summary>Javobni ko'rish</summary>

`digitSum(4)` → `digitSum(0)` → `digitSum(0)` → … $0/10$ yana 0, shuning uchun son boshqa kichraymaydi. Chaqiruvlar cheksiz ko'payadi, hech biri javob qaytarmaydi.

</details>

Demak, asos holatisiz rekursiya to'xtamaydi.

### Nega bu to'g'ri?

0 uchun javob to'g'ri. 4 ning javobi 0 ning to'g'ri javobiga tayanadi, 40 niki — 4 nikiga, 409 niki — 40 nikiga. Har bir qadamda bitta raqam qo'shiladi: 409 da 9 ga 40 ning yig'indisi 4 qo'shilib, 13 chiqadi. $n>0$ bo'lsa, `n / 10` doim $n$ dan kichik. Shuning uchun 0 ga albatta yetamiz.

## Amalga oshirish

To'liq dasturda har bir qadam alohida o'zgaruvchida turadi. `last` — o'quvchi eslab qolgan raqam, `rest` — u kutgan javob.

```cpp
#include <bits/stdc++.h>
using namespace std;

// n sonining raqamlari yig'indisini qaytaradi.
int digitSum(long long n) {
    // Asos holati: raqam qolmadi.
    if (n == 0) return 0;

    int last = n % 10;
    int rest = digitSum(n / 10);  // shu yerda javobni kutamiz
    return last + rest;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long n;
    cin >> n;
    cout << digitSum(n) << '\n';
    return 0;
}
```

- `n` uchun `long long` kerak: u $10^{18}$ gacha boradi.
- Javobga `int` yetadi: ko'pi bilan 19 ta raqam, yig'indi $19\cdot9=171$ dan oshmaydi.
- `return` faqat joriy chaqiruvni tugatadi. Uni kutib turgan chaqiruv o'z ishini davom ettiradi.

## Misol

Endi $n=905$. Jadval voqealarni tartib bilan ko'rsatadi: avval ichkariga kiramiz, keyin qaytamiz. "—" — qiymat hali yo'q yoki kerak emas.

| № | `n` | $\mathtt{last}$ | $\mathtt{rest}$ | Harakat |
|---|---|---|---|---|
| 1 | $905$ | $5$ | — | 90 ni chaqiradi |
| 2 | $90$ | $0$ | — | 9 ni chaqiradi |
| 3 | $9$ | $9$ | — | 0 ni chaqiradi |
| 4 | $0$ | — | — | 0 qaytaradi |
| 5 | $9$ | $9$ | $0$ | 9 qaytaradi |
| 6 | $90$ | $0$ | ? | ? |
| 7 | $905$ | $5$ | ? | ? |

5-qatorda `last` hali ham 9. Chaqiruv kutib turgan paytda uning o'zgaruvchilari stekda saqlangan.

$n=0$ berilsa, birinchi chaqiruvning o'zi asos holatiga tushadi va dastur 0 chiqaradi.

Oxirgi ikki qatorni o'zingiz to'ldiring.

<details>
<summary>Tekshirish</summary>

| № | `n` | $\mathtt{last}$ | $\mathtt{rest}$ | Harakat |
|---|---|---|---|---|
| 6 | $90$ | $0$ | $9$ | 9 qaytaradi |
| 7 | $905$ | $5$ | $9$ | 14 qaytaradi |

Tekshiramiz: $9+0+5=14$.

</details>

## Murakkablik

Sonda $d$ ta raqam bo'lsin. Har bir raqamga bitta chaqiruv, oxirida 0 uchun yana bittasi: jami $d+1$ ta. Har birida ish o'zgarmas, vaqt **$O(d)$**. $n=10^{18}$ da bu 20 ta chaqiruv.

Rekursiya stekda joy oladi. Eng chuqur joyda hamma $d+1$ ta chaqiruv kutib turadi, xotira $O(d)$.

| | Vaqt | Qo'shimcha xotira |
|---|---|---|
| Sikl | $O(d)$ | $O(1)$ |
| Rekursiya | $O(d)$ | $O(d)$ |

Chuqurlik 20 bo'lsa, farq sezilmaydi. Million bo'lsa, stekka sig'may qolishi mumkin.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar.

### Bir xonali son qolguncha

"$n$ ning raqamlarini qo'shing. Natija bir xonali bo'lmasa, yana qo'shing. Oxirida qaysi raqam qoladi?"

Bu yerda `digitSum` — yechimning bir qadami, uni siklda takrorlaymiz:

```cpp
while (n >= 10) n = digitSum(n);
```

$4096\to19\to10\to1$, javob 1.

### Amal chaqiruvdan oldinmi yoki keyin?

"$n$ ning raqamlarini chapdan o'ngga, bo'sh joy bilan chiqaring."

Oxirgi raqamni topish oson, lekin u eng oxirida chiqishi kerak. Avval qolgan qismni chiqaramiz, keyin uni:

```cpp
void printDigits(long long n) {
    if (n >= 10) printDigits(n / 10);
    cout << n % 10 << ' ';
}
```

`printDigits(123)` da `1 2 3` chiqadi. `cout` ni `if` dan oldinga ko'chirsak, `3 2 1` chiqadi. Chaqiruvdan oldingi ish kirishda bajariladi, keyingisi — qaytishda.

### Hanoi minoralari

"Uchta qoziq bor. 1-qoziqda $k$ ta har xil disk turibdi, eng kattasi pastda. Bir yurishda bitta ustki diskni ko'chirish mumkin. Kattani kichikning ustiga qo'yib bo'lmaydi. Hammasini 3-qoziqqa eng kam yurishda ko'chiring, $0\le k\le15$."

Eng katta diskni ko'chirish uchun ustidagi $k-1$ ta disk 2-qoziqda turishi kerak. Reja:

1. $k-1$ ta diskni yordamchi qoziqqa ko'chiramiz.
2. Eng katta diskni kerakli qoziqqa o'tkazamiz.
3. $k-1$ ta diskni uning ustiga ko'chiramiz.

1- va 3-qadam — xuddi shu masala, faqat disk bitta kam:

```cpp
// k ta diskni from dan to ga, via yordamida ko'chiradi
void hanoi(int k, int from, int to, int via) {
    if (k == 0) return;
    hanoi(k - 1, from, via, to);
    cout << from << ' ' << to << '\n';
    hanoi(k - 1, via, to, from);
}
```

`hanoi(2, 1, 3, 2)` uchta yurish chiqaradi: `1 2`, `1 3`, `2 3`.

Yurishlar soni $M(k)$ bo'lsin. Ikki marta $M(k-1)$ va o'rtada yana bitta yurish: $M(k)=2M(k-1)+1$. Qiymatni kichikroq qiymatlar orqali beradigan bunday formula **rekursiv munosabat (recurrence relation)** deyiladi.

| $k$ | $0$ | $1$ | $2$ | $3$ | $4$ | $15$ |
|---|---|---|---|---|---|---|
| $M(k)$ | $0$ | $1$ | $3$ | $7$ | $15$ | $32767$ |

Jadvaldan ko'rinadi: $M(k)=2^k-1$. Vaqt $O(2^k)$, chuqurlik esa atigi $k+1$.

## Ko'p uchraydigan xatolar

### Asos holatini unutish

> [!WARNING]
> `if (n == 0) return 0;` yozilmasa, `n = 0` ning o'zidayoq chaqiruvlar cheksiz ko'payadi. Stekda joy tugaydi va dastur xato bilan to'xtaydi. Bu **stekning to'lib ketishi (stack overflow)** deyiladi. Tuzatish: funksiyani asos holatidan boshlab yozing.

### Asos holatidan sakrab o'tish

Funksiya `n == 0` da to'xtaydi, o'zini esa `n - 2` bilan chaqiradi. $n=5$ da $5,3,1,-1,-3,\dots$ — 0 ga hech qachon tushmaymiz, stek to'ladi. Tuzatish: qadam bilan asos holatini birga tekshiring, bu yerda `n == 1` ham kerak.

### Natijani qaytarmaslik

`return last + rest;` o'rniga `last + rest;` yozilsa, yig'indi hisoblanadi, lekin hech kimga berilmaydi. $n=7$ da ham tasodifiy son chiqishi mumkin. Tuzatish: `return` ni yozing va kompilyator ogohlantirishlarini o'qing.

### Juda chuqur rekursiya

Million elementni `f(i + 1)` bilan bittalab qo'shsak, chuqurlik ham million bo'ladi. Bunday dastur stekka sig'may to'xtashi mumkin. Tuzatish: bitta yo'nalishda yuradigan ishni sikl bilan yozing.

## Xulosa

- Rekursiv funksiya masalani o'zining kichikroq nusxasiga bog'laydi.
- Asos holati bo'lishi va har bir chaqiruv unga yaqinlashishi shart.
- Tashqi chaqiruv ichkisi tugashini kutadi, uning o'zgaruvchilari stekda saqlanadi.
- Vaqt — jami chaqiruvlar, xotira — chuqurlik bo'yicha hisoblanadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| javob "bitta bo'lak + qolganining javobi" ko'rinishida | asos holati va bitta chaqiruv |
| ishning tartibi teskari: oxirgi topilgani birinchi kerak | amalni chaqiruvdan keyin yozing |
| "$k$ ta uchun qilish uchun avval $k-1$ ta uchun qil, keyin yana" | ikki chaqiruv, Hanoi kabi |
| amal natija ustida yana takrorlanadi | rekursiv funksiya sikl ichida |

**Ishlamaydi:** chuqurlik juda katta bo'lsa, masalan $10^6$. Stekning chegarasi har bir tizimda har xil, shuning uchun bunga tayanib bo'lmaydi.

**Adashtirmang:** har qadamda faqat bitta keyingi ish bo'lsa, oddiy sikl ham yetadi va xotira olmaydi. Rekursiya bir ishdan qaytib, boshqasini davom ettirish kerak bo'lganda qulay.

Keyingi darsda rekursiya bilan tanlovlarni qadam-baqadam quramiz va yaramaydiganlaridan erta qaytamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Rekursiya | Recursion | Funksiyaning o'zini o'zi chaqirishi. |
| Asos holati | Base case | Javobi yangi chaqiruvsiz ma'lum holat. |
| Rekursiv qadam | Recursive step | Javobni kichikroq masala javobidan yig'ish. |
| Chaqiruvlar steki | Call stack | Kutib turgan chaqiruvlar va ularning o'zgaruvchilari saqlanadigan joy. |
| Rekursiya chuqurligi | Recursion depth | Bir vaqtda tugamay turgan chaqiruvlarning eng ko'p soni. |
| Rekursiv munosabat | Recurrence relation | Qiymatni kichikroq qiymatlar orqali beradigan formula. |
| Stekning to'lib ketishi | Stack overflow | Chaqiruvlarning stekka sig'may qolishi. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: `digitSum(1000)` nechaga teng? Jami nechta chaqiruv bo'ladi?
2. `printDigits(507)` nima chiqaradi? `cout` chaqiruvdan oldin tursa-chi?
3. Xato qayerda? Rekursiv qadam `return n % 10 + digitSum(n);` deb yozilgan.
4. Bu yerda shu usul ishlaydimi? $200\,000$ ta sonning yig'indisi kerak, funksiya har safar bitta elementni qo'shib, keyingisi uchun o'zini chaqiradi.
5. `hanoi(3, 1, 3, 2)` nechta yurish chiqaradi? Chuqurlik qancha?

<details>
<summary>Javoblarni ko'rish</summary>

1. 1. Beshta chaqiruv: 1000, 100, 10, 1, 0.
2. `5 0 7`. `cout` oldin tursa, `7 0 5`.
3. Son kichraymaydi: `digitSum(4)` yana `digitSum(4)` ni chaqiradi. `n / 10` uzatish kerak.
4. Javob to'g'ri chiqadi, lekin chuqurlik $200\,000$ ga yetadi va stek to'lishi mumkin. Bu yerda sikl yaxshiroq.
5. 7 ta yurish. Chuqurlik 4: $k=3,2,1,0$.

</details>
