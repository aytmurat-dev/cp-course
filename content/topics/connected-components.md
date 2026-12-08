---
summary: "Grafni bog'liqlik komponentalariga ajratish: comp[v] raqamlari, bog'langanlik so'rovlari, o'lchamlar va orollar."
prerequisites: [dfs]
---

## Kirish

Kuchli bo'rondan keyin viloyatdagi ba'zi yo'llarni suv yuvib ketdi. Qolgan yo'llar bo'yicha qishloqlar bir necha guruhga bo'linib qoldi: guruh ichida istalgan qishloqdan istalganiga borsa bo'ladi, guruhlar orasida esa yo'l yo'q. Qutqaruv shtabi bilmoqchi: qishloqlar nechta guruhga ajraldi, berilgan ikki qishloq bir guruhdami va hammasini qayta bog'lash uchun kamida nechta yo'l qurish kerak? "Chuqurlik bo'yicha qidiruv (DFS)" darsidagi DFS bitta uchdan yetib boriladigan uchlarni topardi. Bu darsda uni butun grafga qo'llab, uchlarni shunday guruhlarga ajratishni va har bir so'rovga bir zumda javob berishni o'rganasiz.

## Muammo

$n$ ta qishloq va $m$ ta ikki tomonlama yo'l — yo'naltirilmagan graf berilgan. Avval qishloqlar nechta guruhga bo'linganini chiqaring. Keyin $q$ ta so'rovga javob bering: $u$ qishloqdan $v$ qishloqqa yo'llar bo'ylab borish mumkinmi?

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

Guruhlar: $\{1,4,6\}$, $\{2,7\}$, $\{3\}$, $\{5,8,9\}$. 3-qishloqqa birorta yo'l kelmaydi, lekin u ham alohida guruh. `3 3` so'roviga javob `YES`: qishloqdan o'ziga borish uchun yo'l kerak emas.

Sodda usul — har bir so'rovda $u$ dan DFS boshlab, $v$ ko'rilganini tekshirish. Bitta DFS $n+2m$ gacha, ya'ni $5\cdot10^5$ ga yaqin qadam qiladi; $2\cdot10^5$ ta so'rovda bu $10^{11}$. Bir guruh haqidagi so'rovlarda esa aynan bir xil DFS qayta-qayta takrorlanadi.

## G'oya

### Bog'langanlik uchlarni guruhlarga bo'ladi

$u$ dan $v$ ga yo'l bo'lsa, $u$ va $v$ **bog'langan (connected)** deymiz. Bu munosabatning uchta xossasi bor:

- har bir uch o'zi bilan bog'langan — uzunligi 0 bo'lgan yo'l;
- $u$ va $v$ bog'langan bo'lsa, $v$ va $u$ ham bog'langan: graf yo'naltirilmagan, yo'lni teskari yurish mumkin;
- $u$–$v$ va $v$–$w$ bog'langan bo'lsa, $u$–$w$ ham bog'langan: ikki yo'lni ulaymiz.

Shu xossalar tufayli uchlar kesishmaydigan guruhlarga bo'linadi: guruh ichida har ikki uch bog'langan, turli guruhlardagi uchlar orasida yo'l yo'q. Bunday guruh **bog'liqlik komponentasi (connected component)** deyiladi. Bitta komponentadan iborat graf **bog'liq graf (connected graph)** deyiladi. Qo'shnisi yo'q uch — bitta uchli komponenta.

Endi har bir uchga uning komponentasi raqamini yozib qo'ysak, so'rov bitta taqqoslashga aylanadi: $u$ va $v$ bog'langan $\Leftrightarrow$ `comp[u] == comp[v]`.

### Har bir komponentaga bitta DFS

Raqamlarni DFS bilan qo'yamiz. Uchlarni 1 dan $n$ gacha ko'rib chiqamiz. Joriy $v$ hali raqamlanmagan bo'lsa, u yangi komponentaga tegishli: hisoblagich $k$ ni bittaga oshiramiz va `dfs(v, k)` ni chaqiramiz. U $v$ dan yetib boriladigan barcha uchlarga, ya'ni $v$ ning butun komponentasiga $k$ raqamini yozadi. Raqamlangan uchlar tashqi siklda o'tkazib yuboriladi.

`comp` massivi DFS darsidagi `visited` vazifasini ham bajaradi: `comp[v] == 0` — "hali ko'rilmagan", musbat qiymat — "ko'rilgan va shu raqamli komponentada". Komponentalar 1 dan $k$ gacha raqamlanadi.

> [!NOTE]
> To'xtang va o'ylang: tashqi siklda DFS $k$ marta ishga tushadi. Demak, vaqt $O(k(n+m))$ bo'ladimi?

Yo'q. Har bir DFS faqat o'z komponentasini aylanadi: undagi uchlarni bir martadan raqamlaydi va ularning ro'yxatlarini bir martadan ko'radi. Barcha DFS'lar birgalikda har bir uchni va har bir ro'yxatni bir marta ko'radi — jami $O(n+m)$, xuddi bitta DFS kabi. Tashqi sikl bunga yana $n$ ta tekshiruv qo'shadi.

### Nega bu to'g'ri?

`dfs(v, k)` boshlanganda $v$ raqamlanmagan. U holda $v$ ning komponentasidagi birorta uch ham raqamlanmagan: agar $w$ oldinroq `dfs(r, c)` da raqamlangan bo'lsa, $r$ dan $w$ ga, $w$ dan $v$ ga yo'l bor, demak $v$ ham o'sha DFS da raqamlanardi. DFS darsidagi isbotga ko'ra `dfs(v, k)` aynan $v$ dan yetib boriladigan uchlarni, ya'ni $v$ ning komponentasini raqamlaydi; boshqa komponentalardagi raqamlar unga xalaqit bermaydi, chunki ularga yo'l yo'q.

Natijada har bir komponenta bitta raqam oladi, turli komponentalar turli raqamlar oladi, $k$ esa komponentalar soniga teng. Demak, `comp[u] == comp[v]` aynan $u$ va $v$ bog'langanda bajariladi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<int> comp;  // comp[v] — v ning komponenta raqami, 0 — hali belgilanmagan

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

- Uchlar 1-indeksli, `comp` uzunligi $n+1$. 0 — "raqamlanmagan" belgisi; komponentalar 1 dan raqamlangani uchun u hech qachon haqiqiy raqam bo'lmaydi.
- `dfs` — DFS darsidagi funksiyaning o'zi, faqat `visited[v] = 1` o'rniga `comp[v] = c` yoziladi. Chuqurlik $n\le10^5$ da o'sha darsdagi o'lchov bo'yicha 5 MB stek yetadi.
- Komponentalar eng kichik uchi bo'yicha tartiblanadi: 1-komponentada 1-uch bor, keyingisi birinchi raqamlanmagan uchdan boshlanadi va hokazo.
- Barcha so'rovlarga graf to'liq raqamlangandan keyin javob beriladi; har biri $O(1)$.

## Misol

Ro'yxatlar: `adj[1] = {4, 6}`, `adj[4] = {1, 6}`, `adj[6] = {4, 1}`, `adj[2] = {7}`, `adj[5] = {8}`, `adj[8] = {5, 9}`; 3-uchning ro'yxati bo'sh. Tashqi siklni kuzatamiz:

| $v$ | Siklga kelgandagi `comp[v]` | Amal | Raqamlangan uchlar (DFS tartibida) | $k$ |
|---|---|---|---|---|
| 1 | 0 | `dfs(1, 1)` | 1, 4, 6 | 1 |
| 2 | 0 | `dfs(2, 2)` | 2, 7 | 2 |
| 3 | 0 | `dfs(3, 3)` | 3 | 3 |
| 4 | 1 | o'tkazib yuboriladi | — | 3 |
| 5 | 0 | `dfs(5, 4)` | 5, 8, 9 | 4 |
| 6, 7, 8, 9 | 1, 2, 4, 4 | o'tkazib yuboriladi | — | 4 |

1–4–6 uchburchagida DFS 6 ga yetganda 1 allaqachon raqamlangan bo'ladi: yopiq yo'l DFS ni chalg'itmaydi. Yakuniy massiv:

| $v$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| `comp[v]` | 1 | 2 | 3 | 1 | 4 | 1 | 2 | 4 | 4 |

So'rovlar faqat shu jadvaldan o'qiladi:

| So'rov | `comp[u]` | `comp[v]` | Javob |
|---|---|---|---|
| `4 6` | 1 | 1 | `YES` |
| `1 7` | 1 | 2 | `NO` |
| `9 5` | 4 | 4 | `YES` |
| `3 3` | 3 | 3 | `YES` |
| `2 8` | 2 | 4 | `NO` |

## Murakkablik

Raqamlash $O(n+m)$, har bir so'rov $O(1)$. Umumiy vaqt **$O(n+m+q)$**: eng katta chegarada taxminan $10^5+4\cdot10^5+2\cdot10^5=7\cdot10^5$ qadam — sodda usuldagi $10^{11}$ o'rniga. Bu "Prefiks yig'indi" darsidagi oldindan hisoblash g'oyasining o'zi: bir marta ishlab, keyin har bir so'rovga tayyor jadvaldan javob beramiz.

Xotira **$O(n+m)$**: ro'yxatlarda $4\cdot10^5$ ta `int` (1,6 MB), `comp` 0,4 MB, bunga rekursiya steki qo'shiladi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `adj`, `comp`, `dfs` asosiy dasturdagidek, panjarada esa `h`, `w`, `grid`, `dx`, `dy` va `h x w` o'lchamli, nollar bilan to'ldirilgan `seen` tayyor deb hisoblaymiz.

### Komponentalar o'lchami

Raqamlash tugagach, har bir komponentadagi uchlar sonini chastota massivi bilan sanaymiz. Masalan, $u\ne v$ bo'lgan nechta $\{u,v\}$ juftlik bog'langan? $a$ ta uchli komponenta $a(a-1)/2$ ta juftlik beradi:

```cpp
vector<int> sz(k + 1, 0);
for (int v = 1; v <= n; v++) sz[comp[v]]++;
long long pairs = 0;  // bog'langan juftliklar {u, v}, u != v
for (int c = 1; c <= k; c++) pairs += (long long)sz[c] * (sz[c] - 1) / 2;
```

Namunada o'lchamlar 3, 2, 1, 3, juftliklar $3+1+0+3=7$. Graf bitta zanjir bo'lsa, $n=10^5$ da javob $4\,999\,950\,000$ — `int` ga sig'maydi, shuning uchun `long long` va ko'paytirishdan oldin `(long long)`. Eng katta komponentani topish uchun `sz` ning maksimumini olish yetarli.

### Grafni bog'liq qilish: kamida $k-1$ ta yangi qirra

Bitta yangi qirra ko'pi bilan ikkita komponentani birlashtiradi, ya'ni komponentalar sonini ko'pi bilan bittaga kamaytiradi. $k$ tadan bittaga tushish uchun kamida $k-1$ ta qirra kerak. Shuncha qirra yetadi ham: har bir komponentadan bitta **vakil (representative)** uch olib, qo'shni vakillarni tutashtiramiz.

```cpp
vector<int> rep;  // rep[i] — (i+1)-komponentadan bitta uch
for (int v = 1; v <= n; v++) {
    if (comp[v] == 0) {
        k++;
        rep.push_back(v);  // DFS boshlangan uch — komponenta vakili
        dfs(v, k);
    }
}
cout << k - 1 << '\n';
for (int i = 0; i + 1 < k; i++) cout << rep[i] << ' ' << rep[i + 1] << '\n';
```

Bu asosiy koddagi tashqi siklning o'rnini egallaydi (`k = 0` dan boshlanadi). Namunada vakillar 1, 2, 3, 5 bo'lib, `1 2`, `2 3`, `3 5` qirralari chiqadi. Yangi qirralar faqat turli komponentalarni tutashtiradi, $k-1$ ta birlashtirishdan keyin esa bitta komponenta qoladi.

### Panjaradagi orollar

`h` ta qator va `w` ta ustunli xaritada `#` — quruqlik, `.` — suv. Yon tomoni (yuqori, past, chap, o'ng) bilan tutashgan quruqlik kataklari bitta orolni tashkil qiladi. Orollar sonini va eng katta orol yuzini toping. Bu — panjaradagi bog'liqlik komponentalari. $1000\times1000$ panjarada rekursiya chuqurligi $10^6$ ga yetishi mumkinligini DFS darsida ko'rdik, shuning uchun o'z stekimizdan foydalanamiz.

> [!TIP]
> Komponentani raqamlashda kataklarni qaysi tartibda aylanish muhim emas: muhimi — har bir katak bir marta belgilanib, qo'shnilari ko'rib chiqilsin. Shuning uchun stekdan olingan katakning barcha yangi qo'shnilarini darhol belgilab, stekka qo'yadigan sodda kod ham to'g'ri ishlaydi.

```cpp
int islands = 0, best = 0;
for (int i = 0; i < h; i++) {
    for (int j = 0; j < w; j++) {
        if (grid[i][j] != '#' || seen[i][j]) continue;
        islands++;  // yangi orol topildi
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
}
```

`##..#`, `#..##`, `..#.#`, `##.##` xaritasida 4 ta orol bor, eng kattasining yuzi 6 (o'ng tomondagi orol). Markazdagi yolg'iz `#` qo'shni orollarga faqat burchagi bilan tegib turadi, shuning uchun alohida orol. Har bir katak stekka bir marta tushadi: vaqt $O(hw)$, $1000\times1000$ to'liq quruqlikda ham bir zumda ishlaydi.

## Ko'p uchraydigan xatolar

### Faqat qirralardagi uchlardan boshlash

Ba'zan DFS faqat `1` dan yoki faqat qirralarda uchragan uchlardan boshlanadi. Shunda qo'shnisi yo'q uchlar komponenta sifatida sanalmaydi: namunada 3-uch tushib qolib, 4 o'rniga 3 chiqadi. Tashqi sikl barcha $n$ ta uchni ko'rishi shart; $m=0$ bo'lsa, javob $n$.

### Komponentalarni 0 dan raqamlash

`dfs(v, k)` ni `k++` dan oldin chaqirsangiz, birinchi komponenta 0 raqamini oladi — bu "raqamlanmagan" belgisining o'zi. Namunada `dfs(1, 0)` 1-uchni "belgilamaydi", keyin 4 dan yana 1 ga kiradi va rekursiya cheksiz davom etib, stek to'lib ketadi. Belgi qiymat haqiqiy raqamlardan farq qilishi kerak.

### Yo'naltirilgan grafga qo'llash

Bog'langanlikning ikkinchi xossasi — simmetriya — faqat yo'naltirilmagan grafda bajariladi. $1\to2$ qirrasida 1 dan 2 ga borsa bo'ladi, 2 dan 1 ga esa yo'q, shuning uchun bir tomonlama yo'llarda `comp[u] == comp[v]` "u dan v ga borsa bo'ladi" degani emas. Shartda yo'llar yo'nalishini doim tekshiring.

### Diagonal qo'shnilarni aralashtirish

Ba'zi masalalarda kataklar burchagi bilan tegsa ham bitta orol hisoblanadi (8 ta qo'shni). Unda `dx`, `dy` massivlari 8 ta yo'nalishdan iborat bo'ladi va yuqoridagi xaritada orollar soni 4 emas, 2 ga teng chiqadi. Shartdagi "qo'shni" ta'rifini kod yozishdan oldin aniqlang.

> [!WARNING]
> Qirralar so'rovlar orasida qo'shilib boradigan masalalarda `comp` eskiradi: yangi qirra ikki komponentani birlashtirsa, raqamlarni qayta yozish kerak. Har safar DFS ni qaytadan yurgizish $O(q(n+m))$ oladi. Bunday masalalar uchun kursning keyingi qismida maxsus ma'lumot tuzilmasini o'rganamiz.

## Xulosa

- Bog'langanlik uchlarni kesishmaydigan guruhlarga — bog'liqlik komponentalariga — ajratadi; qo'shnisi yo'q uch ham komponenta.
- Tashqi sikl $v=1..n$: `comp[v] == 0` bo'lsa, `k++` va `dfs(v, k)`. Natijada $k$ — komponentalar soni.
- $u$ va $v$ bog'langan $\Leftrightarrow$ `comp[u] == comp[v]`; har bir so'rov $O(1)$, umumiy vaqt $O(n+m+q)$.
- Grafni bog'liq qilish uchun kamida va aynan $k-1$ ta yangi qirra kerak: vakillarni zanjir qilib tutashtiramiz.
- Panjarada komponenta — orol; katta panjarada o'z stekimiz bilan aylanamiz.

**Qachon kerak?** "Nechta guruh?", "bog'langanmi?", "eng katta guruh", "kamida nechta yo'l qurish kerak?", "nechta orol?" kabi savollarda. Keyingi darsda grafni boshqacha tartibda — qatlamma-qatlam aylanib chiqib, eng qisqa yo'llarni topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Bog'langan uchlar | Connected vertices | Orasida yo'l mavjud bo'lgan ikki uch. |
| Bog'liqlik komponentasi | Connected component | O'zaro bog'langan uchlarning maksimal guruhi. |
| Bog'liq graf | Connected graph | Bitta komponentadan iborat graf. |
| Komponenta raqami | Component id | `comp[v]` — $v$ tegishli komponentaning 1 dan $k$ gacha raqami. |
| Vakil | Representative | Komponentadan tanlab olingan bitta uch. |

### O'zingizni tekshiring

1. Namunaga `3 9` qirrasi qo'shilsa, nechta komponenta bo'ladi? `comp[5]` nechaga teng bo'ladi?
2. $n=10^5$, $m=0$. Komponentalar soni nechta? Grafni bog'liq qilish uchun kamida nechta qirra kerak?
3. Namunadagi graf uchun bog'langan $\{u,v\}$ juftliklar ($u\ne v$) soni 7 ekanini tekshiring. Barcha 9 ta uch bitta komponentada bo'lsa-chi?
4. Orollar misolidagi xaritada kataklar 8 ta yo'nalishda qo'shni hisoblansa, nechta orol bo'ladi va eng kattasining yuzi qancha?
5. Asosiy kodda tashqi sikl o'rniga faqat `k = 1; dfs(1, 1);` yozilsa, namunada nima chiqadi? Qaysi javob noto'g'ri bo'ladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 3 ta: $\{1,4,6\}$, $\{2,7\}$, $\{3,5,8,9\}$. `dfs(3, 3)` 3, 9, 8, 5 ni raqamlaydi, shuning uchun `comp[5] = 3`.
2. $10^5$ ta komponenta — har bir uch alohida. Kamida $10^5-1=99\,999$ ta qirra.
3. $\{1,4,6\}$: 3 ta, $\{2,7\}$: 1 ta, $\{3\}$: 0 ta, $\{5,8,9\}$: 3 ta — jami 7. Bitta komponentada $9\cdot8/2=36$ ta.
4. 2 ta orol. Markazdagi katak diagonal bo'yicha o'ng tomondagi orolga ham, pastki chapdagi ikki katakka ham tegadi va ularni bitta orolga birlashtiradi: $6+1+2=9$. Chap yuqoridagi 3 katakli orol alohida qoladi.
5. `1`, `YES`, `NO`, `YES`, `YES`, `YES`. Faqat 1, 4, 6 raqamlanadi, qolganlarida `comp` 0. Komponentalar soni 4 o'rniga 1, oxirgi `2 8` so'rovida esa $0=0$ bo'lgani uchun noto'g'ri `YES` chiqadi; `9 5` ga `YES` tasodifan to'g'ri.

</details>
