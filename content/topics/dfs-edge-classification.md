---
summary: "DFS'da uch rang va tin/tout vaqtlari: qirralarning to'rt turi, orqaga qirra orqali sikl topish va ajdodlik tekshiruvi."
prerequisites: [dfs, topological-sort]
---

## Kirish

Jadval dasturida katakdagi formula boshqa kataklarga tayanadi: `A1 = B1 + 1`, `B1 = C1 * 2`, `C1 = A1 - 3`. Bunday jadvalni hisoblab bo'lmaydi va dastur "aylanma havola" xatosini beradi. Foydali dastur shunchaki "xato bor" demaydi, aynan qaysi kataklar siklga tushganini ko'rsatadi. "Topologik saralash" darsidagi Kahn algoritmi sikl borligini aniqlardi, lekin siklning o'zini ko'rsatmasdi. Bu darsda DFS ni uch rang va vaqt belgilari bilan boyitib, har bir qirraning turini aniqlashni, siklni topib chiqarishni va "$u$ uch $v$ ning ajdodimi?" savoliga $O(1)$ da javob berishni o'rganasiz.

## Muammo

Jadvalda $n$ ta katak (1 dan $n$ gacha) va $m$ ta murojaat bor: `u v` — $u$ katakdagi formula $v$ katakdan foydalanadi. Bu — $u\to v$ qirrali yo'naltirilgan graf. Unda biror yo'naltirilgan sikl topib chiqaring.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — $u\to v$ qirrasi.
- **Chiqish:** sikl bo'lmasa, $-1$. Aks holda birinchi qatorda sikl uzunligi $k$, ikkinchi qatorda $k$ ta uch $v_1,\dots,v_k$: $v_1\to v_2$, …, $v_{k-1}\to v_k$ va $v_k\to v_1$ qirralari mavjud, uchlar takrorlanmaydi. Bir nechta sikl bo'lsa, istalganini chiqaring.
- **Cheklovlar:** $1\le n\le10^5$, $0\le m\le2\cdot10^5$, $1\le u,v\le n$, $u\ne v$. Bir qirra bir necha marta takrorlanishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 8
1 2
2 3
1 3
1 4
4 3
4 5
5 6
6 4
```

Chiqish:

```text
3
4 5 6
```

$4\to5\to6\to4$ — sikl. E'tibor bering: 3-katakka uchta yo'l keladi ($1\to2\to3$, $1\to3$, $1\to4\to3$), lekin ular sikl hosil qilmaydi, chunki 3 dan hech qayerga qirra chiqmaydi.

Sodda usul: har bir $u\to v$ qirra uchun $v$ dan DFS qilib, $u$ ga qaytish mumkinmi, tekshiramiz; mumkin bo'lsa, yo'l va shu qirra sikl beradi. Bitta DFS $O(n+m)$, qirralar $m$ ta: eng katta chegarada $2\cdot10^5\cdot3\cdot10^5=6\cdot10^{10}$ amal — vaqtga sig'maydi.

## G'oya

### Uch rang: oq, kulrang, qora

"Chuqurlik bo'yicha qidiruv (DFS)" darsidagi `visited` uchlarni ikkiga ajratadi: ko'rilgan va ko'rilmagan. Ko'rilganlarni yana ikkiga bo'lamiz. **Oq (white)** uch — hali ko'rilmagan. **Kulrang (grey)** uch — `dfs(v)` boshlangan, lekin hali tugamagan: $v$ chaqiruvlar stekida turibdi. **Qora (black)** uch — `dfs(v)` tugagan. Kodda `color[v]` 0, 1 yoki 2 bo'ladi.

DFS daraxtida $u$ dan $v$ ga daraxt bo'ylab pastga yo'l bo'lsa, $u$ — $v$ ning **ajdodi (ancestor)**, $v$ esa $u$ ning **avlodi (descendant)**; uchning o'zini ham o'z ajdodi deb hisoblaymiz. Istalgan paytda kulrang uchlar — ildizdan (DFS boshlangan uchdan) joriy uchgacha bo'lgan yo'l, ya'ni joriy uchning ajdodlari.

### Kirish va chiqish vaqtlari

Global hisoblagich `timer` olamiz. `dfs(v)` boshida `tin[v] = ++timer`, oxirida `tout[v] = ++timer` yoziladi: bular **kirish vaqti (entry time)** va **chiqish vaqti (exit time)**. Namunada DFS ni 1 dan boshlab, oxirigacha (sikl topilganda to'xtatmasdan) yurgizsak:

| $v$ | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| `tin[v]` | 1 | 2 | 3 | 6 | 7 | 8 |
| `tout[v]` | 12 | 5 | 4 | 11 | 10 | 9 |

Kirishda ochuvchi, chiqishda yopuvchi qavs yozsak, to'g'ri qavslar ketma-ketligi chiqadi: `(1 (2 (3 3) 2) (4 (5 (6 6) 5) 4) 1)`. Shuning uchun ikki uchning $[\text{tin},\text{tout}]$ oraliqlari yo biri ikkinchisining ichida, yo umuman kesishmaydi. Bu **qavslar xossasi (parenthesis property)** deyiladi. Undan muhim qoida chiqadi:

$$
u \text{ — } v \text{ ning ajdodi} \iff \text{tin}_u\le\text{tin}_v \ \text{va}\ \text{tout}_v\le\text{tout}_u.
$$

Haqiqatan, $v$ ga $u$ kulrang bo'lgan paytda kirilgan bo'lsa, `dfs(v)` aynan `dfs(u)` ichida chaqirilgan va undan oldin tugaydi. Namunada $[7,10]\subset[6,11]$, demak 4 — 5 ning ajdodi; $[2,5]$ va $[6,11]$ kesishmaydi — 2 va 4 bir-birining na ajdodi, na avlodi.

### Qirralarning to'rt turi

`dfs(v)` ichida $v$ dan `to` ga qirra ko'rilayotgan paytdagi `to` ning rangi qirra turini belgilaydi:

| `to` ning rangi | Qirra turi | Ma'nosi |
|---|---|---|
| oq | **daraxt qirrasi (tree edge)** | `dfs(to)` chaqiriladi, `to` ning otasi $v$ bo'ladi |
| kulrang | **orqaga qirra (back edge)** | `to` — $v$ ning ajdodi, stekda turibdi |
| qora, $\text{tin}_v<\text{tin}_{\text{to}}$ | **oldinga qirra (forward edge)** | `to` — $v$ ning avlodi, qirra esa daraxtga kirmagan |
| qora, $\text{tin}_{\text{to}}<\text{tin}_v$ | **ko'ndalang qirra (cross edge)** | `to` tugagan boshqa shoxda: na ajdod, na avlod |

Qora `to` uchun bitta taqqoslash yetadi. $\text{tin}_v<\text{tin}_{\text{to}}$ bo'lsa, `to` ga $v$ kulrang paytda kirilgan — u avlod. Aks holda `to` $v$ dan oldin boshlangan va tugagan, oraliqlari kesishmaydi. Namunada: $1\to2$, $2\to3$, $1\to4$, $4\to5$, $5\to6$ — daraxt qirralari, $1\to3$ — oldinga, $4\to3$ — ko'ndalang, $6\to4$ — orqaga qirra.

> [!NOTE]
> To'xtang va o'ylang: yo'naltirilgan grafda "ko'rilgan uchga qirra keldi — demak sikl bor" deyish mumkinmi?

Yo'q. Namunada $1\to3$ va $4\to3$ qirralari ko'rilgan 3 ga keladi, lekin sikl yo'q: 3 dan 1 ga ham, 4 ga ham qaytib bo'lmaydi. Qaytish yo'li faqat `to` kulrang bo'lganda kafolatlangan: u $v$ ning ajdodi, ya'ni daraxt bo'ylab `to` dan $v$ ga yo'l bor. Shuning uchun ikki rang yetmaydi — qora va kulrangni ajratish kerak.

### Sikl va orqaga qirra

> [!IMPORTANT]
> Yo'naltirilgan grafda sikl bor $\Leftrightarrow$ DFS (barcha oq uchlardan ishga tushirilganda) kamida bitta orqaga qirra topadi.

Algoritm: oq uchlardan DFS boshlaymiz. $v$ dan kulrang `to` ga qirra topilsa, to'xtaymiz. Sikl — DFS daraxtidagi `to` dan $v$ gacha yo'l va $v\to\text{to}$ qirrasi. Yo'lni "Chuqurlik bo'yicha qidiruv (DFS)" darsidagidek otalar orqali tiklaymiz: $v$ dan `parent` bo'ylab `to` gacha ko'tarilib, ro'yxatni teskari o'giramiz.

### Nega bu to'g'ri?

**Orqaga qirra sikl beradi.** `to` kulrang, demak `dfs(to)` hali ishlayapti va $v$ ga uning ichida kirilgan. Shuning uchun $v$ dan otalar zanjiri `to` ga yetib keladi; zanjirdagi har bir qadam — haqiqiy qirra, uchlar takrorlanmaydi. $v\to\text{to}$ qirrasi zanjirni yopadi.

**Sikl bo'lsa, orqaga qirra topiladi.** Sikl uchlaridan DFS birinchi kirgani $w$ bo'lsin; o'sha paytda siklning qolgan uchlari oq. DFS darsidagi "yetib boriladigan har bir uch ko'riladi" mulohazasi `dfs(w)` ga ham qo'llanadi: $w$ dan oq uchlar bo'ylab boriladigan har bir uchga `dfs(w)` tugashidan oldin kiriladi. Demak, siklda $w$ dan oldin turgan $u$ ga $w$ kulrang paytda kiriladi va `dfs(u)` $u\to w$ qirrasini ko'rganda $w$ hali kulrang — orqaga qirra. (Agar DFS undan oldinroq boshqa orqaga qirra topib to'xtasa, u ham sikl beradi.)

Demak, javob $-1$ aynan graf DAG bo'lganda chiqadi. Bunda "Topologik saralash" darsidagi chiqish tartibining teskarisi topologik tartib bo'ladi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<int> color;   // 0 — oq, 1 — kulrang, 2 — qora
vector<int> parent;  // parent[v] — DFS daraxtidagi otasi, 0 — yo'q
int cycStart = 0, cycEnd = 0;  // topilgan orqaga qirra: cycEnd -> cycStart

// Sikl topilsa true qaytaradi va qidiruvni to'xtatadi.
bool dfs(int v) {
    color[v] = 1;  // kirdik: v endi stekda
    for (int to : adj[v]) {
        if (color[to] == 0) {
            parent[to] = v;
            if (dfs(to)) return true;
        } else if (color[to] == 1) {  // orqaga qirra: to — v ning ajdodi
            cycStart = to;
            cycEnd = v;
            return true;
        }
        // color[to] == 2: oldinga yoki ko'ndalang qirra, sikl bermaydi
    }
    color[v] = 2;  // chiqdik
    return false;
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
    }

    color.assign(n + 1, 0);
    parent.assign(n + 1, 0);
    for (int v = 1; v <= n; v++)
        if (color[v] == 0 && dfs(v)) break;

    if (cycStart == 0) {
        cout << -1 << '\n';
        return 0;
    }
    // cycEnd dan otalar bo'ylab cycStart gacha, keyin teskari o'giramiz.
    vector<int> cyc;
    for (int v = cycEnd; v != cycStart; v = parent[v]) cyc.push_back(v);
    cyc.push_back(cycStart);
    reverse(cyc.begin(), cyc.end());

    cout << cyc.size() << '\n';
    for (int i = 0; i < (int)cyc.size(); i++)
        cout << cyc[i] << (i + 1 == (int)cyc.size() ? '\n' : ' ');
    return 0;
}
```

- Uchlar 1-indeksli; `parent` dagi 0 — DFS darsidagidek "otasi yo'q" belgisi. `cycStart == 0` — sikl topilmagan, chunki haqiqiy uch raqami 0 bo'lmaydi.
- Sikl topish uchun faqat ranglar kerak, `tin`/`tout` esa qirralarni oldinga va ko'ndalangga ajratish hamda ajdodlik so'rovlari uchun (Variantlarda).
- `dfs` sikl topilishi bilan `true` qaytaradi, u zanjir bo'ylab yuqoriga uzatiladi va tashqi sikl `break` bilan to'xtaydi. Stekdagi uchlar kulrang bo'lib qoladi — bu endi muhim emas.
- Rekursiya chuqurligi $n$ gacha. DFS darsidagi o'lchov bo'yicha $n\le10^5$ da standart stek yetadi.

## Misol

Ro'yxatlar: `adj[1] = {2, 3, 4}`, `adj[2] = {3}`, `adj[4] = {3, 5}`, `adj[5] = {6}`, `adj[6] = {4}`; 3 dan qirra chiqmaydi. "Qirra turi" ustunida `tin` bo'yicha ajratish ham ko'rsatilgan, asosiy kod esa faqat rangni tekshiradi.

| Qadam | Hodisa | `to` rangi | Qirra turi | Kulranglar (stek) |
|---|---|---|---|---|
| 1 | `dfs(1)` boshlandi | — | — | 1 |
| 2 | $1\to2$, `parent[2] = 1` | oq | daraxt | 1 2 |
| 3 | $2\to3$, `parent[3] = 2` | oq | daraxt | 1 2 3 |
| 4 | 3 ning ro'yxati bo'sh: 3 qora; 2 ham tugadi: 2 qora | — | — | 1 |
| 5 | $1\to3$ | qora | oldinga | 1 |
| 6 | $1\to4$, `parent[4] = 1` | oq | daraxt | 1 4 |
| 7 | $4\to3$ | qora | ko'ndalang | 1 4 |
| 8 | $4\to5$, `parent[5] = 4` | oq | daraxt | 1 4 5 |
| 9 | $5\to6$, `parent[6] = 5` | oq | daraxt | 1 4 5 6 |
| 10 | $6\to4$: `cycStart = 4`, `cycEnd = 6` | kulrang | orqaga | 1 4 5 6 |

10-qadamda `dfs(6)`, `dfs(5)`, `dfs(4)`, `dfs(1)` ketma-ket `true` qaytaradi. Tiklash: `cyc` ga 6 yoziladi, `parent[6] = 5` — 5 yoziladi, `parent[5] = 4` $=$ `cycStart` — sikl to'xtaydi va 4 qo'shiladi. `{6, 5, 4}` teskari o'girilgach `4 5 6`: $4\to5$, $5\to6$, $6\to4$ — haqiqiy qirralar.

## Murakkablik

Har bir uchga ko'pi bilan bir marta kiriladi, har bir qirra ko'pi bilan bir marta ko'riladi, siklni tiklash $O(n)$. Vaqt **$O(n+m)$**: eng katta chegarada taxminan $10^5+2\cdot10^5=3\cdot10^5$ qadam — sodda usuldagi $6\cdot10^{10}$ o'rniga.

Xotira **$O(n+m)$**: ro'yxatlarda $2\cdot10^5$ ta `int` (0,8 MB), `color` va `parent` 0,4 MB dan. Bunga rekursiya steki qo'shiladi: $10^5$ uzunlikdagi zanjirda chuqurlik $10^5$, bu DFS darsidagi o'lchov bo'yicha 5 MB atrofida.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `adj` va nollar bilan to'ldirilgan `color`, `parent` asosiy dasturdagidek, `tin`, `tout` esa $n+1$ uzunlikdagi, nollar bilan to'ldirilgan massivlar deb hisoblaymiz.

### Barcha qirralar turi va ajdodlik tekshiruvi

DFS ni to'xtatmasdan oxirigacha yurgizamiz va har bir qirrani jadvaldagi qoida bo'yicha sanaymiz:

```cpp
int timer = 0;
long long cnt[4] = {0, 0, 0, 0};  // daraxt, orqaga, oldinga, ko'ndalang

void dfs(int v) {
    color[v] = 1;
    tin[v] = ++timer;
    for (int to : adj[v]) {
        if (color[to] == 0) { cnt[0]++; dfs(to); }
        else if (color[to] == 1) cnt[1]++;
        else if (tin[v] < tin[to]) cnt[2]++;
        else cnt[3]++;
    }
    color[v] = 2;
    tout[v] = ++timer;
}

// u — v ning ajdodimi (u == v ham hisoblanadi)? Barcha dfs tugagach ishlatiladi.
bool isAncestor(int u, int v) {
    return tin[u] <= tin[v] && tout[v] <= tout[u];
}
// main: for (int v = 1; v <= n; v++) if (color[v] == 0) dfs(v);
```

Namunada daraxt qirralari 5 ta, qolgan turlardan bittadan — jami 8 ta qirra. `isAncestor(1, 6)` rost ($1\le8$, $9\le12$), `isAncestor(2, 6)` yolg'on ($\text{tout}_6=9>\text{tout}_2=5$). Ildizi 1 bo'lgan daraxtda "$u$ uch ildizdan $v$ ga boradigan yo'lda yotadimi?" degan $q$ ta so'rovga shu funksiya bilan $O(n+q)$ da javob beriladi.

### Yo'naltirilmagan graf: faqat daraxt va orqaga qirralar

Yo'naltirilmagan grafda oldinga va ko'ndalang qirralar bo'lmaydi. $\{v,\text{to}\}$ qirrasini birinchi bo'lib $v$ ko'rsin. `to` oq bo'lsa — daraxt qirrasi. Aks holda `to` kulrang: agar u qora bo'lganida, `dfs(to)` o'z ro'yxatidagi $v$ ni oldinroq ko'rgan bo'lardi. Demak, otaga qaytuvchi qirradan boshqa har qanday "ko'rilgan" qo'shni sikl beradi. Graf oddiy (karrali qirralarsiz) bo'lsa:

```cpp
// p — v ga qaysi uchdan kelganimiz; o'sha qirrani orqaga qirra deb hisoblamaymiz.
bool dfs(int v, int p) {
    color[v] = 1;
    for (int to : adj[v]) {
        if (to == p) continue;
        if (color[to] == 0) {
            parent[to] = v;
            if (dfs(to, v)) return true;
        } else if (color[to] == 1) {
            cycStart = to;
            cycEnd = v;
            return true;
        }
    }
    color[v] = 2;
    return false;
}
```

1–2, 2–3, 3–4, 4–2, 4–5 grafida `dfs(1, 0)` 4-uchda kulrang 2 ni topadi va sikl `2 3 4` chiqadi. Karrali qirralar bo'lsa, ota uchni emas, kelgan qirraning raqamini o'tkazib yuboring: ikki parallel $u$–$v$ qirrasi uzunligi 2 bo'lgan sikl hosil qiladi, `to == p` esa ikkalasini ham tashlab yuboradi.

### Sikl tekshiruvi bilan topologik saralash

"Topologik saralash" darsidagi DFS usuli siklni sezmasdi. Asosiy koddagi `dfs` da `color[v] = 2;` dan oldin `order.push_back(v);` qo'shamiz. Sikl topilsa — $-1$, aks holda `order` ni teskari o'girib, topologik tartibni chiqaramiz. Vaqt yana $O(n+m)$, bitta DFS ham siklni, ham tartibni beradi.

## Ko'p uchraydigan xatolar

### Ikki rang bilan cheklanish

`visited` bilan "ko'rilgan uchga qirra — sikl" deb tekshirilsa, oldinga va ko'ndalang qirralar ham sikl deb topiladi. Namunada dastur $1\to3$ qirrasidayoq "sikl" deydi, otalar zanjiri esa 1 dan 3 ga yetib bormaydi. Yo'naltirilgan grafda faqat kulrang uchga qirra siklni bildiradi.

### Qora rangni qo'ymaslik

`color[v] = 2` qatori tushib qolsa, tugagan uchlar kulrang qolaveradi va har bir oldinga yoki ko'ndalang qirra orqaga qirra bo'lib ko'rinadi. Namunada $1\to3$ da `cycEnd = 1`, `cycStart = 3` yoziladi; tiklash sikli 1 dan otalar bo'ylab 0 ga chiqadi va `parent[0] = 0` da abadiy aylanadi.

### Siklni teskari yo'nalishda chiqarish

Otalar zanjiri sikl uchlarini oxiridan boshiga beradi. `reverse` unutilsa, namunada `6 5 4` chiqadi, lekin $6\to5$ qirrasi yo'q. Yo'naltirilmagan grafda bu xato sezilmaydi, yo'naltirilganda esa javobni buzadi.

### Faqat 1-uchdan DFS

Sikl 1 dan yetib bo'lmaydigan joyda bo'lishi mumkin: $1\to2$, $3\to4$, $4\to3$ grafida `dfs(1)` faqat 1 va 2 ni ko'radi va noto'g'ri $-1$ chiqadi. Tashqi sikl barcha oq uchlardan DFS boshlashi shart.

> [!WARNING]
> Rekursiya chuqurligi $n$ ga yetadi. $n$ bir necha yuz mingdan katta bo'lsa, DFS darsidagi `st` va `idx` bilan rekursiyasiz DFS yozing: uch stekka qo'yilganda kulrang, stekdan olib tashlanganda qora bo'ladi, `tin`/`tout` ham o'sha ikki paytda yoziladi.

## Xulosa

- Rang: oq — ko'rilmagan, kulrang — `dfs` ishlayapti (stekda), qora — tugagan. Kulrang uchlar — joriy uchning ajdodlari.
- `tin`/`tout` oraliqlari ichma-ich yoki kesishmaydi: $u$ — $v$ ning ajdodi $\Leftrightarrow$ $\text{tin}_u\le\text{tin}_v$ va $\text{tout}_v\le\text{tout}_u$.
- Qirra turi `to` ning rangidan: oq — daraxt, kulrang — orqaga, qora — oldinga ($\text{tin}_v<\text{tin}_{\text{to}}$) yoki ko'ndalang.
- Sikl bor $\Leftrightarrow$ orqaga qirra bor; sikl `parent` bo'ylab $v$ dan `to` gacha tiklanib, teskari o'giriladi. Vaqt $O(n+m)$.
- Yo'naltirilmagan grafda faqat daraxt va orqaga qirralar bo'ladi.

**Qachon kerak?** "Aylanma bog'liqlikni ko'rsating", "siklni chiqaring", "$u$ — $v$ ning ajdodimi?", "bog'liqliklar orasida sikl bormi?" kabi savollarda. Keyingi darsda qirralari vaznli graflarga o'tib, eng qisqa yo'llarni topishni boshlaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Oq / kulrang / qora uch | White / grey / black vertex | Ko'rilmagan / `dfs` i ishlayotgan / `dfs` i tugagan uch. |
| Kirish va chiqish vaqti | Entry and exit time | `tin[v]`, `tout[v]` — `dfs(v)` boshlangan va tugagan payt. |
| Ajdod / avlod | Ancestor / descendant | DFS daraxtida uchdan ildizgacha yo'lda yotgan uch / ajdodi shu uch bo'lgan uch. |
| Daraxt qirrasi | Tree edge | Oq uchga olib boradigan, DFS daraxtiga kiradigan qirra. |
| Orqaga qirra | Back edge | Avloddan ajdodga (kulrang uchga) boradigan qirra. |
| Oldinga qirra | Forward edge | Ajdoddan avlodga boradigan, DFS daraxtiga kirmagan qirra. |
| Ko'ndalang qirra | Cross edge | Ajdod-avlod bo'lmagan, tugagan shoxdagi uchga boradigan qirra. |
| Qavslar xossasi | Parenthesis property | $[\text{tin},\text{tout}]$ oraliqlari ichma-ich yoki kesishmaydi. |

### O'zingizni tekshiring

1. Namunaga `3 1` qatori qo'shilsa, dastur qaysi siklni chiqaradi?
2. Misoldagi `tin`/`tout` jadvali bo'yicha: 5 — 6 ning ajdodimi? 2 va 6-chi? Qaysi qoida bilan tekshirdingiz?
3. DAG da DFS qaysi qirra turlarini berishi mumkin, qaysinisini — yo'q?
4. $1\to2\to\dots\to n\to1$ sikli bo'lgan grafda DFS ni to'liq yurgizsak, nechta daraxt va nechta orqaga qirra chiqadi? Rekursiya chuqurligi qancha?
5. Nega yo'naltirilmagan grafda ko'ndalang qirra bo'lmaydi? Yo'naltirilgan grafda-chi — misol keltiring.

<details>
<summary>Javoblarni ko'rish</summary>

1. `3` va `1 2 3`. `dfs(3)` 1 dan 2 orqali chaqiriladi, uning yagona qirrasi $3\to1$ kulrang 1 ga boradi: `cycStart = 1`, `cycEnd = 3`. Tiklash: 3, 2, keyin 1; teskarisi `1 2 3`.
2. 5 — 6 ning ajdodi: $7\le8$ va $9\le10$. 2 esa yo'q: $\text{tout}_6=9>\text{tout}_2=5$, oraliqlar $[2,5]$ va $[8,9]$ kesishmaydi.
3. Daraxt, oldinga va ko'ndalang qirralar bo'lishi mumkin. Orqaga qirra bo'lmaydi: u sikl berardi.
4. $n-1$ ta daraxt qirrasi ($i\to i+1$) va bitta orqaga qirra ($n\to1$, 1 hali kulrang). Chuqurlik $n$: barcha `dfs` lar bir vaqtda faol.
5. Yo'naltirilmagan grafda qirrani birinchi ko'rgan uch uchun qo'shni yo oq, yo kulrang (Variantlardagi mulohaza). Yo'naltirilganda namunadagi $4\to3$ — ko'ndalang: 3 boshqa shoxda tugagan, 3 dan 4 ga esa qirra yo'q, shuning uchun 3 uni oldinroq "ko'ra olmagan".

</details>
