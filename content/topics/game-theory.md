---
summary: "O'yin pozitsiyalarini yutuq va yutqiziqqa ajratish: pozitsiyalar ustida DP, qonuniyat topish va Nim'dagi XOR qoidasi."
prerequisites: [dp-intro, bit-operations]
---

## Kirish

Tanaffusda Ali va Vali oddiy o'yin o'ynashadi: stolda bir uyum tosh, navbat bilan 1, 3 yoki 4 tasini olishadi, yura olmay qolgan yutqazadi. Bir necha kundan keyin Ali g'alati narsani sezadi: uyumda 7 ta tosh bo'lib, birinchi bo'lib u yursa, Vali har safar yutadi. Bu omad emas: ba'zi pozitsiyalarda navbatdagi o'yinchi, raqib xato qilmasa, hech qachon yuta olmaydi. Bu darsda pozitsiyalarni yutuq va yutqiziqqa ajratishni, buni DP bilan hisoblashni, jadvaldan qonuniyat topib isbotlashni va Nim o'yinini XOR bilan yechishni o'rganasiz.

## Muammo

Stolda $n$ ta tosh bor. Ali va Vali navbat bilan yurishadi, birinchi bo'lib Ali yuradi. Bir yurishda o'yinchi 1, 3 yoki 4 ta tosh oladi — stolda shuncha tosh bo'lsa. Yurish qila olmagan o'yinchi yutqazadi, ya'ni oxirgi toshni olgan yutadi. Ikkala o'yinchi ham **optimal o'ynaydi (optimal play)**: hech biri xato qilmaydi va yutish imkoni bo'lsa, albatta yutadi. $t$ ta o'yinning har biri uchun g'olibni aniqlang.

- **Kirish:** birinchi qatorda $t$, keyingi $t$ ta qatorda bittadan $n$.
- **Chiqish:** har bir o'yin uchun alohida qatorda g'olibning ismi: `Ali` yoki `Vali`.
- **Cheklovlar:** $1\le t\le10^5$, $1\le n\le10^{18}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
5
1
2
5
7
999999999999999999
```

Chiqish:

```text
Ali
Vali
Ali
Vali
Vali
```

$n=2$ da Ali faqat 1 ta ola oladi va oxirgi toshni Vali oladi. $n=5$ da Ali 3 ta olib, Valini xuddi shu "2 ta tosh" ahvoliga soladi. $n=7$ da esa Ali qanday yursa ham, Vali javob topadi: 6 qolsa 4 ta, 4 qolsa 4 ta, 3 qolsa 3 ta olib, Aliga 2 yoki 0 ta tosh qoldiradi.

Eng sodda yechim — rekursiya: `wins(n)` har bir yurishni sinaydi va `wins(n - x)` ni chaqiradi; raqib yutqazadigan yurish topilsa, navbatdagi o'yinchi yutadi. Barcha yurishlar sinalsa, chaqiruvlar soni $C_n=1+C_{n-1}+C_{n-3}+C_{n-4}$ ($n\ge4$): $n=50$ da $38\,580\,030\,723$ ta. "Memoizatsiyali rekursiya" darsidagidek javoblarni eslab qolsak, ish $O(n)$ ga tushadi, lekin $n=10^{18}$ da bu $10^{18}$ ta holat — na vaqtga, na xotiraga sig'adi.

## G'oya

### O'yinni oxiridan tahlil qilamiz

Har bir $n$ uchun savol bitta: "$n$ ta tosh qoldi, navbat menda — yuta olamanmi?" Javob faqat $n$ ga bog'liq, kim navbatda ekaniga emas, chunki ikkala o'yinchining yurishlari bir xil. Bunday o'yin **xolis o'yin (impartial game)** deyiladi.

Kichik $n$ lardan boshlaymiz. $n=0$ da yurish yo'q — navbatdagi o'yinchi yutqazdi. $n=1,3,4$ da hamma toshni olib, raqibni $n=0$ ga qo'yamiz. $n=2$ dan yagona yurish raqibga yutuqli $n=1$ ni qoldiradi. Har safar oldin aniqlangan kichikroq $n$ larga tayanamiz — bu "Dinamik dasturlashga kirish" darsidagi holat va o'tishning o'zi.

### Yutuq va yutqiziq pozitsiyalar

O'yinning joriy holati **pozitsiya (position)** deyiladi; bizda u stoldagi toshlar soni $n$. Yurish qilib bo'lmaydigan pozitsiya — **yakuniy pozitsiya (terminal position)**, bizda faqat $n=0$. Navbatdagi o'yinchi raqib qanday o'ynamasin yuta oladigan pozitsiya — **yutuq pozitsiya (winning position)**, raqib optimal o'ynasa, navbatdagi o'yinchi albatta yutqazadigan pozitsiya — **yutqiziq pozitsiya (losing position)**. Jadvallarda ularni W va L deb belgilaymiz (inglizcha *win* va *lose*).

> [!IMPORTANT]
> Pozitsiya **yutuq**, agar undan **kamida bitta** yurish yutqiziq pozitsiyaga olib borsa. Pozitsiya **yutqiziq**, agar undan **har bir** yurish yutuq pozitsiyaga olib borsa. Yakuniy pozitsiya — yutqiziq: unda yurish yo'q.

DP tilida: holat — pozitsiya, o'tish — yurish, boshlang'ich holat — $\text{win}_0=\text{yolg'on}$. $\text{win}_n$ — "$n$ ta tosh qolganda navbatdagi o'yinchi yutadimi?" savolining javobi:

$$
\text{win}_n=\text{rost}\iff\text{shunday } x\in\{1,3,4\} \text{ bor}:\ x\le n\ \text{va}\ \text{win}_{n-x}=\text{yolg'on}.
$$

Har bir yurish toshlarni kamaytiradi, shuning uchun jadval $n$ ning o'sish tartibida to'ldiriladi:

| $n$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Pozitsiya | L | W | L | W | W | W | W | L | W | L | W | W | W | W | L |

### Qonuniyat: 7 lik davr

Yutqiziq pozitsiyalar 0, 2, 7, 9, 14 — jadval har 7 qadamda takrorlanadi. Ketma-ketlikdagi takrorlanuvchi bo'lak uzunligi **davr (period)** deyiladi. Taxminimiz: **$n$ yutqiziq $\iff n\bmod7\in\{0,2\}$**. Unda javob uchun $n\bmod7$ yetarli: masalan, $10^6\equiv1\pmod7$, demak $10^{18}\equiv1$ — yutuq pozitsiya.

> [!NOTE]
> To'xtang va o'ylang: jadvalda bor-yo'g'i 15 ta qiymat bor. Nega 7 lik davr $n=10^{18}$ gacha buzilmaydi?

$n\ge4$ da $\text{win}_n$ faqat $\text{win}_{n-1}$, $\text{win}_{n-3}$, $\text{win}_{n-4}$ ga, ya'ni oxirgi to'rtta qiymatga bog'liq. 7–10 dagi to'rtlik (L W L W) 0–3 dagi to'rtlik bilan bir xil. Shuning uchun $\text{win}_{11}$ aynan $\text{win}_4$ hisoblangan qiymatlardan hisoblanadi va unga teng, keyin $\text{win}_{12}=\text{win}_5$ va hokazo: induksiya bo'yicha $\text{win}_{n+7}=\text{win}_n$. Bu mulohazani oyna usuli deb ataymiz: u har qanday chekli yurishlar to'plamiga qo'llanadi.

### Nega bu to'g'ri?

**W/L qoidasi.** Toshlar soni bo'yicha induksiya. $n=0$ da navbatdagi o'yinchi yura olmaydi va yutqazadi — bu L. Barcha $m<n$ uchun qoida to'g'ri bo'lsin. Agar $n$ dan biror yutqiziq $m$ ga yurish bo'lsa, o'yinchi uni qiladi va faraz bo'yicha navbatni olgan raqib nima qilsa ham yutqazadi. Agar har bir yurish yutuq pozitsiyaga olib borsa, o'yinchi nima qilmasin, raqib yutuq pozitsiyada navbatni oladi va yutadi. Har bir yurish toshlarni kamaytiradi, demak o'yin albatta tugaydi va durang bo'lmaydi.

**Qonuniyatni tekshirishning umumiy usuli.** Pozitsiyalarning $S$ to'plami ikki shartni qanoatlantirsin: (1) $S$ dagi pozitsiyadan har bir yurish $S$ dan tashqariga olib chiqadi; (2) tashqaridagi har bir pozitsiyadan $S$ ga kamida bitta yurish bor. Unda $S$ — aynan yutqiziq pozitsiyalar to'plami. Isbot yana induksiya: $S$ dagi pozitsiyadan hamma yurishlar (faraz bo'yicha) yutuq pozitsiyalarga olib boradi — demak u yutqiziq; tashqaridagi pozitsiyadan yutqiziqqa yurish bor — demak u yutuq. Yakuniy pozitsiya (2) shart tufayli albatta $S$ da.

$S=\{n:\ n\bmod7\in\{0,2\}\}$ uchun shartlarni qoldiqlar bo'yicha tekshiramiz:

| $n\bmod7$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| 1, 3, 4 ta olingach qoldiq | 6, 4, 3 | 0, 5, 4 | 1, 6, 5 | 2, 0, 6 | 3, 1, 0 | 4, 2, 1 | 5, 3, 2 |
| $S$ dami? | ha | yo'q | ha | yo'q | yo'q | yo'q | yo'q |
| $S$ ga yurish | — | 1 ta | — | 1 yoki 3 ta | 4 ta | 3 ta | 4 ta |

0 va 2 ustunlarida yangi qoldiqlar orasida 0 ham, 2 ham yo'q — (1) bajarildi. Qolgan ustunlarda $S$ ga yurish bor va u doim mumkin: olinadigan toshlar soni qoldiqdan, demak $n$ dan ham katta emas — (2) bajarildi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // win[i] — i ta tosh qolganda navbatdagi o'yinchi yutadimi (i = 0..6).
    const int moves[3] = {1, 3, 4};
    bool win[7];
    for (int i = 0; i < 7; i++) {
        win[i] = false;  // yutuq yurish topilmaguncha — yutqiziq
        for (int x : moves) {
            if (x <= i && !win[i - x]) win[i] = true;  // raqibni L ga qo'yamiz
        }
    }

    int t;
    cin >> t;
    while (t--) {
        long long n;
        cin >> n;
        cout << (win[n % 7] ? "Ali" : "Vali") << '\n';
    }
    return 0;
}
```

- `win` 0-indeksli: `win[i]` — $i$ ta tosh qolgan pozitsiya, `win[0] = false` — yakuniy pozitsiya.
- Ichki sikl G'oyadagi formulani hisoblaydi; `x <= i` sharti stolda yo'q toshlarni olishni (manfiy indeksni) taqiqlaydi.
- 7 lik davr isbotlangani uchun `win[n % 7]` aynan $\text{win}_n$ ga teng, shuning uchun jadvalning birinchi 7 katagi yetarli.
- `n` — `long long`: $10^{18}$ `int` ga (taxminan $2{,}1\cdot10^9$ gacha) sig'maydi. `n % 7` esa 0 dan 6 gacha.

## Misol

Kod jadvalni qanday to'ldirishini kuzatamiz. Har bir qatorda $i$ dan mumkin bo'lgan yurishlar va ular olib boradigan pozitsiyalar:

| $i$ | 1 ta olsa | 3 ta olsa | 4 ta olsa | `win[i]` | Yutuq yurish |
|---|---|---|---|---|---|
| 0 | — | — | — | L | — |
| 1 | 0 (L) | — | — | W | 1 ta |
| 2 | 1 (W) | — | — | L | — |
| 3 | 2 (L) | 0 (L) | — | W | 1 yoki 3 ta |
| 4 | 3 (W) | 1 (W) | 0 (L) | W | 4 ta |
| 5 | 4 (W) | 2 (L) | 1 (W) | W | 3 ta |
| 6 | 5 (W) | 3 (W) | 2 (L) | W | 4 ta |

Namunadagi $n=1,2,5,7$ ning 7 ga qoldiqlari 1, 2, 5, 0; $10^{18}\equiv1$ bo'lgani uchun $10^{18}-1\equiv0$. Jadvaldan W, L, W, L, L o'qiladi va `Ali`, `Vali`, `Ali`, `Vali`, `Vali` chiqadi.

Yutish strategiyasi: har safar raqibga yutqiziq pozitsiya qoldiring — "Yutuq yurish" ustuni aynan shuni ko'rsatadi. $n=5$ da Ali 3 ta oladi, Vali 1 ta olishga majbur, oxirgi toshni Ali oladi.

## Murakkablik

Jadval: 7 ta pozitsiya × 3 ta yurish = 21 ta tekshiruv, ya'ni $O(1)$. Har bir so'rov — bitta qoldiq va bitta katak. Umumiy vaqt **$O(t)$**: $t=10^5$ da taxminan $10^5$ ta amal, bizda 0,02 soniya atrofida. Xotira **$O(1)$**.

Umumiy holda "Memoizatsiyali rekursiya" darsidagi qoida ishlaydi: vaqt = holatlar soni × o'tishlar soni, ya'ni pozitsiyalar × yurishlar. Davrsiz $n=10^{18}$ uchun $10^{18}$ ta katak kerak bo'lardi — har biri bir bayt bo'lsa ham, million terabayt.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish ma'lumotlari o'qib olingan, birinchi bo'lib Ali yuradi va, alohida aytilmasa, yura olmagan o'yinchi yutqazadi deb hisoblaymiz.

### Ixtiyoriy yurishlar to'plami

Yurishlar — turli musbat sonlar $a_1,\dots,a_k$, $n\le10^5$, $k\le100$. Formula o'sha, faqat 1, 3, 4 o'rniga `a` dagi sonlar:

```cpp
// a — k ta yurish; win[i] — i ta tosh qolganda navbatdagi o'yinchi yutadimi
vector<char> win(n + 1, 0);
for (int i = 1; i <= n; i++) {
    for (int x : a) {
        if (x <= i && !win[i - x]) {
            win[i] = 1;
            break;  // bitta yutuq yurish yetarli
        }
    }
}
// javob: win[n] ? "Ali" : "Vali"
```

Vaqt $O(nk)$: ko'pi bilan $10^7$ ta tekshiruv. $n$ juda katta bo'lsa, oyna usuli yordam beradi: eng katta yurish $K$ bo'lsa, ketma-ket $K$ ta qiymat keyingilarini belgilaydi, bunday oynalar esa $2^K$ tadan oshmaydi — ketma-ketlik albatta takrorlana boshlaydi. Lekin davr boshidan boshlanmasligi mumkin: $\{2,4,7\}$ uchun 0 va 1 — L, 3 — W, 4 dan boshlab esa $n$ yutqiziq $\iff$ $n$ 3 ga karrali.

### Graf va panjaradagi o'yin

Fishka yo'naltirilgan grafning $s$ uchida turibdi; yurish — fishkani chiquvchi qirra bo'ylab qo'shni uchga surish. Graf siklsiz ekani kafolatlangan, shuning uchun o'yin albatta tugaydi; chiquvchi qirrasi yo'q uch — yakuniy pozitsiya. Graf "Graflar va ularni saqlash" darsidagidek `adj` da, uchlar 1 dan $n$ gacha, `memo` esa −1 bilan to'ldirilgan:

```cpp
// adj[v] — v dan chiquvchi qirralar; memo[v] = -1 — hali hisoblanmagan
int win(int v) {
    if (memo[v] != -1) return memo[v];
    int res = 0;                     // chiquvchi qirra bo'lmasa — L
    for (int u : adj[v])
        if (win(u) == 0) res = 1;    // raqibni yutqiziq uchga yuboramiz
    return memo[v] = res;
}
// javob: win(s) ? "Ali" : "Vali"
```

Har bir uch bir marta hisoblanadi, har bir qirra bir marta ko'riladi: $O(n+m)$. Rekursiya chuqurligi $n$ ga yetsa, uchlarni teskari topologik tartibda sikl bilan hisoblang ("Topologik saralash" darsi). Grafda sikl bo'lsa, o'yin cheksiz davom etib, durang bo'lishi mumkin — bu jadval u holda ishlamaydi.

Panjara — yashirin graf. Fishka $h\times w$ panjarada bir katak chapga yoki yuqoriga yuradi, `#` kataklarga kirib bo'lmaydi. Yurishlar yuqoriga va chapga bo'lgani uchun jadvalni yuqoridan pastga, chapdan o'ngga to'ldiramiz (indekslar 0 dan):

```cpp
// g — h ta satr ('.' yoki '#'); win[r][c] — fishka (r, c) da turganda
vector<vector<char>> win(h, vector<char>(w, 0));
for (int r = 0; r < h; r++)
    for (int c = 0; c < w; c++) {
        if (g[r][c] == '#') continue;
        if (r > 0 && g[r - 1][c] == '.' && !win[r - 1][c]) win[r][c] = 1;
        if (c > 0 && g[r][c - 1] == '.' && !win[r][c - 1]) win[r][c] = 1;
    }
```

Vaqt $O(hw)$. Devorsiz panjarada $(r,c)$ yutqiziq $\iff$ $r+c$ juft: har bir yurish $r+c$ juftligini o'zgartiradi, toq $r+c$ dan esa doim yurish bor — ikki shart bajarildi.

### Nim va XOR

Stolda $n$ ta uyum, $i$-uyumda $a_i$ ta tosh. Bir yurishda o'yinchi bitta uyumdan istalgan musbat sondagi toshni oladi. Bu **Nim** o'yini. Pozitsiyalar soni $(a_1+1)\cdots(a_n+1)$ — DP uchun juda ko'p, javobni esa bitta XOR beradi. $s=a_1\oplus a_2\oplus\dots\oplus a_n$ bo'lsin:

$$
\text{pozitsiya yutqiziq}\iff s=0.
$$

Bu **Buton teoremasi (Bouton's theorem)**. Isbot — ikki shart, $S=\{s=0\}$ uchun:

1. $s=0$ bo'lsin. Yurish bitta uyumni o'zgartiradi: $a_i\to a_i'<a_i$. "Bit amallari" darsidagi $x\oplus x=0$ xossasi bo'yicha eski $a_i$ ni XOR bilan "chiqarib", yangisini qo'shamiz: yangi XOR $s\oplus a_i\oplus a_i'=a_i\oplus a_i'\ne0$.
2. $s\ne0$ va $k$ — $s$ ning eng katta 1 biti bo'lsin. XOR ustunlar bo'yicha hisoblangani uchun $k$-biti 1 bo'lgan uyumlar soni toq, demak kamida bitta $a_i$ bor. $a_i'=a_i\oplus s$ da $k$ dan yuqori bitlar o'zgarmaydi, $k$-bit esa 0 ga tushadi, ya'ni $a_i'<a_i$ — bu to'g'ri yurish. Yangi XOR: $s\oplus a_i\oplus a_i'=s\oplus s=0$.

Ikkinchi band yutuq yurishni ham beradi:

```cpp
// a — n ta uyum (long long)
long long s = 0;
for (int i = 0; i < n; i++) s ^= a[i];
if (s == 0) {
    cout << "Vali\n";  // Ali yutqiziq pozitsiyada
} else {
    for (int i = 0; i < n; i++) {
        if ((a[i] ^ s) < a[i]) {  // a[i] da s ning eng katta biti bor
            cout << "Ali " << i + 1 << ' ' << a[i] - (a[i] ^ s) << '\n';
            break;
        }
    }
}
```

$[3,4,5]$ uchun $s=2$, $3\oplus2=1<3$: 1-uyumdan 2 ta olinadi va $1\oplus4\oplus5=0$. Vaqt $O(n)$. `(a[i] ^ s)` dagi qavslar shart: `^` amali `<` dan keyin bajariladi. Bir nechta turli o'yin birga o'ynalsa (har bir uyumda o'z yurishlar to'plami), XOR g'oyasi **Sprague–Grundy nazariyasi (Sprague–Grundy theorem)** bilan umumlashtiriladi — uni qo'shimcha o'qish uchun qoldiramiz.

### Misère: oxirgi yurgan yutqazadi

**Misère qoida (misère play)** da oxirgi toshni olgan o'yinchi yutqazadi. Faqat boshlang'ich holat teskari bo'ladi: $n=0$ da navbatdagi o'yinchi yutgan, chunki oxirgi toshni raqib oldi. $\{1,3,4\}$ uchun `win[0] = 1` qilinadi, sikl o'zgarmaydi; jadval W L W L W W W W L W L … bo'ladi va endi $n$ yutqiziq $\iff n\bmod7\in\{1,3\}$.

Misère Nim'da (kichik pozitsiyalarda brute force bilan tekshirdik): kamida bitta uyumda 2 va undan ko'p tosh bo'lsa, oddiy Nim'dagidek Ali $s\ne0$ da yutadi; hamma uyumlar 0 yoki 1 bo'lsa, aksincha, $s=0$ da, ya'ni birlar soni juft bo'lganda yutadi.

## Ko'p uchraydigan xatolar

### Bir nechta qiymatdan shoshilib qonuniyat chiqarish

Jadval boshi L W L W — "juft $n$ yutqiziq" deb o'ylash oson. Lekin 4 — W (hammasini olamiz), 6 ham W. Taxminni DP bilan bir necha yuz qiymatda solishtiring va oyna usuli yoki ikki shart bilan isbotlang.

### "Kamida bitta" o'rniga "oxirgisi"

`if (x <= i) win[i] = !win[i - x];` deb yozilsa, `win[i]` faqat oxirgi mumkin bo'lgan yurishga bog'liq bo'lib qoladi. $i=5$ da oxirgi yurish 4 ta olish va $\text{win}_1$ — W, shuning uchun kod 5 ni yutqiziq deydi va namunada `Ali` o'rniga `Vali` chiqaradi. Yutuq uchun bitta yaxshi yurish yetarli, yutqiziq uchun esa hamma yurishlar yomon bo'lishi kerak.

### Kimning nuqtai nazaridan?

`win[n]` — **navbatdagi** o'yinchi uchun javob. Shart "birinchi Vali yuradi" yoki "kim yutqazadi?" deb so'rasa, ismlarni almashtirish kerak. Ali yurgandan keyin navbat Valida: Vali uchun L bo'lgan pozitsiya Ali uchun yaxshi.

> [!WARNING]
> Shartda "oxirgi toshni olgan **yutqazadi**" deyilgan bo'lsa, odatdagi yechimni ko'chirmang: boshlang'ich holat teskari, qonuniyat ham boshqa. $\{1,3,4\}$ uchun yutqiziq qoldiqlar $\{1,3\}$ bo'lib qoladi, Nim'da esa XOR qoidasi faqat kamida bitta uyumda 2 va undan ko'p tosh bo'lganda ishlaydi.

## Xulosa

- Pozitsiya yutuq $\iff$ kamida bitta yurish yutqiziqqa olib boradi; yutqiziq $\iff$ har bir yurish yutuqqa olib boradi; yakuniy pozitsiya — yutqiziq.
- W/L — pozitsiyalar ustidagi DP: holat — pozitsiya, o'tish — yurish; vaqt = pozitsiyalar × yurishlar.
- $\{1,3,4\}$ o'yinida $n$ yutqiziq $\iff n\bmod7\in\{0,2\}$: qonuniyatni jadvaldan toping, oyna usuli yoki ikki shart bilan isbotlang.
- Nim: pozitsiya yutqiziq $\iff a_1\oplus\dots\oplus a_n=0$; yutuq yurish $a_i\to a_i\oplus s$.
- Qoida o'zgarsa (misère, sikl), boshlang'ich holatni va qonuniyatni qayta tekshiring.

**Qachon kerak?** Shartda "ikki o'yinchi navbat bilan yuradi", "ikkalasi ham optimal o'ynaydi", "kim yutadi?" deyilsa — ayniqsa $n$ juda katta bo'lib, qonuniyat yoki XOR kerak bo'lsa. Keyingi darsda geometriyaga o'tamiz: butun koordinatali nuqtalar va vektorlar.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Optimal o'yin | Optimal play | Ikkala o'yinchi ham xatosiz, yutishga intilib o'ynashi. |
| Xolis o'yin | Impartial game | Yurishlari ikkala o'yinchi uchun bir xil bo'lgan o'yin. |
| Pozitsiya | Position | O'yinning joriy holati. |
| Yakuniy pozitsiya | Terminal position | Yurish qilib bo'lmaydigan pozitsiya. |
| Yutuq pozitsiya | Winning position | Navbatdagi o'yinchi raqib qanday o'ynamasin yuta oladigan pozitsiya (W). |
| Yutqiziq pozitsiya | Losing position | Raqib optimal o'ynasa, navbatdagi o'yinchi yutqazadigan pozitsiya (L). |
| Davr | Period | Ketma-ketlikda takrorlanuvchi bo'lak uzunligi. |
| Nim | Nim | Uyumlardan istalgancha tosh olinadigan o'yin; yechimi — XOR. |
| Misère qoida | Misère play | Oxirgi yurgan o'yinchi yutqazadigan qoida. |

### O'zingizni tekshiring

1. Bir yurishda 1, 2 yoki 3 ta tosh olinadi, yura olmagan yutqazadi. $n=0,\dots,10$ dan qaysilari yutqiziq? Qonuniyatni ikki shart bilan isbotlang.
2. $\{1,3,4\}$ o'yinida $n=20$. Kim yutadi va Ali birinchi yurishda nechta tosh olishi kerak?
3. Nim, uyumlar $[2,5,6]$. Kim yutadi? Yutuq yurishni toping.
4. Nega grafda sikl bo'lsa, memoizatsiyali `win(v)` ishlamaydi?
5. Ixtiyoriy yurishlar variantida $n=10^5$, $k=100$. Eng yomon holatda nechta tekshiruv bo'ladi? `break` olib tashlansa, javob o'zgaradimi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 0, 4, 8: $n$ yutqiziq $\iff$ $n$ 4 ga karrali. Karrali $n$ dan 1, 2 yoki 3 ta olinsa, karrali bo'lmagan son qoladi; karrali bo'lmagan $n$ dan $n\bmod4$ ta olib, karraliga o'tish mumkin.
2. $20\bmod7=6$ — Ali yutadi. U 4 ta olishi kerak: $16\bmod7=2$ — yutqiziq. 1 yoki 3 ta olsa, 19 ($\bmod7=5$) yoki 17 ($\bmod7=3$) qoladi — Vali uchun yutuq.
3. $2\oplus5\oplus6=1\ne0$ — Ali yutadi: $5\oplus1=4<5$, 2-uyumdan 1 ta oladi, $2\oplus4\oplus6=0$ qoladi.
4. `win(v)` siklni aylanib yana `win(v)` ni chaqiradi, `memo[v]` esa hali −1 — rekursiya cheksiz. O'yin tugamasligi (durang) ham mumkin, W/L ta'rifi esa o'yin tugashiga tayanadi.
5. $n\cdot k=10^7$ ta. Javob o'zgarmaydi: `win[i]` 1 bo'lgach, qolgan yurishlar uni o'zgartirmaydi; `break` faqat vaqtni tejaydi.

</details>
