---
summary: "C(n, k) ning ma'nosi, Paskal uchburchagi va faktoriallar yordamida ko'p so'rovga modul bo'yicha tez javob berish."
prerequisites: [combinatorics-intro, modular-arithmetic]
---

## Kirish

Sinfda 30 nafar o'quvchi bor, olimpiadaga esa 5 kishilik jamoa yuborilishi kerak. Jamoani necha usulda tuzish mumkin? "Kombinatorikaga kirish" darsidagi formula bo'yicha bu $C_{30}^5=142\,506$. Endi tasavvur qiling: maktablar ko'p, har biri o'z $n$ va $k$ sini so'raydi va savollar yuz minglab. Har safar formulani boshidan hisoblash sekin, barcha javoblarni jadvalga yozish esa xotiraga sig'maydi. Bu darsda $C_n^k$ ning ma'nosini, Paskal uchburchagini va faktoriallarni bir marta tayyorlab, har bir so'rovga $O(1)$ da javob berishni o'rganasiz.

## Muammo

$q$ ta so'rov berilgan, har birida $n$ va $k$. $n$ ta turli obyektdan $k$ tasini tartibsiz tanlash usullari soni $C_n^k$ ning $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring. $k>n$ bo'lsa, tanlash imkonsiz va javob 0.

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

5 kishidan 2 tasini 10 usulda tanlash mumkin. Hech kimni tanlamaslik — bitta usul, shuning uchun $C_6^0=1$. 3 kishidan 5 tasini tanlab bo'lmaydi, javob 0.

Sodda yechim — har bir so'rovda "Kombinatorikaga kirish" darsidagidek $A_n^k$ ni $k$ ta ko'paytirish bilan hisoblab, $k!$ ning teskarisiga ko'paytirish. Bitta so'rov $O(k)$ oladi, eng yomon holatda jami $2\cdot10^5\cdot10^6=2\cdot10^{11}$ ta ko'paytirish — bu 1 soniyaga sig'adigan ishdan minglab marta ko'p. Barcha javoblarni oldindan jadvalga yozish ham yo'l emas: $n\le10^6$ uchun jadvalda $500\,001\,500\,001$ ta katak bo'lardi.

## G'oya

### $C_n^k$ nimani sanaydi?

Oldingi darsdagidek $C_n^k$ deb yozamiz; ingliz tilidagi manbalarda bu $\binom{n}{k}$. $C_n^k$ — $n$ ta elementli to'plamning $k$ ta elementli qism to'plamlari soni. Masalan, $\{1,2,3,4\}$ dan ikkitasini tanlaymiz: $\{1,2\}$, $\{1,3\}$, $\{1,4\}$, $\{2,3\}$, $\{2,4\}$, $\{3,4\}$ — jami $C_4^2=6$.

Formulasi bizga tanish:

$$
C_n^k=\frac{n!}{k!\,(n-k)!},\qquad C_n^0=C_n^n=1,\qquad C_n^k=0\ \text{agar}\ k>n.
$$

Bu son **binomial koeffitsiyent (binomial coefficient)** deyiladi. Nomi $(a+b)^n$ qavslarini ochishdan kelib chiqqan: $n$ ta qavsning $k$ tasidan $a$ ni, qolganlaridan $b$ ni olsak, $a^kb^{n-k}$ hosil bo'ladi va bunday tanlovlar $C_n^k$ ta. Masalan, $(a+b)^2=a^2+2ab+b^2$ koeffitsiyentlari $1,2,1$. $a=b=1$ desak, $C_n^0+C_n^1+\dots+C_n^n=2^n$ — barcha qism to'plamlar soni.

**Simmetriya:** $C_n^k=C_n^{n-k}$. Kimni olishni tanlash — kimni qoldirishni tanlash bilan bir xil. Masalan, $C_{30}^{25}=C_{30}^5$.

### Paskal uchburchagi

$n$ ta obyektdan oxirgisini ajratib olamiz. Har bir $k$ talik tanlovda u yo bor, yo yo'q. Bor bo'lsa, qolgan $n-1$ tadan yana $k-1$ tasini tanlaymiz; yo'q bo'lsa, $n-1$ tadan $k$ tasini. Bu ikki guruh kesishmaydi, shuning uchun yig'indi qoidasi bo'yicha:

$$
C_n^k=C_{n-1}^{k-1}+C_{n-1}^{k}.
$$

Shu qoida bilan to'ldirilgan jadval **Paskal uchburchagi (Pascal's triangle)** deyiladi. Har bir son — yuqoridagi va yuqori-chapdagi sonlar yig'indisi:

| $n\backslash k$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| 0 | 1 | | | | | | |
| 1 | 1 | 1 | | | | | |
| 2 | 1 | 2 | 1 | | | | |
| 3 | 1 | 3 | 3 | 1 | | | |
| 4 | 1 | 4 | 6 | 4 | 1 | | |
| 5 | 1 | 5 | 10 | 10 | 5 | 1 | |
| 6 | 1 | 6 | 15 | 20 | 15 | 6 | 1 |

Masalan, $C_6^3=C_5^2+C_5^3=10+10=20$. Jadval faqat qo'shishdan foydalanadi, lekin $n$ gacha to'ldirish $O(n^2)$ vaqt va xotira oladi. $n\le10^6$ uchun bu yaroqsiz, shuning uchun bizga boshqa yo'l kerak.

### Faktoriallar va teskari faktoriallar

Formuladagi bo'lishni "Modulli arifmetika va tez darajaga ko'tarish" darsidagidek modul bo'yicha teskari songa ko'paytirish bilan almashtiramiz:

$$
C_n^k\equiv n!\cdot(k!)^{-1}\cdot\big((n-k)!\big)^{-1}\pmod p,\qquad p=10^9+7.
$$

$N=10^6$ gacha barcha $i!$ ni bitta sikl bilan hisoblaymiz: `fact[i] = fact[i-1] * i`. Ularning teskarilarini — **teskari faktoriallarni (inverse factorials)** — har biri uchun alohida Fermaning kichik teoremasi bilan topish ham mumkin, lekin bundan ham oson yo'l bor:

$$
\frac{1}{(i-1)!}=\frac{i}{i!}\quad\Longrightarrow\quad \texttt{invFact}[i-1]=\texttt{invFact}[i]\cdot i.
$$

Faqat `invFact[N]` ni bitta tez darajaga ko'tarish bilan topamiz, qolganlarining har birini yuqoridan pastga qarab bitta ko'paytirish bilan olamiz.

**Bir marta $O(N)$ tayyorlov — keyin har bir so'rov uchta sonni ko'paytirish.**

> [!NOTE]
> To'xtang va o'ylang: nega $k!$ ning teskarisi albatta mavjud? Modul $p=7$ bo'lsa, $C_{10}^3$ ni shu usul bilan hisoblash mumkinmi?

$p$ tub va barcha $i\le10^6<p$. Shuning uchun $k!$ ko'paytuvchilarining birortasi ham $p$ ga bo'linmaydi va modul bo'yicha teskari son mavjud. $p=7$ da esa $10!$ ichida 7 bor: `fact[10]` $\equiv0$ va uning teskarisi yo'q. Usul 0 beradi, to'g'ri javob esa $120\bmod7=1$. Demak, usul faqat $n<p$ bo'lganda ishlaydi.

### Nega bu to'g'ri?

Formulani isbotlaymiz. $n$ ta obyektni qatorga $n!$ usulda teramiz va birinchi $k$ tasini tanlangan deb olamiz. Har bir $k$ talik to'plam bu yo'l bilan aynan $k!\,(n-k)!$ marta hosil bo'ladi: tanlanganlar ichida $k!$ ta, qolganlar ichida $(n-k)!$ ta tartib bor. Demak, $C_n^k\cdot k!\cdot(n-k)!=n!$.

$k!\,(n-k)!$ soni $p$ ga bo'linmagani uchun tenglikning ikkala tomonini uning teskarisiga ko'paytirish mumkin — modulli formula shundan chiqadi. Teskari faktoriallar ham to'g'ri: $(i-1)!\cdot\big(i\cdot\texttt{invFact}[i]\big)=i!\cdot\texttt{invFact}[i]\equiv1$, ya'ni $i\cdot\texttt{invFact}[i]$ haqiqatan $(i-1)!$ ning teskarisi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;
const int MAXN = 1000000;

// Tez darajaga ko'tarish — "Modulli arifmetika va tez darajaga ko'tarish" darsidan.
long long power(long long a, long long e, long long mod) {
    long long result = 1;
    a %= mod;
    while (e > 0) {
        if (e & 1) result = result * a % mod;
        a = a * a % mod;
        e >>= 1;
    }
    return result;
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
    // Bitta Ferma, keyin pastga: 1/(i-1)! = i * 1/i!.
    invFact[MAXN] = power(fact[MAXN], MOD - 2, MOD);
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

- Massivlar 0 dan $10^6$ gacha indekslangan: `fact[0] = 1`, chunki $0!=1$. `invFact[0]` ham sikl oxirida 1 bo'ladi.
- `binom` avval $k>n$ ni tekshiradi. Aks holda `invFact[n - k]` manfiy indeksga murojaat qilardi.
- Har bir ko'paytirishdan keyin `% MOD` olinadi. Ikki qoldiqning ko'paytmasi $10^{18}$ atrofida va `long long` ga sig'adi, uchtasiniki esa sig'maydi.
- Tayyorlov so'rovlardan oldin bir marta bajariladi; so'rovlar sikli ichida faqat `binom` chaqiriladi.

## Misol

Teskari faktoriallar qanday hosil bo'lishini ko'rish uchun `MAXN = 5` deb olamiz. `fact` yuqoriga, `invFact` esa pastga qarab to'ldiriladi:

| $i$ | `fact[i]` | `invFact[i]` | `invFact[i]` qanday olindi |
|---|---|---|---|
| 5 | 120 | $808\,333\,339$ | `power(120, MOD - 2, MOD)` |
| 4 | 24 | $41\,666\,667$ | $808\,333\,339\cdot5\bmod p$ |
| 3 | 6 | $166\,666\,668$ | $41\,666\,667\cdot4$ |
| 2 | 2 | $500\,000\,004$ | $166\,666\,668\cdot3$ |
| 1 | 1 | 1 | $500\,000\,004\cdot2=1\,000\,000\,008\equiv1$ |
| 0 | 1 | 1 | $1\cdot1$ |

Har bir qatorda `fact[i] * invFact[i]` $\equiv1$: masalan, $24\cdot41\,666\,667=1\,000\,000\,008\equiv1$. Endi $C_5^2$ so'rovini bajaramiz:

| Qadam | Hisob | Natija |
|---|---|---|
| 1 | `fact[5] * invFact[2] % MOD` $=120\cdot500\,000\,004\bmod p$ | 60 |
| 2 | `60 * invFact[3] % MOD` $=60\cdot166\,666\,668\bmod p$ | 10 |

Oraliq sonlar g'alati ko'rinsa ham, natija to'g'ri: $500\,000\,004$ ga ko'paytirish 2 ga bo'lishning, $166\,666\,668$ ga ko'paytirish esa 6 ga bo'lishning o'rnini bosdi. $120/2/6=10$.

## Murakkablik

Tayyorlov: `fact` uchun $10^6$ ta, `invFact` uchun yana $10^6$ ta ko'paytirish va bitta tez darajaga ko'tarish ($\log_2 p\approx30$ ta qadam). Har bir so'rov — ikkita ko'paytirish. Umumiy vaqt **$O(N+\log p+q)$**, ya'ni **$O(N+q)$**: bizning chegaralarda taxminan $2\cdot10^6+4\cdot10^5$ ta modulli ko'paytirish.

Xotira **$O(N)$**: ikkita massivda $1\,000\,001$ tadan `long long`, jami taxminan 16 MB. To'liq Paskal jadvali uchun kerak bo'ladigan $5\cdot10^{11}$ ta katak bilan solishtirib bo'lmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `MOD`, `fact`, `invFact` va `binom` asosiy dasturdagidek tayyor deb hisoblaymiz.

### Paskal uchburchagi bilan jadval

$n$ kichik bo'lsa (masalan, $n\le2000$), butun jadvalni qo'shish orqali to'ldirish mumkin:

```cpp
const int N = 2000;
vector<vector<long long>> c(N + 1, vector<long long>(N + 1, 0));
for (int i = 0; i <= N; i++) {
    c[i][0] = 1;
    for (int j = 1; j <= i; j++) c[i][j] = (c[i - 1][j - 1] + c[i - 1][j]) % MOD;
}
```

Vaqt $O(N^2)$ — taxminan $2\cdot10^6$ ta qo'shish, xotira $2001^2\cdot8$ bayt, ya'ni taxminan 32 MB. `j = i` da `c[i - 1][i]` noldan boshlangani uchun formula chetda ham to'g'ri ishlaydi.

> [!TIP]
> Paskal uchburchagi faqat qo'shishdan foydalanadi, shuning uchun modul tub bo'lmasa ham ishlaydi — masalan, javob $10^9$ ga bo'lgandagi qoldiq sifatida so'ralsa. Modulsiz aniq qiymatlar esa $n\le66$ gacha `long long` ga (taxminan $9{,}2\cdot10^{18}$ gacha) sig'adi: $C_{66}^{33}\approx7{,}2\cdot10^{18}$, lekin $C_{67}^{33}\approx1{,}4\cdot10^{19}$.

### Panjara yo'llari

$(0,0)$ nuqtadan $(a,b)$ ga har qadamda o'ngga ($x$ ga 1 qo'shiladi) yoki yuqoriga ($y$ ga 1 qo'shiladi) yuramiz. Har bir yo'l — $a$ ta `R` (o'ngga) va $b$ ta `U` (yuqoriga) harfidan iborat $a+b$ uzunlikdagi satr. `R` lar turadigan $a$ ta o'rinni tanlash yetarli, shuning uchun **panjara yo'llari (lattice paths)** soni $C_{a+b}^a$:

```cpp
long long paths = binom(a + b, a);
```

$(2,2)$ uchun 6 ta yo'l: `RRUU`, `RURU`, `RUUR`, `URRU`, `URUR`, `UURR`. Paskal qoidasi bu yerda ham ko'rinadi: $(a,b)$ ga kelish uchun oxirgi qadam yo $(a-1,b)$ dan, yo $(a,b-1)$ dan bo'ladi. Faqat `MAXN` kamida $a+b$ bo'lishi kerak. To'siqli panjaralar kursning keyingi qismida dinamik dasturlash bilan yechiladi.

### Yulduzchalar va tayoqchalar

$n$ ta bir xil konfetni $k$ ta bolaga necha usulda bo'lish mumkin (kimdir hech narsa olmasligi mumkin)? Konfetlarni yulduzcha, bolalar orasidagi chegaralarni $k-1$ ta tayoqcha bilan yozamiz: $n=5$, $k=3$ da `**|*|**` yozuvi $(2,1,2)$ taqsimotini bildiradi. Har bir taqsimotga aynan bitta yozuv mos keladi. $n+k-1$ ta o'rindan tayoqchalar uchun $k-1$ tasini tanlaymiz — bu **yulduzchalar va tayoqchalar (stars and bars)** usuli:

```cpp
long long anyAmount = binom(n + k - 1, k - 1);  // har bir bola >= 0 ta oladi
long long atLeastOne = binom(n - 1, k - 1);     // har bir bola >= 1 ta oladi
```

Ikkinchi holatda avval har bir bolaga bittadan beramiz va qolgan $n-k$ tasini bo'lamiz: $C_{n-k+k-1}^{k-1}=C_{n-1}^{k-1}$. $n=5$, $k=3$ uchun $C_7^2=21$ va $C_4^2=6$. Xuddi shu son $x_1+\dots+x_k=n$ tenglamaning manfiy bo'lmagan butun yechimlari sonidir.

## Ko'p uchraydigan xatolar

### $k>n$ ni tekshirmaslik

$C_3^5$ so'rovida `n - k` $=-2$ bo'ladi va `invFact[-2]` massivdan tashqariga murojaat qiladi. Dastur tasodifiy son chiqaradi yoki yiqiladi. `binom` ning birinchi qatori aynan shu holat uchun.

### Jadval o'lchamini noto'g'ri tanlash

`MAXN` so'rovdagi $n$ ga emas, `fact` ga beriladigan eng katta argumentga qarab tanlanadi. Panjara yo'llarida bu $a+b$, yulduzcha-tayoqchada $n+k-1$. $a,b\le10^6$ bo'lsa, jadval $2\cdot10^6$ gacha bo'lishi kerak.

### Faktoriallarni har bir so'rovda qayta hisoblash

Tayyorlovni so'rovlar sikli ichiga qo'ysangiz, ish $O(qN)$ bo'ladi: $2\cdot10^5\cdot10^6=2\cdot10^{11}$. Faktoriallar so'rovga bog'liq emas — ular `main` boshida bir marta hisoblanadi.

### Qoldiqlarni oddiy bo'lish

`fact[n] / (fact[k] * fact[n - k])` qoldiqlar uchun noto'g'ri: oldingi darsdagidek, $13!\bmod p$ ni $12!\bmod p$ ga bo'lish 13 bermaydi. Bo'lish o'rniga doim `invFact` ga ko'paytiring.

> [!WARNING]
> `fact[n] * invFact[k] * invFact[n - k] % MOD` yozuvida birinchi ko'paytma $10^{18}$ ga yaqin, ikkinchisi esa $10^{27}$ gacha yetadi va `long long` to'lib ketadi. Qoldiqni har bir ko'paytirishdan keyin oling: `fact[n] * invFact[k] % MOD * invFact[n - k] % MOD`.

## Xulosa

- $C_n^k$ — $n$ ta elementdan $k$ tasini tartibsiz tanlashlar soni, $C_n^k=\frac{n!}{k!(n-k)!}$, $k>n$ da 0; simmetriya $C_n^k=C_n^{n-k}$.
- Paskal qoidasi $C_n^k=C_{n-1}^{k-1}+C_{n-1}^k$: faqat qo'shish, $O(n^2)$, istalgan modulda ishlaydi.
- Tub $p$ va $n<p$ da: `fact`, keyin `invFact[N]` uchun Fermaning kichik teoremasi va `invFact[i-1] = invFact[i] * i` — tayyorlov $O(N+\log p)$, so'rov $O(1)$.
- Panjara yo'llari $C_{a+b}^a$, yulduzchalar va tayoqchalar $C_{n+k-1}^{k-1}$.

**Qachon kerak?** Masalada "$n$ tadan $k$ tasini tanlash", "nechta yo'l", "nechta taqsimot" so'ralsa va javob $10^9+7$ bo'yicha kerak bo'lsa, ayniqsa so'rovlar ko'p bo'lganda. Keyingi bo'limda graflar bilan tanishamiz va ularning uchlari hamda qirralarini xotirada qanday saqlashni ko'ramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Binomial koeffitsiyent | Binomial coefficient | $C_n^k$ — $n$ ta elementdan $k$ tasini tartibsiz tanlashlar soni. |
| Paskal uchburchagi | Pascal's triangle | $C_n^k=C_{n-1}^{k-1}+C_{n-1}^k$ qoidasi bilan to'ldirilgan jadval. |
| Teskari faktorial | Inverse factorial | $i!$ ning modul bo'yicha teskarisi, `invFact[i]`. |
| Panjara yo'li | Lattice path | Panjarada faqat o'ngga va yuqoriga yuradigan yo'l. |
| Yulduzchalar va tayoqchalar | Stars and bars | Bir xil narsalarni guruhlarga bo'lishlar sonini $C_{n+k-1}^{k-1}$ deb topish usuli. |

### O'zingizni tekshiring

1. Paskal uchburchagining $n=7$ qatorini yozing. Simmetriyadan foydalanib, $C_7^4$ ni toping.
2. Nega `invFact` massivi katta indeksdan kichigiga qarab to'ldiriladi? Qaysi tenglik ishlatiladi?
3. $(0,0)$ dan $(3,4)$ ga faqat o'ngga va yuqoriga yurib nechta yo'l bilan borish mumkin?
4. 10 ta bir xil konfetni 4 bolaga necha usulda bo'lish mumkin? Har bir bola kamida bitta olishi kerak bo'lsa-chi?
5. $n\le2000$ va javob $10^9$ (tub emas) bo'yicha so'ralsa, qaysi usulni tanlaysiz va nega?

<details>
<summary>Javoblarni ko'rish</summary>

1. $1,7,21,35,35,21,7,1$. $C_7^4=C_7^3=35$.
2. Faqat `invFact[MAXN]` Ferma bilan topiladi. Keyin $\frac{1}{(i-1)!}=i\cdot\frac{1}{i!}$ tengligi bo'yicha `invFact[i-1] = invFact[i] * i` — har bir qadamda yuqoridagi qiymat kerak.
3. $C_7^3=35$: yettita qadamdan qaysi uchtasi o'ngga ekanini tanlaymiz.
4. $C_{13}^3=286$; kamida bittadan bo'lsa, $C_9^3=84$.
5. Paskal uchburchagini: u faqat qo'shishdan foydalanadi, $10^9$ bo'yicha esa modul bo'yicha teskari son hamma vaqt mavjud emas. $O(n^2)$ — taxminan $2\cdot10^6$ ta amal.

</details>
