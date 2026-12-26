---
summary: "Kesmalarni +1 va −1 hodisalarga ajratib, saralab, bir o'tishda qayta ishlash; teng vaqtdagi hodisalar tartibi."
prerequisites: [difference-array, greedy, binary-search]
---

## Kirish

"Greedy algoritmlar" darsida zal mas'uli 7 ta so'rovdan bitta zalga eng ko'pi bilan 4 tasini sig'dirgan edi. Endi direktor boshqacha qaror qildi: hech bir tadbir bekor qilinmaydi, yetmagan xonalar ijaraga olinadi. Nechta xona kerak?

Bu darsda vaqt o'qi bo'ylab chapdan o'ngga yurib, faqat biror narsa o'zgaradigan paytlarda to'xtashni o'rganasiz. Shunda kun necha daqiqa bo'lishining ahamiyati qolmaydi.

## Muammo

$n$ ta tadbir berilgan. $i$-tadbir xonani $[l_i,r_i)$ vaqt oralig'ida band qiladi. Bu — "Greedy algoritmlar" darsidagi yarim ochiq oraliq: $l_i$ kiradi, $r_i$ kirmaydi. Demak, tadbir tugagan paytda o'sha xonada keyingisi boshlanishi mumkin. Bitta xonada bir vaqtda bitta tadbir o'tadi. Hamma tadbirni o'tkazish uchun eng kamida nechta xona kerak?

- **Kirish:** birinchi qatorda $n$, keyingi $n$ ta qatorda $l_i$ va $r_i$.
- **Chiqish:** xonalarning eng kam soni.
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

5-daqiqada $[1,10)$, $[3,6)$ va $[4,7)$ birga o'tadi, demak kamida 3 ta xona kerak. Uchtasi yetadi ham: birinchisida $[1,10)$ va $[10,12)$, ikkinchisida $[2,4)$, $[4,7)$ va $[7,9)$, uchinchisida $[3,6)$ va $[8,11)$.

Bir vaqtda o'tayotgan tadbirlar soni faqat yangi tadbir boshlanganda oshadi. Shuning uchun sodda usul — har bir boshlanish paytida nechta tadbir ketayotganini sanash:

```cpp
int best = 0;
for (int i = 0; i < n; i++) {
    int cnt = 0;
    for (int j = 0; j < n; j++)
        if (l[j] <= l[i] && l[i] < r[j]) cnt++;
    best = max(best, cnt);
}
```

Bu $n^2=4\cdot10^{10}$ ta tekshiruv, 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? 3-daqiqadan 4-daqiqagacha atigi ikki narsa o'zgardi: bitta tadbir tugadi, bittasi boshlandi. Sodda usul esa hamma tadbirni qaytadan sanaydi.

## G'oya

### Vaqt o'qi bo'ylab yuramiz

Tadbirlarni vaqt o'qiga qo'yamiz va chapdan o'ngga tik chiziq suramiz:

![Vaqt o'qida 7 ta tadbir. Tik chiziq 5 da turibdi va 1–10, 3–6, 4–7 tadbirlarini kesib o'tyapti.](/topics/sweep-line/sweep-line-oq.svg)

Sariq chiziq — hozirgi payt, u 5 da turibdi. Ko'k tadbirlar — shu paytda davom etayotganlari, ular 3 ta. Kulranglari tugagan yoki hali boshlanmagan.

Chiziq o'ngga siljiganda bu son faqat ikki holda o'zgaradi. Tadbir boshlansa, 1 ga oshadi. Tugasa, 1 ga kamayadi. Demak, faqat shu paytlarni yozib chiqamiz:

| № | Vaqt | Nima bo'ldi | O'tyapti |
|---|---|---|---|
| 1 | $1$ | $+1$ | $1$ |
| 2 | $2$ | $+1$ | $2$ |
| 3 | $3$ | $+1$ | $3$ |
| 4 | $4$ | $-1$ | $2$ |
| 5 | $4$ | $+1$ | $3$ |
| 6 | $6$ | $-1$ | $2$ |
| 7 | $7$ | $-1$ | $1$ |
| 8 | $7$ | $+1$ | $2$ |

4-daqiqada ikki narsa birga bo'ldi. $[2,4)$ xonani bo'shatdi, keyin $[4,7)$ o'sha xonaga kirdi. Avval tugashni yozdik, chunki shart bo'yicha bo'shagan xonani darhol ishlatish mumkin.

Davomida 8-daqiqada son yana 3 ga chiqadi, keyin 12-daqiqada 0 ga tushadi. Eng kattasi — 3, javob ham 3.

**Tadbirlar soni faqat boshlanish va tugash paytlarida o'zgaradi, shuning uchun $10^9$ daqiqa o'rniga $2n$ ta paytni ko'rish yetadi.**

### Hodisa va skanlayn

"Shu paytda son shunchaga o'zgardi" degan yozuv **hodisa (event)** deyiladi. Bizda u $(t,+1)$ yoki $(t,-1)$ juftligi. O'q bo'ylab suriladigan chiziq va shu usulning o'zi **skanlayn (sweep line)** deb ataladi. Bir paytda o'tayotgan tadbirlar soni — "Farqlar massivi" darsidagi kesmalar qoplami, qisqacha **qoplam (coverage)**.

1. Har bir tadbirdan ikkita hodisa yozamiz: $(l_i,+1)$ va $(r_i,-1)$.
2. Hodisalarni vaqt bo'yicha saralaymiz.
3. `cur = 0` dan boshlab, hodisalarni birma-bir qo'shamiz.
4. `cur` ning eng katta qiymati `best` — javob.

Bu farqlar massiviga o'xshaydi: u yerda ham `d[l]++` va `d[r + 1]--` yozib, keyin yig'ib borgan edik. Bizda $r$ ning o'zi oraliqqa kirmaydi, shuning uchun $-1$ aynan $r$ da turadi. Yana bir farq — faqat o'zgarish bor paytlarni saqlaymiz. $10^9$ ta katak esa 4 GB joy olar edi.

### Bir paytdagi hodisalar

Vaqtlari teng hodisalardan qaysi biri oldin turishini **tenglikda tartiblash qoidasi (tie-breaking rule)** aytadi. U oraliqning o'ng cheti kirish-kirmasligiga bog'liq. Ikkala cheti ham kiradigan $[l,r]$ — **yopiq kesma (closed segment)**.

| Oraliq | Teng vaqtda birinchi |
|---|---|
| $[l,r)$: $r$ da xona bo'sh | tugash, $-1$ |
| $[l,r]$: $r$ da xona hali band | boshlanish, $+1$ |

> [!NOTE]
> To'xtang va o'ylang: namunadagi tadbirlar yopiq bo'lsin, ya'ni xona $r_i$ paytida ham band. Javob o'zgaradimi?

<details>
<summary>Javobni ko'rish</summary>

Ha, 4 bo'ladi. 4-daqiqada $[1,10]$, $[2,4]$, $[3,6]$ va $[4,7]$ — to'rttasi ham xonani band qilib turibdi.

</details>

Bir xil sonlar, lekin shart boshqa bo'lsa, javob ham boshqa. Avval chetlarning ma'nosini aniqlang.

### Nega bu to'g'ri?

Biror paytdagi hamma hodisa qo'shilgach, `cur` — shu paytdagi qoplam. Boshlangan har bir tadbir $+1$ berdi, tugagani esa uni $-1$ bilan qaytarib oldi. Namunada 4-daqiqadan keyin to'rtta $+1$ va bitta $-1$ bor: $4-1=3$.

Xonalar eng katta qoplamdan kam bo'lolmaydi. Shuncha xona yetadi ham. Namunada qoplam 3 dan oshmaydi. Demak, yangi tadbir boshlanayotganda ko'pi bilan 2 ta xona band, uchinchisi bo'sh.

<details>
<summary>To'liq isbot</summary>

$k$ — eng katta qoplam. Hodisalarni tartib bilan ko'ramiz: tadbir boshlansa, istalgan bo'sh xonani beramiz, tugasa, xonani qaytaramiz. Band xonalar soni doim `cur` ga teng. Teng vaqtda avval $-1$ lar keladi, shuning uchun `cur` shu paytdagi haqiqiy qoplamdan oshib ketmaydi va $k$ dan katta bo'lmaydi. Demak, $+1$ dan oldin ko'pi bilan $k-1$ ta xona band va kamida bittasi bo'sh.

</details>

## Amalga oshirish

Jadvaldagi "O'tyapti" ustuni kodda — `cur`. Hodisani `pair` da saqlaymiz: `{vaqt, o'zgarish}`.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<pair<int, int>> ev;  // {vaqt, +1 yoki -1}
    for (int i = 0; i < n; i++) {
        int l, r;
        cin >> l >> r;
        ev.push_back({l, +1});
        ev.push_back({r, -1});
    }

    // Vaqtlar teng bo'lsa, -1 < +1: tugash o'zi oldin turadi.
    sort(ev.begin(), ev.end());

    int cur = 0;   // hozir o'tayotgan tadbirlar
    int best = 0;  // cur ning eng katta qiymati
    for (auto [t, delta] : ev) {
        cur += delta;
        best = max(best, cur);
    }

    cout << best << '\n';
    return 0;
}
```

- `sort` juftliklarni avval vaqt bo'yicha, vaqt teng bo'lsa, ikkinchi son bo'yicha tartiblaydi. $[l,r)$ uchun kerakli tartib shu.
- Yopiq $[l,r]$ va butun vaqtlar bo'lsa, bitta qator o'zgaradi: `ev.push_back({r + 1, -1})`. Xona $r+1$ da bo'shaydi.
- `int` yetadi: vaqtlar faqat solishtiriladi, `cur` esa $n$ dan oshmaydi.

## Misol

Uchta tadbir: $[2,5)$, $[5,8)$, $[5,6)$. 5 da bittasi tugaydi, ikkitasi boshlanadi. Saralangan hodisalar:

| № | $\mathtt{t}$ | $\mathtt{delta}$ | $\mathtt{cur}$ | $\mathtt{best}$ |
|---|---|---|---|---|
| 1 | $2$ | $+1$ | $1$ | $1$ |
| 2 | $5$ | $-1$ | $0$ | $1$ |
| 3 | $5$ | $+1$ | $1$ | $1$ |
| 4 | $5$ | $+1$ | $2$ | $2$ |
| 5 | $6$ | ? | ? | ? |
| 6 | $8$ | ? | ? | ? |

2-qadamda `cur` nolga tushdi: birinchi tadbir tugadi, qolganlari hali yozilmadi. 4-qadamdan keyin 5-daqiqadagi hamma hodisa qo'shildi, qoplam 2.

Oxirgi ikki qatorni o'zingiz to'ldiring. Teng vaqtda $+1$ lar oldin kelsa, dastur nima chiqarar edi?

<details>
<summary>Tekshirish</summary>

5-qadam: `delta = -1`, `cur = 1`, `best = 2`. 6-qadam: `delta = -1`, `cur = 0`, `best = 2`. Javob 2.

$+1$ lar oldin kelsa, 5-daqiqada `cur` $1,2,3$ bo'lib oshadi, keyin 2 ga tushadi. Dastur noto'g'ri 3 ni chiqaradi.

</details>

Hamma tadbir tugagani uchun oxirida `cur` doim 0 bo'ladi. Dasturni tekshirishda shundan foydalaning.

## Murakkablik

$2n$ ta hodisani saralash $O(n\log n)$, bitta o'tish $O(n)$. Umumiy vaqt **$O(n\log n)$**, xotira $O(n)$.

Eng katta cheklovda $4\cdot10^5$ ta hodisa bor, saralash taxminan $7{,}6\cdot10^6$ ta taqqoslash qiladi. Sodda usulda $4\cdot10^{10}$ ta tekshiruv edi. Vaqtlar $10^9$ gacha bo'lishi ishni ko'paytirmaydi: muhimi — hodisalar soni.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kesmalar `seg` da `{l, r}` ko'rinishida o'qilgan.

### Kesmalar birlashmasining uzunligi

"Sonlar o'qida $n$ ta kesma bo'yaldi. Bo'yalgan qismning umumiy uzunligi qancha?"

Kamida bitta kesma qoplagan nuqtalar **kesmalar birlashmasi (union of segments)** deyiladi. Hodisalarni asosiy koddagidek tuzamiz. Qo'shni ikki hodisa orasida `cur` o'zgarmaydi. U musbat bo'lsa, shu bo'lak bo'yalgan:

```cpp
long long total = 0;
int cur = 0;
for (int i = 0; i < (int)ev.size(); i++) {
    if (i > 0 && cur > 0) total += (long long)ev[i].first - ev[i - 1].first;
    cur += ev[i].second;
}
```

$[1,4]$, $[2,6]$, $[8,10]$, $[10,11]$ uchun javob $5+3=8$. Teng vaqtdagi tartib bu yerda muhim emas: ular orasidagi uzunlik 0.

### Nuqtani nechta kesma qoplaydi: oflayn so'rovlar

"$n$ ta yopiq kesma va $q$ ta nuqta berilgan. Har bir nuqta nechta kesma ichida?"

So'rovlarni ham hodisa qilamiz. Teng koordinatada tartib: boshlanish (0), so'rov (1), tugash (2).

> [!NOTE] C++ eslatma: `array<int, 3>`
> Bu — aynan 3 ta sondan iborat massiv. `pair` kabi `sort` da avval birinchi, keyin ikkinchi, keyin uchinchi son bo'yicha solishtiriladi.

```cpp
vector<array<int, 3>> ev;  // {koordinata, tur, so'rov raqami}
for (auto [l, r] : seg) {
    ev.push_back({l, 0, -1});
    ev.push_back({r, 2, -1});
}
for (int j = 0; j < q; j++) ev.push_back({x[j], 1, j});
sort(ev.begin(), ev.end());

vector<int> ans(q);
int cur = 0;
for (auto [p, type, j] : ev) {
    if (type == 0) cur++;
    else if (type == 2) cur--;
    else ans[j] = cur;  // javob so'rovning o'z o'rniga yoziladi
}
```

$[1,3]$, $[2,5]$, $[3,4]$ va 3, 4, 6 nuqtalari uchun javoblar 3, 2, 0.

### Koordinatalarni siqish

"Xonalar masalasini farqlar massivi bilan yeching. Vaqtlar $10^9$ gacha, xotira esa 256 MB."

Bunday massiv xotiraga sig'maydi, shuning uchun avval tayyorgarlik qadami kerak. Uchragan koordinatalarni saralab, tartib raqami bilan almashtiramiz: $5,300,10^9\to0,1,2$. Bu **koordinatalarni siqish (coordinate compression)** deyiladi. `unique` saralangan massivda takrorlarni oxiriga suradi, `erase` ularni o'chiradi. Raqamni "Ikkilik qidiruv asoslari" darsidagi `lower_bound` topadi:

```cpp
vector<int> xs;
for (auto [l, r] : seg) {
    xs.push_back(l);
    xs.push_back(r);
}
sort(xs.begin(), xs.end());
xs.erase(unique(xs.begin(), xs.end()), xs.end());

vector<int> d(xs.size(), 0);  // siqilgan farqlar massivi
for (auto [l, r] : seg) {
    d[lower_bound(xs.begin(), xs.end(), l) - xs.begin()]++;
    d[lower_bound(xs.begin(), xs.end(), r) - xs.begin()]--;
}
```

`d` ning prefiks yig'indilaridan eng kattasi — yana asosiy masala javobi. Namunada 11 ta katak yetadi.

## Ko'p uchraydigan xatolar

### Juftlikni `{delta, t}` tartibida saqlash

`sort` birinchi son bo'yicha tartiblaydi: hamma $-1$ lar boshiga yig'iladi. Namunada 3 o'rniga 0 chiqadi. Tuzatish: vaqt birinchi tursin.

### Yarim ochiq oraliqda $r+1$ yozish

"Farqlar massivi" darsidagi `d[r + 1]--` odat bo'lib qolgan bo'lishi mumkin. Bu yerda u tadbirni uzaytiradi: namunada 3 o'rniga 4 chiqadi. Tuzatish: $r+1$ faqat butun koordinatali yopiq kesmalar uchun.

### Siqishda kerakli koordinatani qo'shmaslik

Kesma $[2,5)$, `xs` da 2 va 5. $x=3$ nuqta so'ralsa, `lower_bound` 5 ning raqamini beradi va 1 o'rniga 0 chiqadi. Tuzatish: so'raladigan hamma koordinatani saralashdan oldin `xs` ga qo'shing.

### Tenglikda tartib shartga mos emas

> [!WARNING]
> Yopiq $[1,4]$ va $[4,7]$ uchun asosiy kod 2 o'rniga 1 chiqaradi: 4 da avval $-1$ keladi. Chetlari ustma-ust tushmagan testlarda esa javob to'g'ri, shuning uchun xato ko'rinmaydi. Tuzatish: "tugagan paytda boshlash mumkin" — $(r,-1)$, "$r$ paytida ham band" — $(r+1,-1)$. Stress-testda vaqtlarni 0 dan 10 gacha oling: teng chetlar ko'p uchraydi.

## Xulosa

- Har bir oraliq ikkita hodisa beradi: $(l,+1)$ va $(r,-1)$.
- Hodisalarni saralab, `cur` ni yuritamiz: u hozirgi qoplamni saqlaydi.
- Eng kam xonalar soni eng katta qoplamga teng.
- Teng vaqtdagi tartib chetlarning ma'nosidan kelib chiqadi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "bir vaqtda eng ko'pi bilan nechta", "nechta xona kerak" | $+1$ va $-1$ hodisalar, eng katta `cur` |
| "qoplangan qismning umumiy uzunligi" | `cur > 0` bo'lgan bo'laklar yig'indisi |
| "har bir nuqta nechta kesma ichida", hammasi oldindan berilgan | so'rovlar ham hodisa |
| massiv kerak, koordinatalar $10^9$ gacha, $n\le2\cdot10^5$ | koordinatalarni siqish |
| sodda usul har paytda hamma kesmani qayta sanaydi | faqat o'zgarishlarni yozing |

**Ishlamaydi:** qaysi tadbirlarni *tanlash* kerakligi so'ralsa. Skanlayn berilgan hamma kesmani sanaydi, tanlov qilmaydi. Bitta zalga eng ko'p tadbir sig'dirish uchun "Greedy algoritmlar" darsidagi usul kerak.

**Adashtirmang:** koordinatalar $10^6$ gacha bo'lsa, oddiy farqlar massivi yetadi va saralash kerak emas.

Keyingi darsda dinamik dasturlashni boshlaymiz: katta masala javobini kichiklarining javobidan quramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Hodisa | Event | Biror koordinatadagi o'zgarish, masalan $(t,+1)$. |
| Skanlayn | Sweep line | Hodisalarni koordinata tartibida bitta o'tishda ko'rib chiqish usuli. |
| Qoplam | Coverage | Nuqtani o'z ichiga olgan kesmalar soni. |
| Yopiq kesma | Closed segment | $[l,r]$: ikkala chet ham kiradi. |
| Tenglikda tartiblash qoidasi | Tie-breaking rule | Teng koordinatali hodisalardan qaysi biri oldin turishi. |
| Kesmalar birlashmasi | Union of segments | Kamida bitta kesma qoplagan nuqtalar to'plami. |
| Koordinatalarni siqish | Coordinate compression | Koordinatalarni tartibini saqlab, 0, 1, 2, … raqamlariga almashtirish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $[0,3)$, $[1,4)$, $[3,5)$, $[4,6)$ uchun nechta xona kerak?
2. Shu sonlar yopiq kesmalar bo'lsa, hodisalar qanday yoziladi va javob nechta?
3. $[-5,-1]$, $[-3,2]$, $[4,4]$, $[6,9]$ birlashmasining uzunligi qancha?
4. Xato qayerda? Oflayn so'rovlarda turlar: 0 — so'rov, 1 — boshlanish, 2 — tugash. $[1,3]$, $[3,5]$ va $x=3$ uchun nima chiqadi?
5. Bu yerda shu usul ishlaydimi? Avtobusga $n$ ta bekatda yo'lovchilar chiqadi va tushadi. Bir vaqtda eng ko'pi bilan nechta yo'lovchi bo'lgan?

<details>
<summary>Javoblarni ko'rish</summary>

1. 2 ta. 3 da va 4 da bittadan tadbir tugab, bittadan boshlanadi.
2. $(l,+1)$ va $(r+1,-1)$. Javob 3: 3 nuqtada $[0,3]$, $[1,4]$ va $[3,5]$ bor.
3. 10. $[-5,2]$ — 7, $[4,4]$ — 0, $[6,9]$ — 3.
4. 1 chiqadi, to'g'risi 2: so'rov $[3,5]$ boshlanishidan oldin javob oldi. Boshlanish so'rovdan oldin tursin.
5. Ishlaydi. Hodisa faqat $\pm1$ bo'lishi shart emas: $k$ kishi chiqsa $+k$, tushsa $-k$.

</details>
