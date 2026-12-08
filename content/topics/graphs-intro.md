---
summary: "Graf, uch, qirra va daraja tushunchalari; grafni matritsa, qo'shnilik ro'yxati va qirralar ro'yxatida saqlash."
prerequisites: [brute-force]
---

## Kirish

Sinf rahbari o'quvchilar orasidagi do'stliklarni juftlab yozib chiqdi: "Ali — Vali", "Vali — Sardor" va hokazo. Endi u bilmoqchi: "Har bir o'quvchining nechta do'sti bor?" va "Sardor bilan Nodira do'stmi?" Shahar xaritasidagi chorrahalar va ko'chalar, tarmoqdagi kompyuterlar va kabellar ham xuddi shunday tuzilgan: obyektlar va ular orasidagi bog'lanishlar. Bu darsda ularni graf ko'rinishida tasvirlashni, dasturda saqlashning uch usulini va cheklovlarga qarab to'g'ri usulni tanlashni o'rganasiz.

## Muammo

Shaharda $n$ ta chorraha bor, ular 1 dan $n$ gacha raqamlangan. $m$ ta ikki tomonlama ko'chaning har biri ikkita chorrahani tutashtiradi. Bunday tuzilma **graf (graph)** deyiladi: chorrahalar — grafning **uchlari (vertices)**, ko'chalar — **qirralari (edges)**. Uchga tutashgan qirralar soni uning **darajasi (degree)** deyiladi va $\deg(v)$ deb belgilanadi.

Ikki ishni bajaring: har bir uchning darajasini chiqaring, so'ng $q$ ta so'rovga javob bering. Har bir so'rovda $u$ va $v$ beriladi: ular qirra bilan tutashganmi?

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — qirra tutashtirgan uchlar; keyin $q$ soni; keyingi $q$ ta qatorda so'rovdagi $u$ va $v$.
- **Chiqish:** birinchi qatorda $\deg(1),\deg(2),\dots,\deg(n)$; keyin har bir so'rovga alohida qatorda `YES` yoki `NO`.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $0\le m\le2\cdot10^5$, $1\le u,v\le n$. Qirralarda $u\ne v$, ikki uch orasida ko'pi bilan bitta qirra bor.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 6
1 2
1 3
2 3
3 4
4 5
2 5
4
3 1
1 4
5 2
6 1
```

Chiqish:

```text
2 3 3 2 2 0
YES
NO
YES
NO
```

6-chorrahaga hech qanday ko'cha kelmaydi, shuning uchun uning darajasi 0. Birinchi so'rovda 3 va 1 uchlari `1 3` qirrasi bilan tutashgan: ko'cha ikki tomonlama, uchlar tartibi ahamiyatsiz.

Eng sodda usul — qirralarni kiritilgan tartibda saqlab, har bir so'rovda barcha $m$ ta qirrani ko'rib chiqish. Bu $qm=4\cdot10^{10}$ ta tekshiruv — "Brute force va Big-O" darsidagi baho bo'yicha vaqtga sig'maydi. Darajalar esa muammo emas: har bir qirra uchun `deg[u]++` va `deg[v]++` yetarli, xuddi "Chastota massivi" darsidagidek.

## G'oya

### Uchlar va qirralar

Namunadagi grafni chizamiz:

```text
1 ----- 2 ----- 5
 \     /        |
  \   /         |
    3 --------- 4        6
```

Qirra bilan tutashgan ikki uch **qo'shni (adjacent)** deyiladi. Masalan, 2 ning qo'shnilari 1, 3 va 5, shuning uchun $\deg(2)=3$. 6-uchning qo'shnisi yo'q, uning darajasi 0.

Graflar bir necha turga bo'linadi:

- **Yo'naltirilmagan graf (undirected graph)** — qirra ikki tomonlama: $u$ dan $v$ ga ham, $v$ dan $u$ ga ham o'tish mumkin. Bizning masala shunday.
- **Yo'naltirilgan graf (directed graph)** — qirra bir tomonlama, $u\to v$ deb yoziladi: bir tomonlama ko'cha yoki ijtimoiy tarmoqdagi obuna.
- **Vaznli graf (weighted graph)** — har bir qirraga son biriktirilgan, u **vazn (weight)** deyiladi: ko'cha uzunligi, yo'l narxi yoki vaqt.

Uchni o'ziga tutashtiradigan qirra **sirtmoq (self-loop)**, bir juft uch orasidagi bir nechta qirra **karrali qirralar (multiple edges)** deyiladi. Ikkalasi ham bo'lmagan graf **oddiy graf (simple graph)** deyiladi. Bizning masalada graf oddiy.

### Darajalar yig'indisi

Namunadagi darajalarni qo'shamiz: $2+3+3+2+2+0=12$. Qirralar soni esa 6. Bu tasodif emas: har bir qirra o'zining ikkala uchi darajasiga bittadan qo'shadi, ya'ni darajalar yig'indisiga aynan 2 qo'shadi. Demak, istalgan grafda

$$
\sum_{v=1}^{n}\deg(v)=2m.
$$

Bu **qo'l siqishlar lemmasi (handshake lemma)** deyiladi: har bir kishi nechta qo'l siqqanini qo'shib chiqsak, qo'l siqishlar sonining ikki baravari chiqadi, chunki har bir qo'l siqishda ikki kishi qatnashadi.

> [!NOTE]
> To'xtang va o'ylang: 5 ta uchli grafda har bir uchning darajasi 3 bo'lishi mumkinmi?

Yo'q. Darajalar yig'indisi $5\cdot3=15$ — toq son, $2m$ esa doim juft. Shundan muhim natija chiqadi: istalgan grafda toq darajali uchlar soni juft. Bu kiritilgan ma'lumotni yoki o'z hisobingizni tekshirishning tez usuli.

### Grafni saqlashning uch usuli

**Qo'shnilik matritsasi (adjacency matrix)** — $n\times n$ jadval: $u$ va $v$ tutashgan bo'lsa `g[u][v] = 1`, aks holda 0. Kodda bu `vector<vector<char>> g(n + 1, vector<char>(n + 1, 0))`, har bir qirra uchun esa `g[u][v] = g[v][u] = 1`. Yo'naltirilmagan grafda jadval simmetrik bo'ladi.

**Qo'shnilik ro'yxati (adjacency list)** — har bir uch uchun uning qo'shnilari ro'yxati. C++ da bu `vector<vector<int>> adj(n + 1)`: `adj[v]` ichida $v$ ning barcha qo'shnilari. Namunada `adj[2] = {1, 3, 5}`, `adj[6]` esa bo'sh. Ro'yxat uzunligi aynan uchning darajasi.

**Qirralar ro'yxati (edge list)** — qirralarni kiritilgandek juftliklar sifatida saqlash: `vector<pair<int, int>> edges(m)`. Bu qirralarni bir butun sifatida, masalan vazni bo'yicha saralab, qayta ishlashda qulay.

| Usul | Xotira | "$u$–$v$ qirrasi bormi?" | $v$ ning barcha qo'shnilari |
|---|---|---|---|
| Qo'shnilik matritsasi | $O(n^2)$ | $O(1)$ | $O(n)$ |
| Qo'shnilik ro'yxati | $O(n+m)$ | $O(\deg(u))$, saralangan bo'lsa $O(\log n)$ | $O(\deg(v))$ |
| Qirralar ro'yxati | $O(m)$ | $O(m)$ | $O(m)$ |

### Bizning cheklovlarda qaysi biri?

Matritsa so'rovga darhol javob beradi. $n\le2000$ bo'lsa, u $(2001)^2\approx4\cdot10^6$ bayt, ya'ni taxminan 4 MB oladi va eng qulay tanlov bo'lardi. Lekin $n=2\cdot10^5$ da $(n+1)^2\approx4\cdot10^{10}$ ta katak kerak: har biri 1 bayt bo'lsa ham 40 GB — 256 MB dan yuz baravardan ham ko'p. Qirralar ro'yxati esa yuqoridagi sekin usulning o'zi.

Qo'shnilik ro'yxati xotiraga sig'adi: jami $2m$ ta son. Lekin `adj[u]` ni boshidan oxirigacha ko'rish ham xavfli. 1-uch qolgan hamma uchlar bilan tutashgan **yulduz (star)** grafni tasavvur qiling: $\deg(1)=n-1$. Barcha so'rovlar 1-uch haqida bo'lsa, yana $4\cdot10^{10}$ ga yaqin tekshiruv chiqadi.

Yechim: har bir ro'yxatni bir marta saralaymiz va so'rovda standart `binary_search` funksiyasi bilan qidiramiz. U "Ikkilik qidiruv asoslari" darsidagi `lower_bound` kabi ishlaydi, lekin o'rinni emas, element bor-yo'qligini (`true` yoki `false`) qaytaradi. Vaqt — $O(\log n)$.

> [!IMPORTANT]
> Kursning keyingi graf darslarida ham shu belgilashlar ishlatiladi: $n$ ta uch 1 dan $n$ gacha raqamlangan, $m$ — qirralar soni, `adj` — `vector<vector<int>>` ko'rinishidagi qo'shnilik ro'yxati. Kirish formati: birinchi qatorda "$n$ $m$", keyin $m$ ta qatorda "$u$ $v$", vaznli grafda esa "$u$ $v$ $w$".

### Nega bu to'g'ri?

Har bir kiritilgan $u$–$v$ qirrasi `adj[u]` ga $v$ ni va `adj[v]` ga $u$ ni qo'shadi, boshqa hech narsa ro'yxatlarga yozilmaydi. Demak, $v$ soni `adj[u]` da bor bo'lishi uchun $u$–$v$ qirrasi mavjud bo'lishi zarur va yetarli. Har bir qirra o'z uchlari ro'yxatiga bittadan element qo'shgani uchun `adj[v].size()` aynan $\deg(v)$ ga teng. Saralash elementlar to'plamini o'zgartirmaydi, `binary_search` esa saralangan ro'yxatda element bor-yo'qligini to'g'ri aniqlaydi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;

    // adj[v] — v ga qo'shni uchlar ro'yxati, uchlar 1 dan n gacha.
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);  // yo'naltirilmagan: ikkala tomonga
    }

    // Daraja — ro'yxat uzunligi. Keyin ro'yxatni saralaymiz:
    // ikkilik qidiruv faqat saralangan ro'yxatda ishlaydi.
    for (int v = 1; v <= n; v++) {
        cout << adj[v].size() << (v == n ? '\n' : ' ');
        sort(adj[v].begin(), adj[v].end());
    }

    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        int u, v;
        cin >> u >> v;
        bool found = binary_search(adj[u].begin(), adj[u].end(), v);
        cout << (found ? "YES" : "NO") << '\n';
    }

    return 0;
}
```

- Uchlar 1-indeksli, shuning uchun `adj` ning o'lchami $n+1$; `adj[0]` ishlatilmaydi.
- `adj[v].push_back(u)` qatori — teskari yo'nalish. Usiz graf yo'naltirilgan bo'lib qoladi va `3 1` so'roviga noto'g'ri `NO` chiqadi.
- `binary_search` faqat saralangan oraliqda to'g'ri ishlaydi va `true` yoki `false` qaytaradi. Saralash ro'yxat uzunligini o'zgartirmaydi, shuning uchun darajani saralashdan oldin ham, keyin ham chiqarish mumkin.
- `int` yetarli: uch raqamlari ham, darajalar ham $2\cdot10^5$ dan oshmaydi.

## Misol

Namunadagi qirralarni birma-bir o'qib, ro'yxatlar qanday to'lishini kuzatamiz. Har bir qatorda faqat ikkita ro'yxat o'zgaradi.

| O'qilgan qirra | `adj[1]` | `adj[2]` | `adj[3]` | `adj[4]` | `adj[5]` | `adj[6]` |
|---|---|---|---|---|---|---|
| Boshi | {} | {} | {} | {} | {} | {} |
| `1 2` | {2} | {1} | {} | {} | {} | {} |
| `1 3` | {2, 3} | {1} | {1} | {} | {} | {} |
| `2 3` | {2, 3} | {1, 3} | {1, 2} | {} | {} | {} |
| `3 4` | {2, 3} | {1, 3} | {1, 2, 4} | {3} | {} | {} |
| `4 5` | {2, 3} | {1, 3} | {1, 2, 4} | {3, 5} | {4} | {} |
| `2 5` | {2, 3} | {1, 3, 5} | {1, 2, 4} | {3, 5} | {4, 2} | {} |

Ro'yxatlar uzunliklari: 2, 3, 3, 2, 2, 0 — bu birinchi chiqish qatori. Yig'indi $12=2\cdot6$, qo'l siqishlar lemmasi bajarildi. Saralashdan keyin faqat `adj[5]` o'zgaradi: {4, 2} → {2, 4}.

| So'rov | Qidiriladigan ro'yxat | Qidirilgan uch | Natija |
|---|---|---|---|
| `3 1` | `adj[3]` = {1, 2, 4} | 1 | `YES` |
| `1 4` | `adj[1]` = {2, 3} | 4 | `NO` |
| `5 2` | `adj[5]` = {2, 4} | 2 | `YES` |
| `6 1` | `adj[6]` = {} | 1 | `NO` |

Javoblar kutilgan chiqish bilan mos keldi. Bo'sh ro'yxatda `binary_search` darhol `false` qaytaradi.

## Murakkablik

Ro'yxatlarni qurish $O(n+m)$. Saralash har bir uch uchun $O(\deg(v)\log\deg(v))$, jami $O(m\log m)$ dan oshmaydi. Har bir so'rov $O(\log n)$. Umumiy vaqt **$O(n+m\log m+q\log n)$**, xotira **$O(n+m)$**.

Eng katta chegaralarda ro'yxatlarda jami $2m=4\cdot10^5$ ta son bor, $\log_2(2\cdot10^5)\approx18$. Saralash taxminan $4\cdot10^5\cdot18=7{,}2\cdot10^6$, so'rovlar $2\cdot10^5\cdot18=3{,}6\cdot10^6$ ta taqqoslash oladi — oldingi $4\cdot10^{10}$ dan ancha kam.

Ro'yxatlardagi sonlar $4\cdot10^5$ ta `int`, ya'ni 1,6 MB. Bunga har bir `vector` ning xizmat ma'lumoti va zaxira joyi qo'shiladi; biz o'lchaganimizda butun dastur 15 MB atrofida xotira ishlatdi — matritsaga kerak bo'lgan 40 GB emas.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda $n$ va $m$ (panjarada esa `rows`, `cols` va `grid`) allaqachon o'qilgan deb hisoblaymiz.

### Yo'naltirilgan graf

`u v` qatori $u\to v$ qirrasini bildirsa, faqat bitta yo'nalishni qo'shamiz. Endi ikki xil daraja bor: **chiqish darajasi (out-degree)** — uchdan chiqadigan qirralar soni, **kirish darajasi (in-degree)** — uchga kiradigan qirralar soni.

```cpp
vector<vector<int>> adj(n + 1);
vector<int> indeg(n + 1, 0);
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    adj[u].push_back(v);  // faqat u -> v
    indeg[v]++;
}
// chiqish darajasi: adj[v].size(), kirish darajasi: indeg[v]
```

Masalan, $1\to2$, $1\to3$, $3\to2$, $2\to4$, $4\to1$ qirralarida 1-uchning chiqish darajasi 2, kirish darajasi 1. Har bir qirra bitta chiqish va bitta kirishni beradi, shuning uchun ikkala yig'indi ham $m$ ga teng.

### Vaznli graf

Kirishda har bir qatorda "$u$ $v$ $w$" keladi. Ro'yxatda qo'shni bilan birga qirra vaznini ham saqlaymiz:

```cpp
vector<vector<pair<int, int>>> adj(n + 1);  // {qo'shni, vazn}
for (int i = 0; i < m; i++) {
    int u, v, w;
    cin >> u >> v >> w;
    adj[u].push_back({v, w});
    adj[v].push_back({u, w});
}

// v ga tutashgan qirralar vaznlari yig'indisi:
long long total = 0;
for (auto [to, w] : adj[v]) total += w;
```

$w\le10^9$ va daraja $2\cdot10^5$ gacha bo'lsa, yig'indi $2\cdot10^{14}$ gacha yetadi — `long long` kerak. `auto [to, w]` juftlikning ikkala qismini nomlab oladi.

### Panjara — yashirin graf

Labirint `rows` ta qatordan va `cols` ta ustundan iborat: `.` — bo'sh katak, `#` — devor. Har bir bo'sh katak — uch, yonma-yon (yuqori, past, chap, o'ng) bo'sh kataklar — qirra. Bunday grafni `adj` ga yozish shart emas: qo'shnilarni kerak bo'lganda "Murakkab implementatsiyali masalalar" darsidagi `dx`/`dy` massivlari bilan hisoblaymiz. Bu **yashirin graf (implicit graph)** deyiladi.

```cpp
// grid — vector<string>, x — qator, y — ustun (0 dan).
const int dx[4] = {-1, 0, 1, 0};
const int dy[4] = {0, 1, 0, -1};
long long edges = 0;
for (int x = 0; x < rows; x++) {
    for (int y = 0; y < cols; y++) {
        if (grid[x][y] == '#') continue;
        for (int d = 0; d < 4; d++) {
            int nx = x + dx[d], ny = y + dy[d];
            bool inside = nx >= 0 && nx < rows && ny >= 0 && ny < cols;
            if (inside && grid[nx][ny] == '.') edges++;
        }
    }
}
edges /= 2;  // har bir qirra ikkala uchidan bir martadan sanaldi
```

`..#` va `...` qatorlaridan iborat panjarada 5 ta bo'sh katak va 5 ta qirra bor. Ikkiga bo'lish — qo'l siqishlar lemmasining o'zi: qo'shnilarni sanash darajalar yig'indisini beradi. Kataklarga raqam kerak bo'lsa, $(x,y)$ katakka `x * cols + y` raqamini berish qulay.

## Ko'p uchraydigan xatolar

### `adj(n)` o'lchami

Uchlar 1 dan $n$ gacha bo'lsa, `vector<vector<int>> adj(n)` da `adj[n]` mavjud emas. Dastur xotiraning begona joyiga yozadi va tasodifiy natija beradi yoki yiqiladi. 1-indeksli uchlar uchun doim `adj(n + 1)` yarating.

### Teskari qirrani unutish

Yo'naltirilmagan grafda faqat `adj[u].push_back(v)` yozilsa, namunada `adj[3] = {4}` bo'lib qoladi: darajalar `2 2 1 1 0 0` chiqadi, `3 1` so'roviga `NO` javobi beriladi. Shartda ko'cha "ikki tomonlama"mi yoki "bir tomonlama"mi — buni kod yozishdan oldin aniqlang.

### Saralamasdan `binary_search` ishlatish

Namunada `adj[5] = {4, 2}` saralanmagan. Unda `binary_search` 2 ni topa olmaydi, chunki ikkilik qidiruv elementlar o'sish tartibida turibdi deb hisoblaydi. Ko'p ro'yxatlar tasodifan saralangan bo'lgani uchun bu xato kichik testlarda sezilmasligi mumkin. Barcha ro'yxatlar birinchi so'rovdan oldin saralanganiga ishonch hosil qiling.

> [!WARNING]
> Ba'zi masalalarda sirtmoq va karrali qirralar ruxsat etiladi. `adj` da sirtmoq $u$–$u$ ro'yxatga $u$ ni ikki marta qo'shadi va darajani 2 ga oshiradi — bu daraja ta'rifiga mos. Matritsa esa karrali qirralarni bitta deb saqlaydi. Shartni o'qiyotganda "ikki uch orasida ko'pi bilan bitta qirra" degan kafolat bormi, tekshiring.

## Xulosa

- Graf — uchlar va ularni tutashtiruvchi qirralar; qirralar yo'naltirilgan yoki yo'naltirilmagan, vaznli yoki vaznsiz bo'ladi.
- Har qanday grafda $\sum\deg(v)=2m$, shuning uchun toq darajali uchlar soni juft.
- Qo'shnilik ro'yxati `adj` — $O(n+m)$ xotira, qo'shnilarni $O(\deg(v))$ da beradi; ko'p masalalar uchun standart tanlov.
- Matritsa faqat kichik $n$ uchun ($n^2$ katak xotiraga sig'sa), qirralar ro'yxati — qirralarni bir butun qayta ishlash uchun.
- Panjarada qo'shnilarni saqlamay, `dx`/`dy` bilan hisoblash mumkin.

**Qachon kerak?** Shartda obyektlar va ular orasidagi juft bog'lanishlar bo'lsa: shaharlar va yo'llar, odamlar va do'stliklar, labirint kataklari. Graflarni aylanib chiqishni kursning keyingi qismida o'rganamiz; keyingi darsda esa rekursiyaga qaytib, bir xil chaqiruvlarni eslab qolish orqali uni tezlashtiramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Graf | Graph | Uchlar va ularni tutashtiruvchi qirralardan iborat tuzilma. |
| Uch | Vertex | Grafning obyekti, odatda 1 dan $n$ gacha raqamlanadi. |
| Qirra | Edge | Ikki uchni tutashtiruvchi bog'lanish. |
| Daraja | Degree | Uchga tutashgan qirralar soni, $\deg(v)$. |
| Yo'naltirilgan graf | Directed graph | Qirralari bir tomonlama bo'lgan graf. |
| Vaznli graf | Weighted graph | Har bir qirraga son (vazn) biriktirilgan graf. |
| Qo'l siqishlar lemmasi | Handshake lemma | Darajalar yig'indisi $2m$ ga teng. |
| Qo'shnilik matritsasi | Adjacency matrix | $n\times n$ jadval: `g[u][v]` — qirra bor-yo'qligi. |
| Qo'shnilik ro'yxati | Adjacency list | Har bir uch uchun qo'shnilari ro'yxati. |

### O'zingizni tekshiring

1. $n=4$, qirralar: `1 2`, `2 3`, `3 1`, `3 4`. Har bir uchning darajasini toping va qo'l siqishlar lemmasini tekshiring.
2. 7 ta uchli grafda darajalar 1, 2, 2, 3, 3, 3, 3 bo'lishi mumkinmi?
3. $n=10^5$, $m=10^5$. Qo'shnilik matritsasi taxminan qancha xotira oladi? Qaysi usulni tanlaysiz?
4. Asosiy koddan `sort` qatori olib tashlansa, namunadagi qaysi so'rov javobi o'zgaradi?
5. $3\times3$ o'lchamli, devorsiz panjarada nechta qirra bor? Darajalar yig'indisi-chi?

<details>
<summary>Javoblarni ko'rish</summary>

1. Darajalar: 2, 2, 3, 1. Yig'indi $8=2\cdot4$.
2. Yo'q. Yig'indi $1+2+2+3+3+3+3=17$ — toq son, $2m$ esa doim juft. Boshqacha aytganda, toq darajali uchlar (1, 3, 3, 3, 3) beshta, ya'ni toq sonda.
3. $10^{10}$ ta katak — har biri 1 bayt bo'lsa ham 10 GB. Qo'shnilik ro'yxati: $2\cdot10^5$ ta son.
4. Faqat `5 2`: `adj[5] = {4, 2}` saralanmagan, `binary_search` 2 ni topa olmaydi va `NO` chiqadi. Qolgan ro'yxatlar tasodifan saralangan, ularning javoblari o'zgarmaydi.
5. Gorizontal qirralar $3\cdot2=6$, vertikal $2\cdot3=6$, jami 12. Darajalar: 4 ta burchak 2 dan, 4 ta chet o'rtasi 3 dan, markaz 4 — yig'indi $8+12+4=24=2\cdot12$.

</details>
