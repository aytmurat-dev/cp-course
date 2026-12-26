---
summary: "C(n, k) ning ma'nosi, Paskal uchburchagi va faktoriallar yordamida ko'p so'rovga modul bo'yicha tez javob berish."
prerequisites: [combinatorics-intro, modular-arithmetic]
---

## Kirish

Sinfda 30 o'quvchi bor, olimpiadaga 5 kishi yuborilishi kerak. "Kombinatorikaga kirish" darsidagi formula bo'yicha jamoani $C_{30}^5=142\,506$ usulda tuzish mumkin.

Endi bunday savolni ikki yuz mingta maktab yuboradi. Har birining $n$ va $k$ si boshqa. Har safar formulani boshidan hisoblasak, javob kutib qolamiz.

Bu darsda bir marta tayyorgarlik ko'rib, har bir savolga ikkita ko'paytirish bilan javob berishni o'rganasiz.

## Muammo

$q$ ta so'rov berilgan, har birida $n$ va $k$. $n$ ta har xil narsadan $k$ tasini tartibsiz tanlash usullari soni $C_n^k$ ni toping. Uning $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring. $k>n$ bo'lsa, javob 0.

- **Kirish:** birinchi qatorda $q$, keyingi $q$ ta qatorda $n$ va $k$.
- **Chiqish:** har bir so'rovga alohida qatorda javob.
- **Cheklovlar:** $1\le q\le2\cdot10^5$, $0\le n,k\le10^6$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
5
5 2
10 3
6 0
3 5
1000000 500000
```

Chiqish:

```text
10
120
1
0
996692777
```

6 kishidan hech kimni tanlamaslik — bitta usul. 3 kishidan 5 tasini tanlab bo'lmaydi.

Eng sodda usul — har bir so'rovda oldingi darsdagi formulani qaytadan hisoblash:

```cpp
long long a = 1, kf = 1;               // A(n, k) va k!
for (int i = 0; i < k; i++) {
    a = a * (n - i) % MOD;
    kf = kf * (i + 1) % MOD;
}
// Javob: a * power(kf, MOD - 2) % MOD
```

Eng yomon holatda jami $2\cdot10^5\cdot10^6=2\cdot10^{11}$ marta aylanamiz. Bu 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? Har bir so'rov $1\cdot2\cdot3\cdot\ldots$ ko'paytmani boshidan yig'adi, holbuki oldingi so'rov uni allaqachon hisoblagan edi.

## G'oya

### Beshtadan ikkitasini tanlaymiz

Besh do'st bor: 1, 2, 3, 4, 5. Ikkitasini tanlaymiz. 5-do'stga qarab, juftlarni ikki guruhga ajratamiz:

- 5-do'st bor: `15`, `25`, `35`, `45`. Uning yoniga qolgan 4 tadan 1 tasini tanladik: $C_4^1=4$.
- 5-do'st yo'q: `12`, `13`, `14`, `23`, `24`, `34`. Qolgan 4 tadan 2 tasini tanladik: $C_4^2=6$.

Jami $4+6=10$. Demak, 5 kishi haqidagi savol 4 kishi haqidagi ikki savoldan yig'ildi. Bu har qanday $n$ va $k$ da ishlaydi:

$$
C_n^k=C_{n-1}^{k-1}+C_{n-1}^k
$$

Shu qoida bilan jadval to'ldiramiz. Har bir son — tepasidagi va tepa-chapidagi sonlar yig'indisi:

| $n\backslash k$ | $0$ | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|---|
| $0$ | $1$ | | | | | |
| $1$ | $1$ | $1$ | | | | |
| $2$ | $1$ | $2$ | $1$ | | | |
| $3$ | $1$ | $3$ | $3$ | $1$ | | |
| $4$ | $1$ | $4$ | $6$ | $4$ | $1$ | |
| $5$ | $1$ | $5$ | $10$ | $10$ | $5$ | $1$ |

Bu jadval **Paskal uchburchagi (Pascal's triangle)** deyiladi. $C_n^k$ esa **binomial koeffitsiyent (binomial coefficient)** deb ham ataladi. Nomi $(a+b)^n$ dan kelgan: $(a+b)^2=a^2+2ab+b^2$, undagi 1, 2, 1 — jadvalning 2-qatori.

Har bir qator chapdan ham, o'ngdan ham bir xil o'qiladi: $C_n^k=C_n^{n-k}$. Olinadigan 2 kishini tanlash — qoladigan 3 kishini tanlash bilan bir xil.

### Jadval sig'masa-chi?

$n=10^6$ gacha bunday jadvalda $5\cdot10^{11}$ ta katak bo'ladi. Shuning uchun faktorial formulasiga qaytamiz va faqat bitta qatorni tayyorlaymiz:

| $i$ | $0$ | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|---|
| $i!$ | $1$ | $1$ | $2$ | $6$ | $24$ | $120$ |

$$
C_n^k=\frac{n!}{k!\,(n-k)!}
$$

$C_5^2=\frac{120}{2\cdot6}=10$. $C_4^2=\frac{24}{2\cdot2}=6$. Har bir javobga jadvaldan uchta son oldik, xolos.

**Faktoriallar so'rovga bog'liq emas: ularni bir marta tayyorlasak, har bir so'rovga uchta tayyor son yetadi.**

### Teskari faktoriallar

Modul bo'yicha bo'lish o'rniga teskari songa ko'paytiramiz. $i!$ ning teskarisi **teskari faktorial (inverse factorial)** deyiladi. Uni ham jadvalga yozib qo'yamiz.

Har bir $i$ uchun alohida daraja hisoblash shart emas. Oddiy kasrlarga qarang: $\frac1{24}=\frac5{120}$, chunki $120=24\cdot5$. Demak, kattasining teskarisidan kichigini bitta ko'paytirish bilan olamiz:

$$
\frac1{(i-1)!}=\frac1{i!}\cdot i
$$

Tayyorlov va javob:

1. $0!$ dan $N!$ gacha chapdan o'ngga hisoblaymiz, $N=10^6$.
2. $N!$ ning teskarisini Fermaning kichik teoremasi bilan topamiz.
3. O'ngdan chapga yurib, qolgan teskari faktoriallarni to'ldiramiz.
4. So'rovda $n!$, $k!$ ning teskarisi va $(n-k)!$ ning teskarisini ko'paytiramiz.

> [!NOTE]
> To'xtang va o'ylang: modul $10^9+7$ emas, 7 bo'lsin. $C_{10}^3=120$ ni shu usul bilan topa olamizmi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. $10!$ ning ichida 7 bor, uning qoldig'i 0. Usul 0 beradi, to'g'ri javob esa $120\bmod7=1$. $3!$ ning teskarisi bor, lekin $7!$ niki yo'q: nolni hech qaysi songa ko'paytirib 1 hosil qilib bo'lmaydi.

</details>

> [!IMPORTANT]
> Usul modul $p$ tub va $n<p$ bo'lganda ishlaydi. Bizda $n\le10^6$, $p=10^9+7$, demak hammasi joyida.

### Nega bu to'g'ri?

Besh do'stni qatorga $5!=120$ usulda teramiz va birinchi ikkitasini tanlangan deymiz. Bitta juft, masalan 1 va 2, necha marta uchraydi? Tanlanganlar o'zaro $2!$ usulda, qolganlar $3!$ usulda o'rin almashadi: $2\cdot6=12$ marta. Demak, juftlar soni $120/12=10$. Boshqa $n$ va $k$ da ham mulohaza shu.

<details>
<summary>To'liq isbot</summary>

$n!$ ta tartibning har biri birinchi $k$ ta elementi bilan bitta to'plamni beradi. Har bir to'plam aynan $k!\,(n-k)!$ marta uchraydi, demak $C_n^k\cdot k!\cdot(n-k)!=n!$.

$p$ tub va $n<p$ bo'lsa, $k!\,(n-k)!$ ning birorta ko'paytuvchisi $p$ ga bo'linmaydi. Shuning uchun teskari son mavjud va tenglikning ikkala tomonini unga ko'paytirish mumkin.

Teskari faktorial: $(i-1)!\cdot\left(i\cdot\frac1{i!}\right)\equiv i!\cdot\frac1{i!}\equiv1\pmod p$.

</details>

## Amalga oshirish

Faktoriallar qatori kodda — `fact`, teskari faktoriallar — `invFact`.

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;
const int MAXN = 1000000;

// "Modulli arifmetika va tez darajaga ko'tarish" darsidan.
long long power(long long a, long long n) {
    a %= MOD;
    long long res = 1;
    while (n > 0) {
        if (n % 2 == 1) res = res * a % MOD;
        a = a * a % MOD;
        n /= 2;
    }
    return res;
}

vector<long long> fact(MAXN + 1), invFact(MAXN + 1);

long long binom(int n, int k) {
    if (k < 0 || k > n) return 0;
    return fact[n] * invFact[k] % MOD * invFact[n - k] % MOD;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    fact[0] = 1;
    for (int i = 1; i <= MAXN; i++) fact[i] = fact[i - 1] * i % MOD;
    invFact[MAXN] = power(fact[MAXN], MOD - 2);
    for (int i = MAXN; i >= 1; i--) invFact[i - 1] = invFact[i] * i % MOD;

    int q;
    cin >> q;
    while (q--) {
        int n, k;
        cin >> n >> k;
        cout << binom(n, k) << '\n';
    }
    return 0;
}
```

- `fact[0] = 1`, chunki $0!=1$. Shu tufayli $C_n^0$ va $C_n^n$ ham to'g'ri chiqadi.
- `binom` avval $k>n$ ni tekshiradi. Aks holda `invFact` ga manfiy indeks tushadi.
- `% MOD` har bir ko'paytirishdan keyin olinadi. Ikki qoldiq ko'paytmasi `long long` ga sig'adi, uchtasiniki sig'maydi.
- `fact` va `invFact` funksiyalardan tashqarida e'lon qilingan, shuning uchun `binom` ham ularni ko'radi.

## Misol

Sonlar kichik bo'lsin: `MOD = 7`, `MAXN = 5`. `fact` ni tepadan pastga o'qing. `invFact` esa $i=5$ dan yuqoriga qarab to'ladi.

| `i` | `fact` | `invFact` | Harakat |
|---|---|---|---|
| 0 | $1$ | ? | ? |
| 1 | $1$ | ? | ? |
| 2 | $2$ | $4$ | $6\cdot3\to4$ |
| 3 | $6$ | $6$ | $5\cdot4\to6$ |
| 4 | $3$ | $5$ | $1\cdot5\to5$ |
| 5 | $1$ | $1$ | daraja bilan |

"Harakat" ustunida `invFact` qanday chiqqani yozilgan. Masalan, $6\cdot3=18$, $18\bmod7=4$. Tekshiruv ham oson: `fact[i] * invFact[i]` ning qoldig'i doim 1. $i=2$ da $2\cdot4=8$, qoldiq 1.

$C_5^2$ so'rovi: $1\cdot4=4$, keyin $4\cdot6=24$, qoldiq 3. Haqiqatan, $10\bmod7=3$.

Endi navbat sizga. Birinchi ikki qatorni to'ldiring va $C_4^2$ ni shu jadvaldan hisoblang.

<details>
<summary>Tekshirish</summary>

| `i` | `fact` | `invFact` | Harakat |
|---|---|---|---|
| 0 | $1$ | $1$ | $1\cdot1\to1$ |
| 1 | $1$ | $1$ | $4\cdot2\to1$ |

$C_4^2$: `fact[4]` — 3, `invFact[2]` — 4. $3\cdot4=12\to5$, $5\cdot4=20\to6$. Paskal uchburchagida ham 6.

</details>

## Murakkablik

Tayyorlov: $N=10^6$ ta faktorial, shuncha teskari faktorial va bitta tez daraja. Har bir so'rovda ikkita ko'paytirish. Umumiy vaqt **$O(N+q)$**: taxminan $2{,}4\cdot10^6$ ta ko'paytirish. Sodda usulda $2\cdot10^{11}$ marta aylanish kerak edi.

Xotira $O(N)$: ikkita massivda jami 2 million `long long`, bu taxminan 16 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `MOD`, `fact`, `invFact` va `binom` asosiy dasturdagidek.

### Paskal uchburchagi bilan jadval

"$C_n^k$ ning $10^9$ ga bo'lgandagi qoldig'ini toping, $n\le2000$."

$10^9$ tub emas, teskari son har doim ham topilmaydi. Paskal uchburchagida esa faqat qo'shish bor, shuning uchun u istalgan modulda ishlaydi:

```cpp
const int N = 2000;
vector<vector<long long>> c(N + 1, vector<long long>(N + 1, 0));
for (int i = 0; i <= N; i++) {
    c[i][0] = 1;
    for (int j = 1; j <= i; j++)
        c[i][j] = (c[i - 1][j - 1] + c[i - 1][j]) % MOD;
}
```

Taxminan $2\cdot10^6$ ta qo'shish va 32 MB xotira kerak. Modulsiz aniq qiymatlar $n\le66$ gacha `long long` ga sig'adi.

### Panjara yo'llari

"$(0,0)$ nuqtadan $(a,b)$ ga faqat o'ngga va yuqoriga yurib nechta yo'l bilan borish mumkin?"

Bunday yo'l **panjara yo'li (lattice path)** deyiladi. Unda $a$ ta o'ngga va $b$ ta yuqoriga qadam bor. $a+b$ qadamdan qaysilari o'ngga ekanini tanlasak, yo'l to'liq aniqlanadi. Javob $C_{a+b}^a$:

```cpp
long long paths = binom(a + b, a);
```

$(2,2)$ ga 6 ta yo'l bor. O'ngga qadam `R`, yuqoriga `U` bo'lsa: `RRUU`, `RURU`, `RUUR`, `URRU`, `URUR`, `UURR`.

### Yulduzchalar va tayoqchalar

"5 ta bir xil konfetni 3 bolaga necha usulda bo'lish mumkin? Kimgadir tegmasligi ham mumkin."

Bu yerda avval masalani tanlashga aylantiramiz, $C_n^k$ — oxirgi qadam. Konfetni `*`, bolalar orasidagi chegarani `|` bilan yozamiz. `**|*|**` — 2, 1 va 2 ta konfet. 3 bolaga 2 ta chegara kerak. Jami 7 ta belgi bor, ulardan 2 tasi chegara: $C_7^2=21$.

Bu usul **yulduzchalar va tayoqchalar (stars and bars)** deyiladi. $n$ ta konfet va $k$ ta bola uchun:

```cpp
long long anyAmount = binom(n + k - 1, k - 1);  // 0 ta ham mumkin
long long atLeastOne = binom(n - 1, k - 1);     // kamida bittadan
```

Ikkinchi holatda har bir bolaga oldindan bittadan berib qo'yamiz va qolgan $n-k$ tasini bo'lamiz. 5 konfet va 3 bolada $C_4^2=6$.

## Ko'p uchraydigan xatolar

### $k>n$ ni tekshirmaslik

`binom(3, 5)` da `n - k` — $-2$. `invFact[-2]` massivdan chiqadi: dastur tasodifiy son beradi yoki to'xtab qoladi. Tuzatish: birinchi qatorda 0 qaytaring.

### Jadval qisqa

`MAXN` ni shartdagi $a$ va $b$ ga qarab $10^6$ olish. Panjara yo'llarida $a=b=10^6$ bo'lsa, `fact[2000000]` kerak bo'ladi va dastur massivdan chiqadi. Tuzatish: `MAXN` ni `binom` ga beriladigan eng katta songa qarab tanlang.

### Tayyorlovni so'rovlar ichiga qo'yish

`fact` har bir so'rovda qayta to'ldirilsa, javob to'g'ri, lekin yana $2\cdot10^{11}$ ta amal bajariladi. Tuzatish: massivlarni sikldan oldin bir marta to'ldiring.

### Uchta sonni birdaniga ko'paytirish

> [!WARNING]
> `fact[n] * invFact[k] * invFact[n - k] % MOD` juda kichik $n$ da to'g'ri ishlaydi. $n=5$, $k=2$ da esa ko'paytma $10^{19}$ ga yetib, `long long` dan oshib ketadi: 10 o'rniga odatda $-582\,343\,998$ chiqadi. Tuzatish: har bir ko'paytirishdan keyin `% MOD`.

## Xulosa

- $C_n^k$ — $n$ tadan $k$ tasini tartibsiz tanlashlar soni.
- Paskal qoidasi: $C_n^k=C_{n-1}^{k-1}+C_{n-1}^k$. Faqat qo'shish, $O(n^2)$.
- Ko'p so'rovda `fact` va `invFact` bir marta tayyorlanadi, har bir javob — ikkita ko'paytirish.
- Bu usulga tub modul $p$ va $n<p$ kerak.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "$n$ tadan $k$ tasini tanlang", $n\le10^6$, so'rovlar ko'p | `fact` va `invFact` |
| $n\le2000$ yoki modul tub emas | Paskal uchburchagi |
| faqat o'ngga va yuqoriga, "nechta yo'l" | $C_{a+b}^a$ |
| bir xil narsalarni bo'lish, "$x_1+\dots+x_k=n$" | yulduzchalar va tayoqchalar |
| sodda usul har so'rovda faktorialni boshidan yig'adi | bir marta oldindan hisoblash |

**Ishlamaydi:** $n\ge p$ bo'lsa, masalan $p=7$, $n=10$. $n!$ ning qoldig'i 0 bo'lib qoladi. $n\le2000$ da Paskal uchburchagi yordam beradi. Panjarada to'siqlar bo'lsa ham, formula yetmaydi: kursning keyingi qismida buni dinamik dasturlash bilan yechamiz.

**Adashtirmang:** $C_n^k$ bir-ikki marta kerak bo'lsa, "Kombinatorikaga kirish" darsidagi $O(k)$ usul yetadi. U $n=10^{18}$ da ham ishlaydi, faqat $k$ kichik bo'lsin.

Keyingi darsda graflar bilan tanishamiz va ularni xotirada saqlashni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Binomial koeffitsiyent | Binomial coefficient | $C_n^k$ — $n$ tadan $k$ tasini tartibsiz tanlashlar soni. |
| Paskal uchburchagi | Pascal's triangle | $C_n^k=C_{n-1}^{k-1}+C_{n-1}^k$ qoidasi bilan to'ldirilgan jadval. |
| Teskari faktorial | Inverse factorial | $i!$ ning modul bo'yicha teskarisi, `invFact[i]`. |
| Panjara yo'li | Lattice path | Panjarada faqat o'ngga va yuqoriga yuradigan yo'l. |
| Yulduzchalar va tayoqchalar | Stars and bars | Bir xil narsalarni bo'lish usullarini $C_{n+k-1}^{k-1}$ deb sanash. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: Paskal uchburchagining 6-qatorini yozing. $C_6^4$ nechaga teng?
2. $(0,0)$ dan $(3,4)$ ga nechta panjara yo'li bor?
3. 10 ta bir xil konfetni 4 bolaga necha usulda bo'lish mumkin? Har biriga kamida bitta tegsa-chi?
4. Xato qayerda? `invFact` ni to'ldirish sikli `i = 1` dan `MAXN` gacha yuradi, formula esa o'sha: `invFact[i - 1] = invFact[i] * i % MOD`.
5. Bu yerda shu usul ishlaydimi? $n\le10^{18}$, $k\le5$, bitta so'rov.

<details>
<summary>Javoblarni ko'rish</summary>

1. $1,6,15,20,15,6,1$. $C_6^4=C_6^2=15$.
2. $C_7^3=35$.
3. $C_{13}^3=286$. Kamida bittadan: $C_9^3=84$.
4. `invFact[i]` hali to'lmagan, 0 ga teng. Shuning uchun deyarli hamma katak 0 bo'lib qoladi. Kattadan kichikka yurish kerak.
5. Yo'q, $10^{18}$ uzunlikdagi massiv sig'maydi. Oldingi darsdagi usul $k$ ta ko'paytirish bilan topadi.

</details>
