---
summary: "Har qadamda eng yaxshi ko'ringan tanlov: tadbirlarni tanlash, almashtirish usuli bilan isbot va qarshi misollar."
prerequisites: [brute-force]
---

## Kirish

Maktab majlislar zaliga bir kunlik 7 ta so'rov tushdi. Har bir so'rovda tadbir qachon boshlanib, qachon tugashi yozilgan, zalda esa bir vaqtda faqat bitta tadbir o'tishi mumkin. Zal mas'uli iloji boricha ko'p so'rovni qondirmoqchi. Birinchi xayolga keladigan qoida — "kim ertaroq boshlasa, zal o'shaniki" — bu yerda 4 ta o'rniga atigi 2 ta tadbir beradi. Bu darsda har qadamda bitta "eng yaxshi" tanlov qiladigan algoritmlarni, ularning to'g'riligini isbotlashni va noto'g'ri tanlovni brute force bilan fosh qilishni o'rganasiz.

## Muammo

$n$ ta tadbir berilgan: $i$-tadbir $l_i$ vaqtda boshlanadi va $r_i$ vaqtda tugaydi. U zalni $[l_i,r_i)$ vaqt oralig'ida band qiladi: $l_i$ oraliqqa kiradi, $r_i$ esa kirmaydi. Bunday oraliq **yarim ochiq oraliq (half-open interval)** deyiladi. Demak, bir tadbir tugagan daqiqada keyingisi boshlanishi mumkin. Ikki tadbirning oraliqlari umumiy vaqt nuqtasiga ega bo'lsa, ular **kesishadi (overlap)**. Hech qaysi ikkitasi kesishmaydigan eng ko'p tadbirni tanlang.

- **Kirish:** birinchi qatorda $n$, keyingi $n$ ta qatorda $l_i$ va $r_i$.
- **Chiqish:** o'zaro kesishmaydigan tadbirlarning eng katta soni.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $0\le l_i<r_i\le10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
7
1 10
2 4
3 6
4 7
7 9
8 11
10 12
```

Chiqish:

```text
4
```

$[2,4)$, $[4,7)$, $[7,9)$ va $[10,12)$ ni tanlash mumkin: har biri oldingisi tugagan paytda yoki undan keyin boshlanadi. Beshta tadbir tanlab bo'lmasligini quyida isbotlaymiz.

Eng sodda yo'l — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagidek barcha $2^n$ ta qism to'plamni ko'rib, kesishmaydiganlari ichidan eng kattasini olish. $n=40$ da ham bu $2^{40}\approx1{,}1\cdot10^{12}$ ta qism to'plam — "Brute force va Big-O" darsidagi baho bo'yicha vaqtga sig'maydi, $n=2\cdot10^5$ haqida esa gapirmasa ham bo'ladi.

## G'oya

### Qaysi tadbirdan boshlaymiz?

Javobdagi tadbirlarni vaqt bo'yicha tizsak, ulardan biri birinchi turadi. Uni qanday tanlaymiz? Uchta tabiiy taklif bor.

1. **Eng erta boshlanadigani.** Namunada bu $[1,10)$. U deyarli butun kunni egallaydi, undan keyin faqat $[10,12)$ sig'adi: jami 2 ta tadbir, optimal javob esa 4.
2. **Eng qisqasi.** $[1,5)$, $[4,7)$, $[6,10)$ tadbirlarini oling. Eng qisqasi $[4,7)$, lekin u qolgan ikkalasi bilan kesishadi: jami 1 ta. Holbuki $[1,5)$ va $[6,10)$ ni birga olish mumkin.
3. **Eng erta tugaydigani.** Zal qanchalik tez bo'shasa, keyingi tadbirlarga shuncha ko'p vaqt qoladi.

Algoritm noto'g'ri javob beradigan aniq kirish **qarshi misol (counterexample)** deyiladi. Dastlabki ikki taklifni bittadan qarshi misol rad etdi. Uchinchisi uchun qarshi misol yo'q — buni quyida isbotlaymiz.

Javobni qadam-baqadam quradigan, har qadamda hozircha eng yaxshi ko'ringan tanlovni qilib, unga hech qachon qaytmaydigan algoritm **ochko'z (greedy) algoritm** deyiladi. "Backtracking" darsidagi qidiruvdan farqli, u tanlovni bekor qilmaydi va boshqa variantlarni sinamaydi. Shuning uchun tez ishlaydi, lekin mezon noto'g'ri bo'lsa, jimgina noto'g'ri javob beradi. Uchala taklif ham greedy algoritm — faqat bittasi to'g'ri.

### Algoritm: tugash vaqti bo'yicha saralash

1. Tadbirlarni $r_i$ bo'yicha o'sish tartibida saralaymiz.
2. `last` — oxirgi tanlangan tadbirning tugash vaqti. Boshida hech narsa tanlanmagan, shuning uchun `last` barcha $l_i$ dan kichik bo'lsin.
3. Tadbirlarni saralangan tartibda ko'ramiz. $l_i\ge$ `last` bo'lsa, tadbirni olamiz va `last` $=r_i$ qilamiz. Aks holda uni tashlab ketamiz.

Nega faqat oxirgi tanlangan tadbir bilan solishtirish yetarli? Tanlanganlar ichida eng kech tugaydigani aynan oxirgisi. Yangi tadbir u tugagandan keyin boshlansa, oldingilarning hammasidan keyin boshlanadi.

> [!NOTE]
> To'xtang va o'ylang: tugash vaqtlari teng bo'lgan tadbirlar saralangan ro'yxatda qaysi tartibda turishi javobga ta'sir qiladimi?

Yo'q. Tugash vaqti $r$ bo'lgan guruhda $l\ge$ `last` bo'lgan tadbir bo'lsa, greedy ulardan aynan bittasini oladi va `last` $=r$ bo'ladi, qolganlari esa $l<r$ bo'lgani uchun tashlanadi. Bo'lmasa, guruhdan hech narsa olinmaydi. Ikkala holatda ham sanoq va `last` tartibga bog'liq emas.

### Nega bu to'g'ri?

Isbot **almashtirish usuli (exchange argument)** ga tayanadi: istalgan optimal javobni olib, uni yomonlashtirmasdan greedy tanloviga yaqinlashtiramiz.

$g$ — barcha tadbirlar ichida eng erta tugaydigani; greedy aynan uni birinchi oladi. Istalgan optimal javob $O$ ni olaylik va undagi eng erta tugaydigan tadbirni $o$ deb belgilaylik. Agar $g$ allaqachon $O$ ichida bo'lsa, almashtirish shart emas. Aks holda:

- $O$ dagi boshqa har bir $p$ tadbir $o$ bilan kesishmaydi, ya'ni undan butunlay oldin yoki butunlay keyin turadi. Oldin tursa, $o$ dan oldin tugagan bo'lardi — bu $o$ ning ta'rifiga zid. Demak, $l_p\ge r_o$.
- $g$ hammasidan erta tugaydi: $r_g\le r_o$. Shuning uchun $l_p\ge r_o\ge r_g$, ya'ni $p$ tadbir $g$ bilan ham kesishmaydi.
- $O$ da $o$ ni $g$ ga almashtirsak, hosil bo'lgan $O'$ ham to'g'ri javob va unda ham $|O|$ ta tadbir bor.

Demak, $g$ ni o'z ichiga olgan optimal javob mavjud: birinchi greedy qadam xato emas.

Qolgani tadbirlar soni bo'yicha induksiya. $l_i<r_g$ bo'lgan tadbirlar $g$ bilan kesishadi va ularni greedy hech qachon olmaydi, chunki `last` faqat o'sadi. Qolgan $l_i\ge r_g$ tadbirlar uchun xuddi shu masala hosil bo'ladi, greedy esa ular ustida aynan shu qoida bilan davom etadi.

$O'$ dagi $g$ dan boshqa $|O|-1$ ta tadbir shu kichikroq masalaning yechimi. Induksiya farazi bo'yicha greedy u yerda optimal, ya'ni kamida $|O|-1$ ta tadbir topadi. $g$ bilan birga kamida $|O|$ ta — demak, greedy javobi optimal.

Shu sxemani boshqa greedy masalalarda ham qo'llang: optimal javobning greedy tanlovidan farq qiladigan joyini toping, almashtiring va javob yomonlashmasligini ko'rsating. Almashtirish o'tmasa, bu qarshi misol qidirish uchun ishora. Masalan, eng qisqa $[4,7)$ ni optimal javobdagi $[1,5)$ o'rniga qo'ysak, u $[6,10)$ bilan kesishib qoladi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

// seg[i] = {r, l}: tugash vaqti birinchi turadi, shuning uchun
// sort juftliklarni aynan tugash vaqti bo'yicha tartiblaydi.
int maxEvents(vector<pair<int, int>> seg) {
    sort(seg.begin(), seg.end());
    int count = 0;
    int last = -1;  // oxirgi tanlangan tadbirning tugashi; hammasi l >= 0
    for (auto [r, l] : seg) {
        if (l >= last) {  // zal bo'sh: tadbirni olamiz
            count++;
            last = r;
        }
    }
    return count;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<pair<int, int>> seg(n);
    for (int i = 0; i < n; i++) {
        int l, r;
        cin >> l >> r;
        seg[i] = {r, l};
    }

    cout << maxEvents(seg) << '\n';
    return 0;
}
```

- Juftlik `{r, l}` tartibida saqlanadi: `sort` juftliklarni birinchi element bo'yicha tartiblaydi. `{l, r}` deb saqlash algoritmni jimgina "eng erta boshlanadigan" greedy'ga aylantiradi.
- `last = -1`, chunki barcha $l_i\ge0$: birinchi tadbir albatta olinadi.
- `l >= last` yarim ochiq oraliqlar uchun: $[2,4)$ dan keyin $[4,7)$ ham olinadi.
- Vaqtlar $10^9$ dan oshmaydi va hech narsa qo'shilmaydi, javob esa $n$ dan katta emas, shuning uchun `int` yetarli.
- Hisob alohida `maxEvents` funksiyasida: uni brute force bilan solishtirish oson. `seg` nusxa sifatida uzatiladi, saralash asl massivni o'zgartirmaydi.

## Misol

Namunadagi tadbirlar tugash vaqti bo'yicha saralangach, greedy quyidagicha ishlaydi:

| Qadam | Tadbir $[l,r)$ | `last` (oldin) | $l\ge$ `last`? | Qaror | `count` |
|---|---|---|---|---|---|
| 1 | $[2,4)$ | −1 | ha | olamiz, `last` = 4 | 1 |
| 2 | $[3,6)$ | 4 | yo'q: $3<4$ | tashlaymiz | 1 |
| 3 | $[4,7)$ | 4 | ha: $4=4$ | olamiz, `last` = 7 | 2 |
| 4 | $[7,9)$ | 7 | ha: $7=7$ | olamiz, `last` = 9 | 3 |
| 5 | $[1,10)$ | 9 | yo'q: $1<9$ | tashlaymiz | 3 |
| 6 | $[8,11)$ | 9 | yo'q: $8<9$ | tashlaymiz | 3 |
| 7 | $[10,12)$ | 9 | ha | olamiz, `last` = 12 | 4 |

Dastur 4 chiqaradi. 3- va 4-qadamlarda tadbir oldingisi tugagan daqiqada boshlanadi va `>=` tufayli olinadi. Kirishda birinchi turgan uzun $[1,10)$ saralangach beshinchi o'ringa tushdi.

## Murakkablik

Saralash $O(n\log n)$, bitta o'tish $O(n)$. Umumiy vaqt **$O(n\log n)$**, xotira **$O(n)$**.

$n=2\cdot10^5$ da $\log_2 n\approx17{,}6$, saralash taxminan $2\cdot10^5\cdot18\approx3{,}6\cdot10^6$ ta taqqoslash bajaradi. Xotirada $2\cdot10^5$ ta `int` juftligi, ya'ni $2\cdot10^5\cdot8=1{,}6\cdot10^6$ bayt — taxminan 1,6 MB. Tadbirlar tugash vaqti bo'yicha tartiblangan holda berilsa, saralash kerak emas va vaqt $O(n)$ ga tushadi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish allaqachon o'qilgan deb hisoblaymiz: kesmalar `seg` massivida `{r, l}` ko'rinishida saqlanib, `sort` bilan saralangan; xizmat vaqtlari `t` da, nominallar `c` da, summa `x` da turadi.

### Barcha kesmalarni teshadigan eng kam nuqta

Endi $[l_i,r_i]$ kesmalar yopiq — ikkala chet ham kiradi, $0\le l_i\le r_i\le10^9$. Son o'qiga eng kam butun nuqta qo'yib, har bir kesmada kamida bitta nuqta bo'lishiga erishish kerak. Masalan, $[1,3]$, $[2,5]$, $[4,8]$, $[6,7]$, $[9,10]$ uchun 3, 7 va 10 nuqtalari yetadi.

Greedy: eng erta tugaydigan teshilmagan kesmani olib, nuqtani uning **o'ng chetiga** qo'yamiz. Almashtirish isboti: bu kesma uchun qandaydir $p\le r$ nuqta baribir kerak. $p$ ni $r$ ga sursak, $p$ ni o'z ichiga olgan har bir teshilmagan kesma $r$ ni ham o'z ichiga oladi: u $p$ da yoki undan oldin boshlanadi va $r$ dan oldin tugamaydi.

```cpp
int points = 0;
int last = -1;  // oxirgi qo'yilgan nuqta; hali nuqta yo'q
for (auto [r, l] : seg) {
    if (l > last) {  // kesma hali teshilmagan
        points++;
        last = r;    // nuqtani iloji boricha o'ngga qo'yamiz
    }
}
```

Kod asosiy dasturdan faqat `>` bilan farq qiladi: kesma yopiq, shuning uchun $l=$ `last` bo'lsa, u allaqachon teshilgan. Bu aynan yopiq kesmalar uchun yozilgan asosiy greedy, shuning uchun javob o'zaro kesishmaydigan yopiq kesmalarning eng ko'p soniga ham teng. Vaqt $O(n\log n)$.

### Umumiy kutish vaqtini kamaytirish

Bitta kassaga $n$ ta mijoz keldi, $i$-mijozga xizmat $t_i$ daqiqa oladi. Mijozning kutishi — undan oldingilarga ketgan vaqtlar yig'indisi. Kutishlar yig'indisi eng kichik bo'lishi uchun $t$ ni o'sish tartibida saralaymiz: eng tez xizmat qilinadiganlar oldinda.

Isbot: qo'shni $a$, $b$ mijozlarda $t_a>t_b$ bo'lib, $a$ oldinda tursa, ularni almashtiramiz. Boshqalarning kutishi o'zgarmaydi, bu ikkisiniki esa $W$ va $W+t_a$ dan $W$ va $W+t_b$ ga o'tadi — yig'indi $t_a-t_b>0$ ga kamayadi. Demak, optimal navbatda bunday qo'shni juftlik yo'q, ya'ni u saralangan.

```cpp
sort(t.begin(), t.end());
long long wait = 0, total = 0;  // wait — navbatdagi mijozning kutishi
for (int i = 0; i < n; i++) {
    total += wait;
    wait += t[i];
}
```

$t=[3,1,2]$ shu tartibda $0+3+4=7$ beradi, saralangan $[1,2,3]$ esa $0+1+3=4$. $n=2\cdot10^5$, $t_i\le10^6$ bo'lsa, yig'indi $\frac{n(n-1)}{2}\cdot10^6\approx2\cdot10^{16}$ gacha yetadi — shuning uchun `long long`. Vaqt $O(n\log n)$.

### Tangalar: greedy qachon adashadi

$x$ summani eng kam tanga bilan to'lash kerak, har bir nominaldan istalgancha olish mumkin. Tabiiy greedy — har safar sig'adigan eng katta tangani olish:

```cpp
// c — nominallar kamayish tartibida, oxirgisi 1
int coins = 0;
for (int v : c) {
    coins += x / v;
    x %= v;
}
```

$\{1,2,5,10\}$ kabi tizimlarda bu har doim eng kam tanga beradi; bunday tizimlar **kanonik (canonical)** deyiladi. Lekin $\{1,3,4\}$ va $x=6$ da greedy $4+1+1$ — 3 ta tanga oladi, holbuki $3+3$ — 2 ta. Almashtirish bu yerda o'tmaydi: 4 ni olish $3+3$ juftligini buzadi. Bunday masalalar kursning keyingi qismida dinamik dasturlash bilan yechiladi.

### Greedy'ni brute force bilan tekshirish

Isbot topilmasa yoki unga ishonch bo'lmasa, greedy'ni sekin, lekin shubhasiz to'g'ri yechim bilan ko'p tasodifiy kichik testlarda solishtiring. Bu **stress-test (stress testing)** deyiladi. Brute force "Bitmask bilan qism to'plamlarni sanash" darsidagidek barcha qism to'plamlarni ko'radi. `mt19937` — C++ dagi tasodifiy son generatori, `rng() % 10` esa 0–9 oralig'idagi son beradi:

```cpp
int brute(const vector<pair<int, int>>& seg) {  // seg[i] = {r, l}, n <= 15
    int n = seg.size(), best = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        bool ok = true;
        int taken = 0;
        for (int i = 0; i < n; i++) {
            if (((mask >> i) & 1) == 0) continue;
            taken++;
            for (int j = i + 1; j < n; j++) {
                if (((mask >> j) & 1) == 0) continue;
                // [l, r) oraliqlar kesishadi <=> max(l) < min(r)
                if (max(seg[i].second, seg[j].second) < min(seg[i].first, seg[j].first)) ok = false;
            }
        }
        if (ok) best = max(best, taken);
    }
    return best;
}

// main ichida:
mt19937 rng(42);
for (int it = 1; it <= 2000; it++) {
    int n = rng() % 10 + 1;
    vector<pair<int, int>> seg(n);
    for (auto& [r, l] : seg) {
        l = rng() % 10;
        r = l + 1 + rng() % 5;
    }
    if (maxEvents(seg) != brute(seg)) {
        cout << "Farq topildi, test #" << it << '\n';
        break;
    }
}
```

`maxEvents` bu sinovdan o'tadi, eng qisqa tadbirni oladigan greedy esa birinchi bir necha yuz testdayoq qo'lga tushadi.

> [!TIP]
> Stress-testda kichik qiymatlar oling: $n\le10$, vaqtlar 15 dan kichik. Shunda topilgan qarshi misol qisqa bo'ladi va uni chop etib, qo'lda tahlil qilish oson.

## Ko'p uchraydigan xatolar

### "Tabiiy" mezonni isbotsiz qabul qilish

Eng erta boshlanish yoki eng qisqa uzunlik ishonarli ko'rinadi, lekin ikkalasiga ham qarshi misol bor. Har bir mezon uchun almashtirish isbotini qilib ko'ring yoki kamida stress-test o'tkazing.

### Juftlikni `{l, r}` tartibida saralash

`sort` juftlikni birinchi element bo'yicha tartiblaydi. `seg[i] = {l, r}` saqlab, siklda `auto [l, r]` deb yozsangiz, kod mantiqan to'g'ri ko'rinadi, lekin endi tadbirlar boshlanish vaqti bo'yicha saralanadi. Bu eng erta boshlanadigan greedy: namunada 4 o'rniga 2 chiqadi. Yo `{r, l}` saqlang, yo `sort` ga tugash vaqtlarini solishtiradigan funksiya bering.

### `>=` va `>` ni adashtirish

Yarim ochiq oraliqlarda tugash daqiqasida yangi tadbir boshlanishi mumkin, shuning uchun `l >= last`. Masalada "$r_i$ daqiqada ham zal band" deyilsa (yopiq kesmalar), `l > last` kerak. Bir-biriga tegib turgan ikki tadbirda kodni qo'lda tekshiring.

### `last` ning noto'g'ri boshlang'ich qiymati

`last` barcha $l_i$ dan qat'iy kichik bo'lishi kerak, aks holda birinchi tadbir yo'qolishi mumkin. Masalan, yopiq kesmalarda `last = 0` va `l > last` bo'lsa, $[0,5]$ tashlab yuboriladi. Vaqtlar manfiy bo'lishi mumkin bo'lsa, `LLONG_MIN` yoki "hali hech narsa tanlanmagan" degan alohida belgi ishlating.

> [!WARNING]
> Namunadan o'tish — isbot emas. Eng qisqa tadbirni tanlaydigan noto'g'ri greedy ham bizning namunamizda to'g'ri javob 4 ni chiqaradi. Greedy'ni yuborishdan oldin isbot qiling yoki kichik testlarda brute force bilan solishtiring.

## Xulosa

- Greedy algoritm javobni qadam-baqadam quradi va tanlovlariga qaytmaydi: tez, lekin faqat to'g'ri mezon bilan to'g'ri.
- Kesishmaydigan tadbirlar: $r_i$ bo'yicha saralang va $l_i\ge$ `last` bo'lsa oling; vaqt $O(n\log n)$.
- To'g'rilik almashtirish usuli bilan isbotlanadi: optimal javobdagi birinchi tadbirni greedy tanloviga almashtirish javobni yomonlashtirmaydi.
- Bitta qarshi misol greedy'ni rad etadi: eng erta boshlanish, eng qisqa uzunlik, $\{1,3,4\}$ tangalari.
- Isbot bo'lmasa, kichik tasodifiy testlarda brute force bilan stress-test qiling.

**Qachon kerak?** "Eng ko'pi bilan nechta tanlash mumkin?", "eng kamida nechta kerak?", "qaysi tartibda bajarish kerak?" kabi savollarda, ayniqsa saralashdan keyin javobni oddiy qoida bilan qurish mumkindek ko'rinsa. Keyingi bo'limda g'oyasi oddiy, lekin kodi uzun va xatoga moyil masalalarni — murakkab implementatsiyani ko'ramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Greedy algoritm | Greedy algorithm | Har qadamda hozir eng yaxshi ko'ringan tanlovni qilib, unga qaytmaydigan algoritm. |
| Yarim ochiq oraliq | Half-open interval | $[l,r)$: $l$ kiradi, $r$ kirmaydi. |
| Qarshi misol | Counterexample | Algoritm noto'g'ri javob beradigan aniq kirish. |
| Almashtirish usuli | Exchange argument | Optimal javobni yomonlashtirmasdan greedy tanloviga o'zgartirib, to'g'rilikni isbotlash. |
| Kanonik tizim | Canonical coin system | Greedy har doim eng kam tanga beradigan nominallar to'plami. |
| Stress-test | Stress testing | Ko'p tasodifiy kichik testlarda tez yechimni sekin, ishonchli yechim bilan solishtirish. |

### O'zingizni tekshiring

1. $[1,3)$, $[2,5)$, $[3,4)$, $[4,6)$, $[5,8)$ tadbirlari uchun greedy qaysi tadbirlarni tanlaydi? Javob nechaga teng?
2. Uchta tadbirdan iborat shunday kirish tuzing: eng erta boshlanadigan greedy 1 ni, to'g'ri javob esa 2 ni bersin.
3. 1-savoldagi tadbirlar yopiq kesmalar bo'lsa ($r_i$ daqiqada ham band), kodda nima o'zgaradi va javob nechaga teng?
4. Tadbirlar tugash vaqti bo'yicha tartiblangan holda berilsa, algoritm murakkabligi qanday?
5. Nominallar $\{1,6,10\}$, summa 12. Greedy nechta tanga oladi? Eng kam qancha?

<details>
<summary>Javoblarni ko'rish</summary>

1. Saralangan tartib: $[1,3)$, $[3,4)$, $[2,5)$, $[4,6)$, $[5,8)$. Greedy $[1,3)$, $[3,4)$, $[4,6)$ ni oladi; javob 3.
2. Masalan, $[1,10)$, $[2,3)$, $[4,5)$: greedy $[1,10)$ ni olib, qolganlarini yo'qotadi, holbuki $[2,3)$ va $[4,5)$ — 2 ta.
3. Shart `l > last` bo'ladi. $[1,3]$ olinadi, $[3,4]$ endi u bilan 3 nuqtada kesishadi, $[2,5]$ ham. $[4,6]$ olinadi, $[5,8]$ kesishadi. Javob 2.
4. Saralash kerak emas, bitta o'tish qoladi: $O(n)$.
5. Greedy $10+1+1$ — 3 ta tanga. Eng kami $6+6$ — 2 ta.

</details>
