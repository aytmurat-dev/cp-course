---
summary: "Simulyatsiyani xatosiz yozish: holat, dx/dy massivlari, funksiyalarga bo'lish, o'zgarmas shartlar va stress-test."
prerequisites: [brute-force]
---

## Kirish

Robot xarita bo'ylab yuradi, buriladi, devorga uriladi. Shartni o'qishingiz bilan nima qilish kerakligi tushunarli. Lekin ko'p ball aynan shunday masalalarda yo'qoladi. Bir joyda `+1` o'rniga `-1` yoziladi, boshqa joyda qator bilan ustun almashib qoladi. Natijada dastur namunadan o'tadi, yashirin testlarda esa xato beradi.

Bu darsda uzun kodni tartibli, qisqa va tekshirish oson qilib yozishni o'rganasiz.

## Muammo

$n\times m$ xarita berilgan: `.` — bo'sh katak, `#` — to'siq. Qatorlar yuqoridan pastga, ustunlar chapdan o'ngga 1 dan raqamlangan. Bitta katakda robot turibdi. Undagi harf robot qayoqqa qaraganini bildiradi: `N` — yuqoriga, `E` — o'ngga, `S` — pastga, `W` — chapga. Robot katagi ham bo'sh hisoblanadi.

Keyin $s$ buyruqlar satri keladi:

- `L` va `R` — joyida 90° chapga yoki o'ngga burilish;
- `F` — qaragan tomonga bir katak yurish;
- `B` — burilmasdan bir katak orqaga yurish.

Yuriladigan katak to'siq yoki xaritadan tashqarida bo'lsa, robot joyida qoladi.

- **Kirish:** birinchi qatorda $n$ va $m$, keyingi $n$ ta qatorda xarita, oxirgi qatorda $s$.
- **Chiqish:** birinchi qatorda robotning oxirgi qatori, ustuni va yo'nalish harfi. Ikkinchi qatorda robot bo'lgan turli kataklar soni, boshlang'ich katak ham kiradi.
- **Cheklovlar:** $1\le n,m\le1000$, $1\le|s|\le2\cdot10^5$, robot aynan bitta.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3 4
....
.#..
.N..
FLFFRFFRFB
```

Chiqish:

```text
1 1 E
5
```

Eng sodda usul — har bir holatga alohida `if`:

```cpp
if (c == 'F' && dir == 'N' && x > 0 && g[x - 1][y] != '#') x--;
if (c == 'F' && dir == 'S' && x < n - 1 && g[x + 1][y] != '#') x++;
// ... yana 14 ta shunday qator
```

Tezlik bu yerda muammo emas: xaritada $10^6$ ta belgi, buyruqlar $2\cdot10^5$ ta. Muammo — qatorlar soni. Yurish uchun $2\cdot4=8$ ta, burilish uchun yana 8 ta holat bor.

Kuch qayerga ketyapti? O'n olti marta deyarli bir xil qator yozamiz. Bittasida xato bo'lsa, u faqat robot aynan o'sha tomonga o'sha buyruq bilan yurganda ko'rinadi.

## G'oya

### Robotni kuzatamiz

Namunani qo'lda yurgizamiz. Chizmada harf — robot va u qaragan tomon, `*` — robot bo'lib ketgan katak. Tepadagi son — nechta buyruq bajarilgani.

```text
0      2      3      7      9      10
....   ....   ....   N...   *E..   E*..
.#..   .#..   .#..   *#..   *#..   *#..
.N..   .W..   W*..   **..   **..   **..
```

1. `F`: yuqorida to'siq, robot joyida qoladi. `L`: chapga buriladi.
2. `F`: chapdagi katakka o'tadi.
3. `F`: xarita cheti, joyida qoladi. `R`: yana yuqoriga qaraydi. `F`, `F`: ikki katak yuqoriga.
4. `R`: o'ngga buriladi. `F`: bir katak o'ngga.
5. `B`: orqaga qaytadi, lekin hali ham o'ngga qarab turibdi.

Robot 5 ta turli katakda bo'ldi, oxirida 1-qator, 1-ustunda.

Buyruqni bajarish uchun bizga ozgina narsa kerak bo'ldi: robot qayerda, qayoqqa qaragan va qayerlarda bo'lgan. `L` va `R` faqat tomonni o'zgartirdi, `F` va `B` faqat joyni.

**Jarayonni davom ettirish uchun uning tarixi emas, faqat hozirgi ko'rinishi kerak.**

### Holat va yo'nalishlar massivi

Jarayonni davom ettirishga yetadigan ma'lumotlar **holat (state)** deyiladi. Bizda bu: `x` — qator, `y` — ustun, `d` — yo'nalish, `seen` — robot bo'lgan kataklar va `cnt` — ularning soni. Shartdagi jarayonni qadam-baqadam takrorlash esa **simulyatsiya (simulation)** deyiladi.

Endi 16 ta `if` dan qutulamiz. Tomonlarni soat mili bo'yicha raqamlaymiz va har biriga bir qadamda qator va ustun qanchaga o'zgarishini yozamiz:

| `d` | Harf | Tomon | `dx[d]` | `dy[d]` |
|---|---|---|---|---|
| $0$ | `N` | yuqori | $-1$ | $0$ |
| $1$ | `E` | o'ng | $0$ | $1$ |
| $2$ | `S` | past | $1$ | $0$ |
| $3$ | `W` | chap | $0$ | $-1$ |

Bu ikki massiv **yo'nalishlar massivi (direction arrays)** deyiladi. Masalan, robot 3-qator, 1-ustunda `N` ga qarab tursa, `F` dan keyin qator $3+(-1)=2$, ustun $1+0=1$ bo'ladi.

1. Holatni yozib olamiz: `x`, `y`, `d`, `seen`, `cnt`.
2. O'ngga burilish — keyingi raqam: `d = (d + 1) % 4`. Chapga — oldingisi: `d = (d + 3) % 4`.
3. `F` da `d` tomonga, `B` da qarama-qarshi `(d + 2) % 4` tomonga yuramiz.
4. Yurishda avval yangi katakni hisoblaymiz. U bo'sh bo'lsa, o'tamiz, bo'lmasa, hech narsani o'zgartirmaymiz.

> [!NOTE]
> To'xtang va o'ylang: chapga burilish uchun nega `(d - 1) % 4` emas, `(d + 3) % 4` yozdik?

<details>
<summary>Javobni ko'rish</summary>

`d = 0` da `(0 - 1) % 4` C++ da $-1$ beradi, `dx[-1]` esa massivdan tashqarida. Uch marta o'ngga burilish bir marta chapga burilish bilan bir xil, `d + 3` esa hech qachon manfiy bo'lmaydi.

</details>

### Nega bu to'g'ri?

Har bir buyruqdan keyin uch narsa to'g'ri qoladi. Robot xarita ichidagi bo'sh katakda turibdi. `d` 0 dan 3 gacha. `cnt` — robot bo'lgan turli kataklar soni. Bu — "Ikki ko'rsatkich" darsidagi kabi **o'zgarmas shart (invariant)**.

Burilish faqat `d` ni o'zgartiradi va `% 4` uni chegarada ushlab turadi. Yurish joyni faqat yangi katak bo'sh bo'lsa o'zgartiradi. `cnt` esa faqat katak birinchi marta ko'rilganda oshadi. Shuning uchun namunada oxirgi `B` dan keyin ham 5 bo'lib qoldi.

## Amalga oshirish

Har bir funksiya bitta ish qiladi: `isFree` katakni tekshiradi, `tryMove` bir qadam yuradi, `doCommand` bitta buyruqni bajaradi. `simulate` hammasini birlashtiradi.

> [!NOTE] C++ eslatma: `vector<string>` — xarita
> `vector<string> g` — satrlar ro'yxati. `g[i]` — xaritaning bitta qatori, `g[i][j]` — shu qatordagi bitta belgi. `g.size()` qatorlar soni, `g[0].size()` esa ustunlar soni.

```cpp
#include <bits/stdc++.h>
using namespace std;

// Soat mili bo'yicha: 0 — N, 1 — E, 2 — S, 3 — W.
const int dx[4] = {-1, 0, 1, 0};  // qator o'zgarishi
const int dy[4] = {0, 1, 0, -1};  // ustun o'zgarishi
const string DIRS = "NESW";

int n, m, x, y, d, cnt;
vector<string> g;
vector<vector<int>> seen;  // seen[i][j] = 1 — robot bu katakda bo'lgan

bool isFree(int i, int j) {
    if (i < 0 || i >= n || j < 0 || j >= m) return false;
    return g[i][j] != '#';
}

void tryMove(int k) {
    int nx = x + dx[k], ny = y + dy[k];
    if (!isFree(nx, ny)) return;
    x = nx;
    y = ny;
    if (seen[x][y] == 0) cnt++;
    seen[x][y] = 1;
}

void doCommand(char c) {
    if (c == 'L') d = (d + 3) % 4;
    if (c == 'R') d = (d + 1) % 4;
    if (c == 'F') tryMove(d);
    if (c == 'B') tryMove((d + 2) % 4);
}

// Javob: qator, ustun, yo'nalish raqami, kataklar soni.
vector<int> simulate(const vector<string>& grid, const string& s) {
    g = grid;
    n = g.size();
    m = g[0].size();
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++)
            for (int k = 0; k < 4; k++)
                if (g[i][j] == DIRS[k]) { x = i; y = j; d = k; }
    seen.assign(n, vector<int>(m, 0));
    seen[x][y] = 1;
    cnt = 1;
    for (char c : s) doCommand(c);
    return {x + 1, y + 1, d, cnt};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int rows, cols;
    cin >> rows >> cols;
    vector<string> grid(rows);
    for (int i = 0; i < rows; i++) cin >> grid[i];
    string s;
    cin >> s;

    vector<int> ans = simulate(grid, s);
    cout << ans[0] << ' ' << ans[1] << ' ' << DIRS[ans[2]] << '\n';
    cout << ans[3] << '\n';
    return 0;
}
```

- Kod ichida qator va ustunlar 0 dan boshlanadi. Bitta qo'shish faqat javobda: `x + 1`, `y + 1`.
- `isFree` avval chegarani tekshiradi, keyin katakni o'qiydi. Tartib muhim.
- `simulate` butun holatni boshidan o'rnatadi, shuning uchun uni ketma-ket ko'p marta chaqirish mumkin.

> [!TIP] Yuborishdan oldin sinang
> Kirishning eng kichik, eng katta yoki g'ayrioddiy ko'rinishi **chegaraviy holat (edge case)** deyiladi. Bu masalada: $1\times1$ xarita, to'rt tomoni to'siq robot, chetda tashqariga qarab turgan robot, faqat burilishlar.

## Misol

Xarita $2\times2$: birinchi qator `W#`, ikkinchi qator `..`. Buyruqlar: `RBFRF`. Jadvalda buyruq bajarilgandan keyingi holat, `x` va `y` koddagidek 0 dan boshlanadi. Boshida `x = 0`, `y = 0`, `d = 3`, `cnt = 1`.

| № | $\mathtt{x}$ | $\mathtt{y}$ | $\mathtt{d}$ | $\mathtt{cnt}$ | Harakat |
|---|---|---|---|---|---|
| 1 | $0$ | $0$ | $0$ | $1$ | `R`: burildi |
| 2 | $1$ | $0$ | $0$ | $2$ | `B`: pastga |
| 3 | $0$ | $0$ | $0$ | $2$ | `F`: yuqoriga |
| 4 | ? | ? | ? | ? | `R` |
| 5 | ? | ? | ? | ? | `F` |

1. `W` dan o'ngga burilish: $(3+1)\bmod4=0$, ya'ni `N`.
2. Robot yuqoriga qarab turib, orqaga — pastga yurdi.
3. Boshlang'ich katakka qaytdi. U oldin ko'rilgan, `cnt` oshmadi.

Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

4-qadam: `x = 0`, `y = 0`, `d = 1`, `cnt = 2` — o'ngga burildi.

5-qadam: hech narsa o'zgarmaydi, o'ngda to'siq turibdi.

Dastur `1 1 E` va `2` ni chiqaradi.

</details>

## Murakkablik

Xaritani o'qish va robotni topish $O(nm)$, har bir buyruq $O(1)$. Umumiy vaqt **$O(nm+|s|)$**. Eng katta cheklovda bu taxminan $1{,}2\cdot10^6$ ta qadam, 1 soniyaga bemalol sig'adi.

Xotira $O(nm)$: `seen` da $10^6$ ta `int`, taxminan 4 MB. 16 ta `if` li usul ham xuddi shuncha vaqt oladi. Biz tezlikni emas, kodning ishonchliligini yaxshiladik: to'rtta tomon uchun bitta `tryMove`.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `dx` va `dy` asosiy koddagidek, kirish o'qilgan deb hisoblaymiz.

### Matritsani 90° burish

"Ikkita rasm berilgan. Birinchisini 90° dan bir necha marta burib, ikkinchisini hosil qilish mumkinmi?"

Burish — yechimning bir qadami: uni alohida funksiya qilamiz va to'rttagacha holatni solishtiramiz. Soat mili bo'yicha burganda birinchi qator oxirgi ustunga aylanadi:

```cpp
vector<string> turn(const vector<string>& a) {
    int n = a.size(), m = a[0].size();
    vector<string> b(m, string(n, '.'));  // o'lchamlar almashadi
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++)
            b[j][n - 1 - i] = a[i][j];
    return b;
}

bool same = false;
for (int k = 0; k < 4; k++) {
    if (a == target) same = true;
    a = turn(a);
}
```

`123`, `456` qatorlaridan `41`, `52`, `63` chiqadi. Formulani doim $n\ne m$ bo'lgan misolda sinang.

### Spiral bo'ylab to'ldirish

"$n\times m$ jadvalni chap yuqori burchakdan boshlab, soat mili bo'yicha spiral qilib 1 dan $nm$ gacha sonlar bilan to'ldiring."

Bu — o'sha robot. U oldinga yuradi, yo'l yopiq bo'lsa, o'ngga buriladi. To'ldirilgan katak ham devor hisoblanadi:

```cpp
vector<vector<int>> a(n, vector<int>(m, 0));  // 0 — hali bo'sh
int x = 0, y = 0, d = 1;                      // o'ngga qarab turibdi
for (int v = 1; v <= n * m; v++) {
    a[x][y] = v;
    int nx = x + dx[d], ny = y + dy[d];
    if (nx < 0 || nx >= n || ny < 0 || ny >= m || a[nx][ny] != 0) {
        d = (d + 1) % 4;
        nx = x + dx[d];
        ny = y + dy[d];
    }
    x = nx;
    y = ny;
}
```

$3\times4$ jadvalda qatorlar shunday chiqadi:

```text
 1  2  3  4
10 11 12  5
 9  8  7  6
```

### Sekin yechim bilan stress-test

"Kod uzun, namuna o'tdi, lekin javob noto'g'ri. Xato qayerda?"

"Greedy algoritmlar" darsidagi **stress-test (stress testing)** bu yerda ham ishlaydi. Ikkinchi yechim — Muammo'dagi 16 ta `if` li usul, ko'rilgan kataklar esa `set` da. Uni `slow(grid, s)` deb nomlab, `simulate` bilan solishtiramiz:

```cpp
mt19937 rng(1);
for (int it = 1; it <= 3000; it++) {
    int rows = rng() % 4 + 1, cols = rng() % 4 + 1;
    vector<string> grid(rows, string(cols, '.'));
    for (int i = 0; i < rows; i++)
        for (int j = 0; j < cols; j++)
            if (rng() % 3 == 0) grid[i][j] = '#';
    grid[rng() % rows][rng() % cols] = DIRS[rng() % 4];  // robot
    string s;
    int len = rng() % 15 + 1;
    for (int i = 0; i < len; i++) s += "LRFB"[rng() % 4];
    if (simulate(grid, s) != slow(grid, s)) {
        cout << "Farq: test #" << it << '\n';
        break;
    }
}
```

Ikki yechim boshqacha yozilgani uchun ularning xatolari ham boshqa joyda bo'ladi. Farq chiqsa, kichik testni chop etib, qo'lda kuzatamiz.

## Ko'p uchraydigan xatolar

### Qator va ustunni almashtirish

Matematikada $x$ — gorizontal o'q, bizda esa `x` — qator. `dx` va `dy` almashib qolsa, `N` robotni chapga yurgizadi. Namunada joy tasodifan to'g'ri chiqadi (`1 1 E`), lekin kataklar soni 5 o'rniga 4 bo'ladi. Tuzatish: o'zgaruvchi ma'nosini izohda yozing va $n\ne m$ xaritada sinang.

### Bitta qo'shishni unutish

Kodda sanoq 0 dan, shartda 1 dan. `x + 1` o'rniga `x` chiqarilsa, namunada `1 1 E` o'rniga `0 0 E` chiqadi. Tuzatish: ichkarida doim 0 dan sanang, faqat javobda 1 qo'shing.

### Oldingi testdan qolgan holat

Bitta kirishda bir nechta test bo'lsin. `cnt = 1` va `seen.assign(...)` faqat bir marta bajarilsa, ikkinchi test birinchisining kataklarini ham sanaydi. Masalan, `E.` xaritada avval `F`, keyin `L` buyrug'i: ikkinchi javob 1 o'rniga 2 bo'ladi. Tuzatish: butun holatni `simulate` boshida o'rnating.

### Katakni chegaradan oldin o'qish

> [!WARNING]
> `if (g[i][j] == '#' || i < 0)` deb yozilsa, chegara tekshirilguncha xaritadan tashqaridagi katak o'qiladi. C++ buni tekshirmaydi: dastur kompyuteringizda ishlab, serverda yiqilishi mumkin. Eng kichik misol — $1\times1$ xarita, `N` va `F`: dastur `g[-1][0]` ni o'qiydi. Tuzatish: avval chegara, keyin katak.

## Xulosa

- Koddan oldin holatni yozing va har bir buyruq uning qaysi qismini o'zgartirishini aniqlang.
- Yo'nalishlarni soat mili bo'yicha raqamlang: o'ngga $+1$, chapga $+3$, orqaga $+2$, hammasi 4 ga bo'lgandagi qoldiq bilan.
- Har bir funksiya bitta ish qilsin, holat esa bitta joyda o'rnatilsin.
- Chegaraviy holatlarni ataylab sinang, uzun kodni stress-testdan o'tkazing.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "buyruqlar bajarilgach, oxirida nima bo'ladi", qadamlar $10^6$ gacha | holatni yozib, simulyatsiya |
| panjara va "to'rt tomonga yuradi" | `dx` va `dy` massivlari |
| "rasmni buring", "burib bir xil qilish mumkinmi" | burish funksiyasi va to'rtta holat |
| "jadvalni spiral bo'ylab to'ldiring" | devorda buriladigan robot |
| kodda bir xil `if` lar takrorlanadi | farqini massivga chiqaring |

**Ishlamaydi:** qadamlar soni juda katta bo'lsa. $10^{18}$ ta buyruqni bittalab bajarib bo'lmaydi. Unda takrorlanadigan qismni yoki formulani topish kerak.

**Adashtirmang:** greedy algoritmda eng yaxshi tanlovni o'zimiz qidiramiz. Simulyatsiyada tanlov yo'q: shart har qadamda nima qilishni aytib turibdi.

Keyingi bo'limda sonlar nazariyasiga o'tamiz va tub sonlardan boshlaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Holat | State | Jarayonni davom ettirishga yetadigan ma'lumotlar. |
| Simulyatsiya | Simulation | Shartdagi jarayonni qadam-baqadam takrorlash. |
| Yo'nalishlar massivi | Direction arrays | Har bir tomon uchun qator va ustun o'zgarishi: `dx`, `dy`. |
| O'zgarmas shart | Invariant | Har bir qadamdan keyin ham to'g'ri qoladigan tasdiq. |
| Chegaraviy holat | Edge case | Kirishning eng kichik, eng katta yoki g'ayrioddiy ko'rinishi. |
| Stress-test | Stress testing | Ko'p tasodifiy kichik testlarda ikki yechimni solishtirish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: robot `E` ga qarab turibdi. `LLL` dan keyin `d` nechaga teng va robot qayoqqa qaraydi?
2. $1\times1$ xaritada `N` turibdi, buyruqlar `FFBB`. Dastur nima chiqaradi?
3. Xato qayerda? O'yinchi `B` buyrug'ini shunday yozdi: `d = (d + 2) % 4; tryMove(d);`.
4. Bu yerda shu usul ishlaydimi? "Robot `RF` buyruqlarini $10^{18}$ marta takrorlaydi. Xaritada to'siq va chet yo'q. U qayerda to'xtaydi?"
5. $2\times3$ matritsa bir marta burilsa, natijada necha qator va necha ustun bo'ladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $1\to0\to3\to2$. `d = 2`, robot pastga (`S`) qaraydi.
2. `1 1 N` va `1`: hamma yurishlar xaritadan tashqariga.
3. Robot burilib qoladi, `B` esa yo'nalishni o'zgartirmasligi kerak. Namunada `1 1 E` o'rniga `1 1 W` chiqadi. To'g'risi: `tryMove((d + 2) % 4)`.
4. To'g'ridan-to'g'ri emas: qadamlar juda ko'p. Lekin to'rt marta `RF` robotni boshlang'ich holatga qaytaradi. $10^{18}$ 4 ga bo'linadi, demak u boshlang'ich joyida to'xtaydi.
5. 3 qator va 2 ustun.

</details>
