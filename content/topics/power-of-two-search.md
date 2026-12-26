---
summary: "Javobni ikkining kamayuvchi darajalari bilan sakrab topish, chegarasi noma'lum qidiruv va ikkilik ko'tarilish jadvali."
prerequisites: [binary-search, bit-operations]
---

## Kirish

Pallali tarozida yukni tortmoqchisiz. Sizda 1, 2, 4, 8 va hokazo grammlik bittadan tosh bor. Eng katta toshdan boshlaysiz. Palla yukdan og'ir kelsa, toshni olib qo'yasiz, aks holda qoldirasiz. Eng kichik toshgacha shunday qilsangiz, qolgan toshlar yukka aynan teng bo'ladi.

Bu darsda massivdagi o'rinni shu usul bilan, `mid` siz topishni o'rganasiz. Keyin "$10^{18}$ qadamdan keyin qayerda bo'lamiz?" degan savolga ham javob berasiz.

## Muammo

Do'konda $n$ ta tovar qatorda turibdi, $i$-tovarning narxi $a_i$. Xaridor tovarlarni chapdan boshlab ketma-ket oladi va puli yetmagan birinchi tovarda to'xtaydi. $q$ ta xaridor bor, $j$-xaridorning puli $S_j$. Har bir xaridor nechta tovar oladi? Xaridorlar bir-biriga bog'liq emas: har biri uchun hamma tovar joyida.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $a_1,\dots,a_n$, uchinchi qatorda $S_1,\dots,S_q$.
- **Chiqish:** har bir xaridorga alohida qatorda tovarlar soni.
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

10 so'mga to'rtta tovar olinadi: $3+1+4+1=9$. Beshinchisi 5 so'm turadi, 1 so'm qoldi. 23 so'm esa aynan oltita tovarga yetadi.

Eng sodda usul — har bir xaridor bilan qator bo'ylab yurish:

```cpp
int cnt = 0;
while (cnt < n && a[cnt + 1] <= s) {
    s -= a[cnt + 1];
    cnt++;
}
```

Boy xaridorlar hamma tovarni oladi. Unda jami $nq=200\,000\cdot200\,000=4\cdot10^{10}$ ta qadam bo'ladi, bu 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? Har bir xaridor bittadan qadam tashlaydi. 23 so'mli xaridor birinchi to'rt tovarga puli yetishini bir qarashda bilsa, ularni bittalab sanamas edi.

## G'oya

### Katta qadamdan boshlaymiz

Birinchi $k$ ta tovarning jami narxini "Prefiks yig'indi" darsidagidek oldindan hisoblaymiz:

```text
k      0  1  2  3  4  5  6  7  8
p[k]   0  3  4  8  9 14 23 25 31
```

Endi istalgan sondagi tovarning narxi bir qarashda ma'lum. 23 so'mli xaridorni olamiz. U hozir 0-o'rinda turibdi va 8, 4, 2, 1 uzunlikdagi sakrashlarni sinaydi. Uzunroqlari kerak emas: tovar atigi 8 ta.

| Sakrash | Qayerga | Narx | Yetadimi |
|---|---|---|---|
| $8$ | $0+8=8$ | $31$ | yo'q |
| $4$ | $0+4=4$ | $9$ | ha |
| $2$ | $4+2=6$ | $23$ | ha |
| $1$ | $6+1=7$ | $25$ | yo'q |

1. 8 ta tovar 31 so'm. Pul yetmaydi, joyida qoladi.
2. 4 ta tovar 9 so'm. Yetadi: 4-o'ringa sakraydi.
3. Yana 2 ta tovar qo'shilsa, jami 23 so'm. Aynan yetadi: 6-o'ringa sakraydi.
4. Yana bittasi bilan 25 so'm. Yetmaydi.

Javob — 6. Uni $4+2$ sakrashlardan yig'dik. Ikkilik yozuvda $6=110_2$: 4 va 2 olindi, 1 olinmadi.

**Har bir uzunlik kattasidan kichigiga qarab bir marta sinaladi, olingan sakrashlar esa javobning ikkilik yozuvidagi birlardir.**

### Ikkining darajalari bo'yicha qidiruv

Bu usul **ikkining darajalari bo'yicha qidiruv (binary search by powers of two)** deyiladi. Turgan o'rnimiz — `pos`. Uni $2^k$ ga oldinga surish — **sakrash (jump)**.

1. `pos = 0` dan boshlaymiz.
2. `k` ni `LOG` dan 0 gacha kamaytiramiz.
3. `next = pos + 2^k` massiv ichida bo'lsa va `p[next] <= S` bo'lsa, `pos = next`.
4. Javob — `pos`.

`LOG` ni shunday olamizki, hamma sakrashlar yig'indisi $n$ dan kam bo'lmasin. $n\le2\cdot10^5$ da `LOG = 17` yetadi: $1+2+4+\dots+2^{17}=2^{18}-1=262\,143$.

> [!IMPORTANT]
> `pos` doim "ha" guruhida turadi, xuddi ikkilik qidiruvdagi `lo` kabi. Shuning uchun javob — oxirgi "ha". Birinchi "ha" kerak bo'lsa (avval "yo'q", keyin "ha"), "yo'q" bo'lganda sakraymiz va javob `pos + 1` bo'ladi.

> [!NOTE]
> To'xtang va o'ylang: sakrashlarni kichigidan boshlasak, ya'ni 1, 2, 4, 8 tartibida sinasak bo'ladimi? 4 so'mli xaridorda tekshiring.

<details>
<summary>Javobni ko'rish</summary>

Bo'lmaydi. To'g'ri javob 2: $3+1=4$. Kichigidan boshlasak, avval 1 ga sakraymiz. Keyin $1+2=3$ ta tovar 8 so'm, $1+4=5$ ta tovar 14 so'm — yetmaydi. Natija 1 bo'lib qoladi: erta olingan kichik sakrashni qaytarib bo'lmaydi.

</details>

### Nega bu to'g'ri?

Narxlar musbat, demak `p` o'sadi: avval "yetadi", keyin "yetmaydi". Bu — monoton predikat.

Uzunligi $2^k$ bo'lgan sakrash sinalgandan keyin javobgacha $2^k$ dan kam qadam qoladi. Namunada: 8 dan keyin 6 qadam qoldi, 4 dan keyin 2 qadam, 2 dan keyin 0. Oxirgi, 1 uzunlikdagi sakrashdan keyin 1 dan kam, ya'ni 0 qadam qoladi.

<details>
<summary>To'liq isbot</summary>

$t$ — javob. Boshida $t-pos=t\le n<2^{LOG+1}$. $2^k$ ni sinashdan oldin $t-pos<2^{k+1}$ bo'lsin.

$t-pos\ge2^k$ bo'lsa, $pos+2^k\le t$, predikat "ha" va sakraymiz. Qolgan masofa $2^{k+1}-2^k=2^k$ dan kichik. $t-pos<2^k$ bo'lsa, $pos+2^k>t$, sakramaymiz va masofa $2^k$ dan kichikligicha qoladi. $k=0$ dan keyin $0\le t-pos<1$, demak $pos=t$.

</details>

## Amalga oshirish

Jadvaldagi "Qayerga" ustuni kodda — `next`. "Bit amallari" darsidan eslang: `1 << k` — bu $2^k$.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    vector<long long> p(n + 1, 0);  // p[i] — birinchi i ta tovarning jami narxi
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

- `next <= n` sharti `p[next]` dan oldin turadi. U yolg'on bo'lsa, `&&` ikkinchi shartni hisoblamaydi.
- `long long` kerak: jami narx $2\cdot10^{14}$ gacha, pul esa $10^{15}$ gacha.
- `LOG` ni kattaroq olish zarar qilmaydi: ortiqcha sakrashlar massivdan chiqadi va rad etiladi.

## Misol

Beshta tovar: $a=[5,1,1,4,2]$, demak $p=[0,5,6,7,11,13]$. $k\ge3$ da sakrash massivdan chiqadi, shuning uchun $k=2$ dan boshlaymiz. Avval $S=7$:

| $k$ | $\mathtt{next}$ | $\mathtt{p[next]}$ | $\mathtt{pos}$ | Harakat |
|---|---|---|---|---|
| 2 | $4$ | $11$ | $0$ | qimmat |
| 1 | $2$ | $6$ | $2$ | sakraymiz |
| 0 | $3$ | $7$ | $3$ | sakraymiz |

Javob $3=2+1$. Endi $S=12$:

| $k$ | $\mathtt{next}$ | $\mathtt{p[next]}$ | $\mathtt{pos}$ | Harakat |
|---|---|---|---|---|
| 2 | $4$ | $11$ | $4$ | sakraymiz |
| 1 | ? | ? | ? | ? |
| 0 | ? | ? | ? | ? |

Oxirgi ikki qatorni o'zingiz to'ldiring. Ulardan birida `p[next]` ni o'qib bo'lmaydi. $S=4$ bo'lsa-chi, javob nechta?

<details>
<summary>Tekshirish</summary>

$k=1$: `next = 6`, bu $n=5$ dan katta. `p[6]` o'qilmaydi, `pos = 4` qoladi.

$k=0$: `next = 5`, `p[5] = 13` qimmat, `pos = 4`. Javob 4.

$S=4$ da birinchi tovarning o'zi 5 so'm turadi. Birorta sakrash olinmaydi, javob 0.

</details>

## Murakkablik

`p` ni tuzish $O(n)$. Har bir xaridor 18 ta sakrashni sinaydi, chunki $n$ ga yetish uchun shuncha daraja kerak, ya'ni $O(\log n)$. Umumiy vaqt **$O(n+q\log n)$**, xotira $O(n)$.

Eng katta cheklovda bu $18\cdot2\cdot10^5=3{,}6\cdot10^6$ ta tekshiruv, sodda usulda esa $4\cdot10^{10}$ ta qadam edi. "Ikkilik qidiruv asoslari" darsidagi `lo`/`hi` shabloni ham shuncha tekshiruv qiladi. Sakrashlarning asosiy foydasi oxirgi variantda ko'rinadi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan deb hisoblaymiz.

### Chegarasi noma'lum: eksponensial qidiruv

"$1+2+\dots+x$ yig'indisi birinchi marta qaysi $x$ da $S$ ga yetadi? $1\le S\le10^{18}$."

`hi` ni qanday tanlashni bilmasak, uni ham ikkining darajalari bilan topamiz. 1, 2, 4, 8 va hokazo sonlarni birinchi "ha" gacha sinaymiz. Keyin odatdagi ikkilik qidiruv qilamiz. Bu — **eksponensial qidiruv (exponential search)**.

```cpp
bool enough(long long x, long long S) { return x * (x + 1) / 2 >= S; }

long long hi = 1;
while (!enough(hi, S)) hi *= 2;
long long lo = hi / 2;  // "yo'q": oldingi daraja yoki 0
while (hi - lo > 1) {
    long long mid = lo + (hi - lo) / 2;
    if (enough(mid, S)) hi = mid;
    else lo = mid;
}
// javob — hi
```

$S=20$ da 1, 2, 4 yetmaydi, 8 yetadi. Keyin 4 va 8 orasida 6 topiladi. Javob kichik bo'lsa, qidiruv ham qisqa.

### Ikkilik ko'tarilish: $K$ qadamdan keyin qayerdamiz?

"$n$ ta xona bor. Har birida bitta eshik: $v$-xonadan `nxt[v]`-xonaga olib boradi. $a$-xonadan boshlab $K$ ta eshikdan o'tsak, qayerga kelamiz? $n\le2\cdot10^5$, $K\le10^{18}$, so'rovlar ko'p."

Bittalab yurib bo'lmaydi. Lekin 1 qadamlik manzillardan 2 qadamlik, ulardan 4 qadamlik manzillarni topish mumkin. `up[k][v]` — $v$ dan $2^k$ qadam keyingi xona. $2^k$ qadam — ketma-ket ikkita $2^{k-1}$ qadam:

$$
\mathtt{up[k][v]}=\mathtt{up[k-1][up[k-1][v]]}
$$

Masalan, `nxt` $=[3,5,4,2,4]$ (xonalar 1 dan):

| Xona | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|
| 1 qadam | $3$ | $5$ | $4$ | $2$ | $4$ |
| 2 qadam | $4$ | $4$ | $2$ | $5$ | $2$ |
| 4 qadam | $5$ | $5$ | $4$ | $2$ | $4$ |

1-xonadan 2 qadam: $1\to3\to4$. 6 qadam esa $6=2+4$: 2 qadamda 4-xona, undan 4 qadamda 2-xona. Javob 2.

Jadval — "Prefiks yig'indi" darsidagi `vector<vector<int>>`:

```cpp
const int LOG = 60;  // 2^60 > 10^18: k = 0..59 yetadi
vector<vector<int>> up(LOG, vector<int>(n + 1));
up[0] = nxt;
for (int k = 1; k < LOG; k++)
    for (int v = 1; v <= n; v++)
        up[k][v] = up[k - 1][up[k - 1][v]];

// Har bir so'rov: a-xonadan K qadam
int v = a;
for (int k = 0; k < LOG; k++)
    if ((K >> k) & 1) v = up[k][v];  // K da 2^k bor
```

Bu usul **ikkilik ko'tarilish (binary lifting)** deyiladi. Sakrash — ikkinchi qadam, birinchisi — jadval tuzish. $K$ oldindan ma'lum, shuning uchun sakrashlar tartibi muhim emas. Jadval $60n=1{,}2\cdot10^7$ ta son, taxminan 48 MB. Har bir so'rov — 60 ta amal.

## Ko'p uchraydigan xatolar

### `LOG` ni kichik olish

$n=2\cdot10^5$, `LOG = 16`, hamma narx 1 bo'lsin. Boy xaridor uchun 200 000 o'rniga $131\,071$ chiqadi: $1+2+\dots+2^{16}$ bundan oshmaydi. Tuzatish: $2^{LOG+1}-1\ge n$ ekanini tekshiring.

### Chegara tekshiruvini unutish

`if (p[next] <= s)` deb yozilsa, `next` $n$ dan oshganda massivdan tashqaridagi xotira o'qiladi. $n=1$ dayoq $k=17$ uchun `p[131072]` so'raladi. Tuzatish: avval `next <= n`.

### Jadval qatorini chala tayyorlash

Tashqi sikl `v` bo'yicha, ichkisi `k` bo'yicha bo'lsa, `up[k - 1][…]` hali to'ldirilmagan xonaga tegishi mumkin. `nxt` $=[2,3,1]$ da `up[2][1]` 2 o'rniga 0 chiqadi: `up[1][3]` hali bo'sh. Tuzatish: avval bitta `k` uchun hamma `v`, keyin keyingi `k`.

### `1LL` o'rniga `1`

> [!WARNING]
> $K$ ning bitini `K & (1 << k)` bilan tekshirmang. `1` — 32 bitli `int`, uni 32 va undan ko'p bitga surish — **aniqlanmagan xatti-harakat (undefined behavior)**: C++ natijani kafolatlamaydi. `nxt` $=[2,3,1]$, $a=1$, $K=1$ da to'g'ri javob 2, bizning kompyuterda esa 3 chiqdi. Tuzatish: `(K >> k) & 1` yoki `1LL << k`.

## Xulosa

- Javobni ikkining darajalaridan yig'amiz: kattasidan kichigiga, har biri bir marta sinaladi.
- `pos` doim "ha" guruhida, javob — oxirgi "ha". Birinchi "ha" kerak bo'lsa, `pos + 1`.
- $2^{LOG+1}-1$ eng katta javobdan kam bo'lmasin, massivda `next <= n` tekshirilsin.
- `up[k][v]` jadvali bilan $10^{18}$ qadam ham 60 ta sakrashga aylanadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "nechta birinchi element sig'adi", so'rovlar ko'p | prefiks yig'indi va sakrashlar |
| monoton shart, lekin javobning yuqori chegarasi noma'lum | eksponensial qidiruv |
| "$K$ qadamdan keyin qayerda", $K\le10^{18}$ | `up[k][v]` jadvali |
| har holatdan bitta "keyingi" holat bor, sodda usul bittalab yuradi | $2^k$ qadamlik manzillarni saqlang |

**Ishlamaydi:** predikat monoton bo'lmasa. Narxlar manfiy ham bo'lsa, `p` kamayishi mumkin: katta sakrash rad etilgani kichikroq javob haqida hech narsa aytmaydi. Ikkilik ko'tarilishda esa har holatdan aynan bitta "keyingi" bo'lishi shart. Eshik bir nechta bo'lsa, manzil bitta emas.

**Adashtirmang:** `mid` dagi qiymatni darhol bilsangiz, `lo`/`hi` shabloni ham xuddi shunday tez. Sakrash esa faqat "$2^k$ qadamdan keyin nima bo'ladi" ma'lum bo'lganda ham ishlaydi.

Keyingi darsda kesmalarni hodisalarga ajratib, chapdan o'ngga bir marta ko'rib chiqamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ikkining darajalari bo'yicha qidiruv | Binary search by powers of two | Javobni $2^{LOG},\dots,2,1$ sakrashlardan yig'adigan ikkilik qidiruv. |
| Sakrash | Jump | `pos` ni $2^k$ ga oldinga surish. |
| Eksponensial qidiruv | Exponential search, galloping | Yuqori chegarani 1, 2, 4, 8 deb topib, keyin ikkilik qidiruv qilish. |
| Ikkilik ko'tarilish | Binary lifting | Har holatdan $2^k$ qadam keyingi holatni saqlab, sakrab yurish. |
| Aniqlanmagan xatti-harakat | Undefined behavior | C++ natijasini kafolatlamaydigan amal. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: namunadagi `p` uchun $S=14$. Qaysi sakrashlar olinadi, javob nechta?
2. $n\le10^6$ bo'lsa, `LOG` kamida nechta bo'lishi kerak?
3. Variantdagi jadvaldan toping: 1-xonadan 5 qadamdan keyin qaysi xonadamiz?
4. Bu yerda shu usul ishlaydimi? "$r\cdot r\le n$ bo'lgan eng katta butun $r$ ni toping, $n\le10^{18}$."
5. Xato qayerda? Birinchi "ha" izlandi, "yo'q" bo'lganda sakraldi, oxirida `pos` chiqarildi.

<details>
<summary>Javoblarni ko'rish</summary>

1. 8 yo'q (31), 4 ha (9), 2 yo'q (23), 1 ha (14). Javob $4+1=5$.
2. 19: $2^{20}-1=1\,048\,575\ge10^6$. 18 bilan $524\,287$ gacha yetamiz.
3. $5=1+4$. 1 qadamda 3-xona, undan 4 qadamda 4-xona.
4. Ishlaydi: shart avval "ha", keyin "yo'q". $r\le10^9<2^{30}$, shuning uchun $2^{29}$ dan boshlaymiz. Kasr sonlar kerak emas, yaxlitlash xatosi ham yo'q.
5. `pos` — oxirgi "yo'q". Javob `pos + 1`.

</details>
