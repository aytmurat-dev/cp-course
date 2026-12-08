---
summary: "Grafni ikki rangga bo'yash: BFS bilan ikki bo'laklilikni tekshirish, toq sikl mezoni va uchlarni ikki jamoaga ajratish."
prerequisites: [bfs]
---

## Kirish

Murabbiy sinfdagi o'quvchilarni ikki jamoaga bo'lib, bahs o'tkazmoqchi. Ba'zi o'quvchilar o'zaro raqib: ular bir jamoaga tushsa, bahs o'rniga janjal boshlanadi. Shuning uchun har bir raqib juftlik turli jamoalarda bo'lishi kerak. Ba'zan buning iloji yo'q: Ali, Vali va Sardor uchalasi bir-biriga raqib bo'lsa, qanday bo'lmang, ulardan ikkitasi bir jamoada qoladi. Bu darsda grafni ikki rangga bo'yashni, bu qachon mumkin emasligini toq sikl orqali isbotlashni va jamoalarni BFS yordamida $O(n+m)$ vaqtda tuzishni o'rganasiz.

## Muammo

Sinfda $n$ ta o'quvchi (1 dan $n$ gacha raqamlangan) va $m$ ta raqib juftlik bor. O'quvchilar — uchlar, raqib juftliklar — qirralar: "Graflar va ularni saqlash" darsidagi yo'naltirilmagan graf. O'quvchilarni ikki jamoaga shunday bo'lingki, har bir qirraning uchlari turli jamoalarda bo'lsin.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — raqib o'quvchilar.
- **Chiqish:** bo'lib bo'lmasa, `NO`. Aks holda birinchi qatorda `YES`, ikkinchi qatorda 1-jamoa a'zolari, uchinchi qatorda 2-jamoa a'zolari, o'sish tartibida. Bir nechta javob bo'lsa, istalganini chiqaring.
- **Cheklovlar:** $1\le n\le10^5$, $1\le m\le2\cdot10^5$, $1\le u,v\le n$, $u\ne v$. Bir juftlik bir necha marta takrorlanishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
8 6
1 2
2 3
3 4
4 1
3 5
6 7
```

Chiqish:

```text
YES
1 3 6 8
2 4 5 7
```

Har bir raqib juftlik ikkiga ajratilgan: masalan, 3 birinchi, 5 ikkinchi jamoada. 8-o'quvchining raqibi yo'q, uni istalgan jamoaga qo'yish mumkin. Namunaga `2 4` qatori qo'shilsa, 1, 2 va 4 uchalasi o'zaro raqib bo'lib qoladi va javob `NO` bo'ladi.

"To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagidek 1-jamoani qism to'plam sifatida tanlab, barcha $2^n$ variantni tekshirish mumkin. Lekin $n=30$ da ham $2^{30}\approx1{,}07\cdot10^9$ ta variant bor va har birida barcha qirralarni ko'rish kerak. $n=10^5$ haqida gapirmasa ham bo'ladi.

## G'oya

### Bitta qaror qolganlarini majbur qiladi

1-o'quvchini 1-jamoaga qo'yamiz — jamoalar nomlari almashsa, javob buzilmaydi. Endi uning raqiblari 2 va 4 faqat 2-jamoaga tusha oladi — boshqa tanlov yo'q. Ularning raqibi 3 majburan 1-jamoaga, 3 ning raqibi 5 esa 2-jamoaga tushadi. Qarorlar qirralar bo'ylab tarqaladi — xuddi "Kenglik bo'yicha qidiruv (BFS)" darsidagi suv kabi.

BFS tilida: 1 dan masofasi juft bo'lgan uchlar 1-jamoada, toq bo'lganlar 2-jamoada. Faqat bitta narsani tekshirish qoladi: majburiy qarorlar bir-biriga zid kelmasin, ya'ni hech bir qirra bir jamoadagi ikki uchni tutashtirmasin.

### Ikki rangga bo'yash

Graf uchlarini ikki to'plamga — **bo'laklarga (parts)** — shunday ajratish mumkin bo'lsaki, har bir qirra turli bo'laklardagi uchlarni tutashtirsa, graf **ikki bo'lakli graf (bipartite graph)** deyiladi. Bo'laklarni ranglar deb tasavvur qilish qulay: har bir uchga 1 yoki 2 rang beramiz va har bir qirraning uchlari turli rangda bo'lishini talab qilamiz. Bu **ikki rangga bo'yash (2-coloring)** deyiladi.

Algoritm. `color[v] = 0` — $v$ hali bo'yalmagan. Uchlarni 1 dan $n$ gacha ko'ramiz; bo'yalmagan $s$ uchrasa, `color[s] = 1` qo'yib, undan BFS boshlaymiz. Navbatdan $v$ olinganda uning har bir qo'shnisi `to` uchun:

- `to` bo'yalmagan bo'lsa, unga qarama-qarshi rang beramiz: `color[to] = 3 - color[v]` (1 → 2, 2 → 1) va navbatga qo'yamiz;
- `to` bo'yalgan va `color[to] == color[v]` bo'lsa, bu **ziddiyat (conflict)**: graf ikki bo'lakli emas.

Har bir bo'yalmagan uchdan yangi BFS boshlash — "Bog'liqlik komponentalari" darsidagi tashqi siklning o'zi: har bir komponenta alohida bo'yaladi.

> [!NOTE]
> To'xtang va o'ylang: ziddiyat topildi. Balki BFS ni boshqa uchdan boshlasak yoki $s$ ni 2-rangga bo'yasak, ziddiyat yo'qolar?

Yo'q. To'g'ri bo'yashda har bir qirrada rang almashadi, shuning uchun $v$ ning rangi $s$ ning rangi va $s$ dan $v$ ga yo'l uzunligining juft-toqligi bilan aniqlanadi. $s$ ning rangi tanlangach, komponentadagi qolgan ranglar majburiy. $s$ ni 2-rangga bo'yash barcha ranglarni almashtiradi xolos: ziddiyatli qirraning ikkala uchi yana bir xil rangda qoladi. Boshqa uchdan boshlash ham shu ikki bo'yashdan birini beradi.

### Toq sikl

Ziddiyatning sababini nomlaymiz. Uchlari takrorlanmaydigan $v_1,v_2,\dots,v_k$ yo'li ($k\ge3$) va $v_k$–$v_1$ qirrasi birgalikda **sikl (cycle)** hosil qiladi, $k$ — uning uzunligi. Uzunligi toq bo'lgan sikl **toq sikl (odd cycle)** deyiladi. Kirishdagi Ali, Vali va Sardor — uzunligi 3 bo'lgan sikl, namunadagi 1–2–3–4 esa uzunligi 4 bo'lgan, juft sikl.

> [!IMPORTANT]
> Graf ikki bo'lakli $\Leftrightarrow$ unda toq sikl yo'q. Juft sikllar xalaqit bermaydi; `NO` javobini isbotlash uchun bitta toq siklni ko'rsatish kifoya.

### Nega bu to'g'ri?

**Toq sikl bo'lsa, bo'yash mumkin emas.** Sikl bo'ylab yursak, har bir qirrada rang almashadi. $k$ qadamdan keyin $v_1$ ga qaytamiz va rang $k$ marta almashgan bo'ladi. Boshlang'ich rangga qaytish uchun $k$ juft bo'lishi shart.

**Algoritm `YES` desa, bo'yash to'g'ri.** Komponentaning har bir uchi navbatdan olinadi, shunda uning ro'yxatidagi har bir qirra tekshiriladi: yo qo'shniga qarama-qarshi rang beriladi, yo ranglar solishtiriladi. Ziddiyat chiqmagan bo'lsa, har bir qirraning uchlari turli rangda.

**Algoritm `NO` desa, grafda toq sikl bor.** Kodga BFS darsidagi `dist` ni ham qo'shsak, u rang bilan birga yoziladi: `dist[to] = dist[v] + 1`. Shuning uchun rang 1 $\Leftrightarrow$ $s$ gacha masofa juft. Ziddiyatli $u$–$v$ qirrasida ranglar teng, demak masofalarning juft-toqligi bir xil. BFS darsida isbotlanganidek, `dist` — haqiqiy masofa, qo'shni uchlarning masofalari esa ko'pi bilan 1 ga farq qiladi. Demak $\text{dist}(u)=\text{dist}(v)=d$. $u$ va $v$ dan BFS darsidagi `parent` bo'ylab bir vaqtda yuqoriga ko'tarilamiz; zanjirlar birinchi uchrashgan uch $w$ bo'lsin. $w\to\dots\to u$, $u$–$v$ qirrasi va $v\to\dots\to w$ birgalikda sikl hosil qiladi, uzunligi $2(d-\text{dist}(w))+1$ — toq.

Uchala tasdiq birgalikda teoremani ham isbotlaydi: toq sikl bo'lmasa, algoritm `NO` demaydi, demak to'g'ri bo'yash topadi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<int> color;  // 0 — bo'yalmagan, 1 yoki 2 — jamoa raqami

// s ning komponentasini BFS bilan bo'yaydi; ziddiyat topilsa false qaytaradi.
bool bfs(int s) {
    queue<int> q;
    color[s] = 1;
    q.push(s);
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        for (int to : adj[v]) {
            if (color[to] == 0) {
                color[to] = 3 - color[v];  // 1 -> 2, 2 -> 1
                q.push(to);
            } else if (color[to] == color[v]) {
                return false;  // qirraning ikkala uchi bir rangda
            }
        }
    }
    return true;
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

    color.assign(n + 1, 0);
    for (int s = 1; s <= n; s++) {
        if (color[s] == 0 && !bfs(s)) {  // yangi komponenta va unda ziddiyat
            cout << "NO\n";
            return 0;
        }
    }

    cout << "YES\n";
    for (int c = 1; c <= 2; c++) {
        bool first = true;
        for (int v = 1; v <= n; v++) {
            if (color[v] != c) continue;
            if (!first) cout << ' ';
            cout << v;
            first = false;
        }
        cout << '\n';
    }
    return 0;
}
```

- Uchlar 1-indeksli. `color` da 0 — "bo'yalmagan" belgisi, ranglar 1 va 2; `3 - color[v]` ularni bir-biriga almashtiradi.
- Rang navbatga qo'yishda beriladi (BFS darsidagi `dist` kabi), shuning uchun har bir uch navbatga bir marta tushadi.
- `bfs` ziddiyatda darhol `false` qaytaradi, `main` esa `NO` chiqarib, ishni tugatadi. Qolgan uchlar bo'yalmay qolishi muhim emas.
- Har bir komponentaning eng kichik uchi 1-rang oladi, shuning uchun 8-o'quvchi 1-jamoaga tushdi. $m\ge1$ bo'lgani uchun ikkala jamoa ham bo'sh emas: har bir qirraning bir uchi 1-, ikkinchisi 2-jamoada.
- Takroriy juftlik xalaqit bermaydi: u yana bir marta tekshiriladi xolos.

## Misol

Ro'yxatlar kiritish tartibida: `adj[1] = {2, 4}`, `adj[2] = {1, 3}`, `adj[3] = {2, 4, 5}`, `adj[4] = {3, 1}`, `adj[5] = {3}`, `adj[6] = {7}`, `adj[7] = {6}`; `adj[8]` bo'sh. Qavs ichida — olingan uchning rangi.

| Qadam | Navbatdan olindi | Qo'shnilarni tekshirish | Bo'yaldi | Navbat |
|---|---|---|---|---|
| 1 | — | `bfs(1)` boshlandi | `color[1] = 1` | 1 |
| 2 | 1 (1) | 2 va 4 bo'yalmagan | `color[2] = color[4] = 2` | 2 4 |
| 3 | 2 (2) | 1: rang 1, mos; 3 bo'yalmagan | `color[3] = 1` | 4 3 |
| 4 | 4 (2) | 3 va 1: rang 1, mos | — | 3 |
| 5 | 3 (1) | 2 va 4: rang 2, mos; 5 bo'yalmagan | `color[5] = 2` | 5 |
| 6 | 5 (2) | 3: rang 1, mos | — | bo'sh |
| 7 | — | `bfs(6)`: 7 bo'yalmagan | `color[6] = 1`, `color[7] = 2` | — |
| 8 | — | `bfs(8)`: qo'shnisi yo'q | `color[8] = 1` | — |

| $v$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| `color[v]` | 1 | 2 | 1 | 2 | 2 | 1 | 2 | 1 |

1-rang: 1, 3, 6, 8; 2-rang: 2, 4, 5, 7 — kutilgan javob. 1–2–3–4 sikli juft, shuning uchun 4-qadamda 4 ning ikkala qo'shnisi ham to'g'ri rangda chiqdi.

Endi `2 4` qatorini qo'shamiz: `adj[2] = {1, 3, 4}`, `adj[4] = {3, 1, 2}`. 2-qadamda 2 va 4 ikkalasi 2-rangga bo'yaladi, 3-qadamda esa 2 ning ro'yxatida 4 uchraydi: `color[4] == color[2]` — ziddiyat, javob `NO`. Isbotdagi yasash: $\text{dist}(2)=\text{dist}(4)=1$, ikkala otalar zanjiri darhol 1 da uchrashadi va uzunligi $2\cdot(1-0)+1=3$ bo'lgan 1–2–4 sikli chiqadi.

## Murakkablik

Har bir uch navbatga bir marta tushadi, har bir ro'yxat bir marta ko'riladi, tashqi sikl yana $n$ ta tekshiruv qo'shadi. Vaqt **$O(n+m)$**: eng katta chegarada $n+2m=10^5+4\cdot10^5=5\cdot10^5$ ta qadam atrofida — $2^n$ ta variant o'rniga. Jamoalarni chiqarish yana $2n$ ta tekshiruv.

Xotira **$O(n+m)$**: ro'yxatlarda $2m=4\cdot10^5$ ta `int` (1,6 MB), `color` 0,4 MB, navbatda ko'pi bilan $n$ ta uch. Rekursiya yo'q, shuning uchun stek chuqurligi muammosi ham yo'q.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `adj`, `color` va `bfs` asosiy dasturdagidek, kirish o'qilgan va `color` nollar bilan to'ldirilgan deb hisoblaymiz.

### DFS bilan bo'yash

Rang qirralar bo'ylab tarqalsa bo'ldi, aylanish tartibi muhim emas. DFS bilan kod qisqaroq:

```cpp
// v ni c rangga bo'yab, komponentani davom ettiradi; ziddiyatda false.
bool dfs(int v, int c) {
    color[v] = c;
    for (int to : adj[v]) {
        if (color[to] == 0) {
            if (!dfs(to, 3 - c)) return false;
        } else if (color[to] == c) {
            return false;
        }
    }
    return true;
}
// main: for (int s = 1; s <= n; s++) if (color[s] == 0 && !dfs(s, 1)) { NO }
```

Bog'liq ikki bo'lakli komponentada bo'yash $s$ ning rangi bilan to'liq aniqlanadi, shuning uchun DFS aynan BFS bergan ranglarni beradi. Rekursiya chuqurligi $n$ gacha yetadi: "Chuqurlik bo'yicha qidiruv (DFS)" darsidagi o'lchov bo'yicha $n\le10^5$ da standart stek yetadi, kattaroq graflarda BFS ni tanlang.

### Bo'yashlar soni va eng katta jamoa

Komponentalar bir-biriga bog'liq emas: har birida ranglarni alohida almashtirish mumkin. Bog'liq ikki bo'lakli komponenta aynan ikki xil bo'yaladi, shuning uchun $k$ ta komponentali grafda bo'yashlar soni $2^k$. Har bir komponentada ko'p sonli rangni 1-jamoaga bersak, 1-jamoa eng katta bo'ladi.

```cpp
// int cnt[3] — global; bfs ning ikki bo'yash joyiga hisoblagich qo'shilgan:
//   color[s] = 1; cnt[1]++;   va   color[to] = 3 - color[v]; cnt[color[to]]++;
const long long MOD = 1e9 + 7;
long long ways = 1;  // bo'yashlar soni, 10^9 + 7 ga qoldiq
int best = 0;        // 1-jamoaning eng katta mumkin bo'lgan o'lchami
for (int s = 1; s <= n; s++) {
    if (color[s] != 0) continue;
    cnt[1] = cnt[2] = 0;
    if (!bfs(s)) { ways = 0; break; }  // bo'yash umuman yo'q
    ways = ways * 2 % MOD;             // komponentada ikki xil bo'yash
    best += max(cnt[1], cnt[2]);
}
```

Namunada uchta komponenta: $\{1,\dots,5\}$ da ranglar 2 va 3 ta, $\{6,7\}$ da 1 va 1, $\{8\}$ da 1 va 0. Bo'yashlar soni $2^3=8$, eng katta jamoa $3+1+1=5$ kishi. $k$ esa $10^5$ gacha yetadi, $2^k$ hech qaysi butun turga sig'maydi — shuning uchun qoldiq olamiz.

### Toq siklni chiqarish

Ba'zan `NO` ning isboti — toq siklning o'zi so'raladi. Isbotdagi yasashni kodga aylantiramiz: `bfs` da bo'yash bilan birga `parent[to] = v` ham yoziladi (`parent[s] = 0`), ziddiyat topilganda esa `return false` o'rniga quyidagi qism bajariladi.

```cpp
// Ziddiyat: v–to qirrasi, color[v] == color[to], demak v va to s dan bir xil masofada.
vector<int> a, b;  // v dan va to dan umumiy uchgacha
int x = v, y = to;
while (x != y) {   // masofalar teng: ikkalasidan bir qadamdan ko'tarilamiz
    a.push_back(x);
    b.push_back(y);
    x = parent[x];
    y = parent[y];
}
a.push_back(x);    // zanjirlar uchrashgan uch w
reverse(b.begin(), b.end());
for (int z : b) a.push_back(z);
// a: v ... w ... to; to–v qirrasi siklni yopadi, a.size() toq
```

`2 4` qo'shilgan namunada $v=2$, `to` $=4$: `a = {2, 1, 4}` — uzunligi 3 bo'lgan sikl. Ko'tarilish $O(n)$ qadam oladi, umumiy vaqt yana $O(n+m)$.

## Ko'p uchraydigan xatolar

### Faqat bitta komponentani bo'yash

BFS faqat 1-uchdan boshlansa, boshqa komponentalar bo'yalmay qoladi: namunada 6, 7, 8 hech qaysi jamoaga tushmaydi. Bundan ham yomoni, toq sikl boshqa komponentada bo'lsa, u umuman tekshirilmaydi: 1–2 qirrasi va 3–4–5 uchburchagidan iborat grafda noto'g'ri `YES` chiqadi. Tashqi sikl barcha $n$ ta uchni ko'rishi shart.

### Bo'yalgan qo'shnini tekshirmaslik

Faqat bo'yalmagan qo'shnilarga rang beradigan, bo'yalganlarini o'tkazib yuboradigan kod hech qachon `NO` demaydi. 1–2, 2–3, 3–1 uchburchagida u 2 va 3 ni bir xil rangga bo'yab, `YES` chiqaradi. Ranglar qo'shni bo'yalgan bo'lsa ham solishtirilishi kerak.

### Ziddiyatdan keyin `break` bilan cheklanish

Ziddiyat topilganda faqat `break` yozilsa, u ichki `for` dan chiqaradi xolos: `while` va tashqi sikl davom etadi va oxirida baribir `YES` chiqadi. Natijani `return false` yoki bayroq orqali `main` gacha yetkazing, xuddi asosiy koddagidek.

### Har qanday siklni xavfli deb hisoblash

"Sikl bor — demak `NO`" degan fikr noto'g'ri: namunada 1–2–3–4 sikli bor, javob esa `YES`. Faqat toq sikllar halal beradi; siklsiz graf va juft uzunlikdagi sikl doim ikki bo'lakli.

> [!WARNING]
> Ko'p testli masalada har bir test oldidan `adj` va `color` ni qaytadan `assign` qiling. Oldingi testdan qolgan ranglar yangi grafda "bo'yalgan" bo'lib ko'rinadi va tashqi sikl o'sha uchlardan BFS boshlamaydi.

## Xulosa

- Graf ikki bo'lakli $\Leftrightarrow$ uchlarni ikki rangga shunday bo'yash mumkinki, har bir qirraning uchlari turli rangda.
- Bo'yash BFS (yoki DFS) bilan: `color[to] = 3 - color[v]`; bo'yalgan qo'shni bir xil rangda bo'lsa — ziddiyat, javob `NO`.
- Har bir bo'yalmagan uchdan yangi BFS boshlanadi: barcha komponentalar tekshiriladi. Vaqt $O(n+m)$.
- Ikki bo'lakli $\Leftrightarrow$ toq sikl yo'q. Ziddiyatli qirra va ikki otalar zanjiri toq siklni beradi.
- Bog'liq komponentada bo'yash ranglarni almashtirishgacha yagona; $k$ ta komponentada $2^k$ ta bo'yash.

**Qachon kerak?** "Ikki guruhga ajrating, har bir juftlik turli guruhda bo'lsin", "ikki rangga bo'yash mumkinmi?", "toq sikl bormi?" kabi savollarda. Keyingi darsda yo'naltirilgan graflarga o'tib, vazifalarni ular orasidagi bog'liqliklarni buzmaydigan tartibda joylashtirishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ikki bo'lakli graf | Bipartite graph | Uchlarini ikki bo'lakka ajratsa bo'ladigan, har bir qirrasi turli bo'laklarni tutashtiradigan graf. |
| Bo'lak | Part | Ikki bo'lakli grafdagi ikki to'plamdan biri. |
| Ikki rangga bo'yash | 2-coloring | Har bir uchga 1 yoki 2 rang berish, qirra uchlari turli rangda. |
| Ziddiyat | Conflict | Bo'yash paytida ikkala uchi bir xil rangdagi qirra topilishi. |
| Sikl | Cycle | Uchlari takrorlanmaydigan, boshlangan uchga qaytadigan yopiq yo'l. |
| Toq sikl | Odd cycle | Qirralari soni toq bo'lgan sikl. |

### O'zingizni tekshiring

1. Namunaga `4 5` qatori qo'shilsa, dastur nima chiqaradi? Qaysi toq sikl bunga sabab?
2. Uzunligi $n$ bo'lgan sikl (1–2, 2–3, …, $(n-1)$–$n$, $n$–1) qachon ikki bo'lakli?
3. `h` ta qator va `w` ta ustunli devorsiz panjara (qo'shnilar — yuqori, past, chap, o'ng) ikki bo'lakli grafmi? Bo'yashni oshkor ko'rsating.
4. Asosiy koddan `else if (color[to] == color[v])` tarmog'i o'chirilsa, 1–2, 2–3, 3–1 uchburchagi uchun dastur nima chiqaradi?
5. $n=10^5$ ta uch va $m=1$ ta qirradan (`1 2`) iborat graf nechta usulda ikki rangga bo'yaladi? Javobni $10^9+7$ ga qoldiq bilan qanday hisoblaysiz?

<details>
<summary>Javoblarni ko'rish</summary>

1. `NO`. 4 navbatdan 3 dan oldin olinadi va 5 ni 1-rangga bo'yaydi; keyin 3 olinganda uning ro'yxatida 5 uchraydi — ikkalasi 1-rangda, ziddiyat. Sabab — 3–4–5 uchburchagi (uzunligi 3). Grafda 1–2–3–5–4 sikli ham toq (uzunligi 5): isbotdagi yasash aynan shuni topadi, chunki $\text{dist}(3)=\text{dist}(5)=2$.
2. $n$ juft bo'lganda. Toq $n$ da siklning o'zi toq sikl; juft $n$ da uchlarni navbat bilan 1, 2, 1, 2, … bo'yash yetarli.
3. Ha. $(x,y)$ katakni $x+y$ juft bo'lsa 1-rangga, toq bo'lsa 2-rangga bo'yaymiz — shaxmat taxtasi kabi. Qo'shni kataklarda $x+y$ aynan 1 ga farq qiladi, shuning uchun ranglari turli.
4. `YES`, so'ng `1` va `2 3`. 2 va 3 ikkalasi 2-rangga bo'yaladi, ular orasidagi qirra esa hech qachon tekshirilmaydi — noto'g'ri javob.
5. Komponentalar: $\{1,2\}$ va $99\,998$ ta yolg'iz uch, jami $k=99\,999$. Javob $2^{99\,999}\bmod(10^9+7)=303\,861\,760$: `ways` ni 1 dan boshlab, har bir komponentada `ways = ways * 2 % MOD` qilamiz (yoki tez darajaga ko'tarish bilan).

</details>
