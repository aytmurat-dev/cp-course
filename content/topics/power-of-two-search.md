---
summary: "Javobni ikkining kamayuvchi darajalari bilan sakrab, bitma-bit qurish va chegarasi noma'lum bo'lganda qidirish."
prerequisites: [binary-search, bit-operations]
---

## Kirish

Pallali tarozida yukni tortish kerak, sizda esa 1, 2, 4, …, 512 grammlik bittadan tosh bor. Yuk butun grammda va 1000 grammdan og'ir emas. Eng katta toshdan boshlaysiz: 512 g ni qo'yasiz — palla yukdan og'ir keldi, olib qo'yasiz. 256 g ni qo'yasiz — palla og'ir kelmadi, qoldirasiz. Keyin 128, 64, 32 va hokazo. 10 ta tortishdan keyin pallada qolgan toshlar yukka aynan teng bo'ladi: 300 g yuk uchun bular $256+32+8+4$. Qolgan toshlar — yuk og'irligining ikkilik yozuvidagi birlar. Bu darsda shu usulni ikkilik qidiruvga qo'llashni, javobni bitma-bit qurishni va javob chegarasi noma'lum bo'lganda qidirishni o'rganasiz.

## Muammo

Do'konda $n$ ta tovar qatorda turibdi, $i$-sining narxi $a_i$. Xaridor chapdan boshlab tovarlarni ketma-ket sotib oladi va puli yetmaydigan birinchi tovarda to'xtaydi. $q$ ta xaridor bor, $j$-sining puli $S_j$. Har bir xaridor nechta tovar sotib olishini toping.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $a_1,\dots,a_n$, uchinchi qatorda $S_1,\dots,S_q$.
- **Chiqish:** har bir xaridor uchun alohida qatorda sotib olingan tovarlar soni.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $1\le a_i\le10^9$, $0\le S_j\le10^{15}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
8 5
3 1 4 1 5 9 2 6
10 0 100 13 23
```

Chiqish:

```text
4
0
8
4
6
```

10 so'mli xaridor $3+1+4+1=9$ so'mga 4 ta tovar oladi, beshinchisi (5 so'm) uchun 1 so'm qoladi. 23 so'mli xaridor $9+5+9=23$ — aynan 6 ta tovar oladi.

Eng sodda usul — har bir xaridor uchun tovarlarni boshidan sanab chiqish: eng yomon holatda $nq=4\cdot10^{10}$ amal. "Prefiks yig'indi" darsidagi $p_k=a_1+\dots+a_k$ bilan javob — $p_t\le S$ bo'ladigan eng katta $t$. Narxlar musbat, demak $p$ o'sadi va "Ikkilik qidiruv asoslari" darsidagi `upper_bound` masalani $O(\log n)$ da yechadi. Bu darsda xuddi shu javobni boshqacha — bitlar bo'yicha sakrab topamiz. Usul ham $O(\log n)$, lekin `mid` siz yoziladi va keyinchalik ancha kuchli usullarga asos bo'ladi.

## G'oya

### Javobni tosh-tosh yig'amiz

Javob $t$ — 0 dan $n$ gacha butun son. Uni tarozidagi yuk deb tasavvur qiling, ikkining darajalarini esa toshlar deb. Hozir qo'yilgan toshlar yig'indisini `pos` deymiz. Navbatdagi $2^k$ toshni qo'shib ko'ramiz: $p_{pos+2^k}\le S$ bo'lsa, ya'ni shuncha tovarga pul yetsa, tosh qoladi va `pos` ga $2^k$ qo'shiladi. Yetmasa, tosh olib qo'yiladi. Toshlarni eng kattasidan boshlab kichigiga qarab sinaymiz.

$n\le2\cdot10^5$ uchun $2^{17}$ dan $2^0$ gacha toshlar yetadi: ularning yig'indisi $2^{18}-1=262\,143\ge n$, demak istalgan javobni shu toshlardan yig'ish mumkin. Shablon:

```text
pos = 0
k = LOG, LOG-1, ..., 0 uchun:
    agar pos + 2^k <= n va P(pos + 2^k) "ha" bo'lsa: pos = pos + 2^k
```

Bu yerda $P(i)$ — "$p_i\le S$ mi?" predikati. U monoton: avval "ha", keyin "yo'q", $P(0)$ esa doim "ha" ($p_0=0\le S$). Usul **ikkining darajalari bo'yicha qidiruv (binary search by powers of two)** yoki **sakrashlar bilan ikkilik qidiruv (binary jumping)** deyiladi.

> [!IMPORTANT]
> `pos` doim chap guruhda turadi — u ikkilik qidiruvdagi `lo` ning vazifasini bajaradi. Chap guruh "ha" bo'lsa, javob `pos` ning o'zi (eng katta "ha"). Chap guruh "yo'q" bo'lsa, `pos` — oxirgi "yo'q", javob esa `pos + 1` (birinchi "ha").

### Ikkilik yozuv bilan bog'liqlik

Sakrashlar aynan javobning ikkilik yozuvidagi birlar o'rnida qabul qilinadi. Namunadagi $S=23$ uchun javob $6=110_2$: 8 lik sakrash rad etiladi ($p_8=31>23$), 4 lik va 2 lik qabul qilinadi, 1 lik rad etiladi. Qabul qilingan sakrashlar $4+2=6$ — bular $6$ ning 2- va 1-bitlari. Shunday qilib, qidiruv javobni yuqori bitdan pastki bitga qarab, bitma-bit quradi.

> [!NOTE]
> To'xtang va o'ylang: sakrashlarni teskari tartibda — 1, 2, 4, … qilsak bo'ladimi?

Bo'lmaydi. Javob $t=2$ bo'lsin. 1 lik sakrash qabul qilinadi ($P(1)$ "ha"), `pos` $=1$. Keyin $1+2=3$ va $1+4=5$ — ikkalasi ham "yo'q", natija 1. Kichik sakrash erta olinsa, uni keyin "qaytarib bo'lmaydi". Kattadan kichikka yurganda esa har bir bit bir marta va to'g'ri hal qilinadi.

### Nega bu to'g'ri?

Quyidagi o'zgarmas shartni ko'rsatamiz: $2^k$ lik sakrash sinalgandan keyin $pos\le t$ va $t-pos<2^k$. Boshida $pos=0$ va $t\le n<2^{LOG+1}$, ya'ni o'zgarmas shart birinchi sakrashdan oldin ham bajariladi.

$2^k$ lik sakrashdan oldin $t-pos<2^{k+1}$. Ikki hol bor. Agar $t-pos\ge2^k$ bo'lsa, $pos+2^k\le t\le n$ va monotonlik tufayli $P(pos+2^k)$ "ha" — sakraymiz, qolgan masofa $t-pos-2^k<2^{k+1}-2^k=2^k$. Agar $t-pos<2^k$ bo'lsa, $pos+2^k>t$ va $P$ "yo'q" (yoki indeks $n$ dan oshadi) — sakramaymiz, masofa baribir $2^k$ dan kichik. Oxirgi, $k=0$ qadamdan keyin $0\le t-pos<1$, ya'ni $pos=t$.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<long long> p(n + 1, 0);  // p[i] — birinchi i ta tovar narxlari yig'indisi
    for (int i = 1; i <= n; i++) {
        long long a;
        cin >> a;
        p[i] = p[i - 1] + a;
    }

    const int LOG = 17;  // 2^18 - 1 = 262143 >= n
    for (int j = 0; j < q; j++) {
        long long s;
        cin >> s;
        int pos = 0;  // p[pos] <= s doim bajariladi
        for (int k = LOG; k >= 0; k--) {
            int next = pos + (1 << k);
            if (next <= n && p[next] <= s) pos = next;
        }
        cout << pos << '\n';
    }
    return 0;
}
```

- Prefikslar 1-indeksli, $p_0=0$: `pos = 0` ("hech narsa sotib olinmagan") doim "ha".
- `long long`: $p_n$ $2\cdot10^5\cdot10^9=2\cdot10^{14}$ gacha yetadi, $S$ esa $10^{15}$ gacha — ikkalasi ham `int` ga sig'maydi.
- `next <= n` tekshiruvi `p[next]` dan oldin turadi: aks holda massiv chegarasidan chiqib ketamiz. `&&` ikkinchi shartni birinchisi rost bo'lgandagina hisoblaydi.
- $k\le17$ bo'lgani uchun `1 << k` `int` da xavfsiz. $n$ oldindan ma'lum bo'lmasa, `LOG = __lg(n)` (GCC funksiyasi, $n$ ning eng yuqori yoqilgan biti raqami) olish mumkin: $2^{LOG+1}-1\ge n$.

## Misol

$p=[0,3,4,8,9,14,23,25,31]$. $k\ge4$ da `next` $\ge16>8$, shuning uchun bu qadamlar hech narsa qilmaydi. $S=23$ uchun qolgan qadamlar:

| $k$ | $2^k$ | `next` | $p_{\text{next}}$ | $p_{\text{next}}\le23$? | `pos` |
|---|---|---|---|---|---|
| 3 | 8 | 8 | 31 | yo'q | 0 |
| 2 | 4 | 4 | 9 | ha | 4 |
| 1 | 2 | 6 | 23 | ha | 6 |
| 0 | 1 | 7 | 25 | yo'q | 6 |

Javob $6=110_2$. $S=10$ uchun:

| $k$ | $2^k$ | `next` | $p_{\text{next}}$ | $p_{\text{next}}\le10$? | `pos` |
|---|---|---|---|---|---|
| 3 | 8 | 8 | 31 | yo'q | 0 |
| 2 | 4 | 4 | 9 | ha | 4 |
| 1 | 2 | 6 | 23 | yo'q | 4 |
| 0 | 1 | 5 | 14 | yo'q | 4 |

Javob $4=100_2$. $S=100$ da birinchi sakrashning o'zi qabul qilinadi ($p_8=31\le100$) va `pos` $=8=1000_2$, $S=0$ da birorta sakrash qabul qilinmaydi. Har bir so'rovda aynan 18 ta qadam bajariladi, qadamlar soni javobga bog'liq emas.

## Murakkablik

Prefikslar $O(n)$, har bir so'rov $LOG+1=18$ ta qadam, ya'ni $O(\log n)$. Umumiy vaqt **$O(n+q\log n)$**, xotira **$O(n)$**.

Bizning chegaralarda $2\cdot10^5\cdot18=3{,}6\cdot10^6$ ta taqqoslash. Bu oddiy ikkilik qidiruv bilan bir xil: u ham $\lceil\log_2(n+1)\rceil=18$ qadam qiladi. Xotira: $2\cdot10^5+1$ ta `long long`, taxminan 1,6 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish ma'lumotlari o'qilgan deb hisoblaymiz.

### Eng kichik javob: oxirgi "yo'q" va $+1$

"Javob bo'yicha ikkilik qidiruv" darsidagi printerlar masalasini sakrashlar bilan yechamiz. U yerda `check(T)` — "$T$ soniyada kamida $m$ ta sahifa chiqadimi?" — "yo'q…ha" ko'rinishida va eng kichik "ha" kerak. Endi chap guruh "yo'q", shuning uchun `pos` oxirgi "yo'q"ni yig'adi:

```cpp
long long pos = 0;  // check(pos) = "yo'q": 0 soniyada birorta sahifa chiqmaydi
for (int b = 60; b >= 0; b--) {
    long long next = pos + (1LL << b);
    if (!check(next, k, m)) pos = next;  // next ham "yo'q" — sakraymiz
}
// javob — pos + 1 (birinchi "ha")
```

Javob $10^{18}$ dan oshmaydi, $2^0+\dots+2^{60}=2^{61}-1\approx2{,}3\cdot10^{18}$ esa undan katta, `long long` ga ham sig'adi. Massiv yo'q, shuning uchun chegara tekshiruvi ham kerak emas: `check` istalgan $T$ uchun ishlaydi. $k=[2,3,7]$, $m=10$ uchun 8, 2, 1 lik sakrashlar qabul qilinadi: $pos=11=1011_2$, javob 12. Vaqt $O(61\cdot n)$.

### Chegarasi noma'lum: eksponensial qidiruv

Ba'zan `hi` ni oldindan baholash qiyin yoki javob odatda chegaradan ancha kichik bo'ladi. Unda **eksponensial qidiruv (exponential search, galloping)** qilinadi: $1,2,4,8,\dots$ ni tekshirib, birinchi "ha" bo'lgan ikkining darajasini topamiz, keyin oddiy ikkilik qidiruv qilamiz. Masalan, $1+2+\dots+x=\frac{x(x+1)}{2}\ge S$ bo'ladigan eng kichik $x$ ($1\le S\le10^{18}$):

```cpp
bool enough(long long x, long long S) { return x * (x + 1) / 2 >= S; }

long long hi = 1;
while (!enough(hi, S)) hi *= 2;  // birinchi "ha" bo'lgan ikkining darajasi
long long lo = hi / 2;           // "yo'q": oldingi daraja (hi = 1 bo'lsa 0)
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;
    if (enough(mid, S)) hi = mid;
    else lo = mid;
}
// javob — hi
```

$S=20$ uchun 1, 2, 4 "yo'q", 8 "ha"; keyin $[4,8]$ da 6 va 5 tekshiriladi — javob 6, jami 6 ta tekshiruv. Umuman, tekshiruvlar soni taxminan $2\log_2 t$, bu yerda $t$ — javob: u kichik bo'lsa, qidiruv ham qisqa. $S=10^{18}$ da javob $1\,414\,213\,562<2^{31}$, `hi` $2^{31}$ dan oshmaydi va $x(x+1)\approx4{,}6\cdot10^{18}$ `long long` ga sig'adi. Saralangan massivda javob boshiga yaqin bo'lganda ham shu usul $O(\log n)$ o'rniga $O(\log t)$ qadam qiladi.

### Bitma-bit butun kvadrat ildiz

"Haqiqiy sonlarda ikkilik qidiruv" darsida `(long long)sqrt(n)` $n=10^{18}-1$ da xato berishini ko'rgandik. $\lfloor\sqrt n\rfloor$ ni bitma-bit quramiz:

```cpp
long long r = 0;  // r * r <= n doim bajariladi
for (int b = 29; b >= 0; b--) {
    long long c = r + (1LL << b);
    if (c * c <= n) r = c;
}
// r = floor(sqrt(n)), 0 <= n <= 10^18
```

$\sqrt{10^{18}}=10^9<2^{30}$, shuning uchun 29-bitdan boshlash yetadi. $c<2^{30}$ bo'lgani uchun $c^2<2^{60}\approx1{,}15\cdot10^{18}$ — to'lib ketish yo'q. $n=10^{18}-1$ uchun $r=999\,999\,999$, $n=99$ uchun $r=9$.

Bir nuqtadan $2^k$ qadam oldinga sakrash g'oyasi **ikkilik ko'tarilish (binary lifting)** va Fenwick daraxtida pastga tushish kabi ilg'or usullarning asosi. U yerda ixtiyoriy `mid` dagi qiymatni hisoblab bo'lmaydi, lekin `pos` dan $2^k$ qadam keyingi holat oldindan saqlab qo'yiladi.

## Ko'p uchraydigan xatolar

### `LOG` ni kichik olish

Toshlar yig'indisi $2^{LOG+1}-1$ javobdan kichik bo'lsa, katta javoblarga yetib bo'lmaydi. $n=2\cdot10^5$, `LOG = 16` va hamma tovar narxi 1 bo'lsa, boy xaridor uchun dastur $200\,000$ o'rniga $2^{17}-1=131\,071$ chiqaradi. Doim $2^{LOG+1}-1\ge$ eng katta mumkin bo'lgan javob ekanini tekshiring.

### Chegara tekshiruvini unutish

`if (p[next] <= s)` deb yozsangiz, `next` $n$ dan oshganda massivdan tashqaridagi xotira o'qiladi. Dastur ba'zan to'g'ri ishlaydi, ba'zan ishdan chiqadi — bunday xatoni topish qiyin. `next <= n` sharti birinchi turishi shart.

### Eng kichik javobda $+1$ ni unutish

Chap guruh "yo'q" bo'lsa, `pos` oxirgi "yo'q"da to'xtaydi. Printerlar misolida `pos` $=11$, 11 soniyada esa atigi 9 ta sahifa chiqadi. Javob `pos + 1` $=12$. Har safar avval "chap guruh qaysi — «ha»mi yoki «yo'q»mi?" deb yozib oling.

> [!WARNING]
> Katta sakrashlarda `1 << b` emas, `1LL << b` yozing. `1` — 32 bitli `int`: $b=31$ da `1 << b` manfiy son beradi, $b\ge32$ da esa bu **aniqlanmagan xatti-harakat (undefined behavior)**. Natijani `long long` ga yozish uni tuzatmaydi. Printerlar variantida $b$ 60 gacha boradi: `1 << b` bilan dastur jim turib noto'g'ri javob berishi mumkin, natija esa kompilyator va optimallashtirish darajasiga qarab o'zgaradi.

## Xulosa

- Javobni ikkining darajalaridan, kattasidan kichigiga qarab yig'amiz: $pos+2^k\le n$ va $P(pos+2^k)$ "ha" bo'lsa, `pos += 1 << k`.
- `pos` doim chap guruhda — u `lo` ning vazifasini bajaradi. Eng katta "ha" — `pos`, eng kichik "ha" — `pos + 1`.
- Qabul qilingan sakrashlar javobning ikkilik yozuvidagi birlar; $2^{LOG+1}-1$ eng katta javobdan kichik bo'lmasin.
- Chegarasi noma'lum bo'lsa — eksponensial qidiruv: `hi` ni ikkilantirib birinchi "ha"ni topamiz, keyin $[hi/2,hi]$ da qidiramiz, jami $O(\log t)$, $t$ — javob.
- Katta darajalar uchun `1LL << k`, massivda esa chegara tekshiruvi shart.

**Qachon kerak?** Monoton predikat bo'yicha qidiruvda `mid` siz, xatosiz shablon kerak bo'lganda; javob chegarasi noma'lum bo'lganda; javobni bitma-bit qurish tabiiy bo'lgan masalalarda. Keyingi darsda skanlayn usuli bilan oraliqlar va hodisalarni qayta ishlashni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ikkining darajalari bo'yicha qidiruv | Binary search by powers of two | Javobni $2^{LOG},\dots,2^1,2^0$ sakrashlardan yig'adigan ikkilik qidiruv. |
| Sakrash | Jump | `pos` ni $2^k$ ga oldinga surish. |
| Eksponensial qidiruv | Exponential search, galloping | Chegarani $1,2,4,\dots$ qilib ikkilantirib topib, keyin ikkilik qidiruv qilish. |
| Ikkilik ko'tarilish | Binary lifting | Har bir holatdan $2^k$ qadam keyingi holatni saqlab, sakrashlar bilan yurish usuli. |
| Aniqlanmagan xatti-harakat | Undefined behavior | Standart natijasini kafolatlamaydigan amal (masalan, 32 bitli `int` ni 32 va undan ortiq bitga siljitish). |

### O'zingizni tekshiring

1. Namunadagi $p$ uchun $S=14$ bo'lsa, qaysi sakrashlar qabul qilinadi va javob nechaga teng?
2. $n\le10^6$ bo'lsa, `LOG` kamida nechaga teng bo'lishi kerak?
3. Nega sakrashlarni kichikdan kattaga qilish noto'g'ri? Kichik misol keltiring.
4. Eksponensial qidiruvda `lo = hi / 2` nega doim "yo'q"?
5. Bitma-bit kvadrat ildizda $n=50$ uchun `r` qanday o'zgaradi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 8 lik: $p_8=31>14$ — yo'q. 4 lik: $p_4=9\le14$ — ha, `pos` $=4$. 2 lik: $p_6=23>14$ — yo'q. 1 lik: $p_5=14\le14$ — ha, `pos` $=5$. Javob $5=101_2$.
2. $2^{LOG+1}-1\ge10^6$ kerak: $2^{20}-1=1\,048\,575$, demak `LOG = 19`.
3. Kichik sakrash erta olinsa, keyin qaytarib bo'lmaydi. $t=2$ da: 1 lik qabul ($pos=1$), $1+2=3$ va $1+4=5$ rad etiladi — natija 1.
4. $hi=1$ bo'lsa, $lo=0$ va $x=0$ da yig'indi $0<S$. Aks holda $hi/2$ sikl ichida tekshirilgan va "yo'q" bergan — aynan shuning uchun sikl davom etgan.
5. $b\ge3$ da $c\ge8$, $c^2\ge64>50$ — rad. $b=2$: $c=4$, $16\le50$ — $r=4$. $b=1$: $c=6$, $36\le50$ — $r=6$. $b=0$: $c=7$, $49\le50$ — $r=7$. Javob $7=111_2$.

</details>
