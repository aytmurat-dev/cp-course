---
summary: "Javobni to'g'ridan-to'g'ri hisoblamasdan, monoton check(x) yordamida uning eng kichik yoki eng katta qiymatini topish."
prerequisites: [binary-search]
---

## Kirish

Ertaga ertalabgacha maktabga ming sahifalik test materiallari kerak. Bosmaxonada uchta printer bor, ularning tezligi har xil. Direktor so'raydi: "Eng kamida qancha vaqtda tayyor bo'ladi?" Bu savolga to'g'ridan-to'g'ri formula topish qiyin. Lekin "ikki soatda ulguramizmi?" degan savolga javob berish oson: har bir printer ikki soatda nechta sahifa chiqarishini qo'shib chiqamiz. Bu darsda javobning o'zini shunday "ulguramizmi?" savollari va ikkilik qidiruv yordamida topishni o'rganasiz.

## Muammo

Bosmaxonada $n$ ta printer bor. $i$-printer bitta sahifani aynan $k_i$ soniyada chop etadi va bir vaqtda faqat bitta sahifa ustida ishlaydi. Hamma printerlar 0-soniyada birga ishga tushadi va bir-biridan mustaqil ishlaydi. Sahifa faqat to'liq chop etilgandan keyin hisobga olinadi. Jami $m$ ta sahifa tayyor bo'lishi uchun kerak bo'ladigan eng kam vaqtni (butun soniyalarda) toping.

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

12 soniyada printerlar $6+4+1=11$ ta sahifa chiqaradi: $12/2=6$, $12/3=4$, $\lfloor12/7\rfloor=1$. Bu 10 tadan kam emas. 11 soniyada esa $5+3+1=9$ ta, bu yetmaydi.

Eng sodda usul — $T=1,2,3,\dots$ vaqtlarni ketma-ket tekshirib, birinchi yetarli $T$ da to'xtash. Ammo javob juda katta bo'lishi mumkin: bitta printer, $k_1=10^9$ va $m=10^9$ bo'lsa, javob $10^{18}$. "Brute force va Big-O" darsidagi $10^8$ amal/soniya mo'ljali bo'yicha $10^{18}$ ta tekshiruvga taxminan $10^{10}$ soniya, ya'ni 300 yildan ortiq vaqt kerak. Sahifalarni birma-bir taqsimlab simulyatsiya qilish ham kamida $m=10^9$ qadam oladi.

## G'oya

### "Ulguramizmi?" savoli osonroq

$T$ soniyada $i$-printer $\lfloor T/k_i\rfloor$ ta sahifa chop etadi: chala qolgan sahifa hisobga olinmaydi. Demak, $T$ soniyada jami

$$
f(T)=\left\lfloor\frac{T}{k_1}\right\rfloor+\left\lfloor\frac{T}{k_2}\right\rfloor+\dots+\left\lfloor\frac{T}{k_n}\right\rfloor
$$

ta sahifa tayyor bo'ladi. $T$ soniya yetarli bo'lishi uchun $f(T)\ge m$ bo'lishi kerak. Bitta $T$ ni tekshirish — $n$ ta bo'lish, ya'ni $O(n)$. Namunadagi printerlar uchun:

| $T$ | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|
| $f(T)$ | $4+3+1=8$ | $5+3+1=9$ | $5+3+1=9$ | $6+4+1=11$ | $6+4+1=11$ |
| $f(T)\ge10$? | yo'q | yo'q | yo'q | ha | ha |

### Monoton tekshiruv

Berilgan $x$ uchun "ha" yoki "yo'q" qaytaradigan `check(x)` funksiyasini **tekshiruv funksiyasi (check function)** deymiz. Bizda `check(T)` — "$f(T)\ge m$ mi?". U monoton: vaqt oshsa, birorta printer avvalgidan kam sahifa chiqarmaydi. Demak, $T$ yetarli bo'lsa, $T+1$ ham yetarli. Mumkin bo'lgan vaqtlar o'qida "Ikkilik qidiruv asoslari" darsidagi manzara hosil bo'ladi:

```text
yo'q yo'q ... yo'q | ha ha ... ha
```

Birinchi "ha" — izlangan eng kam vaqt. Farqi shundaki, endi massiv indekslari bo'yicha emas, javobning mumkin bo'lgan qiymatlari bo'yicha qidiramiz. Bu usul **javob bo'yicha ikkilik qidiruv (binary search on the answer)** deyiladi.

### Chegaralarni tanlash

Shablon o'sha-o'sha: `check(lo)` — "yo'q", `check(hi)` — "ha", sikl `hi - lo > 1` bo'lguncha. Endi `lo` va `hi` ni o'zimiz tanlaymiz va ularning guruhini isbotlashimiz kerak:

- $lo=0$: 0 soniyada birorta ham sahifa chiqmaydi, $m\ge1$ esa — "yo'q".
- $hi=m\cdot\min k_i$: eng tez printerning o'zi shu vaqtda $m$ ta sahifa chiqaradi — "ha".

$hi\le10^9\cdot10^9=10^{18}$. Bu son `int` ga (taxminan $2{,}1\cdot10^9$) sig'maydi, `long long` ga esa (taxminan $9{,}2\cdot10^{18}$) sig'adi.

> [!NOTE]
> To'xtang va o'ylang: $hi$ ni kerakligidan kattaroq olsak nima bo'ladi? Kichikroq olsak-chi?

Kattaroq $hi$ ham to'g'ri: o'zgarmas shart baribir bajariladi, qadamlar esa logarifmik o'sadi — chegarani ikki baravar oshirish ko'pi bilan bitta qadam qo'shadi. Faqat `check` ichidagi yig'indini to'lib ketishdan himoya qilish kerak bo'ladi (pastda ko'ramiz). Kichikroq $hi$ esa xavfli: aslida `check(hi)` "yo'q" bo'lsa, o'zgarmas shart boshidanoq buzilgan va dastur yetarli bo'lmagan vaqtni javob qilib chiqaradi.

### Eng kichik yoki eng katta javob

Ba'zi masalalarda eng katta mumkin bo'lgan qiymat so'raladi. Unda `check` avval "ha", keyin "yo'q" beradi. Shablon o'zgarmaydi — `lo` chap guruhda, `hi` o'ng guruhda — faqat guruhlarning ma'nosi almashadi:

| Nima izlanadi | `check` ko'rinishi | `lo` | `hi` | `check(mid)` "ha" bo'lsa | Javob |
|---|---|---|---|---|---|
| Eng kichik $x$ | yo'q…yo'q ha…ha | "yo'q" | "ha" | `hi = mid` | `hi` |
| Eng katta $x$ | ha…ha yo'q…yo'q | "ha" | "yo'q" | `lo = mid` | `lo` |

### Nega bu to'g'ri?

Avval `check(T)` aynan "$T$ soniya yetarlimi?" savoliga javob berishini ko'raylik. Printerlar mustaqil, har biri 0-soniyadan to'xtamay ishlasa, $T$ gacha $\lfloor T/k_i\rfloor$ ta sahifani tugatadi va bundan ko'pini tugata olmaydi. Demak, $f(T)$ — $T$ soniyada mumkin bo'lgan eng ko'p sahifalar soni.

`check` monoton bo'lgani uchun $[lo,hi]$ oralig'idagi qiymatlar "yo'q…ha" ko'rinishida. "Ikkilik qidiruv asoslari" darsidagi isbot so'zma-so'z ishlaydi: o'zgarmas shart saqlanadi, sikl tugaydi va oxirida `hi` — birinchi "ha", ya'ni eng kam yetarli vaqt. Qadamlar soni $\lceil\log_2(hi-lo)\rceil\le\lceil\log_2 10^{18}\rceil=60$, chunki $2^{60}\approx1{,}15\cdot10^{18}$.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

// T soniyada kamida m ta sahifa chop etiladimi?
bool check(long long T, const vector<long long>& k, long long m) {
    long long pages = 0;
    for (long long ki : k) {
        pages += T / ki;
        if (pages >= m) return true;  // erta to'xtash: yig'indi to'lib ketmaydi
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

    long long lo = 0;                                     // check(lo) = "yo'q"
    long long hi = *min_element(k.begin(), k.end()) * m;  // check(hi) = "ha"
    while (hi - lo > 1) {
        long long mid = lo + (hi - lo) / 2;
        if (check(mid, k, m)) hi = mid;
        else lo = mid;
    }

    cout << hi << '\n';
    return 0;
}
```

- Javob $10^{18}$ gacha yetadi, shuning uchun `lo`, `hi`, `mid`, `pages` — `long long`. `k` va `m` ham `long long` bo'lgani uchun `min_element(...) * m` ko'paytmasi `long long` da bajariladi.
- **Erta to'xtash (early exit)**: `pages >= m` bo'lishi bilan qaytamiz. Bizning $hi$ bilan $T<m\cdot\min k_i$, shuning uchun har bir had $m$ dan kichik va yig'indi sig'adi. Lekin $hi$ ni "zaxira bilan" $10^{18}$ deb olsangiz, $T\approx5\cdot10^{17}$ da $k_i=1$ bo'lgan $2\cdot10^5$ ta printer $10^{23}$ ta sahifa "chiqaradi" — bu `long long` ga sig'maydi. Erta to'xtashda qo'shishdan oldin `pages` $<m\le10^9$, shuning uchun yig'indi $10^{18}+10^9$ dan oshmaydi.
- `check` alohida funksiya: uni qo'lda sinash oson ($f(11)=9$, $f(12)=11$).
- Sikl — "Ikkilik qidiruv asoslari" darsidagi `firstAtLeast` ning aynan o'zi, faqat `a[mid] >= x` o'rniga `check(mid, k, m)`.

## Misol

Namuna: $k=[2,3,7]$, $m=10$. Boshida $lo=0$, $hi=2\cdot10=20$.

| Qadam | `lo` | `hi` | `mid` | $f(\text{mid})$ | `check` | O'zgarish |
|---|---|---|---|---|---|---|
| 1 | 0 | 20 | 10 | $5+3+1=9$ | yo'q | `lo = 10` |
| 2 | 10 | 20 | 15 | $7+5+2=14$ | ha | `hi = 15` |
| 3 | 10 | 15 | 12 | $6+4+1=11$ | ha | `hi = 12` |
| 4 | 10 | 12 | 11 | $5+3+1=9$ | yo'q | `lo = 11` |

Endi $hi-lo=1$, javob 12. Jadvalda tushunarli bo'lishi uchun to'liq yig'indilar yozilgan. Aslida 2-qadamda `check` uchinchi printerga yetmaydi: $7+5=12\ge10$ bo'lgan zahoti "ha" qaytaradi. 3-qadamda ham $6+4=10$ yetarli.

## Murakkablik

`check` $O(n)$, qadamlar soni $O(\log(m\cdot\min k_i))$. Umumiy vaqt **$O(n\log(m\cdot\min k_i))$**, xotira **$O(n)$**. Umuman, javob bo'yicha ikkilik qidiruvning vaqti — bitta `check` vaqtining $\log_2(hi-lo)$ ga ko'paytmasi.

Eng yomon holatda $hi-lo=10^{18}$: ko'pi bilan 60 qadam, har birida $2\cdot10^5$ ta bo'lish, jami $60\cdot2\cdot10^5=1{,}2\cdot10^7$ amal. Xotira: $2\cdot10^5$ ta `long long`, taxminan 1,6 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish ma'lumotlari o'qilgan deb hisoblaymiz; ikkilik qidiruv sikli asosiy koddagidek, faqat `check` va chegaralar o'zgaradi.

### Sigirlarni joylashtirish: eng kichik masofani maksimallashtirish

To'g'ri chiziqda $n$ ta oxur $x_1,\dots,x_n$ nuqtalarda turibdi. $c$ ta sigirni ($2\le c\le n$) turli oxurlarga joylashtirib, eng yaqin ikki sigir orasidagi masofani iloji boricha katta qilish kerak. `check(d)`: "har qanday ikki sigir orasi kamida $d$ bo'ladigan qilib joylashtirsa bo'ladimi?" $d$ oshgan sari shart qiyinlashadi: avval "ha", keyin "yo'q". Bizga eng katta "ha" kerak.

Tekshirish uchun oxurlarni saralab, birinchi sigirni eng chapdagi oxurga qo'yamiz. Keyingi har bir sigirni oxirgisidan kamida $d$ uzoqlikdagi eng chap oxurga qo'yamiz. Har qadamda hozircha eng yaxshi ko'ringan tanlovni qiladigan bunday usul **ochko'z (greedy) algoritm** deyiladi. Sigirni imkon qadar chapga qo'yish keyingilarga ko'proq joy qoldiradi, shuning uchun bu usul boshqa har qanday joylashtirishdan kam sigir sig'dirmaydi.

```cpp
// x saralangan; har ikki sigir orasi kamida d bo'lsa, c ta sigir sig'adimi?
bool canPlace(const vector<long long>& x, int c, long long d) {
    int placed = 1;
    long long last = x[0];
    for (int i = 1; i < (int)x.size(); i++) {
        if (x[i] - last >= d) {
            placed++;
            last = x[i];
        }
    }
    return placed >= c;
}

// sort(x.begin(), x.end()) bajarilgan, c >= 2
long long lo = 0;                        // canPlace(lo) = "ha"
long long hi = x.back() - x.front() + 1; // canPlace(hi) = "yo'q"
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;
    if (canPlace(x, c, mid)) lo = mid;
    else hi = mid;
}
// javob — lo
```

$d=0$ har doim mumkin, $d=x_{\max}-x_{\min}+1$ esa hech qachon: ikki sigir bundan uzoqda tura olmaydi. Masalan, $x=[1,2,8,4,9]$, $c=3$ uchun javob 3 (sigirlar 1, 4, 8 da); $d=4$ da faqat 1 va 8 ga sig'adi. Vaqt $O(n\log n+n\log(x_{\max}-x_{\min}))$.

### Massivni $k$ qismga bo'lish: eng katta yig'indini minimallashtirish

$n$ ta musbat son berilgan. Massivni ko'pi bilan $k$ ta uzluksiz qismga bo'lib, qismlar yig'indilarining eng kattasini iloji boricha kichik qilish kerak. `check(S)`: "har bir qism yig'indisi $S$ dan oshmaydigan qilib, ko'pi bilan $k$ qismga bo'lsa bo'ladimi?" $S$ oshsa, shart yengillashadi: "yo'q…ha", eng kichik "ha" kerak.

Tekshirishda chapdan yuramiz va joriy qismga navbatdagi son sig'masa, yangi qism ochamiz:

```cpp
// S >= max(a) deb hisoblaymiz: har bir element alohida qismga sig'adi.
bool canSplit(const vector<long long>& a, int k, long long S) {
    int parts = 1;
    long long cur = 0;
    for (long long v : a) {
        if (cur + v > S) {
            parts++;
            cur = 0;
        }
        cur += v;
    }
    return parts <= k;
}

long long lo = *max_element(a.begin(), a.end()) - 1;  // canSplit(lo) = "yo'q"
long long hi = accumulate(a.begin(), a.end(), 0LL);   // canSplit(hi) = "ha"
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;
    if (canSplit(a, k, mid)) hi = mid;
    else lo = mid;
}
// javob — hi
```

Eng katta element bitta qismga sig'ishi shart, shuning uchun $S=\max a_i-1$ "yo'q". Butun massiv bitta qism bo'lsa, $S$ yig'indiga teng — "ha". Sikl faqat $lo<mid<hi$ ni tekshirgani uchun `canSplit` doim $S\ge\max a_i$ bilan chaqiriladi. Masalan, $a=[7,2,5,10,8]$, $k=2$ uchun javob 18: $[7,2,5]$ va $[10,8]$. Yig'indi $2\cdot10^5\cdot10^9=2\cdot10^{14}$ gacha yetgani uchun `long long` kerak. $n\ge k$ bo'lsa, "aynan $k$ qism" talabi ham shu javobni beradi: qismni yana bo'lish eng katta yig'indini oshirmaydi.

> [!TIP]
> Shartda "maksimumni minimallashtiring", "minimumni maksimallashtiring" yoki "eng kam vaqt" degan iboralar bo'lsa, avval javob bo'yicha ikkilik qidiruvni o'ylab ko'ring: "javob $x$ bo'lishi mumkinmi?" savoli ko'pincha osonroq.

## Ko'p uchraydigan xatolar

### Monoton bo'lmagan tekshiruv

"$T$ soniyada aynan $m$ ta sahifa chiqadimi?" degan shart monoton emas. Namunada $f(11)=9$, $f(12)=11$: aynan 10 hech qachon chiqmaydi, demak bunday `check` hech qayerda "ha" demaydi. Shartni doim "kamida" yoki "ko'pi bilan" ko'rinishida tuzing va tekshiring: "$x$ da «ha» bo'lsa, $x+1$ da ham «ha»mi?"

### Chegaralarni asoslamaslik

`check(lo)` va `check(hi)` sikl ichida hech qachon chaqirilmaydi, shuning uchun noto'g'ri chegara jimgina noto'g'ri javob beradi. Masalan, `lo = 1` deb olsak, $k=[1,1]$, $m=2$ uchun $hi=2$, sikl umuman ishlamaydi va 2 chiqadi. To'g'ri javob 1: ikki printer 1 soniyada bittadan sahifa chiqaradi. Har bir chegara uchun "nega aynan shu guruhda?" degan savolga javob yozing.

### `check` ichida to'lib ketish

Erta to'xtashsiz va $hi=10^{18}$ bilan yig'indi `long long` dan oshib ketadi va natija ishonchsiz bo'ladi: masalan, manfiy son chiqib, `check` "yo'q" deyishi mumkin. Boshqa masalalarda xuddi shu xavf ko'paytirishda chiqadi: `mid * mid` yoki `mid * k[i]` ni hisoblashdan oldin uning sig'ishini baholang yoki bo'lish orqali solishtiring.

### Eng kichik va eng kattani adashtirish

Sigirlar masalasida "odatdagidek" `if (canPlace(...)) hi = mid; else lo = mid;` deb yozsangiz, `hi` "ha" guruhiga o'tib qoladi va o'zgarmas shart buziladi. Namunada bu kod 3 o'rniga 8 chiqaradi. Avval qaysi guruh chapda ekanini yozib oling (yuqoridagi jadvaldek), yangilash qatorlarini shundan chiqaring.

> [!WARNING]
> `int mn, m;` bo'lsa, `long long hi = mn * m;` qatori himoya qilmaydi: ko'paytirish avval `int` da bajariladi, $10^9\cdot10^9$ to'lib ketadi va `long long` ga allaqachon buzilgan son yoziladi. `1LL * mn * m` deb yozing yoki qiymatlarni boshidanoq `long long` da saqlang.

## Xulosa

- Javobni topish qiyin, lekin "javob $x$ bo'la oladimi?" ni tekshirish oson bo'lsa — javob bo'yicha ikkilik qidiruv.
- `check` monoton bo'lishi shart: uni "kamida"/"ko'pi bilan" ko'rinishida tuzing va monotonlikni isbotlang.
- Shablon o'sha: `lo` chap guruhda, `hi` o'ng guruhda, `hi - lo > 1`. Eng kichik javob — `hi`, eng katta javob — `lo`.
- `check(lo)` va `check(hi)` chaqirilmaydi — ularni mantiqan asoslang. Chegarani kattaroq olish xavfsiz, kichikroq olish — yo'q.
- Vaqt $O(\text{check}\cdot\log(hi-lo))$. Katta sonlarda `long long` va erta to'xtashni unutmang.

**Qachon kerak?** "Eng kam vaqt", "eng katta minimal masofa", "eng katta yig'indini minimallashtiring" kabi talablar, javob katta diapazonda ($10^9$–$10^{18}$) va berilgan javobni $O(n)$ da tekshirish mumkin bo'lganda. Kasr javoblar uchun ikkilik qidiruvni kursning keyingi qismida ko'ramiz. Keyingi darsda esa greedy algoritmlarni o'rganamiz — sigirlarni joylashtirishdagi tekshiruv ham shunday algoritm edi.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Javob bo'yicha ikkilik qidiruv | Binary search on the answer | Javobning mumkin bo'lgan qiymatlari bo'yicha monoton tekshiruv yordamida ikkilik qidiruv. |
| Tekshiruv funksiyasi | Check function | "Javob $x$ bo'la oladimi?" savoliga "ha" yoki "yo'q" qaytaradigan funksiya. |
| Monotonlik | Monotonicity | $x$ da "ha" bo'lsa, undan kattalarda ham "ha" bo'lish xossasi (yoki aksincha). |
| Erta to'xtash | Early exit | Natija aniq bo'lishi bilan hisobni to'xtatish. |
| Greedy algoritm | Greedy algorithm | Har qadamda hozircha eng yaxshi ko'ringan tanlovni qiladigan usul (ochko'z algoritm). |

### O'zingizni tekshiring

1. $k=[2,3,7]$, $m=4$ bo'lsa, eng kam vaqt qancha?
2. Printerlar masalasida `check` nega monoton? Bir-ikki jumlada asoslang.
3. $n=1$, $k_1=10^9$, $m=10^9$. Javob nechaga teng va sikl ko'pi bilan necha qadam bajaradi?
4. Sigirlar: $x=[1,5,10]$. $c=2$ va $c=3$ uchun javoblar qanday?
5. Massivni bo'lish variantida `lo = max(a) - 1` o'rniga `lo = 0` yozildi. $a=[10]$, $k=2$ uchun nima chiqadi va nega?

<details>
<summary>Javoblarni ko'rish</summary>

1. 6. $f(5)=2+1+0=3<4$, $f(6)=3+2+0=5\ge4$.
2. $T$ oshganda har bir $\lfloor T/k_i\rfloor$ kamaymaydi, demak $f(T)$ ham kamaymaydi. $f(T)\ge m$ bo'lsa, $f(T+1)\ge f(T)\ge m$.
3. Javob $10^{18}$ (`long long` ga sig'adi). $hi-lo=10^{18}$, shuning uchun ko'pi bilan $\lceil\log_2 10^{18}\rceil=60$ qadam.
4. $c=2$: 9 (sigirlar 1 va 10 da). $c=3$: 4 (1, 5, 10 — eng yaqin juftlik orasi 4).
5. 1 chiqadi, to'g'risi 10. `canSplit` $S\ge\max a_i$ deb faraz qiladi. $S<10$ da u 10 ni "yangi qismga" qo'yadi, 2 ta qism sanaydi va $2\le k$ bo'lgani uchun noto'g'ri "ha" qaytaradi.

</details>
