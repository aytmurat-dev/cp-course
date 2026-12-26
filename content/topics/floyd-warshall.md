---
summary: "Hamma juft uchlar orasidagi eng qisqa yo'llarni uchta ichma-ich sikl bilan bitta jadvalda topish."
prerequisites: [dijkstra, dp-intro]
---

## Kirish

Avtomobil atlasining oxirida shaharlar orasidagi masofalar jadvali bo'ladi. Qatorda — qayerdan, ustunda — qayerga. Haydovchi hech narsa hisoblamaydi, kerakli katakni topadi, xolos. Eng qisqa yo'l qaysi shaharlardan o'tishini ham o'ylamaydi: buni jadval tuzgan odam oldindan hisoblab qo'ygan.

Bu darsda shunday jadvalni tuzishni o'rganasiz: shaharlarni birma-bir "oraliq bekat" qilib ochasiz va har safar jadvalni yaxshilaysiz.

## Muammo

Kompaniyaning $n$ ta ombori va $m$ ta bir tomonlama yo'nalishi bor. $u\to v$ yo'nalishida yuk tashish $w$ so'm turadi. Ba'zi yo'nalishlarda haydovchi yo'l-yo'lakay foyda ham ko'radi, ularning narxi manfiy. "Bellman–Ford algoritmi" darsidagi manfiy sikllar esa yo'qligi kafolatlangan.

$q$ ta so'rov keladi: $u$ ombordan $v$ omborga eng arzon yetkazish narxi qancha? Har bir juftlik uchun masofa kerak bo'lgan bunday masala **barcha juftliklar uchun eng qisqa yo'llar (all-pairs shortest paths)** deyiladi.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$, $v$, $w$ — $u\to v$ qirrasi; keyin $q$; keyingi $q$ ta qatorda $u$ va $v$.
- **Chiqish:** har bir so'rovga alohida qatorda $u$ dan $v$ gacha masofa, yo'l bo'lmasa `INF`.
- **Cheklovlar:** $1\le n\le500$, $0\le m\le n^2$, $|w|\le10^9$, $1\le q\le10^5$, $1\le u,v\le n$. Sirtmoq va karrali qirralar bo'lishi mumkin.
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

1 dan 4 ga eng arzoni $1\to2\to3\to4$: $3+2+1=6$. 3 dan 2 ga $3\to4\to2$ yo'li $1-1=0$ turadi. 1-omborga yo'nalish kirmaydi, shuning uchun $2\to1$ ga `INF`.

Sodda usul — har bir ombordan alohida Bellman–Ford ishlatish. Bu $n\cdot nm=500\cdot500\cdot250\,000=6{,}25\cdot10^{10}$ ta tekshiruv, vaqtga sig'maydi. Deykstra esa manfiy narxlar tufayli yaramaydi.

Vaqt qayerga ketyapti? $3\to4$ bo'lagi 1 dan, 2 dan va 3 dan boshlangan hisobda qaytadan topiladi. Bir marta topilgan bo'lakni hamma juftliklar uchun ishlatish mumkin edi.

## G'oya

### Bekatlarni birma-bir ochamiz

![Namuna graf: 4 ta uch, 6 ta yo'naltirilgan vaznli qirra. 4 dan 2 ga boradigan qirraning vazni −1.](/topics/floyd-warshall/floyd-warshall-graf.svg)

Rasmda sariq sonlar — musbat narxlar, qizil son — manfiy narx. Avval yuk hech qaysi omborda to'xtamasin. Unda faqat to'g'ri yo'nalishlar bor. Qator — qayerdan, ustun — qayerga, chiziqcha — yo'l yo'q:

| | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|
| $1$ | 0 | 3 | 8 | — |
| $2$ | — | 0 | 2 | 7 |
| $3$ | — | — | 0 | 1 |
| $4$ | — | −1 | — | 0 |

**1-omborni ochamiz:** endi yo'l u orqali o'tishi mumkin. Lekin 1 ga hech kim kira olmaydi, jadval o'zgarmaydi.

**2-omborni ochamiz.** 1 dan 3 ga 2 orqali borsak, $3+2=5$ turadi, bu 8 dan arzon. 1 dan 4 ga $3+7=10$. 4 dan 3 ga $-1+2=1$. O'zgargan kataklar qalin:

| | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|
| $1$ | 0 | 3 | **5** | **10** |
| $2$ | — | 0 | 2 | 7 |
| $3$ | — | — | 0 | 1 |
| $4$ | — | −1 | **1** | 0 |

**3-omborni ochamiz.** 1 dan 4 ga endi $5+1=6$. Bu yerda 5 — 1 dan 3 ga topilgan narx, uning ichida 2-ombor allaqachon bor. 2 dan 4 ga $2+1=3$.

**4-omborni ochamiz.** 3 dan 2 ga $1+(-1)=0$. Oxirgi jadval:

| | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|
| $1$ | 0 | 3 | 5 | **6** |
| $2$ | — | 0 | 2 | **3** |
| $3$ | — | **0** | 0 | 1 |
| $4$ | — | −1 | 1 | 0 |

Hamma omborlar ochildi, demak bu haqiqiy masofalar.

**Yangi ombor $k$ ochilganda har bir juftlik uchun bitta savol yetadi: $k$ orqali borsak, arzonroq bo'ladimi?**

### Floyd–Uorshell algoritmi

Bu usul **Floyd–Uorshell algoritmi (Floyd–Warshall algorithm)** deyiladi. Yo'lning boshi va oxiridan boshqa uchlari — **oraliq uchlar (intermediate vertices)**. Masalan, $1\to2\to3\to4$ da 2 va 3.

Bu — dinamik dasturlash. "Dinamik dasturlashga kirish" darsidagi beshta savolga javob beramiz:

1. **Holat:** $d_k[i][j]$ — $i$ dan $j$ ga eng qisqa yo'l, oraliq uchlari faqat $1,\dots,k$ dan.
2. **Boshlang'ich holat:** $d_0$ — to'g'ri qirralar, diagonalda 0, qolganlari `INF`.
3. **O'tish:** yo'l $k$ dan o'tmaydi yoki $i\to k$ va $k\to j$ bo'laklaridan iborat, quyidagi formula.
4. **Hisoblash tartibi:** $k=1,2,\dots,n$, har bir $k$ da hamma $(i,j)$ juftliklar.
5. **Javob:** $d_n[i][j]$.

$$
\begin{aligned}
d_k[i][j]=\min\bigl(&d_{k-1}[i][j],\\
&d_{k-1}[i][k]+d_{k-1}[k][j]\bigr)
\end{aligned}
$$

Masalan, $d_3[1][4]=\min(10,\ 5+1)=6$.

Hamma $d_0,\dots,d_n$ jadvallarni saqlash $501^3\cdot8$ bayt, ya'ni 1 GB ga yaqin xotira oladi. Biz esa qo'lda bitta jadvalni yangiladik. Kodda ham bitta `dist` yetadi.

> [!NOTE]
> To'xtang va o'ylang: $k$-bosqichda `dist[i][k]` va `dist[k][j]` ni o'qiymiz. Ularning o'zi shu bosqichda o'zgarib qolmaydimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. `dist[i][k]` uchun yangi nomzod — `dist[i][k] + dist[k][k]`. Manfiy sikl yo'q, demak `dist[k][k] = 0` va son o'zgarmaydi. `dist[k][j]` bilan ham xuddi shunday.

</details>

Demak, $k$-bosqichda $k$-qator va $k$-ustun o'zgarmaydi, bitta jadvalni bemalol yangilaymiz.

### Nega bu to'g'ri?

Har bir bosqichdan keyin bitta narsa to'g'ri: **`dist[i][j]` — oraliq uchlari $1,\dots,k$ dan bo'lgan eng qisqa yo'l.** 3-bosqichda 1 dan 4 ga yo'lni olaylik. U 3 dan o'tmasa, javob oldingi jadvalda: 10. O'tsa, 3 uni ikki bo'lakka ajratadi. Ikkala bo'lakda oraliq uchlar faqat 1 va 2 bo'lishi mumkin, ularning eng arzoni ham jadvalda: 5 va 1.

<details>
<summary>To'liq isbot</summary>

$k$ bo'yicha induksiya. $d_0$ ta'rifga mos. $d_{k-1}$ to'g'ri bo'lsin. Oraliq uchlari $1,\dots,k$ dan bo'lgan eng qisqa yo'lni olamiz. Manfiy sikl yo'q, shuning uchun takrorlangan uchlar orasidagi sikllarni olib tashlasak, yo'l uzaymaydi. Endi $k$ yo'lda ko'pi bilan bir marta uchraydi.

$k$ bo'lmasa, uzunlik $d_{k-1}[i][j]$. Bo'lsa, ikkala bo'lakda $k$ oraliq uch emas, demak uzunlik kamida $d_{k-1}[i][k]+d_{k-1}[k][j]$. Formuladagi ikkala son ham haqiqiy yo'llarga mos, shuning uchun ularning kichigi — aynan $d_k[i][j]$.

</details>

## Amalga oshirish

Qo'ldagi jadval kodda — `dist`, hozir ochilayotgan ombor — `k`. Chiziqcha o'rnida `INF` turadi.

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;  // "yo'l yo'q" belgisi

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    // dist[i][j] — i dan j ga hozircha topilgan eng qisqa yo'l uzunligi
    vector<vector<long long>> dist(n + 1, vector<long long>(n + 1, INF));
    for (int i = 1; i <= n; i++) dist[i][i] = 0;
    for (int i = 0; i < m; i++) {
        long long u, v, w;
        cin >> u >> v >> w;
        dist[u][v] = min(dist[u][v], w);  // karrali qirralardan eng arzoni
    }

    for (int k = 1; k <= n; k++) {  // endi k orqali o'tish mumkin
        for (int i = 1; i <= n; i++) {
            if (dist[i][k] == INF) continue;  // i dan k ga yo'l yo'q
            for (int j = 1; j <= n; j++) {
                if (dist[k][j] == INF) continue;
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
            }
        }
    }

    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        int u, v;
        cin >> u >> v;
        if (dist[u][v] == INF) cout << "INF\n";
        else cout << dist[u][v] << '\n';
    }

    return 0;
}
```

- `k` — eng tashqi sikl. Yangi bekat faqat oldingisi hamma juftliklar uchun hisobga olingandan keyin ochiladi.
- `INF` tekshiruvi ikki marta kerak: birinchi bo'lak ham, ikkinchisi ham mavjud bo'lsin.
- `long long` shart: masofa $499\cdot10^9\approx5\cdot10^{11}$ gacha yetadi.
- Jadval bir marta tuziladi, keyin har bir so'rovga bitta katak o'qiladi.

## Misol

Endi $n=3$, qirralar `1 2 10`, `1 2 3`, `2 3 -4`, `3 1 2`. $1\to2$ qirrasi ikki marta berilgan. Bu yerda sikl ham bor, lekin uning vazni $3-4+2=1$, manfiy emas. Boshlang'ich jadval:

| | $1$ | $2$ | $3$ |
|---|---|---|---|
| $1$ | 0 | 3 | — |
| $2$ | — | 0 | −4 |
| $3$ | 2 | — | 0 |

Quyida `i`, `j`, `k` har xil va ikkala bo'lak ham mavjud bo'lgan hamma holatlar. "Yangi" — `dist[i][k] + dist[k][j]`, "Eski" — `dist[i][j]`:

| `k` | `i` | `j` | Yangi | Eski |
|---|---|---|---|---|
| 1 | 3 | 2 | $2+3=5$ | — |
| 2 | 1 | 3 | $3-4=-1$ | — |
| 3 | 1 | 2 | ? | ? |
| 3 | 2 | 1 | ? | ? |

Birinchi ikki qatorda yo'l endi paydo bo'ldi, katakka yangi son yoziladi. Oxirgi ikki qatorni o'zingiz to'ldiring. Qaysi katak o'zgaradi?

<details>
<summary>Tekshirish</summary>

| `k` | `i` | `j` | Yangi | Eski |
|---|---|---|---|---|
| 3 | 1 | 2 | $4$ | $3$ |
| 3 | 2 | 1 | $-2$ | — |

$-1+5=4$: `dist[1][2]` o'zgarmaydi, 3 arzonroq. $-4+2=-2$: `dist[2][1]` ga $-2$ yoziladi. Oxirgi jadval qatorlari: `0 3 -1`, `-2 0 -4`, `2 5 0`.

</details>

## Murakkablik

Uchta ichma-ich sikl, har biri $n$ marta. Vaqt **$O(n^3+q)$**, $n=500$ da $1{,}25\cdot10^8$ ta sodda amal. Sodda usuldagi $6{,}25\cdot10^{10}$ dan 500 baravar kam. Biz to'liq graf va $10^5$ ta so'rovda o'lchadik: 0,2 soniyadan kam.

Xotira **$O(n^2)$**: $501^2\cdot8$ bayt, taxminan 2 MB. $n=2000$ da esa $8\cdot10^9$ amal chiqadi, bu usul endi sig'maydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `m`, `dist` va `INF` asosiy dasturdagidek tayyor.

### Yo'lni tiklash

"$u$ dan $v$ ga eng arzon yo'ldagi omborlarni tartib bilan chiqaring."

`dist` yoniga yana bir jadval — `nxt` ni ochamiz. `nxt[i][j]` — $i$ dan $j$ ga ketayotganda birinchi qadam qayerga. To'g'ri qirrada u $j$. $k$ orqali borish arzonroq bo'lsa, avval $k$ tomonga yuramiz:

```cpp
// Qirra o'qilganda:
if (w < dist[u][v]) { dist[u][v] = w; nxt[u][v] = v; }
// Eng ichki siklda min o'rniga:
if (dist[i][k] + dist[k][j] < dist[i][j]) {
    dist[i][j] = dist[i][k] + dist[k][j];
    nxt[i][j] = nxt[i][k];
}
// Yo'l (dist[u][v] != INF bo'lsa):
vector<int> path = {u};
while (u != v) {
    u = nxt[u][v];
    path.push_back(u);
}
```

Namunada 1 dan 4 ga `1 2 3 4`, 3 dan 2 ga `3 4 2` chiqadi.

### Manfiy sikllar

"Qaysi juftliklarda narxni istalgancha kamaytirish mumkin?"

Floyd–Uorshell tugagach, `dist[k][k] < 0` bo'lsa, $k$ manfiy siklda aylana oladi. $i$ dan $k$ ga va $k$ dan $j$ ga yo'l bo'lsa, $(i,j)$ narxi cheksiz kamayadi. Bunda sonlar juda tez o'sadi: 30 ta uchli, hamma vaznlari $-1$ bo'lgan to'liq grafda 25-bosqichda `long long` to'lib ketdi. Shuning uchun ularni `-INF` bilan cheklaymiz:

```cpp
// Eng ichki siklda:
dist[i][j] = max(-INF, min(dist[i][j], dist[i][k] + dist[k][j]));
// Asosiy sikllar tugagach, hamma i, j, k uchun:
if (dist[k][k] < 0 && dist[i][k] != INF && dist[k][j] != INF)
    dist[i][j] = -INF;
```

### Kim kimga yeta oladi

"Turnirda $u$ o'yinchi $v$ ni yutsa, undan kuchli. Natijalar bir-biriga zid emas, $n\le2000$. Nechta o'yinchining o'rnini aniq aytish mumkin?"

O'rin aniq bo'lishi uchun o'yinchi qolgan hamma bilan solishtirilgan bo'lishi kerak. Demak, avval har bir juftlik uchun "yo'l bormi?" jadvali kerak. U **tranzitiv yopilma (transitive closure)** deyiladi. Narx o'rnida faqat 0 va 1 turadi, $n=2000$ uchun esa qatorni to'plab yangilaymiz.

> [!NOTE] C++ eslatma: `bitset`
> `bitset<2001> b;` — 2001 ta bitdan iborat qator, `b[j]` — uning $j$-biti. `a |= b` ikki qatorni OR qiladi va 64 tadan bitni birdaniga bajaradi. O'lcham oldindan yozilgan o'zgarmas son bo'lishi shart.

```cpp
vector<bitset<2001>> reach(n + 1);
for (int i = 1; i <= n; i++) reach[i][i] = 1;
// har bir u -> v uchun: reach[u][v] = 1
for (int k = 1; k <= n; k++)
    for (int i = 1; i <= n; i++)
        if (reach[i][k]) reach[i] |= reach[k];
// i ning o'rni aniq: har bir j da reach[i][j] yoki reach[j][i] bor
```

Jami $2000^2\cdot32\approx1{,}3\cdot10^8$ ta amal.

## Ko'p uchraydigan xatolar

### `k` ni ichki siklga qo'yish

> [!WARNING]
> Sikllar `i`, `j`, `k` tartibida yozilsa, juftlik bir marta ko'riladi va unga qaytilmaydi. Qarshi misol: qirralar `1 3 1`, `3 4 1`, `4 2 1`. $(1,2)$ ko'rilganda 1 dan 4 ga yo'l hali topilmagan, natija 3 o'rniga `INF`. Darsdagi namunada esa shu xato kod ham to'g'ri javob beradi, shuning uchun u sezilmaydi. Tuzatish: `k` doim tashqarida.

### `INF` ga manfiy son qo'shish

Tekshiruv yozilmasa, yo'q yo'l "arzonlashadi". Qarshi misol: $n=3$, bitta `1 2 -5` qirrasi. `3 2` so'roviga `INF` o'rniga `999999999999999995` chiqadi. Tuzatish: ikkala bo'lakni `INF` ga tekshiring.

### Diagonalni 0 qilmaslik

`dist[i][i] = 0` tushib qolsa, diagonalda sikl uzunligi paydo bo'ladi. Namunada `2 2` so'roviga 0 o'rniga 2 chiqadi: $2\to3\to4\to2$. Tuzatish: qirralarni o'qishdan oldin diagonalga 0 yozing.

### Karrali qirrani ustidan yozish

`dist[u][v] = w` oxirgi qirrani qoldiradi. Qarshi misol: `1 2 3`, keyin `1 2 10` — 3 o'rniga 10 chiqadi. Tuzatish: `min` oling.

## Xulosa

- Floyd–Uorshell uchlarni birma-bir oraliq uch qilib ochadi va hamma juftliklarni yangilaydi.
- `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`, `k` — eng tashqi sikl.
- Bitta jadval yetadi: $k$-bosqichda $k$-qator va $k$-ustun o'zgarmaydi.
- Vaqt $O(n^3)$, xotira $O(n^2)$. Manfiy vaznlar mumkin, manfiy sikl esa yo'q.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "har bir juftlik uchun masofa", so'rovlar ko'p | Floyd–Uorshell, keyin $O(1)$ javob |
| $n\le500$ | $n^3=1{,}25\cdot10^8$ sig'adi |
| yo'lning o'zi ham so'ralgan | `nxt` jadvali |
| "narx cheksiz kamayadimi?" | `dist[k][k] < 0` |
| "kim kimga yeta oladi", "o'rni aniqmi" | tranzitiv yopilma, `bitset` |

**Ishlamaydi:** $n$ mingdan oshsa. $n=10^4$ da $10^{12}$ amal va 800 MB jadval kerak. Masofa faqat bir necha uchdan so'ralsa, shu uchlardan Deykstra yoki Bellman–Ford ishlating.

**Adashtirmang:** Deykstra va Bellman–Ford *bitta* uchdan masofalarni topadi, Floyd–Uorshell — *hamma* uchlardan birdaniga.

Keyingi darsda uchlar guruhlarini tez birlashtirishni va "bir guruhdami?" degan savolga javob berishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Floyd–Uorshell algoritmi | Floyd–Warshall algorithm | Oraliq uchlarni birma-bir ochib, hamma juftliklar masofasini $O(n^3)$ da topish. |
| Barcha juftliklar uchun eng qisqa yo'llar | All-pairs shortest paths | Har bir $(i,j)$ juftligi uchun masofani topish masalasi. |
| Oraliq uch | Intermediate vertex | Yo'lning boshi va oxiridan boshqa uchi. |
| Tranzitiv yopilma | Transitive closure | Har bir $(i,j)$ uchun "$i$ dan $j$ ga yo'l bormi?" jadvali. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: namunada $4\to2$ ning narxi $-1$ emas, 5 bo'lsa, to'rtta so'rovga qanday javob chiqadi?
2. Xato qayerda? Yo'lni tiklashda `nxt[i][j] = k` deb yozilgan. Namunada 1 dan 4 ga yo'l qanday chiqadi?
3. Bu yerda shu usul ishlaydimi? $n=2\cdot10^5$, $m=2\cdot10^5$, vaznlar musbat, masofa faqat 1-uchdan so'raladi.
4. Kirishda vazni 5 bo'lgan `1 1` sirtmog'i bor. `dist[1][1]` nechaga teng bo'ladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `6`, `6`, `INF`, `7`. Endi $3\to4\to2$ narxi $1+5=6$, $4\to2\to3$ narxi $5+2=7$.
2. `1 3 4`. 3 — yo'ldagi oxirgi bekat, birinchi qadam emas. $1\to3$ qirrasi 8 turadi, haqiqiy yo'l esa `1 2 3 4`.
3. Yo'q, $n^2$ ta katak ham xotiraga sig'maydi. Bitta uchdan Deykstra yetadi.
4. 0 ga. Diagonalda 0 turibdi, `min(0, 5)` uni o'zgartirmaydi.

</details>
