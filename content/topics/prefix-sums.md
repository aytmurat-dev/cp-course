---
summary: "Massivning istalgan oralig'idagi yig'indini oldindan tayyorlangan prefiks yig'indilar orqali O(1) da topish."
prerequisites: [brute-force, frequency-array]
---

## Kirish

Do'kon kundalik daromadlarini daftarga yozib boradi. Rahbar so'raydi: "3-kundan 10-kungacha qancha ishladik?" Keyin: "1-kundan 30-kungacha-chi?" Har safar kerakli kunlarni boshidan qo'shib chiqish mumkin. Lekin savollar minglab bo'lsa, bir xil sonlar qayta-qayta qo'shiladi. Bu darsda yig'indilarni bir marta tayyorlab, istalgan oraliq yig'indisini bitta ayirish bilan topishni o'rganasiz.

## Muammo

$n$ ta butun sondan iborat $a_1,a_2,\dots,a_n$ massiv berilgan. Keyin $q$ ta so'rov keladi: har birida $l$ va $r$ beriladi, $a_l+a_{l+1}+\dots+a_r$ yig'indisini chiqarish kerak. Massivning $l$-elementdan $r$-elementgacha bo'lgan uzluksiz qismi **oraliq (range)** deyiladi. So'rovlar davomida massiv o'zgarmaydi.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $n$ ta son, keyingi $q$ ta qatorda $l$ va $r$.
- **Chiqish:** har bir so'rovga alohida qatorda oraliq yig'indisi.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $|a_i|\le10^9$, $1\le l\le r\le n$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
8 3
3 -1 4 1 5 9 -2 6
2 5
1 8
6 7
```

Chiqish:

```text
9
25
7
```

Birinchi so'rov: $-1+4+1+5=9$. Ikkinchisi butun massiv yig'indisi. Uchinchisi: $9+(-2)=7$.

Eng sodda usul — har bir so'rovda $l$ dan $r$ gacha sikl bilan qo'shish. Bitta so'rov $r-l+1$ ta qo'shish oladi, eng yomon holatda $n$ ta. Jami $nq=200\,000\cdot200\,000=40\,000\,000\,000$ ta amal. "Brute force va Big-O" darsidagi baho bo'yicha bu vaqtga sig'maydi.

## G'oya

### Boshidan yig'ib boramiz

Kirishdagi do'konni eslang. Har kuni daftarga faqat o'sha kungi daromadni emas, **shu kungacha jami** qancha ishlanganini ham yozib boramiz:

| Kun | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| O'sha kungi daromad | 3 | −1 | 4 | 1 | 5 |
| Shu kungacha jami | 3 | 2 | 6 | 7 | 12 |

2-kuni do'kon zarar ko'rgan, shuning uchun daromad $-1$. "Shu kungacha jami" qatorini to'ldirish oson: kechagi jamiga bugungi daromadni qo'shamiz. Masalan, 2-kun: $3+(-1)=2$, 4-kun: $6+1=7$.

Endi "2-kundan 5-kungacha qancha ishladik?" degan savolga javob berish uchun qo'shib chiqish shart emas. 5-kungacha jami 12, 1-kungacha jami 3. Farqi $12-3=9$ — bu aynan 2–5-kunlar daromadi: $-1+4+1+5=9$.

Shu "jami" qatorini matematik yozamiz. Massivning birinchi $i$ ta elementi yig'indisini $p_i$ deb belgilaymiz:

$$
p_i=a_1+a_2+\dots+a_i,\qquad p_0=0.
$$

$p_i$ **prefiks yig'indi (prefix sum)** deyiladi. "Prefiks" — massivning boshidan boshlanadigan qismi. $p_0=0$ esa "hech qanday element olinmagan" holatning yig'indisi.

Har bir $p_i$ ni noldan hisoblash shart emas. $p_i$ — bu $p_{i-1}$ ga yana bitta element qo'shilgani:

$$
p_i=p_{i-1}+a_i.
$$

Demak, barcha prefiks yig'indilar bitta sikl bilan, $O(n)$ vaqtda tayyor bo'ladi.

### Oraliq — ikki prefiksning farqi

$p_r$ ichida $a_1$ dan $a_r$ gacha hamma elementlar bor. $p_{l-1}$ ichida esa $a_1$ dan $a_{l-1}$ gacha. Birinchisidan ikkinchisini ayirsak, boshidagi umumiy qism qisqarib ketadi va faqat $a_l$ dan $a_r$ gacha qoladi.

Yuqoridagi misolda $l=2$, $r=5$:

```text
p[5]        = 3 + (-1) + 4 + 1 + 5 = 12
p[1]        = 3                    =  3
p[5] - p[1] =     (-1) + 4 + 1 + 5 =  9
```

Ikkala qatorda ham bor bo'lgan 3 qisqarib ketdi, kerakli to'rtta son qoldi. Umumiy holda:

$$
a_l+a_{l+1}+\dots+a_r=p_r-p_{l-1}.
$$

**Oraliq yig'indisi = o'ng chegaragacha bo'lgan prefiks − chap chegaradan oldingi prefiks.**

> [!NOTE]
> To'xtang va o'ylang: $l=1$ bo'lsa, formula $p_r-p_0$ bo'ladi. Agar $p_0$ katagi bo'lmaganida nima qilishga to'g'ri kelardi?

$l=1$ ni alohida holat sifatida tekshirish kerak bo'lardi. $p_0=0$ qo'shilgani uchun formula hamma so'rovlar uchun bir xil ishlaydi: $p_r-0=p_r$.

### Nega bu to'g'ri?

$p_r$ ni ikki qismga ajratamiz: $(a_1+\dots+a_{l-1})+(a_l+\dots+a_r)$. Birinchi qavs aynan $p_{l-1}$. Shuning uchun $p_r-p_{l-1}$ ikkinchi qavsga, ya'ni so'ralgan oraliq yig'indisiga teng. Manfiy sonlar ham bu mulohazani buzmaydi: biz faqat qo'shish va ayirishdan foydalandik.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;

    // p[i] — birinchi i ta element yig'indisi, p[0] = 0.
    vector<long long> p(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long value;
        cin >> value;
        p[i] = p[i - 1] + value;
    }

    // Har bir so'rov — bitta ayirish.
    for (int i = 0; i < q; i++) {
        int l, r;
        cin >> l >> r;
        cout << p[r] - p[l - 1] << '\n';
    }

    return 0;
}
```

- Massivning o'zini saqlamaymiz: so'rovlarga javob berish uchun prefikslar yetarli.
- `p` massivi $n+1$ uzunlikda: 0-katak $p_0$ uchun, qolganlari $p_1,\dots,p_n$ uchun.
- `long long` ishlatilgan. Yig'indi $2\cdot10^5\cdot10^9=2\cdot10^{14}$ gacha yetishi mumkin, `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi.
- Indekslar 1 dan boshlanadi — shartdagi $l,r$ bilan bir xil. Shunda formulani "tarjima" qilish shart emas.

## Misol

$a=[3,-1,4,1,5,9,-2,6]$ uchun prefikslarni hisoblaymiz:

| $i$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| $a_i$ | — | 3 | −1 | 4 | 1 | 5 | 9 | −2 | 6 |
| $p_i$ | 0 | 3 | 2 | 6 | 7 | 12 | 21 | 19 | 25 |

Har bir $p_i$ chapdagi $p_{i-1}$ va ustidagi $a_i$ yig'indisi: masalan, $p_6=12+9=21$.

Endi so'rovlar:

- $(2,5)$: $p_5-p_1=12-3=9$.
- $(1,8)$: $p_8-p_0=25-0=25$.
- $(6,7)$: $p_7-p_5=19-12=7$.

Uchala javob ham qo'lda qo'shganimiz bilan mos keldi. Oxirgi prefiks $p_8$ har doim butun massiv yig'indisiga teng — bu jadvalni tekshirishning qulay belgisi.

## Murakkablik

Prefikslarni tayyorlash $O(n)$, har bir so'rov $O(1)$. Umumiy vaqt **$O(n+q)$**, qo'shimcha xotira $O(n)$.

Bizning chegaralarda bu taxminan $200\,000$ ta qo'shish va $200\,000$ ta ayirish — oldingi 40 milliard amal bilan solishtirib bo'lmaydi. Xotira: $200\,001$ ta `long long`, ya'ni taxminan 1,6 MB.

Bu usul **oldindan hisoblash (precomputation)** g'oyasining namunasi: bir marta ko'proq ish qilib, keyin har bir so'rovni arzon bajaramiz. Chastota massivi darsida ham xuddi shunday qilgandik.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda massiv `a` (yoki satr `s`) va uning uzunligi `n` allaqachon o'qib olingan deb hisoblaymiz.

### 0 dan boshlanadigan indekslar

Ko'p masalalarda massiv `a[0]`, ..., `a[n-1]` ko'rinishida beriladi. Unda `p[i]` — birinchi $i$ ta element, ya'ni `a[0]` dan `a[i-1]` gacha yig'indi:

```cpp
vector<long long> p(n + 1, 0);
for (int i = 0; i < n; i++) p[i + 1] = p[i] + a[i];

// a[l] + ... + a[r] (ikkala chet ham kiradi):
long long sum = p[r + 1] - p[l];
```

Formula o'zgarmadi: "o'ng chegaragacha" minus "chap chegaradan oldingacha". Faqat indekslar bittaga surildi. Qaysi uslubni tanlasangiz, butun kodda shunga amal qiling.

### Shartga mos elementlarni sanash

"$l$ dan $r$ gacha nechta juft son bor?" Har bir elementni 1 (juft) yoki 0 (toq) ga almashtirib, shu 0/1 lardan prefiks yig'indi tuzamiz. Oraliqdagi birlar yig'indisi — juft sonlar soni:

```cpp
vector<int> even(n + 1, 0);
for (int i = 1; i <= n; i++) even[i] = even[i - 1] + (a[i] % 2 == 0 ? 1 : 0);

// [l, r] dagi juft sonlar soni:
int count = even[r] - even[l - 1];
```

Bu yerda `int` yetadi: sanoq $n$ dan oshmaydi.

### Satrda harf sonini so'rash

"$s$ satrining $l$ dan $r$ gacha qismida nechta `a` harfi bor?" Har bir harf uchun alohida prefiks sanoq tutamiz — bu "Satrlarda chastota" darsidagi 26 ta hisoblagichning prefiks ko'rinishi:

```cpp
// cnt[c][i] — s[0..i-1] dagi c-harflar soni.
vector<vector<int>> cnt(26, vector<int>(n + 1, 0));
for (int i = 0; i < n; i++) {
    for (int c = 0; c < 26; c++) cnt[c][i + 1] = cnt[c][i];
    cnt[s[i] - 'a'][i + 1]++;
}

// s[l..r] dagi ch harfi soni (ch — so'ralgan kichik harf, indekslar 0 dan):
int count = cnt[ch - 'a'][r + 1] - cnt[ch - 'a'][l];
```

Tayyorlash $O(26n)$ vaqt va xotira oladi, har bir so'rov esa baribir $O(1)$.

### Yig'indisi $k$ ga teng oraliqlar soni

"Massivda yig'indisi aynan $k$ ga teng nechta oraliq bor?" Barcha $[l,r]$ juftlarini tekshirish $O(n^2)$ oladi. Prefikslar yordamida tezroq qilamiz.

Oraliq $[l,r]$ yig'indisi $p_r-p_{l-1}$. Bu $k$ ga teng bo'lishi uchun:

$$
p_r-p_{l-1}=k\quad\Longleftrightarrow\quad p_{l-1}=p_r-k.
$$

Demak, o'ng chegara $r$ ni belgilasak, savol shunday bo'ladi: **undan oldingi prefikslar orasida nechtasi $p_r-k$ ga teng?** Bu "Chastota massivi" darsidagi savolning aynan o'zi. Massivdan chapdan o'ngga o'tib, ko'rilgan prefikslar chastotasini yuritamiz:

```cpp
map<long long, int> seen;  // prefiks qiymati -> necha marta uchradi
seen[0] = 1;               // p[0] — bo'sh prefiks
long long prefix = 0, answer = 0;
for (int r = 1; r <= n; r++) {
    prefix += a[r];                       // endi prefix = p[r]
    auto it = seen.find(prefix - k);      // mos p[l-1] lar soni
    if (it != seen.end()) answer += it->second;
    seen[prefix]++;                       // p[r] keyingi r lar uchun
}
```

- `seen[0] = 1` — $l=1$ bo'lgan oraliqlar uchun kerak: ularda $p_{l-1}=p_0=0$.
- Avval qidiramiz, keyin `seen[prefix]++` qilamiz. Aks holda $p_r$ ning o'zi ham hisobga kirib, bo'sh oraliq sanalib qolardi ($k=0$ bo'lganda xato).

$a=[1,2,3]$, $k=3$ uchun kuzatamiz:

| $r$ | $p_r$ | Qidiramiz: $p_r-k$ | Topildi | Topilgan oraliq | `answer` |
|---|---|---|---|---|---|
| 1 | 1 | −2 | 0 marta | — | 0 |
| 2 | 3 | 0 | 1 marta ($p_0$) | $[1,2]$: $1+2$ | 1 |
| 3 | 6 | 3 | 1 marta ($p_2$) | $[3,3]$: $3$ | 2 |

Javob 2. Prefikslar $2\cdot10^{14}$ gacha yetishi mumkinligi uchun chastotani massivda emas, `map` da saqladik. Vaqt $O(n\log n)$.

## Ko'p uchraydigan xatolar

### $l-1$ o'rniga $l$ ni ayirish

$p_r-p_l$ yig'indisida $a_l$ yo'q: u $p_l$ bilan birga ayirilib ketdi. Formulani yozgandan keyin eng kichik holatda tekshiring: $l=r$ bo'lsa, javob aynan $a_l$ chiqishi kerak.

### Yig'indini `int` da saqlash

Har bir element `int` ga sig'sa ham, ularning yig'indisi sig'maydi. Prefiks massivi turini elementlar turiga qarab emas, mumkin bo'lgan eng katta yig'indiga qarab tanlang: $n\cdot\max|a_i|$.

### $p_0$ ni unutish

Massivni $n$ uzunlikda yaratib, `p[0] = a[0]` dan boshlasangiz, $l=1$ (yoki 0-indeksda $l=0$) so'rovi uchun `p[l-1]` mavjud bo'lmagan katakka murojaat qiladi. $n+1$ ta katak va $p_0=0$ — eng xavfsiz yo'l.

### Massiv o'zgarganda eski prefikslardan foydalanish

Prefikslar massivning ma'lum bir holati uchun tuzilgan. $a_i$ o'zgarsa, $p_i,p_{i+1},\dots,p_n$ hammasi eskiradi va ularni qayta hisoblash $O(n)$ oladi.

> [!WARNING]
> So'rovlar orasida massiv tez-tez o'zgaradigan masalalarda prefiks yig'indi sekinlashadi. Oraliqqa birdaniga qo'shish amallari uchun keyingi darsdagi farqlar massivi, aralash so'rovlar uchun esa kursning keyingi qismlaridagi ma'lumot tuzilmalari kerak bo'ladi.

## Xulosa

- $p_i=p_{i-1}+a_i$, $p_0=0$ — prefikslar bitta sikl bilan tayyorlanadi.
- $[l,r]$ oraliq yig'indisi $p_r-p_{l-1}$, har bir so'rov $O(1)$.
- Prefiks massivi $n+1$ uzunlikda va yig'indi sig'adigan turda (ko'pincha `long long`) bo'lsin.
- Elementlarni 0/1 ga almashtirsak, oraliqdagi shartga mos elementlar sonini topamiz.
- Prefikslar chastotasini sanash "yig'indisi $k$ ga teng oraliqlar" kabi masalalarni yechadi.

**Qachon kerak?** Massiv o'zgarmaydi va unga ko'p marta "oraliqdagi yig'indi" yoki "oraliqda nechta …" degan savol beriladi. Keyingi darsda teskari masalani ko'ramiz: oraliqqa son qo'shish amallarini tez bajarish.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Oraliq | Range, subarray | Massivning $l$-elementdan $r$-elementgacha uzluksiz qismi. |
| Prefiks | Prefix | Massivning boshidan boshlanadigan qismi. |
| Prefiks yig'indi | Prefix sum | Birinchi $i$ ta element yig'indisi $p_i$. |
| Oraliq yig'indisi so'rovi | Range sum query | $[l,r]$ oraliqdagi elementlar yig'indisini so'rash. |
| Oldindan hisoblash | Precomputation | So'rovlarni tez bajarish uchun ma'lumotni avvaldan tayyorlab qo'yish. |

### O'zingizni tekshiring

1. $a=[2,7,1,8,2,8]$ uchun prefikslarni yozing. $[3,5]$ oraliq yig'indisini prefikslar orqali toping.
2. Nega $p_0=0$ katagi kerak? U bo'lmasa qaysi so'rovlar alohida tekshiruv talab qiladi?
3. $n=2\cdot10^5$, $|a_i|\le10^9$. Nega prefikslarni `int` da saqlash mumkin emas?
4. Massiv `a[0]..a[n-1]`, `p[i+1] = p[i] + a[i]`. `a[l]` dan `a[r]` gacha (ikkala chet ham kiradi) yig'indi qaysi formula bilan topiladi?
5. Har bir so'rovdan oldin bitta element o'zgarsa, prefiks yig'indi usuli qancha vaqt oladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $p=[0,2,9,10,18,20,28]$. $[3,5]$: $p_5-p_2=20-9=11$ ($1+8+2=11$).
2. $l=1$ so'rovida $p_{l-1}=p_0$ kerak. Usiz $l=1$ ni alohida holat sifatida yozishga to'g'ri keladi.
3. Yig'indi $2\cdot10^{14}$ gacha yetishi mumkin, `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi.
4. `p[r + 1] - p[l]`.
5. Har bir o'zgarishdan keyin prefikslarni qayta hisoblash $O(n)$, jami $O(nq)$ — ya'ni oddiy usuldan yaxshi emas.

</details>
