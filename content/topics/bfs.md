---
summary: "Vaznsiz grafda eng qisqa yo'llar: navbat, qatlamlar, masofa va yo'lni tiklash, labirint, ko'p manbali va 0-1 BFS."
prerequisites: [dfs, connected-components]
---

## Kirish

Labirint o'yinida qahramon `S` katakdan chiqish `T` ga eng kam qadam bilan yetishi kerak. Tasavvur qiling, `S` ga bir chelak suv quyildi. Suv har soniyada qo'shni kataklarga tarqaladi. U `T` ga nechanchi soniyada yetsa, eng kam qadamlar soni ham shuncha.

Bu darsda suvning tarqalishini dasturda takrorlab, eng qisqa yo'l uzunligini va yo'lning o'zini topishni o'rganasiz.

## Muammo

Labirint `h` ta qator va `w` ta ustundan iborat: `.` — bo'sh katak, `#` — devor, `S` — boshlang'ich katak, `T` — chiqish. Bir qadamda yuqoriga, pastga, chapga yoki o'ngga, devor bo'lmagan qo'shni katakka o'tiladi. Bu — "Graflar va ularni saqlash" darsidagi yashirin graf. `S` dan `T` gacha eng kam qadam bilan boradigan yo'lni toping.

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

Yo'l: ikki marta o'ngga, ikki marta pastga, uch marta o'ngga. Chap ustun va pastki qator orqali aylanib o'tsak, 11 qadam kerak bo'lardi.

Sodda usul — "Backtracking" darsidagidek hamma yo'llarni sanab, eng qisqasini tanlash. Biz devorsiz panjarada burchakdan burchakka uchlari takrorlanmaydigan yo'llarni sanab ko'rdik. $6\times6$ da ular $1\,262\,816$ ta, $7\times7$ da esa $575\,780\,564$ ta. $1000\times1000$ panjarada bu usulning iloji yo'q.

Vaqt qayerga ketyapti? Sodda usul bitta katakka turli yo'llar bilan qayta-qayta kiradi. Eng qisqa yo'l uchun esa katakka *birinchi* yetib kelgan payt kerak, xolos.

## G'oya

### Suv qanday tarqaladi

Namunadagi `S` ga suv quyamiz va har bir katakka u yetib kelgan soniyani yozamiz. Birinchi ikki soniyadan keyin labirint shunday ko'rinadi (`#` — devor, `.` — hali quruq):

```text
 0  1  2  #  .  .
 1  #  .  #  .  #
 2  #  .  .  .  .
 .  #  #  .  #  .
 .  .  .  .  .  .
```

0-soniyada faqat `S` ho'l. 1-soniyada uning ikki qo'shnisi, 2-soniyada esa shularning quruq qo'shnilari ho'l bo'ldi. 3-soniyada 2 yozilgan kataklarning quruq qo'shnilariga 3 yoziladi va hokazo:

```text
 0  1  2  #  8  9
 1  #  3  #  7  #
 2  #  4  5  6  7
 3  #  #  6  #  8
 4  5  6  7  8  9
```

`T` (3-qatorning oxirgi katagi) ga suv 7-soniyada yetdi: javob 7.

Yo'lni ham shu sonlardan o'qiymiz. `T` da 7, uning yonida 6, keyin 5, 4, 3, 2, 1 va `S` dagi 0. Har bir ho'l katakka suv sonidan bittaga kichik qo'shnidan kelgan.

**Suv kataklarga masofa tartibida yetadi: avval hamma 1 lar, keyin hamma 2 lar, keyin 3 lar.**

### Navbat

Bu tartibni dasturda qanday saqlaymiz? Yangi ho'llangan katakni ro'yxat oxiriga yozamiz, keyingi katakni esa ro'yxat boshidan olamiz. Bunday ro'yxat **navbat (queue)** deyiladi: birinchi kelgan birinchi ketadi, xuddi do'kondagi navbat kabi.

Quyida katak (qator, ustun) ko'rinishida, 0 dan sanaladi:

| № | Olindi | Qo'shildi | Navbat |
|---|---|---|---|
| 1 | $(0,0)$ | $(0,1),(1,0)$ | $(0,1),(1,0)$ |
| 2 | $(0,1)$ | $(0,2)$ | $(1,0),(0,2)$ |
| 3 | $(1,0)$ | $(2,0)$ | $(0,2),(2,0)$ |
| 4 | $(0,2)$ | $(1,2)$ | $(2,0),(1,2)$ |
| 5 | $(2,0)$ | $(3,0)$ | $(1,2),(3,0)$ |

1–3-qadamlarda 0 va 1 yozilgan kataklar olindi, navbatda faqat 2 lar qoldi. 4–5-qadamlardan keyin faqat 3 lar qoldi. Navbat tartibni o'zi saqlaydi.

### Usulning nomi

Bu usul **kenglik bo'yicha qidiruv (breadth-first search, BFS)** deyiladi. Eng qisqa yo'ldagi qirralar soni — **masofa (distance)**. Masofasi bir xil uchlar bitta **qatlam (layer)** hosil qiladi. Masalan, 2-qatlam — $(0,2)$ va $(2,0)$.

1. Hamma masofalarga $-1$ yozamiz, bu — "hali yetilmagan". `S` ga 0 yozib, uni navbatga qo'yamiz.
2. Navbat boshidagi katakni olamiz.
3. Uning yetilmagan har bir qo'shnisiga bittaga katta masofa yozamiz va uni navbat oxiriga qo'yamiz.
4. Navbat bo'shaguncha 2-qadamga qaytamiz.

> [!NOTE]
> To'xtang va o'ylang: navbat o'rniga DFS darsidagi stekni ishlatsak, ya'ni oxirgi qo'yilganini birinchi olsak, masofalar to'g'ri chiqadimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. Uchlar 1–2–3–4–5–1 aylana bo'lsin, 1 dan boshlaymiz. Stekka 2 va 5 tushadi. Avval 5 olinadi va 4 ga 2 yoziladi, keyin 4 olinadi va 3 ga 3 yoziladi. Haqiqatda esa 3 gacha masofa 2: 1–2–3.

</details>

Demak, eng qisqa yo'lni aynan navbat ta'minlaydi.

### Nega bu to'g'ri?

Navbatda bir vaqtda ko'pi bilan ikki xil masofa turadi: oldinda $d$ lar, orqada $d+1$ lar. $d$ li katak olinganda oxiriga faqat $d+1$ li kataklar qo'shiladi, tartib buzilmaydi. Shuning uchun katakni birinchi bo'lib eng yaqin qo'shnisi topadi va unga eng kichik masofa yoziladi. Namunada $(2,3)$ ni 4 li qo'shnisi topdi, 6 li qo'shnilari esa keyin olindi.

<details>
<summary>To'liq isbot</summary>

Har bir uchga yozilgan son — haqiqiy yo'l uzunligi, demak u masofadan kichik emas. Ba'zi uchlarga masofadan katta son yozilgan yoki hech narsa yozilmagan bo'lsin. Ular ichidan masofasi eng kichigi $v$, masofasi $k$ bo'lsin. Eng qisqa yo'lda $v$ dan oldingi uch $u$ ning masofasi $k-1$ va unga to'g'ri son yozilgan.

$u$ olinganda $v$ yetilmagan bo'lsa, unga $k$ yoziladi. Yetilgan bo'lsa, uni $u$ dan oldin olingan biror $w$ topgan. Navbatdan olinadigan sonlar kamaymaydi, demak $w$ dagi son ko'pi bilan $k-1$, $v$ ga yozilgani ko'pi bilan $k$. Ikkala holda ham $v$ dagi son to'g'ri — ziddiyat.

</details>

## Amalga oshirish

Katakdagi son — `dist[x][y]`. `from[x][y]` esa shu katakka qaysi yo'nalishdagi qadam bilan kelganimizni eslaydi. U DFS dagi `parent` vazifasini bajaradi.

> [!NOTE] C++ eslatma: `queue`
> `queue<int> q;` — navbat. `q.push(x)` oxiriga qo'shadi, `q.front()` boshidagini ko'rsatadi, `q.pop()` boshidagini olib tashlaydi, `q.empty()` navbat bo'shligini aytadi.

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
    int sx = 0, sy = 0, tx = 0, ty = 0;
    for (int x = 0; x < h; x++) {
        cin >> grid[x];
        for (int y = 0; y < w; y++) {
            if (grid[x][y] == 'S') { sx = x; sy = y; }
            if (grid[x][y] == 'T') { tx = x; ty = y; }
        }
    }

    vector<vector<int>> dist(h, vector<int>(w, -1));  // -1 — yetilmagan
    vector<vector<int>> from(h, vector<int>(w, -1));  // kelgan yo'nalish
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

    cout << dist[tx][ty] << '\n';
    if (dist[tx][ty] == -1) return 0;

    string path;
    int x = tx, y = ty;
    while (x != sx || y != sy) {
        int d = from[x][y];
        path += letter[d];
        x -= dx[d];  // kelgan qadamga teskari yuramiz
        y -= dy[d];
    }
    reverse(path.begin(), path.end());
    cout << path << '\n';

    return 0;
}
```

- `dx`, `dy` va `letter` bir xil tartibda: yuqori, o'ng, past, chap.
- `dist` ikki ish qiladi: masofani saqlaydi va `visited` o'rnini bosadi.
- Yo'l `T` dan orqaga yig'iladi, shuning uchun oxirida `reverse` kerak.

## Misol

Boshqa labirintni olamiz. Unda $(0,2)$ — boshi berk joy:

```text
S..
#.#
T..
```

Har bir qatorda navbatdan bitta katak olinadi. $d$ — uning `dist` qiymati:

| № | Olindi | $d$ | Qo'shildi |
|---|---|---|---|
| 1 | $(0,0)$ | $0$ | $(0,1)$ |
| 2 | $(0,1)$ | $1$ | $(0,2),(1,1)$ |
| 3 | $(0,2)$ | $2$ | — |
| 4 | ? | ? | ? |
| 5 | ? | ? | ? |

2-qadamda avval o'ngdagi $(0,2)$, keyin pastdagi $(1,1)$ qo'shiladi: yo'nalishlar tartibi shunday.

4- va 5-qadamlarni o'zingiz to'ldiring. Undan keyin `T` dan orqaga yurib, yo'l harflarini yozing. $(1,1)$ devor bo'lsa, dastur nima chiqarardi?

<details>
<summary>Tekshirish</summary>

| № | Olindi | $d$ | Qo'shildi |
|---|---|---|---|
| 4 | $(1,1)$ | $2$ | $(2,1)$ |
| 5 | $(2,1)$ | $3$ | $(2,2),(2,0)$ |

`T`, ya'ni $(2,0)$ ga masofa 4. Orqaga yurganda `L`, `D`, `D`, `R` yig'iladi, teskarisi — `RDDL`. $(1,1)$ devor bo'lsa, `T` ga yetib bo'lmaydi: `-1`.

</details>

## Murakkablik

Har bir katak navbatga ko'pi bilan bir marta tushadi va olinganda 4 ta qo'shnisi tekshiriladi. Vaqt **$O(hw)$**: $1000\times1000$ panjarada ko'pi bilan $4\cdot10^6$ ta tekshiruv. `adj` bilan berilgan grafda xuddi shu hisob $O(n+m)$ beradi.

Xotira **$O(hw)$**: `grid`, `dist`, `from` va navbat. Biz bo'sh $1000\times1000$ labirintda o'lchadik: 0,03 soniya va 13 MB atrofida xotira.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Oddiy grafda `n`, `adj`, `s`, `t`, panjarada `h`, `w`, `grid`, `dx`, `dy` tayyor.

### Ro'yxat bilan berilgan graf

"$n$ ta shahar va $m$ ta yo'l bor. $s$ dan $t$ ga eng kam yo'ldan o'tib boring."

Faqat qo'shnilarni olish o'zgaradi: `dx`/`dy` o'rniga `adj[v]`. Yo'nalish o'rniga ota uchning o'zi saqlanadi:

```cpp
vector<int> dist(n + 1, -1), parent(n + 1, 0);
queue<int> q;
dist[s] = 0;
q.push(s);
while (!q.empty()) {
    int v = q.front();
    q.pop();
    for (int to : adj[v]) {
        if (dist[to] != -1) continue;
        dist[to] = dist[v] + 1;
        parent[to] = v;
        q.push(to);
    }
}
```

DFS darsidagi namunada 1 dan 3 ga endi `1 3` yo'li chiqadi, DFS esa `1 2 5 3` ni topgan edi.

> [!IMPORTANT]
> Keyingi darslarda ham `dist[v] = -1` — $v$ ga yetilmagan, `parent[v] = 0` — otasi yo'q. Yo'l DFS darsidagidek $t$ dan otalar bo'ylab yurib, teskari o'girib olinadi.

### Bir nechta manbadan BFS

"Shaharda bir nechta metro bekati (`M`) bor. Eng yaqin bekatigacha eng ko'p qadam yuradigan katakni toping."

Avval har bir katakdan eng yaqin bekatgacha masofa kerak, keyin ularning eng kattasini olamiz. Buning uchun har bir bekatdan alohida BFS qilish shart emas. Hamma bekatlarga boshidanoq suv quyamiz, ya'ni ularning hammasi 0-qatlamda. Bu — **ko'p manbali BFS (multi-source BFS)**.

```cpp
for (int x = 0; x < h; x++)
    for (int y = 0; y < w; y++)
        if (grid[x][y] == 'M') {  // har bir manba 0-qatlamda
            dist[x][y] = 0;
            q.push({x, y});
        }
// Keyin asosiy dasturdagi while sikli o'zgarishsiz.
// Javob — dist ning eng katta qiymati turgan katak
```

Har bir katakka suv eng yaqin bekatdan birinchi yetadi. Vaqt yana $O(hw)$.

### 0-1 BFS

"Devorni buzib o'tsa bo'ladi. `S` dan `T` ga borish uchun kamida nechta devor buzish kerak?"

Endi qadam narxi 0 (bo'sh katak) yoki 1 (devor). `deque` — ikki uchidan ham qo'shsa va olsa bo'ladigan navbat. Narxi 0 bo'lgan qadam masofani o'zgartirmaydi, shuning uchun katakni navbat **boshiga** qo'yamiz. Narxi 1 bo'lsa, oxiriga. Bu — **0-1 BFS**.

```cpp
vector<vector<int>> dist(h, vector<int>(w, 1000000000));
deque<pair<int, int>> dq;
dist[sx][sy] = 0;
dq.push_back({sx, sy});
while (!dq.empty()) {
    auto [x, y] = dq.front();
    dq.pop_front();
    for (int d = 0; d < 4; d++) {
        int nx = x + dx[d], ny = y + dy[d];
        if (nx < 0 || nx >= h || ny < 0 || ny >= w) continue;
        int cost = (grid[nx][ny] == '#') ? 1 : 0;
        if (dist[x][y] + cost >= dist[nx][ny]) continue;
        dist[nx][ny] = dist[x][y] + cost;
        if (cost == 0) dq.push_front({nx, ny});
        else dq.push_back({nx, ny});
    }
}
```

Bu yerda birinchi topilgan masofa keyin kamayishi mumkin, shuning uchun $-1$ o'rniga "kamaydimi?" tekshiruvi turadi. `S#..#`, `.#.#.`, `.##.T` labirintida javob 2.

## Ko'p uchraydigan xatolar

### Belgini navbatdan olishda qo'yish

Uchni navbatga qo'yishda emas, olishda "ko'rilgan" desak, u navbatga bir necha marta tushadi va masofasi buziladi. Qarshi misol: qirralar `1 2`, `1 3`, `2 3`, $s=1$. 2 olinganda 3 hali belgilanmagan, shuning uchun `dist[3]` 1 dan 2 ga o'zgaradi. Tuzatish: masofani `push` bilan birga yozing.

### Yo'lni tiklashda ishorani adashtirish

`x -= dx[d]` o'rniga `x += dx[d]` yozilsa, `T` dan `S` ga emas, teskari tomonga ketamiz. `ST` labirintida dastur panjaradan chiqib ketadi. Tuzatish: `from` — kelgan qadam, orqaga yurish uchun u ayiriladi.

### `dist` ni 0 bilan to'ldirish

0 — `S` ning haqiqiy masofasi, u "yetilmagan" belgisi bo'la olmaydi. Qarshi misol: `ST` labirinti. `T` olinganda `S` yangi katak bo'lib ko'rinadi va `dist` da unga 0 o'rniga 2 yoziladi. Tuzatish: $-1$ bilan to'ldiring.

### Vaznli grafda BFS ishlatish

> [!WARNING]
> BFS qirralar *sonini* kamaytiradi, vaznlar yig'indisini emas. Qarshi misol: 1–2 yo'li 10 daqiqa, 1–3 va 3–2 yo'llari 1 daqiqadan. BFS 1 dan 2 ga bitta qirrali, 10 daqiqalik yo'lni tanlaydi, holbuki 3 orqali 2 daqiqa. Tuzatish: vaznlar 0 va 1 bo'lsa — 0-1 BFS, boshqa musbat vaznlarda "Deykstra algoritmi" darsidagi usul.

## Xulosa

- BFS grafni qatlamma-qatlam aylanadi, tartibni navbat saqlaydi.
- Har bir qadam narxi bir xil bo'lsa, `dist` — eng qisqa yo'l uzunligi.
- Masofa uch navbatga qo'yilayotganda yoziladi, $-1$ — "yetilmagan". Vaqt $O(n+m)$, panjarada $O(hw)$.
- Yo'l `parent` yoki `from` bo'ylab oxiridan boshiga qarab tiklanadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "eng kam qadam", "eng qisqa yo'l", labirint | panjarada BFS |
| "$s$ dan $t$ ga eng kam yo'ldan o'tib", vaznsiz graf | `adj` bilan BFS, `parent` |
| "eng yaqin … gacha masofa", "olov hamma joydan tarqaladi" | ko'p manbali BFS |
| qadam narxi 0 yoki 1, "kamida nechta devor buzish" | 0-1 BFS, `deque` |
| $h,w\le1000$, sodda usul hamma yo'llarni sanaydi | har bir katakka bir marta kiradigan BFS |

**Ishlamaydi:** yo'llarning uzunligi har xil bo'lsa (xatolar bo'limidagi 10 daqiqalik yo'l misoli). Buning uchun "Deykstra algoritmi" darsi bor.

**Adashtirmang:** faqat "yetib borsa bo'ladimi?" so'ralsa, DFS ham, BFS ham to'g'ri. "Eng kam qadam" so'ralsa, faqat BFS.

Keyingi darsda BFS yordamida graf uchlarini ikki rangga bo'yaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Kenglik bo'yicha qidiruv | Breadth-first search (BFS) | Grafni masofa bo'yicha qatlamma-qatlam aylanib chiqish. |
| Navbat | Queue | Birinchi qo'yilgan element birinchi olinadigan ro'yxat. |
| Masofa | Distance | Ikki uch orasidagi eng qisqa yo'ldagi qirralar soni. |
| Qatlam | Layer | Boshlang'ich uchdan masofasi bir xil uchlar. |
| Ko'p manbali BFS | Multi-source BFS | Hamma boshlang'ich uchlarni birdaniga 0-qatlamga qo'yib boshlangan BFS. |
| 0-1 BFS | 0-1 BFS | Qadam narxi 0 yoki 1 bo'lganda `deque` bilan eng arzon yo'l. |

### O'zingizni tekshiring

1. Qo'lda bajaring: qirralar `1 2`, `2 3`, `3 4`, `4 1`, `3 5`, $s=1$. Hamma masofalarni va 5 ga eng qisqa yo'lni toping.
2. Namunada $(2,3)$ katak devorga aylansa, javob nechta bo'ladi?
3. Bu yerda shu usul ishlaydimi? "Shaharlar orasidagi yo'llar uzunligi kilometrda berilgan, eng qisqa yo'lni toping." Uzunliklarning hammasi teng bo'lsa-chi?
4. Xato qayerda? Yo'lni tiklashdan keyin `reverse` yozilmagan. Namunada nima chiqadi?
5. Devorsiz $1000\times1000$ panjarada `S` chap yuqori burchakda. Eng uzoq katakkacha masofa qancha?

<details>
<summary>Javoblarni ko'rish</summary>

1. 1–5 uchlar uchun 0, 1, 2, 1, 3. Yo'l: `1 2 3 5`.
2. 11: `DDDDRRRRRUU`, chap ustun va pastki qator orqali.
3. Birinchisiga yo'q, BFS uzunliklarni hisobga olmaydi. Hammasi teng bo'lsa, ha: qirralar soni eng kam yo'l eng qisqasi ham bo'ladi.
4. `RRDDRRR` o'rniga `RRRDDRR`.
5. $999+999=1998$, o'ng pastki burchak.

</details>
