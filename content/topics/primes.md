---
summary: "Sonning tub ekanini tekshirish va barcha bo'luvchilarini juftlab, O(√n) vaqtda topish."
prerequisites: [brute-force]
---

## Kirish

Maktab zaliga 36 ta stulni to'g'ri to'rtburchak shaklida terish kerak: har bir qatorda bir xil sondagi stul bo'lsin. 4 qator 9 tadan, 6 qator 6 tadan, 3 qator 12 tadan — variantlar ko'p. Stullar 37 ta bo'lsa-chi? Qancha urinmang, faqat bitta uzun qator yoki bittadan stulli 37 qator chiqadi. Birinchi holatda variantlarni 36 ning bo'luvchilari beradi, ikkinchi holatdagi 37 esa tub son. Bu darsda sonning tub ekanini tekshirishni va $10^{12}$ gacha bo'lgan sonning barcha bo'luvchilarini bir zumda topishni o'rganasiz.

## Muammo

Agar $n$ soni $d$ ga qoldiqsiz bo'linsa, $d$ soni $n$ ning **bo'luvchisi (divisor)** deyiladi va $d\mid n$ deb yoziladi. C++ da bu `n % d == 0` sharti. Masalan, $3\mid12$, lekin 5 soni 12 ning bo'luvchisi emas.

1 dan katta va faqat ikkita bo'luvchisi — 1 va o'zi — bor son **tub son (prime number)** deyiladi: 2, 3, 5, 7, 11, 13, … 1 dan katta, lekin tub bo'lmagan son **murakkab son (composite number)** deyiladi: 4, 6, 8, 9, … 1 ning bo'luvchisi bitta, shuning uchun u na tub, na murakkab.

Musbat butun $n$ berilgan. U tub sonmi? Uning barcha bo'luvchilarini o'sish tartibida chiqaring.

- **Kirish:** bitta butun son $n$.
- **Chiqish:** birinchi qatorda $n$ tub bo'lsa `YES`, aks holda `NO`; ikkinchi qatorda bo'luvchilar soni $k$; uchinchi qatorda $k$ ta bo'luvchi o'sish tartibida.
- **Cheklovlar:** $1\le n\le10^{12}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
36
```

Chiqish:

```text
NO
9
1 2 3 4 6 9 12 18 36
```

36 ning to'qqizta bo'luvchisi bor, ular orasida 1 va 36 dan boshqalari ham uchraydi — demak, 36 murakkab. Kirishda 37 bo'lsa, javob `YES`, `2` va `1 37` bo'lardi.

Eng sodda usul — $d$ ni 1 dan $n$ gacha tekshirib, `n % d == 0` bo'lganlarini yozib borish. Tublikni ham shu ro'yxatdan bilamiz: bo'luvchilar aynan ikkita bo'lsa, son tub. Lekin $n=10^{12}$ da bu $10^{12}$ ta bo'lish amali. "Brute force va Big-O" darsidagi soniyasiga taxminan $10^8$ sodda amal mo'ljali bo'yicha bu $10^4$ soniyadan, ya'ni ikki yarim soatdan ortiq ish.

## G'oya

### Bo'luvchilar juft-juft bo'lib keladi

Stullarni eslang. 4 qator 9 tadan terilsa, 9 qator 4 tadan terish ham mumkin: $4\cdot9=36$. Umuman, $d$ soni $n$ ning bo'luvchisi bo'lsa, $n/d$ ham uning bo'luvchisi. 36 ning barcha bo'luvchilari shunday juftlarga bo'linadi:

| Kichik bo'luvchi $d$ | 1 | 2 | 3 | 4 | 6 |
|---|---|---|---|---|---|
| Uning jufti $36/d$ | 36 | 18 | 12 | 9 | 6 |

Har bir juftda kichik son $\sqrt{36}=6$ dan katta emas, katta son esa 6 dan kichik emas. Demak, $d$ ni faqat 1 dan 6 gacha tekshirish yetarli: topilgan har bir $d$ o'z juftini ham beradi. Oxirgi ustunda $d=36/d=6$ — bunday bo'luvchi bir marta yoziladi.

**$d$ ni $d\cdot d\le n$ bo'lguncha tekshiramiz va har bir topilgan $d$ uchun $d$ ni ham, $n/d$ ni ham yozamiz.** Shunda $10^{12}$ ta tekshiruv o'rniga ko'pi bilan $10^6$ tasi qoladi.

### Tublik uchun ham $\sqrt n$ yetarli

Tublikni aniqlashga barcha bo'luvchilar kerak emas: 1 va $n$ dan boshqa bitta bo'luvchi topilsa, son murakkab. Juftlik g'oyasiga ko'ra, shunday $d$ bor bo'lsa, uning jufti $n/d$ ham 1 ga ham, $n$ ga ham teng emas. Bu ikkisidan kichigi $\sqrt n$ dan oshmaydi.

1. $n<2$ bo'lsa, son tub emas.
2. $i=2,3,4,\dots$ ni $i\cdot i\le n$ bo'lguncha tekshiramiz.
3. Biror $i$ uchun `n % i == 0` bo'lsa, son murakkab — darhol to'xtaymiz.
4. Sikl oxirigacha bo'luvchi topmasa, son tub.

Sonni kichik sonlarga birma-bir bo'lib ko'rish **sinab bo'lish (trial division)** deyiladi.

> [!NOTE]
> To'xtang va o'ylang: 97 ni tekshirishda qaysi $i$ lar sinaladi? 91 uchun-chi?

$9\cdot9=81\le97<100=10\cdot10$, shuning uchun 97 uchun $i=2,\dots,9$ sinaladi. Ularning hech biri 97 ni bo'lmaydi, demak 97 tub. 91 da esa $i=7$ da to'xtaymiz: $91=7\cdot13$. Bir qarashda tubga o'xshagan 91 aslida murakkab.

### Nega bu to'g'ri?

$d\mid n$ bo'lsin. Agar $d>\sqrt n$ va $n/d>\sqrt n$ bo'lsa, ularning ko'paytmasi $\sqrt n\cdot\sqrt n=n$ dan katta bo'lardi — bu mumkin emas. Demak, har bir juftning kichik elementi $\sqrt n$ dan oshmaydi va sikl uni albatta uchratadi. Juftning ikki elementi faqat $n=d^2$ bo'lganda teng bo'ladi; shu holatda $d$ ni bir marta yozamiz.

Endi tublik. $n$ murakkab bo'lsa, uni $n=a\cdot b$ ko'rinishida yozish mumkin, bunda $2\le a\le b$. U holda $a\cdot a\le a\cdot b=n$, ya'ni $2\le a\le\sqrt n$. Sikl $a$ ga (yoki undan oldinroq boshqa bo'luvchiga) albatta yetib boradi va `NO` deydi. Teskarisi: sikl $[2,\sqrt n]$ oralig'ida bo'luvchi topmasa, $n$ murakkab bo'la olmaydi, ya'ni u tub.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

bool isPrime(long long n) {
    if (n < 2) return false;               // 1 tub emas
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;      // 1 va n dan boshqa bo'luvchi
    }
    return true;
}

vector<long long> divisors(long long n) {
    vector<long long> small, large;
    for (long long d = 1; d * d <= n; d++) {
        if (n % d == 0) {
            small.push_back(d);
            // d * d == n bo'lsa, juft o'sha sonning o'zi
            if (d != n / d) large.push_back(n / d);
        }
    }
    // large kamayish tartibida to'plangan
    reverse(large.begin(), large.end());
    for (long long x : large) small.push_back(x);
    return small;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long n;
    cin >> n;

    cout << (isPrime(n) ? "YES" : "NO") << '\n';

    vector<long long> d = divisors(n);
    cout << d.size() << '\n';
    for (int i = 0; i < (int)d.size(); i++) {
        if (i > 0) cout << ' ';
        cout << d[i];
    }
    cout << '\n';
    return 0;
}
```

- `n` uchun `long long` kerak: $10^{12}$ soni `int` ning $2\,147\,483\,647$ chegarasiga sig'maydi.
- Sanagichlar `i` va `d` ham `long long`. Ular $10^6$ gacha boradi, `i * i` esa $10^{12}$ gacha. `int` sanagichda $i=46\,341$ dayoq $i\cdot i=2\,147\,488\,281$ chegaradan oshib ketardi.
- `small` ga bo'luvchilar o'sish tartibida, `large` ga esa kamayish tartibida tushadi. `large` ni teskari aylantirib qo'shsak, butun ro'yxat saralangan bo'ladi — `sort` shart emas.
- `d != n / d` sharti to'liq kvadratda (masalan, $6\cdot6=36$) bo'luvchini ikki marta yozishdan saqlaydi.
- $n=1$ da `isPrime` darhol `false` qaytaradi, bo'luvchilar ro'yxati esa bitta `1` dan iborat.

## Misol

$n=36$ uchun `divisors` siklini kuzatamiz:

| $d$ | $d\cdot d\le36$? | `36 % d` | `small` ga | `large` ga |
|---|---|---|---|---|
| 1 | $1\le36$, ha | 0 | 1 | 36 |
| 2 | $4\le36$, ha | 0 | 2 | 18 |
| 3 | $9\le36$, ha | 0 | 3 | 12 |
| 4 | $16\le36$, ha | 0 | 4 | 9 |
| 5 | $25\le36$, ha | 1 | — | — |
| 6 | $36\le36$, ha | 0 | 6 | — ($6=36/6$) |
| 7 | $49>36$, yo'q | — | sikl tugadi | — |

Sikldan keyin `small` $=[1,2,3,4,6]$, `large` $=[36,18,12,9]$. Teskari aylantirilgan `large`, ya'ni $[9,12,18,36]$ qo'shilgach, javob `1 2 3 4 6 9 12 18 36` bo'ladi — jami 9 ta. Tublik tekshiruvi esa birinchi qadamdayoq to'xtaydi: `36 % 2 == 0`, javob `NO`.

$n=37$ da sikl $d=1,\dots,6$ ni ko'radi ($6\cdot6=36\le37$), lekin ulardan faqat $d=1$ bo'luvchi. Ro'yxat `1 37`, bo'luvchilar aynan ikkita — 37 tub. Bu `isPrime` natijasi bilan mos keladi: ikkala funksiyani bir-biriga solishtirib tekshirish mumkin.

## Murakkablik

`divisors` sikli $\lfloor\sqrt n\rfloor$ marta, `isPrime` sikli ko'pi bilan $\lfloor\sqrt n\rfloor-1$ marta aylanadi. Vaqt **$O(\sqrt n)$**. $n\le10^{12}$ da $\sqrt n\le10^6$, ya'ni ikkala funksiya birgalikda taxminan $2\cdot10^6$ ta bo'lish bajaradi — oddiy usuldagi $10^{12}$ dan million marta kam.

Eng uzoq holat — $n$ tub bo'lganda: `isPrime` erta to'xtamaydi. Masalan, $10^{12}$ dan kichik eng katta tub son $999\,999\,999\,989$ uchun $i=2,\dots,999\,999$ sinaladi, bu $999\,998$ ta tekshiruv. Juft $n$ da esa sikl birinchi qadamdayoq tugaydi.

Xotira bo'luvchilar soniga bog'liq: $O(k)$. $10^{12}$ gacha sonlar orasida eng ko'p bo'luvchi $963\,761\,198\,400$ da — $6720$ ta. Ular uchun $6720$ ta `long long`, taxminan 54 KB kerak.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `n` (`long long`, $1\le n\le10^{12}$) allaqachon o'qilgan deb hisoblaymiz.

### Faqat toq sonlarni sinash

2 dan katta juft son tub bo'la olmaydi. Shuning uchun 2 ni alohida tekshirib, keyin faqat toq $i$ larni sinash mumkin:

```cpp
bool isPrimeOdd(long long n) {
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;    // 2 — yagona juft tub son
    for (long long i = 3; i * i <= n; i += 2) {
        if (n % i == 0) return false;
    }
    return true;
}
```

Tekshiruvlar soni taxminan ikki baravar kamayadi: $999\,999\,999\,989$ uchun $999\,998$ o'rniga $499\,999$ ta. Murakkablik baribir $O(\sqrt n)$ — faqat o'zgarmas ko'paytuvchi kichraydi.

### Bo'luvchilar soni va yig'indisi

Ba'zan ro'yxat kerak emas, faqat bo'luvchilar soni yoki yig'indisi so'raladi. Unda juftlarni saqlamasdan, darhol hisobga qo'shamiz:

```cpp
long long cnt = 0, sum = 0;
for (long long d = 1; d * d <= n; d++) {
    if (n % d != 0) continue;
    cnt++;
    sum += d;
    if (d != n / d) {
        cnt++;
        sum += n / d;
    }
}
```

36 uchun `cnt = 9`, `sum = 91`. Yig'indi $n$ ning o'zidan katta bo'ladi, shuning uchun `long long` ishlatamiz.

`cnt` ga har bir juft 2 qo'shadi, faqat $d=n/d$ jufti 1 qo'shadi. Demak, **bo'luvchilar soni toq bo'lishi uchun $n$ to'liq kvadrat bo'lishi kerak va yetarli**: 36 da 9 ta, 100 da ham 9 ta, 12 da esa 6 ta. Bu kuzatish ba'zan masalaning butun yechimi bo'ladi.

### Eng kichik bo'luvchi har doim tub

`isPrime` sikli `false` qaytargan joydagi $i$ — $n$ ning 1 dan katta eng kichik bo'luvchisi. U doim tub: agar murakkab bo'lsa, uning o'zidan kichik bo'luvchisi $n$ ni ham bo'lardi va sikl uni avvalroq topardi.

```cpp
long long smallestDivisor(long long n) {   // n >= 2
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) return i;
    }
    return n;   // bo'luvchi topilmadi: n tub
}
```

91 uchun 7, 97 uchun 97, 36 uchun 2 qaytadi. $n$ ni topilgan bo'luvchiga bo'lib, ishni davom ettirsak, son tub ko'paytuvchilarga ajraladi. Buni kursning keyingi qismidagi "Faktorizatsiya" darsida batafsil ko'ramiz.

## Ko'p uchraydigan xatolar

### 1 ni tub deb hisoblash

`n < 2` tekshiruvi bo'lmasa, $n=1$ da sikl bir marta ham aylanmaydi ($2\cdot2>1$) va funksiya `true` qaytaradi. Tub son ta'rifi "1 dan katta" so'zlari bilan boshlanadi — buni kodda alohida qatorda yozing. $n=1$ va $n=2$ ni har doim qo'lda sinab ko'ring.

### `int` sanagich bilan `i * i`

`for (int i = 2; i * i <= n; i++)` yozilsa, `i * i` `int` da hisoblanadi. $n\ge46\,340^2=2\,147\,395\,600$ bo'lib, sikl erta to'xtamasa (masalan, $n$ tub bo'lsa), $i$ $46\,341$ ga yetadi va $i\cdot i=2\,147\,488\,281$ `int` ga sig'maydi. Natijani oldindan aytib bo'lmaydi. Sanagichni `long long` qiling.

### Qat'iy tengsizlik va `sqrt`

`i * i < n` yoki `i < sqrt(n)` sharti $i=\sqrt n$ ni o'tkazib yuboradi. Natijada 49 "tub" deb e'lon qilinadi, 36 ning bo'luvchisi 6 esa ro'yxatdan tushib qoladi. Bundan tashqari, `sqrt` `double` bilan ishlaydi: $10^{18}-1$ ni `double` ga o'tkazsak, aniq $10^{18}$ hosil bo'ladi va `sqrt` $999\,999\,999$ o'rniga $10^9$ beradi. Butun sonli `i * i <= n` sharti esa doim aniq.

### To'liq kvadratda bo'luvchini ikki marta yozish

`d != n / d` tekshiruvisiz 36 uchun 6 ikki marta qo'shiladi va bo'luvchilar soni 10 chiqadi. Kodni to'liq kvadrat bo'lgan kichik sonlarda (4, 9, 36) sinab ko'ring.

> [!WARNING]
> Sinab bo'lish **bitta** son uchun yaxshi. Masalada $10^6$ ta son berilib, har biri $10^7$ gacha bo'lsa, har birini alohida tekshirish eng yomon holatda $10^6\cdot3162\approx3{,}2\cdot10^9$ ta bo'lishni talab qiladi. Bunday masalalar uchun kursning keyingi qismidagi Eratosfen g'alviri mo'ljallangan.

## Xulosa

- $d\mid n$ bo'lsa, $n/d$ ham $n$ ning bo'luvchisi; har bir juftning kichigi $\sqrt n$ dan oshmaydi.
- Tublik testi: $n<2$ — tub emas; $i\cdot i\le n$ bo'lgan $i\ge2$ lar orasida bo'luvchi bo'lmasa — tub.
- Barcha bo'luvchilar $O(\sqrt n)$ da topiladi; to'liq kvadratda $\sqrt n$ bir marta yoziladi.
- $n$ ham, sanagich ham `long long`; sikl sharti `i * i <= n`.
- Bo'luvchilar soni toq bo'lishi — $n$ to'liq kvadrat ekanining belgisi.

**Qachon kerak?** "$n$ tubmi?", "bo'luvchilarini chiqaring", "nechta bo'luvchi bor?" kabi savollar bitta yoki bir nechta, $10^{12}$ gacha bo'lgan son haqida berilganda. Keyingi darsda ikki sonning umumiy bo'luvchilariga o'tamiz va eng kattasini sinab bo'lishsiz, Evklid algoritmi bilan topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Bo'luvchi | Divisor | $n$ ni qoldiqsiz bo'ladigan son; $d\mid n$ deb yoziladi. |
| Tub son | Prime number | Aynan ikkita bo'luvchisi (1 va o'zi) bor son. |
| Murakkab son | Composite number | 1 dan katta, tub bo'lmagan son. |
| Sinab bo'lish | Trial division | Sonni kichik sonlarga birma-bir bo'lib, bo'luvchi qidirish. |
| To'liq kvadrat | Perfect square | Biror butun sonning kvadrati: 1, 4, 9, 16, … |

### O'zingizni tekshiring

1. 100 ning bo'luvchilarini juftlab yozing. Nechta bo'luvchi bor va nega ularning soni toq?
2. 221 tubmi? `isPrime` qaysi $i$ da to'xtaydi?
3. $999\,999\,999\,989$ — $10^{12}$ dan kichik eng katta tub son. Uning uchun `isPrime` sikli necha marta aylanadi? `isPrimeOdd` da-chi?
4. `for (long long i = 2; i * i < n; i++)` sharti qaysi sonlarda xato javob beradi? Misol keltiring.
5. Nega `isPrime(1)` `false` qaytarishi kerak? Bizning dastur 1 uchun nima chiqaradi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $1\cdot100$, $2\cdot50$, $4\cdot25$, $5\cdot20$, $10\cdot10$ — jami 9 ta: `1 2 4 5 10 20 25 50 100`. $10\cdot10$ juftida ikkala son bir xil va u bir marta sanaladi, shuning uchun soni toq.
2. Yo'q: $221=13\cdot17$. $i=2,\dots,12$ bo'lmaydi, $i=13$ da `221 % 13 == 0` va javob `NO`. Sikl ko'pi bilan $i=14$ gacha borardi ($14^2=196\le221<225=15^2$).
3. $\lfloor\sqrt n\rfloor=999\,999$, shuning uchun `isPrime` da $i=2,\dots,999\,999$ — $999\,998$ marta. `isPrimeOdd` da $i=3,5,\dots,999\,999$ — $499\,999$ marta.
4. Tub sonlarning kvadratlarida: $n=4,9,25,49,\dots$. Masalan, $n=49$ da $i=7$ tekshirilmaydi ($49<49$ yolg'on) va 49 tub deb chiqadi.
5. Tub son ta'rifiga ko'ra u 1 dan katta va aynan ikkita bo'luvchiga ega; 1 ning bo'luvchisi esa bitta. Dastur `NO`, `1` va `1` chiqaradi.

</details>
