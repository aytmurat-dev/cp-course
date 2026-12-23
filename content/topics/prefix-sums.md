---
summary: "Massivning istalgan oralig'idagi yig'indini oldindan tayyorlangan prefiks yig'indilar orqali O(1) da topish."
prerequisites: [brute-force, frequency-array]
---

## Kirish

Do'kon har kungi daromadini daftarga yozib boradi. Rahbar so'raydi: "2-kundan 5-kungacha qancha ishladik?" Keyin: "Birinchi kundan oxirgi kungacha-chi?" Har safar kerakli kunlarni boshidan qo'shib chiqish mumkin. Lekin savollar minglab bo'lsa, bir xil sonlar qayta-qayta qo'shiladi.

Bu darsda daftarni bir marta tayyorlab, istalgan oraliq yig'indisini bitta ayirish bilan topishni o'rganasiz.

## Muammo

$n$ ta butun sondan iborat $a_1,a_2,\dots,a_n$ massiv berilgan. Keyin $q$ ta so'rov keladi. Har birida $l$ va $r$ beriladi, $a_l+a_{l+1}+\dots+a_r$ yig'indisini chiqarish kerak. Massivning $l$-elementdan $r$-elementgacha bo'lgan uzluksiz qismi **oraliq (range)** deyiladi. So'rovlar davomida massiv o'zgarmaydi.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $n$ ta son, keyingi $q$ ta qatorda $l$ va $r$.
- **Chiqish:** har bir so'rovga alohida qatorda oraliq yig'indisi.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $|a_i|\le10^9$, $1\le l\le r\le n$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 3
3 -1 4 1 5 9
2 5
1 6
4 4
```

Chiqish:

```text
9
21
1
```

Birinchi so'rov: $-1+4+1+5=9$. Ikkinchisi — butun massiv yig'indisi. Uchinchisi — bitta element, $a_4=1$.

Eng sodda usul — har bir so'rovda oraliqni sikl bilan qo'shish:

```cpp
long long sum = 0;
for (int i = l; i <= r; i++) sum += a[i];
```

Eng yomon holatda har bir so'rov butun massivni so'raydi. Shunda jami $nq=200\,000\cdot200\,000=4\cdot10^{10}$ ta qo'shish bo'ladi va bu 2 soniyaga sig'maydi.

Vaqt qayerga ketyapti? $(1,6)$ so'rovi $-1+4+1+5$ ni yana qo'shib chiqadi, holbuki $(2,5)$ so'rovida shu ish bajarilgan edi. Sodda usul oldingi qo'shishlardan hech narsa saqlab qolmaydi.

## G'oya

### Shu kungacha jami

Namunani do'kon daftari deb o'ylaymiz: $a_1,a_2,\dots$ — 1-kun, 2-kun va keyingi kunlar daromadi. 2-kuni do'kon zarar ko'rgan, shuning uchun $-1$. Daftarga yana bir qator qo'shamiz: shu kungacha **jami** qancha ishlangan. Ish boshlanmasdan oldin jami 0.

| Kun | $0$ | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ |
|---|---|---|---|---|---|---|---|
| $a_i$ | | $3$ | $-1$ | $4$ | $1$ | $5$ | $9$ |
| Jami | $0$ | $3$ | $2$ | $6$ | $7$ | $12$ | $21$ |

"Jami" qatorini chapdan o'ngga to'ldiramiz: kechagi jamiga bugungi daromadni qo'shamiz. 1-kun: $0+3=3$. 2-kun: $3+(-1)=2$. 3-kun: $2+4=6$. Shu tarzda 6-kungacha boramiz. Har bir katak — bitta qo'shish, oxirgi katakdagi 21 esa butun massiv yig'indisi.

Endi $(2,5)$ so'roviga javob beramiz. 5-kungacha jami — 12. Lekin uning ichida bizga keraksiz 1-kun ham bor. 1-kungacha jami — 3, uni ayiramiz. Quyida ■ — shu yig'indiga kirgan kun:

| Jami | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ |
|---|---|---|---|---|---|---|
| $12$ | ■ | ■ | ■ | ■ | ■ | |
| $3$ | ■ | | | | | |
| $9$ | | ■ | ■ | ■ | ■ | |

Oxirgi qator — birinchi ikkitasining farqi: 1-kun qisqarib ketdi, kerakli 2–5-kunlar qoldi. Javob $12-3=9$. To'rtta sonni qo'shish o'rniga bitta ayirish bajardik.

Yana bir savol: 3- va 4-kunlarda qancha ishladik? 4-kungacha jami 7, 2-kungacha jami 2. Farqi $7-2=5$, haqiqatan ham $4+1=5$. Oraliq qancha uzun bo'lmasin, ish miqdori bir xil: ikkita katakni o'qish va bitta ayirish.

**Oraliq yig'indisi — ikkita "jami"ning farqi: o'ng chegaragacha jamidan chap chegaradan oldingi jamini ayiramiz.**

### Prefiks yig'indi

Massivning boshidan boshlanadigan qismi **prefiks (prefix)** deyiladi. Birinchi $i$ ta element yig'indisi esa **prefiks yig'indi (prefix sum)** deyiladi. Uni $p_i$ deb belgilaymiz, kodda bu `p[i]`. Bu daftardagi "Jami" qatorining o'zi: $p_1=3$, $p_5=12$.

1. $p_0=0$ deb olamiz.
2. Har bir $i=1,\dots,n$ uchun $p_i=p_{i-1}+a_i$ ni hisoblaymiz.
3. Har bir $(l,r)$ so'roviga $p_r-p_{l-1}$ ni chiqaramiz.

$$
a_l+a_{l+1}+\dots+a_r=p_r-p_{l-1}
$$

Masalan, $(4,4)$ so'rovida $p_4-p_3=7-6=1$.

> [!NOTE]
> To'xtang va o'ylang: $(1,6)$ so'rovida $p_6$ dan nimani ayiramiz? $p_0$ katagi bo'lmaganida nima qilishga to'g'ri kelardi?

<details>
<summary>Javobni ko'rish</summary>

$l=1$, demak $p_{l-1}=p_0=0$ ayiriladi: $21-0=21$. $p_0$ bo'lmasa, $l=1$ holatini alohida `if` bilan tekshirish kerak bo'lardi.

</details>

$p_0=0$ tufayli formula hamma so'rovda bir xil ishlaydi.

### Nega bu to'g'ri?

$p_5$ — birinchi beshta element yig'indisi. Uni ikki qismga ajratamiz: $(3)+(-1+4+1+5)$. Birinchi qavs aynan $p_1$. Uni ayirsak, faqat ikkinchi qavs, ya'ni so'ralgan oraliq qoladi.

Har qanday $l$ va $r$ da shunday bo'ladi: $p_r$ ning boshidagi $l-1$ ta element doim $p_{l-1}$ ni beradi. Manfiy sonlar ham xalaqit bermaydi, chunki biz faqat qo'shib-ayirdik.

## Amalga oshirish

Daftardagi "Jami" qatori kodda — `p` massivi, kunlik daromad esa — `value`.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;

    // p[i] — birinchi i ta element yig'indisi, p[0] = 0.
    vector<long long> p(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long value;
        cin >> value;
        p[i] = p[i - 1] + value;
    }

    // Har bir so'rov — bitta ayirish.
    for (int i = 0; i < q; i++) {
        int l, r;
        cin >> l >> r;
        cout << p[r] - p[l - 1] << '\n';
    }

    return 0;
}
```

- Massivning o'zini saqlamaymiz: so'rovlarga `p` yetadi.
- `p` da $n+1$ ta katak bor: bittasi `p[0]` uchun.
- `long long` shart. Yig'indi $2\cdot10^5\cdot10^9=2\cdot10^{14}$ gacha yetadi, `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi.

> [!TIP] Massiv 0 dan boshlansa
> `a[0]`, …, `a[n-1]` uchun `p[i + 1] = p[i] + a[i]` deb to'ldiring. `a[l]` dan `a[r]` gacha yig'indi `p[r + 1] - p[l]` bo'ladi. `p[i]` ning ma'nosi o'zgarmadi: birinchi `i` ta element yig'indisi.

## Misol

Endi $n=5$, $a=[5,-5,2,0,-3]$ bo'lsin. Bu safar yig'indi nol ham, manfiy ham bo'ladi. Avval `p` ni to'ldiramiz, `p[0] = 0`:

| `i` | `value` | `p[i]` | Harakat |
|---|---|---|---|
| 1 | $5$ | $5$ | $0+5$ |
| 2 | $-5$ | $0$ | $5+(-5)$ |
| 3 | $2$ | $2$ | $0+2$ |
| 4 | $0$ | $2$ | $2+0$ |
| 5 | $-3$ | ? | ? |

Keyin uchta so'rovga javob beramiz. "Harakat" ustunida `p[r]` dan `p[l - 1]` ayirilgan:

| № | `l` | `r` | Javob | Harakat |
|---|---|---|---|---|
| 1 | 1 | 2 | $0$ | $0-0$ |
| 2 | 4 | 4 | $0$ | $2-2$ |
| 3 | 3 | 5 | ? | ? |

Birinchi so'rovda nol chiqishi xato emas: $5+(-5)=0$. Ikkinchi so'rovda $l=r$, shuning uchun javob $a_4$ ning o'zi.

Ikkala jadvalning oxirgi qatorini o'zingiz to'ldiring. Uchinchi so'rovda `p` ning qaysi ikki katagi kerak?

<details>
<summary>Tekshirish</summary>

`p[5] = 2 + (-3) = -1`. Uchinchi so'rov: `p[5] - p[2] = -1 - 0 = -1`. Qo'lda qo'shsak ham shu chiqadi: $2+0+(-3)=-1$.

</details>

## Murakkablik

`p` ni to'ldirish — $n$ ta qo'shish, har bir so'rov — bitta ayirish. Umumiy vaqt **$O(n+q)$**. Eng katta cheklovda bu $4\cdot10^5$ ta amal, sodda usulda esa $4\cdot10^{10}$ ta edi — 100 000 baravar ko'p.

Xotira $O(n)$: 200 001 ta `long long` taxminan 1,6 MB.

Bir marta ishlab, natijani saqlab qo'ydik, keyin har bir so'rov arzon bo'ldi. Bu g'oya **oldindan hisoblash (precomputation)** deyiladi. "Chastota massivi" darsida ham shunday qilgan edik.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `n` va massiv `a` (1 dan indekslangan) yoki satr `s` (0 dan indekslangan) allaqachon o'qilgan.

### Shartga mos elementlarni sanash

"Har bir so'rovda $l$ dan $r$ gacha nechta juft son borligini ayting."

Juft sonni 1 ga, toq sonni 0 ga almashtiramiz. Shunda oraliqdagi yig'indi — juft sonlar soni:

```cpp
vector<int> even(n + 1, 0);
for (int i = 1; i <= n; i++) {
    even[i] = even[i - 1];
    if (a[i] % 2 == 0) even[i]++;
}
// Javob: even[r] - even[l - 1]
```

Sanoq $n$ dan oshmaydi, shuning uchun `int` yetadi.

### Satrda harf sonini so'rash

"Har bir so'rovda `s[l]` dan `s[r]` gacha `ch` harfi necha marta uchrashini ayting."

Har bir harfga alohida prefiks sanoq tuzamiz — jami 26 ta.

> [!NOTE] C++ eslatma: `vector<vector<int>>`
> Bu — ichida `vector` lar turgan `vector`, ya'ni jadval. `cnt[c][i]` — `c`-qatorning `i`-katagi. Quyidagi e'lon 26 ta qator yaratadi, har birida $n+1$ ta nol bor.

```cpp
vector<vector<int>> cnt(26, vector<int>(n + 1, 0));
for (int i = 0; i < n; i++) {
    for (int c = 0; c < 26; c++) cnt[c][i + 1] = cnt[c][i];
    cnt[s[i] - 'a'][i + 1]++;
}
// Javob: cnt[ch - 'a'][r + 1] - cnt[ch - 'a'][l]
```

Tayyorlash $26n$ ta amal, har bir so'rov esa $O(1)$.

### Yig'indisi $k$ ga teng oraliqlar soni

"Massivda yig'indisi aynan $k$ ga teng nechta oraliq bor?"

Bu yerda so'rovlar yo'q, prefiks yig'indi — yechimning bir qadami. Bizga $p_r-p_{l-1}=k$, ya'ni $p_{l-1}=p_r-k$ kerak. Demak, har bir $r$ uchun oldingi prefikslar orasida $p_r-k$ necha marta uchraganini bilish yetadi. Buni `map` dagi chastota aytadi:

```cpp
map<long long, int> seen;  // prefiks yig'indi -> necha marta uchradi
seen[0] = 1;               // p[0] ham prefiks
long long prefix = 0, answer = 0;
for (int r = 1; r <= n; r++) {
    prefix += a[r];        // endi prefix = p[r]
    if (seen.count(prefix - k)) answer += seen[prefix - k];
    seen[prefix]++;        // keyingi r lar uchun
}
```

$a=[1,2,3]$, $k=3$ da prefikslar $0,1,3,6$. Farqi 3 bo'lgan juftlar: $3-0$ va $6-3$. Javob 2: $1+2$ va $3$ ning o'zi. Vaqt $O(n\log n)$.

## Ko'p uchraydigan xatolar

### $l-1$ o'rniga $l$ ni ayirish

`p[r] - p[l]` yozilsa, `a[l]` ham ayirilib ketadi. Qarshi misol: $a=[7]$, so'rov $(1,1)$ — 7 o'rniga 0 chiqadi. Tuzatish: `p[r] - p[l - 1]`. Formulani doim $l=r$ holatida tekshiring.

### `p[0]` ga birinchi elementni yozish

`p[0] = a[0]` deb boshlansa, 0 dan boshlanadigan massivda ham `p[r] - p[l - 1]` hisoblanadi. $a=[4,6]$, $l=0$, $r=1$ so'rovida dastur `p[-1]` ni o'qiydi, ya'ni massivdan chiqadi. Tuzatish: $n+1$ ta katak va `p[0] = 0`.

### `seen[0] = 1` ni unutish

Shunda massiv boshidan boshlanadigan oraliqlar sanalmaydi. Qarshi misol: $a=[3]$, $k=3$ — 1 o'rniga 0 chiqadi. Tuzatish: sikldan oldin `seen[0] = 1`.

### Yig'indini `int` da saqlash

> [!WARNING]
> `vector<int> p` kichik testlarda to'g'ri ishlaydi, shuning uchun xato ko'rinmaydi. Qarshi misol: $a=[10^9,10^9,10^9]$, so'rov $(1,3)$. Javob $3\cdot10^9$, lekin to'lib ketish sababli odatda $-1294967296$ chiqadi. Tuzatish: turni elementga emas, eng katta yig'indiga qarab tanlang — bu yerda `long long`.

## Xulosa

- `p[0] = 0`, `p[i] = p[i - 1] + a[i]`: prefiks yig'indilar bitta siklda tayyor bo'ladi.
- $(l,r)$ oraliq yig'indisi — `p[r] - p[l - 1]`, har bir so'rov $O(1)$.
- `p` da $n+1$ ta katak bo'lsin, turi eng katta yig'indiga sig'sin.
- Elementlarni 0 va 1 ga almashtirsak, yig'indi sanoqqa aylanadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "$l$ dan $r$ gacha yig'indi", so'rovlar ko'p, massiv o'zgarmaydi | prefiks yig'indi: $p_r-p_{l-1}$ |
| "oraliqda nechta … bor" | 0 va 1 lardan prefiks yig'indi |
| satr va "oraliqda harf necha marta uchraydi" | har bir harfga alohida prefiks sanoq |
| "yig'indisi $k$ ga teng oraliqlar soni" | prefikslar chastotasi, `map` bilan |
| $n,q\le2\cdot10^5$, ichki sikl har safar $l$ dan $r$ gacha yuradi | ichki siklni ikki prefiks farqiga almashtiring |

**Ishlamaydi:**

- Oraliqdagi eng katta element so'ralsa. Yig'indidan keraksiz qismni ayirish mumkin, maksimumdan esa yo'q. $[5,1,2]$ va $[5,2,1]$ da "shu yergacha eng katta" qatori bir xil: $5,5,5$. Lekin $(3,3)$ so'roviga javoblar 2 va 1.
- So'rovlar orasida massiv o'zgarsa. $a_i$ o'zgarsa, $p_i$ dan $p_n$ gacha hammasi eskiradi.

Ikkala holat uchun ham kursning keyingi qismlaridagi ma'lumot tuzilmalari kerak.

**Adashtirmang:** "Chastota massivi" qiymat *butun* massivda necha marta uchrashini aytadi, prefiks sanoq esa — *tanlangan oraliqda*.

Keyingi darsda teskari masalani ko'ramiz: oraliqdagi hamma elementga son qo'shish amallarini tez bajaramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Oraliq | Range, subarray | Massivning $l$-elementdan $r$-elementgacha uzluksiz qismi. |
| Prefiks | Prefix | Massivning boshidan boshlanadigan qismi. |
| Prefiks yig'indi | Prefix sum | Birinchi $i$ ta element yig'indisi $p_i$. |
| Oraliq yig'indisi so'rovi | Range sum query | $l$ dan $r$ gacha elementlar yig'indisini so'rash. |
| Oldindan hisoblash | Precomputation | So'rovlarni tez bajarish uchun ma'lumotni avvaldan tayyorlab qo'yish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $a=[2,7,1,8,2,8]$ uchun `p` ni yozing va $(3,5)$ so'roviga javob bering.
2. Xato qayerda? Massiv 0 dan indekslangan, `p[i + 1] = p[i] + a[i]`. Dastur `a[l]` dan `a[r]` gacha yig'indini `p[r] - p[l]` deb chiqaradi.
3. Bu yerda shu usul ishlaydimi? $n,q\le2\cdot10^5$, har bir so'rovda "$l$ dan $r$ gacha nechta son 10 dan katta?" Har bir so'rovda 10 o'rniga boshqa $x$ berilsa-chi?
4. $a=[1,-1,1]$ da yig'indisi 1 ga teng nechta oraliq bor? Prefikslar orqali sanang.

<details>
<summary>Javoblarni ko'rish</summary>

1. $p=[0,2,9,10,18,20,28]$. Javob: $p_5-p_2=20-9=11$.
2. Oxirgi element `a[r]` tushib qoladi. $a=[4,6]$, $l=0$, $r=1$ da 10 o'rniga 4 chiqadi. To'g'risi: `p[r + 1] - p[l]`.
3. 10 uchun ishlaydi: 10 dan katta sonni 1 ga, qolganini 0 ga almashtiramiz. $x$ har safar boshqa bo'lsa, ishlamaydi: 0 va 1 lar $x$ ga bog'liq, `p` ni har bir so'rovda qayta tuzish kerak bo'ladi.
4. Uchta. Prefikslar $0,1,0,1$. $r=1$ da oldin bitta 0 bor, $r=3$ da esa ikkita 0 bor: $1+2=3$.

</details>
