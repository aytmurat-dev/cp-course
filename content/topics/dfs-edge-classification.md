---
summary: "DFS'da uch rang: orqaga qirra orqali siklni topib chiqarish, qirralarning to'rt turi va ajdodni tekshirish."
prerequisites: [dfs, topological-sort]
---

## Kirish

Jadval dasturida katakka formula yozasiz: `A1 = B1 + 1`, `B1 = C1 * 2`, `C1 = A1 - 3`. Har bir katak boshqasini kutadi va hisob hech qachon tugamaydi. Yaxshi dastur "xato bor" deyish bilan cheklanmaydi, aylanib qolgan kataklarni ham ko'rsatadi.

Bu darsda yo'naltirilgan grafda siklni topishni va uning uchlarini chiqarishni o'rganasiz.

## Muammo

Jadvalda 1 dan $n$ gacha raqamlangan kataklar bor. `u v` murojaati — $u$ katakdagi formula $v$ katakdan foydalanadi. Bu — $u\to v$ qirrali yo'naltirilgan graf. Unda istalgan yo'naltirilgan siklni toping.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — $u\to v$ qirrasi.
- **Chiqish:** sikl bo'lmasa, $-1$. Aks holda birinchi qatorda sikldagi uchlar soni $k$. Ikkinchi qatorda shu uchlar qirralar yo'nalishida, oxirgisidan birinchisiga ham qirra bor. Uchlar takrorlanmasin. Bir nechta sikl bo'lsa, istalganini chiqaring.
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

Bu $4\to5\to6\to4$ sikli. 3-katakdan ham uchta formula foydalanadi, lekin 3 dan hech qayerga qirra chiqmaydi. Shuning uchun u siklga kirmaydi.

Sodda usul: har bir $u\to v$ qirra uchun $v$ dan DFS boshlaymiz. $u$ ga yetib kelsak, sikl topildi. Bitta DFS $n+m$ gacha qadam qiladi. Jami $2\cdot10^5\cdot3\cdot10^5=6\cdot10^{10}$ — 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? 3 dan boshlangan yurish sikl topmasligini bir marta bildik. Sodda usul esa 3 ga kelgan har bir qirrada buni qaytadan tekshiradi.

## G'oya

### Kataklarni hisoblab ko'ramiz

Namunadagi kataklarni DFS tartibida hisoblaymiz: katakni hisoblash uchun avval u murojaat qilgan kataklar kerak. Har bir katakka belgi qo'yamiz:

- 0 — hali tegilmagan;
- 1 — hisob boshlangan, lekin tugamagan;
- 2 — hisob tugagan.

1-katakdan boshlaymiz. "Belgi" — qirra borgan katakning shu paytdagi belgisi, "Ochiq" — hisobi tugamagan kataklar:

| № | Qirra | Belgi | Ochiq |
|---|---|---|---|
| 1 | $1\to2$ | $0$ | $1,2$ |
| 2 | $2\to3$ | $0$ | $1,2,3$ |
| 3 | $1\to3$ | $2$ | $1$ |
| 4 | $1\to4$ | $0$ | $1,4$ |
| 5 | $4\to3$ | $2$ | $1,4$ |
| 6 | $4\to5$ | $0$ | $1,4,5$ |
| 7 | $5\to6$ | $0$ | $1,4,5,6$ |
| 8 | $6\to4$ | $1$ | $1,4,5,6$ |

1. 1 ga 2 kerak, u hali tegilmagan. Uni hisoblashga kiramiz.
2. 2 ga 3 kerak. 3 ga hech narsa kerak emas, u tugaydi. Keyin 2 ham tugaydi.
3. 1 ga 3 ham kerak. U tayyor, natijani olamiz.
4. 1 ga 4 kerak, unga kiramiz.
5. 4 ga 3 kerak, u tayyor.
6. 4 ga 5 kerak, unga kiramiz.
7. 5 ga 6 kerak, unga kiramiz.
8. 6 ga 4 kerak. Lekin 4 ning o'zi hali 5 ni, 5 esa 6 ni kutyapti. Aylanib qoldik!

Sikl "Ochiq" ustunining oxirida turibdi: 4 dan 6 gacha, ya'ni 4, 5, 6.

**Qirra hisobi tugamagan katakka kelsa, sikl yopiladi. Tugagan katakka kelsa, xavf yo'q.**

### Uch rang va qirra turlari

DFS da bu belgilar ranglar deb ataladi. Belgisi 0 — **oq (white)**, 1 — **kulrang (grey)**, 2 — **qora (black)** uch.

Uchga olib kelgan qirralar DFS daraxtini hosil qiladi. Unda $u$ dan pastga yurib $v$ ga yetsak, $u$ — $v$ ning **ajdodi (ancestor)**, $v$ esa $u$ ning **avlodi (descendant)**. Kulrang uchlar — hozirgi uchning o'zi va uning ajdodlari.

![Namuna grafning DFS daraxti. Daraxt qirralari ko'k, 1 dan 3 ga oldinga qirra va 4 dan 3 ga ko'ndalang qirra uzuq chiziqda, 6 dan 4 ga orqaga qirra qizil.](/topics/dfs-edge-classification/dfs-edge-classification-turlar.svg)

Rasmda uchta ko'rinish bor. Qirra turini u borgan uchning rangi hal qiladi:

- oq — **daraxt qirrasi (tree edge)**, ko'k: yangi uchga kiramiz;
- kulrang — **orqaga qirra (back edge)**, qizil: ajdodga qaytadi va siklni yopadi;
- qora — uzuq chiziq. U avlodga borsa, **oldinga qirra (forward edge)**: $1\to3$. Boshqa shoxga borsa, **ko'ndalang qirra (cross edge)**: $4\to3$.

Bizga faqat orqaga qirra kerak:

1. Har bir oq uchdan DFS boshlaymiz.
2. Uchga kirishda uni kulrang, chiqishda qora qilamiz. Kirganda otasini ham yozamiz.
3. $v$ dan kulrang `to` ga qirra uchrasa, to'xtaymiz.
4. $v$ dan otalar bo'ylab `to` gacha ko'tarilamiz va ro'yxatni teskari o'giramiz. Bu — sikl.
5. Orqaga qirra uchramasa, javob $-1$.

> [!NOTE]
> To'xtang va o'ylang: DFS darsidagi `visited` yetmaydimi? "Ko'rilgan uchga qirra keldi — demak sikl bor" desak-chi?

<details>
<summary>Javobni ko'rish</summary>

Yetmaydi. Uchinchi qadamda $1\to3$ qirrasi ko'rilgan 3 ga keldi, lekin 3 dan 1 ga yo'l yo'q. `visited` kulrang va qora uchlarni farqlamaydi.

</details>

### Nega bu to'g'ri?

Kulrang `to` — $v$ ning ajdodi, ya'ni `to` dan $v$ ga yo'l bor. $v\to$ `to` qirrasi shu yo'lni yopadi: $4\to5\to6$ va $6\to4$.

Sikl bor bo'lsa, u albatta topiladi. Unga DFS birinchi marta kirgan uch 4 bo'lsin. 4 dan 5 va 6 ga yo'l bor, demak ularga 4 tugamasdan kiramiz. $6\to4$ ni ko'rganda 4 hali kulrang bo'ladi.

<details>
<summary>To'liq isbot</summary>

Sikl uchlaridan DFS birinchi kirgani $w$, siklda undan oldingisi $u$ bo'lsin. $w$ ga kirilganda siklning qolgan uchlari oq. DFS darsidagi isbotga ko'ra, $w$ dan oq uchlar orqali boriladigan har bir uchga `dfs(w)` tugashidan oldin kiriladi. $u$ ham shunday uch.

`dfs(u)` $u\to w$ qirrasini ko'radi va bu paytda $w$ kulrang. Demak, orqaga qirra topiladi. DFS undan oldin boshqa orqaga qirrada to'xtagan bo'lishi ham mumkin, u ham sikl beradi.

</details>

## Amalga oshirish

Belgi kodda — `color[v]`. Topilgan orqaga qirra `cycEnd` dan `cycStart` ga boradi.

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<int> color;   // 0 — oq, 1 — kulrang, 2 — qora
vector<int> parent;  // DFS daraxtidagi ota, 0 — yo'q
int cycStart = 0, cycEnd = 0;

// Sikl topilsa, true qaytaradi.
bool dfs(int v) {
    color[v] = 1;
    for (int to : adj[v]) {
        if (color[to] == 0) {
            parent[to] = v;
            if (dfs(to)) return true;  // topildi, qidiruv tugaydi
        } else if (color[to] == 1) {
            cycStart = to;
            cycEnd = v;
            return true;
        }
    }
    color[v] = 2;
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
    vector<int> cyc;
    for (int v = cycEnd; v != cycStart; v = parent[v]) cyc.push_back(v);
    cyc.push_back(cycStart);
    reverse(cyc.begin(), cyc.end());  // otalar bo'ylab teskari yurgan edik

    cout << cyc.size() << '\n';
    for (int v : cyc) cout << v << ' ';
    cout << '\n';
    return 0;
}
```

- Uchlar 1 dan boshlanadi, shuning uchun `cycStart == 0` — sikl topilmagan.
- `true` hamma ochiq chaqiruvlardan yuqoriga uzatiladi, keyin `break` tashqi siklni to'xtatadi.
- Qora uch uchun alohida `if` yo'q: unga boradigan qirra o'tkazib yuboriladi.
- Rekursiya chuqurligi $n$ gacha yetadi. DFS darsidagi o'lchov bo'yicha $n\le10^5$ da odatdagi stek yetadi.

## Misol

$n=5$, qirralar `1 2`, `3 2`, `3 4`, `4 5`, `5 3`. 1 dan sikl yo'q, lekin graf shu bilan tugamaydi. "Rang" — shu paytdagi `color[to]`:

| № | `v` | `to` | Rang | Harakat |
|---|---|---|---|---|
| 1 | 1 | 2 | 0 | `dfs(2)` |
| 2 | 3 | 2 | 2 | o'tamiz |
| 3 | 3 | 4 | 0 | `dfs(4)` |
| 4 | 4 | 5 | ? | ? |
| 5 | 5 | 3 | ? | ? |

1-qatordan keyin 2 ham, 1 ham qora bo'ldi. Tashqi sikl 2 ni o'tkazib, `dfs(3)` ni chaqirdi.

Oxirgi ikki qatorni o'zingiz to'ldiring. `cycStart` va `cycEnd` nechaga teng bo'ladi? `cyc` ga uchlar qaysi tartibda yoziladi?

<details>
<summary>Tekshirish</summary>

| № | `v` | `to` | Rang | Harakat |
|---|---|---|---|---|
| 4 | 4 | 5 | 0 | `dfs(5)` |
| 5 | 5 | 3 | 1 | sikl |

`cycStart = 3`, `cycEnd = 5`. `cyc` ga 5, 4, 3 yoziladi, teskari o'girilgach dastur `3` va `3 4 5` ni chiqaradi.

</details>

## Murakkablik

Har bir uchga ko'pi bilan bir marta kiramiz, har bir qirrani ko'pi bilan bir marta ko'ramiz. Siklni tiklash $n$ qadamdan oshmaydi. Vaqt **$O(n+m)$**: eng katta cheklovda $3\cdot10^5$ ga yaqin qadam. Sodda usulda $6\cdot10^{10}$ edi.

Xotira **$O(n+m)$**: `adj`, `color`, `parent` va chaqiruvlar steki.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `adj`, `color`, `parent` asosiy dasturdagidek.

### Kirish va chiqish vaqti

"Kompaniyada direktordan boshqa har bir xodimning bitta boshlig'i bor. $q$ ta so'rov: $u$ — $v$ ning bevosita yoki bilvosita boshlig'imi?"

Savol — $u$ uch $v$ ning ajdodimi. Soat yurgizamiz: har bir kirish va chiqishda u bittaga oshadi. `tin[v]` — **kirish vaqti (entry time)**, `tout[v]` — **chiqish vaqti (exit time)**. Asosiy koddagi to'xtashni olib tashlaymiz:

```cpp
int timer = 0;

void dfs(int v) {
    color[v] = 1;
    tin[v] = ++timer;
    for (int to : adj[v])
        if (color[to] == 0) dfs(to);
    color[v] = 2;
    tout[v] = ++timer;
}

bool isAncestor(int u, int v) {  // u == v ham rost
    return tin[u] <= tin[v] && tout[v] <= tout[u];
}
```

Namunada vaqtlar shunday:

| `v` | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ |
|---|---|---|---|---|---|---|
| `tin` | $1$ | $2$ | $3$ | $6$ | $7$ | $8$ |
| `tout` | $12$ | $5$ | $4$ | $11$ | $10$ | $9$ |

Kirish — ochilgan qavs, chiqish — yopilgan qavs. Shuning uchun ikki uchning vaqt oraliqlari yo ichma-ich, yo kesishmaydi. Bu — **qavslar xossasi (parenthesis property)**. $[7,10]$ oralig'i $[6,11]$ ichida: 4 — 5 ning ajdodi. Har bir so'rov $O(1)$.

Qora uchga boradigan qirralarni ham shu vaqtlar ajratadi. $v\to$ `to` da `tin[v] < tin[to]` bo'lsa, qirra oldinga, aks holda ko'ndalang.

### Yo'naltirilmagan grafda sikl

"Yo'llar ikki tomonlama, bir juft shahar orasida ko'pi bilan bitta yo'l bor. Aylanma marshrut toping."

Endi har bir qo'shni otaga qaytadigan qirrani ham ko'radi, bu sikl emas. Uni o'tkazib yuboramiz. Funksiya `dfs(int v, int p)` bo'ladi, `p` — $v$ ning otasi:

```cpp
for (int to : adj[v]) {
    if (to == p) continue;  // kelgan qirramiz
    if (color[to] == 0) {
        parent[to] = v;
        if (dfs(to, v)) return true;
    } else if (color[to] == 1) {
        cycStart = to;
        cycEnd = v;
        return true;
    }
}
```

Tashqi siklda `dfs(v, 0)` chaqiriladi. `1 2`, `2 3`, `3 4`, `4 2` qirralarida `2 3 4` chiqadi.

### Bitta DFS: tartib yoki sikl

"Ishlarni to'g'ri tartibda chiqaring. Iloji bo'lmasa, sababini — aylanib qolgan ishlarni ko'rsating."

Sikl qidirish — yechimning bir qadami. "Topologik saralash" darsidagi DFS usuli siklni sezmasdi. Endi asosiy koddagi `dfs` ga bitta qator qo'shamiz:

```cpp
order.push_back(v);  // color[v] = 2; dan oldin
```

Sikl topilmasa, `order` ning teskarisi — topologik tartib.

## Ko'p uchraydigan xatolar

### Uchni qora qilishni unutish

> [!WARNING]
> `color[v] = 2` bo'lmasa, tugagan uch kulrang bo'lib qoladi va yo'q sikl "topiladi". Qarshi misol: `1 2`, `2 3`, `1 3`. $1\to3$ orqaga qirra deb olinadi. Keyin dastur 1 dan otalar bo'ylab 3 ni qidiradi va hech qachon to'xtamaydi. Tuzatish: `dfs` oxirida, `return false` dan oldin `color[v] = 2`.

### Siklni teskari chiqarish

`reverse` yozilmasa, namunada `6 5 4` chiqadi, lekin $6\to5$ qirrasi yo'q. Tuzatish: otalar bo'ylab yig'ilgan ro'yxatni doim teskari o'giring.

### Faqat 1-uchdan DFS boshlash

Sikl 1 dan borib bo'lmaydigan joyda bo'lishi mumkin. Qarshi misol: `1 2`, `3 4`, `4 3` — sikl o'rniga `-1` chiqadi. Tuzatish: tashqi sikl hamma oq uchlardan DFS boshlasin.

## Xulosa

- Oq — kirilmagan, kulrang — `dfs` tugamagan, qora — `dfs` tugagan uch.
- Kulrang uchga boradigan qirra — orqaga qirra. Yo'naltirilgan grafda sikl aynan shunday qirra bo'lganda bor.
- Siklning uchlari `cycEnd` dan otalar bo'ylab `cycStart` gacha yig'iladi va teskari o'giriladi.
- `tin` va `tout` ajdodni $O(1)$ da tekshiradi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "siklni chiqaring", "aylanib qolgan ishlarni ko'rsating" | uch rangli DFS va `parent` |
| "$u$ — $v$ ning ajdodimi (boshlig'imi)?", so'rovlar ko'p | bitta DFS, `tin` va `tout` |
| ikki tomonlama yo'llar, "aylanma marshrut bormi?" | DFS, otaga qaytish o'tkazib yuboriladi |
| "tartibni yoki siklni chiqaring" | uch rang va chiqish tartibi |
| $m\le2\cdot10^5$, sodda usul har bir qirradan DFS qiladi | tugagan uchga qayta kirmaslik, qora rang |

**Ishlamaydi:** eng qisqa yoki eng uzun sikl so'ralsa. DFS birinchi uchragan siklda to'xtaydi. Eng qisqasini har bir uchdan BFS qilib topish mumkin, lekin bu faqat kichik grafda vaqtga sig'adi.

**Adashtirmang:** faqat "sikl bormi?" yoki tartib so'ralsa, "Topologik saralash" darsidagi Kahn algoritmi yetadi. Siklning o'zi kerak bo'lsa — uch rang.

Keyingi darsda qirralarga vazn beramiz va eng arzon yo'llarni topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Oq / kulrang / qora uch | White / grey / black vertex | `dfs` boshlanmagan / tugamagan / tugagan uch. |
| Kirish va chiqish vaqti | Entry and exit time | `tin[v]` va `tout[v]`: `dfs(v)` boshlangan va tugagan payt. |
| Ajdod / avlod | Ancestor / descendant | DFS daraxtida yuqoridagi uch / undan pastga yurib boriladigan uch. |
| Daraxt qirrasi | Tree edge | Oq uchga olib kirgan qirra. |
| Orqaga qirra | Back edge | Kulrang uchga, ya'ni ajdodga boradigan qirra. |
| Oldinga qirra | Forward edge | Tugagan avlodga boradigan qirra. |
| Ko'ndalang qirra | Cross edge | Boshqa shoxdagi tugagan uchga boradigan qirra. |
| Qavslar xossasi | Parenthesis property | Uchlarning vaqt oraliqlari ichma-ich yoki kesishmaydi. |

### O'zingizni tekshiring

1. Qo'lda bajaring: namunaga `3 1` qo'shilsa, dastur qaysi siklni chiqaradi?
2. `tin` va `tout` jadvali bo'yicha: 2 — 6 ning ajdodimi?
3. Bu yerda shu usul ishlaydimi? "Darslar va ularning talablari berilgan. Tartib tuzib bo'lmasa, aybdor darslarni ayting."
4. Xato qayerda? Yo'naltirilmagan graf kodida `if (to == p) continue;` qatori yo'q.
5. DAG da DFS qaysi turdagi qirrani hech qachon uchratmaydi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `3` va `1 2 3`. 3 dan chiqqan qirra kulrang 1 ga boradi, bu $6\to4$ dan oldin uchraydi.
2. Yo'q. $[8,9]$ oralig'i $[2,5]$ ichida emas.
3. Ha: orqaga qirra topilsa, siklni chiqaramiz.
4. Bitta `1 2` qirrasi ham sikl bo'lib chiqadi: 2 dan qaralganda 1 kulrang.
5. Orqaga qirrani: u siklni yopardi.

</details>
