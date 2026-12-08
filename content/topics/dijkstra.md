---
summary: "Manfiy bo'lmagan vaznli grafda eng qisqa yo'llar: ustuvor navbat, eskirgan yozuvlar, isbot va yo'lni tiklash."
prerequisites: [bfs]
---

## Kirish

Taksi haydovchisining navigatori har bir ko'chani bosib o'tish necha daqiqa olishini biladi: keng shosse 2 daqiqa, tirband tor ko'cha 8 daqiqa. Eng kam chorrahadan o'tadigan yo'l har doim eng tezi emas: ba'zan tirbandlikni aylanib o'tish arzonroq. "Kenglik bo'yicha qidiruv (BFS)" darsidagi BFS qirralar sonini kamaytirardi, endi esa qirralar vaznlari yig'indisini kamaytirish kerak. Bu darsda shu masalani yechadigan Deykstra algoritmini, uni ustuvor navbat bilan tez yozishni, nega to'g'ri ishlashini va manfiy vaznlarda nega buzilishini o'rganasiz.

## Muammo

Shaharda $n$ ta chorraha va $m$ ta ikki tomonlama ko'cha bor: ko'cha $u$ va $v$ ni tutashtiradi, uni bosib o'tish $w$ daqiqa oladi — "Graflar va ularni saqlash" darsidagi vaznli graf. Endi yo'lning uzunligi — undagi qirralar vaznlari yig'indisi; masofa avvalgidek eng qisqa yo'l uzunligi, $s$ dan $v$ gacha masofani $\delta(v)$ deb belgilaymiz. $s$ dan har bir chorrahagacha masofani va $s$ dan $t$ gacha eng qisqa yo'llardan birini toping.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$, $v$, $w$; oxirgi qatorda $s$ va $t$.
- **Chiqish:** birinchi qatorda $n$ ta son $\delta(1),\dots,\delta(n)$, yetib bo'lmaydigan uch uchun $-1$; ikkinchi qatorda $s$ dan $t$ gacha eng qisqa yo'ldagi uchlar yoki, $t$ ga yetib bo'lmasa, $-1$.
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

1 dan 6 ga eng kam qirrali yo'llar uchta qirradan iborat: 1–2–4–6 ning uzunligi $7+1+6=14$, 1–3–5–6 niki esa $2+8+3=13$. BFS shulardan birini topadi. Eng qisqa yo'l esa beshta qirrali 1–3–2–4–5–6: $2+3+1+2+3=11$. 7-chorrahaga birorta ko'cha kelmaydi.

BFS ni moslashning sodda yo'li — $w$ vaznli qirrani $w$ ta birlik qirradan iborat zanjirga aylantirish. Shunda yo'l uzunligi qirralar soniga teng bo'ladi va BFS ishlaydi. Lekin yangi uchlar soni vaznlar yig'indisicha: $2\cdot10^5\cdot10^9=2\cdot10^{14}$ — na vaqtga, na xotiraga sig'adi. Barcha yo'llarni "Backtracking" darsidagidek sanash esa eksponensial.

## G'oya

### Suv quvurlar bo'ylab oqadi

BFS darsidagi suvni eslang. Endi har bir qirra — uzunligi $w$ bo'lgan quvur, suv unda bir daqiqada bir birlik oqadi. Suv barcha yo'llar bo'ylab bir vaqtda tarqaladi va $v$ ga aynan $\delta(v)$ daqiqada yetib keladi. Qirralarni bo'laklash bu oqimni daqiqama-daqiqa kuzatish edi, holbuki muhim voqealar — suvning haqiqiy uchga yetishi — atigi $n$ ta.

Qaysi uch navbatdagi bo'lib ho'llanadi? Quruq $v$ ga suv ho'l $u$ dan $\delta(u)+w$ daqiqada keladi; bunday sonlarning eng kichigini `dist[v]` deb saqlaymiz. `dist` qiymati eng kichik quruq uch navbatdagi bo'lib ho'llanadi: suv unga boshqa quruq uch orqali kelsa, avval o'sha uch ho'llanishi kerak, uning `dist` qiymati esa kichik emas.

### Algoritm

1. `dist[s] = 0`, qolgan uchlarda `dist[v] = INF` — "hali yo'l topilmagan".
2. Hali yakunlanmagan uchlar ichidan `dist` qiymati eng kichik $v$ ni olamiz va uni **yakunlangan (finalized)** deb belgilaymiz: endi `dist[v]` $=\delta(v)$.
3. $v$ ning har bir qo'shnisi `to` uchun (qirra vazni $w$): `dist[v] + w < dist[to]` bo'lsa, `dist[to] = dist[v] + w` va `parent[to] = v`.
4. `dist` qiymati INF bo'lmagan yakunlanmagan uch qolmaguncha 2-qadamga qaytamiz.

3-qadamdagi amal **relaksatsiya (relaxation)** deyiladi: `to` gacha yangi yo'lni — $v$ gacha eng qisqa yo'l va $v$–`to` qirrasini — sinab ko'ramiz va u qisqaroq bo'lsa, bahoni yangilaymiz. Butun algoritm **Deykstra algoritmi (Dijkstra's algorithm)** deyiladi.

### Ustuvor navbat va eskirgan yozuvlar

2-qadamdagi minimumni har safar $n$ ta uch ichidan izlash $O(n^2)$ vaqt oladi ("Variantlar"ga qarang). Tezroq usul — "Topologik saralash" darsida ko'rgan ustuvor navbat: `push` va `pop` amallari $O(\log k)$ da, `top` esa $O(1)$ da bajariladi, $k$ — elementlar soni. `priority_queue` tepada odatda eng katta elementni, `greater<...>` bilan esa eng kichigini saqlaydi. Unga `{dist[v], v}` juftliklarini qo'yamiz: juftliklar avval birinchi element bo'yicha solishtiriladi, demak tepada masofasi eng kichigi turadi.

`dist[to]` kamayganda navbatdagi eski juftlikni o'zgartirib bo'lmaydi, shuning uchun yangi `{dist[to], to}` juftligini qo'shamiz. Eski juftlik **eskirgan yozuv (stale entry)** bo'lib qoladi: navbatdan chiqqanda undagi son `dist` dan katta bo'ladi va biz uni `if (d != dist[v]) continue;` bilan tashlab yuboramiz. Bu usul **dangasa o'chirish (lazy deletion)** deyiladi. Har bir qo'shish `dist` ni qat'iy kamaytiradi, shuning uchun uch `d == dist[v]` bilan faqat bir marta chiqadi — o'shanda u yakunlanadi.

> [!NOTE]
> To'xtang va o'ylang: `if (d != dist[v]) continue;` qatorini olib tashlasak, javob o'zgaradimi?

Javob o'zgarmaydi: eskirgan juftlik chiqqanda relaksatsiya joriy `dist[v]` bilan qilinadi va hech narsani yaxshilamaydi. Lekin $v$ ning ro'yxati har bir eskirgan juftlik uchun qayta ko'riladi. Biz shunday graf tuzdik: markaziy uchga $50\,000$ marta tobora qisqaroq yo'l topiladi, uning o'zi esa $10^5$ ta qo'shniga ega. Tekshiruv bilan dastur $3\cdot10^5$ ta qirrani ko'rib, 0,05 soniyada ishladi, tekshiruvsiz — $5\cdot10^9$ ta qirrani ko'rib, 3,6 soniyada.

### Nega bu to'g'ri?

O'zgarmas shart: `dist[v]` yo INF, yo $s$ dan $v$ ga haqiqiy biror yo'lning uzunligi, chunki relaksatsiya yo'lga bitta qirra qo'shadi. Demak, doim `dist[v]` $\ge\delta(v)$.

Endi uch yakunlanganda `dist[v]` $=\delta(v)$ ekanini isbotlaymiz. Faraz qilaylik, $v$ — bu shart buzilgan birinchi yakunlangan uch: `dist[v]` $>\delta(v)$. $s$ dan $v$ ga eng qisqa yo'lni olamiz va $v$ navbatdan olinayotgan paytga qaraymiz. $s$ allaqachon yakunlangan, $v$ esa hali yo'q, demak yo'lda birinchi yakunlanmagan uch $y$ bor, undan oldingisi $x$ esa yakunlangan. $v$ ning tanlanishiga ko'ra `dist[x]` $=\delta(x)$. $x$ yakunlanganda $x$–$y$ qirrasi relaksatsiya qilingan, shuning uchun `dist[y]` $\le\delta(x)+w(x,y)=\delta(y)$: eng qisqa yo'lning boshlang'ich qismi ham eng qisqa. $y=v$ bo'lsa, bu darhol farazga zid. Aks holda yo'lning $y$ dan $v$ gacha qismi manfiy emas, ya'ni $\delta(y)\le\delta(v)<$ `dist[v]`. Unda $y$ ning navbatdagi juftligi $v$ nikidan kichik va undan oldin chiqishi kerak edi — yana zid.

### Manfiy vaznlar nega buzadi?

Yo'naltirilgan grafni olaylik (kodda faqat `adj[u].push_back({v, w})` qoladi): $1\to2$ (4), $1\to3$ (5), $3\to2$ ($-3$), $2\to4$ (2). Deykstra 1 dan keyin 2 ni `dist` $=4$ bilan yakunlaydi, holbuki $\delta(2)=5-3=2$. Isbotdagi $\delta(y)\le\delta(v)$ buzildi: 2 ga eng qisqa yo'lning boshlang'ich qismi (3 gacha, uzunligi 5) butun yo'ldan (2) uzun.

Bizning kod 3 ni olganda `dist[2]` ni 2 ga tushiradi, 2 va 4 ni qayta ishlaydi va bu yerda to'g'ri javob beradi. Lekin "har bir uch bir marta" kafolati yo'qoldi: biz tuzgan 41 uchli, 60 qirrali grafda uchlar jami $3\,145\,726$ marta qayta ishlandi, har 2 ta yangi uch bu sonni deyarli ikki baravar oshiradi. Yakunlangan uchni `visited` bilan belgilaydigan variant esa 4-uchga 4 o'rniga 6 chiqaradi. Yo'naltirilmagan grafda manfiy qirra ustida borib-qaytgan sari yo'l qisqaradi: eng qisqa yo'l mavjud emas, kod esa to'xtamaydi.

> [!IMPORTANT]
> Deykstra algoritmi faqat manfiy bo'lmagan vaznlar uchun to'g'ri va tez. Manfiy vaznli graflar uchun keyingi darsdagi algoritm kerak.

## Amalga oshirish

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
    // {masofa, uch} juftliklari; greater — tepada eng kichik masofa turadi.
    priority_queue<pair<long long, int>, vector<pair<long long, int>>,
                   greater<pair<long long, int>>> pq;
    dist[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [d, v] = pq.top();
        pq.pop();
        if (d != dist[v]) continue;  // eskirgan yozuv: v ga arzonroq yo'l topilgan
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
    for (int i = 0; i < (int)path.size(); i++)
        cout << path[i] << (i + 1 == (int)path.size() ? '\n' : ' ');

    return 0;
}
```

- Uchlar 1-indeksli, `adj[v]` — "Graflar va ularni saqlash" darsidagi `{qo'shni, vazn}` ro'yxati. `parent` va yo'lni tiklash BFS darsidagidek: `parent[v] = 0` — otasi yo'q.
- Masofa $(n-1)\cdot10^9\approx2\cdot10^{14}$ gacha yetadi, `int` esa $2{,}1\cdot10^9$ gacha sig'adi — shuning uchun `dist` va juftlikdagi masofa `long long`. Vaznlarning o'zi `int` ga sig'adi.
- `INF = 1e18` har qanday haqiqiy masofadan katta, unga vazn qo'shilsa ham ($10^{18}+10^9$) `long long` chegarasi ($9{,}2\cdot10^{18}$) uzoqda. BFS dagi $-1$ o'rniga INF qulay: yetilmagan uch relaksatsiya shartida o'z-o'zidan to'g'ri ishlaydi, $-1$ esa faqat chiqarishda paydo bo'ladi.

## Misol

Navbatdagi juftliklarni (masofa, uch) ko'rinishida yozamiz. Har bir qadamda tepadagi juftlik olinadi:

| Qadam | Olindi | Nima bo'ldi | Navbat (keyin) |
|---|---|---|---|
| 1 | (0, 1) | `dist[2]` = 7, `dist[3]` = 2 | (2,3), (7,2) |
| 2 | (2, 3) | `dist[2]` = 5 (7 edi), `dist[5]` = 10 | (5,2), (7,2), (10,5) |
| 3 | (5, 2) | `dist[4]` = 6 | (6,4), (7,2), (10,5) |
| 4 | (6, 4) | `dist[5]` = 8 (10 edi), `dist[6]` = 12 | (7,2), (8,5), (10,5), (12,6) |
| 5 | (7, 2) | eskirgan: $7\ne5$ | (8,5), (10,5), (12,6) |
| 6 | (8, 5) | `dist[6]` = 11 (12 edi) | (10,5), (11,6), (12,6) |
| 7 | (10, 5) | eskirgan: $10\ne8$ | (11,6), (12,6) |
| 8 | (11, 6) | hech narsa yaxshilanmadi | (12,6) |
| 9 | (12, 6) | eskirgan: $12\ne11$ | bo'sh |

Navbatga jami 9 ta juftlik qo'shildi, 3 tasi eskirgan bo'lib chiqdi. Uchlar 1, 3, 2, 4, 5, 6 tartibida yakunlandi — masofalari 0, 2, 5, 6, 8, 11 o'sish tartibida, xuddi suv yetib kelgandek.

| $v$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| `dist[v]` | 0 | 5 | 2 | 6 | 8 | 11 | INF |
| `parent[v]` | 0 | 3 | 1 | 2 | 4 | 5 | 0 |

Otalar zanjiri: $6\to5\to4\to2\to3\to1$, teskari o'girilgach `1 3 2 4 5 6`. 7-uch uchun INF chiqarishda $-1$ ga aylanadi.

## Murakkablik

Har bir uch ko'pi bilan bir marta qayta ishlanadi, demak har bir ro'yxat bir marta ko'riladi: jami $2m$ ta relaksatsiya urinishi. Har bir muvaffaqiyatli relaksatsiya navbatga bitta juftlik qo'shadi, shuning uchun navbatdan ko'pi bilan $2m+1$ ta juftlik o'tadi. Bitta `push` yoki `pop` $O(\log m)$, $m\le n^2$ bo'lgani uchun esa $\log m\le2\log n$. Vaqt **$O((n+m)\log n)$**: $n=m=2\cdot10^5$ da taxminan $4\cdot10^5\cdot17{,}6\approx7\cdot10^6$ amal. Biz o'lchaganimizda tasodifiy eng katta testda dastur taxminan 0,1 soniya ishladi.

Xotira **$O(n+m)$**: ro'yxatlarda $4\cdot10^5$ ta `{int, int}` juftlik (3,2 MB), navbatda eng ko'pi bilan $4\cdot10^5+1$ ta 16 baytli juftlik (6,4 MB), `dist` 1,6 MB, `parent` 0,8 MB. O'lchovda jami 18 MB atrofida chiqdi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `s`, `t`, `adj`, `dist`, `parent`, `pq`, `INF` asosiy dasturdagidek e'lon qilingan deb hisoblaymiz.

### Zich graf: $O(n^2)$ variant

Deyarli har ikki uch tutashgan bo'lsa, $m\approx n^2/2$. $n=3000$ da $m\approx4{,}5\cdot10^6$ va $(n+m)\log_2n\approx5\cdot10^7$, ro'yxat va navbat esa ko'p xotira oladi. Bunday grafni qo'shnilik matritsasida saqlab, minimumni oddiy sikl bilan izlash qulayroq:

```cpp
// g[u][v] — u–v qirraning eng kichik vazni, qirra bo'lmasa -1
vector<char> done(n + 1, 0);  // done[v] = 1 — v yakunlangan
dist[s] = 0;
for (int it = 0; it < n; it++) {
    int v = 0;  // yakunlanmaganlar ichida dist eng kichik bo'lgan uch
    for (int u = 1; u <= n; u++)
        if (!done[u] && (v == 0 || dist[u] < dist[v])) v = u;
    if (dist[v] == INF) break;  // qolgan uchlarga yetib bo'lmaydi
    done[v] = 1;
    for (int to = 1; to <= n; to++) {
        if (g[v][to] != -1 && dist[v] + g[v][to] < dist[to]) {
            dist[to] = dist[v] + g[v][to];
            parent[to] = v;
        }
    }
}
```

Har bir iteratsiya $O(n)$, jami **$O(n^2)$**: $n=3000$ da ikki ichki sikl birgalikda $2n^2=1{,}8\cdot10^7$ qadam qiladi, `int` matritsa 36 MB oladi. Karrali qirralardan matritsaga eng kichik vazn yoziladi.

### Bir nechta manba

Shaharda bir nechta kasalxona bor; har bir chorrahadan eng yaqin kasalxonagacha masofani toping. BFS darsidagi ko'p manbali BFS kabi, barcha manbalarni boshidanoq 0 masofa bilan navbatga qo'yamiz:

```cpp
for (int x : src) {  // src — manbalar ro'yxati
    dist[x] = 0;
    pq.push({0, x});
}
// so'ng asosiy koddagi while sikli o'zgarishsiz
```

Bu barcha manbalarga 0 vaznli qirralar bilan tutashgan bitta xayoliy uchdan Deykstra bilan bir xil, shuning uchun isbot o'z kuchida. Namunada manbalar 1 va 6 bo'lsa, masofalar `0 5 2 5 3 0 -1`. Vaqt yana $O((n+m)\log n)$.

## Ko'p uchraydigan xatolar

### Navbat tartibini adashtirish

`greater` siz `priority_queue` tepada eng katta masofani saqlaydi, `{v, dist}` tartibidagi juftliklar esa uch raqami bo'yicha saralanadi. Ikkala holda ham uchlar yakunlanmasdan olinib, qayta-qayta ishlanadi: kichik testlarda javob to'g'ri, katta testda esa dastur qotadi. Biz tuzgan $100\,001$ uchli, $199\,999$ qirrali grafda `greater` bilan 0,07 soniya, usiz bir daqiqada ham tugamadi.

### Masofani `int` da saqlash

Bitta yo'l $2\cdot10^5$ ta qirradan iborat bo'lishi mumkin, har biri $10^9$ gacha — jami $2\cdot10^{14}$. `int` da yig'indi to'lib ketadi va manfiy son eng kichik deb tanlanadi. `dist`, juftlikdagi masofa va `dist[v] + w` hisobi `long long` da bo'lsin.

### Relaksatsiyada `<=` yozish

Tenglikda ham juftlik qo'shilsa, bitta uchning bir xil sonli ikki juftligi paydo bo'ladi va ikkalasi ham tekshiruvdan o'tadi. 0 vaznli qirra bo'lsa, ahvol yomonroq: $u$ va $v$ bir-birini cheksiz "yaxshilaydi" va dastur to'xtamaydi.

> [!WARNING]
> INF ni o'ylab tanlang. `INF = 1e9` juda kichik: haqiqiy masofa $2\cdot10^{14}$ gacha yetadi va yetib boriladigan uch "yetilmagan" bo'lib ko'rinadi. `LLONG_MAX` esa xavfli: $O(n^2)$ variantda `break` qatori unutilsa, `dist[v] + g[v][to]` to'lib ketadi va manfiy son hosil bo'ladi. $10^{18}$ ikkala talabga ham javob beradi.

## Xulosa

- Deykstra algoritmi har qadamda `dist` qiymati eng kichik yakunlanmagan uchni oladi va uning qirralarini relaksatsiya qiladi: `dist[to] = min(dist[to], dist[v] + w)`.
- Manfiy bo'lmagan vaznlarda olingan uch yakunlangan: `dist[v]` $=\delta(v)$. Isbot $\delta(y)\le\delta(v)$ ga, ya'ni vaznlar manfiy emasligiga tayanadi.
- `priority_queue` + `greater` + `{dist, v}` juftliklari; eskirgan juftliklar `d != dist[v]` bilan tashlanadi. Vaqt $O((n+m)\log n)$, zich grafda $O(n^2)$ variant.
- Masofalar `long long`, `INF = 1e18`; yo'l `parent` bo'ylab $t$ dan orqaga yurib tiklanadi.
- Manfiy vaznlarda algoritm noto'g'ri yoki juda sekin ishlaydi, yo'naltirilmagan grafda esa umuman to'xtamaydi.

**Qachon kerak?** "Eng arzon", "eng tez", "eng kam xarajat bilan" yetib borish so'ralsa va har bir qadamning narxi har xil, lekin manfiy bo'lmasa. Keyingi darsda manfiy vaznlar bilan ishlaydigan va manfiy sikllarni topadigan Bellman–Ford algoritmini o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Deykstra algoritmi | Dijkstra's algorithm | Manfiy bo'lmagan vaznli grafda bitta manbadan eng qisqa yo'llarni topish usuli. |
| Relaksatsiya | Relaxation | `dist[v] + w < dist[to]` bo'lsa, `dist[to]` ni yangilash. |
| Yakunlangan uch | Finalized vertex | Masofasi aniq topilgan, boshqa o'zgarmaydigan uch. |
| Eskirgan yozuv | Stale entry | Navbatda qolib ketgan, masofasi endi `dist` ga teng bo'lmagan juftlik. |
| Dangasa o'chirish | Lazy deletion | Eskirgan juftlikni darhol emas, navbatdan chiqqanda tashlash usuli. |

### O'zingizni tekshiring

1. Namunada 2–3 ko'chaning vazni 3 emas, 6 bo'lsa, dastur nima chiqaradi?
2. Barcha vaznlar bir xil, $c>0$ ga teng. Deykstra topgan masofalar BFS masofalari bilan qanday bog'langan? Qaysi algoritm tezroq?
3. Isbotning qaysi joyida vaznlar manfiy emasligi kerak bo'ldi? 0 vaznli qirralar xalaqit beradimi?
4. $n=3000$ uchli grafda deyarli har ikki uch tutashgan. Ustuvor navbatli va $O(n^2)$ variantlar taxminan nechtadan amal bajaradi?
5. Manfiy vaznlardan qutulish uchun barcha vaznlarga bir xil katta son $C$ qo'shsak bo'ladimi? $1\to2$ (4), $1\to3$ (5), $3\to2$ ($-3$) grafida tekshiring.

<details>
<summary>Javoblarni ko'rish</summary>

1. `0 7 2 8 10 13 -1` va `1 3 5 6`. Endi 2 ga to'g'ri yo'l (7) arzonroq. 6 gacha uzunligi 13 bo'lgan ikki yo'l bor, `1 2 4 5 6` ham to'g'ri javob.
2. Deykstra masofasi BFS masofasidan $c$ baravar katta: $k$ ta qirrali yo'l uzunligi $kc$. BFS tezroq: $O(n+m)$, Deykstra esa $O((n+m)\log n)$.
3. $\delta(y)\le\delta(v)$ da: eng qisqa yo'lning $y$ dan $v$ gacha qismi manfiy emas. 0 vaznlar xalaqit bermaydi — bu tengsizlik ular bilan ham to'g'ri.
4. $m=3000\cdot2999/2\approx4{,}5\cdot10^6$. Ustuvor navbat bilan taxminan $(n+m)\log_2n\approx5{,}2\cdot10^7$ amal, $O(n^2)$ variantda ikki ichki sikl jami $2n^2=1{,}8\cdot10^7$ qadam.
5. Yo'q: $k$ ta qirrali yo'l $kC$ ga uzayadi, ko'p qirrali yo'llar jarimalanadi. $C=3$ da vaznlar 7, 8, 0 bo'ladi va Deykstra 2 ga $1\to2$ ni tanlaydi (asl uzunligi 4), holbuki $1\to3\to2$ ning uzunligi 2.

</details>
