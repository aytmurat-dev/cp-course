---
summary: "Simulyatsiyani xatosiz yozish: holat, dx/dy massivlari, funksiyalarga bo'lish, o'zgarmas shartlar va stress-test."
prerequisites: [brute-force]
---

## Kirish

Robot xaritada yuradi, buriladi, devorga uriladi — masala shartini o'qishingiz bilan nima qilish kerakligi ayon. Lekin musobaqada ko'p ball aynan shunday masalalarda yo'qotiladi: bitta `+1` o'rniga `-1`, qator bilan ustun almashib ketgan yoki 0 va 1 dan boshlanadigan indekslar aralashgan. Bunday xatolar namunadan bemalol o'tib, yashirin testlarda "Wrong answer" beradi. Bu darsda jarayon holatini aniq belgilash, takroriy kodni `dx`/`dy` massivlari bilan yo'qotish, kodni kichik funksiyalarga bo'lish va uni sekin yechim bilan solishtirib tekshirishni o'rganasiz.

## Muammo

$n\times m$ o'lchamli xarita berilgan. Qatorlar yuqoridan pastga 1 dan $n$ gacha, ustunlar chapdan o'ngga 1 dan $m$ gacha raqamlangan. `.` — bo'sh katak, `#` — to'siq. Bitta katakda robot turibdi: undagi harf robot qaragan tomonni bildiradi — `N` yuqoriga, `E` o'ngga, `S` pastga, `W` chapga. Robot katagi bo'sh hisoblanadi.

Keyin $s$ buyruqlar satri beriladi. `L` va `R` — joyida 90° chapga yoki o'ngga burilish, `F` — qaragan tomonga bir katak yurish, `B` — yuzini o'girmasdan bir katak orqaga yurish. Yuriladigan katak xaritadan tashqarida yoki to'siq bo'lsa, robot joyida qoladi. Barcha buyruqlardan keyin robot qayerda turganini, qaysi tomonga qaraganini va jami nechta turli katakda bo'lganini (boshlang'ich katak ham kiradi) chiqaring.

- **Kirish:** birinchi qatorda $n$ va $m$, keyingi $n$ ta qatorda xarita, oxirgi qatorda $s$.
- **Chiqish:** birinchi qatorda robotning qatori, ustuni va yo'nalish harfi, ikkinchi qatorda turli kataklar soni.
- **Cheklovlar:** $1\le n,m\le1000$, $1\le|s|\le2\cdot10^5$; xaritada `N`, `E`, `S`, `W` harflaridan aynan bittasi bor.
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

Robot $(3,2)$ da yuqoriga qarab turibdi va birinchi `F` da to'siqqa uriladi. Keyin chapga burilib $(3,1)$ ga o'tadi, keyingi `F` da xarita chetiga tiraladi. Oxirida u $(1,1)$ da o'ngga qarab turadi va 5 ta turli katakda bo'lgan.

Bu masalada tezlik muammo emas. Xaritani o'qish $nm=10^6$ ta belgi, har bir buyruq bir necha amal — jami $10^6+2\cdot10^5$ atrofida. "Brute force va Big-O" darsidagi baho bo'yicha bu juda kam. Qiyinchilik boshqa joyda — kodni xatosiz yozishda. Eng to'g'ridan-to'g'ri yo'l — yo'nalishni harf sifatida saqlab, har bir holatga alohida `if` yozish: burilishlar uchun $4\cdot2=8$ ta holat, yurishlar uchun yana $4\cdot2=8$ ta. 16 ta deyarli bir xil bo'lakning bittasida xato bo'lsa, u faqat robot aynan o'sha tomonga o'sha buyruq bilan yurganda ko'rinadi.

## G'oya

### Avval holatni yozing

Kodga o'tishdan oldin o'zingizga savol bering: robot haqida istalgan paytda nimani bilsak, qolgan buyruqlarni bajara olamiz? Javob: qator, ustun, yo'nalish va hozirgacha bo'lingan kataklar. Shu ma'lumotlar jamlanmasi **holat (state)** deyiladi. Shartda tasvirlangan jarayonni holatma-holat aynan takrorlash **simulyatsiya (simulation)** deyiladi.

Holatni yozib qo'yish har bir buyruq nimani o'zgartirishi va nimani o'zgartirmasligini aniq ko'rsatadi. `L` va `R` faqat yo'nalishni o'zgartiradi. `F` va `B` faqat joyni o'zgartiradi, `B` yo'nalishga umuman tegmaydi. Bizda holat: `x` (qator), `y` (ustun), `d` (yo'nalish), `seen` jadvali va undagi birlar soni `cnt`.

### Yo'nalishlar massivi

Tomonlarni soat strelkasi bo'yicha 0 dan 3 gacha raqamlaymiz va har biri uchun bir qadamda qator va ustun qanchaga o'zgarishini yozamiz:

| $d$ | Harf | Qayoqqa | `dx[d]` (qator) | `dy[d]` (ustun) |
|---|---|---|---|---|
| 0 | N | yuqoriga | −1 | 0 |
| 1 | E | o'ngga | 0 | 1 |
| 2 | S | pastga | 1 | 0 |
| 3 | W | chapga | 0 | −1 |

Bu ikki massiv **yo'nalishlar massivi (direction arrays)** deyiladi. Endi 16 ta `if` o'rniga to'rtta formula yetadi. O'ngga burilish: $d\to(d+1)\bmod4$, chapga burilish: $d\to(d+3)\bmod4$, orqa tomon: $(d+2)\bmod4$, $k$ tomonga bir qadam: $(x,y)\to(x+dx_k,\;y+dy_k)$. Raqamlash soat strelkasi bo'yicha bo'lgani uchun o'ngdagi tomon — keyingi raqam, qarama-qarshi tomon esa ikki qadam narida.

> [!NOTE]
> To'xtang va o'ylang: chapga burilish uchun nega `(d - 1) % 4` emas, `(d + 3) % 4` yozdik?

C++ da manfiy sonning qoldig'i manfiy: $d=0$ da `(0 - 1) % 4` natijasi $-1$, `dx[-1]` esa massivdan tashqaridagi xotira. $+3$ qo'shish 4 ga bo'lganda xuddi $-1$ bilan bir xil qoldiq beradi, lekin son hech qachon manfiy bo'lmaydi.

### Kodni funksiyalarga bo'lish

Har bir funksiya bitta ishni bajarsin va uni alohida tekshirish mumkin bo'lsin. `inside(i, j)` katak xarita ichidami, deb so'raydi; `isFree(i, j)` bunga "to'siq emas" shartini qo'shadi. `tryMove(k)` $k$ tomonga bir qadam qo'yadi, yo'l yopiq bo'lsa, hech narsani o'zgartirmaydi. `doCommand(ch)` bitta buyruqni bajaradi. `simulate(grid, s)` holatni boshidan o'rnatadi, buyruqlarni bajaradi va javob matnini qaytaradi.

`main` esa faqat o'qiydi va chiqaradi. Javob satr ko'rinishida qaytgani uchun `simulate` ni boshqa yechim bilan solishtirish oson — buni "Variantlar" bo'limida ishlatamiz.

### Nega bu to'g'ri?

Har bir buyruqdan keyin ham to'g'ri qoladigan tasdiqni "Ikki ko'rsatkich" darsida o'zgarmas shart deb atagan edik. Bizda uchta shunday shart bor:

1. Robot xarita ichida va bo'sh katakda turibdi.
2. $0\le d\le3$.
3. `seen[i][j] = 1` aynan robot bo'lgan kataklarda, `cnt` esa ularning soni.

Boshida uchalasi to'g'ri: robot o'z katagida, $d$ — `NESW` satridagi o'rin, faqat bitta katak belgilangan. `L` va `R` faqat $d$ ni o'zgartiradi va $\bmod 4$ uni 0–3 oralig'ida saqlaydi. `tryMove` joyni faqat `isFree` rost bo'lganda o'zgartiradi, yangi katakni belgilaydi va `cnt` ni aynan katak 0 dan 1 ga o'tganda oshiradi.

Demak, har bir buyruq o'zgarmas shartlarni saqlaydi va oxirida chiqarilgan qiymatlar to'g'ri. Ularni kodda `assert` bilan ham tekshiramiz — bu haqda kod ostida.

> [!TIP]
> Yuborishdan oldin **chegaraviy holatlar (edge cases)** ni qo'lda sinang: $1\times1$ xarita; to'rt tomoni to'siq bilan o'ralgan robot; xarita chetida tashqariga qarab turgan robot; faqat burilishlardan iborat $s$; `N` dan `L` va `W` dan `R` (0 va 3 orasidagi o'tish); orqasida to'siq turgan robotga `B`.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

// Yo'nalishlar soat strelkasi bo'yicha: 0 — N, 1 — E, 2 — S, 3 — W.
// x — qator (pastga o'sadi), y — ustun (o'ngga o'sadi).
const int dx[4] = {-1, 0, 1, 0};
const int dy[4] = {0, 1, 0, -1};
const string DIRS = "NESW";

int n, m;
vector<string> g;           // xarita: faqat '.' va '#'
int x, y, d;                // robot holati: qator, ustun, yo'nalish
vector<vector<char>> seen;  // seen[i][j] = 1 — robot (i, j) da bo'lgan
int cnt;                    // seen dagi birlar soni

bool inside(int i, int j) { return 0 <= i && i < n && 0 <= j && j < m; }
bool isFree(int i, int j) { return inside(i, j) && g[i][j] != '#'; }

// k yo'nalishda bir qadam; yo'l yopiq bo'lsa, robot joyida qoladi.
void tryMove(int k) {
    int nx = x + dx[k], ny = y + dy[k];
    if (!isFree(nx, ny)) return;
    x = nx; y = ny;
    if (!seen[x][y]) {
        seen[x][y] = 1;
        cnt++;
    }
}

void doCommand(char ch) {
    if (ch == 'L') d = (d + 3) % 4;
    else if (ch == 'R') d = (d + 1) % 4;
    else if (ch == 'F') tryMove(d);
    else tryMove((d + 2) % 4);  // 'B': orqaga, yuz o'girmasdan
}

// Butun yechim: xarita va buyruqlardan javob matnini quradi.
string simulate(const vector<string>& grid, const string& s) {
    g = grid;
    n = g.size();
    m = g[0].size();
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            size_t p = DIRS.find(g[i][j]);
            if (p == string::npos) continue;
            x = i; y = j; d = (int)p;  // robot topildi
            g[i][j] = '.';
        }
    seen.assign(n, vector<char>(m, 0));
    seen[x][y] = 1;
    cnt = 1;
    for (char ch : s) {
        doCommand(ch);
        assert(isFree(x, y) && 0 <= d && d < 4);  // o'zgarmas shart
    }
    return to_string(x + 1) + " " + to_string(y + 1) + " " + DIRS[d] + "\n" + to_string(cnt) + "\n";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int rows, cols;
    cin >> rows >> cols;
    vector<string> grid(rows);
    for (auto& row : grid) cin >> row;
    string s;
    cin >> s;
    cout << simulate(grid, s);
    return 0;
}
```

- Ichkarida indekslar 0 dan boshlanadi (`string` qatorlari shunday), chiqishda esa `x + 1`, `y + 1`: 1 dan boshlanadigan raqamlash faqat chiqishda paydo bo'ladi.
- `isFree` avval `inside` ni tekshiradi: `&&` birinchi shart yolg'on bo'lsa, ikkinchisini hisoblamaydi, shuning uchun `g[i][j]` faqat xarita ichida o'qiladi.
- Robot katagi `'.'` ga almashtiriladi: xaritada faqat ikki xil belgi qoladi va `isFree` sodda bo'ladi.
- `simulate` barcha global holatni o'zi qayta o'rnatadi, shuning uchun uni bir dasturda ko'p marta chaqirish xavfsiz.
- `assert(shart)` shart yolg'on bo'lsa, dasturni darhol to'xtatadi: o'zgarmas shart buzilgan qadam shu zahoti ko'rinadi. U har bir buyruqqa $O(1)$ ish qo'shadi. Barcha sonlar kichik (`cnt` $\le10^6$), `int` yetarli.

## Misol

Namunani kuzatamiz. Jadvaldagi koordinatalar chiqishdagidek 1 dan boshlanadi; kod ichida ular bittaga kichik.

| Qadam | Buyruq | Yo'nalish | Maqsad katak | Natija | Joy | `cnt` |
|---|---|---|---|---|---|---|
| boshi | — | N | — | — | $(3,2)$ | 1 |
| 1 | F | N | $(2,2)$ | to'siq, joyida | $(3,2)$ | 1 |
| 2 | L | W | — | $d=(0+3)\bmod4=3$ | $(3,2)$ | 1 |
| 3 | F | W | $(3,1)$ | yurdi | $(3,1)$ | 2 |
| 4 | F | W | $(3,0)$ | xaritadan tashqarida | $(3,1)$ | 2 |
| 5 | R | N | — | $d=(3+1)\bmod4=0$ | $(3,1)$ | 2 |
| 6 | F | N | $(2,1)$ | yurdi | $(2,1)$ | 3 |
| 7 | F | N | $(1,1)$ | yurdi | $(1,1)$ | 4 |
| 8 | R | E | — | $d=1$ | $(1,1)$ | 4 |
| 9 | F | E | $(1,2)$ | yurdi | $(1,2)$ | 5 |
| 10 | B | E | $(1,1)$ | yurdi, katak oldin ko'rilgan | $(1,1)$ | 5 |

Natija: `1 1 E` va `5`. 1- va 4-qadamlarda robot ikki xil sabab bilan joyida qoldi: to'siq va xarita cheti. 2- va 5-qadamlar 0 va 3 orasidagi o'tishni tekshiradi. 10-qadamda `B` robotni orqaga surdi, lekin yo'nalish `E` bo'lib qoldi va `cnt` oshmadi.

## Murakkablik

Xaritani o'qish va robotni topish $O(nm)$, har bir buyruq $O(1)$. Umumiy vaqt **$O(nm+|s|)$**: eng katta chegaralarda taxminan $10^6+2\cdot10^5=1{,}2\cdot10^6$ ta asosiy qadam. Xotira **$O(nm)$**: `grid`, uning nusxasi `g` va `seen` — har biri taxminan $10^6$ bayt, jami 3 MB atrofida.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Dastlabki uchtasi alohida dasturlar uchun: `dx`, `dy` asosiy koddagidek e'lon qilingan, `n`, `m` va kerakli massivlar o'qilgan deb hisoblaymiz. Stress-test parchasi esa asosiy kod bilan bitta faylda turadi.

### Matritsani 90° burish

$n\times m$ matritsani soat strelkasi bo'yicha 90° bursak, $m\times n$ matritsa hosil bo'ladi: $a$ ning $i$-qatori $b$ ning oxiridan $i$-ustuniga aylanadi.

```cpp
vector<vector<int>> b(m, vector<int>(n));
for (int i = 0; i < n; i++)
    for (int j = 0; j < m; j++)
        b[j][n - 1 - i] = a[i][j];
```

$a=\begin{pmatrix}1&2&3\\4&5&6\end{pmatrix}$ dan $b=\begin{pmatrix}4&1\\5&2\\6&3\end{pmatrix}$ chiqadi. Formulani kvadrat bo'lmagan matritsada tekshiring: $n$ va $m$ almashib ketsa, $3\times3$ da xato ko'rinmaydi. Vaqt $O(nm)$.

### Spiral bo'ylab to'ldirish

$n\times m$ jadvalni 1 dan $nm$ gacha sonlar bilan chap yuqori burchakdan boshlab soat strelkasi bo'yicha spiral qilib to'ldiramiz. Bu — o'sha robot: oldinga yuradi, devorga yoki to'ldirilgan katakka duch kelsa, o'ngga buriladi.

```cpp
vector<vector<int>> a(n, vector<int>(m, 0));  // 0 — hali to'ldirilmagan
int x = 0, y = 0, d = 1;                       // (0, 0) dan o'ngga qarab
for (int v = 1; v <= n * m; v++) {
    a[x][y] = v;
    int nx = x + dx[d], ny = y + dy[d];
    if (nx < 0 || nx >= n || ny < 0 || ny >= m || a[nx][ny] != 0) {
        d = (d + 1) % 4;  // devor yoki to'ldirilgan katak: o'ngga buriladi
        nx = x + dx[d]; ny = y + dy[d];
    }
    x = nx; y = ny;
}
```

$3\times4$ uchun natija: $\begin{pmatrix}1&2&3&4\\10&11&12&5\\9&8&7&6\end{pmatrix}$. Oxirgi sondan keyin $(x,y)$ xaritadan chiqib ketishi mumkin, lekin sikl tugagani uchun u katakka murojaat qilinmaydi. Vaqt $O(nm)$.

### Vaqt va sana

"Soat `HH:MM` da, $k$ daqiqadan keyin soat necha bo'ladi?" ($0\le k\le10^9$). Vaqtni yarim tundan beri o'tgan daqiqalarga aylantirib, sutkadagi $24\cdot60=1440$ daqiqa bo'yicha qoldiq olamiz. Chiqishda bir xonali sonlar oldiga `0` qo'yish kerak:

```cpp
int h, mm, k;
char colon;
cin >> h >> colon >> mm >> k;  // "23:45 30" -> h = 23, mm = 45, k = 30
int t = (h * 60 + mm + k) % 1440;
cout << setw(2) << setfill('0') << t / 60 << ':' << setw(2) << t % 60 << '\n';
```

`23:45` va $k=30$ uchun `00:15` chiqadi. `setfill('0')` bir marta qo'yilsa saqlanib qoladi, `setw(2)` esa faqat keyingi bitta qiymatga ta'sir qiladi. `int` yetadi: $1439+10^9<2^{31}-1$. Sanalarda esa oylar uzunligini massivda saqlang va fevralga kabisa yilida bir kun qo'shing: `yr` yili kabisa, agar `(yr % 4 == 0 && yr % 100 != 0) || yr % 400 == 0`. Masalan, 2000-yil kabisa, 1900-yil esa yo'q.

### Sekin yechim bilan stress-test

Ikkinchi, sodda yechimni yozing: "Muammo" bo'limidagi 16 ta `if` li versiya, ko'rilgan kataklar esa `set<pair<int, int>>` da. U sekinroq va uzunroq, lekin boshqacha yozilgani uchun xatolari ham boshqa joyda bo'ladi. Uni `string slow(vector<string> grid, string s)` deb nomlab, ko'p tasodifiy kichik testlarda `simulate` bilan solishtiramiz. Bu — "Greedy algoritmlar" darsidan tanish stress-test:

```cpp
mt19937 rng(1);  // tasodifiy sonlar generatori
for (int it = 1; it <= 3000; it++) {
    int rows = rng() % 4 + 1, cols = rng() % 4 + 1;
    vector<string> grid(rows, string(cols, '.'));
    for (auto& row : grid)
        for (char& ch : row)
            if (rng() % 3 == 0) ch = '#';
    grid[rng() % rows][rng() % cols] = "NESW"[rng() % 4];  // robot
    string s;
    int len = rng() % 15 + 1;
    for (int k = 0; k < len; k++) s += "LRFB"[rng() % 4];
    if (simulate(grid, s) != slow(grid, s)) {
        cout << "Farq: test #" << it << '\n';
        break;
    }
}
```

$4\times4$ gacha xaritalar va 15 tagacha buyruq chegaraviy holatlarni tez-tez hosil qiladi: robot chetda, to'siqlar orasida, $1\times1$ xaritada. Farq chiqsa, testni chop eting va ikkala yechimni qo'lda kuzating.

## Ko'p uchraydigan xatolar

### Qator va ustunni adashtirish

Matematikada $x$ — gorizontal o'q, bizda esa `x` — qator. `dx` va `dy` ni almashtirib qo'ysangiz, robot yuqoriga emas, chapga yuradi. Kvadrat xaritadagi simmetrik testda bu sezilmasligi mumkin. O'zgaruvchi ma'nosini izohda yozing va kodni $n\ne m$ bo'lgan xaritada sinang.

### 0 va 1 dan boshlanadigan indekslarni aralashtirish

Xarita 0 dan saqlanib, chegara `1 <= i && i <= n` deb tekshirilsa, robot birinchi qatorga (0-indeks) hech qachon kira olmaydi, oxirgi qatordan esa mavjud bo'lmagan $n$-indeksli qatorga o'tib ketadi. Bitta uslubni tanlang va uni faqat kirish hamda chiqishda almashtiring.

### Katakni chegaradan oldin o'qish

`g[nx][ny] != '#' && inside(nx, ny)` tartibida yozilsa, chegara tekshirilguncha xaritadan tashqaridagi katak o'qilib bo'ladi. Shartlar tartibi muhim: avval `inside`, keyin katakning o'zi.

### Ko'p testda eski holatni qoldirish

Kirishda bir nechta test bo'lsa, `seen`, `cnt` va robot holati har bir test boshida qayta o'rnatilishi kerak. Aks holda ikkinchi test birinchisining ko'rilgan kataklarini ham sanaydi. Holatni bitta joyda — `simulate` boshida — o'rnatish bu xatoni yo'qotadi.

> [!WARNING]
> C++ massiv chegarasidan chiqishni tekshirmaydi: `g[-1][0]` dasturni yiqitmasdan tasodifiy qiymat qaytarishi mumkin. Shuning uchun bunday xato kompyuteringizda ko'rinmay, serverda "Wrong answer" yoki "Runtime error" beradi.

## Xulosa

- Kod yozishdan oldin holatni yozing: bizda `x`, `y`, `d`, `seen`, `cnt`; har bir buyruq holatning qaysi qismini o'zgartirishini aniqlang.
- Yo'nalishlar soat strelkasi bo'yicha: `dx = {-1, 0, 1, 0}`, `dy = {0, 1, 0, -1}`; o'ngga $(d+1)\bmod4$, chapga $(d+3)\bmod4$, orqaga $(d+2)\bmod4$.
- Har bir funksiya bitta ish qilsin; chegara tekshiruvi `inside` da, holatni o'rnatish `simulate` boshida.
- O'zgarmas shartlarni yozing va `assert` bilan tekshiring; chegaraviy holatlarni ataylab sinang.
- Murakkab kodni sekin, boshqacha yozilgan yechim bilan tasodifiy kichik testlarda solishtiring.

**Qachon kerak?** Shartda jarayon qadam-baqadam tasvirlangan va "oxirida nima bo'ladi?" deb so'ralgan masalalarda: robotlar, o'yin taxtalari, navbatlar, soat va kalendar. Keyingi bo'limda sonlar nazariyasiga o'tamiz va tub sonlardan boshlaymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Holat | State | Jarayonni davom ettirish uchun yetarli bo'lgan barcha ma'lumotlar. |
| Simulyatsiya | Simulation | Shartdagi jarayonni qadam-baqadam aynan takrorlash. |
| Yo'nalishlar massivi | Direction arrays | Har bir tomon uchun qator va ustun o'zgarishini saqlaydigan `dx`, `dy`. |
| O'zgarmas shart | Invariant | Har bir qadamdan keyin ham to'g'ri qoladigan shart. |
| Chegaraviy holat | Edge case | Kirishning eng kichik, eng katta yoki g'ayrioddiy ko'rinishi. |
| Stress-test | Stress testing | Ko'p tasodifiy kichik testlarda ikki yechimni solishtirish. |

### O'zingizni tekshiring

1. Robot `E` ga qarab turibdi. `LLL` dan keyin u qayoqqa qaraydi? Formula bilan hisoblang.
2. $1\times1$ xarita `N` va $s=$ `FFBB` uchun dastur nima chiqaradi?
3. Nega `isFree` ichida `inside(i, j)` shartni `g[i][j] != '#'` dan oldin yozish shart?
4. $2\times3$ matritsa 90° burilgach, natija necha qator va necha ustundan iborat bo'ladi? Yangi matritsaning birinchi qatoriga $a$ ning qaysi elementlari tushadi?
5. Soat 9:05 ni chiqarishda `setw(2)` faqat soatdan oldin yozilsa (`setfill('0')` bilan), ekranda nima chiqadi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `E` — $d=1$. Har bir `L`: $1\to0\to3\to2$, ya'ni `S`. Uch marta chapga burilish bir marta o'ngga burilish bilan bir xil.
2. `1 1 N` va `1`: har bir yurish xaritadan tashqariga chiqadi, robot joyida qoladi.
3. Aks holda chegaradan tashqaridagi katak o'qiladi. `&&` chap shart yolg'on bo'lsa, o'ng shartni hisoblamaydi — shuning uchun `inside` birinchi turishi kerak.
4. 3 qator va 2 ustun. Birinchi qator — $a$ ning birinchi ustuni pastdan yuqoriga: $a_{2,1}$, $a_{1,1}$.
5. `09:5` — daqiqa oldidan `setw(2)` bo'lmagani uchun 0 qo'shilmaydi.

</details>
