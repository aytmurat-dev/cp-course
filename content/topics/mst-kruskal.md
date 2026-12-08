---
summary: "Grafning barcha uchlarini eng kam umumiy vazn bilan bog'lash: Kruskal algoritmi, DSU va kesim xossasi."
prerequisites: [dsu, greedy]
---

## Kirish

Tuman hokimligi 6 ta qishloqni optik tolali internet bilan ulamoqchi. Muhandislar qaysi qishloqlar orasida kabel tortish mumkinligini va har birining narxini hisoblab chiqdi. Signal istalgan qishloq orqali o'tadi, shuning uchun har bir juftlikni to'g'ridan-to'g'ri ulash shart emas — hamma qishloq bitta tarmoqqa birlashsa yetarli. Qaysi kabellarni tortsak, umumiy narx eng kam bo'ladi? Bu darsda shunday masalalarni ochko'z (greedy) algoritm va oldingi darsdagi DSU yordamida $O(m\log m)$ da yechishni hamda bu greedy nega to'g'ri ekanini isbotlashni o'rganasiz.

## Muammo

$n$ ta qishloq va kabel tortish mumkin bo'lgan $m$ ta juftlik — yo'naltirilmagan vaznli graf berilgan: har bir qirra $u$ va $v$ ni tutashtiradi, uning narxi (vazni) $w$. Shunday qirralarni tanlangki, ular bo'ylab istalgan qishloqdan istalganiga borish mumkin bo'lsin va tanlangan vaznlar yig'indisi eng kichik bo'lsin. Buning iloji bo'lmasa, `IMPOSSIBLE` chiqaring.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$, $v$, $w$.
- **Chiqish:** eng kichik umumiy narx yoki `IMPOSSIBLE`.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $0\le m\le2\cdot10^5$, $1\le u,v\le n$, $1\le w\le10^9$. Sirtmoq va karrali qirralar bo'lishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 9
1 2 4
1 3 1
2 3 2
2 4 5
3 4 8
3 5 10
4 5 2
4 6 6
5 6 3
```

Chiqish:

```text
13
```

1–3, 2–3, 4–5, 5–6 va 2–4 qirralari tanlanadi: $1+2+2+3+5=13$. Masalan, 1–2 qirrasi (narxi 4) kerak emas: 1 va 2 allaqachon 3 orqali ulangan.

Tanlangan qirralar ichida sikl ("Ikki bo'lakli graf tekshiruvi" darsidagi yopiq yo'l) bo'lsa, undagi istalgan qirrani olib tashlash mumkin: uning uchlari siklning qolgan qismi orqali baribir bog'langan, narx esa kamayadi ($w\ge1$). Demak, eng arzon javob siklsiz. Bog'liq va siklsiz graf **daraxt (tree)** deyiladi. Grafning barcha uchlarini bog'laydigan daraxt **ostov daraxt (spanning tree)**, vaznlar yig'indisi eng kichigi esa **minimal ostov daraxt (minimum spanning tree, MST)** deyiladi. Masala — aynan MST ni topish.

$n$ ta uchli daraxtda doim $n-1$ ta qirra bor. "Kesishmaydigan to'plamlar (DSU)" darsida ko'rganimizdek, sikl yopmaydigan har bir qirra guruhlar sonini 1 ga kamaytiradi, $n$ ta guruhdan bittaga tushish uchun esa aynan $n-1$ ta shunday qirra kerak. Sodda usul — $m$ ta qirradan $n-1$ tasini barcha usullarda tanlab, bog'liqlikni tekshirish. Atigi $n=10$, $m=30$ da ham bu $C_{30}^{9}=14\,307\,150$ ta to'plam, $n=20$, $m=40$ da esa $C_{40}^{19}\approx1{,}3\cdot10^{11}$ — "Brute force va Big-O" darsidagi baho bo'yicha bu umuman vaqtga sig'maydi.

## G'oya

### Eng arzon qirradan boshlaymiz

Namunada eng arzon kabel 1–3 (narxi 1) — uni olmaslik uchun hech qanday sabab yo'q. Keyingilari 2–3 (2), 4–5 (2) va 5–6 (3): har biri hali bog'lanmagan qishloqlarni ulaydi. Navbatdagi 1–2 (4) esa 1 va 2 allaqachon bog'langani uchun faqat sikl yopadi — uni tashlaymiz. 2–4 (5) ikki guruhni birlashtiradi va endi hamma qishloq bog'langan.

Bu **Kruskal algoritmi (Kruskal's algorithm)**:

1. Qirralarni vazn bo'yicha o'sish tartibida saralaymiz.
2. Qirralarni shu tartibda ko'ramiz: uchlari turli guruhda bo'lsa, qirrani olamiz va guruhlarni birlashtiramiz; aks holda tashlaymiz.
3. Oxirida $n-1$ ta qirra olingan bo'lsa, ular — MST. Kamroq bo'lsa, graf bog'liq emas.

"Turli guruhdami?" va "birlashtir" — oldingi darsdagi DSU ning o'zi: `unite(u, v)` `true` qaytarsa, qirrani olamiz. Bu greedy algoritm: har qadamda hozir eng arzon bo'lgan foydali qirrani oladi va qaroriga qaytmaydi. "Greedy algoritmlar" darsida ko'rganimizdek, bunday algoritmga isbotsiz ishonib bo'lmaydi — isbotni hozir quramiz.

### Kesim xossasi

Uchlarni ikki bo'sh bo'lmagan qismga — $S$ va qolgan uchlarga ajratish **kesim (cut)** deyiladi. Uchlari turli qismlarda yotgan qirra kesimni **kesib o'tadi (crosses the cut)**. Masalan, $S=\{1,2,3\}$ kesimini 2–4 (5), 3–4 (8) va 3–5 (10) qirralari kesib o'tadi.

**Kesim xossasi (cut property).** $F$ qirralar to'plami biror MST ning qismi bo'lsin va $F$ ning hech bir qirrasi kesimni kesib o'tmasin. Kesimni kesib o'tuvchi qirralar ichida vazni eng kichigi $e=u$–$v$ bo'lsa ($u\in S$, $v\notin S$), $F\cup\{e\}$ ham biror MST ning qismi.

Isbot "Greedy algoritmlar" darsidagi almashtirish usuli bilan. $F\subseteq T$, $T$ — MST. $e\in T$ bo'lsa, gap yo'q. Aks holda $T$ da $u$ dan $v$ ga yagona yo'l bor, unga $e$ ni qo'shsak, sikl hosil bo'ladi. Yo'l $S$ ichidan boshlanib, tashqarida tugaydi, demak u kesimni qandaydir $f\ne e$ qirrada kesib o'tadi. $f\notin F$, chunki $F$ kesimni kesib o'tmaydi, va $w_e\le w_f$, chunki $e$ — eng yengil kesib o'tuvchi qirra. $T'=T-f+e$ ham bog'liq ($f$ orqali o'tgan har bir yo'l siklning qolgan qismi bo'ylab aylanib o'tadi) va $n-1$ ta qirradan iborat, ya'ni ostov daraxt. Uning vazni $w(T)-w_f+w_e\le w(T)$, demak $T'$ ham MST va $F\cup\{e\}\subseteq T'$.

Namunada $T=\{$1–3, 2–3, 4–5, 5–6, 3–4$\}$ ostov daraxtini oling, vazni 16. $S=\{1,2,3\}$ kesimining eng yengil qirrasi 2–4 (5) $T$ da yo'q. Uni qo'shsak, 2–4–3–2 sikli chiqadi, undagi 3–4 (8) ham kesimni kesib o'tadi. Almashtirsak, vazn $16-8+5=13$ ga tushadi.

> [!NOTE]
> To'xtang va o'ylang: vaznlar manfiy ham bo'lishi mumkin bo'lsa, Kruskal baribir MST ni topadimi? Masaladagi "eng arzon bog'lash" javobi-chi?

MST ni topadi: kesim xossasi isbotida faqat vaznlar taqqoslandi, ularning ishorasi ishlatilmadi. Lekin "eng arzon bog'lash" endi daraxt bo'lmasligi mumkin: manfiy qirra bizga pul to'laydi va uni sikl yopsa ham olish foydali. Sikldan qirra tashlash narxni kamaytiradi degan mulohaza faqat $w\ge0$ da ishlaydi.

### Nega bu to'g'ri?

Graf bog'liq bo'lsin (unda ostov daraxt, demak MST ham mavjud). O'zgarmas shart: Kruskal tanlagan qirralar to'plami $F$ har doim biror MST ning qismi. Boshida $F$ bo'sh — shart bajariladi. Navbatdagi $e=u$–$v$ qirrasini ko'raylik.

- $u$ va $v$ bitta guruhda: $e$ tashlanadi, $F$ o'zgarmaydi.
- Turli guruhda: $S$ — $u$ ning guruhi ($F$ qirralari bo'ylab $u$ bilan bog'langan uchlar). $S$ butun guruh bo'lgani uchun $F$ ning hech bir qirrasi kesimni kesib o'tmaydi, $e$ esa kesib o'tadi. Keyin ko'riladigan qirralar $e$ dan yengil emas. Oldin ko'rilgan $g$ qirra esa yo olingan ($g\in F$, kesib o'tmaydi), yo tashlangan — o'sha paytda uning uchlari bitta guruhda edi va hozir ham bitta guruhda, chunki guruhlar faqat birlashadi. Demak, kesib o'tuvchi qirralar ichida $e$ eng yengili va kesim xossasi bo'yicha $F\cup\{e\}$ biror MST ning qismi.

Oxirida $F$ bog'liq. Bir nechta guruh qolsa, graf bog'liq bo'lgani uchun qandaydir qirra ikki turli guruhni tutashtiradi; u ko'rilgan paytda ham uchlari turli guruhda edi va olinishi kerak edi — ziddiyat. Har bir olingan qirra ikki guruhni ulagani uchun $F$ da sikl yo'q. Demak, $F$ — ostov daraxt va $n-1$ ta qirradan iborat MST ning qismi, ya'ni o'sha MST ning o'zi. Graf $k\ge2$ ta komponentadan iborat bo'lsa, ostov daraxt yo'q. Har bir olingan qirra guruhlar sonini 1 ga kamaytiradi, guruhlar esa $k$ tadan kam bo'la olmaydi, shuning uchun `taken` $\le n-k<n-1$. Demak, `taken < n - 1` aynan `IMPOSSIBLE` holatida bajariladi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<int> parent, sz;

int find(int v) {
    if (parent[v] == v) return v;
    return parent[v] = find(parent[v]);
}

bool unite(int a, int b) {
    a = find(a);
    b = find(b);
    if (a == b) return false;
    if (sz[a] < sz[b]) swap(a, b);
    parent[b] = a;
    sz[a] += sz[b];
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    // edges[i] = {w, u, v}: vazn birinchi, shuning uchun sort qirralarni vazn bo'yicha tartiblaydi
    vector<array<int, 3>> edges(m);
    for (auto& [w, u, v] : edges) cin >> u >> v >> w;
    sort(edges.begin(), edges.end());

    parent.resize(n + 1);
    sz.assign(n + 1, 1);
    for (int v = 1; v <= n; v++) parent[v] = v;

    long long total = 0;  // tanlangan qirralar vaznlari yig'indisi
    int taken = 0;        // tanlangan qirralar soni
    for (auto [w, u, v] : edges) {
        if (unite(u, v)) {  // u va v turli guruhda: qirra sikl yopmaydi
            total += w;
            taken++;
        }
    }

    if (taken == n - 1) cout << total << '\n';
    else cout << "IMPOSSIBLE" << '\n';

    return 0;
}
```

- DSU "Kesishmaydigan to'plamlar (DSU)" darsidan o'zgarishsiz olingan, uchlar 1-indeksli. `unite` ning `true` qaytarishi — "qirra ikki guruhni ulaydi" degani.
- Qirra `{w, u, v}` tartibida saqlanadi: "Greedy algoritmlar" darsidagi `{r, l}` kabi, `sort` birinchi element — vazn bo'yicha tartiblaydi. `array` ning elementlarini `auto [w, u, v]` bilan nomlab olamiz.
- `total` — `long long`: javob $(n-1)\cdot10^9\approx2\cdot10^{14}$ gacha yetadi, `int` esa $2{,}1\cdot10^9$ gacha sig'adi.
- Sirtmoq `u u w` uchun `unite` darhol `false` qaytaradi, karrali qirralardan esa faqat eng arzoni olinishi mumkin. $n=1$ da hech qanday qirra kerak emas va javob 0.

## Misol

Saralangan qirralar ustida algoritmni kuzatamiz. Teng vaznli 2–3 va 4–5 qirralari `{w, u, v}` tartibi bo'yicha joylashgan.

| Qadam | Qirra | $w$ | Qaror | Guruhlar (keyin) | `taken` | `total` |
|---|---|---|---|---|---|---|
| 1 | 1–3 | 1 | olamiz | $\{1,3\}$ $\{2\}$ $\{4\}$ $\{5\}$ $\{6\}$ | 1 | 1 |
| 2 | 2–3 | 2 | olamiz | $\{1,2,3\}$ $\{4\}$ $\{5\}$ $\{6\}$ | 2 | 3 |
| 3 | 4–5 | 2 | olamiz | $\{1,2,3\}$ $\{4,5\}$ $\{6\}$ | 3 | 5 |
| 4 | 5–6 | 3 | olamiz | $\{1,2,3\}$ $\{4,5,6\}$ | 4 | 8 |
| 5 | 1–2 | 4 | tashlaymiz: bitta guruhda | o'zgarmadi | 4 | 8 |
| 6 | 2–4 | 5 | olamiz | $\{1,2,3,4,5,6\}$ | 5 | 13 |
| 7 | 4–6 | 6 | tashlaymiz | o'zgarmadi | 5 | 13 |
| 8 | 3–4 | 8 | tashlaymiz | o'zgarmadi | 5 | 13 |
| 9 | 3–5 | 10 | tashlaymiz | o'zgarmadi | 5 | 13 |

Oxirida `taken` $=5=n-1$, dastur 13 chiqaradi. 6-qadamdan keyin hamma uch bitta guruhda va qolgan qirralar faqat sikl yopadi: `taken == n - 1` bo'lganda sikldan `break` bilan chiqish mumkin. Tanlangan beshta qirra — Kirishdagi kabel tarmog'ining eng arzon rejasi.

## Murakkablik

Saralash $O(m\log m)$, DSU amallari jami $O(n+m\,\alpha(n))$. Umumiy vaqt **$O(m\log m)$** (bunga DSU ni tayyorlash uchun $O(n)$ qo'shiladi). $m=2\cdot10^5$ da $\log_2 m\approx17{,}6$, saralash taxminan $2\cdot10^5\cdot18=3{,}6\cdot10^6$ ta taqqoslash. Biz o'lchaganimizda eng katta testlar 0,1 soniyadan kam ishladi.

Xotira **$O(n+m)$**: qirralar $2\cdot10^5\cdot12$ bayt $=2{,}4$ MB, DSU massivlari 1,6 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `edges` (`{w, u, v}` ko'rinishida), `parent`, `sz`, `find`, `unite` asosiy dasturdagidek, DSU boshlang'ich holatda deb hisoblaymiz.

### Maksimal ostov daraxt

Ba'zan vaznlar yig'indisi eng katta ostov daraxt kerak: masalan, qirra vazni — foyda. Isbot o'sha, faqat barcha taqqoslashlar teskari, shuning uchun qirralarni kamayish tartibida saralash yetarli:

```cpp
sort(edges.begin(), edges.end(), greater<array<int, 3>>());  // vazn bo'yicha kamayish
// qolgani asosiy dasturdagidek
```

Namunada 3–5 (10), 3–4 (8), 4–6 (6), 2–4 (5) va 1–2 (4) tanlanadi: $10+8+6+5+4=33$. Vaqt yana $O(m\log m)$.

### Ba'zi yo'llar allaqachon bor

Ba'zi kabellar allaqachon tortilgan va ular bepul. Ularni oldindan `unite` qilamiz, keyin odatdagi Kruskal ishlaydi. Guruhlar sonini kuzatsak, `taken` kerak emas:

```cpp
// built — tayyor yo'llar {u, v}; edges — saralangan, {w, u, v}
int comps = n;
long long total = 0;
for (auto [u, v] : built)
    if (unite(u, v)) comps--;  // tayyor yo'llar bepul
for (auto [w, u, v] : edges) {
    if (unite(u, v)) {
        total += w;
        comps--;
    }
}
// comps == 1 bo'lsa, javob total, aks holda IMPOSSIBLE
```

Namunada 3–4 yo'li tayyor bo'lsa, 1–3, 2–3, 4–5 va 5–6 yetadi: javob $1+2+2+3=8$. Bu tayyor yo'llarga 0 vazn berib, oddiy Kruskal yurgizish bilan bir xil. Vaqt $O(m\log m)$.

### Prim algoritmi

MST ni boshqa tartibda ham qurish mumkin. **Prim algoritmi (Prim's algorithm)** bitta uchdan boshlab bitta daraxtni o'stiradi: har qadamda daraxtdan tashqariga chiqadigan eng arzon qirrani qo'shadi. Bu kesim xossasining o'zi: $S$ — hozirgi daraxt. Eng arzon qirrani "Deykstra algoritmi" darsidagidek `priority_queue` bilan topamiz va eskirgan yozuvlarni o'tkazib yuboramiz. `adj` — "Graflar va ularni saqlash" darsidagi `{qo'shni, vazn}` ro'yxatlari.

```cpp
vector<char> used(n + 1, 0);  // used[v] = 1 — v daraxtga qo'shilgan
priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;  // {vazn, uch}
pq.push({0, 1});
long long total = 0;
int cnt = 0;  // daraxtdagi uchlar soni
while (!pq.empty()) {
    auto [w, v] = pq.top();
    pq.pop();
    if (used[v]) continue;  // eskirgan yozuv: v allaqachon daraxtda
    used[v] = 1;
    total += w;
    cnt++;
    for (auto [to, wt] : adj[v])
        if (!used[to]) pq.push({wt, to});
}
// cnt < n bo'lsa, graf bog'liq emas
```

Namunada uchlar 1, 3, 2, 4, 5, 6 tartibida qo'shiladi va yana 13 chiqadi. Vaqt $O(m\log m)$. Graf qo'shnilik ro'yxati ko'rinishida berilsa, Prim qulay; qirralar ro'yxati bilan esa Kruskal soddaroq.

## Ko'p uchraydigan xatolar

### Yig'indini `int` da saqlash

$n=2\cdot10^5$ ta uchli zanjirda har bir qirra $10^9$ bo'lsa, javob $199\,999\cdot10^9\approx2\cdot10^{14}$. `int` da u to'lib ketadi va manfiy yoki tasodifiy son chiqadi. `total` doim `long long` bo'lsin.

### Bog'liqlikni tekshirmaslik

Graf bog'liq bo'lmasa, Kruskal har bir komponenta uchun alohida daraxt quradi va xato ko'rsatmaydi. Namunadan 2–4, 3–4 va 3–5 qirralarini olib tashlasak, `taken` $=4$, `total` $=8$ bo'ladi va tekshiruvsiz dastur 8 ni chiqaradi. `taken == n - 1` shartini unutmang.

### Qirralarni noto'g'ri element bo'yicha saralash

Qirrani `{u, v, w}` ko'rinishida saqlab `sort` qilsangiz, qirralar vazn emas, $u$ bo'yicha tartiblanadi. Kod ishlaydi va ostov daraxt ham chiqadi, lekin minimal emas: namunada 13 o'rniga 26. Vazn birinchi tursin yoki `sort` ga vaznlarni solishtiradigan funksiya bering.

### Guruhlar o'rniga "ko'rilgan uchlar"ni tekshirish

"Ikkala uchi allaqachon tanlangan qirrani tashlaymiz" degan qoida xato. Namunada 4-qadamdan keyin 1 dan 6 gacha barcha uchlar tanlangan, lekin ular ikki guruhda: 2–4 qirrasi tashlanib, 4 ta qirra va 8 yig'indi qoladi, graf esa bog'lanmaydi. Qirraning uchlari bitta guruhdami — faqat `find` aniqlaydi.

> [!WARNING]
> MST eng qisqa yo'llarni bermaydi. 1–2 (2), 2–3 (2), 1–3 (3) uchburchagida MST $\{$1–2, 2–3$\}$, undagi 1 dan 3 gacha yo'l 4 ga teng, to'g'ridan-to'g'ri qirra esa 3. "Barchasini eng arzon bog'lash" — MST, "ikki uch orasidagi eng qisqa yo'l" — "Deykstra algoritmi".

## Xulosa

- Ostov daraxt — barcha uchlarni bog'laydigan, $n-1$ ta qirrali, siklsiz to'plam; musbat vaznlarda eng arzon bog'lash har doim daraxt.
- Kruskal: qirralarni vazn bo'yicha saralab, `unite(u, v)` `true` qaytarganlarini olamiz.
- To'g'rilik kesim xossasiga tayanadi: kesimni kesib o'tuvchi eng yengil qirra biror MST da bor (almashtirish usuli).
- `taken < n - 1` — graf bog'liq emas; yig'indi `long long` da.
- Vaqt $O(m\log m)$, xotira $O(n+m)$; maksimal ostov daraxt uchun kamayish tartibida saralash yetarli.

**Qachon kerak?** "Hamma shaharni eng arzon narxda bog'lang", "tarmoq qurishning minimal narxi", "barcha nuqtalarni minimal umumiy uzunlik bilan tutashtiring" kabi shartlarda. Keyingi bo'limda graflardan o'yinlarga o'tamiz: ikki o'yinchi optimal o'ynaganda kim yutishini aniqlaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Daraxt | Tree | Bog'liq va siklsiz graf; $n$ ta uchli daraxtda $n-1$ ta qirra. |
| Ostov daraxt | Spanning tree | Grafning barcha uchlarini bog'laydigan daraxt. |
| Minimal ostov daraxt | Minimum spanning tree (MST) | Vaznlar yig'indisi eng kichik ostov daraxt. |
| Kesim | Cut | Uchlarni ikki bo'sh bo'lmagan qismga ajratish. |
| Kesim xossasi | Cut property | Kesimni kesib o'tuvchi eng yengil qirra biror MST ga kiradi. |
| Kruskal algoritmi | Kruskal's algorithm | Qirralarni vazn bo'yicha saralab, sikl yopmaydiganlarini oladigan greedy. |
| Prim algoritmi | Prim's algorithm | Bitta uchdan boshlab, daraxtdan chiquvchi eng arzon qirrani qo'shib boradigan algoritm. |

### O'zingizni tekshiring

1. Namunada 2–4 qirrasining narxi 5 emas, 9 bo'lsa, javob qancha bo'ladi? Qaysi qirra uning o'rnini egallaydi?
2. Namunaga `2 2 1` sirtmog'i qo'shilsa, javob o'zgaradimi? Kruskal uni qaysi qadamda va nega tashlaydi?
3. $n=10^5$, barcha $w=10^9$, graf bog'liq. Javob qancha bo'ladi va u `int` ga sig'adimi?
4. 1–2 (2), 2–3 (2), 1–3 (3) uchburchagida $S=\{1\}$ kesimini qaysi qirralar kesib o'tadi? Kesim xossasi qaysi qirrani MST ga kiritadi?
5. Asosiy dasturda `taken == n - 1` o'rniga `taken > 0` tekshirilsa, qaysi kirishlarda dastur xato javob beradi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 16. 1–3, 2–3, 4–5, 5–6 olinadi, 1–2 va 4–6 sikl yopadi, keyin 3–4 (8) ikki guruhni ulaydi: $1+2+2+3+8=16$. 2–4 (9) va 3–5 (10) tashlanadi.
2. O'zgarmaydi, javob 13. Saralangach sirtmoq `{1, 2, 2}` 1–3 dan keyin, ikkinchi qadamda ko'riladi va `find(2) == find(2)` bo'lgani uchun tashlanadi: sirtmoq har doim sikl.
3. MST da $n-1=99\,999$ ta qirra, javob $99\,999\cdot10^9\approx10^{14}$ — `int` ga sig'maydi, `long long` kerak.
4. 1–2 (2) va 1–3 (3). Eng yengili 1–2, u MST ga kiradi. Kesim $\{1,2\}$ ni esa 1–3 (3) va 2–3 (2) kesib o'tadi va 2–3 kiradi; MST $=\{$1–2, 2–3$\}$, vazni 4.
5. Graf bog'liq bo'lmagan, lekin kamida bitta qirra olinadigan kirishlarda: masalan, "Bog'liqlikni tekshirmaslik" bandidagi kirishda 8 chiqadi. Bundan tashqari, $n=1$ da `taken = 0` va 0 o'rniga `IMPOSSIBLE` chiqadi.

</details>
