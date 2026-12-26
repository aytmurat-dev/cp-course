---
summary: "Grafning barcha uchlarini eng kam umumiy vazn bilan bog'lash: Kruskal algoritmi, DSU va kesim xossasi."
prerequisites: [dsu, greedy]
---

## Kirish

Tuman 6 ta qishloqqa internet kabeli tortmoqchi. Muhandislar qaysi qishloqlar orasida kabel tortish mumkinligini va har birining narxini hisoblab chiqdi. Signal qishloqdan qishloqqa o'tib boraveradi, shuning uchun hamma juftlikni ulash shart emas.

Bu darsda eng arzon narxda hamma uchlarni bitta tarmoqqa bog'laydigan qirralarni tanlashni o'rganasiz.

## Muammo

$n$ ta qishloq va kabel tortish mumkin bo'lgan $m$ ta juftlik berilgan. Bu — yo'naltirilmagan vaznli graf: $u$–$v$ qirrasining narxi $w$. Shunday qirralarni tanlangki, ular bo'ylab istalgan qishloqdan istalganiga borsa bo'lsin va narxlar yig'indisi eng kichik bo'lsin.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$, $v$, $w$.
- **Chiqish:** eng kichik umumiy narx. Hamma qishloqni bog'lab bo'lmasa, `IMPOSSIBLE`.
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

1–3, 2–3, 4–5, 5–6 va 2–4 qirralari tanlanadi: $1+2+2+3+5=13$.

Nechta qirra kerak? "Kesishmaydigan to'plamlar (DSU)" darsida ko'rdik: bitta qirra guruhlar sonini ko'pi bilan 1 ga kamaytiradi. $n$ ta guruhdan bittaga tushish uchun kamida $n-1$ ta qirra kerak.

Sodda usul — $m$ ta qirradan $n-1$ tasini barcha usullarda tanlab, graf bog'liqligini tekshirish. $n=10$, $m=30$ dayoq bu $C_{30}^{9}=14\,307\,150$ ta to'plam. $n=20$, $m=40$ da esa taxminan $1{,}3\cdot10^{11}$ ta — vaqtga sig'maydi.

Vaqt qayerga ketyapti? Sodda usul narxlarga qaramaydi: 1 so'mlik kabelni ham, 10 so'mlikni ham bir xil sinaydi.

## G'oya

### Eng arzon kabeldan boshlaymiz

Qirralarni narxi bo'yicha saralaymiz va arzonidan boshlab ko'ramiz. Qirra foydali bo'lsa, olamiz, foydasiz bo'lsa, tashlaymiz.

| № | Qirra | $w$ | Qaror |
|---|---|---|---|
| 1 | $1$–$3$ | $1$ | olamiz |
| 2 | $2$–$3$ | $2$ | olamiz |
| 3 | $4$–$5$ | $2$ | olamiz |
| 4 | $5$–$6$ | $3$ | olamiz |
| 5 | $1$–$2$ | $4$ | tashlaymiz |
| 6 | $2$–$4$ | $5$ | olamiz |

1. 1 va 3 bog'landi.
2. 2 ham qo'shildi: guruh $\{1,2,3\}$.
3. 4 va 5 alohida guruh bo'ldi.
4. 6 unga qo'shildi: guruh $\{4,5,6\}$.
5. 1 va 2 allaqachon 3 orqali bog'langan. Bu kabelga pul to'lash behuda.
6. 2–4 ikki guruhni birlashtiradi. Endi hamma qishloq bog'langan.

Qolgan 4–6, 3–4 va 3–5 qirralari ham bitta guruh ichida, ularni tashlaymiz.

![Namuna graf: 6 ta uch, 9 ta vaznli qirra. 1–3, 2–3, 4–5, 5–6 va 2–4 tanlangan, qolgan to'rttasi tashlangan.](/topics/mst-kruskal/mst-kruskal-graf.svg)

Yashil qalin chiziqlar — olingan qirralar, qizil uzuq chiziqlar — tashlanganlari, sariq sonlar — narxlar. Yig'indi $1+2+2+3+5=13$.

**Qirrani olish kerakmi — bitta savol hal qiladi: uning uchlari hozir turli guruhdami?**

### Minimal ostov daraxt

Olingan qirralarda sikl yo'q. Bog'liq va siklsiz graf — **daraxt (tree)**. Bu DFS darsidagi ta'rifning boshqa ko'rinishi: $n$ ta uch, $n-1$ ta qirra, hammasi bog'langan. Grafning hamma uchlarini bog'laydigan daraxt — **ostov daraxt (spanning tree)**. Vaznlari yig'indisi eng kichigi esa **minimal ostov daraxt (minimum spanning tree, MST)**. Eng arzon tarmoqda sikl bo'lmaydi: sikldagi istalgan qirrani olib tashlasak, bog'liqlik saqlanadi, narx kamayadi.

Biz bajargan usul **Kruskal algoritmi (Kruskal's algorithm)** deyiladi. Bu — "Greedy algoritmlar" darsidagi kabi greedy algoritm: har safar eng arzon foydali qirrani olamiz va qarordan qaytmaymiz.

1. Qirralarni vazni bo'yicha saralaymiz.
2. Har bir $u$–$v$ qirrasida `unite(u, v)` ni chaqiramiz. Bu — oldingi darsdagi DSU.
3. `true` qaytsa, guruhlar turli edi: qirrani olamiz. `false` qaytsa, tashlaymiz.
4. Oxirida $n-1$ ta qirra olingan bo'lsa, javob — ularning yig'indisi. Aks holda graf bog'liq emas.

> [!NOTE]
> To'xtang va o'ylang: 6-qadamda 2 ham, 4 ham tarmoqqa allaqachon ulangan edi. Nega 2–4 ni baribir oldik, 1–2 ni esa yo'q?

<details>
<summary>Javobni ko'rish</summary>

2 va 4 turli guruhda edi: 2 dan 4 ga borib bo'lmasdi. 1 va 2 esa bitta guruhda edi. "Uch biror qirraga tegdi" degani "hamma bilan bog'landi" degani emas.

</details>

Demak, uchlarni emas, guruhlarni solishtirish kerak.

### Nega bu to'g'ri?

6-qadam oldidagi holatni ko'ramiz. Uchlarni ikki qismga ajratamiz: $\{1,2,3\}$ va qolganlari. Bunday ajratish **kesim (cut)** deyiladi.

![Kesim: 1, 2, 3 uchlar chapda, 4, 5, 6 o'ngda. Chegaradan 2–4, 3–4 va 3–5 qirralari o'tadi, eng yengili 2–4.](/topics/mst-kruskal/mst-kruskal-kesim.svg)

Nuqtali chiziq — kesim. Uni uchta qirra kesib o'tadi, vaznlari 5, 8 va 10. Ikki tomonni bog'lash uchun ulardan kamida bittasi kerak. Eng yengili, ko'k 2–4, yetadi. Bu qoida **kesim xossasi (cut property)** deyiladi: kesimni kesib o'tuvchi eng yengil qirra biror MST ga kiradi.

Kruskal olgan har bir qirra shunday. U $u$ ning guruhini qolganlardan ajratgan kesimni kesib o'tadi. Undan yengil qirralar allaqachon ko'rilgan va ularning uchlari bitta guruhda.

<details>
<summary>To'liq isbot</summary>

O'zgarmas shart: olingan qirralar to'plami $F$ biror MST ning qismi. Boshida $F$ bo'sh. Navbatdagi olinadigan qirra $e=u$–$v$, $S$ — $u$ ning guruhi, $T$ — $F$ ning hamma qirralari kirgan MST bo'lsin. $e\in T$ bo'lsa, shart saqlanadi.

Aks holda $T$ da $u$ dan $v$ ga yo'l bor. U $S$ ichida boshlanib, tashqarida tugaydi, demak biror $f$ qirrada kesimni kesib o'tadi. $f\notin F$, chunki $F$ kesimdan o'tmaydi, va $w_f\ge w_e$. $T$ da $f$ ni $e$ ga almashtiramiz: graf bog'liq qoladi, qirralar soni $n-1$, vazn oshmaydi. Bu ham MST, unda $F$ ham, $e$ ham bor.

Oxirida bog'liq grafda $F$ hamma uchlarni bog'laydi, demak $F$ — MST ning o'zi.

</details>

## Amalga oshirish

Jadvaldagi "olamiz" qarorini `unite` qabul qiladi. Olinganlar soni — `taken`, yig'indisi — `total`. Qirrani "Skanlayn va hodisalarni qayta ishlash" darsidagi `array<int, 3>` da saqlaymiz. `sort` uni birinchi element bo'yicha tartiblaydi, shuning uchun vazn birinchi turadi.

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
    vector<array<int, 3>> edges(m);  // {w, u, v}: vazn birinchi
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        edges[i] = {w, u, v};
    }
    sort(edges.begin(), edges.end());

    parent.resize(n + 1);
    sz.assign(n + 1, 1);
    for (int v = 1; v <= n; v++) parent[v] = v;

    long long total = 0;  // olingan qirralar yig'indisi
    int taken = 0;        // olingan qirralar soni
    for (auto [w, u, v] : edges) {
        if (unite(u, v)) {  // turli guruhda edi
            total += w;
            taken++;
        }
    }

    if (taken == n - 1) cout << total << '\n';
    else cout << "IMPOSSIBLE" << '\n';

    return 0;
}
```

- `find` va `unite` — DSU darsidagining o'zi.
- `total` — `long long`: javob $2\cdot10^{14}$ ga yaqin bo'lishi mumkin.
- Sirtmoqda `unite(u, u)` `false` qaytaradi, u hech qachon olinmaydi.
- $n=1$ da qirra kerak emas: `taken = 0`, javob 0.

## Misol

$n=4$, qirralar `1 2 5`, `2 2 1`, `2 3 2`, `1 3 4`, `3 1 7`. Bu yerda sirtmoq ham, karrali qirra ham bor. Saralangandan keyin:

| № | `w` | `u` | `v` | $\mathtt{taken}$ | $\mathtt{total}$ |
|---|---|---|---|---|---|
| 1 | 1 | 2 | 2 | $0$ | $0$ |
| 2 | 2 | 2 | 3 | $1$ | $2$ |
| 3 | 4 | 1 | 3 | $2$ | $6$ |
| 4 | 5 | 1 | 2 | ? | ? |
| 5 | 7 | 3 | 1 | ? | ? |

1-qadamdagi sirtmoq eng arzon, lekin u hech narsani bog'lamaydi: `taken` 0 bo'lib qoldi. 2- va 3-qadamlarda guruh $\{1,2,3\}$ yig'ildi.

Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | $\mathtt{taken}$ | $\mathtt{total}$ |
|---|---|---|
| 4 | $2$ | $6$ |
| 5 | $2$ | $6$ |

Ikkala qirraning uchlari bitta guruhda, ular tashlanadi. 4-uchga birorta qirra kelmaydi: `taken = 2`, $n-1=3$. Dastur `IMPOSSIBLE` chiqaradi.

</details>

## Murakkablik

Saralash $O(m\log m)$: $m=2\cdot10^5$ da taxminan $3{,}6\cdot10^6$ ta taqqoslash. Keyin har bir qirraga bitta `unite`, u deyarli $O(1)$. DSU ni tayyorlash $O(n)$. Umumiy vaqt **$O(n+m\log m)$**, eng qimmat qismi — saralash. Sodda usul esa $n=20$ dayoq $10^{11}$ dan ko'p to'plamni sinar edi.

Xotira **$O(n+m)$**: qirralar va ikkita DSU massivi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `edges` va DSU asosiy dasturdagidek tayyor.

### Maksimal ostov daraxt

"Har bir yo'lning foydasi ma'lum. Hamma shaharni siklsiz bog'lab, eng ko'p foyda oling."

Qirralarni og'iridan boshlab ko'ramiz, qolgani o'zgarmaydi:

```cpp
sort(edges.begin(), edges.end());
reverse(edges.begin(), edges.end());  // eng og'iri birinchi
```

Namunada $10+8+6+5+4=33$ chiqadi.

### Quduq yoki quvur

"Har bir qishloqqa suv kerak. $v$ qishloqda quduq qazish `c[v]` so'm, ikki qishloq orasiga quvur tortish $w$ so'm. Eng arzon rejani toping."

Bu yerda MST — yechimning ikkinchi qadami, avval graf tuzamiz. Xayoliy 0-uch — yer osti suvi. $v$ da quduq qazish — 0–$v$ qirrasi. Endi 0 dan $n$ gacha hamma uchlarni bog'lash kerak:

```cpp
for (int v = 1; v <= n; v++) edges.push_back({c[v], 0, v});
// parent[0] = 0; keyin asosiy dastur, lekin uchlar n + 1 ta:
// hammasi bog'langanda taken == n
```

Quduqlar 3, 8, 8, quvurlar 1–2 (2) va 2–3 (4) bo'lsa, javob $3+2+4=9$: 1 da quduq, qolganiga quvur.

### Prim algoritmi

"Shu masalaning o'zi, lekin graf qo'shnilik ro'yxati bilan berilgan."

**Prim algoritmi (Prim's algorithm)** 1-uchdan boshlab bitta daraxtni o'stiradi. Har qadamda daraxtdan tashqariga chiqadigan eng yengil qirrani qo'shadi — bu yana kesim xossasi. Eng yengilini "Deykstra algoritmi" darsidagi kabi ustuvor navbat topadi:

```cpp
vector<char> used(n + 1, 0);  // used[v] = 1 — v daraxtda
priority_queue<pair<int, int>, vector<pair<int, int>>,
               greater<pair<int, int>>> pq;  // {vazn, uch}
pq.push({0, 1});
long long total = 0;
int cnt = 0;  // daraxtdagi uchlar soni
while (!pq.empty()) {
    auto [w, v] = pq.top();
    pq.pop();
    if (used[v]) continue;  // eskirgan yozuv
    used[v] = 1;
    total += w;
    cnt++;
    for (auto [to, wt] : adj[v])
        if (!used[to]) pq.push({wt, to});
}
// cnt < n bo'lsa, graf bog'liq emas
```

Namunada uchlar 1, 3, 2, 4, 5, 6 tartibida qo'shiladi, javob yana 13. Vaqt $O(m\log m)$.

## Ko'p uchraydigan xatolar

### Bog'liqlikni tekshirmaslik

`taken == n - 1` sharti yozilmasa, dastur bog'lanmagan grafda ham son chiqaradi. Qarshi misol: $n=3$, bitta qirra `1 2 5`. `IMPOSSIBLE` o'rniga 5 chiqadi. Tuzatish: oxirida `taken` ni tekshiring.

### Vaznni birinchi qo'ymaslik

Qirra `{u, v, w}` ko'rinishida saqlansa, `sort` uni $u$ bo'yicha tartiblaydi. Ostov daraxt baribir chiqadi, lekin eng arzoni emas: namunada 13 o'rniga 26. Tuzatish: `{w, u, v}`.

### Yig'indini `int` da saqlash

Vaznlar `int` ga sig'adi, yig'indi esa sig'masligi mumkin. Qarshi misol: $n=4$, 1–2, 2–3, 3–4 qirralari $10^9$ dan. Javob $3\cdot10^9$, `int` da odatda $-1294967296$ chiqadi. Tuzatish: `long long total`.

### MST ni eng qisqa yo'l deb o'ylash

> [!WARNING]
> MST *jami* narxni kamaytiradi, ikki uch orasidagi yo'lni emas. Qarshi misol: 1–2 (2), 2–3 (2), 1–3 (3). MST ga 1–2 va 2–3 kiradi, undagi 1 dan 3 gacha yo'l 4 ga teng. To'g'ridan-to'g'ri qirra esa 3. Tuzatish: eng qisqa yo'l so'ralsa, "Deykstra algoritmi" darsidagi usul.

## Xulosa

- Kruskal: qirralarni vazni bo'yicha saralaymiz va `unite` `true` qaytarganlarini olamiz.
- Ostov daraxtda $n-1$ ta qirra bor. `taken` kam chiqsa, graf bog'liq emas.
- To'g'rilik kesim xossasidan kelib chiqadi: kesimdan o'tuvchi eng yengil qirrani olish hech qachon zarar qilmaydi.
- Yig'indi — `long long`, vaqt — $O(n+m\log m)$.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "hammasini eng arzon narxda bog'lang" | MST, Kruskal |
| "siklsiz bog'lab, eng ko'p foyda oling" | kamayish tartibida saralangan Kruskal |
| "har birida o'z manbasi yoki qo'shnidan quvur" | xayoliy uch, keyin MST |
| graf qo'shnilik ro'yxati bilan berilgan | Prim algoritmi |
| "ba'zi yo'llar allaqachon qurilgan" | avval ularni tekinga `unite` qilamiz, keyin Kruskal |

**Ishlamaydi:** qirralar bir tomonlama bo'lsa. Kruskal yo'nalishni ko'rmaydi: $1\to2$ va $3\to2$ ni olib, "hammasi bog'landi" deydi, holbuki 1 dan 3 ga borib bo'lmaydi.

**Adashtirmang:** "bitta uchdan qolganlariga eng qisqa yo'llar" — "Deykstra algoritmi", "hammasini jami eng arzon bog'lash" — MST.

Keyingi darsda graflardan o'yinlarga o'tamiz: ikki o'yinchi eng yaxshi o'ynasa, kim yutishini aniqlaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Daraxt | Tree | Bog'liq va siklsiz graf; $n$ ta uchda $n-1$ ta qirra. |
| Ostov daraxt | Spanning tree | Grafning hamma uchlarini bog'laydigan daraxt. |
| Minimal ostov daraxt | Minimum spanning tree (MST) | Vaznlari yig'indisi eng kichik ostov daraxt. |
| Kesim | Cut | Uchlarni bo'sh bo'lmagan ikki qismga ajratish. |
| Kesim xossasi | Cut property | Kesimni kesib o'tuvchi eng yengil qirra biror MST ga kiradi. |
| Kruskal algoritmi | Kruskal's algorithm | Qirralarni yengilidan boshlab ko'rib, sikl yopmaydiganlarini olish. |
| Prim algoritmi | Prim's algorithm | Bitta daraxtni har safar eng yengil qirra bilan o'stirish. |

### O'zingizni tekshiring

1. Qo'lda bajaring: namunada 2–4 qirrasining narxi 9 bo'lsa, qaysi qirralar olinadi va javob qancha?
2. Bu yerda shu usul ishlaydimi? "1-shahardan 6-shaharga eng arzon yo'lni toping." "Hamma shaharlar bog'langan qoladigan eng arzon yo'llar to'plamini toping."
3. Xato qayerda? Dastur `unite` o'rniga `used[u]` va `used[v]` ni tekshiradi: ikkala uch ham oldin olingan bo'lsa, qirrani tashlaydi.
4. $n=10^5$, hamma $w=10^9$, graf bog'liq. Javob qancha?
5. Namunada $\{6\}$ va qolganlar orasidagi kesimni qaysi qirralar kesib o'tadi? Kesim xossasi qaysi birini MST ga kiritadi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 1–3, 2–3, 4–5, 5–6 va 3–4: $1+2+2+3+8=16$.
2. Birinchisiga yo'q, u — eng qisqa yo'l masalasi. Ikkinchisiga ha.
3. Uchlar turli guruhda bo'lishi mumkin. Namunada 2–4 tashlanadi va graf ikki qismga bo'linib qoladi.
4. $(10^5-1)\cdot10^9=99\,999\cdot10^9$, taxminan $10^{14}$ — `long long` kerak.
5. 4–6 (6) va 5–6 (3). Yengili 5–6 kiradi.

</details>
