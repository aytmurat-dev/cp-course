---
summary: "Grafda chuqurlik bo'yicha yurish: yetib boriladigan uchlarni topish, otalar orqali yo'lni tiklash, rekursiyasiz DFS."
prerequisites: [graphs-intro, recursion]
---

## Kirish

Siz noma'lum g'orga kirdingiz: yo'laklar chorrahalarda tarmoqlanadi. Adashmaslik uchun har bir chorrahani bo'r bilan belgilaysiz va belgilanmagan yo'lakka burilib, iloji boricha chuqurroq kirasiz. Boshi berk joyga yetsangiz yoki atrofdagi chorrahalar hammasi belgilangan bo'lsa, bitta chorraha orqaga qaytib, boshqa yo'lakni sinaysiz. Bu darsda shu usul bilan grafda bitta uchdan yetib boriladigan barcha uchlarni topishni, yo'lni tiklashni va juda chuqur rekursiyadan qochishni o'rganasiz.

## Muammo

Shaharda $n$ ta chorraha va $m$ ta ikki tomonlama ko'cha bor — "Graflar va ularni saqlash" darsidagi yo'naltirilmagan graf. Uchlar ketma-ketligi $v_0,v_1,\dots,v_k$ da har bir $v_{i-1}$–$v_i$ juftlik qirra bilan tutashgan bo'lsa, u **yo'l (path)** deyiladi. $s$ dan $v$ ga yo'l bo'lsa, $v$ uchi $s$ dan **yetib boriladigan (reachable)** deyiladi; $s$ ning o'zi ham $k=0$ uzunlikdagi yo'l bilan yetib boriladi.

Kuryer $s$ chorrahada turibdi. U qaysi chorrahalarga yetib bora oladi? $t$ chorrahaga qaysi yo'l bilan borish mumkin?

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — qirra tutashtirgan uchlar; oxirgi qatorda $s$ va $t$.
- **Chiqish:** birinchi qatorda $s$ dan yetib boriladigan uchlar soni; ikkinchi qatorda shu uchlar o'sish tartibida; uchinchi qatorda $s$ dan $t$ ga boradigan, uchlari takrorlanmaydigan istalgan yo'l yoki, bunday yo'l bo'lmasa, $-1$.
- **Cheklovlar:** $1\le n\le10^5$, $0\le m\le2\cdot10^5$, $1\le u,v,s,t\le n$. Sirtmoq va karrali qirralar bo'lishi mumkin.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
8 7
1 2
1 3
2 4
2 5
3 5
5 6
7 8
1 6
```

Chiqish:

```text
6
1 2 3 4 5 6
1 2 5 6
```

1-uchdan 1–6 uchlarga borish mumkin; 7 va 8 faqat o'zaro tutashgan. 6 ga `1 3 5 6` yo'li ham to'g'ri: bir nechta yo'l bo'lsa, istalganini chiqarish mumkin.

Sodda usul — yetib boriladigan uchlar to'plamini asta-sekin kengaytirish. Boshida to'plamda faqat $s$ bor. Har bir o'tishda barcha $m$ ta qirrani ko'ramiz: bir uchi to'plamda, ikkinchisi tashqarida bo'lsa, ikkinchisini qo'shamiz. To'plam o'zgarmay qolguncha takrorlaymiz. Qirralar noqulay tartibda kelsa (masalan, zanjir oxiridan boshiga), har bir o'tish atigi bitta uch qo'shadi va $n$ ga yaqin o'tish kerak: $10^5\cdot2\cdot10^5=2\cdot10^{10}$ ta tekshiruv. "Brute force va Big-O" darsidagi baho bo'yicha bu vaqtga sig'maydi.

## G'oya

### Chuqurroq kirib, orqaga qaytish

Joriy uch $v$ ni belgilaymiz va qo'shnilarini birma-bir ko'ramiz: belgilanmagan qo'shni topilsa, darhol unga o'tib, o'sha yerdan xuddi shu ishni davom ettiramiz. U yerdan boriladigan hamma joy tugagach, $v$ ga qaytib, keyingi qo'shnini ko'ramiz. Bu usul **chuqurlik bo'yicha qidiruv (depth-first search, DFS)** deyiladi: avval imkon qadar chuqur kiramiz, orqaga faqat boshqa yo'l qolmaganda qaytamiz.

Orqaga qaytish uchun kelgan yo'lni eslash kerak. Buni "Rekursiya asoslari" darsidagi chaqiruvlar steki o'zi bajaradi: `dfs(to)` tugashi bilan boshqaruv `dfs(v)` ning to'xtagan joyiga qaytadi.

```cpp
void dfs(int v) {
    visited[v] = 1;
    for (int to : adj[v])
        if (!visited[to]) dfs(to);
}
```

`visited[v]` — bo'r belgisi. DFS allaqachon kirgan uch **ko'rilgan (visited)** deyiladi. `dfs(s)` tugagach, aynan $s$ dan yetib boriladigan uchlar ko'rilgan bo'ladi.

> [!NOTE]
> To'xtang va o'ylang: `visited[v] = 1` qatorini sikldan keyinga ko'chirsak, namunada nima bo'ladi?

`dfs(1)` qo'shni 2 ni ko'radi va `dfs(2)` ni chaqiradi. 2 ning birinchi qo'shnisi 1 hali belgilanmagan — yana `dfs(1)`, undan yana `dfs(2)` va hokazo. Chaqiruvlar cheksiz ko'payadi va stek to'lib ketadi. Belgi uchga **kirishda**, qo'shnilarni ko'rishdan oldin qo'yiladi; shunda har bir uch uchun `dfs` ko'pi bilan bir marta chaqiriladi.

### Otalar orqali yo'lni tiklash

`to` uchiga birinchi marta `v` dan kirganda `parent[to] = v` deb yozamiz: `v` — `to` ning otasi, xuddi "DP'da yo'lni tiklash" darsidagi kabi. $s$ ning otasi yo'q, uni 0 bilan belgilaymiz: uchlar 1 dan boshlangani uchun 0 hech qaysi uchning raqami emas.

$s$ dan boshqa har bir ko'rilgan uchning aynan bitta otasi bor va ota undan oldin ko'rilgan. Shuning uchun $t\to\text{parent}[t]\to\dots$ zanjiri albatta $s$ ga yetib keladi, uni teskari o'girsak, $s$ dan $t$ ga yo'l hosil bo'ladi. Namunada: $6\to5\to2\to1$, o'girilgach `1 2 5 6`. `parent` ko'rsatgan qirralar birgalikda **DFS daraxti (DFS tree)** deyiladi: unda har bir ko'rilgan uchdan $s$ ga yagona yo'l bor.

Bu yo'l eng qisqasi bo'lishi shart emas. Namunada 3-uch 1 ning qo'shnisi, lekin DFS unga 2 va 5 orqali, chuqurlikdan yetib keladi: `parent[3] = 5`. Eng qisqa yo'llarni topish — shu bo'limning keyingi darslaridan birining mavzusi.

### Nega bu to'g'ri?

**Ko'rilgan har bir uch yetib boriladigan.** `dfs(to)` faqat ko'rilgan `v` ichidan, `v`–`to` qirrasi bo'ylab chaqiriladi. Induksiya bo'yicha $s$ dan `v` ga yo'l bor; unga shu qirrani qo'shsak, `to` ga yo'l chiqadi.

**Yetib boriladigan har bir uch ko'riladi.** Faraz qilaylik, $s=p_0,p_1,\dots,p_k=x$ yo'li bor, lekin $x$ ko'rilmagan. Yo'ldagi birinchi ko'rilmagan uch $p_i$ bo'lsin ($i\ge1$). $p_{i-1}$ ko'rilgan, demak uning `dfs` chaqiruvi o'z ro'yxatini oxirigacha ko'rib chiqqan. Unda $p_i$ bor: o'sha paytda $p_i$ yo ko'rilgan edi, yo uning uchun `dfs` chaqirilardi. Ikkala holat ham farazga zid.

Ota zanjiri har qadamda oldinroq ko'rilgan uchga o'tadi, shuning uchun uchlar takrorlanmaydi va zanjir $s$ da tugaydi. Zanjirdagi har bir qadam — haqiqiy qirra.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<char> visited;  // visited[v] = 1 — v ga kirib bo'ldik
vector<int> parent;    // parent[v] — v ga qaysi uchdan kelganimiz, 0 — hech qaysi

void dfs(int v) {
    visited[v] = 1;  // qo'shnilarni ko'rishdan OLDIN belgilaymiz
    for (int to : adj[v]) {
        if (!visited[to]) {
            parent[to] = v;
            dfs(to);
        }
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    adj.assign(n + 1, {});
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    int s, t;
    cin >> s >> t;

    visited.assign(n + 1, 0);
    parent.assign(n + 1, 0);
    dfs(s);

    vector<int> reach;
    for (int v = 1; v <= n; v++)
        if (visited[v]) reach.push_back(v);
    cout << reach.size() << '\n';
    for (int i = 0; i < (int)reach.size(); i++)
        cout << reach[i] << (i + 1 == (int)reach.size() ? '\n' : ' ');

    if (!visited[t]) {
        cout << -1 << '\n';
        return 0;
    }
    // t dan otalar bo'ylab s gacha yuramiz, keyin teskari aylantiramiz.
    vector<int> path;
    for (int v = t; v != 0; v = parent[v]) path.push_back(v);
    reverse(path.begin(), path.end());
    for (int i = 0; i < (int)path.size(); i++)
        cout << path[i] << (i + 1 == (int)path.size() ? '\n' : ' ');

    return 0;
}
```

- `adj`, `visited`, `parent` global: rekursiv funksiya ularni parametrsiz ko'radi. Uchlar 1-indeksli, massivlar uzunligi $n+1$; `visited` ning har bir belgisi 1 bayt (`char`).
- Yetib boriladigan uchlar DFS tartibida emas, `v = 1..n` sikli bilan o'sish tartibida chiqariladi.
- `parent[s] = 0` — zanjirning to'xtash belgisi. $s=t$ bo'lsa, yo'l bitta uchdan iborat.
- Sirtmoq va karrali qirralar xalaqit bermaydi: ikkinchi marta uchraganda qo'shni allaqachon belgilangan.

## Misol

Ro'yxatlar kiritish tartibida to'ldirilgan: `adj[1] = {2, 3}`, `adj[2] = {1, 4, 5}`, `adj[3] = {1, 5}`, `adj[4] = {2}`, `adj[5] = {2, 3, 6}`, `adj[6] = {5}`. `dfs(1)` ni kuzatamiz; "Stek" ustunida o'sha paytda faol chaqiruvlar, har bir `dfs(x)` boshida `visited[x] = 1` yoziladi.

| Qadam | Hodisa | Stek | Yozildi |
|---|---|---|---|
| 1 | `dfs(1)` boshlandi | 1 | — |
| 2 | 1 da: 2 ko'rilmagan → `dfs(2)` | 1 2 | `parent[2] = 1` |
| 3 | 2 da: 1 ko'rilgan; 4 ko'rilmagan → `dfs(4)` | 1 2 4 | `parent[4] = 2` |
| 4 | 4 da: 2 ko'rilgan, ro'yxat tugadi → qaytish | 1 2 | — |
| 5 | 2 da: 5 ko'rilmagan → `dfs(5)` | 1 2 5 | `parent[5] = 2` |
| 6 | 5 da: 2 ko'rilgan; 3 ko'rilmagan → `dfs(3)` | 1 2 5 3 | `parent[3] = 5` |
| 7 | 3 da: 1 va 5 ko'rilgan → qaytish | 1 2 5 | — |
| 8 | 5 da: 6 ko'rilmagan → `dfs(6)` | 1 2 5 6 | `parent[6] = 5` |
| 9 | 6 da: 5 ko'rilgan → qaytish | 1 2 5 | — |
| 10 | 5 va 2 tugaydi; 1 da: 3 ko'rilgan → `dfs(1)` tugadi | bo'sh | — |

Ko'rish tartibi: 1, 2, 4, 5, 3, 6. Yakuniy holat:

| $v$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| `visited[v]` | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 |
| `parent[v]` | 0 | 1 | 5 | 2 | 2 | 5 | 0 | 0 |

Otalar zanjiri: $6\to5\to2\to1$, so'ng `parent[1] = 0` da to'xtaymiz; teskari o'girsak, `1 2 5 6`. Eng chuqur paytda (6- va 8-qadamlar) stekda 4 ta chaqiruv bo'ldi.

## Murakkablik

Har bir uch uchun `dfs` ko'pi bilan bir marta chaqiriladi: chaqiruvdan oldin `visited` tekshiriladi, kirishda esa belgi qo'yiladi. Har bir chaqiruv o'z ro'yxatini bir marta ko'radi, ro'yxatlar uzunliklarining yig'indisi esa qo'l siqishlar lemmasi bo'yicha $2m$. Javobni chiqarish yana $O(n)$. Umumiy vaqt **$O(n+m)$**: eng katta chegarada taxminan $10^5+4\cdot10^5=5\cdot10^5$ ta qadam — oldingi $2\cdot10^{10}$ o'rniga.

Xotira **$O(n+m)$**: ro'yxatlarda $2m=4\cdot10^5$ ta `int` (1,6 MB), `parent` 0,4 MB, `visited` 0,1 MB. Bunga chaqiruvlar steki qo'shiladi: zanjir ko'rinishidagi grafda (1–2, 2–3, …) rekursiya chuqurligi $n$ ga yetadi. Biz `-O2` bilan o'lchaganimizda bitta `dfs` chaqiruvi stekda taxminan 48 bayt oldi: $n=10^5$ uchun 5 MB stek yetdi, 4 MB esa yetmadi. Cheklov $n\le10^5$ shuning uchun: $2\cdot10^5$ uzunlikdagi zanjirga 10 MB kerak bo'ldi va biz sinagan muhitdagi standart 8 MB stekda dastur yiqildi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `m`, `s`, `adj`, `visited`, `parent` asosiy dasturdagidek e'lon qilingan va kirish o'qilgan deb hisoblaymiz (panjarada esa `h`, `w`, `grid`).

### Rekursiyasiz DFS: o'z stekimiz

Chaqiruvlar steki har bir faol `dfs(v)` uchun ikki narsani eslaydi: qaysi uch va uning ro'yxatida qayergacha borilgan. Shu ikkisini o'zimiz saqlasak, rekursiya kerak bo'lmaydi.

```cpp
vector<int> st = {s};       // chaqiruvlar steki o'rnida
vector<int> idx(n + 1, 0);  // idx[v] — adj[v] ning keyingi ko'riladigan o'rni
visited[s] = 1;
while (!st.empty()) {
    int v = st.back();
    if (idx[v] < (int)adj[v].size()) {
        int to = adj[v][idx[v]++];
        if (!visited[to]) {   // rekursiyadagi dfs(to) chaqiruvi
            visited[to] = 1;
            parent[to] = v;
            st.push_back(to);
        }
    } else {
        st.pop_back();        // dfs(v) tugadi, otasiga qaytamiz
    }
}
```

Kod uchlarni aynan rekursiv versiya tartibida ko'radi va bir xil `parent` beradi. Vaqt yana $O(n+m)$: `idx` jami $2m$ marta oshadi, har bir uch stekdan bir marta chiqadi. `st` va `idx` umumiy xotirada turadi, shuning uchun $10^6$ uchli zanjirda ham stek to'lmaydi.

### Panjarada DFS

Labirint `h` ta qator va `w` ta ustundan iborat: `.` — bo'sh katak, `#` — devor, `S` — boshlang'ich katak. `S` dan nechta katakka (o'zi bilan birga) borish mumkin? "Graflar va ularni saqlash" darsidagidek, panjara — yashirin graf: qo'shnilarni `dx`/`dy` bilan hisoblaymiz, `visited` o'rnida esa ikki o'lchamli `seen` turadi.

```cpp
// dx = {-1, 0, 1, 0}, dy = {0, 1, 0, -1}; seen — h x w, boshida 0.
int cnt = 0;  // ko'rilgan kataklar soni

void dfs(int x, int y) {
    seen[x][y] = 1;
    cnt++;
    for (int d = 0; d < 4; d++) {
        int nx = x + dx[d], ny = y + dy[d];
        if (nx < 0 || nx >= h || ny < 0 || ny >= w) continue;  // panjaradan tashqari
        if (grid[nx][ny] == '#' || seen[nx][ny]) continue;     // devor yoki ko'rilgan
        dfs(nx, ny);
    }
}
```

`S..#.`, `.#.#.`, `.#..#`, `##.#.` panjarasida `S` katagidan boshlasak, `cnt` 9 ga teng bo'ladi: o'ng ustundagi uchta bo'sh katakka devorlar yo'l bermaydi. Ehtiyot bo'ling: $1000\times1000$ bo'sh panjarada `S` burchakda tursa, bu DFS ilon izi bo'ylab barcha kataklarni bitta zanjirga tizadi. Biz o'lchaganimizda chuqurlik aynan $10^6$ ga yetdi va 47 MB stek kerak bo'ldi. Katta panjarada rekursiyasiz usulni qo'llang; stekda $(x,y)$ katakni `x * w + y` raqami bilan saqlash qulay.

### Yo'naltirilgan graf va teskari graf

Qirra $u\to v$ bir tomonlama bo'lsa, faqat `adj[u].push_back(v)` qo'shiladi; DFS o'zgarmaydi va $s$ dan strelkalar bo'ylab yetib boriladigan uchlarni topadi. "Qaysi uchlardan $t$ ga yetib kelish mumkin?" degan savol uchun barcha strelkalari teskari burilgan **teskari graf (reversed graph)** quramiz va DFS ni $t$ dan boshlaymiz: undagi $t\to\dots\to x$ yo'l asl grafdagi $x\to\dots\to t$ yo'lning o'zi.

```cpp
// Graf parametr sifatida uzatiladi: bitta funksiya adj va radj uchun ishlaydi.
void dfs(int v, const vector<vector<int>>& g) {
    visited[v] = 1;
    for (int to : g[v])
        if (!visited[to]) dfs(to, g);
}

// main ichida:
vector<vector<int>> adj(n + 1), radj(n + 1);
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;          // u -> v qirrasi
    adj[u].push_back(v);    // faqat bir tomonga
    radj[v].push_back(u);   // teskari grafda v -> u
}
// dfs(s, adj) — s dan boriladiganlar; visited ni tozalab, dfs(t, radj) — t ga keladiganlar.
```

$1\to2$, $2\to3$, $3\to1$, $3\to4$, $5\to4$, $4\to6$ qirralarida `dfs(1, adj)` 1, 2, 3, 4, 6 uchlarini belgilaydi, `dfs(4, radj)` esa 1, 2, 3, 4, 5 ni. 5 dan 4 ga borsa bo'ladi, lekin 1 dan 5 ga yo'l yo'q. Ikki DFS birgalikda $O(n+m)$.

## Ko'p uchraydigan xatolar

### DFS yo'lini eng qisqa deb hisoblash

DFS biror yo'lni topadi, uning uzunligi esa qo'shnilar tartibiga bog'liq. Namunada $t=3$ uchun `1 2 5 3` chiqadi, holbuki 1–3 qirrasi bor. Shartda "eng qisqa" yo'l so'ralsa, DFS yaramaydi.

### Otani har bir qo'shni uchun yozish

`parent[to] = v` qatori `if (!visited[to])` ichida turishi shart. Uni tekshiruvdan oldinga chiqarsangiz, ko'rilgan uchlarning otasi qayta yoziladi: namunada `dfs(6)` qo'shni 5 ni ko'rib, `parent[5] = 6` qiladi. Natijada zanjir $6\to5\to6\to\dots$ cheksiz aylanadi va dastur osilib qoladi.

### 0-indeksli uchlarda 0 belgisi

Uchlar 0 dan $n-1$ gacha raqamlansa, 0 — haqiqiy uch va uni "otasi yo'q" belgisi qilib bo'lmaydi: zanjir 0-uchda vaqtidan oldin to'xtaydi. Bunday masalalarda `parent` ni $-1$ bilan to'ldiring va `v != -1` bo'lguncha yuring.

> [!WARNING]
> Rekursiv DFS chuqurligi uchlar soniga yetishi mumkin, stek hajmi esa tizimga bog'liq. Chuqurlik bir necha yuz mingdan oshishi mumkin bo'lsa (uzun zanjir, $1000\times1000$ panjara), rekursiyasiz DFS yozing.

## Xulosa

- DFS uchga kirishda belgi qo'yadi va har bir ko'rilmagan qo'shniga chuqur kirib, qaytadi: $O(n+m)$.
- `dfs(s)` dan keyin `visited[v] = 1` $\Leftrightarrow$ $v$ uchi $s$ dan yetib boriladigan.
- `parent[to] = v` faqat birinchi kirishda yoziladi; $t$ dan otalar bo'ylab yurib, teskari o'girsak, $s\to t$ yo'l chiqadi. U eng qisqasi bo'lishi shart emas.
- Rekursiya chuqurligi $n$ gacha yetadi; katta graf va panjarada `st` va `idx` bilan rekursiyasiz DFS yozing.
- "$t$ ga qaysi uchlardan kelsa bo'ladi?" savoliga teskari grafdagi DFS javob beradi.

**Qachon kerak?** "Yetib borish mumkinmi?", "qaysi uchlarga borsa bo'ladi?", "istalgan yo'lni ko'rsating", "labirintdagi maydonni toping" kabi savollarda. Keyingi darsda DFS ni har bir ko'rilmagan uchdan qayta ishga tushirib, grafni o'zaro bog'lanmagan bo'laklarga ajratamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Chuqurlik bo'yicha qidiruv | Depth-first search (DFS) | Imkon qadar chuqur kirib, yo'l qolmaganda orqaga qaytadigan aylanib chiqish usuli. |
| Yo'l | Path | Har ikki ketma-ket uchi qirra bilan tutashgan uchlar ketma-ketligi. |
| Yetib boriladigan uch | Reachable vertex | $s$ dan unga yo'l mavjud bo'lgan uch. |
| Ota | Parent | Uchga birinchi marta qaysi uchdan kirilgani. |
| DFS daraxti | DFS tree | `parent` ko'rsatgan qirralar to'plami. |
| Teskari graf | Reversed graph | Barcha yo'naltirilgan qirralari teskari burilgan graf. |

### O'zingizni tekshiring

1. Namunaning oxirgi qatori `6 1` bo'lsa ($s=6$, $t=1$), dastur nima chiqaradi? `parent[3]` nechaga teng bo'ladi?
2. Namunadagi `1 2` va `1 3` qatorlari o'rnini almashtiring. Uchlar qaysi tartibda ko'riladi va $t=6$ uchun qaysi yo'l chiqadi?
3. $n=2000$ uchli to'liq grafda (har ikki uch tutashgan) DFS ro'yxatlardagi nechta elementni ko'rib chiqadi? Rekursiya chuqurligi qancha bo'ladi?
4. Zanjir grafda (1–2, 2–3, …, $(n-1)$–$n$) $s=1$ bo'lsa, rekursiya chuqurligi qancha? 1-uch qolgan hamma uchlar bilan tutashgan yulduz grafda-chi?
5. $1\to2$, $2\to3$, $3\to1$, $3\to4$, $5\to4$, $4\to6$ yo'naltirilgan grafida qaysi uchlardan 3 ga yetib kelish mumkin? Buni qanday DFS bilan topasiz?

<details>
<summary>Javoblarni ko'rish</summary>

1. `6`, `1 2 3 4 5 6` va `6 5 2 1`. DFS 6 → 5 → 2 → 1 → 3 tartibida kiradi, shuning uchun endi `parent[3] = 1`: ota boshlang'ich uchga bog'liq.
2. `adj[1] = {3, 2}` bo'ladi. Ko'rish tartibi: 1, 3, 5, 2, 4, 6. Yo'l: `1 3 5 6`.
3. $2m=2000\cdot1999=3\,998\,000$ ta element, har biri bir marta. Chuqurlik 2000: joriy uch hamma ko'rilmagan uchlarga qo'shni, shuning uchun har bir yangi uch oldingisining ichidan chaqiriladi.
4. Zanjirda $n$: `dfs(1)` → `dfs(2)` → … → `dfs(n)` hammasi bir vaqtda faol. Yulduzda 2: `dfs(1)` ichida qolgan har bir uch uchun `dfs` chaqiriladi va u darhol qaytadi.
5. 1, 2 va 3 (3 ning o'zi ham). Teskari graf `radj` ni quramiz va `dfs(3, radj)` ni chaqiramiz: unda $3\to2\to1$ yo'li bor (asl grafda $1\to2\to3$). 4, 5, 6 dan 3 ga strelkalar bo'ylab yo'l yo'q.

</details>
