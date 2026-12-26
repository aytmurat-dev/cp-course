---
summary: "Javobni to'g'ridan-to'g'ri hisoblamasdan, monoton check(x) yordamida uning eng kichik yoki eng katta qiymatini topish."
prerequisites: [binary-search]
---

## Kirish

Ertalabgacha maktabga ming sahifalik test materiallari kerak. Bosmaxonada uchta printer bor, tezligi har xil. Direktor so'raydi: "Eng kamida qancha vaqtda tayyor bo'ladi?" Bunga birdan javob berish qiyin. Lekin "ikki soatda ulguramizmi?" degan savol oson: har bir printer ikki soatda nechta sahifa chiqarishini qo'shib chiqamiz.

Bu darsda javobning o'zini shunday "ulguramizmi?" savollari bilan topishni o'rganasiz.

## Muammo

Bosmaxonada $n$ ta printer bor. $i$-printer bitta sahifani $k_i$ soniyada chop etadi. Hamma printerlar bir vaqtda ishga tushadi va bir-biriga xalaqit bermaydi. Chala qolgan sahifa hisobga olinmaydi. Jami $m$ ta sahifa tayyor bo'lishi uchun eng kamida necha soniya (butun son) kerak?

- **Kirish:** birinchi qatorda $n$ va $m$, ikkinchi qatorda $n$ ta son $k_1,\dots,k_n$.
- **Chiqish:** bitta son — eng kam vaqt.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $1\le m\le10^9$, $1\le k_i\le10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3 10
2 3 7
```

Chiqish:

```text
12
```

12 soniyada birinchi printer 6 ta, ikkinchisi 4 ta, uchinchisi 1 ta sahifa chiqaradi. Jami 11 ta, bu yetadi. 11 soniyada esa $5+3+1=9$ ta, bu kam.

Eng sodda usul — vaqtni bittadan oshirib borish. 1 soniya yetadimi? 2 soniya-chi? Birinchi yetgan vaqt — javob.

Lekin javob juda katta bo'lishi mumkin. Bitta printer bitta sahifani $10^9$ soniyada chop etsa va $10^9$ ta sahifa kerak bo'lsa, javob $10^{18}$. Kompyuter soniyasiga taxminan $10^8$ ta amal bajaradi, demak bunga 300 yildan ortiq vaqt ketadi.

Vaqt qayerga ketyapti? 10 soniya yetmasligini bilsak, 9 soniya ham yetmasligi aniq. Sodda usul esa har bir vaqtni alohida tekshiradi.

## G'oya

### Vaqtni taxmin qilamiz

Namunani qo'lda yechamiz. 0 soniyada hech narsa tayyor bo'lmaydi — yetmaydi. 20 soniyada eng tez printerning bir o'zi 10 ta sahifa chiqaradi — yetadi. Demak, javob 0 dan katta va 20 dan oshmaydi. Har safar qolgan vaqtlarning o'rtasini sinaymiz:

| № | Vaqt | Sahifalar | Yetadimi? |
|---|---|---|---|
| 1 | $10$ | $5+3+1=9$ | yo'q |
| 2 | $15$ | $7+5+2=14$ | ha |
| 3 | $12$ | $6+4+1=11$ | ha |
| 4 | $11$ | $5+3+1=9$ | yo'q |

1. 10 soniya yetmadi. Undan kam vaqt ham yetmaydi, javob 10 bilan 20 orasida.
2. 15 soniya yetdi. Undan ko'pini sinash shart emas, javob 15 dan oshmaydi.
3. 12 soniya ham yetdi.
4. 11 soniya yetmadi. 11 va 12 orasida butun son yo'q, javob — 12.

Yigirmata vaqt o'rniga to'rttasini tekshirdik. Vaqtlarni bir qatorga qo'ysak, sababi ko'rinadi (ikkinchi qatorda — sahifalar soni):

```text
   9    10    11 |  12    13    14
   8     9     9 |  11    11    13
yo'q  yo'q  yo'q |  ha    ha    ha
```

**Vaqt yetsa, undan kattasi ham yetadi; yetmasa, undan kichigi ham yetmaydi.** Shuning uchun bitta tekshiruv qolgan vaqtlarning yarmini chiqarib tashlaydi.

### Javob bo'yicha ikkilik qidiruv

Bu — "Ikkilik qidiruv asoslari" darsidagi manzara: avval faqat "yo'q", keyin faqat "ha". Farqi shuki, endi massiv o'rinlarini emas, javobning mumkin bo'lgan qiymatlarini ko'ramiz. Bu usul **javob bo'yicha ikkilik qidiruv (binary search on the answer)** deyiladi.

"Javob $x$ bo'la oladimi?" savoliga "ha" yoki "yo'q" qaytaradigan funksiya **tekshiruv funksiyasi (check function)** deyiladi. Bizda bu `check(T)`: "$T$ soniyada kamida $m$ ta sahifa chiqadimi?" Javoblar faqat bir marta, "yo'q"dan "ha"ga o'zgarishi **monotonlik (monotonicity)** deyiladi.

1. `check(x)` ni tuzamiz va u monoton ekaniga ishonch hosil qilamiz.
2. `lo` ni javobi aniq "yo'q" bo'lgan qiymatga qo'yamiz. Bizda `lo = 0`.
3. `hi` ni javobi aniq "ha" bo'lgan qiymatga qo'yamiz. Bizda bu eng tez printerning bir o'ziga kerak vaqt: $m\cdot\min k_i=10\cdot2=20$.
4. `hi - lo > 1` ekan, `mid` ni tekshiramiz: "ha" bo'lsa `hi = mid`, "yo'q" bo'lsa `lo = mid`.
5. Javob — `hi`, birinchi "ha".

> [!NOTE]
> To'xtang va o'ylang: `hi` ni kerakligidan ancha katta olsak nima bo'ladi? Kichikroq olsak-chi?

<details>
<summary>Javobni ko'rish</summary>

Katta `hi` zarar qilmaydi: u ham "ha" guruhida. Chegarani ikki baravar oshirsak, atigi bitta qadam qo'shiladi. Kichik `hi` esa xavfli. Masalan, `hi = 11` deb boshlasak, dastur 11 ni javob qilib chiqaradi, holbuki 11 soniya yetmaydi.

</details>

`hi` ni kattaroq olish mumkin, kichikroq olish mumkin emas.

### Nega bu to'g'ri?

$T$ soniyada $i$-printer $\lfloor T/k_i\rfloor$ ta sahifa chiqaradi ($\lfloor\ \rfloor$ — butun qismi, C++ dagi `/`). Vaqt oshsa, hech bir printer avvalgidan kam sahifa chiqarmaydi. Demak, `check` monoton.

Har qadamdan keyin `lo` da javob "yo'q", `hi` da "ha" bo'lib qoladi — oldingi darsdagi o'zgarmas shartning o'zi. Oxirida `lo = 11`, `hi = 12`: 11 yetmaydi, 12 yetadi.

## Amalga oshirish

Jadvaldagi "Vaqt" kodda — `mid`, "Sahifalar" esa — `check` ichidagi `pages`.

> [!NOTE] C++ eslatma: `min_element`
> `min_element(k.begin(), k.end())` eng kichik element turgan joyni ko'rsatadi. Oldidagi `*` shu joydagi qiymatni oladi. Eng katta element uchun xuddi shunday `max_element` bor.

```cpp
#include <bits/stdc++.h>
using namespace std;

// T soniyada kamida m ta sahifa chop etiladimi?
bool check(long long T, const vector<long long>& k, long long m) {
    long long pages = 0;
    for (long long ki : k) {
        pages += T / ki;
        if (pages >= m) return true;  // yetdi: qolganlarini qo'shish shart emas
    }
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long m;
    cin >> n >> m;
    vector<long long> k(n);
    for (int i = 0; i < n; i++) cin >> k[i];

    long long lo = 0;                                     // aniq "yo'q"
    long long hi = *min_element(k.begin(), k.end()) * m;  // aniq "ha"
    while (hi - lo > 1) {
        long long mid = lo + (hi - lo) / 2;
        if (check(mid, k, m)) hi = mid;
        else lo = mid;
    }

    cout << hi << '\n';
    return 0;
}
```

- Sikl — oldingi darsdagi `firstAtLeast` ning o'zi. Faqat `a[mid] >= x` o'rnida `check(mid, k, m)` turibdi.
- Javob $10^{18}$ gacha yetadi, shuning uchun hamma sonlar `long long`.
- Natija aniq bo'lishi bilan hisobni to'xtatish **erta to'xtash (early exit)** deyiladi. U vaqtni tejaydi va `pages` ni kichik saqlaydi. Usiz, `hi` "zaxira bilan" $10^{18}$ qilib olinsa, yig'indi `long long` ga ham sig'masligi mumkin.

## Misol

Ikkita bir xil printer: $k=[3,3]$, $m=5$. Boshida `lo = 0`, `hi = 15`. `pages` — `check` to'xtagan paytdagi qiymat.

| № | $\mathtt{lo}$ | $\mathtt{hi}$ | $\mathtt{mid}$ | $\mathtt{pages}$ | Harakat |
|---|---|---|---|---|---|
| 1 | $0$ | $15$ | $7$ | $4$ | `lo = 7` |
| 2 | $7$ | $15$ | $11$ | $6$ | `hi = 11` |
| 3 | ? | ? | ? | ? | ? |
| 4 | ? | ? | ? | ? | ? |

1-qadamda har bir printer 7 soniyada 2 ta sahifa chiqaradi: $2+2=4$, kam. 2-qadamda $3+3=6$, yetadi.

Oxirgi ikki qadamni o'zingiz to'ldiring. Bu printerlardan aynan 5 ta sahifa chiqadigan payt bormi?

<details>
<summary>Tekshirish</summary>

3-qadam: `lo = 7`, `hi = 11`, `mid = 9`, `pages = 6` — `hi = 9`.

4-qadam: `lo = 7`, `hi = 9`, `mid = 8`, `pages = 4` — `lo = 8`.

Javob 9. Aynan 5 ta sahifa hech qachon chiqmaydi: 8 soniyada 4 ta, 9 soniyada birdaniga 6 ta. Shuning uchun `check` da "aynan" emas, "kamida" deb so'raymiz.

</details>

## Murakkablik

Bitta `check` — ko'pi bilan $n$ ta bo'lish, ya'ni $O(n)$. Qadamlar soni boshlang'ich oraliqqa bog'liq: eng yomon holatda u $10^{18}$ va 60 qadam yetadi, chunki $2^{60}>10^{18}$.

Umumiy vaqt **$O(n\log(m\cdot\min k_i))$**. Eng katta cheklovda bu $60\cdot2\cdot10^5=1{,}2\cdot10^7$ ta amal. Sodda usulda esa $10^{18}$ ta vaqtni tekshirish kerak edi. Xotira $O(n)$.

Qoida: umumiy vaqt — bitta `check` vaqti ko'paytirilgan qadamlar soni.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, hamma sonlar `long long`.

### Sigirlarni joylashtirish

"To'g'ri chiziqdagi $n$ ta oxur o'rni berilgan. $c$ ta sigirni ($2\le c\le n$) shunday joylashtiringki, eng yaqin ikki sigir orasidagi masofa iloji boricha katta bo'lsin."

`canPlace(d)`: "har ikki sigir orasi kamida $d$ bo'lsa, $c$ ta sigir sig'adimi?" $d$ oshsa, joylashtirish qiyinlashadi: avval "ha", keyin "yo'q". Demak, `lo` "ha" guruhida turadi, javob ham `lo`.

Ikkilik qidiruv bu yerda — yechimning bir qadami. Undan oldin oxurlarni saralaymiz, tekshiruvda esa har bir sigirni mumkin bo'lgan eng chap oxurga qo'yamiz. Shunda keyingilarga ko'proq joy qoladi. Har qadamda hozir eng yaxshi ko'ringan tanlovni qiladigan bunday usul **greedy algoritm (greedy algorithm)** deyiladi, u haqda keyingi darsda gaplashamiz.

```cpp
// x saralangan
bool canPlace(const vector<long long>& x, int c, long long d) {
    int placed = 1;
    long long last = x[0];  // oxirgi sigir turgan joy
    for (int i = 1; i < (int)x.size(); i++) {
        if (x[i] - last >= d) {
            placed++;
            last = x[i];
        }
    }
    return placed >= c;
}

long long lo = 0;                         // "ha"
long long hi = x.back() - x.front() + 1;  // "yo'q": bunday masofa yo'q
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;
    if (canPlace(x, c, mid)) lo = mid;    // endi "ha" chapda
    else hi = mid;
}
// javob — lo
```

Oxurlar 1, 2, 4, 8, 9 va $c=3$ bo'lsa, javob 3: sigirlar 1, 4, 8 da.

### Massivni $k$ qismga bo'lish

"Musbat sonlar massivini ko'pi bilan $k$ ta uzluksiz qismga bo'ling. Qismlar yig'indilarining eng kattasi iloji boricha kichik bo'lsin."

`canSplit(S)`: "har bir qism yig'indisi $S$ dan oshmasa, $k$ ta qism yetadimi?" $S$ oshsa, shart yengillashadi: "yo'q", keyin "ha". Chapdan yuramiz va son joriy qismga sig'masa, yangi qism ochamiz:

```cpp
bool canSplit(const vector<long long>& a, int k, long long S) {
    int parts = 1;
    long long cur = 0;  // joriy qism yig'indisi
    for (long long v : a) {
        if (cur + v > S) {
            parts++;
            cur = 0;
        }
        cur += v;
    }
    return parts <= k;
}
```

`lo` — eng katta elementdan bitta kam ("yo'q": u element hech qaysi qismga sig'maydi). `hi` — butun massiv yig'indisi ("ha": bitta qism yetadi). Sikl asosiy koddagidek, javob — `hi`. $a=[7,2,5,10,8]$, $k=2$ da javob 18: $7+2+5$ va $10+8$.

## Ko'p uchraydigan xatolar

### Monoton bo'lmagan tekshiruv

"Aynan $m$ ta sahifa chiqadimi?" deb so'rasak, namunada javob hech qachon "ha" bo'lmaydi: 11 soniyada 9 ta, 12 soniyada 11 ta. Dastur 12 o'rniga boshlang'ich `hi`, ya'ni 20 ni chiqaradi. Tuzatish: shartni "kamida" yoki "ko'pi bilan" deb tuzing.

### Chegarani tekshirmasdan tanlash

`lo = 1` deb boshlasak, $k=[1,1]$, $m=2$ da `hi = 2` bo'ladi va sikl umuman ishlamaydi. 1 o'rniga 2 chiqadi. Tuzatish: `lo` va `hi` ning har biri uchun "nega aynan shu guruhda?" savoliga javob bering.

### `lo` va `hi` ni almashtirib yuborish

Sigirlar masalasida odatdagidek "ha" da `hi = mid` deb yozilsa, dastur 3 o'rniga `lo = 8` ni chiqaradi. Tuzatish: avval qaysi guruh chapda ekanini yozib oling. `lo` doim chapdagi guruhda yuradi.

### Ko'paytmani `int` da hisoblash

> [!WARNING]
> `int mn, m;` bo'lsa, `long long hi = mn * m;` yozuvi yordam bermaydi: ko'paytirish avval `int` da bajariladi. $10^5\cdot10^5=10^{10}$ o'rniga odatda $1410065408$ chiqadi. `hi` noto'g'ri guruhga tushib qoladi va javob ham noto'g'ri bo'ladi. Tuzatish: `1LL * mn * m` yoki o'zgaruvchilarni boshidan `long long` qilish.

## Xulosa

- Javobni topish qiyin, lekin "javob $x$ bo'la oladimi?" ni tekshirish oson bo'lsa, javobni ikkilik qidiruv bilan topamiz.
- `check` monoton bo'lishi shart.
- `lo` chap guruhda, `hi` o'ng guruhda. Eng kichik "ha" kerak bo'lsa, javob `hi`; eng katta "ha" kerak bo'lsa, javob `lo`.
- Vaqt — bitta `check` vaqti ko'paytirilgan qadamlar soni.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "eng kam vaqt", ko'p ishchi yoki printer birga ishlaydi | `check(T)`: $T$ vaqtda ulgurish mumkinmi |
| "eng yaqin masofa iloji boricha katta" | eng katta "ha", javob `lo` |
| "$k$ qismga bo'ling, eng katta yig'indi iloji boricha kichik" | eng kichik "ha", javob `hi` |
| javob $10^9$ yoki $10^{18}$ gacha, $n\le2\cdot10^5$ | 30–60 marta $O(n)$ tekshiruv sig'adi |
| sodda usul javobni 1, 2, 3, … deb bittadan sinaydi | tekshiruv monotonmi, qarang |

**Ishlamaydi:** `check` monoton bo'lmasa. Masalan, "$x$ soni $m$ ning bo'luvchisimi?" degan savolda "ha" va "yo'q" aralash keladi, bitta tekshiruv yarmini chiqarib tashlamaydi.

**Adashtirmang:** oldingi darsda tayyor saralangan massivdan o'rin qidirgan edik. Bu yerda qidiriladigan massiv yo'q: `lo`, `mid`, `hi` — javobga nomzodlar. Printerlar ro'yxatini saralash ham shart emas.

Kasr javoblarni kursning keyingi qismida qidiramiz. Keyingi darsda esa greedy algoritmlarni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Javob bo'yicha ikkilik qidiruv | Binary search on the answer | Javobga nomzodlarni tekshirib, har safar yarmini tashlash usuli. |
| Tekshiruv funksiyasi | Check function | "Javob $x$ bo'la oladimi?" savoliga "ha" yoki "yo'q" qaytaradigan funksiya. |
| Monotonlik | Monotonicity | $x$ oshganda javob faqat bir marta, bir tomonga o'zgarishi. |
| Erta to'xtash | Early exit | Natija aniq bo'lishi bilan hisobni to'xtatish. |
| Greedy algoritm | Greedy algorithm | Har qadamda hozir eng yaxshi ko'ringan tanlovni qiladigan usul. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $k=[2,3,7]$, $m=4$. Eng kam vaqt qancha?
2. Oxurlar 1, 5, 10 da. $c=2$ va $c=3$ uchun eng katta masofa nechaga teng?
3. Xato qayerda? Massivni bo'lish masalasida `lo = 0` deb boshlandi. $a=[10]$, $k=2$ uchun 1 chiqdi.
4. Bu yerda shu usul ishlaydimi? "$n$ ta taxtadan ($n\le2\cdot10^5$) bir xil butun uzunlikdagi kamida $k$ ta bo'lak kesib oling. Bo'lak uzunligi eng ko'pi bilan qancha bo'ladi?"

<details>
<summary>Javoblarni ko'rish</summary>

1. 6. 5 soniyada $2+1+0=3$ ta, 6 soniyada $3+2+0=5$ ta sahifa.
2. $c=2$: 9 (1 va 10). $c=3$: 4 (1, 5, 10).
3. $S<10$ da 10 hech qaysi qismga sig'maydi, lekin `canSplit` buni sezmaydi: 2 ta qism sanaydi va "ha" deydi. To'g'risi — `lo` eng katta elementdan bitta kam, shunda 10 chiqadi.
4. Ishlaydi. Uzunlik oshsa, bo'laklar kamayadi: avval "ha", keyin "yo'q". Eng katta "ha" kerak, javob `lo`.

</details>
