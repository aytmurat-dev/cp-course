---
summary: "Vaznsiz grafda eng qisqa yo'llar: navbat, qatlamlar, masofa va yo'lni tiklash, labirint, ko'p manbali va 0-1 BFS."
prerequisites: [dfs, connected-components]
---

## Kirish

Labirint o'yinida qahramon `S` katakdan chiqish `T` ga eng kam qadam bilan yetishi kerak. Tasavvur qiling, `S` katakka bir chelak suv to'kildi: birinchi soniyada suv qo'shni kataklarga, ikkinchisida ularning qo'shnilariga tarqaladi va hokazo. Suv katakka yetib kelgan soniya — aynan o'sha katakkacha bo'lgan eng kam qadamlar soni. "Chuqurlik bo'yicha qidiruv (DFS)" darsidagi DFS biror yo'lni topardi, lekin eng qisqasini emas. Bu darsda grafni shu suv kabi qatlamma-qatlam aylanib chiqishni, bu usul eng qisqa yo'lni berishini isbotlashni, yo'lni tiklashni va bir nechta manbadan tarqalishni o'rganasiz.

## Muammo

Labirint `h` ta qator va `w` ta ustundan iborat: `.` — bo'sh katak, `#` — devor, `S` — boshlang'ich katak, `T` — chiqish. Bir qadamda yuqoriga, pastga, chapga yoki o'ngga qo'shni bo'sh katakka o'tish mumkin; labirintdan tashqariga chiqib bo'lmaydi. Bu — "Graflar va ularni saqlash" darsidagi yashirin graf. Vaznsiz grafda yo'lning **uzunligi (length)** — undagi qirralar soni, $s$ dan $v$ gacha eng qisqa yo'l uzunligi esa **masofa (distance)** deyiladi. `S` dan `T` gacha masofani va shunday uzunlikdagi bitta yo'lni toping.

- **Kirish:** birinchi qatorda $h$ va $w$; keyingi $h$ ta qatorda $w$ ta belgidan iborat satr.
- **Chiqish:** `T` ga yetib bo'lmasa, $-1$. Aks holda birinchi qatorda eng kam qadamlar soni $d$, ikkinchi qatorda $d$ ta harfdan iborat yo'l: `U` — yuqoriga, `D` — pastga, `L` — chapga, `R` — o'ngga. Bir nechta eng qisqa yo'l bo'lsa, istalganini chiqaring.
- **Cheklovlar:** $1\le h,w\le1000$; `S` va `T` aynan bittadan.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
5 6
S..#..
.#.#.#
.#...T
.##.#.
......
```

Chiqish:

```text
7
RRDDRRR
```

Yuqori yo'lak orqali: ikki marta o'ngga, ikki marta pastga, uch marta o'ngga. Chap ustun va pastki qator bo'ylab aylanib o'tsak, 11 qadam kerak bo'ladi.

DFS darsida ko'rdik: DFS topgan yo'l qo'shnilar tartibiga bog'liq va eng qisqasi bo'lishi shart emas. Barcha yo'llarni "Backtracking" darsidagidek sanab chiqib, eng qisqasini tanlash ham mumkin emas. Biz sanaganimizda devorsiz $6\times6$ panjarada burchakdan qarama-qarshi burchakka uchlari takrorlanmaydigan $1\,262\,816$ ta yo'l bor ekan, $7\times7$ da esa $575\,780\,564$ ta — ularni sanash dasturimizga ikki yarim daqiqa kerak bo'ldi. $1000\times1000$ haqida gapirmasa ham bo'ladi.

## G'oya

### Suv kabi tarqalish: qatlamlar

Suvni kuzatamiz. 0-soniyada faqat `S` ho'l. 1-soniyada `S` ning qo'shnilari, 2-soniyada ularning hali quruq qo'shnilari ho'l bo'ladi. Umuman, har soniyada oldingi soniyada ho'llangan kataklarning quruq qo'shnilari ho'llanadi. Masofasi $k$ ga teng uchlar to'plami $k$-**qatlam (layer)** deyiladi va $L_k$ deb belgilanadi: $L_0=\{s\}$, $L_{k+1}$ esa $L_k$ ning hali ko'rilmagan qo'shnilari. Bu tabiiy: $k+1$ qadamda yetiladigan katakka oxirgi qadam $k$ qadamda yetiladigan katakdan keladi.

### Navbat qatlamlarni tartib bilan beradi

Qatlamlarni ketma-ket qayta ishlash uchun **navbat (queue)** kerak: birinchi qo'yilgan element birinchi olinadi. C++ da `queue` ning `push` amali elementni oxiriga qo'shadi, `front` boshidagisini qaytaradi, `pop` uni olib tashlaydi.

Algoritm: `dist[s] = 0`, $s$ ni navbatga qo'yamiz. Navbat bo'shaguncha boshidagi $v$ ni olamiz va har bir hali ko'rilmagan qo'shni `to` uchun `dist[to] = dist[v] + 1` yozib, uni navbat oxiriga qo'yamiz. Bu usul **kenglik bo'yicha qidiruv (breadth-first search, BFS)** deyiladi: avval eng yaqin uchlarni "keng" qamrab olamiz, keyin uzoqroqqa o'tamiz. Navbat nega qatlamlarni buzmaydi? $L_k$ ning birinchi uchi olinganda $L_k$ ning hammasi allaqachon navbatda turadi, ularning qo'shnilari esa orqaga — navbat oxiriga qo'shiladi. Shuning uchun navbatda doim avval masofasi $d$ bo'lgan uchlar, keyin masofasi $d+1$ bo'lganlar turadi.

> [!NOTE]
> To'xtang va o'ylang: navbat o'rniga stek ishlatsak (oxirgi qo'yilgan birinchi olinadi), masofalar to'g'ri chiqadimi?

Yo'q. 1–2–3–4–5–1 yopiq yo'lida `adj[1] = {2, 5}` bo'lsin. Stekdan avval 5 olinadi, 4 ga masofa 2 yoziladi, keyin 4 dan 3 ga masofa 3 yoziladi. Haqiqiy masofa esa 2 ($1\to2\to3$). Stek chuqurlikka ketadi, qatlamlar aralashadi.

### Yo'lni tiklash

DFS darsidagidek, uch birinchi marta qaysi uchdan topilganini eslaymiz: oddiy grafda `parent[to] = v`. Panjarada ota katakni saqlash o'rniga unga qaysi yo'nalishdagi qadam bilan kelganimizni saqlash qulay: `from[nx][ny] = d`. Ota katak — $(x-dx_d,\;y-dy_d)$. `T` dan boshlab orqaga yuramiz, har qadamda $d$ ga mos harfni yozamiz va oxirida satrni teskari o'giramiz. Har bir orqaga qadamda masofa aynan bittaga kamayadi, demak yo'l uzunligi `dist[T]` ga teng.

### Nega bu to'g'ri?

$\delta(v)$ — haqiqiy masofa, $D(v)$ — BFS `dist[v]` ga yozgan son bo'lsin. Ikki kuzatuv:

1. **Navbatdan olinadigan $D$ qiymatlari kamaymaydi.** Navbatda doim $d,\dots,d,d+1,\dots,d+1$ ko'rinishidagi qiymatlar turadi: $d$ li uchni olib, faqat $d+1$ li uchlarni oxiriga qo'shamiz.
2. **$D(v)$ — haqiqiy yo'l uzunligi.** Ota zanjiri $D(v)$ ta qirradan iborat, shuning uchun $D(v)\ge\delta(v)$.

Faraz qilaylik, ba'zi uchlarda $D(v)>\delta(v)$ (yoki $v$ ga umuman yetilmagan). Ular orasidan $\delta(v)$ eng kichigini olamiz. Eng qisqa yo'lda $v$ dan oldingi uch $u$ bo'lsin: $\delta(u)=\delta(v)-1$, tanlovimiz bo'yicha $D(u)=\delta(u)$. $u$ navbatdan olinganda $v$ yo hali ko'rilmagan edi — unda $D(v)=D(u)+1=\delta(v)$; yo undan oldin olingan biror $w$ orqali ko'rilgan edi — unda 1-kuzatuv bo'yicha $D(v)=D(w)+1\le D(u)+1=\delta(v)$. Ikkala holat ham farazga zid.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

const int dx[4] = {-1, 0, 1, 0};
const int dy[4] = {0, 1, 0, -1};
const char letter[4] = {'U', 'R', 'D', 'L'};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int h, w;
    cin >> h >> w;
    vector<string> grid(h);
    for (auto& row : grid) cin >> row;

    int sx = 0, sy = 0, tx = 0, ty = 0;
    for (int x = 0; x < h; x++) {
        for (int y = 0; y < w; y++) {
            if (grid[x][y] == 'S') { sx = x; sy = y; }
            if (grid[x][y] == 'T') { tx = x; ty = y; }
        }
    }

    // dist[x][y] = -1 — katakka hali yetib kelinmagan.
    vector<vector<int>> dist(h, vector<int>(w, -1));
    // from[x][y] — katakka qaysi yo'nalishdagi qadam bilan kelganimiz.
    vector<vector<int>> from(h, vector<int>(w, -1));
    queue<pair<int, int>> q;
    dist[sx][sy] = 0;
    q.push({sx, sy});
    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();
        for (int d = 0; d < 4; d++) {
            int nx = x + dx[d], ny = y + dy[d];
            if (nx < 0 || nx >= h || ny < 0 || ny >= w) continue;
            if (grid[nx][ny] == '#' || dist[nx][ny] != -1) continue;
            dist[nx][ny] = dist[x][y] + 1;  // navbatga qo'yishda belgilaymiz
            from[nx][ny] = d;
            q.push({nx, ny});
        }
    }

    if (dist[tx][ty] == -1) {
        cout << -1 << '\n';
        return 0;
    }
    // T dan orqaga yuramiz: har qadamda kelgan yo'nalishga teskari siljiymiz.
    string path;
    int x = tx, y = ty;
    while (x != sx || y != sy) {
        int d = from[x][y];
        path += letter[d];
        x -= dx[d];
        y -= dy[d];
    }
    reverse(path.begin(), path.end());
    cout << dist[tx][ty] << '\n' << path << '\n';

    return 0;
}
```

- Kataklar 0-indeksli: `x` — qator, `y` — ustun. `dx`/`dy` tartibi "Murakkab implementatsiyali masalalar" darsidagidek (yuqori, o'ng, past, chap), `letter` ham shu tartibda.
- `dist` $-1$ bilan to'ldiriladi: 0 "ko'rilmagan" belgisi bo'la olmaydi, chunki `dist[sx][sy] = 0`. `dist` ham masofa, ham `visited` vazifasini bajaradi.
- Belgi navbatga qo'yishda qo'yiladi, shuning uchun har bir katak navbatga ko'pi bilan bir marta tushadi.
- Chegara tekshiruvi `grid[nx][ny]` ga murojaatdan oldin turadi. `int` yetadi: masofa $hw\le10^6$ dan kichik.

## Misol

Navbatdan olinish tartibida qatlamlar ((qator, ustun) ko'rinishida):

| Qatlam $d$ | Kataklar |
|---|---|
| 0 | (0,0) `S` |
| 1 | (0,1), (1,0) |
| 2 | (0,2), (2,0) |
| 3 | (1,2), (3,0) |
| 4 | (2,2), (4,0) |
| 5 | (2,3), (4,1) |
| 6 | (2,4), (3,3), (4,2) |
| 7 | (1,4), (2,5) `T`, (4,3) |
| 8 | (0,4), (3,5), (4,4) |
| 9 | (0,5), (4,5) |

BFS tugagach, `dist` massivi:

| | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| **0** | 0 | 1 | 2 | # | 8 | 9 |
| **1** | 1 | # | 3 | # | 7 | # |
| **2** | 2 | # | 4 | 5 | 6 | 7 |
| **3** | 3 | # | # | 6 | # | 8 |
| **4** | 4 | 5 | 6 | 7 | 8 | 9 |

0 dan boshqa har bir son qo'shnilaridan birining sonidan aynan bittaga katta — qatlamlar shunday tuziladi. `dist[2][5] = 7`. Endi `T` dan orqaga yuramiz:

| Katak | `from` | Harf | Oldingi katak |
|---|---|---|---|
| (2,5) | 1 (o'ng) | `R` | (2,4) |
| (2,4) | 1 (o'ng) | `R` | (2,3) |
| (2,3) | 1 (o'ng) | `R` | (2,2) |
| (2,2) | 2 (past) | `D` | (1,2) |
| (1,2) | 2 (past) | `D` | (0,2) |
| (0,2) | 1 (o'ng) | `R` | (0,1) |
| (0,1) | 1 (o'ng) | `R` | (0,0) `S` |

Yig'ilgan satr `RRRDDRR`, teskari o'girilgach `RRDDRRR` — kutilgan javob. (0,4) va (0,5) kataklari `T` dan uzoqroq turgan boshi berk yo'lak: BFS ularni ham aylanadi, lekin yo'lga kirmaydi.

## Murakkablik

Har bir katak navbatga ko'pi bilan bir marta tushadi va bir marta olinadi, har birida 4 ta qo'shni tekshiriladi. Vaqt **$O(hw)$**: $1000\times1000$ panjarada ko'pi bilan $4\cdot10^6$ ta tekshiruv. Ro'yxat bilan berilgan grafda xuddi shu mulohaza **$O(n+m)$** beradi.

Xotira **$O(hw)$**: `grid` 1 MB, `dist` va `from` 4 MB dan, navbat eng yomon holatda $10^6$ ta juftlik — 8 MB. Biz o'lchaganimizda bo'sh $1000\times1000$ labirintda dastur 0,05 soniya ishladi va 13 MB atrofida xotira ishlatdi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Oddiy grafda `n`, `adj`, `s`, `t` (DFS darsidagidek), panjarada `h`, `w`, `grid`, `dx`, `dy` tayyor deb hisoblaymiz.

### Ro'yxat bilan berilgan graf

Uchlar 1 dan $n$ gacha, qo'shnilar `adj` da. Kod labirintdagidan faqat qo'shnilarni olish usuli bilan farq qiladi:

```cpp
vector<int> dist(n + 1, -1);  // dist[v] = -1 — v ga yetib borilmagan
vector<int> parent(n + 1, 0); // parent[v] = 0 — otasi yo'q
queue<int> q;
dist[s] = 0;
q.push(s);
while (!q.empty()) {
    int v = q.front();
    q.pop();
    for (int to : adj[v]) {
        if (dist[to] == -1) {
            dist[to] = dist[v] + 1;
            parent[to] = v;
            q.push(to);
        }
    }
}
// s dan t gacha eng qisqa yo'l (dist[t] != -1 bo'lsa):
vector<int> path;
for (int v = t; v != 0; v = parent[v]) path.push_back(v);
reverse(path.begin(), path.end());
```

DFS darsidagi namunada ($s=1$) masofalar: `0 1 1 2 2 3 -1 -1`. $t=3$ uchun endi `1 3` chiqadi — DFS bergan `1 2 5 3` o'rniga.

> [!IMPORTANT]
> Keyingi darslarda ham shu belgilashlar ishlatiladi: `dist[v] = -1` — $v$ ga yetib borilmagan, `parent[v] = 0` — otasi yo'q (uchlar 1 dan raqamlangan). Yo'l $t$ dan otalar bo'ylab yurib, teskari o'girib olinadi.

### Bir nechta manbadan BFS

Labirintda bir nechta `M` (masalan, metro bekati) bor. Har bir katakdan eng yaqin bekatgacha masofani toping. Har bir bekatdan alohida BFS qilish bekatlar soniga ko'paytirilgan vaqt oladi. O'rniga barcha bekatlarni boshidanoq 0-qatlamga qo'yamiz:

```cpp
vector<vector<int>> dist(h, vector<int>(w, -1));
queue<pair<int, int>> q;
for (int x = 0; x < h; x++)
    for (int y = 0; y < w; y++)
        if (grid[x][y] == 'M') {  // har bir manba — 0-qatlamda
            dist[x][y] = 0;
            q.push({x, y});
        }
// so'ng asosiy koddagi while sikli o'zgarishsiz
```

Bu barcha bekatlarga 0 uzunlikdagi qirra bilan tutashgan bitta xayoliy manbadan BFS qilish bilan bir xil, shuning uchun to'g'riligi yuqoridagi isbotdan kelib chiqadi. `M....`, `.##..`, `....M` labirintida masofalar qatorma-qator: `0 1 2 3 2`, `1 # # 2 1`, `2 3 2 1 0`. Vaqt yana $O(hw)$.

### 0-1 BFS

Endi devorni buzib o'tish mumkin, lekin har bir buzilgan devor 1 ball turadi; bo'sh katakka o'tish bepul. Kamida nechta devor buzish kerak? Qirralar vazni 0 yoki 1. Navbat o'rniga ikki tomonli `deque` olamiz: 0 vaznli qirra bo'ylab topilgan uch boshiga, 1 vaznli bo'ylab topilgan uch oxiriga qo'yiladi — shunda boshida doim eng kichik masofa turadi.

```cpp
const int INF = INT_MAX;
vector<vector<int>> dist(h, vector<int>(w, INF));
deque<pair<int, int>> dq;
dist[sx][sy] = 0;
dq.push_back({sx, sy});
while (!dq.empty()) {
    auto [x, y] = dq.front();
    dq.pop_front();
    for (int d = 0; d < 4; d++) {
        int nx = x + dx[d], ny = y + dy[d];
        if (nx < 0 || nx >= h || ny < 0 || ny >= w) continue;
        int cost = (grid[nx][ny] == '#') ? 1 : 0;  // devorni buzish — 1
        if (dist[x][y] + cost < dist[nx][ny]) {
            dist[nx][ny] = dist[x][y] + cost;
            if (cost == 0) dq.push_front({nx, ny});
            else dq.push_back({nx, ny});
        }
    }
}
```

Endi uch birinchi topilganda masofasi hali yakuniy bo'lmasligi mumkin, shuning uchun `dist == -1` o'rniga "masofa kamaydimi?" tekshiruvi turadi. Har bir katak navbatga ko'pi bilan ikki marta tushadi, vaqt $O(hw)$. `S#..#`, `.#.#.`, `.##.T` labirintida javob 2.

## Ko'p uchraydigan xatolar

### Belgini navbatdan olishda qo'yish

Ba'zan uch navbatdan olinganda "ko'rilgan" deb belgilanadi, qo'shnilarga esa `dist[to] = dist[v] + 1` faqat "hali olinmagan" sharti bilan yoziladi. Shunda bitta uch navbatga bir necha marta tushadi, masofa esa ustidan yoziladi. 1–2, 1–3, 2–3 uchburchagida $s=1$ bo'lsa, 2 olinganda 3 hali olinmagan, shuning uchun `dist[3]` 1 dan 2 ga o'zgaradi. Belgini doim navbatga qo'yishda qo'ying.

### Yo'lni tiklashda ishorani adashtirish

Orqaga yurishda `x -= dx[d]` kerak: `from` — kelgan qadamning yo'nalishi. `+=` yozilsa, dastur `T` dan uzoqlashadi va sikl tugamasligi mumkin. Satrni teskari o'girishni unutsangiz, namunada `RRRDDRR` chiqadi.

### `dist` ni 0 bilan to'ldirish

0 — `S` ning haqiqiy masofasi, shuning uchun "ko'rilmagan" belgisi bo'la olmaydi: namunada `S` qo'shnisidan "yangi" katak sifatida qayta topilib, `dist[0][0]` ga 2 yoziladi. Butun masofalar jadvali so'ralgan masalada bu xato javob. Belgi sifatida haqiqiy masofa bo'la olmaydigan $-1$ ni oling.

> [!WARNING]
> BFS qirralar sonini kamaytiradi, vaznlar yig'indisini emas. Yo'llarning uzunligi har xil bo'lgan (vaznli) grafda BFS noto'g'ri javob beradi: 0 va 1 vaznlar uchun 0-1 BFS yetadi, umumiy manfiy bo'lmagan vaznlar uchun esa kursning keyingi qismidagi algoritm kerak.

## Xulosa

- BFS grafni qatlamlar bo'yicha aylanadi: $L_0=\{s\}$, $L_{k+1}$ — $L_k$ ning ko'rilmagan qo'shnilari. Navbat qatlamlar tartibini saqlaydi.
- Vaznsiz grafda `dist[v]` — eng qisqa yo'l uzunligi; isbot navbatdagi masofalar kamaymasligiga tayanadi.
- Belgi (`dist[to] = dist[v] + 1`) navbatga qo'yishda yoziladi; $-1$ — "yetilmagan". Vaqt $O(n+m)$, panjarada $O(hw)$.
- Yo'l `parent` (panjarada `from`) bo'ylab $t$ dan orqaga yurib, teskari o'girib olinadi.
- Ko'p manba — hammasini 0-qatlamga qo'yamiz; 0/1 vaznlar — `deque` bilan 0-1 BFS.

**Qachon kerak?** "Eng kam qadam", "eng kam ko'chish", "eng yaqin … gacha masofa" so'ralsa va har bir qadam bir xil narxda bo'lsa. Keyingi darsda BFS (yoki DFS) yordamida grafni ikki rangga bo'yashni ko'ramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Kenglik bo'yicha qidiruv | Breadth-first search (BFS) | Grafni masofa bo'yicha qatlamma-qatlam aylanib chiqish. |
| Navbat | Queue | Birinchi qo'yilgan element birinchi olinadigan tuzilma. |
| Masofa | Distance | Ikki uch orasidagi eng qisqa yo'ldagi qirralar soni. |
| Qatlam | Layer | Masofasi bir xil bo'lgan uchlar to'plami. |
| Ko'p manbali BFS | Multi-source BFS | Bir nechta boshlang'ich uchni birdaniga 0-qatlamga qo'yib BFS qilish. |
| 0-1 BFS | 0-1 BFS | Qirralar vazni 0 yoki 1 bo'lganda `deque` bilan eng qisqa yo'l. |

### O'zingizni tekshiring

1. Namunada (2,3) katak devorga aylansa (uchinchi qator `.#.#.T`), dastur nima chiqaradi?
2. Devorsiz $1000\times1000$ panjarada `S` chap yuqori burchakda. Eng uzoq katakkacha masofa qancha? Eng katta qatlamda nechta katak bor?
3. Qirralar kiritish tartibida: 1–2, 2–3, 3–4, 4–1, 3–5. $s=1$ dan BFS qiling: `dist` massivi qanday? `parent[3]` nechaga teng va $t=5$ uchun qaysi yo'l chiqadi?
4. Labirintda $k$ ta bekat bor. Har biridan alohida BFS qilish va ko'p manbali BFS qancha vaqt oladi?
5. `from` o'rniga ota katakning o'zini saqlamoqchisiz. Uni qanday bitta son bilan ifodalash mumkin va "otasi yo'q" belgisi qanday bo'ladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `11` va `DDDDRRRRRUU`: yuqori yo'lak endi berk, yagona eng qisqa yo'l chap ustun va pastki qator orqali o'tadi.
2. O'ng pastki burchakkacha $999+999=1998$. $d$-qatlam $x+y=d$ bo'lgan kataklardan iborat; eng kattasi $d=999$ da — 1000 ta katak.
3. `adj[1] = {2, 4}`, shuning uchun 2 navbatdan 4 dan oldin olinadi va 3 ni birinchi bo'lib topadi. `dist`: `0 1 2 1 3`, `parent[3] = 2`, yo'l: `1 2 3 5`.
4. Alohida BFS'lar $O(k\cdot hw)$ — $k$ katta bo'lsa juda sekin. Ko'p manbali BFS bitta BFS, ya'ni $O(hw)$.
5. $(x,y)$ katakni `x * w + y` raqami bilan saqlash mumkin; "otasi yo'q" uchun $-1$, chunki 0 — (0,0) katakning haqiqiy raqami.

</details>
