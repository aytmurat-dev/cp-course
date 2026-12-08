---
summary: "Barcha juft uchlar orasidagi eng qisqa yo'llar: oraliq uchlar bo'yicha DP, manfiy sikllar va yo'lni tiklash."
prerequisites: [dijkstra, dp-intro]
---

## Kirish

Avtomobil atlasining oxirida shaharlar orasidagi masofalar jadvali bo'ladi: qatorda — qayerdan, ustunda — qayerga. Bunday jadvalni har bir shahardan alohida Deykstra yoki Bellman–Ford ishga tushirib tuzish mumkin. Lekin shaharlar bir necha yuzta bo'lsa, ancha sodda usul bor: uchta ichma-ich sikl va bitta formula. Bu darsda barcha juft uchlar orasidagi eng qisqa yo'llarni dinamik dasturlash bilan topadigan Floyd–Uorshell algoritmini, nega tashqi sikl aynan `k` bo'lishi shartligini, manfiy sikllarni aniqlash va yo'lni tiklashni o'rganasiz.

## Muammo

Logistika kompaniyasining $n$ ta ombori va $m$ ta bir tomonlama yo'nalishi bor: $u\to v$ yo'nalishida yuk tashish $w$ so'm turadi. Ba'zi yo'nalishlarda kompaniya yo'l-yo'lakay boshqa buyurtmani ham olib, foyda ko'radi — bunday yo'nalishning narxi manfiy. "Bellman–Ford algoritmi" darsida ko'rgan manfiy sikllar bu masalada bo'lmasligi kafolatlangan. $q$ ta so'rov keladi: $u$ ombordan $v$ omborga eng arzon yetkazish narxi qancha? Har bir juftlik uchun masofa kerak bo'lgan bunday masala **barcha juftliklar uchun eng qisqa yo'llar (all-pairs shortest paths)** deyiladi.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$, $v$, $w$ — $u\to v$ qirra; keyin $q$; keyingi $q$ ta qatorda $u$ va $v$.
- **Chiqish:** har bir so'rovga alohida qatorda $u$ dan $v$ gacha masofa yoki, yo'l bo'lmasa, `INF`.
- **Cheklovlar:** $1\le n\le500$, $0\le m\le n^2$, $|w|\le10^9$, $1\le q\le10^5$, $1\le u,v\le n$. Manfiy sikl yo'q; sirtmoq va karrali qirralar bo'lishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4 6
1 2 3
1 3 8
2 3 2
3 4 1
4 2 -1
2 4 7
4
1 4
3 2
2 1
4 3
```

Chiqish:

```text
6
0
INF
1
```

1 dan 4 ga eng arzoni $1\to2\to3\to4$: $3+2+1=6$ ($1\to2\to4$ esa 10). 3 dan 2 ga to'g'ri qirra yo'q, lekin $3\to4\to2$ manfiy qirra tufayli $1-1=0$ turadi. 1-omborga birorta yo'nalish kirmaydi, shuning uchun $2\to1$ — `INF`. 4 dan 3 ga: $4\to2\to3$, $-1+2=1$.

Sodda yechim — har bir uchdan Bellman–Ford: $n\cdot nm=500\cdot500\cdot2{,}5\cdot10^5=6{,}25\cdot10^{10}$ ta tekshiruv, vaqtga sig'maydi. Har bir uchdan Deykstra esa manfiy vaznlar tufayli yaramaydi.

## G'oya

### Oraliq uchlarni asta-sekin ruxsat beramiz

Yo'lning boshi va oxiridan boshqa uchlari **oraliq uchlar (intermediate vertices)** deyiladi. Masalan, $1\to2\to3\to4$ yo'lida 2 va 3 oraliq. Avval hech qanday oraliq uchga ruxsat bermaymiz: unda faqat to'g'ridan-to'g'ri qirralar qoladi. Keyin 1-uchdan o'tishga ruxsat beramiz, so'ng 1 va 2 dan, va hokazo. Barcha $n$ ta uchga ruxsat berilganda haqiqiy masofalar chiqadi. Har bir qadamda faqat bitta yangi uch qo'shiladi va u jadvalni qanday yangilashini oddiy formula bilan ifodalash mumkin.

### Holat va o'tish

"Dinamik dasturlashga kirish" darsidagi beshta savolga javob beramiz.

- **Holat:** $d_k[i][j]$ — oraliq uchlari faqat $\{1,\dots,k\}$ dan olingan $i\to j$ yo'llar ichida eng qisqasining uzunligi; bunday yo'l bo'lmasa, INF.
- **Boshlang'ich holat:** $d_0[i][j]$ — $i=j$ da 0, $i\to j$ qirra bo'lsa, ularning eng kichik vazni, aks holda INF.
- **O'tish:** $k$-uch yo yo'lda qatnashmaydi, yo yo'lni ikkiga bo'ladi: $i\to k$ va $k\to j$, ikkalasining oraliq uchlari $\{1,\dots,k-1\}$ dan.

$$
d_k[i][j]=\min\bigl(d_{k-1}[i][j],\ d_{k-1}[i][k]+d_{k-1}[k][j]\bigr).
$$

- **Hisoblash tartibi:** $k=1,2,\dots,n$; har bir qatlam faqat oldingisiga tayanadi.
- **Javob:** $d_n[i][j]$.

Bu usul **Floyd–Uorshell algoritmi (Floyd–Warshall algorithm)** deyiladi. Uchta ichma-ich sikl: tashqisi $k$ bo'yicha, ichkilari $i$ va $j$ bo'yicha.

### Bitta jadval yetadi

$n+1$ ta qatlamni saqlash $501^3\cdot8$ bayt, ya'ni 1 GB ga yaqin xotira oladi. Aslida bitta `dist` jadvalini joyida yangilash yetarli.

> [!NOTE]
> To'xtang va o'ylang: $k$-bosqichda `dist[i][j]` ni yangilayotganimizda `dist[i][k]` yoki `dist[k][j]` shu bosqichning o'zida o'zgarib qolgan bo'lishi mumkinmi?

Yo'q. $d_k[i][k]=\min\bigl(d_{k-1}[i][k],\ d_{k-1}[i][k]+d_{k-1}[k][k]\bigr)$, manfiy sikl bo'lmasa esa $d_{k-1}[k][k]=0$. Demak, $k$-bosqichda $k$-qator va $k$-ustun o'zgarmaydi va joyida yangilash aynan $d_{k-1}$ qiymatlarini o'qiydi.

### Nega `k` tashqi sikl?

Sikllarni `i`, `j`, `k` tartibida yozish tabiiy tuyuladi, lekin bu xato. $1\to3$, $3\to4$, $4\to2$ qirralari (har biri 1) bor deylik. `k` eng ichkarida bo'lsa, $(1,2)$ jufti $(1,4)$ dan oldin hisoblanadi: u yerda $1\to3$ va $3\to2$ (INF) yoki $1\to4$ (hali INF) va $4\to2$ sinab ko'riladi. `dist[1][2]` INF bo'lib qoladi va unga boshqa qaytilmaydi, holbuki javob 3. To'g'ri tartibda 3-bosqichda `dist[1][4]` $=2$, 4-bosqichda `dist[1][2]` $=2+1=3$ bo'ladi. Ehtiyot bo'ling: namunada noto'g'ri tartib ham tasodifan to'g'ri javob beradi.

> [!IMPORTANT]
> Tashqi sikl — `k`: $d_k$ qatlami to'liq $d_{k-1}$ dan keyin hisoblanishi kerak. Ichki ikki siklning tartibi (`i`, `j` yoki `j`, `i`) ahamiyatsiz.

### Nega bu to'g'ri?

$k$ bo'yicha induksiya. $d_0$ ta'rifga mos. $d_{k-1}$ to'g'ri bo'lsin. Oraliq uchlari $\{1,\dots,k\}$ dan bo'lgan eng qisqa $i\to j$ yo'lni olamiz. Manfiy sikl yo'q, shuning uchun uni uchlari takrorlanmaydigan deb olish mumkin: takrorlanish orasidagi sikl manfiy emas, uni olib tashlash yo'lni uzaytirmaydi. Yo'lda $k$ yo'q bo'lsa, uning uzunligi $d_{k-1}[i][j]$. $k$ bor bo'lsa, u bir marta uchraydi va yo'lni $i\to k$ va $k\to j$ bo'laklariga ajratadi. Bo'laklarning oraliq uchlari $\{1,\dots,k-1\}$ dan, shuning uchun uzunlik kamida $d_{k-1}[i][k]+d_{k-1}[k][j]$. Aksincha, formuladagi ikkala son ham oraliq uchlari $\{1,\dots,k\}$ dan bo'lgan haqiqiy yo'llarning uzunligi. Demak, formula aynan $d_k[i][j]$ ni beradi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;  // "yo'l yo'q" belgisi

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    // dist[i][j] — i dan j gacha hozircha topilgan eng qisqa yo'l uzunligi
    vector<vector<long long>> dist(n + 1, vector<long long>(n + 1, INF));
    for (int i = 1; i <= n; i++) dist[i][i] = 0;
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        dist[u][v] = min(dist[u][v], (long long)w);  // karrali qirralardan eng arzoni
    }

    for (int k = 1; k <= n; k++) {  // endi k ham oraliq uch bo'la oladi
        for (int i = 1; i <= n; i++) {
            if (dist[i][k] == INF) continue;  // i dan k ga yo'l yo'q
            for (int j = 1; j <= n; j++) {
                if (dist[k][j] != INF)
                    dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
            }
        }
    }

    int q;
    cin >> q;
    while (q--) {
        int u, v;
        cin >> u >> v;
        if (dist[u][v] == INF) cout << "INF\n";
        else cout << dist[u][v] << '\n';
    }

    return 0;
}
```

- `dist` — $(n+1)\times(n+1)$ jadval, uchlar 1-indeksli. Diagonal 0, karrali qirralardan `min` bilan eng arzoni olinadi.
- `if (dist[i][k] == INF) continue;` ikki ish qiladi: $i$ dan $k$ ga yo'l bo'lmasa, ichki siklni butunlay tashlaydi va INF ga son qo'shilishining oldini oladi. `dist[k][j] != INF` ham shu maqsadda.
- `long long` kerak: masofa moduli $499\cdot10^9\approx5\cdot10^{11}$ gacha yetadi. `INF + INF` $=2\cdot10^{18}$ ham sig'ardi, lekin `INF` ga manfiy son qo'shilsa, "yo'l yo'q" belgisi buziladi — tekshiruvlar aynan shuning uchun.
- Jadval bir marta hisoblanadi, keyin har bir so'rovga $O(1)$ da javob beriladi.

## Misol

Boshlang'ich jadval $d_0$ (qator — qayerdan, ustun — qayerga):

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 0 | 3 | 8 | INF |
| **2** | INF | 0 | 2 | 7 |
| **3** | INF | INF | 0 | 1 |
| **4** | INF | −1 | INF | 0 |

Har bir bosqichda o'zgargan kataklar:

| $k$ | O'zgarishlar |
|---|---|
| 1 | yo'q: 1-ustunda diagonaldan boshqa hammasi INF, hech kim 1 orqali o'ta olmaydi |
| 2 | `dist[1][3]`: $8\to3+2=5$; `dist[1][4]`: INF $\to3+7=10$; `dist[4][3]`: INF $\to-1+2=1$ |
| 3 | `dist[1][4]`: $10\to5+1=6$; `dist[2][4]`: $7\to2+1=3$ |
| 4 | `dist[3][2]`: INF $\to1+(-1)=0$ |

Yakuniy jadval $d_4$:

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 0 | 3 | 5 | 6 |
| **2** | INF | 0 | 2 | 3 |
| **3** | INF | 0 | 0 | 1 |
| **4** | INF | −1 | 1 | 0 |

`dist[1][4]` ikki marta kamaydi: 2-bosqichda $1\to2\to4$ (10), 3-bosqichda $1\to2\to3\to4$ (6) topildi. So'rovlar: `dist[1][4]` $=6$, `dist[3][2]` $=0$, `dist[2][1]` $=$ INF, `dist[4][3]` $=1$ — kutilgan chiqish.

## Murakkablik

Uchta ichma-ich sikl: vaqt **$O(n^3)$**, $n=500$ da $1{,}25\cdot10^8$ ta oddiy amal; so'rovlar $O(q)$. Biz o'lchaganimizda to'liq graf va $10^5$ ta so'rovli testda dastur 0,2 soniyadan kam ishladi. Xotira **$O(n^2)$**: $501^2\cdot8$ bayt $\approx2$ MB.

| Usul | Manfiy vaznlar | Vaqt | $n=500$, $m=2{,}5\cdot10^5$ da |
|---|---|---|---|
| Har bir uchdan Deykstra | yo'q | $O(n(n+m)\log n)$ | $\approx1{,}1\cdot10^9$ |
| Har bir uchdan Bellman–Ford | ha | $O(n^2m)$ | $6{,}25\cdot10^{10}$ |
| Floyd–Uorshell | ha | $O(n^3)$ | $1{,}25\cdot10^8$ |

$n$ katta bo'lsa, Floyd–Uorshell yaramaydi: $n=10^4$ da $10^{12}$ amal va 800 MB jadval.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `m`, `dist` va `INF` asosiy dasturdagidek, `dist` INF bilan to'ldirilgan deb hisoblaymiz.

### Yo'lni tiklash

`nxt[i][j]` — $i$ dan $j$ ga eng qisqa yo'lda $i$ dan keyingi uch. To'g'ridan-to'g'ri qirrada bu $j$, $k$ orqali yaxshilanganda esa $i\to k$ yo'lining birinchi qadami:

```cpp
vector<vector<int>> nxt(n + 1, vector<int>(n + 1, 0));  // 0 — yo'l yo'q
for (int i = 1; i <= n; i++) {
    dist[i][i] = 0;
    nxt[i][i] = i;
}
for (int i = 0; i < m; i++) {
    int u, v, w;
    cin >> u >> v >> w;
    if (w < dist[u][v]) {
        dist[u][v] = w;
        nxt[u][v] = v;  // to'g'ridan-to'g'ri qirra: birinchi qadam — v
    }
}
for (int k = 1; k <= n; k++) {
    for (int i = 1; i <= n; i++) {
        if (dist[i][k] == INF) continue;
        for (int j = 1; j <= n; j++)
            if (dist[k][j] != INF && dist[i][k] + dist[k][j] < dist[i][j]) {
                dist[i][j] = dist[i][k] + dist[k][j];
                nxt[i][j] = nxt[i][k];  // avval k tomon yuramiz
            }
    }
}
```

$u$ dan $v$ ga yo'l (`dist[u][v] != INF` bo'lsa) `nxt` bo'ylab yurib olinadi:

```cpp
vector<int> path = {u};
while (u != v) {
    u = nxt[u][v];
    path.push_back(u);
}
```

Namunada $1\to4$ uchun `1 2 3 4`, $3\to2$ uchun `3 4 2`. Jadval qo'shimcha $O(n^2)$ xotira oladi, yo'l esa $O(n)$ da tiklanadi.

### Manfiy sikllar

Manfiy sikl yo'qligi kafolatlanmagan bo'lsa ham algoritm ishlaydi, faqat `dist` ning ma'nosi o'zgaradi. Oxirida `dist[i][i] < 0` bo'lsa, $i$ dan o'ziga manfiy yopiq yo'l bor, ya'ni $i$ qandaydir manfiy sikl ustida yotadi ($i$ dan chiqib, sikl bo'ylab aylanib, $i$ ga qaytish mumkin). $i$ dan $j$ ga eng qisqa yo'l $-\infty$ bo'ladi, agar shunday $k$ bo'lsa: $i\to k$ va $k\to j$ yo'llari bor va `dist[k][k] < 0`. Bundan tashqari, qiymatlarni $-$INF dan pastga tushirmaslik kerak (pastdagi ogohlantirishga qarang):

```cpp
// asosiy sikldagi yangilash o'rniga:
dist[i][j] = max(-INF, min(dist[i][j], dist[i][k] + dist[k][j]));

// Floyd–Uorshell tugagach:
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= n; j++)
        for (int k = 1; k <= n; k++)
            if (dist[i][k] != INF && dist[k][j] != INF && dist[k][k] < 0)
                dist[i][j] = -INF;  // i -> k, k orqali istalgancha aylanish, k -> j
```

Namunadagi $4\to2$ vazni $-4$ bo'lsa, $2\to3\to4\to2$ sikli $2+1-4=-1$ ga teng: 1-uchga kiradigan yo'llardan tashqari barcha 12 ta masofa $-\infty$ bo'ladi. Vaqt yana $O(n^3)$.

### Tranzitiv yopilma

Faqat "$i$ dan $j$ ga yo'l bormi?" so'ralsa, jadval mantiqiy bo'ladi va formula $r[i][j]=r[i][j]\lor(r[i][k]\land r[k][j])$ ko'rinishini oladi. Barcha juftliklar uchun yetib borish jadvali **tranzitiv yopilma (transitive closure)** deyiladi. "Bit amallari" darsida bitta 64 bitli so'z ustidagi amalni $O(1)$ deb baholagan edik. `bitset` shundan foydalanib, qatorni 64 tadan bit bilan birdaniga yangilaydi:

```cpp
vector<bitset<2001>> reach(n + 1);  // reach[i][j] = 1 — i dan j ga yo'l bor
for (int i = 1; i <= n; i++) reach[i][i] = 1;
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    reach[u][v] = 1;
}
for (int k = 1; k <= n; k++)
    for (int i = 1; i <= n; i++)
        if (reach[i][k]) reach[i] |= reach[k];  // k dan boriladigan joyga i dan ham boriladi
```

`bitset<2001>` — 2001 ta bitdan iborat qator, `|=` uni 64 bitli so'zlar bo'yicha OR qiladi. $n=2000$ da $n^2\cdot32\approx1{,}3\cdot10^8$ ta so'z amali; biz o'lchaganimizda 0,04 soniya. Namunadagi qirralar uchun 1-qator `1111`, qolganlari `0111`.

## Ko'p uchraydigan xatolar

### INF ga manfiy son qo'shish

`dist[i][k]` yoki `dist[k][j]` INF ekanini tekshirmasak, $1\to2$ ($-5$) qirrali va yakkalangan 3-uchli grafda 1-bosqichda `dist[3][2]` $=$ INF $-5$ bo'ladi. `3 2` so'roviga `INF` o'rniga `999999999999999995` chiqadi. INF bilan ish ko'rganda doim tekshiring.

### Diagonalni 0 bilan to'ldirmaslik

`dist[i][i] = 0` qatori tushib qolsa, diagonalda $i$ orqali o'tadigan eng qisqa sikl uzunligi paydo bo'ladi. Namunada `2 2` so'roviga 0 o'rniga 2 chiqadi ($2\to3\to4\to2$). Boshqa kataklar to'g'ri qoladi, shuning uchun xato faqat $u=v$ so'rovlarida ko'rinadi.

### Karrali qirralarni `min` siz yozish

`dist[u][v] = w` deb yozilsa, kirishdagi oxirgi qirra eskisini bosib ketadi. `1 2 3` va `1 2 10` qirralari bo'lsa, `dist[1][2]` $=10$ chiqadi, holbuki 3 ga teng. Shartda "karrali qirralar bo'lishi mumkin" deyilsa, doim `min` oling.

> [!WARNING]
> Manfiy sikl bo'lsa, qiymatlar moduli juda tez o'sadi: biz sinagan 30 uchli, barcha vaznlari $-1$ bo'lgan to'liq grafda u har bosqichda 6 baravar oshdi va `long long` 25-bosqichdayoq to'lib ketdi. Manfiy sikl bo'lishi mumkin bo'lsa, "Variantlar"dagidek qiymatlarni $-$INF bilan cheklang.

## Xulosa

- Floyd–Uorshell barcha juftliklar uchun masofalarni topadi: $d_k[i][j]$ — oraliq uchlari $\{1,\dots,k\}$ dan bo'lgan eng qisqa yo'l.
- O'tish: `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`; bitta jadval yetadi, chunki $k$-bosqichda $k$-qator va $k$-ustun o'zgarmaydi.
- `k` — tashqi sikl; ichki `i`, `j` tartibi ahamiyatsiz. Vaqt $O(n^3)$, xotira $O(n^2)$: $n\le500$ uchun qulay.
- Manfiy vaznlar bilan ishlaydi; `dist[i][i] < 0` — manfiy sikl belgisi. INF ga qo'shishdan oldin tekshiring.
- Yo'lni `nxt` jadvali bilan tiklash, yetib borishni esa `bitset` bilan tranzitiv yopilma sifatida topish mumkin.

**Qachon kerak?** $n$ bir necha yuzdan oshmasa va ko'p juftlik orasidagi masofa yoki "kim kimga yeta oladi?" so'ralsa — ayniqsa vaznlar manfiy bo'lishi mumkin bo'lsa. Keyingi bo'limda uchlar guruhlarini tez birlashtiradigan va "bir guruhdami?" degan savolga javob beradigan DSU tuzilmasini o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Floyd–Uorshell algoritmi | Floyd–Warshall algorithm | Oraliq uchlar bo'yicha DP bilan barcha juftliklar uchun eng qisqa yo'llarni $O(n^3)$ da topish. |
| Barcha juftliklar uchun eng qisqa yo'llar | All-pairs shortest paths | Har bir $(i,j)$ jufti uchun masofani topish masalasi. |
| Oraliq uch | Intermediate vertex | Yo'lning boshi va oxiridan boshqa uchi. |
| Tranzitiv yopilma | Transitive closure | Har bir $(i,j)$ uchun "$i$ dan $j$ ga yo'l bormi?" jadvali. |

### O'zingizni tekshiring

1. Namunada $4\to2$ qirrasining vazni $-1$ emas, 5 bo'lsa, to'rtta so'rovga qanday javob chiqadi?
2. $n=3$, qirralar: $1\to2$ (4), $2\to3$ ($-2$), $1\to3$ (3). $d_0$ va yakuniy jadvalni yozing. Qaysi bosqichda nima o'zgaradi?
3. $n=2000$ da Floyd–Uorshell taxminan nechta amal bajaradi va jadval qancha xotira oladi? Bitset bilan tranzitiv yopilma-chi?
4. Kirishda $1\to1$ sirtmog'i bor. Vazni 5 bo'lsa, `dist[1][1]` nechaga teng? Vazni $-5$ bo'lsa-chi?
5. Namunada `nxt[3][2]` nechaga teng va u qaysi bosqichda yoziladi? `nxt` bo'ylab $3\to2$ yo'lini tiklang.

<details>
<summary>Javoblarni ko'rish</summary>

1. `6`, `6`, `INF`, `7`. $3\to2$ endi $3\to4\to2$: $1+5=6$; $4\to3$ esa $4\to2\to3$: $5+2=7$.
2. $d_0$: 1-qator $0,4,3$; 2-qator INF, $0,-2$; 3-qator INF, INF, 0. 1-bosqichda hech narsa o'zgarmaydi, 2-bosqichda `dist[1][3]` $=\min(3,\ 4-2)=2$, 3-bosqichda yana o'zgarish yo'q.
3. $2000^3=8\cdot10^9$ amal — 1 soniyaga sig'maydi; jadval $2001^2\cdot8$ bayt $\approx32$ MB. Bitset bilan $2000^2\cdot32\approx1{,}3\cdot10^8$ ta so'z amali va atigi $\approx0{,}5$ MB.
4. Vazni 5 bo'lsa — 0: diagonal 0 bilan boshlanadi va `min` uni saqlaydi. $-5$ bo'lsa, bu manfiy sikl va kafolat buziladi: o'qishda `dist[1][1]` $=-5$, 1-bosqichda esa $-5+(-5)=-10$ bo'ladi. Qiymat manfiy, shuning uchun "Variantlar"dagi tekshiruv siklni topadi.
5. `nxt[3][2] = 4`: 4-bosqichda `dist[3][2]` yaxshilanganda `nxt[3][4]` (to'g'ridan-to'g'ri qirra, ya'ni 4) ko'chiriladi. Yo'l: 3, keyin `nxt[3][2]` $=4$, keyin `nxt[4][2]` $=2$ — `3 4 2`.

</details>
