---
summary: "O'yin pozitsiyalarini yutuq va yutqiziqqa ajratish: pozitsiyalar ustida DP, qonuniyat topish va Nim'dagi XOR qoidasi."
prerequisites: [dp-intro, bit-operations]
---

## Kirish

Tanaffusda Ali va Vali tosh o'yinini o'ynashadi. Stolda bir uyum tosh bor, navbat bilan 1, 3 yoki 4 tasini olishadi. Yura olmay qolgan yutqazadi. Bir kuni Ali g'alati narsani sezdi: uyumda 7 ta tosh bo'lib, birinchi u yursa, Vali har safar yutadi. Bu omad emas.

Bu darsda o'yin boshlanmasdan turib kim yutishini aytishni va yutadigan yurishni topishni o'rganasiz.

## Muammo

Stolda $n$ ta tosh bor. Ali va Vali navbat bilan yurishadi, birinchi bo'lib Ali yuradi. Bir yurishda 1, 3 yoki 4 ta tosh olinadi, stolda shuncha tosh bo'lsa. Yura olmagan o'yinchi yutqazadi, ya'ni oxirgi toshni olgan yutadi.

Ikkalasi ham xatosiz o'ynaydi: yutish imkoni bo'lsa, uni qo'ldan chiqarmaydi. Bunday o'yin **optimal o'yin (optimal play)** deyiladi. Kim yutadi?

- **Kirish:** birinchi qatorda o'yinlar soni $t$, keyingi $t$ ta qatorda bittadan $n$.
- **Chiqish:** har bir o'yin uchun alohida qatorda g'olib: `Ali` yoki `Vali`.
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

$n=2$ da Ali faqat bitta tosh ola oladi, oxirgisini Vali oladi. $n=5$ da Ali 3 ta olib, Valiga 2 ta qoldiradi. Endi yutqazadigan ahvolda Vali.

Sodda usul — rekursiya. Hamma yurishni sinaymiz. Raqib yutqazadigan yurish topilsa, biz yutamiz:

```cpp
bool wins(long long n) {
    bool res = false;
    for (int x : {1, 3, 4})
        if (x <= n && !wins(n - x)) res = true;
    return res;
}
```

$n=50$ dayoq bu $38\,580\,030\,723$ ta chaqiruv. Javoblarni eslab qolsak, har bir $n$ bir marta hisoblanadi. Lekin $n=10^{18}$ da $10^{18}$ ta katak kerak, bu ham sig'maydi.

Vaqt qayerga ketyapti? Bu usul javoblar orasida qonuniyat bor-yo'qligiga qaramaydi va har bir $n$ ni alohida hisoblaydi.

## G'oya

### Kichik uyumlardan boshlaymiz

Avval tabiiy fikrni sinaymiz: har safar eng ko'p tosh olaylik. $n=5$ da Ali 4 ta oladi, 1 ta qoladi va uni Vali oladi. Ali yutqazdi, holbuki 3 ta olib yutishi mumkin edi. Demak, nechta olganimiz emas, raqibga **nechta qoldirganimiz** muhim.

Shuning uchun kichik uyumlardan boshlab, har biri uchun savol beramiz: navbatdagi o'yinchi yutadimi? "Qoladi" ustunida — bitta yurishdan keyin stolda qolishi mumkin bo'lgan toshlar soni.

| $n$ | Qoladi | Navbatdagi |
|---|---|---|
| $0$ | — | yutqazadi |
| $1$ | $0$ | yutadi |
| $2$ | $1$ | yutqazadi |
| $3$ | $2,0$ | yutadi |
| $4$ | $3,1,0$ | yutadi |
| $5$ | $4,2,1$ | yutadi |
| $6$ | $5,3,2$ | yutadi |
| $7$ | $6,4,3$ | yutqazadi |

- $n=0$: yurish yo'q, navbatdagi o'yinchi yutqazdi.
- $n=2$: raqibga faqat 1 qoldira olamiz, u esa yutadi.
- $n=5$: 4 yoki 1 qoldirsak, raqib yutadi. Lekin 2 qoldirish ham mumkin — bitta yaxshi yurish yetadi.
- $n=7$: 6, 4 va 3 — hammasida raqib yutadi. Yaxshi yurish yo'q.

**Raqibga yutqazadigan uyum qoldira olsak, yutamiz. Har qanday yurish raqibga yutadigan uyum qoldirsa, yutqazamiz.**

### Yutuq va yutqiziq pozitsiyalar

O'yinning hozirgi holati **pozitsiya (position)** deyiladi. Bizda u — toshlar soni $n$. Yurish qolmagan pozitsiya — **yakuniy pozitsiya (terminal position)**, bizda $n=0$.

Navbatdagi o'yinchi optimal o'ynab yutadigan pozitsiya **yutuq pozitsiya (winning position)** deyiladi, uni W deb belgilaymiz. Raqib optimal o'ynasa, navbatdagi o'yinchi yutqazadigan pozitsiya — **yutqiziq pozitsiya (losing position)**, belgisi L.

Bu yerda Ali va Valining yurishlari bir xil, farqi faqat navbatda. Bunday o'yin **xolis o'yin (impartial game)** deyiladi. Shuning uchun javob faqat $n$ ga bog'liq.

1. Yakuniy pozitsiyaga L yozamiz.
2. Qolganlarini kichigidan boshlab ko'ramiz. L ga olib boradigan yurish bo'lsa — W, bo'lmasa — L.
3. $n$ katta bo'lsa, birinchi qiymatlardan qonuniyat qidiramiz va uni isbotlaymiz.

Bu "Dinamik dasturlashga kirish" darsidagi DP: holat — pozitsiya, o'tish — yurish, boshlang'ich holat — yakuniy pozitsiya.

### Har yettita qadamda takror

Birinchi 21 ta pozitsiyani yettitadan yozamiz:

```text
n :  0  1  2  3  4  5  6
     L  W  L  W  W  W  W

n :  7  8  9 10 11 12 13
     L  W  L  W  W  W  W

n : 14 15 16 17 18 19 20
     L  W  L  W  W  W  W
```

Uchala qator bir xil. Takrorlanadigan bo'lak uzunligi **davr (period)** deyiladi, bizda u 7. Demak, $n$ ni 7 ga bo'lgandagi qoldiq yetadi: qoldiq 0 yoki 2 bo'lsa — L, aks holda W.

> [!NOTE]
> To'xtang va o'ylang: $n=20$ da Ali yutadimi? Yutsa, birinchi yurishda nechta tosh olishi kerak?

<details>
<summary>Javobni ko'rish</summary>

20 ni 7 ga bo'lsak, qoldiq 6 — W, Ali yutadi. U raqibga L qoldirishi kerak. 4 ta olsa, 16 qoladi, uning qoldig'i 2 — L. 1 ta olsa 19, 3 ta olsa 17 qoladi, ikkalasi ham W.

</details>

### Nega bu to'g'ri?

Yutish strategiyasi: har safar raqibga L qoldiramiz. L dan esa raqib faqat W ga chiqa oladi, keyin biz yana L qoldiramiz. Toshlar kamayib boradi va oxirida raqib 0 ta tosh oldida qoladi.

Davr nega $10^{18}$ gacha buzilmaydi? $n$ ning javobi faqat $n-1$, $n-3$ va $n-4$ ga, ya'ni oldingi to'rtta katakka bog'liq. 7, 8, 9, 10 kataklari 0, 1, 2, 3 kataklari bilan bir xil: L W L W. Demak, 11-katak ham 4-katak bilan bir xil hisoblanadi, 12-katak 5 bilan va hokazo.

<details>
<summary>To'liq isbot</summary>

**W va L qoidasi.** Toshlar soni bo'yicha ketma-ket tekshiramiz. $n=0$ da navbatdagi o'yinchi yutqazadi. $n$ dan kichik hamma pozitsiyada belgilar to'g'ri bo'lsin. $n$ dan L ga yurish bo'lsa, o'yinchi shuni qiladi va raqib yutqazadigan ahvolga tushadi. Hamma yurish W ga olib borsa, raqib yutadigan ahvolda qoladi. Demak, $n$ ning belgisi ham to'g'ri. Har yurishda tosh kamayadi, shuning uchun o'yin albatta tugaydi.

**Davr.** Ketma-ket to'rtta katak keyingi katakni to'liq belgilaydi. 7–10-kataklar 0–3-kataklar bilan bir xil bo'lgani uchun har bir $n\ge0$ da $n+7$ va $n$ ning belgilari bir xil.

</details>

## Amalga oshirish

Jadvaldagi W kodda — `win[i] = true`, L esa — `false`. Bitta davr, ya'ni 7 ta katak yetadi.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // win[i] — i ta tosh qolganda navbatdagi o'yinchi yutadimi.
    vector<int> moves = {1, 3, 4};
    bool win[7];
    for (int i = 0; i < 7; i++) {
        win[i] = false;  // yaxshi yurish topilmaguncha — yutqiziq
        for (int x : moves) {
            if (x <= i && !win[i - x]) win[i] = true;
        }
    }

    int t;
    cin >> t;
    while (t--) {
        long long n;
        cin >> n;
        if (win[n % 7]) cout << "Ali\n";
        else cout << "Vali\n";
    }
    return 0;
}
```

- `x <= i` sharti stolda yo'q toshni olishni taqiqlaydi. Usiz indeks manfiy bo'lib qoladi.
- $i=0$ da ichki shart hech qachon bajarilmaydi, `win[0]` `false` bo'lib qoladi — bu yakuniy pozitsiya.
- `n` uchun `long long` kerak, `n % 7` esa 0 dan 6 gacha.

## Misol

$n=13$ da bitta to'liq o'yinni kuzatamiz. Ali L qoldirib o'ynaydi. Vali yutqiziq pozitsiyada, u avval 1 ta, keyin 3 ta tosh olsin. "Harakat" — kim yuradi va nechta oladi.

| № | `n` | `n % 7` | `win` | Harakat |
|---|---|---|---|---|
| 1 | 13 | 6 | W | Ali: 4 ta |
| 2 | 9 | 2 | L | Vali: 1 ta |
| 3 | 8 | 1 | W | Ali: 1 ta |
| 4 | 7 | 0 | L | Vali: 3 ta |
| 5 | ? | ? | ? | ? |
| 6 | ? | ? | ? | ? |

- 1-qadam: 12 yoki 10 qoldirsa, Vali W oladi. Faqat 9 — L.
- 3-qadam: 1 ta olib, 7 qoldiradi.

Oxirgi ikki qatorni o'zingiz to'ldiring. Vali 2-qadamda boshqacha yursa, yuta olarmidi?

<details>
<summary>Tekshirish</summary>

| № | `n` | `n % 7` | `win` | Harakat |
|---|---|---|---|---|
| 5 | 4 | 4 | W | Ali: 4 ta |
| 6 | 0 | 0 | L | tamom |

Vali yura olmaydi va yutqazadi. 9 dan boshqa yurishlar 6 yoki 5 qoldiradi, ikkalasi ham Ali uchun W. Demak, Vali yuta olmasdi.

</details>

## Murakkablik

Jadval — 7 ta pozitsiya va 3 ta yurish, ya'ni 21 ta tekshiruv. Har bir o'yin — bitta qoldiq va bitta katak. Vaqt **$O(t)$**, xotira **$O(1)$**.

Umumiy holda DP vaqti — pozitsiyalar soni marta yurishlar soni. Yurishlar boshqacha bo'lsa, faqat `moves` o'zgaradi. Masalan, $n\le10^5$ va 100 xil yurish bo'lsa, `win` ni $n$ gacha to'ldiramiz: $10^7$ ta tekshiruv, davr qidirish shart emas.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan, birinchi bo'lib Ali yuradi.

### Panjaradagi fishka

"Fishka $h\times w$ panjarada turibdi. Bir yurishda u bir katak yuqoriga yoki chapga suriladi, `#` katakka kirib bo'lmaydi. Yura olmagan yutqazadi."

Pozitsiya endi ikki son: qator va ustun. Qoida o'zgarmaydi, jadvalni yuqoridan pastga, chapdan o'ngga to'ldiramiz:

```cpp
vector<vector<bool>> win(h, vector<bool>(w, false));
for (int r = 0; r < h; r++)
    for (int c = 0; c < w; c++) {
        if (g[r][c] == '#') continue;
        if (r > 0 && g[r - 1][c] == '.' && !win[r - 1][c]) win[r][c] = true;
        if (c > 0 && g[r][c - 1] == '.' && !win[r][c - 1]) win[r][c] = true;
    }
```

Fishka $(r,c)$ da tursa, javob `win[r][c]` da.

### Nim

"$n$ ta uyum bor. Bir yurishda bitta uyumdan istalgancha tosh olinadi, kamida bitta. Kim yutadi va Ali birinchi bo'lib qanday yurishi kerak?"

Bu o'yin **Nim** deyiladi. Pozitsiyalar juda ko'p, lekin qoida qisqa: hamma uyumlarning XOR i $s$ nol bo'lsa — L, aks holda W. $[3,4,5]$ ni ikkilikda yozamiz:

```text
3   0 1 1
4   1 0 0
5   1 0 1
s   0 1 0
```

$s=0$ bo'lsa, bitta uyumni o'zgartirish XOR ni albatta nolmas qiladi. $s\ne0$ bo'lsa, uni nolga tushirish mumkin. $s$ ning eng chap 1 biti turgan ustunda biti 1 bo'lgan uyumni topamiz va `a[i]` ni `a[i] ^ s` ga tushiramiz. Bu yerda $3\oplus2=1$: 1-uyumdan 2 ta tosh olamiz, $1\oplus4\oplus5=0$.

```cpp
long long s = 0;
for (int i = 0; i < n; i++) s ^= a[i];
if (s == 0) cout << "Vali\n";
for (int i = 0; i < n; i++) {
    if ((a[i] ^ s) < a[i]) {  // shu uyumni kichraytirib bo'ladi
        cout << "Ali " << i + 1 << ' ' << a[i] - (a[i] ^ s) << '\n';
        break;
    }
}
```

### Oxirgi toshni olgan yutqazadi

"Yana 1, 3 yoki 4 ta tosh olinadi, lekin oxirgi toshni olgan o'yinchi yutqazadi."

Bu **misère qoida (misère play)**. $n=0$ da oxirgi toshni raqib olgan, demak navbatdagi o'yinchi yutgan. Faqat boshlang'ich holat o'zgaradi:

```cpp
win[0] = true;  // qolgan i = 1..6 uchun sikl o'sha
```

Endi jadval W L W L W W W va yana 7 davr bilan takrorlanadi. Yutqiziq qoldiqlar — 1 va 3.

## Ko'p uchraydigan xatolar

### Qonuniyatni shoshilib chiqarish

Jadval L W L W deb boshlanadi. "Juft $n$ — yutqiziq" degan xulosaga kelish oson, lekin u xato. Qarshi misol: $n=4$. Ali hamma toshni olib yutadi. Tuzatish: qonuniyatni DP jadvali bilan kamida bir necha yuz qiymatda solishtiring va nega takrorlanishini tushuntiring.

### Oxirgi yurishga qarab hukm chiqarish

`if (x <= i) win[i] = !win[i - x];` yozilsa, natija faqat eng oxirgi yurishga bog'liq bo'ladi. Qarshi misol: $n=5$. Oxirgi yurish — 4 ta olish, u W ga olib boradi va `Ali` o'rniga `Vali` chiqadi. Tuzatish: bitta yaxshi yurish topilsa, `win[i]` ni `true` qiling va boshqa o'chirmang.

### XOR atrofidagi qavslar

`a[i] ^ s < a[i]` yozilsa, avval `s < a[i]` hisoblanadi. Qarshi misol: uyumlar $[1,3]$, $s=2$. 1-uyum kichraymaydi, lekin shart rost chiqadi va dastur undan $-2$ ta tosh oladi. Tuzatish: `(a[i] ^ s) < a[i]`.

### Kim yutqazishini o'qimaslik

> [!WARNING]
> "Oxirgi toshni olgan yutadi" va "oxirgi toshni olgan yutqazadi" — ikki xil o'yin. Kod ikkalasida ham ishga tushadi va ishonchli ko'rinadi. Qarshi misol: $n=1$. Birinchi qoidada Ali yutadi, ikkinchisida esa Vali. Tuzatish: avval $n=0$ ning belgisini shartdan aniqlang.

## Xulosa

- L ga olib boradigan yurish bo'lsa — W. Hamma yurish W ga olib borsa — L.
- Yutish strategiyasi: raqibga har safar L qoldirish.
- Belgilar pozitsiyalar ustidagi DP bilan topiladi, tartib — o'yin oxiridan boshiga.
- $n$ juda katta bo'lsa, kichik jadvaldan davr yoki qonuniyat qidiramiz va isbotlaymiz.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "ikkalasi optimal o'ynaydi, kim yutadi?", $n\le10^5$ | W va L jadvali |
| xuddi shu savol, lekin $n\le10^{18}$ | kichik jadvaldan davr yoki qonuniyat |
| fishka panjarada faqat bir tomonga yuradi | har bir katakka W yoki L |
| "bitta uyumdan istalgancha tosh oladi" | Nim: hamma uyumlarning XOR i |
| "oxirgi yurgan yutqazadi" | yakuniy pozitsiya W, qolgan qoida o'sha |

**Ishlamaydi:**

- Pozitsiya takrorlanishi mumkin bo'lsa, masalan fishka oldinga ham, orqaga ham yursa. O'yin tugamasligi mumkin va jadvalni to'ldirish tartibi yo'q.
- Bir necha uyum bo'lib, har biridan faqat 1, 3 yoki 4 ta olinsa. Uyum kattaliklarining XOR i yetmaydi, bunga kursdan tashqaridagi Grundi sonlari kerak.

**Adashtirmang:** "Greedy algoritmlar" darsidagidek har safar eng ko'p olish bu yerda adashtiradi: $n=5$ da u yutqazadi.

Keyingi darsda geometriyaga o'tamiz: nuqtalar, vektorlar va masofalar.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Optimal o'yin | Optimal play | Ikkala o'yinchi ham xatosiz o'ynashi. |
| Xolis o'yin | Impartial game | Yurishlari ikkala o'yinchi uchun bir xil o'yin. |
| Pozitsiya | Position | O'yinning hozirgi holati. |
| Yakuniy pozitsiya | Terminal position | Yurish qolmagan pozitsiya. |
| Yutuq pozitsiya | Winning position | Navbatdagi o'yinchi optimal o'ynab yutadigan pozitsiya, W. |
| Yutqiziq pozitsiya | Losing position | Raqib optimal o'ynasa, navbatdagi o'yinchi yutqazadigan pozitsiya, L. |
| Davr | Period | Takrorlanadigan bo'lak uzunligi. |
| Nim | Nim | Bitta uyumdan istalgancha tosh olinadigan o'yin. |
| Misère qoida | Misère play | Oxirgi yurgan o'yinchi yutqazadigan qoida. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: 1, 2 yoki 3 ta tosh olinadi, yura olmagan yutqazadi. $n=0,\dots,10$ uchun W va L ni yozing. Qonuniyat qanday?
2. Nim, uyumlar $[2,5,6]$. Kim yutadi? Yutadigan yurishni toping.
3. Xato qayerda? "Yutuq pozitsiyadan har qanday yurish yutuqqa olib keladi" degan o'quvchi $n=6$ da 1 ta tosh oldi.
4. Bu yerda shu usul ishlaydimi? Fishka sonlar o'qida turibdi, har yurishda bir qadam chapga yoki o'ngga suriladi. 0 ga yetkazgan yutadi.
5. Yurishlar 1 va 4, $n=10^{18}$. Birinchi 10 ta pozitsiyani yozib, davrni toping. Kim yutadi?

<details>
<summary>Javoblarni ko'rish</summary>

1. L W W W L W W W L W W: $n$ soni 4 ga karrali bo'lsa — L.
2. $2\oplus5\oplus6=1$ — Ali yutadi. $5\oplus1=4$: 2-uyumdan 1 ta oladi, $2\oplus4\oplus6=0$.
3. Yutuq pozitsiyada kamida bitta yaxshi yurish bor, hammasi emas. 6 dan 1 ta olinsa, 5 qoladi — raqib uchun W. To'g'ri yurish: 4 ta olib, 2 qoldirish.
4. Yo'q. Fishka oldinga-orqaga yurib, pozitsiyalar takrorlanadi va o'yin tugamasligi mumkin.
5. L W L W W L W L W W, davr 5. $10^{18}$ ni 5 ga bo'lganda qoldiq 0 — L, Vali yutadi.

</details>
