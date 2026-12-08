---
summary: "Kesmalarni +1 va −1 hodisalarga ajratib, saralab, bir o'tishda qayta ishlash; teng vaqtdagi hodisalar tartibi."
prerequisites: [difference-array, greedy, binary-search]
---

## Kirish

"Greedy algoritmlar" darsida zal mas'uli 7 ta so'rovdan bitta zalga eng ko'p tadbir — 4 tasini — sig'dirgan edi. Endi direktor boshqacha talab qo'ydi: hech bir tadbir bekor qilinmasin, yetmagan xonalar ijaraga olinadi. Nechta xona kerak? Har daqiqada nechta tadbir ketayotganini sanash mumkin, lekin vaqt $10^9$ daqiqagacha cho'zilsa, bu imkonsiz. Bu darsda vaqt o'qini chapdan o'ngga "skanerlab", faqat biror narsa o'zgaradigan paytlarda to'xtashni va bir paytda tugab-boshlanadigan tadbirlarni to'g'ri tartiblashni o'rganasiz.

## Muammo

$n$ ta tadbir berilgan: $i$-tadbir xonani $[l_i,r_i)$ vaqt oralig'ida band qiladi. "Greedy algoritmlar" darsidagidek, bu yarim ochiq oraliq: $l_i$ kiradi, $r_i$ kirmaydi, ya'ni tadbir tugagan daqiqada o'sha xonada keyingisi boshlanishi mumkin. Bitta xonada bir vaqtda faqat bitta tadbir o'tadi. Barcha tadbirlarni o'tkazish uchun eng kamida nechta xona kerak?

- **Kirish:** birinchi qatorda $n$, keyingi $n$ ta qatorda $l_i$ va $r_i$.
- **Chiqish:** kerakli xonalarning eng kam soni.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $0\le l_i<r_i\le10^9$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
7
1 10
2 4
3 6
4 7
7 9
8 11
10 12
```

Chiqish:

```text
3
```

4-daqiqadan 6-daqiqagacha $[1,10)$, $[3,6)$ va $[4,7)$ bir vaqtda o'tadi, demak kamida 3 ta xona kerak. Uchtasi yetadi: 1-xonada $[1,10)$, $[10,12)$; 2-xonada $[2,4)$, $[4,7)$, $[7,9)$; 3-xonada $[3,6)$, $[8,11)$.

$t$ paytni o'z ichiga olgan tadbirlar soni — "Farqlar massivi" darsidagi **qoplam (coverage)**. Xonalar eng katta qoplamdan kam bo'lolmaydi; bu son har doim yetarli ekanini "Nega bu to'g'ri?" bo'limida isbotlaymiz. Qoplam faqat tadbir boshlanganda oshadi, shuning uchun har bir $l_i$ da $l_j\le l_i<r_j$ bo'lgan tadbirlarni sanash yetarli. Lekin bu $n^2=4\cdot10^{10}$ ta tekshiruv — "Brute force va Big-O" darsidagi baho bo'yicha vaqtga sig'maydi. Farqlar massivi esa har bir daqiqaga katak talab qiladi: $10^9$ ta `int`, taxminan 4 GB.

## G'oya

### Farqlar massivi, lekin faqat kerakli kataklar

"Farqlar massivi" darsida yopiq $[l,r]$ kesmalar qoplamini `d[l]++`, `d[r + 1]--` va prefiks yig'indi bilan sanagan edik. Bizning $[l,r)$ oraliq butun paytlardan $l,\dots,r-1$ ni egallaydi, shuning uchun $-1$ to'g'ridan-to'g'ri $r$ ga yoziladi: `d[l]++`, `d[r]--`. Namuna uchun:

| $t$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $d_t$ | +1 | +1 | +1 | 0 | 0 | −1 | 0 | +1 | −1 | 0 | −1 | −1 |
| qoplam | 1 | 2 | 3 | 3 | 3 | 2 | 2 | 3 | 2 | 2 | 1 | 0 |

Qoplam — $d$ ning prefiks yig'indisi, eng kattasi 3. Prefiks yig'indi faqat noldan farqli kataklarda o'zgaradi, vaqtlar $10^9$ gacha bo'lsa ham bunday kataklar ko'pi bilan $2n=4\cdot10^5$ ta. Demak, faqat shu kataklarni $(t,\pm1)$ juftliklari sifatida saqlab, $t$ bo'yicha saralab, shu tartibda yig'ib borish yetarli.

### Hodisalar va skanlayn

Har bir $(t,\delta)$ juftlik **hodisa (event)** deyiladi: "$t$ paytda bitta tadbir boshlandi" ($\delta=+1$) yoki "tugadi" ($\delta=-1$). Vaqt o'qi bo'ylab chapdan o'ngga siljiyotgan vertikal chiziqni tasavvur qiling. U faqat hodisalarda to'xtaydi va hozir nechta tadbirni kesib o'tayotganini `cur` da saqlaydi. Bu usul **skanlayn (sweep line)** deyiladi.

1. Har bir tadbirdan ikkita hodisa: $(l_i,+1)$ va $(r_i,-1)$.
2. $2n$ ta hodisani vaqt bo'yicha saralaymiz.
3. `cur = 0`; har bir hodisada `cur += delta` va `best = max(best, cur)`.

**Skanlayn — siqilgan farqlar massivi: hodisalar uning noldan farqli kataklari, `cur` esa ularning prefiks yig'indisi.** Hodisa $\pm k$ ham bo'lishi mumkin: avtobusga $k$ yo'lovchi chiqsa $+k$, tushsa $-k$ — eng katta yuklama xuddi shu sikl bilan topiladi.

### Teng vaqtdagi hodisalar: qaysi biri oldin?

Jadvalda $d_4=0$: 4-daqiqada $[2,4)$ tugadi, $[4,7)$ boshlandi, $-1$ va $+1$ bitta katakda qo'shilib ketdi. Skanlaynda esa ular alohida hodisalar va `best` har biridan keyin yangilanadi. Agar $(4,+1)$ birinchi kelsa, `cur` bir lahzaga 4 ga chiqadi va dastur 4 javob beradi — go'yo $[2,4)$ hali tugamagandek.

Teng koordinatali hodisalardan qaysi biri oldin qayta ishlanishini **tenglikda tartiblash qoidasi (tie-breaking rule)** belgilaydi. U kesma chetining ma'nosidan kelib chiqadi:

| Kesma turi | $r$ nuqta kiradimi? | Teng koordinatada birinchi | Hodisalar |
|---|---|---|---|
| Yarim ochiq $[l,r)$ | yo'q | tugash ($-1$) | $(l,+1)$, $(r,-1)$ |
| Yopiq $[l,r]$ | ha | boshlanish ($+1$) | $(l,+1)$, $(r+1,-1)$ — butun koordinatalarda |

**Yopiq kesma (closed segment)** $[l,r]$ ikkala chetini ham o'z ichiga oladi: $r$ da boshlangan kesma u bilan kesishadi, shuning uchun $+1$ oldin turadi. Butun koordinatalarda eng oson yo'l — $-1$ ni $r+1$ ga surish: $[l,r]$ va $[l,r+1)$ bir xil butun nuqtalardan iborat (farqlar massividagi `d[r + 1]--` ham shu). Haqiqiy koordinatalarda $r+1$ ishlamaydi: hodisaga "tur" beriladi (Variantlardagi so'rovlar kodiga qarang).

`pair` lar uchun `sort` avval birinchi elementni, teng bo'lsa ikkinchisini solishtiradi. Hodisa `{t, delta}` ko'rinishida bo'lsa, $-1<+1$ tufayli tugash o'z-o'zidan oldin turadi — yarim ochiq oraliqlar uchun kerakli tartib qo'shimcha kodsiz chiqadi.

> [!NOTE]
> To'xtang va o'ylang: namunadagi tadbirlar yopiq bo'lsa, ya'ni xona $r_i$ daqiqada ham band bo'lsa, javob o'zgaradimi?

O'zgaradi: 4-daqiqada $[1,10]$, $[2,4]$, $[3,6]$, $[4,7]$ — to'rttasi ham davom etadi, javob 4. Bir xil sonlar, ikki xil ma'no, ikki xil javob: kod yozishdan oldin chetlarning ma'nosini shartdan aniqlang.

### Nega bu to'g'ri?

**`best` — eng katta qoplam.** $t$ paytdagi qoplam $(\#\,l_i\le t)-(\#\,r_i\le t)$ ga teng: $r_i\le t$ bo'lgan har bir tadbirda $l_i<r_i\le t$, ya'ni u ikkala sanoqda ham bor va qisqarib ketadi. Demak, skanlayn o'zgarmas shartni saqlaydi: koordinatasi $t$ dan katta bo'lmagan barcha hodisalar qayta ishlangach, `cur` aynan $t$ paytdagi qoplamga teng. Qoplam faqat hodisalarda o'zgaradi, shuning uchun eng kattasi `best` ga albatta tushadi. Teng koordinatali guruhda avval $-1$ lar kelgani uchun `cur` avval faqat kamayadi, keyin faqat oshadi: oraliq qiymatlar oldingi yoki keyingi haqiqiy qoplamdan oshmaydi va `best` ortiqcha qiymat olmaydi.

**Eng kam xonalar soni — eng katta qoplam $k$.** Kam bo'lolmaydi: qoplam $k$ bo'lgan paytda $k$ ta tadbir bir vaqtda o'tadi. $k$ ta xona yetadi: hodisalarni shu tartibda ko'rib, tadbir boshlanganda istalgan bo'sh xonani beramiz, tugaganda xonani qaytaramiz. Band xonalar soni doim `cur` ga teng va $k$ dan oshmaydi. Demak, yangi tadbir boshlanayotganda ko'pi bilan $k-1$ ta xona band va bo'sh xona albatta bor. Bu yerda ham tartib muhim: 4-daqiqada $[2,4)$ bo'shatgan xonani $[4,7)$ darhol oladi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    // Hodisa: {vaqt, o'zgarish}. +1 — tadbir boshlandi, -1 — tugadi.
    vector<pair<int, int>> ev;
    for (int i = 0; i < n; i++) {
        int l, r;
        cin >> l >> r;
        ev.push_back({l, +1});
        ev.push_back({r, -1});
    }

    // Vaqt bo'yicha saralaymiz. Vaqtlar teng bo'lsa, -1 < +1 bo'lgani uchun
    // tugash boshlanishdan oldin turadi — [l, r) oraliqlar uchun aynan shu kerak.
    sort(ev.begin(), ev.end());

    int cur = 0;   // hozir davom etayotgan tadbirlar soni
    int best = 0;  // cur ning eng katta qiymati
    for (auto [t, delta] : ev) {
        cur += delta;
        best = max(best, cur);
    }

    cout << best << '\n';
    return 0;
}
```

- Hodisa `{vaqt, delta}` tartibida saqlanadi. `{delta, vaqt}` deb saqlasangiz (siklda `auto [delta, t]` bilan), `sort` vaqt bo'yicha emas, `delta` bo'yicha saralaydi: hamma tugashlar boshiga yig'iladi va namunada 0 chiqadi.
- `int` yetarli: vaqtlar $10^9<2^{31}-1\approx2{,}1\cdot10^9$ va ular qo'shilmaydi, faqat solishtiriladi; `cur` esa $n$ dan oshmaydi.
- Tadbirlar yopiq $[l_i,r_i]$ bo'lsa, bitta qator o'zgaradi: `ev.push_back({r + 1, -1})`. $r+1\le10^9+1$ hali ham `int` ga sig'adi.

## Misol

Namunadagi 14 ta hodisa saralangandan keyin quyidagicha qayta ishlanadi:

| Qadam | Hodisa $(t,\delta)$ | Tadbir | `cur` | `best` |
|---|---|---|---|---|
| 1 | $(1,+1)$ | $[1,10)$ | 1 | 1 |
| 2 | $(2,+1)$ | $[2,4)$ | 2 | 2 |
| 3 | $(3,+1)$ | $[3,6)$ | 3 | 3 |
| 4 | $(4,-1)$ | $[2,4)$ | 2 | 3 |
| 5 | $(4,+1)$ | $[4,7)$ | 3 | 3 |
| 6 | $(6,-1)$ | $[3,6)$ | 2 | 3 |
| 7 | $(7,-1)$ | $[4,7)$ | 1 | 3 |
| 8 | $(7,+1)$ | $[7,9)$ | 2 | 3 |
| 9 | $(8,+1)$ | $[8,11)$ | 3 | 3 |
| 10 | $(9,-1)$ | $[7,9)$ | 2 | 3 |
| 11 | $(10,-1)$ | $[1,10)$ | 1 | 3 |
| 12 | $(10,+1)$ | $[10,12)$ | 2 | 3 |
| 13 | $(11,-1)$ | $[8,11)$ | 1 | 3 |
| 14 | $(12,-1)$ | $[10,12)$ | 0 | 3 |

Dastur 3 chiqaradi. 4–5-qadamlarda avval $[2,4)$ tugaydi, keyin $[4,7)$ boshlanadi; tartib teskari bo'lsa, `cur` $3\to4\to3$ bo'lib, javob 4 chiqardi. 7–8- va 11–12-qadamlarda ham shunday juftliklar bor, lekin u yerda noto'g'ri tartib `cur` ni faqat 3 gacha ko'taradi — tenglik xatosi har bir testda ko'rinmaydi. Oxirida `cur` $=0$: hamma tadbir tugadi.

## Murakkablik

$2n$ ta hodisani saralash $O(n\log n)$, bitta o'tish $O(n)$. Umumiy vaqt **$O(n\log n)$**, xotira **$O(n)$**.

$2n=4\cdot10^5$ va $\log_2(4\cdot10^5)\approx18{,}6$, shuning uchun saralash taxminan $4\cdot10^5\cdot19\approx7{,}6\cdot10^6$ ta taqqoslash bajaradi. Xotirada $4\cdot10^5$ ta `int` juftligi: $4\cdot10^5\cdot8=3{,}2\cdot10^6$ bayt, taxminan 3,2 MB. Oddiy usuldagi $4\cdot10^{10}$ ta tekshiruv va 4 GB bilan solishtiring. Vaqt koordinatalar kattaligiga emas, faqat hodisalar soniga bog'liq.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kesmalar `vector<pair<int, int>> seg` massivida `{l, r}` ko'rinishida, so'rov nuqtalari esa `x` massivida (uzunligi `q`) allaqachon o'qilgan deb hisoblaymiz.

### Kesmalar birlashmasining uzunligi

Son o'qida $n$ ta kesma berilgan, $-10^9\le l_i\le r_i\le10^9$. Kamida bitta kesma qoplagan qismning umumiy uzunligini toping. Masalan, $[1,4]$, $[2,6]$, $[8,10]$, $[10,11]$ ning birlashmasi $[1,6]\cup[8,11]$, uzunligi $5+3=8$. Qo'shni ikki hodisa orasidagi bo'lakni aynan `cur` ta kesma qoplaydi; `cur > 0` bo'lsa, bo'lak uzunligini qo'shamiz:

```cpp
vector<pair<int, int>> ev;
for (auto [l, r] : seg) {
    ev.push_back({l, +1});
    ev.push_back({r, -1});
}
sort(ev.begin(), ev.end());

long long total = 0;
int cur = 0;  // hozir nechta kesma ochiq
for (int i = 0; i < (int)ev.size(); i++) {
    // ev[i-1] va ev[i] orasidagi bo'lakni cur ta kesma qoplaydi
    if (i > 0 && cur > 0) total += (long long)ev[i].first - ev[i - 1].first;
    cur += ev[i].second;
}
```

- Uzunlik uchun chetlarning ma'nosi ham, tenglikda tartib ham muhim emas: teng koordinatali hodisalar orasidagi bo'lak uzunligi 0.
- Ayirishdan oldin `long long` ga o'tamiz: $10^9-(-10^9)=2\cdot10^9$ `int` ga sig'maydi, `total` ham shuncha bo'lishi mumkin.
- Shartni `cur >= k` ga almashtirsak, kamida $k$ ta kesma qoplagan uzunlik chiqadi. Vaqt $O(n\log n)$.

### Nuqtani nechta kesma qoplaydi: oflayn so'rovlar

$n$ ta yopiq kesma va $q$ ta nuqta berilgan: har bir $x_j$ ni nechta kesma o'z ichiga oladi? "Farqlar massivi" darsidagi oflayn ishlov berishdagidek, barcha so'rovlarni oldindan o'qib, ularni ham hodisa qilamiz. Hodisaga tur beramiz: 0 — boshlanish, 1 — so'rov, 2 — tugash. Teng koordinatada `sort` aynan shu tartibni beradi: $x$ dagi so'rov $x$ da boshlanayotgan ham, tugayotgan ham kesmalarni sanaydi — yopiq kesma uchun kerakli qoida.

```cpp
vector<array<int, 3>> ev;  // {koordinata, tur, so'rov raqami}
for (auto [l, r] : seg) {
    ev.push_back({l, 0, -1});  // 0 — kesma boshlanadi
    ev.push_back({r, 2, -1});  // 2 — kesma tugaydi
}
for (int j = 0; j < q; j++) ev.push_back({x[j], 1, j});  // 1 — so'rov
sort(ev.begin(), ev.end());

vector<int> ans(q);
int cur = 0;
for (auto [p, type, j] : ev) {
    if (type == 0) cur++;
    else if (type == 1) ans[j] = cur;  // javob asl o'ringa yoziladi
    else cur--;
}
```

`array<int, 3>` ni `sort` ham chapdan o'ngga solishtiradi. So'rovlar saralanib ketgani uchun javob raqam `j` bo'yicha yoziladi. $[1,3]$, $[2,5]$, $[3,4]$ va $x=3,4,6$ uchun javoblar $3,2,0$. Kesmalar yarim ochiq bo'lsa, so'rov ikkala turdan keyin turishi kerak: 0 — boshlanish, 1 — tugash, 2 — so'rov. Vaqt $O((n+q)\log(n+q))$.

> [!TIP]
> Har bir so'rovga u kelishi bilan ham javob berish mumkin. Chap chetlarni `L` ga, o'ng chetlarni `R` ga yozib, alohida saralang. Javob $(\#\,l_i\le x)-(\#\,r_i<x)$, ya'ni "Ikkilik qidiruv asoslari" darsidagi `upper_bound` ning `L` dagi indeksi minus `lower_bound` ning `R` dagi indeksi. $r_i<x$ bo'lgan kesmalarda $l_i\le r_i<x$, shuning uchun ayirish to'g'ri.

### Koordinatalarni siqish

Ba'zan koordinata bo'yicha massivning o'zi kerak: farqlar massivi yoki kursning keyingi qismlaridagi ma'lumot tuzilmalari. Bunda faqat kesma chetlaridagi ko'pi bilan $2n$ ta koordinata muhim. Ularni saralab, tartib raqamini beramiz: $5,300,400,10^9\to0,1,2,3$. Bu **koordinatalarni siqish (coordinate compression)** deyiladi: tartib saqlanadi, oradagi "bo'sh" koordinatalar tashlanadi. Asosiy masalaning siqilgan farqlar massivi bilan yechimi:

```cpp
vector<int> xs;
for (auto [l, r] : seg) {
    xs.push_back(l);
    xs.push_back(r);
}
sort(xs.begin(), xs.end());
xs.erase(unique(xs.begin(), xs.end()), xs.end());  // takrorlarni o'chiramiz
int m = xs.size();

vector<int> d(m, 0);  // siqilgan farqlar massivi
for (auto [l, r] : seg) {
    int i = lower_bound(xs.begin(), xs.end(), l) - xs.begin();
    int j = lower_bound(xs.begin(), xs.end(), r) - xs.begin();
    d[i]++;  // [l, r): l dan boshlab band
    d[j]--;  // r da allaqachon bo'sh
}
int cur = 0, best = 0;
for (int i = 0; i < m; i++) {
    cur += d[i];  // cur — [xs[i], xs[i+1]) bo'lagidagi tadbirlar soni
    best = max(best, cur);
}
```

- `unique` qo'shni takrorlarni oxirga surib, yangi oxirni qaytaradi, `erase` ularni o'chiradi; takrorlar qo'shni bo'lishi uchun `xs` avval saralanadi.
- Koordinataning raqami — `lower_bound` bilan topilgan o'rni. Bir koordinatadagi barcha o'zgarishlar bitta katakka tushadi, shuning uchun tenglikda tartib masalasi bu yerda yo'q. Namunada $10^9$ o'rniga 11 ta katak: 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12.
- Vaqt $O(n\log n)$, xotira $O(n)$. Yopiq kesmalarda `xs` ga $r$ o'rniga $r+1$ qo'shiladi.

## Ko'p uchraydigan xatolar

### Tenglikda tartib kesma ma'nosiga mos emas

Yarim ochiq oraliqlarda $+1$ ni oldin qo'ysangiz, namunada 3 o'rniga 4 chiqadi. Teskarisi ham bor: yopiq $[1,4]$ va $[4,7]$ uchun $(1,+1)$, $(4,-1)$, $(4,+1)$, $(7,-1)$ hodisalarini oddiy `sort` qilsangiz, 4 da $-1$ oldin keladi va 2 o'rniga 1 chiqadi. Shartdagi "tugagan paytda boshlanishi mumkin" — yarim ochiq, "$r$-kuni ham band" — yopiq degani. Kodni ikkita tegib turgan kesmada qo'lda tekshiring.

### $r+1$ ni yarim ochiq oraliqqa ham qo'llash

"Farqlar massivi" darsidagi `d[r + 1]--` ni odat bo'yicha ko'chirsangiz, $[l,r)$ oraliq $[l,r]$ ga aylanadi va tegib turgan tadbirlar kesishgan deb sanaladi: namunada yana 4 chiqadi. $r+1$ faqat yopiq kesmalar va butun koordinatalar uchun. Haqiqiy koordinatalarda u kesmani uzaytirib, soxta kesishishlar hosil qiladi.

### Siqishda kerakli koordinatani qo'shmaslik

$x$ qiymati `xs` da bo'lmasa, `lower_bound` undan katta keyingi koordinataning raqamini qaytaradi. Masalan, faqat $[2,5)$ kesma bo'lsa, `xs` $=\{2,5\}$ va $x=3$ nuqtasi 5 ning katagiga tushadi: 1 o'rniga 0 chiqadi. Raqami so'raladigan barcha qiymatlarni — so'rov nuqtalarini, yopiq kesmalardagi $r+1$ ni — saralashdan oldin `xs` ga qo'shing.

> [!WARNING]
> Tenglik xatosi bor dastur ko'pincha "deyarli to'g'ri" ishlaydi: javob to'g'risidan bir-ikki birlikka farq qiladi va faqat chetlari ustma-ust tushgan testlarda. Stress-testda koordinatalarni kichik oling (masalan, 0–10): shunda teng chetlar ko'p uchraydi va xato tez qo'lga tushadi.

## Xulosa

- Hodisa — $(t,\delta)$ juftligi; $[l,r)$ oraliq $(l,+1)$ va $(r,-1)$ hodisalarini beradi. Bu farqlar massivining faqat noldan farqli kataklari.
- Skanlayn hodisalarni saralab, `cur` ni yuritadi; `cur` — hozirgi paytdagi qoplam. Vaqt $O(n\log n)$ va koordinatalar kattaligiga bog'liq emas.
- Tenglikda tartib: $[l,r)$ — avval $-1$ (`pair` saralash buni o'zi qiladi); $[l,r]$ — avval $+1$ yoki butun sonlarda $(r+1,-1)$.
- Eng kam xonalar soni = eng katta qoplam: kam bo'lolmaydi, chunki shuncha tadbir bir vaqtda o'tadi; yetadi, chunki bo'shagan xona darhol qayta beriladi.

**Qachon kerak?** "Bir vaqtda eng ko'pi bilan nechta…", "nechta xona (kassa, mashina) kerak?", "qancha uzunlik qoplangan?", "har bir nuqtani nechta kesma qoplaydi?" kabi savollarda, ayniqsa koordinatalar $10^9$ gacha bo'lib, massivga sig'masa. Keyingi bo'limda yangi katta mavzu — dinamik dasturlash boshlanadi: katta masala javobini kichik qism masalalar javoblaridan quramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Hodisa | Event | Koordinatadagi o'zgarish: $(t,\delta)$ juftligi. |
| Skanlayn | Sweep line | Hodisalarni koordinata tartibida bitta o'tishda qayta ishlash usuli. |
| Qoplam | Coverage | Nuqtani o'z ichiga olgan kesmalar soni. |
| Yopiq kesma | Closed segment | $[l,r]$: ikkala chet ham kiradi. |
| Tenglikda tartiblash qoidasi | Tie-breaking rule | Teng koordinatali hodisalardan qaysi biri oldin qayta ishlanishi. |
| Kesmalar birlashmasi | Union of segments | Kamida bitta kesma qoplagan nuqtalar to'plami. |
| Koordinatalarni siqish | Coordinate compression | Muhim koordinatalarni tartibini saqlagan holda $0,1,2,\dots$ raqamlarga almashtirish. |

### O'zingizni tekshiring

1. Yarim ochiq $[0,3)$, $[1,4)$, $[3,5)$, $[4,6)$ tadbirlari uchun nechta xona kerak? Teng vaqtda $+1$ ni oldin qo'ygan dastur nima chiqaradi?
2. Xuddi shu sonlar yopiq kesmalar $[l,r]$ bo'lsa, hodisalarni qanday yozasiz va javob nechaga teng?
3. $[-5,-1]$, $[-3,2]$, $[4,4]$, $[6,9]$ kesmalari birlashmasining uzunligi qancha?
4. Oflayn so'rovlar kodida turlarni 0 — so'rov, 1 — boshlanish, 2 — tugash qilib qo'ysak, $[1,3]$, $[3,5]$ kesmalari va $x=3$ uchun nima chiqadi? To'g'ri javob-chi?
5. Nega asosiy kodda `best` ni faqat $+1$ hodisasidan keyin yangilash ham yetarli bo'lardi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 2 ta xona: qoplam hech qachon 3 bo'lmaydi. Noto'g'ri tartibli dastur 3 chiqaradi: 3-daqiqada $[3,5)$ boshlanishi $[0,3)$ tugashidan oldin sanaladi.
2. $(l,+1)$ va $(r+1,-1)$. Javob 3: 3 nuqtada $[0,3]$, $[1,4]$, $[3,5]$ (4 nuqtada ham uchta kesma bor).
3. $[-5,-1]\cup[-3,2]=[-5,2]$ — uzunligi 7; $[4,4]$ — 0; $[6,9]$ — 3. Jami 10.
4. 1 chiqadi: so'rov $[3,5]$ ning boshlanishidan oldin qayta ishlanadi va faqat $[1,3]$ ni ko'radi. To'g'ri javob 2.
5. `cur` faqat $+1$ hodisasida oshadi. $-1$ dan keyingi qiymat undan oldingisidan kichik, oldingisi esa allaqachon `best` da hisobga olingan.

</details>
