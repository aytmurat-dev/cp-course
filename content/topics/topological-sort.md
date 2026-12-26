---
summary: "Bir-biriga bog'liq ishlarni to'g'ri tartibga qo'yish: Kahn algoritmi, siklni sezish, DFS usuli va eng uzun yo'l."
prerequisites: [dfs, bfs]
---

## Kirish

Universitetda "Algoritmlar" fanidan oldin "Dasturlash asoslari" o'qiladi. Boshqa fanlarning ham o'z talablari bor. Talaba hamma fanlarni bittadan o'qimoqchi, lekin har birining talablari oldinroq bajarilgan bo'lishi kerak. A uchun B, B uchun esa A kerak bo'lsa, bunday tartib umuman yo'q.

Bu darsda shunday tartibni tez tuzishni va u mavjud emasligini aniqlashni o'rganasiz.

## Muammo

1 dan $n$ gacha raqamlangan fanlar va $m$ ta talab bor. `u v` talabi — $u$ fan $v$ dan oldin o'qiladi. Hamma talablar bajariladigan tartibni toping.

Bu — "Graflar va ularni saqlash" darsidagi yo'naltirilgan graf: fanlar — uchlar, talab — $u\to v$ qirrasi.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — $u\to v$ qirrasi.
- **Chiqish:** $n$ ta uch topilgan tartibda. Bir nechta javob bo'lsa, istalganini chiqaring. Tartib mavjud bo'lmasa, $-1$.
- **Cheklovlar:** $1\le n\le10^5$, $0\le m\le2\cdot10^5$, $1\le u,v\le n$, $u\ne v$. Bir talab bir necha marta takrorlanishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
7 6
1 3
2 3
3 4
1 5
5 4
4 6
```

Chiqish:

```text
1 2 7 5 3 4 6
```

Masalan, 4-fan 3 va 5 dan keyin turibdi. 7 hech kimga bog'liq emas, uning o'rni istalgan joyda. Shuning uchun `1 2 3 5 4 6 7` ham to'g'ri javob.

Sodda usul: hamma talablarni ko'rib, talabi qolmagan bitta fanni topamiz. Uni tartibga yozamiz va ro'yxatdan o'chiramiz. Keyin hammasini boshidan takrorlaymiz.

Bu $n$ ta takrorlash, har birida $n+m$ ga yaqin amal bor. Eng katta cheklovda $10^5\cdot3\cdot10^5=3\cdot10^{10}$ — 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? Bitta fan o'chirilganda faqat undan keyin keladigan fanlar o'zgaradi. Sodda usul esa har safar hamma talablarni qayta sanaydi.

## G'oya

### Qolgan talablarni sanaymiz

Namunani qo'lda yechamiz. Har bir fan yonida unga hali nechta talab qolganini yozib boramiz.

![Namuna graf: 7 ta uch, 6 ta yo'naltirilgan qirra. 1, 2 va 7 uchlarga birorta ham qirra kirmaydi, ular sariq rangda.](/topics/topological-sort/topological-sort-fanlar.svg)

Sariq uchlarga strelka kirmaydi: ularning talabi yo'q, hozir o'qisa bo'ladi. Ular navbatga turadi: 1, 2, 7. Jadvalda har bir ustun — bitta fan, son — qolgan talablari, × — o'qilgan fan:

| Fan | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ | $7$ |
|---|---|---|---|---|---|---|---|
| — | $0$ | $0$ | $2$ | $2$ | $1$ | $1$ | $0$ |
| 1 | × | $0$ | $1$ | $2$ | $0$ | $1$ | $0$ |
| 2 | × | × | $0$ | $2$ | $0$ | $1$ | $0$ |
| 7 | × | × | $0$ | $2$ | $0$ | $1$ | × |
| 5 | × | × | $0$ | $1$ | × | $1$ | × |
| 3 | × | × | × | $0$ | × | $1$ | × |
| 4 | × | × | × | × | × | $0$ | × |

1. 1 ni o'qidik. 3 va 5 ga bittadan talab kamaydi. 5 da 0 qoldi, u navbat oxiriga turadi.
2. 2 ni o'qidik. 3 da ham 0 qoldi. Navbat: 7, 5, 3.
3. 7 dan strelka chiqmaydi, hech narsa o'zgarmaydi.
4. 5 ni o'qidik. 4 da hali bitta talab bor.
5. 3 ni o'qidik. 4 da 0 qoldi, u navbatga turadi.
6. 4 ni o'qidik. Endi 6 ning ham talabi yo'q.

Oxirida 6 ni o'qiymiz. Tartib: 1, 2, 7, 5, 3, 4, 6.

**Fanni o'qish faqat undan chiqqan strelkalarni o'chiradi. Talabi 0 ga tushgan fan darhol tayyor bo'ladi.**

### Usulning nomi

Har bir $u\to v$ qirrada $u$ oldin turadigan tartib **topologik tartib (topological order)**, uni topish esa **topologik saralash (topological sort)** deyiladi. "Qolgan talablar soni" — uchning kirish darajasi, faqat o'qilmagan fanlardan keladigan qirralar bo'yicha. Biz bajargan usul **Kahn algoritmi (Kahn's algorithm)**:

1. Har bir uchning kirish darajasini sanaymiz.
2. Darajasi 0 bo'lgan **hamma** uchlarni navbatga qo'yamiz.
3. Navbat boshidagi $v$ ni olib, tartib oxiriga yozamiz.
4. $v$ dan qirra boradigan har bir uchning darajasini 1 ga kamaytiramiz. 0 chiqsa, uni navbatga qo'yamiz.
5. Navbat bo'shaguncha 3-qadamga qaytamiz. Tartibda $n$ tadan kam uch bo'lsa, javob $-1$.

Oxirgi qadamning sababini ko'ramiz. Namunaga $6\to1$ qirrasini qo'shsak, $1\to5\to4\to6\to1$ yopiq yo'li chiqadi. Qirralar yo'nalishida yurib, boshlang'ich uchga qaytadigan bunday yo'l **yo'naltirilgan sikl (directed cycle)** deyiladi. Undagi har bir uch o'zidan oldingisini kutadi, shuning uchun hech biri tayyor bo'lmaydi.

Yo'naltirilgan sikli yo'q graf **siklsiz yo'naltirilgan graf (directed acyclic graph, DAG)** deyiladi.

> [!IMPORTANT]
> Topologik tartib har bir DAG da mavjud, siklli grafda esa yo'q. Kahn algoritmi $n$ tadan kam uch chiqarsa, grafda sikl bor.

> [!NOTE]
> To'xtang va o'ylang: topologik tartib qachon yagona bo'ladi?

<details>
<summary>Javobni ko'rish</summary>

Har qadamda navbatda aynan bitta uch tursa. Ikkita uch tursa, istalganini oldin olish mumkin va tartiblar har xil chiqadi. Namunada boshidanoq uchta tayyor uch bor, shuning uchun javob ko'p.

</details>

### Nega bu to'g'ri?

Uch navbatga faqat darajasi 0 bo'lganda tushadi. Bu paytda unga qirra yuborgan hamma uchlar allaqachon tartibda turibdi. Namunada 4 faqat 5 va 3 dan keyin tayyor bo'ldi. Demak, birorta ham talab buzilmaydi.

Navbat bo'shab, ba'zi uchlar qolib ketsa, ularning har biri yana bir qolgan uchni kutyapti. Bunday kutish faqat siklda yopiladi.

<details>
<summary>To'liq isbot</summary>

Qolib ketgan uchlardan birini olamiz. Uning darajasi musbat, demak unga boshqa qolgan uchdan qirra kiradi. O'sha uchga o'tamiz va yana orqaga yuramiz. Qolgan uchlar soni chekli, shuning uchun qaysidir uchga ikkinchi marta kelamiz. Ikki uchrashuv orasidagi yo'l — yo'naltirilgan sikl.

Aksincha, siklli grafda topologik tartib yo'q. Tartib bor deb faraz qilaylik. Sikl uchlaridan tartibda birinchi turganiga sikldagi oldingi uchdan qirra kiradi. O'sha uch esa tartibda keyinroq turibdi — ziddiyat.

</details>

## Amalga oshirish

Jadvaldagi sonlar — `indeg`, o'qilgan fanlar ro'yxati — `order`. Navbat "Kenglik bo'yicha qidiruv (BFS)" darsidagi `queue`.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);  // chiqarilmagan uchlardan keladigan qirralar
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        indeg[v]++;
    }

    queue<int> q;
    for (int v = 1; v <= n; v++)
        if (indeg[v] == 0) q.push(v);

    vector<int> order;
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        order.push_back(v);
        for (int to : adj[v]) {
            indeg[to]--;  // v -> to qirrasi o'chdi
            if (indeg[to] == 0) q.push(to);
        }
    }

    if ((int)order.size() < n) {  // sikl bor
        cout << -1 << '\n';
        return 0;
    }
    for (int v : order) cout << v << ' ';
    cout << '\n';
    return 0;
}
```

- Qirra faqat `adj[u]` ga yoziladi: graf yo'naltirilgan.
- `visited` kerak emas. `indeg[v]` 0 ga bir marta tushadi, shuning uchun uch navbatga ham bir marta qo'yiladi.
- Takroriy qirra xalaqit bermaydi: u darajani ikki marta oshiradi va ikki marta kamaytiradi.

## Misol

$n=5$, qirralar `2 5`, `2 1`, `5 1`, `1 4`, `4 3`, `3 4`. Boshlang'ich darajalar 1 dan 5 gacha uchlar uchun: $2,0,1,2,1$. Navbatda faqat 2 bor.

Har bir qatorda bitta qirra o'chadi. "Daraja" — kamaytirilgandan keyingi `indeg[to]`:

| № | `v` | `to` | Daraja | Harakat |
|---|---|---|---|---|
| 1 | 2 | 5 | 0 | navbatga |
| 2 | 2 | 1 | 1 | kutadi |
| 3 | 5 | 1 | ? | ? |
| 4 | 1 | 4 | ? | ? |

Oxirgi ikki qatorni o'zingiz to'ldiring. Undan keyin navbatda nima qoladi va dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | `v` | `to` | Daraja | Harakat |
|---|---|---|---|---|
| 3 | 5 | 1 | 0 | navbatga |
| 4 | 1 | 4 | 1 | kutadi |

Navbat bo'sh, `order` da 2, 5, 1 bor. $3<5$, shuning uchun dastur `-1` chiqaradi. 3 va 4 bir-birini kutyapti: $4\to3\to4$ — sikl.

</details>

## Murakkablik

Har bir uch navbatga ko'pi bilan bir marta tushadi, har bir qirra ko'pi bilan bir marta o'chadi. Vaqt **$O(n+m)$**: eng katta cheklovda $3\cdot10^5$ ga yaqin qadam. Sodda usulda $3\cdot10^{10}$ edi.

Xotira **$O(n+m)$**: `adj`, `indeg`, `order` va navbat. Rekursiya yo'q, shuning uchun uzun zanjirda ham stek to'lmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `adj`, `indeg` va `order` asosiy dasturdagidek.

### Leksikografik eng kichik tartib

"Mos tartiblar bir nechta bo'lsa, leksikografik eng kichigini chiqaring."

**Leksikografik tartib (lexicographic order)** — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagi lug'aviy tartibning boshqa nomi. Birinchi o'rinda iloji boricha kichik uch tursin. Demak, har safar tayyor uchlarning *eng kichigini* olamiz. Buning uchun `queue` o'rniga **ustuvor navbat (priority queue)** kerak.

> [!NOTE] C++ eslatma: `greater<int>`
> `priority_queue<int>` tepasida eng katta element turadi. `priority_queue<int, vector<int>, greater<int>>` da esa eng kichigi. `push` va `pop` $O(\log n)$, `top` — $O(1)$.

```cpp
priority_queue<int, vector<int>, greater<int>> q;
// ... boshlang'ich uchlar o'sha-o'sha qo'yiladi
int v = q.top();  // q.front() o'rniga
```

Namunada `1 2 3 5 4 6 7` chiqadi. Vaqt $O(n\log n+m)$.

### DFS usuli: chiqish tartibi

"Graf DAG ekani ma'lum. Istalgan topologik tartibni chiqaring."

"Chuqurlik bo'yicha qidiruv (DFS)" darsidagi `dfs` ga bitta qator qo'shamiz: uchdan qaytayotganda uni ro'yxatga yozamiz.

```cpp
void dfs(int v) {
    visited[v] = 1;
    for (int to : adj[v])
        if (!visited[to]) dfs(to);
    order.push_back(v);  // chiqishda
}

// main ichida:
for (int v = 1; v <= n; v++)
    if (!visited[v]) dfs(v);
reverse(order.begin(), order.end());
```

$v$ dan boriladigan hamma uchlar undan oldin yoziladi. Ro'yxatni teskari o'girsak, $v$ ularning oldiga o'tadi. Namunada `7 2 1 5 3 4 6` chiqadi. Bu kod siklni sezmaydi: siklli grafda ham noto'g'ri tartib chiqaraveradi.

### DAG da eng uzun yo'l

"Bir semestrda istalgancha fan o'qish mumkin, lekin hamma talablar oldingi semestrlarda bajarilgan bo'lsin. Kamida nechta semestr kerak?"

`sem[v]` — $v$ ni o'qish mumkin bo'lgan eng erta semestr. Bu — "Dinamik dasturlashga kirish" darsidagi DP, topologik tartib esa hisoblash tartibini beradi. $v$ ga navbat kelganda uning hamma talablari hisoblangan:

```cpp
vector<int> sem(n + 1, 1);
for (int v : order)
    for (int to : adj[v])
        sem[to] = max(sem[to], sem[v] + 1);
int ans = *max_element(sem.begin() + 1, sem.end());
```

Namunada javob 4: 1, 3, 4, 6 fanlari ketma-ket o'qiladi. Ba'zan qiymat $v$ *dan chiqadigan* uchlarga bog'liq bo'ladi. Unda `order` ni oxiridan boshiga ko'ramiz, bu **teskari topologik tartib (reverse topological order)**.

## Ko'p uchraydigan xatolar

### Qirrani teskari o'qish

"`u v` — $u$ uchun $v$ kerak" degan shartda qirra $v\to u$ bo'ladi. Uni $u\to v$ deb yozsangiz, tartib teskari chiqadi. Qarshi misol: $n=2$, `1 2` — "1 uchun 2 kerak". `2 1` o'rniga `1 2` chiqadi. Tuzatish: kim oldin turishini aniqlab, `adj[v].push_back(u)` va `indeg[u]++` yozing.

### Siklni tekshirmaslik

> [!WARNING]
> `order.size() < n` tekshiruvi bo'lmasa, siklsiz testlarda hammasi to'g'ri ishlaydi. Siklda esa chala tartib chiqadi. Qarshi misol: namunaga `6 1` qo'shilsa, `-1` o'rniga `2 7` chiqadi. Tuzatish: oxirida uchlar sonini $n$ bilan solishtiring.

### Navbatga faqat bitta uch qo'yish

BFS dagidek faqat 1-uchdan boshlasak, 2 va 7 hech qachon navbatga tushmaydi. Namunada `order` da 1 va 5 qoladi, dastur esa `-1` chiqaradi. Tuzatish: darajasi 0 bo'lgan hamma uchlarni qo'ying.

### DFS da kirishda yozish

`order.push_back(v)` `dfs` boshida tursa, tartib buziladi. Qarshi misol: $1\to2$, $3\to2$. Teskari o'girmasak `1 2 3`, o'girsak `3 2 1` chiqadi — ikkalasi ham xato. Tuzatish: chiqishda yozing.

## Xulosa

- Topologik tartibda har bir $u\to v$ qirrada $u$ oldin turadi. U faqat DAG da mavjud.
- Kahn algoritmi kirish darajasi 0 bo'lgan uchlarni navbat bilan chiqaradi, vaqt $O(n+m)$.
- $n$ tadan kam uch chiqsa, grafda sikl bor.
- DFS dagi chiqish tartibining teskarisi ham topologik tartib.
- Topologik tartibda DP hisoblash mumkin: oldingi uchlar doim tayyor.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "$u$ ishi $v$ dan oldin", talablar, bog'liqliklar | topologik saralash |
| "tartib mavjudmi?", "aylanma bog'liqlik bormi?" | Kahn va chiqqan uchlar sonini tekshirish |
| "leksikografik eng kichik tartib" | `queue` o'rniga `priority_queue` |
| "kamida nechta bosqich", "eng uzun zanjir" | topologik tartibda DP |
| $n\le10^5$, sodda usul har safar tayyor ishni qidiradi | `indeg` ni saqlab, faqat o'zgarganini yangilash |

**Ishlamaydi:** qirralar yo'naltirilmagan bo'lsa. Unda "kim oldin" degan ma'lumot yo'q. Siklli grafda ham tartib yo'q, faqat $-1$ deya olamiz.

**Adashtirmang:** BFS da uch navbatga *birinchi* marta uchraganda tushadi. Kahn algoritmida esa unga kiradigan *oxirgi* qirra o'chganda.

Keyingi darsda siklni faqat sezmay, uning uchlarini ham chiqarishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Topologik tartib | Topological order | Har bir $u\to v$ qirrada $u$ oldin turadigan tartib. |
| Topologik saralash | Topological sort | Topologik tartibni topish. |
| Yo'naltirilgan sikl | Directed cycle | Qirralar yo'nalishida yurib, boshlang'ich uchga qaytadigan yopiq yo'l. |
| Siklsiz yo'naltirilgan graf | Directed acyclic graph (DAG) | Yo'naltirilgan sikli yo'q graf. |
| Kahn algoritmi | Kahn's algorithm | Kirish darajasi 0 bo'lgan uchlarni navbat bilan chiqaradigan usul. |
| Ustuvor navbat | Priority queue | Har safar eng katta yoki eng kichik elementni beradigan tuzilma. |
| Leksikografik tartib | Lexicographic order | Lug'aviy tartib: birinchi farq qilgan o'rin hal qiladi. |
| Teskari topologik tartib | Reverse topological order | Topologik tartibning oxiridan boshiga o'qilishi. |

### O'zingizni tekshiring

1. Qo'lda bajaring: namunaga `2 5` qo'shilsa, dastur qaysi tartibni chiqaradi?
2. $3\to1$, $3\to2$, $1\to2$ grafida nechta topologik tartib bor?
3. Bu yerda shu usul ishlaydimi? "Do'stlar juftliklari berilgan. Ularni shunday tartiblangki, do'stlar yonma-yon tursin."
4. Xato qayerda? `indeg[to]--` dan keyin `if (indeg[to] <= 1) q.push(to);` yozilgan.
5. Kahn algoritmida `queue` o'rniga stek olsak, ya'ni oxirgi qo'yilgan uch birinchi olinsa, tartib to'g'ri bo'ladimi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `1 2 7 3 5 4 6`. Endi 5 ning ikkita talabi bor. 2 o'qilganda avval 3, keyin 5 tayyor bo'ladi.
2. Bitta: `3 1 2`. Navbatda har safar bitta uch turadi.
3. Yo'q. Do'stlikda "kim oldin" degan yo'nalish yo'q, talab ham boshqacha.
4. Uch bitta talabi qolganda ham navbatga tushadi. Namunada 1 o'qilgach, 3-fan darhol navbatga turadi, holbuki 2 hali o'qilmagan. Keyin u navbatga yana bir marta qo'yiladi.
5. Ha. Muhimi — uch faqat tayyor bo'lganda olinadi, tayyorlarning qaysi biri olinishi muhim emas. Namunada `7 2 1 5 3 4 6` chiqadi.

</details>
