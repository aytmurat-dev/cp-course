---
summary: "Grafda chuqurlik bo'yicha yurish: yetib boriladigan uchlarni topish, otalar orqali yo'lni tiklash, rekursiyasiz DFS."
prerequisites: [graphs-intro, recursion]
---

## Kirish

Siz noma'lum g'orga kirdingiz. Yo'laklar chorrahalarda tarmoqlanadi, qo'lingizda esa bir bo'lak bo'r bor. Har bir chorrahani belgilab, belgilanmagan tomonga yurasiz. Yangi yo'lak qolmasa, bitta chorraha orqaga qaytasiz.

Bu darsda shu usulni grafda dasturlashni o'rganasiz: bitta uchdan qayerlarga borish mumkinligini topasiz va yo'lning o'zini ham chiqarasiz.

## Muammo

Shaharda $n$ ta chorraha va $m$ ta ikki tomonlama ko'cha bor. Bu — "Graflar va ularni saqlash" darsidagi yo'naltirilmagan graf. Har ikki yonma-yon uchi qirra bilan tutashgan uchlar ketma-ketligi **yo'l (path)** deyiladi. Yo'lda uchlar takrorlanishi ham mumkin.

Kuryer $s$ chorrahada turibdi. U qaysi chorrahalarga yetib bora oladi? $t$ chorrahaga qaysi yo'l bilan borsa bo'ladi?

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — qirra tutashtirgan uchlar; oxirgi qatorda $s$ va $t$.
- **Chiqish:** birinchi qatorda kuryer yetib boradigan uchlar soni ($s$ ning o'zi ham sanaladi). Ikkinchi qatorda shu uchlar o'sish tartibida. Uchinchi qatorda $s$ dan $t$ ga uchlari takrorlanmaydigan istalgan yo'l, yo'l bo'lmasa $-1$.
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

7 va 8 faqat bir-biri bilan tutashgan, kuryer ularga bora olmaydi. 6 ga `1 3 5 6` yo'li ham to'g'ri javob.

Sodda usul: yetib borilgan uchlar to'plamida avval faqat $s$ turadi. Hamma qirralarni ko'rib chiqamiz. Qirraning bir uchi to'plamda, ikkinchisi tashqarida bo'lsa, ikkinchisini qo'shamiz. To'plam o'zgarmay qolguncha shu ishni takrorlaymiz.

Qirralar noqulay tartibda kelsa, har bir takrorlash bittagina uch qo'shadi. Unda $10^5\cdot2\cdot10^5=2\cdot10^{10}$ ta tekshiruv chiqadi va bu 2 soniyaga sig'maydi.

Vaqt qayerga ketyapti? Yangi uch faqat bitta joyda topildi, sodda usul esa yana hamma qirralarni boshidan ko'radi.

## G'oya

### Bo'r bilan yuramiz

Namunada 1-uchdan boshlaymiz. Qoida bitta: belgilanmagan qo'shni bo'lsa, darhol unga kiramiz, bo'lmasa, orqaga qaytamiz. Qo'shnilarni kirishda berilgan tartibda ko'ramiz.

![Namuna graf: 8 ta uch. 1, 2, 4, 5, 3, 6 uchlar shu tartibda ko'rilgan, ularga kirilgan qirralar ko'k rangda. 7 va 8 uchlar ko'rilmagan.](/topics/dfs/dfs-tartib.svg)

Yashil doiralar — biz kirgan uchlar, № — nechanchi bo'lib kirganimiz. Ko'k chiziqlar — yangi uchga olib kirgan qirralar. Jadvalda "Iz" — 1 dan hozirgi uchgacha bosib kelgan yo'limiz:

| № | Uch | Iz | Harakat |
|---|---|---|---|
| 1 | 1 | $1$ | 2 ga kiramiz |
| 2 | 2 | $1,2$ | 4 ga kiramiz |
| 3 | 4 | $1,2,4$ | qaytamiz |
| 4 | 5 | $1,2,5$ | 3 ga kiramiz |
| 5 | 3 | $1,2,5,3$ | qaytamiz |
| 6 | 6 | $1,2,5,6$ | qaytamiz |

1. 1 ning qo'shnilari 2 va 3. Birinchisi 2, unga kiramiz.
2. 2 ning qo'shnilari 1, 4, 5. 1 belgilangan, 4 ga kiramiz.
3. 4 ning bitta qo'shnisi bor, u belgilangan. 2 ga qaytamiz va keyingi qo'shni 5 ni ko'ramiz.
4. 5 ning qo'shnilari 2, 3, 6. 2 belgilangan, 3 ga kiramiz.
5. 3 dan 1 ga ham, 5 ga ham ko'cha bor, lekin ikkalasi belgilangan. 5 ga qaytamiz.
6. 5 dan 6 ga kiramiz. U yerda yangi qo'shni yo'q, shuning uchun 5, 2 va 1 ga birma-bir qaytamiz. 1 ning oxirgi qo'shnisi 3 ham belgilangan — tamom.

6 ga kirganda iz 1, 2, 5, 6 edi. Bu — so'ralgan yo'lning o'zi.

**Har bir uchga faqat bir marta kiramiz, uning qo'shnilarini ham bir marta ko'ramiz.**

### Usulning nomi

Bu usul **chuqurlik bo'yicha qidiruv (depth-first search, DFS)** deyiladi. U avval imkon qadar chuqur kiradi, orqaga esa boshqa iloj qolmaganda qaytadi. Kirilgan uch **ko'rilgan (visited)**, $s$ dan yo'l bor uch esa $s$ dan **yetib boriladigan (reachable)** deyiladi.

1. $v$ ga kiramiz va uni ko'rilgan deb belgilaymiz.
2. $v$ ning qo'shnilarini birma-bir ko'ramiz.
3. Qo'shni `to` ko'rilmagan bo'lsa, `parent[to] = v` deb yozamiz va `to` uchun 1-qadamdan boshlaymiz.
4. Qo'shnilar tugasa, $v$ ga olib kelgan uchga qaytamiz.

`parent[to]` — `to` ning **otasi (parent)**: unga qaysi uchdan kirganimiz. Izni shu orqali tiklaymiz: 6 ning otasi 5, 5 niki 2, 2 niki 1. Teskari o'girsak, `1 2 5 6` chiqadi. Ko'k qirralar, ya'ni ota bilan bola orasidagi qirralar birgalikda **DFS daraxti (DFS tree)** deyiladi.

> [!NOTE]
> To'xtang va o'ylang: belgini uchga kirganda emas, undan qaytayotganda qo'ysak nima bo'ladi?

<details>
<summary>Javobni ko'rish</summary>

1 dan 2 ga kiramiz. 1 hali belgilanmagan, shuning uchun 2 dan yana 1 ga kiramiz, undan yana 2 ga. Bu hech qachon tugamaydi va stek to'lib ketadi.

</details>

Belgi doim uchga kirishda, qo'shnilarni ko'rishdan **oldin** qo'yiladi.

### Nega bu to'g'ri?

Yangi uchga faqat ko'rilgan uchdan qirra orqali kiramiz. Demak, ko'rilgan har bir uchga $s$ dan yo'l bor. Aksincha, ko'rilgan uchning hamma qo'shnilari ham oxiri ko'riladi. Shuning uchun $s$ dan boshlangan yo'lda ko'rilgan uchdan keyin ko'rilmagani kelishi mumkin emas. 7 va 8 ga esa hech qanday yo'l yo'q, ular belgisiz qoldi.

<details>
<summary>To'liq isbot</summary>

Yetib boriladigan har bir uch ko'rilishini ko'rsatamiz. $s$ dan $x$ ga yo'l bor, lekin $x$ ko'rilmagan deb faraz qilaylik. Yo'ldagi birinchi ko'rilmagan uch $b$, undan oldingisi $a$ bo'lsin. $a$ ko'rilgan, demak uning hamma qo'shnilari tekshirilgan. $b$ — shu qo'shnilardan biri. Tekshirilganda u yo ko'rilgan edi, yo unga o'sha zahoti kirardik. Ikkala holda ham $b$ ko'rilgan bo'ladi — ziddiyat.

Ota har doim boladan oldin ko'riladi. Shuning uchun otalar zanjirida uchlar takrorlanmaydi va u otasi yo'q yagona uch $s$ da tugaydi.

</details>

## Amalga oshirish

"Iz" ni alohida saqlamaymiz: uni "Rekursiya asoslari" darsidagi chaqiruvlar steki o'zi eslab turadi. `dfs(to)` tugasa, dastur `dfs(v)` ning to'xtagan joyiga qaytadi. Bo'r belgisi — `visited[v]`.

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<char> visited;  // visited[v] = 1 — v ga kirganmiz
vector<int> parent;    // parent[v] — v ning otasi, 0 — otasi yo'q

void dfs(int v) {
    visited[v] = 1;  // qo'shnilarni ko'rishdan OLDIN
    for (int to : adj[v]) {
        if (!visited[to]) {
            parent[to] = v;
            dfs(to);
        }
    }
}

void print(vector<int>& a) {
    for (int x : a) cout << x << ' ';
    cout << '\n';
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
    print(reach);

    vector<int> path;
    if (visited[t]) {
        for (int v = t; v != 0; v = parent[v]) path.push_back(v);
        reverse(path.begin(), path.end());  // t dan s ga yurgan edik
    } else {
        path.push_back(-1);
    }
    print(path);

    return 0;
}
```

- `adj`, `visited`, `parent` global, shuning uchun `dfs` ularni parametrsiz ko'radi.
- `parent[s] = 0` bo'lib qoladi. Uchlar 1 dan boshlangani uchun 0 — "otasi yo'q" belgisi, sikl shu yerda to'xtaydi.
- Sirtmoq va karrali qirralar xalaqit bermaydi: ikkinchi marta uchragan qo'shni allaqachon ko'rilgan.

## Misol

$n=5$, qirralar `3 1`, `1 2`, `2 3`, `4 5`, oxirgi qator `3 4`. Bu safar $s$ dan $t$ ga yo'l yo'q, 1, 2, 3 uchlar esa uchburchak hosil qiladi.

Ro'yxatlar: `adj[3] = {1, 2}`, `adj[1] = {3, 2}`, `adj[2] = {1, 3}`. Har bir qator — `dfs(v)` ichida bitta qo'shni `to` ni tekshirish. "Belgi" — shu paytdagi `visited[to]`:

| № | `v` | `to` | Belgi | Harakat |
|---|---|---|---|---|
| 1 | 3 | 1 | 0 | `dfs(1)` |
| 2 | 1 | 3 | 1 | o'tamiz |
| 3 | 1 | 2 | 0 | `dfs(2)` |
| 4 | 2 | 1 | 1 | o'tamiz |
| 5 | 2 | 3 | ? | ? |
| 6 | ? | ? | ? | ? |

Birinchi qatorda `parent[1] = 3`, uchinchisida `parent[2] = 1` yoziladi.

Oxirgi ikki qatorni o'zingiz to'ldiring. `dfs(2)` tugagach, dastur qaysi uchga qaytadi va unda qaysi qo'shni qolgan? Dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | `v` | `to` | Belgi | Harakat |
|---|---|---|---|---|
| 5 | 2 | 3 | 1 | o'tamiz |
| 6 | 3 | 2 | 1 | o'tamiz |

`dfs(2)` tugab, `dfs(1)` ga qaytadi. Uning ro'yxati ham tugagan, shuning uchun `dfs(3)` ga qaytamiz. Dastur `3`, `1 2 3` va `-1` ni chiqaradi.

</details>

## Murakkablik

Har bir uch uchun `dfs` ko'pi bilan bir marta chaqiriladi va o'z ro'yxatini bir marta ko'radi. Ro'yxatlarda jami $2m$ ta son bor. Vaqt **$O(n+m)$**: eng katta cheklovda $10^5+4\cdot10^5=5\cdot10^5$ qadam, sodda usulda $2\cdot10^{10}$ edi.

Xotira **$O(n+m)$**, bunga chaqiruvlar steki qo'shiladi. Graf 1–2–3–… ko'rinishidagi zanjir bo'lsa, rekursiya chuqurligi $n$ ga yetadi. Biz `-O2` bilan o'lchaganimizda bitta chaqiruv 48 bayt oldi: $n=10^5$ ga 5 MB stek yetdi. $2\cdot10^5$ uchli zanjirda esa odatdagi 8 MB stek to'lib, dastur yiqildi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `m`, `s`, `adj`, `visited`, `parent` asosiy dasturdagidek, panjarada esa `h`, `w`, `grid`, `dx`, `dy` tayyor.

### Rekursiyasiz DFS: o'z stekimiz

"Shu masalaning o'zi, lekin $n\le10^6$ va graf uzun zanjir bo'lishi mumkin."

Chaqiruvlar steki har bir `dfs(v)` uchun ikki narsani eslaydi: uchning o'zi va ro'yxatda qayerga yetgani. Ularni `st` va `idx` da o'zimiz saqlaymiz.

```cpp
vector<int> st = {s};       // "iz": s dan hozirgi uchgacha
vector<int> idx(n + 1, 0);  // idx[v] — adj[v] da keyingi o'rin
visited[s] = 1;
while (!st.empty()) {
    int v = st.back();
    if (idx[v] == (int)adj[v].size()) {
        st.pop_back();      // dfs(v) tugadi, orqaga
        continue;
    }
    int to = adj[v][idx[v]++];
    if (!visited[to]) {     // dfs(to) chaqiruvi o'rnida
        visited[to] = 1;
        parent[to] = v;
        st.push_back(to);
    }
}
```

Uchlar rekursiyadagi tartibda ko'riladi, `parent` ham bir xil chiqadi.

### Panjarada DFS

"Labirintda `.` — bo'sh katak, `#` — devor, `S` — boshlang'ich katak. `S` dan nechta katakka borish mumkin?"

Panjara — yashirin graf, qo'shnilarni `dx`/`dy` bilan hisoblaymiz. `visited` o'rnida ikki o'lchamli `seen` turadi.

```cpp
int cnt = 0;  // ko'rilgan kataklar soni

void dfs(int x, int y) {
    seen[x][y] = 1;
    cnt++;
    for (int d = 0; d < 4; d++) {
        int nx = x + dx[d], ny = y + dy[d];
        if (nx < 0 || nx >= h || ny < 0 || ny >= w) continue;
        if (grid[nx][ny] == '#' || seen[nx][ny]) continue;
        dfs(nx, ny);
    }
}
```

$1000\times1000$ bo'sh panjarada `S` burchakda bo'lsa, chuqurlik $10^6$ ga yetadi. Bunday panjarada rekursiyasiz usulni yozing.

### Teskari graf: $t$ ga kimlar yetib keladi

"Ko'chalar bir tomonlama. Kuryer $s$ dan chiqib, $t$ da ishni tugatadi. U yo'lda qaysi chorrahalardan o'tishi mumkin?"

Mos uch $x$ uchun ikki shart kerak: $s$ dan $x$ ga ham, $x$ dan $t$ ga ham yo'l bor. Ikkinchi shart uchun hamma qirralarni teskari buramiz, bu **teskari graf (reversed graph)**. Undagi $t$ dan $x$ ga yo'l — asl grafda $x$ dan $t$ ga yo'l.

```cpp
// main dan oldin. Graf g parametr bo'lib keladi, belgilar vis ga yoziladi.
void dfs(int v, vector<vector<int>>& g, vector<char>& vis) {
    vis[v] = 1;
    for (int to : g[v])
        if (!vis[to]) dfs(to, g, vis);
}

// main ichida, har bir u -> v qirrasi uchun:
adj[u].push_back(v);
radj[v].push_back(u);  // teskari graf

// Hamma qirralar o'qilgach:
dfs(s, adj, fromS);
dfs(t, radj, toT);
// Javob: fromS[x] va toT[x] ikkalasi ham 1 bo'lgan x lar
```

### Daraxtda DFS: uch osti o'lchami

"Kompaniyada $n$ xodim bor, 1 — direktor, qolgan har birining bitta boshlig'i bor. Har bir xodimning nechta qo'l ostidagisi bor?"

Hamma uchlari bir-biriga yetib boradigan, aynan $n-1$ qirrali graf **daraxt (tree)** deyiladi. Unda ikki uch orasida uchlari takrorlanmaydigan yo'l bitta. Boshlang'ich uch — **ildiz (root)**, bu yerda 1. Bolasi yo'q uch — **barg (leaf)**. $v$ ning **uch osti (subtree)** — $v$ ning o'zi va undan pastdagi hamma uchlar.

`visited` kerak emas: ko'rilgan yagona qo'shni — ota. Uni parametr qilib uzatamiz. Bolalarning o'lchamlari qaytishda `sz` massiviga yig'iladi:

```cpp
void dfs(int v, int parent) {
    sz[v] = 1;  // v ning o'zi
    for (int to : adj[v]) {
        if (to == parent) continue;
        dfs(to, v);
        sz[v] += sz[to];  // sz[to] endi tayyor
    }
}
// main ichida: dfs(1, 0); javob — sz[v] - 1
```

Qirralar `1 2`, `1 3`, `3 4`, `3 5` bo'lsa, `sz` 1 dan 5 gacha uchlar uchun $5,1,3,1,1$. Demak, 3 ning 2 ta qo'l ostidagisi bor.

## Ko'p uchraydigan xatolar

### DFS yo'lini eng qisqa deb hisoblash

DFS biror yo'lni topadi, eng qisqasini emas. Namunada $t=3$ bo'lsa, `1 2 5 3` chiqadi, holbuki 1 va 3 orasida qirra bor. Shartda "eng qisqa" so'ralsa, DFS emas, keyingi darslardan biridagi usul kerak.

### `parent` ni tekshiruvdan oldin yozish

`parent[to] = v` qatori `if` dan oldinga chiqsa, ko'rilgan uchning otasi ham o'zgaradi. Qarshi misol: $n=2$, qirra `1 2`, $s=1$, $t=2$. `dfs(2)` da `parent[1] = 2` yoziladi va zanjir $2,1,2,1,\dots$ hech qachon tugamaydi. Tuzatish: `parent[to] = v` faqat `if` ichida.

### Uchlar 0 dan boshlanganda 0 ni belgi qilish

Unda 0 — haqiqiy uch va sikl unda erta to'xtaydi. Qarshi misol: qirralar `1 0`, `0 2`, $s=1$, $t=2$. `1 0 2` o'rniga `2` chiqadi. Tuzatish: `parent` ni $-1$ bilan to'ldiring va `v != -1` shartini yozing.

### Rekursiya chuqurligini hisobga olmaslik

> [!WARNING]
> Kichik testlarda hammasi ishlaydi, uzun zanjirda esa dastur yiqiladi. Biz sinaganimizda bu $2\cdot10^5$ uchli zanjirda yuz berdi. Tuzatish: chuqurlik $10^5$ dan ancha oshishi mumkin bo'lsa, rekursiyasiz DFS yozing.

## Xulosa

- DFS ko'rilmagan qo'shniga darhol kiradi, bunday qo'shni qolmasa, orqaga qaytadi.
- Belgi uchga kirishda qo'yiladi, shuning uchun har bir uch bir marta ko'riladi: $O(n+m)$.
- `dfs(s)` dan keyin `visited[v] = 1` bo'lgan uchlar — aynan $s$ dan yetib boriladiganlar.
- Yo'l $t$ dan otalar bo'ylab yurib, teskari o'girib olinadi. U eng qisqasi bo'lishi shart emas.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "yetib borsa bo'ladimi?", "qaysi uchlarga boradi?" | $s$ dan bitta DFS |
| "istalgan yo'lni chiqaring" | DFS va `parent` |
| labirint, "nechta katakka borish mumkin?" | panjarada DFS, `seen` |
| "qaysi uchlardan $t$ ga kelsa bo'ladi?", bir tomonlama yo'llar | teskari grafda $t$ dan DFS |
| daraxt, "qo'l ostida nechta", $n-1$ ta qirra | ildizdan DFS, `sz` qaytishda yig'iladi |
| $n$ yuz mingdan ancha katta yoki panjara $1000\times1000$ | rekursiyasiz DFS, `st` va `idx` |

**Ishlamaydi:** eng qisqa yo'l so'ralsa. Buning uchun "Kenglik bo'yicha qidiruv (BFS)" darsidagi usul kerak.

**Adashtirmang:** "Backtracking" darsida belgini qaytishda o'chirardik, chunki *hamma* yo'llar kerak edi. DFS da belgi qoladi: bizga *bitta* yo'l yoki uchlar ro'yxati yetadi.

Keyingi darsda DFS ni har bir ko'rilmagan uchdan qayta boshlab, grafni alohida bo'laklarga ajratamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Chuqurlik bo'yicha qidiruv | Depth-first search (DFS) | Imkon qadar chuqur kirib, iloj qolmaganda orqaga qaytadigan aylanib chiqish usuli. |
| Yo'l | Path | Har ikki yonma-yon uchi qirra bilan tutashgan uchlar ketma-ketligi. |
| Yetib boriladigan uch | Reachable vertex | $s$ dan unga yo'l bor uch. |
| Ota | Parent | Uchga birinchi marta qaysi uchdan kirilgani. |
| DFS daraxti | DFS tree | Har bir uchni otasi bilan tutashtirgan qirralar to'plami. |
| Teskari graf | Reversed graph | Hamma qirralari teskari burilgan yo'naltirilgan graf. |
| Daraxt | Tree | Hamma uchlari bir-biriga yetib boradigan, $n-1$ qirrali graf. |
| Ildiz | Root | Daraxtda DFS boshlanadigan uch. |
| Barg | Leaf | Daraxtda bolasi yo'q uch. |
| Uch osti | Subtree | Uchning o'zi va undan pastdagi hamma uchlar. |

### O'zingizni tekshiring

1. Qo'lda bajaring: namunaning oxirgi qatori `6 1` bo'lsa, uchlar qaysi tartibda ko'riladi va qaysi yo'l chiqadi?
2. 1-uch qolgan hamma uchlar bilan tutashgan yulduz grafda $s=1$. Rekursiya chuqurligi qancha? Zanjirda-chi?
3. Bu yerda shu usul ishlaydimi? "Eng kam ko'chadan o'tib $t$ ga boring." "$t$ ga boradigan yo'l bor-yo'qligini ayting."
4. Xato qayerda? Yo'lni chiqarishda `reverse` yozilmagan.
5. Bir tomonlama qirralar: $1\to2$, $2\to3$, $3\to1$, $3\to4$, $5\to4$, $4\to6$. Qaysi uchlardan 3 ga yetib kelish mumkin?

<details>
<summary>Javoblarni ko'rish</summary>

1. Tartib: 6, 5, 2, 1, 3, 4. Yo'l: `6 5 2 1`.
2. Yulduzda 2: har bir qo'shni uchun `dfs` chaqiriladi va darhol qaytadi. Zanjirda $n$: hamma chaqiruvlar bir vaqtda ochiq turadi.
3. Birinchisiga yo'q: DFS yo'li uzunroq bo'lishi mumkin. Ikkinchisiga ha: `visited[t]` yetadi.
4. Yo'l $t$ dan $s$ ga qarab chiqadi: namunada `1 2 5 6` o'rniga `6 5 2 1`.
5. 1, 2 va 3. Teskari grafda 3 dan 2 ga, 2 dan 1 ga boriladi.

</details>
