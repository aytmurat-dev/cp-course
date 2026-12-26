---
summary: "n gacha barcha tub sonlarni O(n log log n) da topish va oraliqdagi tub sonlar sonini prefikslar bilan O(1) da aytish."
prerequisites: [primes]
---

## Kirish

Bundan ikki ming yildan ko'proq oldin yunon olimi Eratosfen tub sonlarni topishning sodda yo'lini taklif qilgan. Sonlarni qatorasiga yozamiz va karralilarni ketma-ket o'chiramiz. Murakkab sonlar undagi qumday g'alvirdan tushib ketadi, tub sonlar esa qoladi.

Bu darsda $10^7$ gacha hamma tub sonni bir soniyadan ancha tez topishni va "oraliqda nechta tub son bor?" degan savolga darhol javob berishni o'rganasiz.

## Muammo

$n$ soni va $q$ ta so'rov berilgan. Har bir so'rovda $l$ va $r$ beriladi. $l$ dan $r$ gacha, ikkala chet ham kiradi, nechta tub son borligini chiqaring.

- **Kirish:** birinchi qatorda $n$ va $q$, keyingi $q$ ta qatorda $l$ va $r$.
- **Chiqish:** har bir so'rovga alohida qatorda tub sonlar soni.
- **Cheklovlar:** $1\le n\le10^7$, $1\le q\le2\cdot10^5$, $1\le l\le r\le n$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
30 4
1 10
10 30
14 16
2 2
```

Chiqish:

```text
4
6
0
1
```

1 dan 10 gacha tub sonlar: 2, 3, 5, 7. 10 dan 30 gacha: 11, 13, 17, 19, 23, 29. 14, 15, 16 orasida tub son yo'q. 2 ning o'zi tub.

Sodda usul — oraliqdagi har bir sonni "Tub sonlar" darsidagi `isPrime` funksiyasi bilan tekshirish:

```cpp
int count = 0;
for (int x = l; x <= r; x++)
    if (isPrime(x)) count++;
```

Eng yomon holatda $q\cdot n=2\cdot10^{12}$ ta son tekshiriladi. Javoblarni eslab qolsak-chi? $10^7$ gacha har bir sonni bir martadan tekshirishning o'zi 1,75 milliard ta bo'lish oladi. Biz o'lchaganimizda bu 4,6 soniya ishladi.

Vaqt qayerga ketyapti? Har bir son noldan tekshiriladi. Holbuki 2 tub ekanini bilsak, 4, 6, 8, … murakkab ekani ham darhol ma'lum — bittasini ham bo'lib ko'rmasdan.

## G'oya

### Karralilarni o'chiramiz

2 dan 30 gacha sonlarni yozamiz. 2 tub. Unga bo'linadigan boshqa sonlar, ya'ni 2 ning **karralilari (multiples)**, murakkab. Ularni o'chirib, o'rniga nuqta qo'yamiz:

```text
     2  3  .  5  .  7  .  9  .
11  . 13  . 15  . 17  . 19  .
21  . 23  . 25  . 27  . 29  .
```

O'chmagan keyingi son — 3. Uni 2 bo'lmadi, demak 3 tub. 3 ning karralilari 6, 9, 12, … Ularning bir qismi allaqachon o'chgan. Yangi o'chganlari — 9, 15, 21, 27:

```text
     2  3  .  5  .  7  .  .  .
11  . 13  .  .  . 17  . 19  .
 .  . 23  . 25  .  .  . 29  .
```

4 o'chgan, uni o'tkazib yuboramiz. Keyingisi 5 — tub. 10, 15, 20, 30 oldin o'chgan, yangisi faqat 25:

```text
     2  3  .  5  .  7  .  .  .
11  . 13  .  .  . 17  . 19  .
 .  . 23  .  .  .  .  . 29  .
```

Navbat 7 ga. 14, 21, 28 — hammasi o'chgan. 7 yangi hech narsa topmadi. Endi yangi o'chganlarni jadvalga yig'amiz:

| Tub son | Yangi o'chganlar | Birinchisi |
|---|---|---|
| $2$ | $4,6,8,\dots,30$ | $4=2\cdot2$ |
| $3$ | $9,15,21,27$ | $9=3\cdot3$ |
| $5$ | $25$ | $25=5\cdot5$ |
| $7$ | yo'q | $49=7\cdot7$ |

7 ning birinchi yangi soni 49 bo'lardi, u esa 30 dan katta. Keyingi tub sonlarda bu son yana ham katta. Shuning uchun ish tugadi: qolgan 10 ta sonning hammasi tub.

**Tub $p$ birinchi bo'lib o'chiradigan son — $p\cdot p$. Undan kichik karralilarni kichikroq tub sonlar o'chirib bo'lgan.**

### Eratosfen g'alviri

Bu usul **Eratosfen g'alviri (sieve of Eratosthenes)** deyiladi. Kodda har bir $x$ uchun `isPrime[x]` belgisini saqlaymiz: "ha" — o'chmagan, "yo'q" — o'chgan.

1. Boshida hamma belgi "ha", faqat 0 va 1 — "yo'q".
2. $p=2$ dan boshlab, $p\cdot p\le n$ ekan, ketma-ket yuramiz.
3. $p$ o'chgan bo'lsa, o'tkazib yuboramiz.
4. O'chmagan bo'lsa, u tub: $p\cdot p$ dan boshlab $p$ qadam bilan yurib, karralilarini o'chiramiz.

Bo'lish amali umuman yo'q, faqat massiv bo'ylab sakraymiz.

> [!NOTE]
> To'xtang va o'ylang: $n=50$ bo'lsa, 7 ishlaydimi? U qaysi yangi sonni o'chiradi? 35 ni kim o'chiradi?

<details>
<summary>Javobni ko'rish</summary>

$7\cdot7=49\le50$, demak ishlaydi va bitta yangi sonni — 49 ni o'chiradi. $35=5\cdot7$ ni esa 5 o'chirib bo'lgan.

</details>

### Oraliqda nechta tub son bor?

G'alvir tayyor bo'lgach, so'rovlar "Prefiks yig'indi" darsidagi sanoqqa aylanadi. Tub sonni 1 ga, qolganini 0 ga almashtiramiz. $cnt_i$ — 1 dan $i$ gacha nechta tub son borligi:

| $i$ | $8$ | $9$ | $10$ | $11$ | $12$ | $13$ |
|---|---|---|---|---|---|---|
| Tubmi | $0$ | $0$ | $0$ | $1$ | $0$ | $1$ |
| $cnt_i$ | $4$ | $4$ | $4$ | $5$ | $5$ | $6$ |

Javob — $cnt_r-cnt_{l-1}$. $(10,30)$ so'rovida $cnt_{30}-cnt_9=10-4=6$.

Matematikada $n$ gacha tub sonlar soni $\pi(n)$ deb yoziladi va **tub sonlarni sanash funksiyasi (prime-counting function)** deyiladi. $\pi(30)=10$, $\pi(10^7)=664\,579$.

### Nega bu to'g'ri?

Tub son hech qachon o'chmaydi: biz faqat $p$ ning karralilarini o'chiramiz, ular $p$ ga bo'linadi.

Murakkab son esa albatta o'chadi. 21 ni olaylik: eng kichik tub bo'luvchisi 3, $21=3\cdot7$. Ikkinchi ko'paytuvchi 3 dan kichik bo'la olmaydi, demak $21\ge3\cdot3$. Shuning uchun 9 dan boshlab 3 qadam bilan yursak, 21 ga tushamiz.

<details>
<summary>To'liq isbot</summary>

$x\le n$ murakkab, $p$ — uning eng kichik tub bo'luvchisi, $x=p\cdot k$ bo'lsin. $k>1$ ning har bir tub bo'luvchisi $x$ ni ham bo'ladi, demak u $p$ dan kichik emas va $k\ge p$. Bundan $p\cdot p\le x\le n$. Demak, tashqi sikl $p$ ga yetadi. $p$ tub bo'lgani uchun o'chmagan. Ichki sikl $p\cdot p$ dan $p$ qadam bilan yurib, $x$ ni o'chiradi.

</details>

## Amalga oshirish

Chizmadagi nuqta kodda — `isPrime[x] = false`. $p$ va `cnt` nomlari o'sha.

> [!NOTE] C++ eslatma: `vector<bool>`
> Bu — "ha" (`true`) yoki "yo'q" (`false`) saqlaydigan `vector`. U bitta katakka 1 bit sarflaydi: $10^7$ ta katak atigi 1,25 MB. `vector<char>` da har bir katak 1 bayt, ya'ni 10 MB bo'lardi.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;

    // isPrime[x] — x hali o'chmaganmi?
    vector<bool> isPrime(n + 1, true);
    isPrime[0] = false;
    isPrime[1] = false;
    for (int p = 2; p * p <= n; p++) {
        if (!isPrime[p]) continue;  // karralilarini kichikroq tub o'chirgan
        for (int j = p * p; j <= n; j += p) isPrime[j] = false;
    }

    // cnt[i] — 1 dan i gacha tub sonlar soni.
    vector<int> cnt(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cnt[i] = cnt[i - 1];
        if (isPrime[i]) cnt[i]++;
    }

    for (int i = 0; i < q; i++) {
        int l, r;
        cin >> l >> r;
        cout << cnt[r] - cnt[l - 1] << '\n';
    }
    return 0;
}
```

- Indeks — sonning o'zi, shuning uchun massivlarda $n+1$ ta katak bor.
- `p * p` bu yerda `int` ga sig'adi. Tashqi sikl $p=3163$ da to'xtaydi, uning kvadrati $10\,004\,569$.
- $n=1$ da tashqi sikl aylanmaydi va hamma javob 0 bo'ladi.

## Misol

Endi $n=50$. Bu safar chegaradagi holat bor: $7\cdot7=49$ aynan sig'adi. "Yangi" — shu qadamda birinchi marta o'chgan sonlar soni:

| `p` | $p\cdot p$ | Yangi | Harakat |
|---|---|---|---|
| 2 | $4$ | $24$ | 4, 6, …, 50 |
| 3 | $9$ | $7$ | 9, 12, …, 48 |
| 4 | $16$ | $0$ | o'tamiz |
| 5 | $25$ | $2$ | 25, 30, …, 50 |
| 6 | $36$ | $0$ | o'tamiz |
| 7 | ? | ? | ? |
| 8 | ? | ? | ? |

5 olti marta yurdi: 25, 30, 35, 40, 45, 50. Lekin yangisi faqat 25 va 35, qolganlarini 2 va 3 o'chirgan edi. G'alvirdagi ortiqcha ish shu.

Oxirgi ikki qatorni o'zingiz to'ldiring. 50 gacha nechta tub son bor? $(48,49)$ so'roviga javob qancha?

<details>
<summary>Tekshirish</summary>

| `p` | $p\cdot p$ | Yangi | Harakat |
|---|---|---|---|
| 7 | $49$ | $1$ | 49 |
| 8 | $64$ | — | sikl tugadi |

Jami $24+7+2+1=34$ ta son o'chdi. 2 dan 50 gacha 49 ta son bor, demak $49-34=15$ ta tub son. $(48,49)$ da `cnt[49] - cnt[47] = 15 - 15 = 0`.

</details>

## Murakkablik

Tub $p$ uchun ichki sikl $n/p$ dan ko'p aylanmaydi: 2 da $n/2$, 3 da $n/3$, 5 da $n/5$ va hokazo. Yig'indi $n\log\log n$ tartibida ekani isbotlangan, uni isbotsiz qabul qilamiz. $\log\log n$ — logarifmdan yana logarifm. U juda sekin o'sadi: $n=10^7$ da $\log_2n\approx23$, undan yana logarifm olsak, 5 ga ham yetmaydi.

Umumiy vaqt **$O(n\log\log n+q)$**. $n=10^7$ da ichki sikl jami $22\,850\,051$ marta aylanadi. Bizda g'alvirning o'zi 0,03 soniya ishladi, sodda tekshirish esa 4,6 soniya edi.

Xotira **$O(n)$**: `isPrime` 1,25 MB, `cnt` esa taxminan 40 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `n` o'qilgan. Birinchisida asosiy koddagi `isPrime` massivi ham tayyor.

### Tub sonlar ro'yxati

"$k$-tub sonni ayting" yoki "ikki qo'shni tub son orasidagi eng katta farqni toping."

Belgilardan ro'yxat tuzamiz:

```cpp
vector<int> primes;
for (int x = 2; x <= n; x++) {
    if (isPrime[x]) primes.push_back(x);
}
// k-tub son: primes[k - 1]
```

$n=30$ da ro'yxat $2,3,5,7,11,\dots,29$, beshinchi tub son — 11.

### Turli tub bo'luvchilar soni

"1 dan $n$ gacha sonlardan nechtasining aynan ikkita turli tub bo'luvchisi bor?"

G'alvir faqat "ha/yo'q" emas, sanoq ham yig'a oladi. Har bir tub $p$ o'zining **hamma** karralilariga bittadan qo'shadi:

```cpp
vector<int> omega(n + 1, 0);  // turli tub bo'luvchilar soni
for (int p = 2; p <= n; p++) {
    if (omega[p] != 0) continue;  // p murakkab
    for (int j = p; j <= n; j += p) omega[j]++;
}
```

Bu yerda $p\cdot p$ dan boshlab bo'lmaydi: 6 ni 3 ham sanashi kerak. $n=30$ da javob 12: 6, 10, 12, 14, 15, 18, 20, 21, 22, 24, 26, 28.

### Segmentli g'alvir

"$L$ dan $R$ gacha tub sonlarni toping, $R\le10^{12}$, $R-L\le10^6$."

$10^{12}$ gacha massiv ochib bo'lmaydi. Lekin oraliqdagi murakkab sonni $\sqrt R\le10^6$ dan oshmaydigan tub son o'chiradi. Shuning uchun oddiy g'alvir bu yerda birinchi qadam: $10^6$ gacha `primes` ro'yxatini beradi. Keyin faqat $[L,R]$ dagi karralilarni o'chiramiz. Bu **segmentli g'alvir (segmented sieve)** deyiladi. $x$ soni `seg[x - L]` katakda turadi:

```cpp
vector<bool> seg(R - L + 1, true);  // L, R — long long
for (long long p : primes) {
    if (p * p > R) break;
    long long first = (L + p - 1) / p * p;  // L dan boshlab birinchi karrali
    for (long long j = max(p * p, first); j <= R; j += p) seg[j - L] = false;
}
if (L == 1) seg[0] = false;
```

$[100,120]$ da 7 uchun birinchi karrali 105, keyin 112 va 119. Oxirida 101, 103, 107, 109, 113 qoladi.

## Ko'p uchraydigan xatolar

### 0 va 1 ni belgilamaslik

`isPrime[1] = false` unutilsa, 1 ham tub deb sanaladi. Qarshi misol: $(1,1)$ so'roviga 0 o'rniga 1 chiqadi. Tuzatish: 0 va 1 ni g'alvirdan oldin o'chiring.

### Ichki siklni $p$ dan boshlash

`j = p` yozilsa, tub son o'zini ham o'chiradi. Qarshi misol: $n=4$ va $(1,4)$ so'rovi. 2 o'chib ketadi va 2 o'rniga 1 chiqadi. Tuzatish: `j = p * p`.

### Tashqi siklni $n$ gacha yurgizish

`p <= n` sharti bilan `j = p * p` yozilsa, $p=46\,349$ da kvadrat `int` ga sig'maydi. `j` manfiy bo'lib qolishi mumkin va dastur massivdan chiqadi. Biz sinaganimizda $n=46\,340$ da dastur ishladi, $n=46\,349$ da yiqildi. Tuzatish: shart `p * p <= n` bo'lsin.

### Har bir testda g'alvirni qayta qurish

> [!WARNING]
> Kirishda $10^4$ ta test bo'lib, har birida $n=10^7$ bo'lishi mumkin. G'alvir har safar qurilsa, $10^4\cdot2{,}3\cdot10^7=2{,}3\cdot10^{11}$ amal ketadi. Bitta testli namunada bu ko'rinmaydi. Tuzatish: g'alvirni eng katta chegaragacha bir marta quring, testlarda tayyor massivdan foydalaning.

## Xulosa

- Tub $p$ ning karralilarini $p\cdot p$ dan boshlab o'chiramiz, o'chmay qolgan sonlar tub.
- Tashqi sikl faqat $p\cdot p\le n$ gacha yuradi.
- Vaqt $O(n\log\log n)$, amalda deyarli $n$ ga proporsional.
- Oraliqdagi tub sonlar soni — $cnt_r-cnt_{l-1}$.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "$l$ dan $r$ gacha nechta tub son", $n\le10^7$ | g'alvir va prefiks sanoq |
| "$k$-tub son", "qo'shni tub sonlar" | g'alvirdan `primes` ro'yxati |
| 1 dan $n$ gacha har bir sonning tub bo'luvchilari haqida savol | har bir tub son hamma karralisiga hissa qo'shadi |
| $R\le10^{12}$, lekin $R-L\le10^6$ | segmentli g'alvir |
| sodda usul har bir songa alohida `isPrime` chaqiradi | bitta g'alvir hammasini birdan topadi |

**Ishlamaydi:** sonlar $10^{12}$ gacha bo'lib, ular tarqoq joylashsa. Bunday massiv xotiraga sig'maydi. Bunday sonlar kam bo'lsa, har birini sinab bo'lish bilan tekshiring ("Tub sonlar" darsi).

**Adashtirmang:** bitta sonning tubligi so'ralsa, g'alvir shart emas: sinab bo'lish $\sqrt n$ qadamda javob beradi. G'alvir sonlar ko'p bo'lganda foyda beradi.

Keyingi darsda g'alvir har bir sonni qaysi tub son birinchi o'chirganini ham eslab qoladi. Bu sonlarni bir necha qadamda faktorizatsiya qilishga yordam beradi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Eratosfen g'alviri | Sieve of Eratosthenes | Karralilarni o'chirib, $n$ gacha hamma tub sonni topish usuli. |
| Karrali | Multiple | Berilgan songa qoldiqsiz bo'linadigan son. |
| Tub sonlarni sanash funksiyasi | Prime-counting function | $n$ gacha tub sonlar soni, $\pi(n)$. |
| Segmentli g'alvir | Segmented sieve | Faqat $[L,R]$ oralig'ini $\sqrt R$ gacha tub sonlar bilan g'alvirlash. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $n=40$ da qaysi $p$ larda ichki sikl ishlaydi va nechta tub son qoladi?
2. $n=100$ da 77 ni qaysi $p$ o'chiradi? 7 uchun ichki sikl qaysi sondan boshlanadi?
3. Xato qayerda? So'rovga `cnt[r] - cnt[l]` deb javob berilgan. Namunadagi qaysi so'rov xato chiqadi?
4. Bu yerda shu usul ishlaydimi? $10^5$ ta son berilgan, har biri $10^7$ gacha. Nechtasi tub?
5. Segmentli g'alvirda $L=1000$, $R=1100$. 7 birinchi bo'lib qaysi sonni o'chiradi? Ishlaydigan eng katta $p$ qaysi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $p=2,3,5$ ($7\cdot7=49>40$). 12 ta tub son: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37.
2. $77=7\cdot11$ ni 7 o'chiradi, ichki sikl 49 dan boshlanadi.
3. $(2,2)$: 1 o'rniga 0 chiqadi. $l$ tub bo'lganda u sanoqdan tushib qoladi.
4. Ishlaydi. G'alvir $10^7$ gacha bir marta quriladi, har bir son `isPrime[x]` dan o'qiladi. Prefiks sanoq kerak emas.
5. 1001, chunki $1001=7\cdot143$. Eng katta $p$ — 31: $31^2=961$, $37^2=1369$ esa 1100 dan katta.

</details>
