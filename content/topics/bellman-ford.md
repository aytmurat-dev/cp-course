---
summary: "Manfiy vaznli grafda eng qisqa yo'llar: qirralarni n-1 davra relaksatsiya qilish, manfiy sikllar va -∞ masofalar."
prerequisites: [dijkstra]
---

## Kirish

Kompyuter o'yinida qahramon xonalar orasidagi bir tomonlama portallardan o'tadi. Ko'p portal energiya oladi, ba'zilari esa, aksincha, energiya qo'shadi — ularning narxi manfiy. Qahramon har bir xonaga eng kam energiya sarflab yetmoqchi. Portallar halqa hosil qilib, uni aylanib chiqish energiyani ko'paytirsa, qahramon halqada aylanib, xohlagancha energiya to'plashi mumkin. "Deykstra algoritmi" darsida manfiy vaznlar Deykstra isbotini buzishini ko'rdik. Bu darsda manfiy vaznlarda ham ishlaydigan Bellman–Ford algoritmini, nega $n-1$ davra yetarli ekanini, manfiy sikllarni topishni va qaysi uchlarning masofasi $-\infty$ ekanini aniqlashni o'rganasiz.

## Muammo

$n$ ta xona va $m$ ta portal bor: $u\to v$ portalidan o'tish $w$ energiya oladi, $w<0$ bo'lsa — energiya qo'shadi. Bu yo'naltirilgan vaznli graf, vaznlar manfiy bo'lishi mumkin. "Topologik saralash" darsidagi yo'naltirilgan siklning vaznlari yig'indisi manfiy bo'lsa, u **manfiy sikl (negative cycle)** deyiladi; manfiy vaznli sirtmoq ham manfiy sikl. "Chuqurlik bo'yicha qidiruv (DFS)" darsidagi ta'rifga ko'ra yo'lda uchlar takrorlanishi mumkin. Shuning uchun $s$ dan $v$ ga yo'lda manfiy sikl uchrasa, uni istalgancha aylanib, yo'lni istalgancha qisqartirish mumkin: bunda $\delta(v)=-\infty$ deymiz.

$s$ dan har bir uchgacha masofani toping.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$, $v$, $w$ — $u\to v$ qirra; oxirgi qatorda $s$.
- **Chiqish:** bitta qatorda $n$ ta qiymat: $\delta(v)$; $v$ ga yetib bo'lmasa `INF`, $\delta(v)=-\infty$ bo'lsa `-INF`.
- **Cheklovlar:** $1\le n\le2500$, $0\le m\le5000$, $1\le u,v,s\le n$, $|w|\le10^9$. Sirtmoq va karrali qirralar bo'lishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
9 9
1 2 4
1 3 5
3 2 -3
2 4 2
4 5 2
5 6 1
6 5 -2
6 7 3
8 9 -5
1
```

Chiqish:

```text
0 2 5 4 -INF -INF -INF INF INF
```

2 ga to'g'ri portal 4 turadi, 3 orqali esa $5-3=2$ — Deykstra darsidagi qarshi misolning o'zi. $5\to6\to5$ siklining vazni $1-2=-1$: har aylanishda yo'l 1 ga qisqaradi, shuning uchun 5, 6 va 6 dan yetib boriladigan 7 ning masofasi $-\infty$. 8 va 9 ga yo'l yo'q: $8\to9$ portali bor, lekin 8 ning o'ziga hech qaysi portal olib kelmaydi.

Deykstra bu yerda yaramaydi: o'tgan darsda ko'rdikki, manfiy qirralarda u noto'g'ri yoki eksponensial sekin ishlaydi, manfiy siklda esa to'xtamaydi. Barcha uchlari takrorlanmaydigan yo'llarni "Backtracking" darsidagidek sanash esa juda sekin: har ikki uchi tutashgan 20 uchli grafda ham $s$ dan $t$ ga bunday yo'llar $1{,}7\cdot10^{16}$ dan ortiq.

## G'oya

### Barcha qirralarni qayta-qayta relaksatsiya qilamiz

Deykstra relaksatsiyani "to'g'ri tartibda" — har bir uchdan bir marta — qilishga urinardi, manfiy vaznlar esa aynan shu tartibni buzdi. Bellman–Ford tartib haqida umuman o'ylamaydi: barcha $m$ ta qirrani birma-bir relaksatsiya qiladi va buni qayta-qayta takrorlaydi. Barcha qirralarni bir marta ko'rib chiqish **davra (round)** deyiladi. Qirralar "Graflar va ularni saqlash" darsidagi qirralar ro'yxatida `(u, v, w)` uchliklari sifatida saqlanadi, shuning uchun davra — shu ro'yxat bo'ylab bitta sikl.

Deykstra darsidagi o'zgarmas shart bu yerda ham to'g'ri: `dist[v]` yo INF, yo $s$ dan $v$ ga biror haqiqiy yo'lning uzunligi. Demak, `dist[v]` hech qachon $\delta(v)$ dan kichik bo'lmaydi. Savol bitta: nechta davradan keyin `dist[v]` $\delta(v)$ ga yetadi?

### Nechta davra kerak?

$k$ davradan keyin `dist[v]` ko'pi bilan $k$ ta qirrali har qanday $s\to v$ yo'l uzunligidan katta emas. Induksiya: $k=0$ da faqat $s$ uchun 0 — to'g'ri. $k$ qirrali $P$ yo'lning oxirgi qirrasi $u\to v$ bo'lsin. Uning boshlang'ich qismi ko'pi bilan $k-1$ qirrali, shuning uchun $k-1$ davradan keyin `dist[u]` undan katta emas. $k$-davrada $u\to v$ relaksatsiya qilinadi va `dist[v]` $\le$ `dist[u]` $+w\le$ uzunlik$(P)$. `dist` faqat kamayadi, demak bu tengsizlik keyin ham saqlanadi.

Manfiy sikl bo'lmasa, eng qisqa yo'lni uchlari takrorlanmaydigan deb olish mumkin: takrorlangan uch orasidagi bo'lak — sikl, uning vazni manfiy emas, uni olib tashlasak, yo'l uzaymaydi. Bunday yo'lda ko'pi bilan $n$ ta uch, ya'ni $n-1$ ta qirra bor. Demak, $n-1$ davradan keyin `dist[v]` $\le\delta(v)$, o'zgarmas shart bilan birga esa `dist[v]` $=\delta(v)$.

> [!NOTE]
> To'xtang va o'ylang: $1\to2\to3\to4$ zanjiri, har bir vazn 1, lekin ro'yxatda qirralar teskari tartibda: $3\to4$, $2\to3$, $1\to2$. Nechta davra kerak? Qirralar to'g'ri tartibda bo'lsa-chi?

Teskari tartibda har bir davra yo'lni atigi bitta qirraga uzaytiradi: 1-davradan keyin `dist` $=[0,1,\infty,\infty]$, 2-dan keyin $[0,1,2,\infty]$, 3-dan keyin $[0,1,2,3]$ — aynan $n-1=3$ davra. To'g'ri tartibda bitta davra yetadi: qiymat bir davra ichida butun zanjir bo'ylab o'tib ketadi. Tartib tezlikka ta'sir qiladi, natijaga emas; $n-1$ — eng yomon holat uchun kafolat.

Biror davra hech bir `dist` ni o'zgartirmasa, keyingilari ham o'zgartirmaydi: ular aynan shu qiymatlar ustida aynan shu amallarni bajaradi. Shuning uchun bunday davradan keyin to'xtaymiz — bu **erta to'xtash (early exit)**. Ko'p testlarda u bir necha davrada ishlaydi, lekin eng yomon holat baribir $n-1$ davra.

### Manfiy sikllar va $-\infty$

$s$ dan yetib boriladigan manfiy sikl bo'lsa, uning uchlarida `dist` har davrada kamayaveradi va $n-1$ davra yetmaydi. Buni aniqlash uchun yana bitta, $n$-davrani bajaramiz, lekin `dist` ni o'zgartirmay, faqat tekshiramiz: `dist[u] + w < dist[v]` bo'lsa, $v$ ni belgilaymiz. Namunada 8 davradan keyin `dist[5]` $=-2$, `dist[6]` $=0$, `dist[7]` $=3$. 9-davrada faqat $5\to6$ yaxshilaydi: $-2+1=-1<0$. Belgilangan uch faqat 6, lekin 5 va 7 ning masofasi ham $-\infty$.

Shuning uchun keyingi qadam: belgilangan uchlardan qirralar bo'ylab yetib boriladigan barcha uchlar ham $-\infty$. Ularni "Kenglik bo'yicha qidiruv (BFS)" darsidagi ko'p manbali BFS bilan topamiz: belgilangan uchlarning hammasi boshidanoq navbatga qo'yiladi. Namunada 6 dan 5 va 7 topiladi.

### Nega bu to'g'ri?

**$n$-davrada belgilangan $v$ uchun $\delta(v)=-\infty$.** Faraz qilaylik, $\delta(v)$ chekli. Unda $v$ ga boradigan yo'llarda manfiy sikl yo'q, eng qisqa yo'l takrorlanmaydigan va $n-1$ davradan keyin `dist[v]` $=\delta(v)$. Lekin `dist[u]` $+w$ — $v$ ga haqiqiy yo'l uzunligi, u $\delta(v)$ dan kichik bo'la olmaydi. Demak, $v$ belgilanmasdi.

**Yetib boriladigan har bir manfiy siklda belgilangan uch bor.** Sikl uchlariga $s$ dan yo'l bor, shuning uchun ularning `dist` lari chekli. Siklning hech bir qirrasi yaxshilamasin: har bir $u\to v$ qirrasi uchun `dist[v]` $\le$ `dist[u]` $+w$. Bu tengsizliklarni sikl bo'yicha qo'shamiz. Har bir sikl uchi chapda ham, o'ngda ham bir martadan qatnashadi, `dist` lar qisqarib ketadi va $0\le\sum w$ qoladi. Bu siklning manfiyligiga zid.

$\delta(v)=-\infty$ aynan $v$ ga $s$ dan yetib boriladigan manfiy sikldan yo'l bo'lganda. Birinchi tasdiq bo'yicha belgilangan uchlar va ulardan yetib boriladiganlar $-\infty$; ikkinchisi bo'yicha har bir bunday sikl belgilangan uchni o'z ichiga oladi, demak BFS hech bir $-\infty$ uchni o'tkazib yubormaydi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;  // "hali yetib borilmagan" belgisi

struct Edge {
    int u, v, w;  // u -> v qirra, vazni w
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<Edge> edges(m);
    vector<vector<int>> adj(n + 1);  // -INF ni tarqatish uchun
    for (auto& e : edges) {
        cin >> e.u >> e.v >> e.w;
        adj[e.u].push_back(e.v);
    }
    int s;
    cin >> s;

    vector<long long> dist(n + 1, INF);
    dist[s] = 0;
    for (int pass = 1; pass <= n - 1; pass++) {
        bool changed = false;
        for (auto [u, v, w] : edges) {
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                changed = true;
            }
        }
        if (!changed) break;  // davra hech narsani o'zgartirmadi: masofalar tayyor
    }

    // n-davra: hali ham yaxshilanadigan uch manfiy sikldan yetib boriladi.
    vector<char> neg(n + 1, 0);  // neg[v] = 1 — masofa -INF
    queue<int> q;
    for (auto [u, v, w] : edges) {
        if (dist[u] != INF && dist[u] + w < dist[v] && !neg[v]) {
            neg[v] = 1;
            q.push(v);
        }
    }
    while (!q.empty()) {  // belgilangan uchlardan yetib boriladigan hamma uch ham -INF
        int v = q.front();
        q.pop();
        for (int to : adj[v]) {
            if (!neg[to]) {
                neg[to] = 1;
                q.push(to);
            }
        }
    }

    for (int v = 1; v <= n; v++) {
        if (neg[v]) cout << "-INF";
        else if (dist[v] == INF) cout << "INF";
        else cout << dist[v];
        cout << (v == n ? '\n' : ' ');
    }

    return 0;
}
```

- Qirralar `Edge` tuzilmalari ro'yxatida; `auto [u, v, w]` uning uchta maydonini nomlab oladi. `adj` faqat $-\infty$ ni BFS bilan tarqatish uchun kerak.
- `dist[u] != INF` sharti yetib bo'lmaydigan uchdan relaksatsiyani taqiqlaydi — bu shartsiz nima bo'lishini "Ko'p uchraydigan xatolar"da ko'ramiz.
- `long long` kerak: chekli masofa $2499\cdot10^9\approx2{,}5\cdot10^{12}$ gacha yetadi. Manfiy siklda qiymatlar har davrada kamayadi, lekin bitta davrada yo'lga ko'pi bilan $m$ ta qirra qo'shiladi, shuning uchun `dist` ning moduli $nm\cdot10^9=1{,}25\cdot10^{16}$ dan oshmaydi — bu `long long` chegarasidan ($9{,}2\cdot10^{18}$) ancha kichik.
- Natijada avval `neg` tekshiriladi, keyin INF.

## Misol

Qirralar kiritish tartibida relaksatsiya qilinadi. Har bir davradan keyingi `dist`:

| Davra | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| boshida | 0 | INF | INF | INF | INF | INF | INF | INF | INF |
| 1 | 0 | 2 | 5 | 4 | 5 | 7 | 10 | INF | INF |
| 2 | 0 | 2 | 5 | 4 | 4 | 6 | 9 | INF | INF |
| 3 | 0 | 2 | 5 | 4 | 3 | 5 | 8 | INF | INF |
| … | | | | | | | | | |
| 8 | 0 | 2 | 5 | 4 | −2 | 0 | 3 | INF | INF |

1-davrada bitta qiymat bir necha marta o'zgaradi: `dist[2]` avval 4 ($1\to2$), so'ng 2 ($3\to2$); `dist[5]` avval 6 ($4\to5$), so'ng 5 ($6\to5$). 1–4 uchlar birinchi davradayoq tayyor. 5, 6, 7 esa har davrada 1 ga kamayadi: $k$-davradan keyin $6-k$, $8-k$ va $11-k$. Shuning uchun erta to'xtash ishlamaydi va $n-1=8$ davra to'liq bajariladi. $8\to9$ qirrasi har safar tashlab ketiladi: `dist[8]` $=$ INF.

9-davra (tekshiruv):

| Qirra | `dist[u]` $+w$ | `dist[v]` | Yaxshilaydimi? |
|---|---|---|---|
| $4\to5$ | $4+2=6$ | −2 | yo'q |
| $5\to6$ | $-2+1=-1$ | 0 | ha: `neg[6] = 1` |
| $6\to5$ | $0-2=-2$ | −2 | yo'q (teng) |
| $6\to7$ | $0+3=3$ | 3 | yo'q (teng) |

Qolgan qirralar ham yaxshilamaydi. BFS 6 dan boshlanadi va $6\to5$, $6\to7$ qirralari bo'ylab 5 va 7 ni belgilaydi. Natija: `0 2 5 4 -INF -INF -INF INF INF`.

## Murakkablik

Ko'pi bilan $n-1$ ta asosiy davra va bitta tekshiruv davrasi, har birida $m$ ta qirra: vaqt **$O(nm)$**, eng katta chegarada $2500\cdot5000=1{,}25\cdot10^7$ ta tekshiruv. BFS yana $O(n+m)$. Xotira **$O(n+m)$**: 5000 ta qirra va bir necha $n$ uzunlikli massiv — 1 MB ga ham yetmaydi. Biz tuzgan eng yomon testda (yetib boriladigan manfiy sikl, erta to'xtash ishlamaydi) dastur 0,03 soniya ishladi.

> [!TIP]
> Vaznlar manfiy bo'lmasa, Deykstra'ni tanlang. $n=m=2\cdot10^5$ da Bellman–Ford $nm=4\cdot10^{10}$ ta tekshiruv qiladi, Deykstra esa taxminan $7\cdot10^6$ amal.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `s`, `edges` va `INF` asosiy dasturdagidek deb hisoblaymiz.

### Manfiy siklni chiqarish

Endi savol boshqacha: grafning istalgan joyida manfiy sikl bormi? Bo'lsa, uning uchlarini chiqaring. Barcha uchlarga 0 vaznli qirra bilan tutashgan **xayoliy manba (virtual source)** qo'shilgandek, hamma `dist` ni 0 dan boshlaymiz. Shunda $s$ dan yetib borilmaydigan sikllar ham ko'rinadi. `parent[v]` — $v$ ni oxirgi marta yaxshilagan uch.

```cpp
vector<long long> dist(n + 1, 0);  // xayoliy manba: hamma uchga 0 vaznli qirra
vector<int> parent(n + 1, 0);
int x = 0;  // n-davrada oxirgi yaxshilangan uch
for (int pass = 1; pass <= n; pass++) {
    x = 0;
    for (auto [u, v, w] : edges) {
        if (dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            parent[v] = u;
            x = v;
        }
    }
}
if (x == 0) {
    cout << "NO\n";
} else {
    for (int i = 0; i < n; i++) x = parent[x];  // endi x albatta sikl ustida
    vector<int> cycle = {x};
    for (int v = parent[x]; v != x; v = parent[v]) cycle.push_back(v);
    cycle.push_back(x);
    reverse(cycle.begin(), cycle.end());
    cout << "YES\n";
    for (int v : cycle) cout << v << ' ';
    cout << '\n';
}
```

$n$-davrada yaxshilangan $x$ manfiy siklning o'zida yoki undan yetib boriladigan joyda turadi. `parent` bo'ylab $n$ qadam orqaga yursak, sikl ichiga albatta kiramiz; so'ng `parent` bo'ylab yana o'sha uchga qaytguncha yurib, siklni yig'amiz va teskari o'giramiz. Namunada `YES` va `6 5 6` chiqadi: $-2+1=-1$. Vaqt $O(nm)$.

### Ko'pi bilan $k$ ta qirrali eng qisqa yo'l

Aviachiptalar: $s$ dan har bir shaharga ko'pi bilan $k$ ta reys bilan eng arzon narx. "Nechta davra kerak?" bo'limidagi tasdiq faqat bir tomonlama: $k$ davradan keyin `dist[v]` ko'pi bilan $k$ qirrali yo'llardan katta emas, lekin bir davra ichida qiymat bir necha qirra bo'ylab o'tib ketishi mumkin. Aynan $k$ qirra chegarasi uchun har bir davra oldingi davra natijalaridan foydalanishi kerak:

```cpp
vector<long long> dist(n + 1, INF);
dist[s] = 0;
for (int pass = 1; pass <= k; pass++) {
    vector<long long> prev = dist;  // oldingi davra natijalari
    for (auto [u, v, w] : edges)
        if (prev[u] != INF && prev[u] + w < dist[v]) dist[v] = prev[u] + w;
}
// dist[v] — ko'pi bilan k ta qirrali eng qisqa yo'l uzunligi
```

Namunada $k=1$ da `0 4 5 INF ...`, $k=2$ da `0 2 5 6 INF ...`. Manfiy sikl bo'lsa ham javob chekli: qirralar soni cheklangan. Vaqt $O(k(n+m))$.

## Ko'p uchraydigan xatolar

### Yetib bo'lmaydigan uchdan relaksatsiya

`dist[u] != INF` tekshiruvi tushib qolsa, namunada $8\to9$ qirrasi `INF - 5 < INF` ni beradi va 9-uch uchun `999999999999999995` chiqadi — go'yo unga yo'l bordek. INF dan manfiy son ayirilganda "yetib bo'lmaydi" belgisi buziladi. Relaksatsiyani faqat `dist[u]` chekli bo'lganda qiling.

### Faqat $n$-davrada yaxshilangan uchlarni $-\infty$ deyish

BFS qismini tashlab ketsak, namunada `0 2 5 4 -2 -INF 3 INF INF` chiqadi: 5 va 7 tekshiruv davrasida tasodifan yaxshilanmadi. $-\infty$ belgilangan uchlardan barcha yetib boriladigan uchlarga tarqatilishi shart.

### "Grafda manfiy sikl bormi?" savolida `dist` ni INF bilan boshlash

INF bilan boshlangan Bellman–Ford faqat $s$ dan yetib boriladigan sikllarni ko'radi. Masalada grafning istalgan joyidagi manfiy sikl so'ralsa, "Variantlar"dagidek hamma `dist` ni 0 dan boshlang.

> [!WARNING]
> Yo'naltirilmagan grafdagi har bir manfiy qirra $u$–$v$ o'zi manfiy sikl: $u\to v\to u$ vazni $2w<0$. Bunday masalani yo'naltirilgan grafga aylantirib Bellman–Ford'ga bersangiz, shu qirradan yetib boriladigan hamma uch `-INF` bo'ladi. Shartda vaznlar manfiy va qirralar ikki tomonlama bo'lsa, masala aynan nimani so'rayotganini qayta o'qing.

## Xulosa

- Bellman–Ford barcha qirralarni davralar bilan qayta-qayta relaksatsiya qiladi; tartib muhim emas, vaznlar manfiy bo'lishi mumkin.
- $k$ davradan keyin `dist[v]` ko'pi bilan $k$ qirrali yo'llardan katta emas. Manfiy sikl bo'lmasa, eng qisqa yo'lda $\le n-1$ qirra, demak $n-1$ davra yetadi. O'zgarishsiz davradan keyin to'xtash mumkin.
- $n$-davrada yaxshilanadigan uch manfiy sikl ta'sirida; undan yetib boriladigan barcha uchlar ham $-\infty$ — ularni BFS bilan topamiz.
- `dist[u] != INF` sharti va `long long` shart; vaqt $O(nm)$.
- Istalgan manfiy siklni topish: hamma `dist = 0`, $n$-davrada yaxshilangan uchdan `parent` bo'ylab $n$ qadam, so'ng siklni yig'ish.

**Qachon kerak?** Vaznlar manfiy bo'lishi mumkin bo'lsa, "cheksiz foyda", "arbitraj", "abadiy aylanib yutish mumkinmi?" kabi savollarda yoki yo'ldagi qirralar soni cheklanganda. Keyingi darsda barcha juft uchlar orasidagi masofalarni bitta jadvalda topadigan Floyd–Uorshell algoritmini ko'ramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Bellman–Ford algoritmi | Bellman–Ford algorithm | Barcha qirralarni $n-1$ marta relaksatsiya qilib, manfiy vaznli grafda eng qisqa yo'llarni topish. |
| Manfiy sikl | Negative cycle | Vaznlari yig'indisi manfiy bo'lgan yo'naltirilgan sikl. |
| Davra | Round (pass) | Barcha qirralarni bir marta relaksatsiya qilish. |
| Erta to'xtash | Early exit | Hech narsa o'zgarmagan davradan keyin algoritmni to'xtatish. |
| Xayoliy manba | Virtual source | Barcha uchlarga 0 vaznli qirra bilan tutashgan qo'shimcha uch. |

### O'zingizni tekshiring

1. Namunada $6\to5$ qirrasining vazni $-2$ emas, $-1$ bo'lsa, dastur nima chiqaradi?
2. $n=4$, qirralar shu tartibda: $2\to3$ ($-1$), $1\to2$ (2), $3\to4$ (5), $s=1$. Har bir davradan keyin `dist` qanday? Nechta davra bajariladi?
3. $n=3$, qirralar: $1\to1$ ($-1$), $1\to2$ (5), $s=1$. Dastur nima chiqaradi?
4. Ko'pi bilan $k$ qirrali variantda `prev` o'rniga to'g'ridan-to'g'ri `dist` ishlatilsa, namunada $k=1$ da nima chiqadi? Nega bu xato?
5. Manfiy sikl bo'lmasa, nega eng qisqa yo'lni uchlari takrorlanmaydigan deb olish mumkin? Manfiy sikl bo'lsa-chi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `0 2 5 4 6 7 10 INF INF`. Endi $5\to6\to5$ siklining vazni 0, manfiy sikl yo'q: 5 ga $4+2=6$, 6 ga $6+1=7$, 7 ga $7+3=10$.
2. 1-davradan keyin $[0,2,\infty,\infty]$: $2\to3$ ko'rilganda `dist[2]` hali INF edi. 2-davradan keyin $[0,2,1,6]$. 3-davra hech narsani o'zgartirmaydi va sikl to'xtaydi ($n-1=3$). Tekshiruv davrasi ham hech narsa topmaydi: javob `0 2 1 6`.
3. `-INF -INF INF`. Sirtmoq — uzunligi 1 bo'lgan manfiy sikl, $s$ ning o'zi unda yotadi; 2 undan yetib boriladi, 3 ga yo'l yo'q.
4. `0 2 5 4 5 7 10 INF INF`. Bitta davra ichida qiymat bir necha qirra bo'ylab o'tib ketdi: masalan, 7 ga yo'l 6 ta qirradan iborat, holbuki ko'pi bilan 1 ta ruxsat etilgan. To'g'ri javob `0 4 5 INF INF INF INF INF INF`.
5. Takrorlangan uch orasidagi bo'lak sikl; uning vazni manfiy bo'lmasa, uni olib tashlash yo'lni uzaytirmaydi. Manfiy sikl bo'lsa, aksincha, uni qayta-qayta aylanish yo'lni qisqartiradi va eng qisqa yo'l mavjud emas ($-\infty$).

</details>
