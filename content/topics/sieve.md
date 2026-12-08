---
summary: "n gacha barcha tub sonlarni O(n log log n) da topish va oraliqdagi tub sonlar sonini prefikslar bilan O(1) da aytish."
prerequisites: [primes]
---

## Kirish

Miloddan avvalgi III asrda Iskandariyada yashagan yunon olimi Eratosfen tub sonlarni topishning juda sodda usulini taklif qilgan. Sonlarni qatorasiga yozing. 2 ni qoldirib, uning hamma karralilarini o'chiring. Keyin o'chmagan birinchi son — 3 — ni qoldirib, uning karralilarini o'chiring va hokazo. Murakkab sonlar xuddi g'alvirdan o'tgan undek "to'kilib ketadi", tub sonlar esa g'alvirda qoladi. Bu darsda shu usul bilan $10^7$ gacha bo'lgan barcha tub sonlarni soniyaning o'ndan bir qismida topishni va "oraliqda nechta tub son bor?" degan savolga bir zumda javob berishni o'rganasiz.

## Muammo

$n$ soni va $q$ ta so'rov berilgan. Har bir so'rovda $l$ va $r$ uchun $[l,r]$ oraliqdagi tub sonlar sonini chiqaring.

- **Kirish:** birinchi qatorda $n$ va $q$, keyingi $q$ ta qatorda $l$ va $r$.
- **Chiqish:** har bir so'rovga alohida qatorda $[l,r]$ dagi tub sonlar soni.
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

$[1,10]$ da 2, 3, 5, 7 bor. $[10,30]$ da 11, 13, 17, 19, 23, 29. 14, 15, 16 — hammasi murakkab. 2 esa tub.

Eng sodda usul — har bir so'rovda $l$ dan $r$ gacha har bir sonni "Tub sonlar" darsidagi `isPrime` bilan tekshirish. Bu ikki sababga ko'ra sekin. Birinchidan, $2$ dan $10^7$ gacha hamma sonni bir marta tekshirishning o'zi $1\,746\,210\,133\approx1{,}75\cdot10^9$ ta bo'lishni oladi — biz o'lchaganda bu 6 soniya ishladi. Ikkinchidan, tublik jadvali tayyor bo'lsa ham, har bir so'rovda oraliqni ko'rib chiqish $2\cdot10^5\cdot10^7=2\cdot10^{12}$ ta amal. Ikkinchi muammoni "Prefiks yig'indi" darsidagi g'oya hal qiladi, birinchisini esa g'alvir.

## G'oya

### Karralilarni o'chiramiz

2 dan 30 gacha sonlarni yozib, Eratosfen usulini qo'llaymiz. 2 tub, demak 4, 6, 8, …, 30 murakkab — ularni o'chiramiz. O'chmagan keyingi son 3: undan kichik hech bir tub son uni bo'lmaydi, shuning uchun u tub. 3 ning karralilarini o'chiramiz. 4 o'chirilgan — o'tkazib yuboramiz. 5 tub, uning karralilarini o'chiramiz. Oxirida 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 qoladi.

Bu usul **Eratosfen g'alviri (sieve of Eratosthenes)** deyiladi. Kodda har bir $x$ uchun `isPrime[x]` belgisini saqlaymiz: boshida hammasi `true`, faqat 0 va 1 `false`. Har bir tub $p$ uchun uning karralilarini `false` qilamiz. "Tub sonlar" darsidagi usuldan asosiy farqi: bu yerda bo'lish amali umuman yo'q, faqat massiv bo'ylab $p$ qadam bilan yuramiz.

### $p^2$ dan boshlash va $\sqrt n$ da to'xtash

$p$ ning $k\cdot p$ karralisini olaylik, bunda $2\le k<p$. $k$ ning biror tub bo'luvchisi $q\le k<p$ bor, demak $k\cdot p$ soni $q$ ning karralisi va u $q$ ishlanganda allaqachon o'chirilgan. Shuning uchun ichki siklni $p\cdot p$ dan boshlaymiz.

Bundan ikkinchi tejash kelib chiqadi: $p\cdot p>n$ bo'lsa, ichki sikl bitta ham sonni o'chirmaydi. Demak, tashqi siklni $p\cdot p\le n$ bo'lguncha aylantirish yetarli.

1. `isPrime[0..n]` ni `true` qilamiz, `isPrime[0]` va `isPrime[1]` ni `false`.
2. $p=2,3,\dots$ uchun, $p\cdot p\le n$ ekan: `isPrime[p]` rost bo'lsa, $j=p^2,\,p^2+p,\,p^2+2p,\dots\le n$ uchun `isPrime[j] = false`.

> [!NOTE]
> To'xtang va o'ylang: $n=30$ da tashqi sikl qaysi $p$ larda ishlaydi? 7 ning karralilari 14, 21, 28 ni kim o'chiradi?

$p\cdot p\le30$ bo'lgani uchun $p=2,3,4,5$; ulardan 4 o'tkazib yuboriladi. 7 ishlanmaydi, lekin kerak ham emas: 14 va 28 ni 2, 21 ni esa 3 o'chiradi. 7 ning o'zi o'chirilmagan bo'lib qoladi, ya'ni tub.

### Oraliqdagi tub sonlar soni

"Prefiks yig'indi" darsidagi "Shartga mos elementlarni sanash" variantini eslang: har bir $x$ ni tub bo'lsa 1 ga, aks holda 0 ga almashtiramiz va prefiks yig'indi olamiz. $cnt_i$ — 1 dan $i$ gacha tub sonlar soni:

$$
cnt_i=cnt_{i-1}+[\,i\text{ tub}\,],\qquad cnt_0=0,\qquad \text{javob}=cnt_r-cnt_{l-1}.
$$

$cnt_n$ ni odatda $\pi(n)$ deb belgilashadi va **tub sonlarni sanash funksiyasi (prime-counting function)** deyishadi: masalan, $\pi(30)=10$, $\pi(10^7)=664\,579$.

### Nega bu to'g'ri?

Tub son hech qachon o'chirilmaydi: o'chirilgan har bir $j=p\cdot k$ da $k\ge p\ge2$, demak $j$ ning $1<p<j$ bo'luvchisi bor va u murakkab.

Har bir murakkab $x\le n$ o'chiriladi. $p$ — uning eng kichik tub bo'luvchisi bo'lsin. U holda $x=p\cdot k$ va $k$ ning barcha tub bo'luvchilari $p$ dan kichik emas, ya'ni $k\ge p$. Demak, $x\ge p^2$ va $p\le\sqrt n$. Tashqi sikl $p$ ga yetganda `isPrime[p]` hali rost (tub son o'chirilmaydi), ichki sikl $p^2$ dan $p$ qadam bilan yurib, $x$ ga albatta tushadi.

Tezlik. Tub $p$ uchun ichki sikl taxminan $n/p$ marta aylanadi. $\dfrac n2+\dfrac n3+\dfrac n5+\dots$ yig'indisi $n\ln\ln n$ ga yaqin ekanini matematiklar isbotlagan; biz uni isbotsiz qabul qilamiz. $\ln\ln n$ juda sekin o'sadi: $n=10^7$ da u $2{,}8$ ga yaqin.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;

    // isPrime[x] — x tubmi? Boshida hammasi "ha", 0 va 1 bundan mustasno.
    vector<bool> isPrime(n + 1, true);
    isPrime[0] = false;
    isPrime[1] = false;
    for (int p = 2; p * p <= n; p++) {
        if (!isPrime[p]) continue;             // p murakkab — o'tkazamiz
        for (int j = p * p; j <= n; j += p) {
            isPrime[j] = false;                // p ning karralisi murakkab
        }
    }

    // cnt[i] — 1 dan i gacha tub sonlar soni.
    vector<int> cnt(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cnt[i] = cnt[i - 1] + (isPrime[i] ? 1 : 0);
    }

    for (int i = 0; i < q; i++) {
        int l, r;
        cin >> l >> r;
        cout << cnt[r] - cnt[l - 1] << '\n';
    }
    return 0;
}
```

- Indeks — sonning o'zi: `isPrime[x]` $x$ haqida, `cnt` esa 1-indeksli, `cnt[0] = 0`. Shuning uchun ikkala massiv $n+1$ uzunlikda.
- `p * p` `int` da xavfsiz: tashqi sikl $p=3163$ da to'xtaydi va $3163^2=10\,004\,569$ — `int` chegarasidan ($\approx2{,}1\cdot10^9$) ancha kichik. `j` ham $n+p$ dan oshmaydi.
- `vector<bool>` har bir qiymatni 1 bitda saqlaydi: $10^7$ katak atigi 1,25 MB.
- `cnt` uchun `int` yetadi: tub sonlar soni $664\,579$ dan oshmaydi.
- $n=1$ da tashqi sikl ishlamaydi, barcha javoblar 0.

## Misol

$n=30$ uchun g'alvirni kuzatamiz:

| $p$ | `isPrime[p]` | Ichki siklda o'tilgan $j$ lar | Yangi o'chganlar |
|---|---|---|---|
| 2 | rost | 4, 6, 8, …, 28, 30 (14 ta) | hammasi, 14 ta |
| 3 | rost | 9, 12, 15, 18, 21, 24, 27, 30 | 9, 15, 21, 27 |
| 4 | yolg'on | — (o'tkaziladi) | — |
| 5 | rost | 25, 30 | 25 |
| 6 | $36>30$ | sikl tugadi | — |

Ichki sikl jami $14+8+2=24$ marta ishladi va $14+4+1=19$ ta murakkab sonni o'chirdi. 2 dan 30 gacha 29 ta son bor, demak $29-19=10$ ta tub son qoladi. 12, 18, 24 ikki marta, 30 esa uch marta o'tildi — g'alvirdagi ortiqcha ish shu.

Prefiks massivi faqat tub sonlarda o'sadi:

| $x$ | 2 | 3 | 5 | 7 | 11 | 13 | 17 | 19 | 23 | 29 |
|---|---|---|---|---|---|---|---|---|---|---|
| `cnt[x]` | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |

Ular orasida qiymat o'zgarmaydi: `cnt[9] = cnt[7] = 4`, `cnt[16] = cnt[13] = 6`, `cnt[30] = cnt[29] = 10`. So'rovlar:

- $(1,10)$: $cnt_{10}-cnt_0=4-0=4$.
- $(10,30)$: $cnt_{30}-cnt_9=10-4=6$.
- $(14,16)$: $cnt_{16}-cnt_{13}=6-6=0$.
- $(2,2)$: $cnt_2-cnt_1=1-0=1$.

## Murakkablik

G'alvir **$O(n\log\log n)$**, prefikslar $O(n)$, so'rovlar $O(q)$. Jami **$O(n\log\log n+q)$**. $n=10^7$ da tashqi sikl $p=2,\dots,3162$ ni ko'radi, ulardan 446 tasi tub. Ichki sikl aniq $22\,850\,051\approx2{,}3\cdot10^7$ marta ishlaydi ($n\ln\ln n\approx2{,}8\cdot10^7$ bahosiga mos). Bunga $10^7$ ta prefiks qo'shish va $2\cdot10^5$ ta so'rov qo'shiladi. Bizning kompyuterda eng katta test 0,2 soniyadan kam vaqtda ishladi — 1,75 milliard bo'lishli 6 soniyalik usuldan o'nlab barobar tez.

Xotira $O(n)$: `isPrime` 1,25 MB, `cnt` esa $10^7+1$ ta `int`, ya'ni taxminan 40 MB. G'alvir massivining turi xotirani ham, tezlikni ham o'zgartiradi ($n=10^7$, `g++ -O2`, bizning o'lchovlar):

| Tur | Bitta katak | $10^7$ katak | G'alvir vaqti |
|---|---|---|---|
| `vector<bool>` | 1 bit | 1,25 MB | ≈ 80 ms |
| `vector<char>` | 1 bayt | 10 MB | ≈ 50 ms |
| `vector<int>` | 4 bayt | 40 MB | ≈ 95 ms |

> [!TIP]
> `vector<bool>` bitlarni zich joylaydi, shuning uchun 8 marta kam xotira oladi, lekin har bir murojaat qo'shimcha bit amallarini talab qiladi. Xotira tig'iz bo'lsa (masalan, $n=10^8$ da `vector<int>` 400 MB oladi), `vector<bool>` ni tanlang; aks holda `vector<char>` biroz tezroq. Aniq vaqt muhitga bog'liq.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Birinchi ikkitasida `n` o'qilgan, birinchisida esa asosiy koddagi `isPrime` g'alviri ham tayyor deb hisoblaymiz.

### Tub sonlar ro'yxati

Ko'p masalalarda tub sonlarning o'zi kerak: "$k$-tub son", "ikki qo'shni tub son orasidagi eng katta masofa" va hokazo.

```cpp
vector<int> primes;
for (int x = 2; x <= n; x++) {
    if (isPrime[x]) primes.push_back(x);
}
// primes[k - 1] — k-tub son
```

$n=30$ da `primes` $=[2,3,5,7,11,13,17,19,23,29]$, `primes[4] = 11` — beshinchi tub son. $n=10^7$ da ro'yxatda $664\,579$ ta son, taxminan 2,7 MB.

### Turli tub bo'luvchilar soni

G'alvir faqat "tub yoki murakkab" degan savolga emas, har bir son haqida boshqa ma'lumotga ham javob beradi. Masalan, `omega[x]` — $x$ ning turli tub bo'luvchilari soni. Har bir tub $p$ ning **barcha** karralilariga bittadan qo'shamiz:

```cpp
vector<int> omega(n + 1, 0);
for (int p = 2; p <= n; p++) {
    if (omega[p] != 0) continue;       // kichikroq tub son p ni bo'ladi: p murakkab
    for (int j = p; j <= n; j += p) omega[j]++;
}
```

`omega[p] == 0` bo'lsa, $p$ undan kichik hech bir tub songa bo'linmaydi, demak $p$ tub. Bu yerda $p$ ning o'zi va $2p,3p,\dots$ ham sanalishi kerak, shuning uchun $p^2$ dan emas, $p$ dan boshlaymiz va tashqi sikl $n$ gacha boradi. Natija: `omega[360] = 3`, `omega[16] = 1`. 1 dan 30 gacha aynan ikki xil tub bo'luvchisi bor sonlar 12 ta: 6, 10, 12, 14, 15, 18, 20, 21, 22, 24, 26, 28. $n=10^7$ da ichki sikl $30\,130\,317\approx3\cdot10^7$ marta aylanadi, vaqt $O(n\log\log n)$.

### Segmentli g'alvir

Masala: $1\le L\le R\le10^{12}$, $R-L\le10^6$. $[L,R]$ dagi tub sonlarni toping. $10^{12}$ gacha g'alvir qurib bo'lmaydi. Har bir sonni sinab bo'lish ham sekin: masalan, $[10^{12}-10^6,\;10^{12}]$ dagi $36\,400$ ta tub sonning har biri uchun $10^6$ ga yaqin bo'lish, jami $3{,}6\cdot10^{10}$ amal kerak. Lekin "Nega bu to'g'ri?" dagi mulohaza bo'yicha $[L,R]$ dagi murakkab sonni $\sqrt R\le10^6$ dan oshmaydigan tub son o'chiradi. Demak, ikki bosqich yetarli: avval $10^6$ gacha oddiy g'alvir bilan `primes` ro'yxatini (`long long` turida) olamiz, keyin faqat $[L,R]$ oralig'ini g'alvirlaymiz. Bu **segmentli g'alvir (segmented sieve)** deyiladi. Oraliqdagi $x$ soni `seg[x - L]` katakka mos keladi:

```cpp
// L, R (long long) o'qilgan; primes — 10^6 gacha tub sonlar.
vector<bool> seg(R - L + 1, true);         // seg[x - L] — x tubmi?
for (long long p : primes) {
    if (p * p > R) break;
    // L dan kichik bo'lmagan birinchi karrali, lekin p*p dan oldin emas
    long long start = max(p * p, (L + p - 1) / p * p);
    for (long long j = start; j <= R; j += p) seg[j - L] = false;
}
if (L == 1) seg[0] = false;                // 1 tub emas
```

$[100,120]$ da $p=7$ uchun $\lceil100/7\rceil\cdot7=15\cdot7=105$, shuning uchun 105, 112, 119 o'chiriladi. Oxirida 101, 103, 107, 109, 113 qoladi — 5 ta. `max(p * p, ...)` $p$ ning o'zi oraliqqa tushganda uni o'chirib yubormaslik uchun kerak. Vaqt taxminan $\sqrt R\log\log\sqrt R+(R-L)\log\log R$: bizning kompyuterda $[10^{12}-10^6,\;10^{12}]$ oralig'idagi $36\,400$ ta tub son 13 millisekundda topildi.

## Ko'p uchraydigan xatolar

### 0 va 1 ni belgilamaslik

`isPrime[0]` va `isPrime[1]` ni `false` qilish unutilsa, $(1,10)$ so'roviga 5, $(1,1)$ ga esa 1 chiqadi. Chegaraviy holat $l=1$ ni har doim sinab ko'ring.

### Tashqi siklni $n$ gacha olish va `p * p` ning to'lib ketishi

`for (int p = 2; p <= n; p++)` deb yozib, ichki siklni `j = p * p` dan boshlasangiz, $46\,341$ dan katta birinchi tub son $p=46\,349$ da $p\cdot p=2\,148\,229\,801$ `int` ga sig'maydi va manfiy son chiqishi mumkin. Shunda `isPrime[j]` massivdan tashqariga yozadi: biz sinaganimizda $n=10^5$ dayoq dastur halokatli to'xtadi. Tashqi siklni `p * p <= n` bilan cheklang yoki `1LL * p * p` yozing.

### Katta massivni `main` ichida e'lon qilish

> [!WARNING]
> `bool isPrime[10000001];` ni `main` ichida yozsangiz, 10 MB massiv stekka joylashadi. Ko'p tizimlarda stek bir necha MB bilan cheklangan (Linux'da odatda 8 MB) va dastur ishga tushishi bilan halokatli to'xtaydi. Katta massivlarni global e'lon qiling yoki `vector` ishlating.

### Har bir test uchun g'alvirni qayta qurish

Kirishda $t\le10^4$ ta test bo'lsa va har birida $n\le10^7$ bo'lsa, g'alvirni har safar qurish $10^4\cdot2{,}3\cdot10^7=2{,}3\cdot10^{11}$ amal oladi. G'alvir faqat chegaraga bog'liq: uni dastur boshida eng katta $n$ gacha bir marta quring, testlarda esa tayyor massivdan foydalaning.

## Xulosa

- Eratosfen g'alviri: har bir tub $p$ ning karralilarini $p^2$ dan boshlab o'chiramiz; tashqi sikl $p\cdot p\le n$ gacha.
- To'g'rilik: murakkab $x$ ni uning eng kichik tub bo'luvchisi $p\le\sqrt x$ o'chiradi, tub son esa hech qachon o'chmaydi.
- Vaqt $O(n\log\log n)$: $n=10^7$ da $2{,}3\cdot10^7$ ta o'chirish, bo'lish amallari yo'q.
- Xotira: `vector<bool>` — $n/8$ bayt, `vector<char>` — $n$ bayt, `vector<int>` — $4n$ bayt.
- Oraliqdagi tub sonlar soni: $cnt_r-cnt_{l-1}$; $[L,R]$ uchun $R\le10^{12}$ bo'lsa — segmentli g'alvir.

**Qachon kerak?** Ko'p sonlarning tubligi so'ralsa, sonlar $10^7$ atrofigacha bo'lsa, "oraliqda nechta tub son", "$k$-tub son" kabi savollarda. Keyingi darsda g'alvirni biroz o'zgartirib, har bir son uchun uning eng kichik tub bo'luvchisini saqlaymiz va istalgan sonni bir necha qadamda faktorizatsiya qilamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Eratosfen g'alviri | Sieve of Eratosthenes | Tub sonlarning karralilarini o'chirib, $n$ gacha barcha tub sonlarni topish usuli. |
| Karrali | Multiple | Berilgan songa qoldiqsiz bo'linadigan son. |
| Tub sonlarni sanash funksiyasi | Prime-counting function | $n$ dan oshmaydigan tub sonlar soni, $\pi(n)$. |
| Segmentli g'alvir | Segmented sieve | Faqat $[L,R]$ oralig'ini $\sqrt R$ gacha tub sonlar bilan g'alvirlash. |

### O'zingizni tekshiring

1. $n=50$. Tashqi siklning qaysi $p$ larida ichki sikl ishlaydi? 50 gacha nechta tub son bor?
2. Nega 7 uchun ichki sikl 14 dan emas, 49 dan boshlanadi? 35 ni qaysi $p$ o'chiradi?
3. $n=10^8$ uchun g'alvir massivi `vector<bool>`, `vector<char>` va `vector<int>` da qancha xotira oladi?
4. So'rovga `cnt[r] - cnt[l]` deb javob berilsa, namunadagi qaysi so'rov xato chiqadi?
5. Segmentli g'alvirda $L=1000$, $R=1100$. $p=7$ uchun birinchi o'chiriladigan son qaysi? Ishlatiladigan eng katta $p$ qaysi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $p\cdot p\le50$ bo'lgan tub $p$ larda: 2, 3, 5, 7 ($7\cdot7=49\le50$). 50 gacha 15 ta tub son bor.
2. $7k$ ($2\le k\le6$) sonlarida $k$ ning 7 dan kichik tub bo'luvchisi bor, ular allaqachon o'chirilgan. 35 ni 5 o'chiradi: $35\ge25$ va $35=5\cdot7$.
3. Mos ravishda 12,5 MB, 100 MB va 400 MB. Oxirgisi 256 MB ga sig'maydi.
4. $(2,2)$: $cnt_2-cnt_2=0$, to'g'ri javob esa 1. $(10,30)$ ham buzilmaydi, chunki 10 tub emas; $l$ tub bo'lgandagina xato ko'rinadi.
5. $\lceil1000/7\rceil\cdot7=143\cdot7=1001$. Eng katta $p$ — 31: $31^2=961\le1100$, keyingi tub 37 da $37^2=1369>1100$.

</details>
