---
summary: "Oraliqdagi barcha elementlarga son qo'shishni ikki katakka yozib qo'yish va natijani oxirida bir o'tishda tiklash."
prerequisites: [prefix-sums]
---

## Kirish

Musobaqada 6 o'quvchi qatnashyapti, hammada 0 ball. Hakam birin-ketin e'lon qiladi: "2-dan 4-gacha bo'lganlarga 3 ball qo'shilsin", "1-dan 3-gacha bo'lganlardan 1 ball olinsin". Ballar faqat musobaqa oxirida kerak. Har bir e'londa hamma kerakli ballni o'zgartirib chiqish mumkin, lekin e'lonlar minglab bo'lsa, bu juda uzoq ish.

Bu darsda har bir e'lonni ikkita katakka yozib qo'yib, yakuniy ballarni oxirida bir o'tishda hisoblashni o'rganasiz.

## Muammo

$n$ ta butun sondan iborat $a_1,a_2,\dots,a_n$ massiv berilgan. Keyin $q$ ta amal keladi. Har birida $l$, $r$ va $x$ beriladi: $a_l,a_{l+1},\dots,a_r$ elementlarning har biriga $x$ qo'shiladi. Bunday amal **oraliqqa qo'shish (range update)** deyiladi. Hamma amaldan keyingi massivni chiqarish kerak.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $n$ ta son, keyingi $q$ ta qatorda $l$, $r$, $x$.
- **Chiqish:** bitta qatorda yakuniy massivning $n$ ta elementi.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $|a_i|,|x|\le10^9$, $1\le l\le r\le n$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 3
0 0 0 0 0 0
2 4 3
3 6 2
1 3 -1
```

Chiqish:

```text
-1 2 4 5 2 2
```

3-element uchala amalga ham tushadi: $3+2-1=4$. 6-element faqat ikkinchisiga tushadi, shuning uchun 2.

Eng sodda usul — har bir amalni sikl bilan bajarish:

```cpp
for (int i = l; i <= r; i++) a[i] += x;
```

Eng yomon holatda har bir amal butun massivga tegishli. Unda jami $nq=200\,000\cdot200\,000=4\cdot10^{10}$ ta qo'shish bo'ladi. Bu 2 soniyaga sig'maydi.

Vaqt qayerga ketyapti? Bitta amal oraliqdagi hamma elementga *bir xil* $x$ ni qo'shadi. Sodda usul esa shu bitta sonni har bir elementga alohida yozib chiqadi.

## G'oya

### Faqat o'zgarish joyini yozamiz

Ballarni hozircha o'zgartirmaymiz, hakam daftariga qisqa belgi qo'yamiz. "2-dan 4-gacha 3 ball" e'loni ikki belgiga aylanadi:

- 2-o'quvchidan boshlab hammaga $+3$;
- 5-o'quvchidan boshlab hammaga $-3$, chunki u yerda qo'shish tugagan.

Uchala e'lonni shunday yozamiz. Bo'sh katak — belgi yo'q:

| № | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ | $7$ |
|---|---|---|---|---|---|---|---|
| 1 | | $3$ | | | $-3$ | | |
| 2 | | | $2$ | | | | $-2$ |
| 3 | $-1$ | | | $1$ | | | |
| $\text{Jami}$ | $-1$ | $3$ | $2$ | $1$ | $-3$ | $0$ | $-2$ |

1. Boshi 2, oxiri 4: belgilar 2- va 5-kataklarda.
2. Boshi 3, oxiri 6: belgilar 3- va 7-kataklarda.
3. Bu safar ball olinadi. 1-katakka $-1$, 4-katakka esa uni qaytaradigan $1$ yoziladi.

Har bir e'lon, u necha kishiga tegishli bo'lmasin, ikkita belgi bo'ldi. "Jami" qatori — ustundagi belgilar yig'indisi.

Endi ballarni topamiz. Belgi "shu yerdan boshlab hammaga" degani. Demak, chapdan o'ngga yurib, uchragan belgilarni qo'shib boramiz:

| O'rin | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ |
|---|---|---|---|---|---|---|
| Belgi | $-1$ | $3$ | $2$ | $1$ | $-3$ | $0$ |
| Ball | $-1$ | $2$ | $4$ | $5$ | $2$ | $2$ |

1-o'quvchida $-1$. 2-o'quvchida $-1+3=2$, 3-o'quvchida $2+2=4$. 5-o'quvchida ball $5$ dan $2$ ga tushdi: birinchi e'lon unga tegishli emas. Natija namunadagi javobning o'zi.

**Oraliqqa $x$ qo'shilsa, faqat ikki joyda o'zgarish bor: oraliq boshida $x$ ga ko'tarilish, oraliqdan keyin $x$ ga tushish.**

### Farqlar massivi

"Belgi" qatori aslida qo'shni ballar farqi. 5-o'quvchida $2-5=-3$, 6-o'quvchida $2-2=0$. Qo'shni elementlar farqini saqlaydigan bunday massiv **farqlar massivi (difference array)** deyiladi:

$$
d_i=a_i-a_{i-1},\qquad a_0=0
$$

Boshlang'ich massiv nollardan iborat bo'lmasa ham shu formula ishlaydi. Masalan, $a=[4,4,7]$ uchun $d=[4,0,3]$.

1. Boshlang'ich massivdan $d$ ni tuzamiz.
2. Har bir $(l,r,x)$ amalda $d_l$ ga $x$ ni qo'shamiz, $d_{r+1}$ dan $x$ ni ayiramiz.
3. Hamma amaldan keyin $d$ ni boshidan qo'shib boramiz: $a_i=d_1+d_2+\dots+d_i$.

Uchinchi qadam sizga tanish: yakuniy $a$ — bu $d$ ning prefiks yig'indisi. Masalan, $a_3=-1+3+2=4$.

> [!NOTE]
> To'xtang va o'ylang: ikkinchi e'lon 7-katakka $-2$ yozdi, lekin 7-o'quvchi yo'q. Shu belgini yozmasak, javob o'zgaradimi?

<details>
<summary>Javobni ko'rish</summary>

O'zgarmaydi: ballarni 1-dan 6-gacha hisoblaymiz, 7-katakka yetib bormaymiz. Lekin yozmaslik uchun har safar `r < n` ni tekshirish kerak. Bitta ortiqcha katak ajratish qulayroq.

</details>

Kodda $d_{n+1}$ uchun ham joy ajratamiz, shunda hamma amal bir xil bajariladi.

### Nega bu to'g'ri?

Bitta $(l,r,x)$ amaldan keyin $d_1+\dots+d_i$ yig'indisi qanday o'zgarishini ko'ramiz:

- $i<l$: ikkala belgi ham hali uchramagan, yig'indi o'zgarmaydi;
- $l\le i\le r$: faqat $+x$ uchragan, yig'indi $x$ ga oshadi;
- $i>r$: $+x$ ham, $-x$ ham uchragan, ular bir-birini yo'q qiladi.

Bu aynan "oraliqqa $x$ qo'shish" degani. Demak, har bir amaldan keyin $d$ ning prefiks yig'indisi haqiqiy massivga teng bo'lib qoladi.

## Amalga oshirish

Hakam daftaridagi "Jami" qatori kodda — `d` massivi, yurib borayotgandagi ball esa — `current`. `prev` — oldingi element, u $d_i=a_i-a_{i-1}$ uchun kerak.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;

    // d[n + 1] — r = n bo'lganda yoziladigan zaxira katak.
    vector<long long> d(n + 2, 0);
    long long prev = 0;
    for (int i = 1; i <= n; i++) {
        long long value;
        cin >> value;
        d[i] = value - prev;
        prev = value;
    }

    // Har bir amal — ikki katak.
    for (int i = 0; i < q; i++) {
        int l, r;
        long long x;
        cin >> l >> r >> x;
        d[l] += x;
        d[r + 1] -= x;
    }

    // Prefiks yig'indi yakuniy qiymatlarni beradi.
    long long current = 0;
    for (int i = 1; i <= n; i++) {
        current += d[i];
        cout << current << ' ';
    }
    cout << '\n';

    return 0;
}
```

- `d` da $n+2$ ta katak bor: indekslar 0 dan $n+1$ gacha. 0-katak ishlatilmaydi.
- `long long` shart. Bitta elementga $2\cdot10^5$ marta $10^9$ qo'shilsa, u taxminan $2\cdot10^{14}$ ga yetadi.
- Yakuniy massivni saqlamaymiz: `current` ni hisoblab, darhol chiqaramiz.

## Misol

Endi $n=4$, $a=[5,5,8,2]$ bo'lsin: boshlang'ich qiymatlar nol emas. Uchta amal keladi: $(2,4,-2)$, $(3,3,4)$ va $(1,4,1)$. Jadvalda `d` ning har bir amaldan keyingi holati turibdi, 0-qator — hali amal bajarilmagan payt:

| № | $\mathtt{d[1]}$ | $\mathtt{d[2]}$ | $\mathtt{d[3]}$ | $\mathtt{d[4]}$ | $\mathtt{d[5]}$ |
|---|---|---|---|---|---|
| 0 | $5$ | $0$ | $3$ | $-6$ | $0$ |
| 1 | $5$ | $-2$ | $3$ | $-6$ | $2$ |
| 2 | $5$ | $-2$ | $7$ | $-10$ | $2$ |
| 3 | ? | ? | ? | ? | ? |

Ikkinchi amalda $l=r=3$. Oraliqda bitta element bor, lekin baribir ikki katak o'zgaradi: `d[3]` va `d[4]`. Birinchi amalda esa $r=n$, shuning uchun zaxira katak `d[5]` ishlatildi.

Uchinchi amalni o'zingiz bajaring. Keyin yakuniy massivni hisoblang:

| `i` | `d[i]` | `current` | Harakat |
|---|---|---|---|
| 1 | $6$ | $6$ | $0+6$ |
| 2 | $-2$ | $4$ | $6+(-2)$ |
| 3 | $7$ | ? | ? |
| 4 | $-10$ | ? | ? |

<details>
<summary>Tekshirish</summary>

Uchinchi amal `d[1]` ni 6 ga, `d[5]` ni 1 ga o'zgartiradi: `d` = $6,-2,7,-10,1$.

`current` 3-qatorda $4+7=11$, 4-qatorda $11-10=1$. Yakuniy massiv: $6,4,11,1$. Qo'lda tekshiramiz: $a_3=8-2+4+1=11$.

</details>

## Murakkablik

`d` ni tuzish — $n$ ta ayirish. Har bir amal 2 ta katakni o'zgartiradi. Oxirgi o'tish — yana $n$ ta qo'shish. Umumiy vaqt **$O(n+q)$**, xotira $O(n)$.

Eng katta cheklovda bu $2n+2q=8\cdot10^5$ ta amal. Sodda usulda $4\cdot10^{10}$ ta edi — 50 000 baravar ko'p.

Prefiks yig'indi va farqlar massivi bir-biriga teskari ishlaydi:

| Usul | Tez, $O(1)$ | Sekin, $O(n)$ |
|---|---|---|
| Prefiks yig'indi | oraliq yig'indisini so'rash | elementni o'zgartirish |
| Farqlar massivi | oraliqqa qo'shish | elementni so'rash |

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `n`, `q` va massiv `a` (1 dan indekslangan) allaqachon o'qilgan.

### Kesmalar qoplamini sanash

"Sonlar o'qida $q$ ta $[l,r]$ kesma bor. $1,2,\dots,n$ nuqtalarning har birini nechta kesma qoplaydi?"

Nuqtani o'z ichiga olgan kesmalar soni **kesmalar qoplami (interval coverage)** deyiladi. Har bir kesma o'z nuqtalariga 1 qo'shadi, ya'ni bu $x=1$ bo'lgan oraliqqa qo'shish:

```cpp
vector<int> d(n + 2, 0);
for (int i = 0; i < q; i++) {
    int l, r;
    cin >> l >> r;
    d[l]++;
    d[r + 1]--;
}
int cover = 0;
for (int i = 1; i <= n; i++) {
    cover += d[i];  // i nuqtani qoplagan kesmalar soni
}
```

Qoplam $q$ dan oshmaydi, shuning uchun `int` yetadi. "Eng ko'p kesma qoplagan nuqta" uchun `cover` ning eng kattasini olamiz.

### Avval amallar, keyin oraliq so'rovlari

"Avval $q$ ta oraliqqa qo'shish bajariladi. Keyin yakuniy massivda $l$ dan $r$ gacha yig'indi ko'p marta so'raladi."

Farqlar massivi bilan yakuniy `a` ni tiklaymiz. Keyin undan prefiks yig'indi `p` tuzamiz:

```cpp
for (int i = 1; i <= n; i++) {
    a[i] = a[i - 1] + d[i];  // a[0] = 0
    p[i] = p[i - 1] + a[i];
}
// Javob: p[r] - p[l - 1]
```

### Har bir o'rin necha marta ishlatiladi?

"$q$ ta oraliq yig'indisi so'raladi. Elementlarni shunday joylashtiringki, javoblar yig'indisi eng katta bo'lsin."

Bir o'rin nechta so'rovga tushsa, undagi son umumiy yig'indiga shuncha marta kiradi. Bu sonlar — kesmalar qoplami. Ularni `cnt` ga yozib, ikkala massivni saralaymiz. Eng ko'p ishlatiladigan o'ringa eng katta son tushadi:

```cpp
sort(cnt.begin(), cnt.end());  // cnt va a bu yerda 0 dan indekslangan
sort(a.begin(), a.end());
long long total = 0;
for (int i = 0; i < n; i++) total += a[i] * cnt[i];
```

Bu yerda farqlar massivi — yechimning faqat birinchi qadami. $a$ — `vector<long long>`.

## Ko'p uchraydigan xatolar

### `d[r + 1]` o'rniga `d[r]`

`d[r] -= x` yozilsa, $a_r$ ga $x$ qo'shilmay qoladi. Qarshi misol: $a=[0]$, amal $(1,1,5)$ — 5 o'rniga 0 chiqadi. Tuzatish: qo'shish $r$ dan *keyin* tugaydi, demak `d[r + 1]`.

### Massivni $n+1$ ta katakli qilish

$r=n$ bo'lganda `d[n + 1]` massivdan tashqariga yoziladi. Dastur to'xtab qolishi yoki boshqa ma'lumotni buzishi mumkin. $n=1$, amal $(1,1,5)$ da ham shunday bo'ladi. Tuzatish: `d(n + 2, 0)`.

### Oxirida prefiks yig'indini unutish

`d[i]` — element emas, farq. $a=[0,0,0,0]$, amal $(2,3,5)$ dan keyin `d` ni chiqarsak, `0 5 0 -5` bo'ladi. To'g'ri javob — `0 5 5 0`. Tuzatish: `current` ni yig'ib borib, uni chiqaring.

### Boshlang'ich massivni unutish

> [!WARNING]
> `d` nollardan boshlansa, $a$ ning o'zi yo'qoladi. Namunada $a$ nollardan iborat, shuning uchun xato ko'rinmaydi. Qarshi misol: $a=[7]$, amal $(1,1,1)$ — 8 o'rniga 1 chiqadi. Tuzatish: `d[i] = value - prev`.

## Xulosa

- Farqlar massivi qo'shni elementlar farqini saqlaydi: $d_i=a_i-a_{i-1}$.
- $[l,r]$ oraliqqa $x$ qo'shish — `d[l] += x` va `d[r + 1] -= x`.
- Yakuniy massiv — `d` ning prefiks yig'indisi, u oxirida bir marta hisoblanadi.
- `d` da $n+2$ ta katak bo'lsin, turi eng katta natijaga sig'sin.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "$l$ dan $r$ gacha hammasiga $x$ qo'shing", natija faqat oxirida kerak | farqlar massivi |
| "har bir nuqtani nechta kesma qoplaydi" | har bir kesma uchun $+1$ va $-1$ |
| avval faqat o'zgartirishlar, keyin faqat yig'indi so'rovlari | farqlar massivi, keyin prefiks yig'indi |
| "elementlarni qulay joylashtiring", so'rovlar oldindan ma'lum | avval har bir o'rin necha marta ishlatilishini sanang |
| $n,q\le2\cdot10^5$, ichki sikl $l$ dan $r$ gacha bir xil son qo'shadi | ichki siklni ikki katakka almashtiring |

Amallarning hammasini avval yig'ib, natijani keyin birdaniga hisoblash **oflayn ishlov berish (offline processing)** deyiladi. Farqlar massivi aynan shunday ishlaydi.

**Ishlamaydi:** amallar orasida element qiymati so'ralsa. Har bir so'rov uchun `d` ni boshidan qo'shish kerak, bu yana $O(nq)$. Aralash amal va so'rovlar uchun kursning keyingi qismlaridagi ma'lumot tuzilmalari kerak.

**Adashtirmang:** massiv o'zgarmay, oraliq yig'indisi so'ralsa — prefiks yig'indi. Oraliq o'zgartirilib, elementlar oxirida so'ralsa — farqlar massivi.

Keyingi darsda prefiks yig'indini jadvalga, ya'ni ikki o'lchamga olib o'tamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Farqlar massivi | Difference array | Qo'shni elementlar farqi $d_i=a_i-a_{i-1}$ ni saqlaydigan massiv. |
| Oraliqqa qo'shish | Range update | $[l,r]$ dagi hamma elementga bir xil $x$ ni qo'shish. |
| Kesmalar qoplami | Interval coverage | Nuqtani o'z ichiga olgan kesmalar soni. |
| Oflayn ishlov berish | Offline processing | Avval hamma amalni yig'ib, natijani keyin birdaniga hisoblash. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $n=5$, massiv nollardan iborat, amallar $(1,5,2)$ va $(2,3,4)$. $d_1,\dots,d_6$ va yakuniy massivni yozing.
2. Xato qayerda? Kesmalar qoplamini sanashda `d[l]++` va `d[r]--` yozilgan. $[2,2]$ kesma uchun nima chiqadi?
3. Bu yerda shu usul ishlaydimi? $10^5$ ta "oraliqqa qo'sh" amali orasida $10^5$ ta "$i$-elementni ayt" so'rovi aralash keladi, $n=2\cdot10^5$.
4. Sonlar o'qida $[1,3]$, $[2,5]$, $[3,4]$ kesmalari bor. Qaysi nuqtani eng ko'p kesma qoplaydi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $d=[2,4,0,-4,0,-2]$, yakuniy massiv $[2,6,6,2,2]$.
2. `d[2]` ga avval 1 qo'shiladi, keyin 1 ayiriladi. Kesma izsiz yo'qoladi: 2-nuqtada 1 o'rniga 0 chiqadi. To'g'risi: `d[r + 1]--`.
3. Yo'q. Har bir so'rovda `d` ni boshidan $i$ gacha qo'shish kerak: eng yomon holatda $10^5\cdot2\cdot10^5=2\cdot10^{10}$ ta amal.
4. 3-nuqtani: uchala kesma ham uni qoplaydi.

</details>
