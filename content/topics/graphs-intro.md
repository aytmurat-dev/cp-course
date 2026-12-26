---
summary: "Graf, uch, qirra va daraja tushunchalari; grafni matritsa, qo'shnilik ro'yxati va qirralar ro'yxatida saqlash."
prerequisites: [brute-force]
---

## Kirish

Shahar xaritasida chorrahalar va ko'chalar bor. Haydovchi so'raydi: "Shu chorrahadan nechta ko'cha chiqadi?" yoki "Bu ikki chorraha orasida to'g'ridan-to'g'ri ko'cha bormi?" Odamlar va do'stliklar, kompyuterlar va kabellar haqida ham xuddi shunday savollar beriladi. Hammasida obyektlar va ular orasidagi bog'lanishlar bor.

Bu darsda shunday xaritani dasturda saqlashni va undan javobni tez topishni o'rganasiz.

## Muammo

Shaharda $n$ ta chorraha bor, ular 1 dan $n$ gacha raqamlangan. $m$ ta ikki tomonlama ko'chaning har biri ikkita chorrahani tutashtiradi.

Avval har bir chorrahaga nechta ko'cha tutashganini chiqaring. Keyin $q$ ta so'rovga javob bering: $u$ va $v$ chorrahalar orasida ko'cha bormi?

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — ko'chaning ikki uchi; keyin $q$ soni; keyingi $q$ ta qatorda so'rovdagi $u$ va $v$.
- **Chiqish:** birinchi qatorda 1-, 2-, …, $n$-chorrahaga tutashgan ko'chalar soni; keyin har bir so'rovga alohida qatorda `YES` yoki `NO`.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $0\le m\le2\cdot10^5$, $1\le u,v\le n$. Ko'chalarda $u\ne v$, ikki chorraha orasida ko'pi bilan bitta ko'cha bor.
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

6-chorrahaga ko'cha kelmaydi, shuning uchun oxirgi son 0. `3 1` so'roviga javob `YES`: kirishda `1 3` ko'chasi bor, u ikki tomonlama.

Eng sodda usul — ko'chalarni kiritilgan tartibda saqlab, har bir so'rovda hammasini ko'rib chiqish:

```cpp
bool found = false;
for (int i = 0; i < m; i++)
    if ((a[i] == u && b[i] == v) || (a[i] == v && b[i] == u)) found = true;
```

Eng yomon holatda bu $qm=200\,000\cdot200\,000=4\cdot10^{10}$ ta tekshiruv — 2 soniyaga sig'maydi.

Vaqt qayerga ketyapti? `3 1` so'roviga faqat 3-chorrahaning ko'chalari kerak. Sodda usul esa shaharning hamma ko'chalarini ko'radi.

## G'oya

### Har bir chorrahaga o'z ro'yxati

Namunadagi shaharni chizamiz.

![Namuna graf: 6 ta uch va 6 ta qirra. 1, 2, 3 uchlar uchburchak hosil qiladi, 6-uch hech kim bilan tutashmagan.](/topics/graphs-intro/graphs-intro-graf.svg)

Doiralar — chorrahalar, chiziqlar — ko'chalar. Endi har bir chorrahaning yoniga undan bitta ko'cha bilan boriladigan chorrahalarni yozamiz:

| Chorraha | Qo'shnilari | Nechta |
|---|---|---|
| 1 | 2, 3 | $2$ |
| 2 | 1, 3, 5 | $3$ |
| 3 | 1, 2, 4 | $3$ |
| 4 | 3, 5 | $2$ |
| 5 | 2, 4 | $2$ |
| 6 | — | $0$ |

"Nechta" ustuni — birinchi savolning javobi. So'rovlarga ham jadvaldan javob beramiz:

1. `3 1` — 3 ning qatorida 1 bor: `YES`.
2. `1 4` — 1 ning qatorida faqat 2 va 3 bor: `NO`.
3. `5 2` — 5 ning qatorida 2 bor: `YES`.
4. `6 1` — 6 ning qatori bo'sh: `NO`.

**Har bir so'rovda butun shahar emas, bitta chorrahaning qatori yetadi.**

### Nomlar

Bunday "xarita" **graf (graph)** deyiladi. Chorrahalar — grafning **uchlari (vertices)**, ko'chalar — **qirralari (edges)**. Qirra bilan tutashgan ikki uch **qo'shni** deyiladi. Uchga tutashgan qirralar soni uning **darajasi (degree)**, u $\deg(v)$ deb yoziladi. Masalan, $\deg(2)=3$, $\deg(6)=0$.

Bizda ko'chalar ikki tomonlama, bunday graf **yo'naltirilmagan (undirected)** deyiladi. Boshqa masalalarda yana ikki xil qirra uchraydi. **Sirtmoq (self-loop)** uchni o'ziga tutashtiradi. **Karrali qirralar (multiple edges)** — bir juft uch orasidagi bir nechta qirra.

Yuqoridagi jadval — **qo'shnilik ro'yxati (adjacency list)**. Kodda u `adj` deb ataladi: `adj[2]` ichida 1, 3, 5 turadi.

1. Har bir uchga bo'sh ro'yxat ochamiz.
2. $u$–$v$ qirrasini o'qib, `adj[u]` ga $v$ ni, `adj[v]` ga $u$ ni qo'shamiz.
3. $v$ ning darajasi — `adj[v]` uzunligi.
4. Har bir ro'yxatni saralaymiz.
5. $(u,v)$ so'rovida $v$ ni `adj[u]` dan ikkilik qidiruv bilan topamiz.

> [!NOTE]
> To'xtang va o'ylang: 4-qadamdagi saralash nega kerak? `adj[u]` ni boshidan oxirigacha ko'rib chiqsak bo'lmaydimi?

<details>
<summary>Javobni ko'rish</summary>

1-uch qolgan hamma uchlar bilan tutashgan bo'lsin. Unda `adj[1]` da 199 999 ta son bor. Hamma so'rov 1-uch haqida bo'lsa, yana $4\cdot10^{10}$ ga yaqin tekshiruv chiqadi. Saralangan ro'yxatda esa ikkilik qidiruvga 18 ga yaqin qadam yetadi.

</details>

Bitta uch hamma bilan tutashgan graf **yulduz (star)** deyiladi. Aynan shunday grafda uzun ro'yxatni boshdan oxirigacha ko'rish sekin.

### Saqlashning boshqa usullari

**Qo'shnilik matritsasi (adjacency matrix)** — $n\times n$ jadval. $u$ va $v$ qo'shni bo'lsa, `g[u][v] = 1`, aks holda 0. Namunada `g[1][3] = 1`, `g[1][4] = 0`. **Qirralar ro'yxati (edge list)** — qirralar kiritilgan tartibda, ya'ni sodda usuldagidek.

Jadvalda ular `adj` bilan solishtirilgan, `edges` — qirralar ro'yxati:

| | $\mathtt{adj}$ | $\mathtt{g}$ | $\mathtt{edges}$ |
|---|---|---|---|
| Xotira | $O(n+m)$ | $O(n^2)$ | $O(m)$ |
| Qirra bormi? | $O(\log n)$ | $O(1)$ | $O(m)$ |
| $v$ ning hamma qo'shnilari | $O(\deg(v))$ | $O(n)$ | $O(m)$ |

Matritsa eng tez javob beradi, lekin $n=2\cdot10^5$ da unga $4\cdot10^{10}$ ta katak kerak. Har biri 1 bayt bo'lsa ham, bu 40 GB. $n\le2000$ da esa taxminan 4 MB — qulay tanlov.

### Nega bu to'g'ri?

Har bir qirra aynan ikkita ro'yxatga yoziladi, boshqa hech narsa yozilmaydi. Shuning uchun $v$ soni `adj[u]` da turishi va $u$–$v$ qirrasi borligi — bir xil gap.

Bundan foydali tekshiruv ham chiqadi. Har bir qirra ro'yxatlarga jami 2 ta son qo'shadi, demak darajalar yig'indisi doim $2m$:

$$
\deg(1)+\deg(2)+\dots+\deg(n)=2m
$$

Namunada $2+3+3+2+2+0=12=2\cdot6$. Bu **qo'l siqishlar lemmasi (handshake lemma)**: har bir qo'l siqishda ikki kishi qatnashadi.

## Amalga oshirish

Jadvaldagi $v$-qator kodda — `adj[v]` ro'yxati. `adj` — ichida `vector` lar turgan `vector`, uni "Prefiks yig'indi" darsida ko'rgansiz.

> [!NOTE] C++ eslatma: `binary_search`
> `binary_search(a.begin(), a.end(), x)` saralangan `a` da `x` bor-yo'qligini `true` yoki `false` qilib qaytaradi. "Ikkilik qidiruv asoslari" darsidagi `lower_bound` o'rinni topardi, bu esa faqat "bor" yoki "yo'q" deydi.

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
        adj[v].push_back(u);  // ko'cha ikki tomonlama
    }

    for (int v = 1; v <= n; v++) {
        cout << adj[v].size() << (v == n ? '\n' : ' ');
        sort(adj[v].begin(), adj[v].end());  // binary_search uchun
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

- Uchlar 1 dan boshlanadi, shuning uchun `adj` da $n+1$ ta ro'yxat bor. `adj[0]` ishlatilmaydi.
- Saralash ro'yxat uzunligini o'zgartirmaydi, daraja o'sha-o'sha qoladi.
- `int` yetadi: uch raqamlari ham, darajalar ham $2\cdot10^5$ dan oshmaydi.

> [!IMPORTANT]
> Keyingi graf darslarida ham shu belgilar ishlatiladi: $n$ — uchlar soni, $m$ — qirralar soni, uchlar 1 dan $n$ gacha, `adj` — qo'shnilik ro'yxati.

## Misol

Endi $n=4$, $m=3$ va qirralar `3 1`, `4 3`, `1 4` bo'lsin. 2-uchga qirra kelmaydi. Har bir qatorda bitta qirra o'qiladi va ikkita ro'yxat o'zgaradi. Ustunlar — `adj[1]`, `adj[2]`, `adj[3]`, `adj[4]`, chiziqcha — bo'sh ro'yxat:

| № | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|
| 1 | $3$ | — | $1$ | — |
| 2 | $3$ | — | $1,4$ | $3$ |
| 3 | ? | ? | ? | ? |

1. `3 1`: `adj[3]` ga 1, `adj[1]` ga 3 yozildi.
2. `4 3`: `adj[4]` ga 3, `adj[3]` ga 4 yozildi. Yangi son doim ro'yxat oxiriga tushadi.

Keyin ro'yxatlar saralanadi va so'rovlar keladi:

| `u` | `v` | Ro'yxat | Javob |
|---|---|---|---|
| 1 | 2 | $\mathtt{adj[1]}$ | `NO` |
| 4 | 1 | ? | ? |
| 2 | 3 | ? | ? |

"?" turgan qatorlarni o'zingiz to'ldiring. Saralash qaysi ro'yxatni o'zgartiradi? Dastur birinchi qatorda nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|
| 3 | $3,4$ | — | $1,4$ | $3,1$ |

Birinchi chiqish qatori: `2 0 2 2`, yig'indisi $6=2\cdot3$. Saralash faqat `adj[4]` ni o'zgartiradi: $3,1$ o'rniga $1,3$.

`4 1` so'rovida `adj[4]` dan 1 topiladi: `YES`. `2 3` so'rovida `adj[2]` bo'sh: `NO`.

</details>

## Murakkablik

Ro'yxatlarni to'ldirish — $n+2m$ ga yaqin amal. Ro'yxatlarda jami $2m$ ta son bor, ularni saralash $O(m\log m)$ dan oshmaydi. Har bir so'rov — bitta ikkilik qidiruv, $O(\log n)$.

Umumiy vaqt **$O(n+m\log m+q\log n)$**. Eng katta cheklovda saralash taxminan $4\cdot10^5\cdot18=7{,}2\cdot10^6$ ta taqqoslash oladi. So'rovlarga $2\cdot10^5\cdot18=3{,}6\cdot10^6$ ta kerak. Sodda usulda $4\cdot10^{10}$ ta edi.

Xotira **$O(n+m)$**. Biz o'lchaganimizda dastur eng katta kirishda 15 MB atrofida xotira oldi. Matritsaga 40 GB kerak bo'lardi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n` va `m` (panjarada `rows`, `cols` va `grid`) allaqachon o'qilgan.

### Yo'naltirilgan graf

"Turnirda $m$ ta o'yin bo'ldi, `u v` qatori $u$ o'yinchi $v$ ni yutganini bildiradi. Kim birorta ham o'yinda yutqazmagan?"

Bu yerda qirra bir tomonlama, u $u\to v$ deb yoziladi. Bunday graf **yo'naltirilgan graf (directed graph)** deyiladi. Uchdan chiqadigan qirralar soni — **chiqish darajasi**, uchga kiradiganlari — **kirish darajasi**. Yutqazmaganlarning kirish darajasi 0.

```cpp
vector<vector<int>> adj(n + 1);
vector<int> indeg(n + 1, 0);  // kirish darajasi
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    adj[u].push_back(v);      // faqat u -> v
    indeg[v]++;
}
// Chiqish darajasi: adj[v].size()
```

### Vaznli graf

"Har bir ko'chaning uzunligi $w$ berilgan. $v$ chorrahaga tutashgan ko'chalarning umumiy uzunligini toping."

Qirraga biriktirilgan son **vazn (weight)**, bunday graf esa **vaznli graf (weighted graph)** deyiladi. `adj` da qo'shni bilan birga vaznni ham saqlaymiz. Qirralar ro'yxatida esa $(u,v,w)$ uchligi turadi. `pair` "Ikki ko'rsatkich", `auto [to, w]` esa "Greedy algoritmlar" darsidan tanish.

```cpp
vector<vector<pair<int, int>>> adj(n + 1);  // {qo'shni, vazn}
for (int i = 0; i < m; i++) {
    int u, v, w;
    cin >> u >> v >> w;
    adj[u].push_back({v, w});
    adj[v].push_back({u, w});
}
long long total = 0;
for (auto [to, w] : adj[v]) total += w;  // v — so'ralgan uch
```

### Panjara — yashirin graf

"Labirintda `.` — bo'sh katak, `#` — devor. Yonma-yon turgan bo'sh kataklar juftligi nechta?"

Bo'sh kataklar — uchlar, yonma-yon turgan juftliklar — qirralar. Qo'shnilarni saqlamaymiz, ularni "Murakkab implementatsiyali masalalar" darsidagi `dx`/`dy` bilan hisoblaymiz. Bunday graf **yashirin graf (implicit graph)** deyiladi.

```cpp
const int dx[4] = {-1, 0, 1, 0};
const int dy[4] = {0, 1, 0, -1};
long long edges = 0;
for (int x = 0; x < rows; x++)
    for (int y = 0; y < cols; y++) {
        if (grid[x][y] == '#') continue;
        for (int d = 0; d < 4; d++) {
            int nx = x + dx[d], ny = y + dy[d];
            if (nx < 0 || nx >= rows || ny < 0 || ny >= cols) continue;
            if (grid[nx][ny] == '.') edges++;
        }
    }
edges /= 2;  // har bir qirra ikkala uchidan sanaldi
```

`..#` va `...` qatorli panjarada javob 5. Oxiridagi bo'lish — qo'l siqishlar lemmasining o'zi.

## Ko'p uchraydigan xatolar

### `adj(n)` deb e'lon qilish

Uchlar 1 dan $n$ gacha bo'lsa, `vector<vector<int>> adj(n)` da `adj[n]` yo'q. $n=2$ va `1 2` qirrasida dastur massivdan tashqariga yozadi: yiqilishi yoki tasodifiy son chiqarishi mumkin. Tuzatish: `adj(n + 1)`.

### Teskari tomonni unutish

Faqat `adj[u].push_back(v)` yozilsa, ko'cha bir tomonlama bo'lib qoladi. Qarshi misol: $n=2$, bitta `1 2` qirrasi, `2 1` so'rovi. Darajalar `1 1` o'rniga `1 0`, javob `YES` o'rniga `NO` chiqadi. Tuzatish: `adj[v].push_back(u)` ni ham yozing.

### Matritsani katta $n$ da yaratish

$n=2\cdot10^5$ da `g` ga 40 GB kerak, dastur xotira chegarasidan oshib ketadi. Tuzatish: kod yozishdan oldin $n^2$ ni hisoblang. U xotiraga sig'masa, `adj` ni tanlang.

### Saralashni unutish

> [!WARNING]
> `sort` siz `binary_search` xato bermaydi, faqat ba'zan noto'g'ri javob beradi. Namunada `adj[5]` da sonlar $4,2$ tartibida turadi va `5 2` so'roviga `NO` chiqadi. Qolgan uchta javob to'g'ri, shuning uchun xato sezilmay qolishi mumkin. Tuzatish: birinchi so'rovdan oldin hamma ro'yxatni saralang.

## Xulosa

- Graf — uchlar va ularni juft-juft tutashtiradigan qirralar.
- Qo'shnilik ro'yxatida har bir uchning yonida qo'shnilari turadi, xotira $O(n+m)$.
- Yo'naltirilmagan qirra ikkala uchining ro'yxatiga yoziladi, yo'naltirilgani — bittasiga.
- Darajalar yig'indisi doim $2m$, ya'ni juft son.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "$n$ ta shahar, $m$ ta yo'l", do'stlar, kabellar | graf, qo'shnilik ro'yxati `adj` |
| "$u$ dan $v$ ga bir tomonlama", "yutdi", "obuna" | yo'naltirilgan graf |
| har bir bog'lanishning uzunligi yoki narxi bor | vaznli graf, `{qo'shni, vazn}` |
| labirint, yonma-yon kataklar | yashirin graf, `dx`/`dy` |
| $n,m\le2\cdot10^5$, ichki sikl har safar hamma qirralarni ko'radi | faqat bitta uchning ro'yxatini ko'ring |

**Ishlamaydi:** `adj` faqat to'g'ridan-to'g'ri qo'shnilikni biladi. "1 dan 5 ga bir necha ko'cha orqali borsa bo'ladimi?" savoliga ro'yxatning o'zi javob bermaydi. Buning uchun grafni aylanib chiqish kerak, u kursning keyingi qismida.

**Adashtirmang:** $n\le2000$ va "qirra bormi?" so'rovlari ko'p bo'lsa, matritsa soddaroq va tezroq.

Keyingi darsda rekursiyaga qaytamiz va bir xil chaqiruvlarni eslab qolishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Graf | Graph | Uchlar va ularni tutashtiruvchi qirralardan iborat tuzilma. |
| Uch | Vertex | Grafdagi bitta obyekt, odatda 1 dan $n$ gacha raqamlanadi. |
| Qirra | Edge | Ikki uchni tutashtiruvchi bog'lanish. |
| Daraja | Degree | Uchga tutashgan qirralar soni, $\deg(v)$. |
| Yo'naltirilgan graf | Directed graph | Qirralari bir tomonlama bo'lgan graf. |
| Vaznli graf | Weighted graph | Har bir qirrasiga son (vazn) biriktirilgan graf. |
| Qo'l siqishlar lemmasi | Handshake lemma | Darajalar yig'indisi $2m$ ga teng. |
| Qo'shnilik matritsasi | Adjacency matrix | $n\times n$ jadval: `g[u][v]` — qirra bor-yo'qligi. |
| Qo'shnilik ro'yxati | Adjacency list | Har bir uch uchun qo'shnilari ro'yxati. |
| Qirralar ro'yxati | Edge list | Qirralarning kiritilgan tartibdagi ro'yxati. |
| Sirtmoq | Self-loop | Uchni o'ziga tutashtiradigan qirra. |
| Karrali qirralar | Multiple edges | Bir juft uch orasidagi bir nechta qirra. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $n=4$, qirralar `1 2`, `2 3`, `3 1`, `3 4`. Har bir uchning darajasini toping va yig'indini $2m$ bilan solishtiring.
2. 5 ta uchli grafda har bir uchning darajasi 3 bo'lishi mumkinmi?
3. Bu yerda qaysi saqlash usuli mos: $n=1000$, $q=10^6$ ta "qirra bormi?" so'rovi? $n=10^5$, $m=10^5$ bo'lsa-chi?
4. Xato qayerda? Yo'naltirilgan grafda `adj[u].push_back(v); adj[v].push_back(u);` yozilgan.
5. $3\times3$ o'lchamli, devorsiz panjarada nechta qirra bor?

<details>
<summary>Javoblarni ko'rish</summary>

1. Darajalar 2, 2, 3, 1. Yig'indi $8=2\cdot4$.
2. Yo'q. Yig'indi $5\cdot3=15$ bo'lardi, u esa doim juft bo'lishi kerak.
3. $n=1000$ da matritsa: 1 MB atrofida, har bir javob $O(1)$. $n=10^5$ da matritsaga $10^{10}$ ta katak kerak, shuning uchun `adj`.
4. Ikkinchi qator ortiqcha: u bo'lmagan $v\to u$ qirrasini qo'shadi.
5. 12 ta: 6 ta gorizontal va 6 ta vertikal. Darajalar yig'indisi $4\cdot2+4\cdot3+4=24$.

</details>
