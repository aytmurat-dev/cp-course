---
summary: "Qirralarining uzunligi har xil grafda bitta uchdan qolgan hamma uchlargacha eng qisqa yo'llarni topish."
prerequisites: [bfs]
---

## Kirish

Taksi haydovchisi navigatorga manzilni yozdi. Navigator har bir ko'chadan necha daqiqada o'tilishini biladi. Keng ko'cha 2 daqiqa, tirband ko'cha 8 daqiqa oladi. Eng kam ko'chadan o'tadigan yo'l har doim ham eng tezi emas: ba'zan tirbandlikni aylanib o'tgan yaxshi.

Bu darsda ko'chalarning vaqti har xil bo'lganda eng tez yo'lni navigator kabi topishni o'rganasiz.

## Muammo

Shaharda $n$ ta chorraha va $m$ ta ikki tomonlama ko'cha bor. $u$ va $v$ ni tutashtirgan ko'chadan $w$ daqiqada o'tiladi. Bu — "Graflar va ularni saqlash" darsidagi vaznli graf. Endi yo'lning uzunligi — undagi vaznlar yig'indisi, masofa esa eng qisqa yo'lning uzunligi.

$s$ dan har bir chorrahagacha masofani va $s$ dan $t$ gacha eng qisqa yo'lni toping.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$, $v$, $w$; oxirgi qatorda $s$ va $t$.
- **Chiqish:** birinchi qatorda $s$ dan $1,2,\dots,n$ uchlargacha masofalar, yetib bo'lmaydigan uch uchun $-1$. Ikkinchi qatorda $s$ dan $t$ gacha eng qisqa yo'ldagi uchlar, yo'l bo'lmasa $-1$. Bir nechta eng qisqa yo'l bo'lsa, istalganini chiqaring.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $0\le m\le2\cdot10^5$, $1\le u,v,s,t\le n$, $0\le w\le10^9$. Sirtmoq va karrali qirralar bo'lishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
7 8
1 2 7
1 3 2
2 3 3
2 4 1
3 5 8
4 5 2
4 6 6
5 6 3
1 6
```

Chiqish:

```text
0 5 2 6 8 11 -1
1 3 2 4 5 6
```

1 dan 6 ga uch qirrali 1–2–4–6 yo'li bor, uzunligi $7+1+6=14$. Besh qirrali 1–3–2–4–5–6 yo'li esa qisqaroq: $2+3+1+2+3=11$. 7-chorrahaga ko'cha kelmaydi.

"Kenglik bo'yicha qidiruv (BFS)" darsidagi usul qirralar *sonini* kamaytiradi, bizga esa vaznlar yig'indisi kerak. Sodda chora — $w$ daqiqalik ko'chani bir daqiqalik $w$ ta bo'lakka ajratib, BFS ni ishlatish. Unda $2\cdot10^5\cdot10^9=2\cdot10^{14}$ tagacha bo'lak chiqadi — vaqtga ham, xotiraga ham sig'maydi.

Vaqt qayerga ketyapti? BFS har bir daqiqani alohida ko'radi. Muhim voqealar esa kam: chorrahalarga yetib kelish, ular ko'pi bilan $n$ ta.

## G'oya

### Suv quvurlar bo'ylab oqadi

BFS darsidagi suvni eslang. Endi qirralar — quvurlar, suv $w$ vaznli quvurdan $w$ daqiqada o'tadi. Suvni 1-uchga quyamiz.

![Namuna graf: 7 ta uch, 8 ta vaznli qirra. Eng qisqa yo'l 1–3–2–4–5–6 ko'k rangda.](/topics/dijkstra/dijkstra-graf.svg)

Rasmda sariq sonlar — vaznlar, ko'k chiziqlar — 1 dan 6 ga eng qisqa yo'l. Uni qanday topamiz? Har bir quruq uchning yoniga suv unga **eng erta** qachon yetishini yozib boramiz.

Jadvalda "Uch" — navbatdagi ho'l bo'lgan uch. Qolgan ustunlar — 2–6-uchlar yonidagi son, chiziqcha — hali suv kelayotgani yo'q:

| № | Uch | $2$ | $3$ | $4$ | $5$ | $6$ |
|---|---|---|---|---|---|---|
| 1 | $1$ | $7$ | $2$ | — | — | — |
| 2 | $3$ | $5$ | $2$ | — | $10$ | — |
| 3 | $2$ | $5$ | $2$ | $6$ | $10$ | — |
| 4 | $4$ | $5$ | $2$ | $6$ | $8$ | $12$ |
| 5 | $5$ | $5$ | $2$ | $6$ | $8$ | $11$ |
| 6 | $6$ | $5$ | $2$ | $6$ | $8$ | $11$ |

1. 0-daqiqada 1 ho'l. Undan suv 2 ga 7-, 3 ga 2-daqiqada yetadi.
2. Eng kichik son — 3 dagi 2. Demak, keyingi bo'lib 3 ho'l bo'ladi. Undan 2 ga $2+3=5$ da yetiladi, bu 7 dan erta. 5 ga esa $2+8=10$.
3. Quruq uchlar ichida eng kichigi — 2 dagi 5. Undan 4 ga $5+1=6$.
4. 4 ho'l bo'ladi (6). 5 ga $6+2=8$, bu 10 dan erta. 6 ga $6+6=12$.
5. 5 ho'l bo'ladi (8). 6 ga $8+3=11$, bu 12 dan erta.
6. 6 ho'l bo'ladi (11). 7 ga suv yetmaydi.

**Quruq uchlar ichida soni eng kichigi keyingi bo'lib ho'l bo'ladi va uning soni boshqa kamaymaydi.**

### Deykstra algoritmi

Bu usul **Deykstra algoritmi (Dijkstra's algorithm)** deyiladi. Uch yonidagi son — `dist[v]`. Ho'l bo'lgan uch **yakunlangan (finalized)** deyiladi: uning masofasi aniq.

1. `dist[s] = 0`, qolgan uchlarda juda katta `INF` — "hali yo'l topilmagan".
2. Yakunlanmagan uchlar ichidan `dist` qiymati eng kichik `v` ni olamiz. U yakunlandi.
3. `v` dan chiqqan har bir qirrani ko'ramiz: qo'shnisi `to`, vazni `w`. `dist[v] + w < dist[to]` bo'lsa, `dist[to]` ga shu kichik sonni yozamiz.
4. Yetib boriladigan uchlar tugaguncha 2-qadamga qaytamiz.

3-qadamdagi yangilash **relaksatsiya (relaxation)** deyiladi. Masalan, 3–2 qirrasi `dist[2]` ni 7 dan 5 ga tushirdi.

### Eng kichigini tez topish

2-qadamda har safar hamma uchni ko'rsak, $n^2=4\cdot10^{10}$ ta tekshiruv chiqadi. Buning o'rniga "Topologik saralash" darsidagi ustuvor navbatni olamiz. Unga (masofa, uch) juftliklarini qo'yamiz, tepada eng kichik masofa turadi:

| № | Olindi | Navbatda qoldi |
|---|---|---|
| 1 | $(0,1)$ | $(2,3)$ $(7,2)$ |
| 2 | $(2,3)$ | $(5,2)$ $(7,2)$ $(10,5)$ |
| 3 | $(5,2)$ | $(6,4)$ $(7,2)$ $(10,5)$ |
| 4 | $(6,4)$ | $(7,2)$ $(8,5)$ $(10,5)$ $(12,6)$ |
| 5 | $(7,2)$ | $(8,5)$ $(10,5)$ $(12,6)$ |

2-qadamda 2 ga yaxshiroq yo'l topildi, lekin eski $(7,2)$ navbatda qolib ketdi. Bunday juftlik **eskirgan yozuv (stale entry)** deyiladi. Uni navbat ichidan qidirmaymiz. 5-qadamda u o'zi tepaga chiqadi: 7 hozirgi `dist[2] = 5` ga teng emas, demak tashlab yuboramiz. Bu usul — **dangasa o'chirish (lazy deletion)**.

> [!NOTE]
> To'xtang va o'ylang: eskirgan yozuvni tashlamasdan, uning qo'shnilarini yana ko'rib chiqsak, javob buziladimi?

<details>
<summary>Javobni ko'rish</summary>

Javob buzilmaydi: hisob `dist[v]` bilan qilinadi va hech narsa kamaymaydi. Lekin vaqt ketadi. Biz bitta uchga 50 000 marta yangi yo'l topiladigan va uning 150 000 ta qo'shnisi bor graf tuzdik. Tekshiruv bilan dastur 0,01 soniya, tekshiruvsiz 5 soniyadan ko'p ishladi.

</details>

Demak, eskirgan yozuvni tashlash to'g'rilik uchun emas, tezlik uchun kerak.

### Nega bu to'g'ri?

Algoritm davomida bitta narsa doim to'g'ri: **yakunlangan uchning `dist` qiymati — haqiqiy masofa.** 2-qadamni olaylik: 3 da 2, 2 da 7 turibdi. 3 ga boshqa yo'l avval 2-uchdan o'tishi kerak, unga yetishning o'zi esa 7 daqiqa. Vaznlar manfiy emas, yo'lning qolgan qismi bu sonni kamaytira olmaydi. Demak, 2 dan qisqa yo'l yo'q.

<details>
<summary>To'liq isbot</summary>

`dist[v]` doim haqiqiy bir yo'lning uzunligi yoki `INF`, demak u masofadan kichik emas.

Yakunlanganda `dist` qiymati masofadan katta bo'lgan birinchi uch $v$ bo'lsin. $s$ dan $v$ ga eng qisqa yo'lni olamiz. Undagi birinchi yakunlanmagan uch $y$, undan oldingisi $x$ bo'lsin. $x$ to'g'ri yakunlangan va $x$–$y$ qirrasi relaksatsiya qilingan. Eng qisqa yo'lning boshi ham eng qisqa, demak `dist[y]` — $y$ gacha haqiqiy masofa.

Vaznlar manfiy emas, shuning uchun $y$ gacha masofa $v$ gacha masofadan katta emas. U esa `dist[v]` dan kichik. Demak, `dist[y]` < `dist[v]` va algoritm $v$ ni emas, $y$ ni olishi kerak edi — ziddiyat.

</details>

> [!IMPORTANT]
> Deykstra algoritmi faqat vaznlar manfiy bo'lmaganda ishlaydi. Isbot aynan shunga tayanadi.

## Amalga oshirish

Navbatdagi juftliklar kodda — `pq`, tepadagi juftlik — `{d, v}`. `parent[to]` BFS darsidagidek `to` ga qaysi uchdan kelganimizni eslaydi.

> [!NOTE] C++ eslatma: juftlikli `priority_queue`
> "Topologik saralash" darsidagi `greater<int>` tepaga eng kichik sonni chiqarar edi. Endi `int` o'rnida `pair<long long, int>` turadi. Juftliklar avval birinchi elementi bo'yicha solishtiriladi, shuning uchun masofa birinchi yoziladi. Qavs ichidagi uch qism: element turi, uni saqlaydigan `vector` va solishtirish usuli.

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;  // "hali yetib borilmagan" belgisi

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);  // {qo'shni, vazn}
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    int s, t;
    cin >> s >> t;

    vector<long long> dist(n + 1, INF);
    vector<int> parent(n + 1, 0);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>,
                   greater<pair<long long, int>>> pq;  // {masofa, uch}
    dist[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [d, v] = pq.top();
        pq.pop();
        if (d != dist[v]) continue;  // eskirgan yozuv
        for (auto [to, w] : adj[v]) {
            if (dist[v] + w < dist[to]) {  // relaksatsiya
                dist[to] = dist[v] + w;
                parent[to] = v;
                pq.push({dist[to], to});
            }
        }
    }

    for (int v = 1; v <= n; v++)
        cout << (dist[v] == INF ? -1 : dist[v]) << (v == n ? '\n' : ' ');

    if (dist[t] == INF) {
        cout << -1 << '\n';
        return 0;
    }
    vector<int> path;
    for (int v = t; v != 0; v = parent[v]) path.push_back(v);
    reverse(path.begin(), path.end());
    for (int v : path) cout << v << ' ';
    cout << '\n';

    return 0;
}
```

- `parent[v] = 0` — otasi yo'q. Yo'l $t$ dan orqaga yig'iladi, shuning uchun `reverse` kerak.
- Masofa $2\cdot10^5\cdot10^9=2\cdot10^{14}$ ga yaqinlashishi mumkin, shuning uchun `long long`. Vaznning o'zi `int` ga sig'adi.
- `INF` har qanday haqiqiy masofadan katta. Unga vazn qo'shilsa ham, `long long` to'lib ketmaydi.

## Misol

Endi $n=5$, qirralar `1 2 6`, `1 3 1`, `3 2 2`, `2 4 0`, $s=1$, $t=5$. Bu yerda vazni 0 bo'lgan qirra ham, ajralib qolgan 5-uch ham bor. "Harakat" ustunida navbatga qo'yilgan juftliklar:

| № | `d` | `v` | $\mathtt{dist[v]}$ | Harakat |
|---|---|---|---|---|
| 1 | $0$ | $1$ | $0$ | $(6,2)$ $(1,3)$ |
| 2 | $1$ | $3$ | $1$ | $(3,2)$ |
| 3 | $3$ | $2$ | $3$ | $(3,4)$ |
| 4 | ? | ? | ? | ? |
| 5 | ? | ? | ? | ? |

2-qadamda 1–3 qirrasi orqaga ham ko'riladi: $1+1<0$ emas, shuning uchun hech narsa o'zgarmaydi.

Oxirgi ikki qadamni o'zingiz to'ldiring. Bittasida eskirgan yozuv chiqadi. Dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | `d` | `v` | $\mathtt{dist[v]}$ | Harakat |
|---|---|---|---|---|
| 4 | $3$ | $4$ | $3$ | — |
| 5 | $6$ | $2$ | $3$ | eskirgan |

Birinchi qatorda `0 3 1 3 -1`, ikkinchisida `-1`: 5 ga yo'l yo'q.

</details>

## Murakkablik

Har bir uch bir marta yakunlanadi, demak har bir qirra ko'pi bilan ikki marta ko'riladi. Navbatga ko'pi bilan $2m+1$ ta juftlik tushadi. Har bir `push` yoki `pop` $O(\log n)$ vaqt oladi.

Umumiy vaqt **$O((n+m)\log n)$**. Eng katta cheklovda bu taxminan $4\cdot10^5\cdot18=7{,}2\cdot10^6$ amal. BFS uchun bo'laklash $2\cdot10^{14}$ ta uch talab qilardi. Biz tasodifiy eng katta testda o'lchadik: 0,1 soniyadan kam.

Xotira **$O(n+m)$**, o'sha testda 17 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `s`, `adj`, `dist`, `pq` va `INF` asosiy dasturdagidek tayyor.

### Bir nechta manba

"Shaharda bir nechta kasalxona bor. Har bir chorrahadan eng yaqin kasalxonagacha masofani toping."

Ko'p manbali BFS dagi kabi, suvni hamma kasalxonalarga birdaniga quyamiz:

```cpp
for (int x : src) {  // src — kasalxonalar ro'yxati
    dist[x] = 0;
    pq.push({0, x});
}
// Keyin asosiy dasturdagi while sikli o'zgarishsiz
```

Namunada kasalxonalar 1 va 6 da bo'lsa, masofalar `0 5 2 5 3 0 -1`.

### Eng qisqa yo'lda yotgan ko'chalar

"Qaysi ko'chalar $s$ dan $t$ gacha biror eng qisqa yo'lda yotadi?"

Bu yerda Deykstra — yechimning bir qadami. Uni ikki marta ishlatamiz: `ds` — $s$ dan, `dt` — $t$ dan masofalar. Ko'cha orqali eng qisqa yo'l uch bo'lakdan iborat: $s$ dan $u$ gacha, ko'chaning o'zi, $v$ dan $t$ gacha.

```cpp
// t ga yetib bo'ladi: ds[t] != INF
bool on = ds[u] + w + dt[v] == ds[t] ||
          ds[v] + w + dt[u] == ds[t];  // ko'cha ikki tomonlama
```

Namunada 1–2 ko'chasi uchun $0+7+6=13$, bu 11 dan katta. Demak, u bunday yo'lda yotmaydi.

### Zich graf: $O(n^2)$

"$n\le3000$ ta shahar, deyarli har ikkitasi yo'l bilan tutashgan."

Unda $m\approx4{,}5\cdot10^6$ va navbat kattalashib ketadi. Eng kichik `dist` ni oddiy sikl bilan qidirish soddaroq. `g[v][to]` — "Graflar va ularni saqlash" darsidagi matritsa, unda vazn turadi, qirra bo'lmasa $-1$:

```cpp
vector<char> done(n + 1, 0);  // done[v] = 1 — yakunlangan
dist[s] = 0;
for (int it = 0; it < n; it++) {
    int v = 0;
    for (int u = 1; u <= n; u++)
        if (!done[u] && (v == 0 || dist[u] < dist[v])) v = u;
    if (dist[v] == INF) break;  // qolganlariga yo'l yo'q
    done[v] = 1;
    for (int to = 1; to <= n; to++)
        if (g[v][to] != -1)
            dist[to] = min(dist[to], dist[v] + g[v][to]);
}
```

Jami $2n^2=1{,}8\cdot10^7$ ta tekshiruv.

## Ko'p uchraydigan xatolar

### `greater` ni unutish

`priority_queue<pair<long long, int>> pq` tepada eng *katta* masofani saqlaydi. Javob to'g'ri chiqadi, lekin uchlar qayta-qayta ishlanadi. Biz 41 ta uch va 60 ta qirrali graf tuzdik: uchlar 41 marta o'rniga $3\,145\,726$ marta ishlandi. Tuzatish: `greater` ni qo'shing.

### `INF` ni kichik olish

`INF = 1e9` haqiqiy masofadan kichik yoki unga teng bo'lib qolishi mumkin. Qarshi misol: $n=2$, bitta `1 2 1000000000` qirrasi, $s=1$. `dist[2]` ga $10^9$ yozilmaydi va javob $-1$ chiqadi. Tuzatish: `INF = 1e18`, turi `long long`.

### `<` o'rniga `<=` yozish

`dist[v] + w <= dist[to]` bo'lsa, vazni 0 bo'lgan qirraning ikki uchi bir-birini cheksiz navbatga qo'yadi. Qarshi misol: `1 2 0` — dastur to'xtamaydi. Tuzatish: faqat `<`.

### Manfiy vaznda ishlatish

> [!WARNING]
> Qarshi misol: bir tomonlama yo'llar $1\to2$ (4), $1\to3$ (5), $3\to2$ ($-3$), $2\to4$ (2). $O(n^2)$ variant 2 ni 4 bilan yakunlaydi, holbuki 3 orqali $5-3=2$. Oxirida 4-uchga 4 o'rniga 6 chiqadi. Ikki tomonlama manfiy ko'chada esa asosiy dastur to'xtamaydi: `1 2 -1` ni sinab ko'ring. Tuzatish: keyingi darsdagi algoritm.

## Xulosa

- Deykstra har safar `dist` qiymati eng kichik yakunlanmagan uchni oladi va uning qirralarini relaksatsiya qiladi.
- Vaznlar manfiy bo'lmasa, olingan uchning masofasi aniq.
- Navbatda `{masofa, uch}` turadi, eskirgan yozuv `d != dist[v]` bilan tashlanadi.
- Vaqt $O((n+m)\log n)$, masofa `long long`, `INF = 1e18`.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "eng tez", "eng arzon", har bir yo'lning narxi har xil | Deykstra, yo'l kerak bo'lsa `parent` |
| "eng yaqin … gacha masofa", manbalar ko'p | hamma manbalar 0 bilan navbatda |
| "shu ko'cha orqali eng qisqa yo'l" | $s$ dan va $t$ dan ikkita Deykstra |
| $n\le3000$, deyarli hamma juftlik tutashgan | navbatsiz $O(n^2)$ variant |
| $n,m\le2\cdot10^5$, vaznlar $10^9$ gacha | qirrani bo'laklash sig'maydi, navbatli Deykstra |

**Ishlamaydi:** manfiy vazn bo'lsa. Olingan uchga keyin arzonroq yo'l topilishi mumkin va "yakunlangan" degan gap buziladi.

**Adashtirmang:** hamma vaznlar bir xil bo'lsa, BFS yetadi, vaznlar 0 va 1 bo'lsa — 0-1 BFS. Ikkalasi ham tezroq: $O(n+m)$.

Keyingi darsda manfiy vaznlar bilan ham ishlaydigan Bellman–Ford algoritmini o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Deykstra algoritmi | Dijkstra's algorithm | Manfiy bo'lmagan vaznli grafda bitta uchdan eng qisqa yo'llarni topish usuli. |
| Relaksatsiya | Relaxation | Qirra orqali qisqaroq yo'l chiqsa, `dist[to]` ni kamaytirish. |
| Yakunlangan uch | Finalized vertex | Masofasi aniq topilgan, boshqa o'zgarmaydigan uch. |
| Eskirgan yozuv | Stale entry | Navbatda qolib ketgan, masofasi `dist` ga teng bo'lmagan juftlik. |
| Dangasa o'chirish | Lazy deletion | Eskirgan juftlikni darhol emas, navbat tepasiga chiqqanda tashlash. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: namunada 2–3 ko'chasining vazni 3 emas, 6 bo'lsa, masofalar qanday o'zgaradi?
2. Xato qayerda? Navbatga `{to, dist[to]}` tartibida juftlik qo'yilgan.
3. Bu yerda shu usul ishlaydimi? "Ba'zi ko'chalardan o'tgan haydovchiga pul beriladi, eng foydali yo'lni toping."
4. Manfiy vazndan qutulish uchun hamma vaznga bir xil katta son qo'shsak bo'ladimi? $1\to2$ (4), $1\to3$ (5), $3\to2$ ($-3$) grafida 3 ni qo'shib ko'ring.

<details>
<summary>Javoblarni ko'rish</summary>

1. `0 7 2 8 10 13 -1`. Endi 2 ga to'g'ri ko'cha qisqaroq.
2. Juftliklar uch raqami bo'yicha tartiblanadi, tepada eng kichik masofa turmaydi. Uchlar yakunlanmasdan olinadi va qayta-qayta ishlanadi.
3. Yo'q. To'langan pul — manfiy narx, unda "yakunlangan" degan kafolat yo'q.
4. Yo'q. Vaznlar 7, 8 va 0 bo'ladi, 2 ga $1\to2$ (7) tanlanadi. Aslida esa $1\to3\to2$ arzonroq: 4 emas, 2. Qirrasi ko'p yo'lga ko'proq son qo'shilib qoldi.

</details>
