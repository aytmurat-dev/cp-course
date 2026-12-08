---
summary: "Yo'naltirilgan siklsiz grafda uchlarni qirralar yo'nalishida tartiblash: Kahn algoritmi, sikl aniqlash va DFS usuli."
prerequisites: [dfs, bfs]
---

## Kirish

Universitetda fanlar bir-biriga bog'liq: "Algoritmlar" fanini o'qish uchun avval "Dasturlash asoslari" va "Diskret matematika" o'qilgan bo'lishi kerak. Bu kursning o'zida ham har bir darsning "avval o'qing" ro'yxati bor. Talaba barcha fanlarni bittadan, har birini uning talablari bajarilgandan keyin o'qiydigan tartib tuzmoqchi. Talablar aylanib qolsa ("A uchun B kerak, B uchun esa A"), bunday tartib umuman yo'q. Bu darsda shunday tartibni $O(n+m)$ vaqtda topishni, aylanma talablarni aniqlashni va tartib ustida hisob-kitob qilishni o'rganasiz.

## Muammo

$n$ ta fan 1 dan $n$ gacha raqamlangan, $m$ ta talabning har biri "$u$ fan $v$ fandan oldin o'qilishi kerak" degani. Bu — "Graflar va ularni saqlash" darsidagi yo'naltirilgan graf, talab esa $u\to v$ qirrasi. Uchlarni shunday tartiblangki, har bir $u\to v$ qirrada $u$ tartibda $v$ dan oldin tursin. Bunday tartib **topologik tartib (topological order)**, uni topish esa **topologik saralash (topological sort)** deyiladi.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — $u\to v$ qirrasi.
- **Chiqish:** topologik tartib mavjud bo'lsa, $n$ ta son — uchlar shu tartibda; bir nechta javob bo'lsa, istalganini chiqaring. Mavjud bo'lmasa, $-1$.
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

Har bir talab bajarilgan: masalan, 4-fan 3 va 5 dan keyin, 6 esa 4 dan keyin turibdi. 7-fan hech kimga bog'liq emas, uni istalgan joyga qo'yish mumkin, shuning uchun `1 2 3 5 4 6 7` kabi tartiblar ham to'g'ri. Namunaga `6 1` qatori qo'shilsa, $1\to5\to4\to6\to1$ sikli paydo bo'ladi va javob $-1$.

"To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagidek barcha $n!$ tartibni tekshirsak, $n=12$ da ham $479\,001\,600$ ta permutatsiya chiqadi. Aqlliroq usul: har safar barcha qirralarni ko'rib, qolgan uchlar ichidan kiruvchi qirrasi qolmagan uchni topamiz, uni tartibga qo'shib, o'chiramiz. Bu $n$ ta qadam, har biri $O(n+m)$ — jami $10^5\cdot3\cdot10^5=3\cdot10^{10}$ amal, vaqtga sig'maydi.

## G'oya

### Kim birinchi bo'la oladi?

Tartibdagi birinchi fanning talablari yo'q: unga birorta ham qirra kirmaydi. "Graflar va ularni saqlash" darsidagi atama bilan aytsak, uning kirish darajasi 0. Namunada bular 1, 2 va 7. Ulardan birini, masalan 1 ni birinchi qo'yamiz va chiquvchi qirralari bilan birga o'chiramiz. Endi 5 ning talablari qolmadi — u ham tayyor. Har qadamda talablari qolmagan uchlardan birini olib, shu ishni takrorlaymiz.

### Kahn algoritmi

Har safar qirralarni qaytadan sanamaslik uchun `indeg[v]` ni saqlaymiz: $v$ ga hali tartibga qo'shilmagan uchlardan keladigan qirralar soni. $v$ tartibga qo'shilganda undan chiquvchi har bir qirraning oxiri `to` uchun `indeg[to]` ni bittaga kamaytiramiz; u 0 ga tushsa, `to` tayyor. Tayyor uchlar navbatda turadi:

1. Kirish darajasi 0 bo'lgan barcha uchlarni navbatga qo'yamiz.
2. Navbat bo'shaguncha: boshidagi $v$ ni olib, tartib oxiriga yozamiz; har bir qo'shni `to` uchun `indeg[to]--`, natija 0 bo'lsa, `to` ni navbatga qo'yamiz.
3. Tartibda $n$ ta uch bo'lsa — javob, kamroq bo'lsa — $-1$.

Bu usul **Kahn algoritmi (Kahn's algorithm)** deyiladi. U BFS ga o'xshaydi, lekin uch navbatga birinchi tegilganda emas, unga kiruvchi oxirgi qirra o'chirilganda tushadi.

> [!NOTE]
> To'xtang va o'ylang: topologik tartib qachon yagona bo'ladi?

Agar biror paytda navbatda ikkita uch $a$ va $b$ tursa, ulardan istalganini oldin olish mumkin — tartib yagona emas. Demak, yagonalik uchun har qadamda navbatda aynan bitta uch bo'lishi kerak. Bu tartibdagi har ikki qo'shni uch qirra bilan tutashganini bildiradi: keyingi uch faqat oldingisi o'chirilganda tayyor bo'ldi. Namunada navbat boshidanoq $\{1,2,7\}$, shuning uchun tartiblar ko'p.

### Sikl va DAG

Uchlari takrorlanmaydigan $v_1\to v_2\to\dots\to v_k\to v_1$ ($k\ge2$) — **yo'naltirilgan sikl (directed cycle)**. Sikl bo'lsa, topologik tartib yo'q: sikl uchlaridan tartibda eng oldin turgani $v_i$ bo'lsin, unga sikldagi oldingi uchdan qirra kiradi, o'sha uch esa tartibda keyinroq. Yo'naltirilgan sikli yo'q graf **siklsiz yo'naltirilgan graf (directed acyclic graph, DAG)** deyiladi. Quyida ko'ramiz: DAG da Kahn algoritmi doim barcha $n$ ta uchni chiqaradi, sikl bo'lsa esa — yo'q.

### Nega bu to'g'ri?

**O'zgarmas shart:** `indeg[v]` — $v$ ga hali chiqarilmagan uchlardan keladigan qirralar soni (takroriy qirralar har biri alohida). Boshida hech kim chiqarilmagan, shart to'g'ri. $v$ chiqarilganda uning har bir chiquvchi qirrasi bo'yicha aynan bittadan ayiramiz — shart saqlanadi.

**Chiqarilgan tartib to'g'ri.** Uch navbatga faqat `indeg` 0 bo'lganda tushadi, ya'ni uning barcha kiruvchi qo'shnilari allaqachon chiqarilgan. Demak, har bir $u\to v$ qirrada $u$ tartibda $v$ dan oldin.

**$n$ tadan kam uch chiqsa, sikl bor.** Chiqmay qolgan uchlar to'plami $R$ bo'lsin. Darajasi 0 ga tushgan har bir uch navbatga qo'yilib, chiqarilgan; navbat esa bo'sh. Demak, $R$ dagi har bir uchning `indeg` i musbat: unga $R$ ning o'zidan qirra kiradi. $R$ dagi istalgan uchdan kiruvchi qirralar bo'ylab orqaga yuramiz: $v\leftarrow u_1\leftarrow u_2\leftarrow\dots$, hamma qadam $R$ ichida. $|R|$ qadamdan keyin qaysidir uch takrorlanadi, ikki uchrashuv orasidagi bo'lak esa yo'naltirilgan sikl.

Birgalikda: graf DAG bo'lsa, Kahn barcha uchlarni to'g'ri tartibda chiqaradi; sikl bo'lsa, tartib yo'q va algoritm $-1$ deydi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);  // v ga hali chiqarilmagan uchlardan kiruvchi qirralar
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;  // u -> v: u ni v dan oldin
        adj[u].push_back(v);
        indeg[v]++;
    }

    queue<int> q;
    for (int v = 1; v <= n; v++)
        if (indeg[v] == 0) q.push(v);  // talablari yo'q uchlar

    vector<int> order;
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        order.push_back(v);
        for (int to : adj[v]) {
            indeg[to]--;  // v -> to qirrasini o'chiramiz
            if (indeg[to] == 0) q.push(to);
        }
    }

    if ((int)order.size() < n) {  // qolgan uchlar sikl ustida yoki sikldan keyin
        cout << -1 << '\n';
        return 0;
    }
    for (int i = 0; i < n; i++)
        cout << order[i] << (i + 1 == n ? '\n' : ' ');
    return 0;
}
```

- Uchlar 1-indeksli. Har bir $u\to v$ qirra `adj[u]` ga bir marta yoziladi va `indeg[v]` ni oshiradi — "Graflar va ularni saqlash" darsidagi yo'naltirilgan graf varianti.
- Boshlang'ich navbatga **barcha** kirish darajasi 0 bo'lgan uchlar qo'yiladi, qirralarda umuman uchramagan uchlar ham (namunadagi 7).
- Takroriy qirra `indeg` ni ikki marta oshiradi va ikki marta kamaytiradi, shuning uchun hisob to'g'ri qoladi.
- Uch navbatga aynan `indeg` 0 ga tushgan paytda bir marta tushadi; shundan keyin `indeg` qayta kamaymaydi, chunki unga kiruvchi qirralar tugagan.

## Misol

Boshlang'ich kirish darajalari:

| $v$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| `indeg[v]` | 0 | 0 | 2 | 2 | 1 | 1 | 0 |

Ro'yxatlar: `adj[1] = {3, 5}`, `adj[2] = {3}`, `adj[3] = {4}`, `adj[4] = {6}`, `adj[5] = {4}`; 6 va 7 dan qirra chiqmaydi.

| Qadam | Olindi | `indeg` o'zgarishi | Tayyor bo'ldi | Navbat | `order` |
|---|---|---|---|---|---|
| 0 | — | — | 1, 2, 7 | 1 2 7 | — |
| 1 | 1 | `indeg[3]`: 2 → 1, `indeg[5]`: 1 → 0 | 5 | 2 7 5 | 1 |
| 2 | 2 | `indeg[3]`: 1 → 0 | 3 | 7 5 3 | 1 2 |
| 3 | 7 | — | — | 5 3 | 1 2 7 |
| 4 | 5 | `indeg[4]`: 2 → 1 | — | 3 | 1 2 7 5 |
| 5 | 3 | `indeg[4]`: 1 → 0 | 4 | 4 | 1 2 7 5 3 |
| 6 | 4 | `indeg[6]`: 1 → 0 | 6 | 6 | 1 2 7 5 3 4 |
| 7 | 6 | — | — | bo'sh | 1 2 7 5 3 4 6 |

`order` da 7 ta uch — javob `1 2 7 5 3 4 6`. Endi `6 1` qatorini qo'shamiz: `indeg[1] = 1`, boshlang'ich navbat $\{2,7\}$. 2 chiqarilganda `indeg[3]` 1 ga tushadi xolos, 7 dan qirra chiqmaydi va navbat bo'shaydi. `order = {2, 7}`, ikki uch $<7$, javob $-1$. Qolgan 1, 3, 4, 5, 6 — $1\to5\to4\to6\to1$ va $1\to3\to4\to6\to1$ sikllarining uchlari.

## Murakkablik

Har bir uch navbatga bir marta tushadi va bir marta olinadi, har bir qirra bir marta "o'chiriladi". Vaqt **$O(n+m)$**: eng katta chegarada taxminan $10^5+2\cdot10^5=3\cdot10^5$ amal — sodda usuldagi $3\cdot10^{10}$ o'rniga.

Xotira **$O(n+m)$**: ro'yxatlarda $m=2\cdot10^5$ ta `int` (0,8 MB), `indeg` va `order` 0,4 MB dan, navbatda ko'pi bilan $n$ ta uch. Rekursiya yo'q, shuning uchun uzun zanjirda ham stek to'lmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `adj` (va `indeg`) asosiy dasturdagidek to'ldirilgan, DFS variantida esa `visited` nollar bilan to'ldirilgan deb hisoblaymiz.

### Leksikografik eng kichik tartib

Ba'zan javob yagona bo'lishi uchun "leksikografik eng kichik" tartib so'raladi. Leksikografik tartib — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagi lug'aviy tartib: ikki tartibning birinchi farq qilgan o'rnida kichik son turgani kichik. Navbat o'rniga **ustuvor navbat (priority queue)** olamiz: C++ dagi `priority_queue` da `push` element qo'shadi, `top` eng ustuvor elementni qaytaradi, `pop` uni olib tashlaydi; `push` va `pop` $O(\log n)$, `top` esa $O(1)$ vaqt oladi. Odatda tepada eng katta element turadi, `greater<int>` bilan esa eng kichigi:

```cpp
priority_queue<int, vector<int>, greater<int>> pq;  // tepada eng kichik uch
for (int v = 1; v <= n; v++)
    if (indeg[v] == 0) pq.push(v);
vector<int> order;
while (!pq.empty()) {
    int v = pq.top();
    pq.pop();
    order.push_back(v);
    for (int to : adj[v])
        if (--indeg[to] == 0) pq.push(to);
}
```

Namunada `1 2 3 5 4 6 7` chiqadi. Nega eng kichik tayyor uchni olish to'g'ri? Birinchi o'ringa faqat tayyor uch tusha oladi. Eng kichik tayyor uchga qirra kirmaydi, shuning uchun uni birinchi qo'yish hech bir talabni buzmaydi va birinchi o'rinni eng kichik qiladi. Uni o'chirgach, qolgan graf uchun xuddi shu masala qoladi. Har bir uch ustuvor navbatga bir marta tushadi: vaqt $O(n\log n+m)$.

### DFS: teskari chiqish tartibi

"Chuqurlik bo'yicha qidiruv (DFS)" darsidagi `dfs` ga bitta qator qo'shamiz: uch undan boriladigan hamma joy tugagach — chiqishda — ro'yxatga yoziladi. Ro'yxatni teskari o'girsak, topologik tartib chiqadi.

```cpp
vector<int> order;
void dfs(int v) {
    visited[v] = 1;
    for (int to : adj[v])
        if (!visited[to]) dfs(to);
    order.push_back(v);  // v dan chiqish
}
// main: for (int v = 1; v <= n; v++) if (!visited[v]) dfs(v);
//       reverse(order.begin(), order.end());
```

Nega to'g'ri (graf DAG bo'lsa)? $v$ dan `to` ga qirrani ko'rganda `to` yo ko'rilmagan — unda `dfs(to)` hozir, $v$ dan oldin tugaydi; yo uning `dfs` i allaqachon tugagan. Uchinchi hol — `dfs(to)` hali ishlayapti — $v$ ga `dfs(to)` ichida kirilganini, ya'ni `to` dan $v$ ga yo'l borligini bildiradi; shu qirra bilan u sikl hosil qilardi. Demak, `to` doim $v$ dan oldin yoziladi, teskari tartibda esa $v$ oldin turadi. Namunada `7 2 1 5 3 4 6` chiqadi. Rekursiya chuqurligi $n$ gacha yetadi, lekin DFS darsidagi o'lchov bo'yicha $n\le10^5$ da standart stek yetarli. Bu kod siklni sezmaydi; "ishlayapti" va "tugagan" holatlarni ajratib, siklni topishni keyingi darsda o'rganamiz.

### DAG'da eng uzun yo'l

Bir semestrda istalgancha fan o'qish mumkin, lekin fanning barcha talablari oldingi semestrlarda o'qilgan bo'lishi kerak. Kamida nechta semestr kerak? `sem[v]` — $v$ ni o'qish mumkin bo'lgan eng erta semestr: $\text{sem}(v)=1+\max\text{sem}(u)$ barcha $u\to v$ bo'yicha. Uchlarni topologik tartibda ko'rsak, $v$ ga navbat kelganda uning barcha talablari hisoblangan bo'ladi:

```cpp
vector<int> sem(n + 1, 1);  // sem[v] — v ni o'qish mumkin bo'lgan eng erta semestr
for (int v : order)         // order — Kahn bergan topologik tartib
    for (int to : adj[v])
        sem[to] = max(sem[to], sem[v] + 1);
int ans = *max_element(sem.begin() + 1, sem.end());
```

Namunada `sem` $=(1,1,2,3,2,4,1)$ va javob 4: $1\to3\to4\to6$ — eng uzun yo'llardan biri, unda 4 ta uch. Qirralarga vazn $w$ (masalan, vaqt) berilsa, sikl `dp[to] = max(dp[to], dp[v] + w)` ko'rinishini oladi, katta yig'indilar uchun esa `long long` kerak. Agar qiymat chiquvchi qo'shnilarga bog'liq bo'lsa (masalan, $v$ dan **boshlanadigan** eng uzun yo'l), uchlarni **teskari topologik tartibda** — `order` ni oxiridan boshiga — ko'ramiz. Umumiy grafda eng uzun yo'l juda qiyin masala, DAG da esa $O(n+m)$.

## Ko'p uchraydigan xatolar

### Qirra yo'nalishini adashtirish

"`u v` — $u$ uchun $v$ kerak" va "$u$ ni $v$ dan oldin" — qarama-qarshi ma'nolar. Yo'nalishni teskari olsangiz, dastur to'g'ri tartibning teskarisini chiqaradi va "Wrong answer" oladi. Shartdagi misolni qo'lda tekshirib, `adj[u].push_back(v)` mi yoki `adj[v].push_back(u)` mi — aniqlab oling.

### Siklni tekshirmaslik

`order.size() < n` tekshiruvi tushib qolsa, siklli grafda dastur chala tartibni chiqaradi: `6 1` qo'shilgan namunada $-1$ o'rniga `2 7`. Javob tartib bo'lsa, unda doim aynan $n$ ta uch bo'lishi kerak.

### Navbatga faqat bitta manbani qo'yish

Boshida faqat 1-uch (yoki birinchi topilgan manba) navbatga qo'yilsa, boshqa manbalar hech qachon navbatga tushmaydi: ularning `indeg` i boshidan 0, keyin kamaymaydi. Namunada `order = {1, 5}` bo'lib qoladi va dastur sikl yo'q grafga noto'g'ri $-1$ chiqaradi.

### DFS da kirishda yozish

DFS variantida uchni kirishda yozsak, tartib noto'g'ri bo'lishi mumkin. $1\to2$, $3\to2$ grafida kirish tartibi `1 2 3`, lekin 3 ni 2 dan oldin qo'yish kerak. Chiqish tartibi `2 1 3`, teskarisi `3 1 2` — to'g'ri.

> [!WARNING]
> Topologik tartib odatda yagona emas. Shartda "istalganini chiqaring" deyilmagan bo'lsa, qaysi tartib so'ralganini (masalan, leksikografik eng kichik) diqqat bilan o'qing: oddiy navbat ham to'g'ri, lekin boshqa tartib berib, "Wrong answer" olishi mumkin.

## Xulosa

- Topologik tartib — har bir $u\to v$ qirrada $u$ oldin turadigan tartib. U mavjud $\Leftrightarrow$ graf DAG, ya'ni yo'naltirilgan sikl yo'q.
- Kahn algoritmi: `indeg` 0 bo'lgan uchlar navbatda; uchni chiqarib, chiquvchi qirralarini o'chiramiz. Vaqt $O(n+m)$.
- O'zgarmas shart: `indeg[v]` — hali chiqarilmagan uchlardan $v$ ga kiruvchi qirralar soni. Chiqqan uchlar $n$ tadan kam bo'lsa — sikl bor, javob $-1$.
- `priority_queue` bilan — leksikografik eng kichik tartib, $O(n\log n+m)$. DFS dagi chiqish tartibining teskarisi ham topologik tartib.
- Topologik tartib bo'ylab DP: DAG da eng uzun yo'l, semestrlar soni va boshqa "oldingilardan keyingiga" hisoblar.

**Qachon kerak?** "Vazifalarni bog'liqliklarga rioya qilib bajaring", "avval …, keyin …", "aylanma bog'liqlik bormi?", "eng uzun zanjir" kabi shartlarda. Keyingi darsda DFS ga uch rang va vaqt belgilarini qo'shib, siklni nafaqat aniqlashni, balki uning o'zini topib chiqarishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Topologik tartib | Topological order | Har bir $u\to v$ qirrada $u$ oldin turadigan uchlar tartibi. |
| Topologik saralash | Topological sort | Topologik tartibni topish. |
| Yo'naltirilgan sikl | Directed cycle | Qirralar yo'nalishi bo'ylab boshlangan uchga qaytadigan yopiq yo'l. |
| Siklsiz yo'naltirilgan graf | Directed acyclic graph (DAG) | Yo'naltirilgan sikli yo'q graf. |
| Kahn algoritmi | Kahn's algorithm | Kirish darajasi 0 bo'lgan uchlarni navbat bilan chiqarib boradigan topologik saralash. |
| Ustuvor navbat | Priority queue | Har safar eng ustuvor (bu yerda eng kichik) elementni beradigan tuzilma. |
| Leksikografik tartib | Lexicographic order | Lug'aviy tartib: ketma-ketliklarni birinchi farq qilgan o'rni bo'yicha solishtirish. |
| Teskari topologik tartib | Reverse topological order | Topologik tartibning oxiridan boshiga qarab o'qilishi. |

### O'zingizni tekshiring

1. Namunaga `2 5` qatori qo'shilsa, asosiy dastur nima chiqaradi?
2. Zanjir $1\to2\to\dots\to n$ da nechta topologik tartib bor? Qirrasiz $n$ ta uchli grafda-chi?
3. $3\to1$, $3\to2$, $1\to2$ grafida Kahn har qadamda navbatda nechta uch ko'radi? Tartib yagonami?
4. `priority_queue` varianti eng katta chegarada taxminan nechta amal bajaradi?
5. Kahn algoritmida `queue` o'rniga `stack` ishlatilsa (oxirgi qo'yilgan uch birinchi olinadi), javob to'g'ri bo'ladimi? Namunada nima chiqadi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `1 2 7 3 5 4 6`. Endi `indeg[5] = 2`: 1 chiqarilganda 3 va 5 ning darajasi 1 ga tushadi, 2 chiqarilganda ikkalasi ham 0 ga tushib, 3, 5 tartibida navbatga qo'yiladi.
2. Zanjirda bitta: har qadamda yagona tayyor uch bor. Qirrasiz grafda istalgan tartib to'g'ri — $n!$ ta.
3. Har qadamda bitta: $\{3\}$, keyin $\{1\}$ (2 ning darajasi hali 1), keyin $\{2\}$. Tartib `3 1 2` — yagona, chunki $3\to1$ va $1\to2$ qirralari bor.
4. Ustuvor navbatga $n$ ta qo'shish va $n$ ta olish, har biri $\log_2n\approx17$ qadam: taxminan $2\cdot10^5\cdot17=3{,}4\cdot10^6$, bunga $m=2\cdot10^5$ ta kamaytirish qo'shiladi.
5. Ha. Isbot faqat "uch tayyor bo'lgandagina olinadi" degan faktga tayandi, tayyor uchlardan qaysi biri olinishi muhim emas. Namunada `7 2 1 5 3 4 6` chiqadi — boshqa, lekin to'g'ri tartib. BFS dagi masofalardan farqli, bu yerda navbat tartibi to'g'rilikka ta'sir qilmaydi.

</details>
