---
summary: "Grafni bog'liqlik komponentalariga ajratish: comp[v] raqamlari, bog'langanlik so'rovlari, o'lchamlar va orollar."
prerequisites: [dfs]
---

## Kirish

Kuchli bo'rondan keyin viloyatdagi ba'zi yo'llarni suv yuvib ketdi. Qishloqlar bir necha guruhga bo'linib qoldi: guruh ichida borib-kelsa bo'ladi, guruhlar orasida esa yo'l yo'q. Qutqaruv shtabi so'raydi: guruhlar nechta, berilgan ikki qishloq bitta guruhdami?

Bu darsda grafni shunday guruhlarga ajratishni va har bir so'rovga bitta taqqoslash bilan javob berishni o'rganasiz.

## Muammo

$n$ ta qishloq va $m$ ta ikki tomonlama yo'l, ya'ni yo'naltirilmagan graf berilgan. Avval qishloqlar nechta guruhga bo'linganini chiqaring. Keyin $q$ ta so'rovga javob bering: $u$ qishloqdan $v$ qishloqqa yo'llar bo'ylab borish mumkinmi?

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — qirra tutashtirgan uchlar; keyin $q$ soni; keyingi $q$ ta qatorda so'rovdagi $u$ va $v$.
- **Chiqish:** birinchi qatorda guruhlar soni; keyin har bir so'rovga alohida qatorda `YES` yoki `NO`.
- **Cheklovlar:** $1\le n\le10^5$, $0\le m\le2\cdot10^5$, $1\le q\le2\cdot10^5$, $1\le u,v\le n$. Sirtmoq va karrali qirralar bo'lishi mumkin.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
9 6
1 4
4 6
6 1
2 7
5 8
8 9
5
4 6
1 7
9 5
3 3
2 8
```

Chiqish:

```text
4
YES
NO
YES
YES
NO
```

3-qishloqqa birorta yo'l kelmaydi, lekin u ham alohida guruh. `3 3` so'roviga javob `YES`: qishloqdan o'ziga borish uchun yo'l kerak emas.

Sodda usul — har bir so'rovda $u$ dan "Chuqurlik bo'yicha qidiruv (DFS)" darsidagi DFS ni boshlab, `visited[v]` ni tekshirish. Bitta DFS $n+2m=5\cdot10^5$ gacha qadam qiladi. $2\cdot10^5$ ta so'rovda bu $10^{11}$ qadam — 2 soniyaga sig'maydi.

Vaqt qayerga ketyapti? `4 6` va `1 4` so'rovlarida DFS aynan bir xil uchlarni aylanadi. Bir guruh har safar qaytadan topiladi.

## G'oya

### Guruhlarga raqam yozamiz

Namunadagi uchlarni 1 dan 9 gacha ko'rib chiqamiz. Raqam olmagan uch uchrasa, undan DFS boshlaymiz va yetib borilgan hamma uchlarga bir xil raqam yozamiz.

![Namuna graf: 9 ta uch to'rt guruhga ajralgan — 1, 4, 6; 2, 7; 3; 5, 8, 9. Har bir guruh o'z rangida, ostida raqami yozilgan.](/topics/connected-components/connected-components-guruhlar.svg)

Rasmda har bir guruh o'z rangida, ostida guruh raqami turibdi. Raqamlar shunday paydo bo'ldi:

| Uch | DFS yetgan uchlar | Raqam |
|---|---|---|
| 1 | 1, 4, 6 | $1$ |
| 2 | 2, 7 | $2$ |
| 3 | 3 | $3$ |
| 5 | 5, 8, 9 | $4$ |

1. 1 da raqam yo'q. DFS 1, 4, 6 ga yetadi, uchalasiga 1 yozamiz.
2. 2 da raqam yo'q. DFS 2 va 7 ga yetadi, ularga 2 yozamiz.
3. 3 ning qo'shnisi yo'q. U yolg'iz o'zi 3 raqamini oladi.
4. 4 da raqam bor, o'tkazib yuboramiz.
5. 5 dan DFS 8 va 9 ga yetadi, raqam 4. Keyingi 6, 7, 8, 9 da raqam bor.

DFS to'rt marta boshlandi, demak guruhlar 4 ta. `1 7` so'rovida 1 ning raqami 1, 7 niki 2 — `NO`. `9 5` da ikkalasiniki 4 — `YES`.

**Ikki uch orasida yo'l bor-yo'qligini bilish uchun ularning guruh raqamini solishtirish yetadi.**

### Bog'liqlik komponentasi

$u$ dan $v$ ga yo'l bo'lsa, ular **bog'langan (connected)** uchlar deyiladi. Biz topgan guruh — **bog'liqlik komponentasi (connected component)**. Uning ichida har ikki uch bog'langan, tashqaridagi uchlarga esa yo'l yo'q. Bitta komponentadan iborat graf **bog'liq graf (connected graph)** deyiladi.

$v$ ning **komponenta raqamini** `comp[v]` da, komponentalar sonini `k` da saqlaymiz. `comp[v] = 0` — raqam hali yozilmagan.

1. Hamma `comp[v]` ga 0 yozamiz, `k = 0`.
2. $v$ ni 1 dan $n$ gacha ko'rib chiqamiz. Bu — tashqi sikl.
3. `comp[v]` hali 0 bo'lsa, `k` ni bittaga oshiramiz va $v$ dan DFS boshlaymiz. U yetgan hamma uchlarga `k` ni yozadi.
4. $(u,v)$ so'rovida `comp[u]` va `comp[v]` ni solishtiramiz.

> [!NOTE]
> To'xtang va o'ylang: DFS `k` marta boshlanadi. Demak, ish miqdori bitta DFS dagidan `k` baravar ko'pmi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. Har bir DFS faqat o'z komponentasini aylanadi. Namunada ular 3, 2, 1 va 3 ta uchni ko'rdi, jami 9 ta. Hamma DFS lar birgalikda har bir uchni va uning ro'yxatini bir martadan ko'radi.

</details>

Shuning uchun DFS lar soni qancha bo'lmasin, umumiy ish $O(n+m)$ bo'lib qoladi.

### Nega bu to'g'ri?

DFS $v$ dan yetib boriladigan hamma uchlarni ko'radi. Demak, u $v$ ning butun komponentasiga bitta raqam yozadi. Boshqa komponentaga o'tib ketmaydi, chunki u yerga yo'l yo'q.

Tashqi siklda doim bitta narsa to'g'ri: **har bir komponenta yo to'liq raqamlangan, yo unda birorta ham raqam yo'q.** 4 ga kelganimizda 1, 4, 6 ning hammasida raqam bor edi. Shuning uchun bitta komponenta ikki marta sanalmaydi.

## Amalga oshirish

`dfs` — oldingi darsdagi funksiyaning o'zi. Faqat bo'r belgisi o'rniga raqam yozamiz: `comp` massivi `visited` ishini ham bajaradi.

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<int> comp;  // comp[v] — v ning komponenta raqami, 0 — hali yo'q

void dfs(int v, int c) {
    comp[v] = c;
    for (int to : adj[v])
        if (comp[to] == 0) dfs(to, c);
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

    comp.assign(n + 1, 0);
    int k = 0;  // komponentalar soni
    for (int v = 1; v <= n; v++) {
        if (comp[v] == 0) {  // yangi komponenta topildi
            k++;
            dfs(v, k);
        }
    }
    cout << k << '\n';

    int q;
    cin >> q;
    for (int i = 0; i < q; i++) {
        int u, v;
        cin >> u >> v;
        cout << (comp[u] == comp[v] ? "YES" : "NO") << '\n';
    }

    return 0;
}
```

- Komponentalar 1 dan raqamlanadi, shuning uchun 0 hech qachon haqiqiy raqam bo'lmaydi.
- `k++` `dfs` dan **oldin** turadi: birinchi komponenta 1 raqamini oladi.
- So'rovlarga faqat hamma uchlar raqamlangandan keyin javob beramiz.
- Rekursiya chuqurligi $n\le10^5$ gacha: DFS darsidagi o'lchov bo'yicha 5 MB stek yetadi.

## Misol

$n=5$, $m=3$, qirralar `4 2`, `5 5`, `2 3`. 1-uchga qirra kelmaydi, `5 5` esa sirtmoq. Tashqi siklni kuzatamiz. "Oldin" — $v$ ga kelgan paytdagi `comp[v]`:

| `v` | Oldin | `k` | Harakat |
|---|---|---|---|
| 1 | 0 | 1 | `dfs(1, 1)` |
| 2 | 0 | 2 | `dfs(2, 2)` |
| 3 | 2 | 2 | o'tamiz |
| 4 | ? | ? | ? |
| 5 | ? | ? | ? |

`dfs(1, 1)` faqat 1 ni raqamlaydi. `dfs(2, 2)` 2 dan 4 ga va 3 ga yetadi, uchalasiga 2 yozadi.

Oxirgi ikki qatorni o'zingiz to'ldiring. Sirtmoq `dfs` ga xalaqit beradimi? `3 4` va `5 1` so'rovlariga javob qanday?

<details>
<summary>Tekshirish</summary>

| `v` | Oldin | `k` | Harakat |
|---|---|---|---|
| 4 | 2 | 2 | o'tamiz |
| 5 | 0 | 3 | `dfs(5, 3)` |

`dfs(5, 3)` qo'shni sifatida 5 ning o'zini ko'radi, lekin `comp[5]` endi 3, shuning uchun qayta kirmaydi. Komponentalar 3 ta. `3 4`: $2=2$ — `YES`. `5 1`: $3\ne1$ — `NO`.

</details>

## Murakkablik

Tashqi sikl $n$ ta tekshiruv qiladi, hamma DFS lar birgalikda $n+2m$ qadamdan oshmaydi. Har bir so'rov — bitta taqqoslash. Umumiy vaqt **$O(n+m+q)$**. Eng katta cheklovda bu $8\cdot10^5$ ga yaqin qadam, sodda usulda $10^{11}$ edi.

Bu "Prefiks yig'indi" darsidagi oldindan hisoblash g'oyasi: bir marta tayyorlaymiz, keyin har bir so'rov arzon.

Xotira **$O(n+m)$**: `adj`, `comp` va rekursiya steki.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `adj`, `comp`, `k`, `dfs` asosiy dasturdagidek. Panjarada `h`, `w`, `grid`, `dx`, `dy` va nollar bilan to'ldirilgan `seen` tayyor.

### Komponentalar o'lchami

"Nechta $\{u,v\}$ juftlik ($u\ne v$) orasida yo'l bor?"

Raqamlash — bu yerda birinchi qadam. Keyin har bir raqam necha marta uchrashini chastota massivi bilan sanaymiz. $a$ ta uchli komponenta $a(a-1)/2$ ta juftlik beradi:

```cpp
vector<int> sz(k + 1, 0);  // sz[c] — c-komponentadagi uchlar soni
for (int v = 1; v <= n; v++) sz[comp[v]]++;
long long pairs = 0;
for (int c = 1; c <= k; c++) pairs += (long long)sz[c] * (sz[c] - 1) / 2;
```

Namunada o'lchamlar 3, 2, 1, 3, javob $3+1+0+3=7$. Eng katta guruh so'ralsa, `sz` ning maksimumi olinadi.

### Grafni bog'liq qilish: kamida $k-1$ ta yangi qirra

"Hamma qishloqlar bog'lanishi uchun kamida nechta yo'l qurish kerak? Ularni chiqaring."

Bitta yangi qirra ko'pi bilan ikkita komponentani birlashtiradi. Demak, $k$ tadan bittaga tushish uchun kamida $k-1$ ta qirra kerak. Shunchasi yetadi ham: har bir komponentadan bitta uch — **vakil (representative)** olamiz va vakillarni ketma-ket tutashtiramiz.

```cpp
vector<int> rep;  // har bir komponentaning vakili
for (int v = 1; v <= n; v++)
    if (comp[v] == 0) {
        k++;
        rep.push_back(v);  // DFS boshlangan uch
        dfs(v, k);
    }
cout << k - 1 << '\n';
for (int i = 0; i + 1 < k; i++) cout << rep[i] << ' ' << rep[i + 1] << '\n';
```

Bu parcha asosiy dasturdagi tashqi sikl o'rniga turadi. Namunada vakillar 1, 2, 3, 5, yangi qirralar `1 2`, `2 3`, `3 5`.

### Panjaradagi orollar

"Xaritada `#` — quruqlik, `.` — suv. Yon tomoni bilan tutashgan quruqliklar bitta orol. Orollar soni va eng katta orol yuzini toping."

Orol — panjaradagi komponenta. $1000\times1000$ panjarada rekursiya juda chuqur ketishi mumkin, shuning uchun o'z stekimizni olamiz. Aylanish tartibi muhim emas, shu sabab `idx` ham kerak emas: katakning hamma yangi qo'shnilarini birdaniga stekka qo'yamiz.

```cpp
int islands = 0, best = 0;
for (int i = 0; i < h; i++)
    for (int j = 0; j < w; j++) {
        if (grid[i][j] != '#' || seen[i][j]) continue;
        islands++;  // yangi orol
        int size = 0;
        vector<pair<int, int>> st = {{i, j}};
        seen[i][j] = 1;
        while (!st.empty()) {
            auto [x, y] = st.back();
            st.pop_back();
            size++;
            for (int d = 0; d < 4; d++) {
                int nx = x + dx[d], ny = y + dy[d];
                if (nx < 0 || nx >= h || ny < 0 || ny >= w) continue;
                if (grid[nx][ny] != '#' || seen[nx][ny]) continue;
                seen[nx][ny] = 1;  // stekka qo'yishda belgilaymiz
                st.push_back({nx, ny});
            }
        }
        best = max(best, size);
    }
```

> [!TIP]
> Ba'zi masalalarda burchagi bilan tekkan kataklar ham qo'shni hisoblanadi. Unda `dx` va `dy` da 8 ta yo'nalish bo'ladi. `#.` va `.#` qatorli xaritada 4 yo'nalishda 2 ta, 8 yo'nalishda 1 ta orol bor.

## Ko'p uchraydigan xatolar

### Faqat 1-uchdan DFS boshlash

Tashqi sikl o'rniga faqat `dfs(1, 1)` yozilsa, qolgan komponentalar 0 bo'lib qoladi. Qarshi misol: $n=3$, qirralar yo'q, so'rov `2 3`. $0=0$ bo'lgani uchun `NO` o'rniga `YES` chiqadi. Tuzatish: hamma uchlarni ko'radigan tashqi sikl.

### Komponentalarni 0 dan raqamlash

`dfs(v, k)` ni `k++` dan oldin chaqirsangiz, birinchi komponenta 0 raqamini oladi. Bu esa "raqam yo'q" belgisi. Qarshi misol: $n=2$, qirra `1 2`. DFS 1 va 2 orasida cheksiz yuradi va stek to'lib, dastur yiqiladi. Tuzatish: avval `k++`.

### Yo'naltirilgan grafga qo'llash

> [!WARNING]
> Bir tomonlama yo'llarda $u$ dan $v$ ga borish mumkin bo'lib, qaytish mumkin bo'lmasligi mumkin. Shuning uchun `comp` noto'g'ri javob beradi. Qarshi misol: $n=2$, yagona yo'l $2\to1$, so'rov `2 1`. DFS avval 1 ni yolg'iz raqamlaydi, keyin 2 yangi raqam oladi. `YES` o'rniga `NO` chiqadi. Tuzatish: kod yozishdan oldin shartda yo'llar ikki tomonlama ekanini tekshiring.

## Xulosa

- Bog'liqlik komponentasi — o'zaro bog'langan uchlar guruhi, qo'shnisi yo'q uch ham komponenta.
- Tashqi sikl raqamsiz har bir uchdan DFS boshlaydi, DFS lar soni `k` — komponentalar soni.
- $u$ va $v$ orasida yo'l bor-yo'qligini `comp[u] == comp[v]` aytadi, har bir so'rov $O(1)$.
- Grafni bog'liq qilish uchun kamida $k-1$ ta yangi qirra kerak.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "nechta guruh?", "ikkisi bir guruhdami?" | komponentalarni raqamlash, `comp` |
| "eng katta guruh", "nechta juftlik bog'langan" | raqamlash, keyin o'lchamlar `sz` |
| "hammasini bog'lash uchun kamida nechta yo'l" | $k-1$ |
| xarita, orollar, ko'llar, xonalar | panjaradagi komponentalar |
| $n,q\le2\cdot10^5$, sodda usul har bir so'rovda DFS qiladi | bitta raqamlash, keyin taqqoslash |

**Ishlamaydi:** so'rovlar orasida yangi yo'llar qurilsa. Bitta qirra ikki komponentani birlashtiradi va `comp` eskiradi. Buning uchun "Kesishmaydigan to'plamlar (DSU)" darsidagi tuzilma kerak.

**Adashtirmang:** savol bitta $s$ uch haqida bo'lsa, oldingi darsdagi bitta DFS yetadi. Tashqi sikl hamma guruhlar kerak bo'lganda yoziladi.

Keyingi darsda grafni qatlamma-qatlam aylanib, eng qisqa yo'llarni topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Bog'langan uchlar | Connected vertices | Orasida yo'l bor ikki uch. |
| Bog'liqlik komponentasi | Connected component | O'zaro bog'langan uchlar guruhi, undan tashqariga yo'l yo'q. |
| Bog'liq graf | Connected graph | Bitta komponentadan iborat graf. |
| Komponenta raqami | Component id | `comp[v]` — $v$ turgan komponentaning 1 dan $k$ gacha raqami. |
| Vakil | Representative | Komponentadan tanlab olingan bitta uch. |

### O'zingizni tekshiring

1. Qo'lda bajaring: namunaga `3 9` qirrasi qo'shilsa, nechta komponenta bo'ladi? `comp[5]` nechaga teng?
2. $n=10^5$, $m=0$. Komponentalar nechta va grafni bog'liq qilish uchun kamida nechta qirra kerak?
3. Bu yerda shu usul ishlaydimi? "Har kuni yangi yo'l quriladi, kechqurun $u$ va $v$ bog'langanmi deb so'raladi." Yo'llar umuman o'zgarmasa-chi?
4. Xato qayerda? `for (int v = 1; v <= n; v++) { k++; if (comp[v] == 0) dfs(v, k); }`
5. Namunadagi 9 ta uch bitta komponentada bo'lsa, nechta juftlik bog'langan bo'lardi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 3 ta: 1, 4, 6; 2, 7; 3, 5, 8, 9. Oxirgisiga DFS 3 dan boshlanadi, shuning uchun `comp[5] = 3`.
2. $10^5$ ta komponenta, kamida $99\,999$ ta qirra.
3. Birinchisiga yo'q: har bir yangi yo'ldan keyin `comp` eskirishi mumkin. Ikkinchisiga ha.
4. `k` har bir uchda oshadi va doim $n$ ga teng chiqadi. Namunada 4 o'rniga 9. `k++` `if` ichida bo'lishi kerak.
5. $9\cdot8/2=36$ ta.

</details>
