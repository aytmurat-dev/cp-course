---
summary: "Uzluksiz oraliqni ikki chetidan surib, shartga mos eng qisqa yoki eng uzun oraliqni O(n) vaqtda topish."
prerequisites: [two-pointers, prefix-sums, frequency-array]
---

## Kirish

Yuguruvchi har kuni necha kilometr yugurganini daftarga yozib boradi. Murabbiy so'raydi: "Ketma-ket kunlarda jami kamida 7 km yugurgan eng qisqa davring necha kun?" Barcha davrlarni tekshirish mumkin, lekin kunlar yuz minglab bo'lsa, bu juda sekin. "Ikki ko'rsatkich" darsida ikkita indeks saralangan massivning ikki chetidan bir-biriga qarab yurgan edi. Endi ular massivning uzluksiz bo'lagi chegaralari bo'ladi va ikkalasi ham faqat o'ngga yuradi. Bu darsda shu bo'lakni "oyna" kabi surib, uzluksiz oraliqlar haqidagi masalalarni $O(n)$ vaqtda yechishni o'rganasiz.

## Muammo

$n$ ta musbat butun son $a_1,a_2,\dots,a_n$ va $S$ soni berilgan. Yig'indisi kamida $S$ bo'lgan eng qisqa oraliqni toping. "Prefiks yig'indi" darsidagidek, oraliq — massivning $l$-elementdan $r$-elementgacha uzluksiz qismi; uni **qism massiv (subarray)** ham deyishadi. Ya'ni $a_l+a_{l+1}+\dots+a_r\ge S$ bo'lgan $[l,r]$ lar orasida uzunligi $r-l+1$ eng kichigini chiqarish kerak.

- **Kirish:** birinchi qatorda $n$ va $S$, ikkinchi qatorda $n$ ta son.
- **Chiqish:** eng qisqa oraliq uzunligi; bunday oraliq bo'lmasa, $-1$.
- **Cheklovlar:** $1\le n\le2\cdot10^5$, $1\le a_i\le10^9$, $1\le S\le10^{15}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
6 7
2 1 5 2 3 2
```

Chiqish:

```text
2
```

3- va 4-kunlarda $5+2=7$ km yugurilgan. Bitta kunda 7 km yo'q (eng kattasi 5), shuning uchun javob 1 bo'la olmaydi.

Sodda usul — barcha oraliqlarni tekshirish. "Prefiks yig'indi" darsidagi $p_r-p_{l-1}$ formulasi bilan har bir oraliq yig'indisi $O(1)$ da topiladi, lekin oraliqlarning o'zi $n(n+1)/2$ ta. $n=2\cdot10^5$ da bu $20\,000\,100\,000$ ta tekshiruv — vaqtga sig'maydi.

## G'oya

### Oynani surish

Massivning uzluksiz bo'lagini chegaralari $l$ va $r$ bo'lgan **oyna (window)** deb tasavvur qiling. Oynani bir qadam o'ngga surish — o'ngdan bitta elementni kiritish va chapdan bittasini chiqarish. Yangi oyna yig'indisini noldan hisoblash shart emas: kirgan elementni qo'shamiz, chiqqanini ayiramiz.

Masalan, $[2,1,5,2,3,2]$ bo'ylab uzunligi 3 bo'lgan oynani suramiz. Birinchi oyna yig'indisi $2+1+5=8$. Keyingilari: $8-2+2=8$, $8-1+3=10$, $10-5+2=7$. Oyna uzunligi qancha bo'lishidan qat'i nazar, har bir surish ikki amal.

Oynani shunday qadam-baqadam surib, uning yig'indisini yoki boshqa xossasini yangilab borish usuli **sirpanuvchi oyna (sliding window)** deyiladi. Uzunlik qat'iy bo'lsa, oyna shunchaki siljiydi (buni "Variantlar"da ko'ramiz). Bizning masalada esa uzunlikning o'zi so'ralgan, shuning uchun oyna kengayib-torayib yuradi.

### Kengaytirish va qisqartirish

O'ng chetni kunma-kun suramiz va har safar yangi kunni oynaga qo'shamiz. Yig'indi $S$ ga yetishi bilan oyna **yaroqli (valid)** bo'ladi: uning uzunligini javobga yozamiz va chap chetni surib, oynani qisqartirib ko'ramiz — balki qisqaroq yaroqli oyna ham bordir. Yig'indi $S$ dan tushib ketishi bilan qisqartirishni to'xtatamiz va yana o'ng chetni suramiz.

1. $l=1$, $sum=0$, $best=\infty$.
2. Har bir $r=1,2,\dots,n$ uchun:
   - $sum$ ga $a_r$ ni qo'shamiz — oyna o'ngga kengaydi;
   - $sum\ge S$ ekan: $best=\min(best,\,r-l+1)$, keyin $sum$ dan $a_l$ ni ayiramiz va $l$ ni oshiramiz.
3. Oxirida $best=\infty$ bo'lsa, javob $-1$, aks holda $best$.

**O'ng chet oynani kengaytiradi, chap chet qisqartiradi; ikkalasi ham faqat o'ngga yuradi.**

> [!NOTE]
> To'xtang va o'ylang: oynaga yangi element qo'shilganda uning yig'indisi kamayishi mumkinmi? Algoritm shu savolning javobiga qayerda tayanadi?

Bizda kamayishi mumkin emas: hamma $a_i\ge1$, shuning uchun kengaytirish yig'indini oshiradi, qisqartirish esa kamaytiradi. Algoritm buni ikki joyda ishlatadi. Yaroqli oynani o'ngga kengaytirish foydasiz — u yaroqli qoladi, lekin uzunroq bo'ladi. Yaroqsiz oynani chapdan qisqartirish ham foydasiz — yig'indi yana kamayadi. Manfiy sonlar bo'lsa, ikkala tasdiq ham buziladi.

### Nega bu to'g'ri?

"Ikki ko'rsatkich" darsidagidek, hech qanday yaxshi variant o'tkazib yuborilmasligini ko'rsatamiz. Avvalo, algoritm faqat yig'indisi $S$ dan kam bo'lmagan oynalarning uzunligini yozadi. Demak, $best$ haqiqiy javobdan kichik bo'lib qolmaydi.

Endi eng qisqa yaroqli oyna $[i,j]$ bo'lsin. Chap ko'rsatkich $i$ dan o'tishi uchun qaysidir $r$ da $[i,r]$ yaroqli bo'lishi kerak. $r<j$ bo'lishi mumkin emas: unda $[i,r]$ yaroqli va $[i,j]$ dan qisqa bo'lardi. Demak, $r=j$ bo'lganda hali $l\le i$. Elementlar musbat bo'lgani uchun $[l,j]$ ning yig'indisi $[i,j]$ nikidan kam emas, ya'ni $S$ dan kam emas. Shuning uchun ichki sikl $l$ ni $i$ gacha albatta suradi. $l=i$ bo'lganda oyna $[i,j]$ yaroqli va uning uzunligi $j-i+1$ yoziladi. Natijada $best$ aynan eng qisqa uzunlikka teng.

Mantiq "Ikki ko'rsatkich" darsidagi bilan bir xil: har bir surish bir guruh variantni butunlay chiqarib tashlaydi, shuning uchun ko'rsatkichlar orqaga qaytmaydi. U yerda monotonlikni saralanganlik bergan edi, bu yerda — elementlarning musbatligi. Aslida musbat sonlarda prefiks yig'indilar $p_0<p_1<\dots<p_n$ saralangan massiv hosil qiladi va masala $p_r-p_{l-1}\ge S$ bo'lgan eng yaqin juftlikni izlashga aylanadi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long s;
    cin >> n >> s;

    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    int best = n + 1;   // n + 1 — "hali topilmadi" belgisi
    long long sum = 0;  // a[l..r] oyna yig'indisi
    int l = 0;
    for (int r = 0; r < n; r++) {
        sum += a[r];             // oynani o'ngga kengaytiramiz
        while (sum >= s) {       // oyna yaroqli: javobni yozib, qisqartiramiz
            best = min(best, r - l + 1);
            sum -= a[l];
            l++;
        }
    }

    cout << (best == n + 1 ? -1 : best) << '\n';
    return 0;
}
```

- Kodda indekslar 0 dan boshlanadi. Oyna — `a[l]` dan `a[r]` gacha (ikkala chet ham kiradi), `sum` — uning yig'indisi.
- `best` boshida `n + 1`: haqiqiy javob $n$ dan oshmaydi, shuning uchun bu qiymat "hali topilmadi" degani.
- `sum` va `s` — `long long`: yig'indi $2\cdot10^5\cdot10^9=2\cdot10^{14}$ gacha, $S$ esa $10^{15}$ gacha yetadi. `int` esa taxminan $2{,}1\cdot10^9$ gacha sig'adi.
- Bitta `if` emas, `while`: bitta yangi element bir nechta eski elementni ortiqcha qilib qo'yishi mumkin.
- $S\ge1$ bo'lgani uchun `while` eng kechi bilan oyna bo'shaganda to'xtaydi: bo'sh oyna yig'indisi $0<S$.

## Misol

$a=[2,1,5,2,3,2]$, $S=7$. Jadvalda kunlar 1 dan raqamlangan. "Qisqartirish" ustunida yozilgan uzunliklar va chiqarilgan elementlar navbati bilan ko'rsatilgan.

| $r$ | $a_r$ | Kengaygan oyna, yig'indi | Qisqartirish | Keyingi oyna, yig'indi | `best` |
|---|---|---|---|---|---|
| 1 | 2 | $[1,1]$, 2 | yo'q: $2<7$ | $[1,1]$, 2 | $\infty$ |
| 2 | 1 | $[1,2]$, 3 | yo'q: $3<7$ | $[1,2]$, 3 | $\infty$ |
| 3 | 5 | $[1,3]$, 8 | 3 yoziladi, $a_1=2$ chiqadi | $[2,3]$, 6 | 3 |
| 4 | 2 | $[2,4]$, 8 | 3 yoziladi, $a_2=1$ chiqadi; 2 yoziladi, $a_3=5$ chiqadi | $[4,4]$, 2 | 2 |
| 5 | 3 | $[4,5]$, 5 | yo'q: $5<7$ | $[4,5]$, 5 | 2 |
| 6 | 2 | $[4,6]$, 7 | 3 yoziladi, $a_4=2$ chiqadi | $[5,6]$, 5 | 2 |

Javob 2 — $[3,4]$ oyna, ya'ni $5+2$. $r=4$ qatorida bitta yangi element ikkita eski elementni chiqardi: aynan shuning uchun `while` kerak. Butun jarayonda $r$ 6 marta, $l$ 4 marta surildi — jami 10 ta surish, bu $2n=12$ dan kam.

## Murakkablik

Tashqi sikl $n$ marta ishlaydi. Ichki `while` bitta $r$ uchun bir necha marta aylanishi mumkin, lekin har aylanishda $l$ bittaga oshadi, $l$ esa hech qachon kamaymaydi va $n$ dan oshmaydi. "Ikki ko'rsatkich" darsidagi amortizatsiyalangan tahlil bo'yicha, `while` butun dastur davomida jami ko'pi bilan $n$ marta aylanadi. Boshqacha aytganda, har bir element oynaga bir marta kiradi va ko'pi bilan bir marta chiqadi. Vaqt **$O(n)$**.

Bizning chegaralarda bu ko'pi bilan $2\cdot2\cdot10^5=4\cdot10^5$ ta surish — 20 milliard oraliqni tekshirish bilan solishtirib bo'lmaydi. Xotira $O(n)$: $2\cdot10^5$ ta `long long`, taxminan 1,6 MB. Massivni saqlash shart, chunki chiqayotgan `a[l]` ni ayirish uchun uning qiymati kerak.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda massiv `a` (0-indeksli), uning uzunligi `n` va masaladagi boshqa sonlar allaqachon o'qilgan deb hisoblaymiz.

### Uzunligi $k$ ga teng oynalar

"Ketma-ket $k$ kundagi eng katta jami masofa qancha?" Oyna uzunligi qat'iy, shuning uchun har qadamda bitta element kiradi va bitta chiqadi:

```cpp
long long sum = 0, best = LLONG_MIN;
for (int r = 0; r < n; r++) {
    sum += a[r];
    if (r >= k) sum -= a[r - k];            // oynadan chiqqan element
    if (r >= k - 1) best = max(best, sum);  // oyna to'ldi: a[r-k+1..r]
}
```

$[2,1,5,2,3,2]$, $k=3$ uchun oynalar yig'indisi $8,8,10,7$, javob 10. Vaqt $O(n)$, $1\le k\le n$ deb hisoblaymiz.

> [!TIP]
> Qat'iy uzunlikdagi oyna manfiy sonlar bilan ham to'g'ri ishlaydi: biz hech bir oynani tashlab ketmaymiz, barcha $n-k+1$ tasini ko'rib chiqamiz. Musbatlik faqat o'zgaruvchan oynada — qaysi ko'rsatkichni surishni hal qilish uchun kerak.

### Yig'indisi $S$ dan oshmaydigan eng uzun oraliq

Endi eng uzun oraliq kerak (elementlar yana musbat). Yaroqli oynaning ichidagi har qanday oyna ham yaroqli, shuning uchun mantiq teskari: oyna yaroqsiz bo'lsa qisqartiramiz, javobni esa qisqartirishdan **keyin** yangilaymiz:

```cpp
long long sum = 0;
int l = 0, best = 0;
for (int r = 0; r < n; r++) {
    sum += a[r];
    while (sum > s) {  // yaroqsiz: chapdan qisqartiramiz
        sum -= a[l];
        l++;
    }
    best = max(best, r - l + 1);  // r da tugaydigan eng uzun yaroqli oyna
}
```

Shu sikl bilan yig'indisi $S$ dan oshmaydigan **barcha** oraliqlar sonini ham topish mumkin. Har bir $r$ uchun $[l,r],[l+1,r],\dots,[r,r]$ — jami $r-l+1$ ta oraliq yaroqli. `best` qatori o'rniga `cnt += r - l + 1` yozsak kifoya; javob $n(n+1)/2\approx2\cdot10^{10}$ gacha yetgani uchun `cnt` — `long long`.

### Ko'pi bilan $k$ xil qiymat

Ko'pi bilan $k$ ta turli qiymat qatnashgan eng uzun oraliqni topamiz ($0\le a_i\le10^6$, `a` — `vector<int>`). Oyna yig'indisi o'rniga oynadagi turli qiymatlar sonini kuzatamiz. Buning uchun "Chastota massivi" darsidagi `freq` dan foydalanamiz: element kirganda uning chastotasi oshadi, chiqqanda kamayadi.

```cpp
vector<int> freq(1000001, 0);
int distinct = 0, l = 0, best = 0;
for (int r = 0; r < n; r++) {
    freq[a[r]]++;
    if (freq[a[r]] == 1) distinct++;      // yangi qiymat kirdi
    while (distinct > k) {
        freq[a[l]]--;
        if (freq[a[l]] == 0) distinct--;  // qiymat oynadan butunlay chiqdi
        l++;
    }
    best = max(best, r - l + 1);
}
```

Usul ishlaydi, chunki ko'pi bilan $k$ xil qiymatli oynaning ichidagi har qanday oyna ham shu shartni qanoatlantiradi. $[1,2,1,3,3,2,2]$, $k=2$ uchun javob 4: $[3,3,2,2]$. Har bir surish $O(1)$, vaqt $O(n)$, `freq` esa taxminan 4 MB xotira oladi.

## Ko'p uchraydigan xatolar

### `while` o'rniga `if`

`if` bilan har bir yangi elementdan keyin ko'pi bilan bitta element chiqariladi. $a=[1,1,1,10]$, $S=10$ da oxirgi qadamda oyna $[1,4]$ (yig'indi 13) bo'ladi: `if` uzunlik 4 ni yozadi, bitta 1 ni chiqaradi va to'xtaydi. Dastur 4 chiqaradi, to'g'ri javob esa 1 — faqat $[4,4]$.

### Javobni noto'g'ri joyda yangilash

Eng qisqa oyna izlanganda javob `while` **ichida**, element chiqarilishidan **oldin** yangilanadi — aynan shu paytda oyna yaroqli. Eng uzun oyna izlanganda esa `while` dan **keyin**, oyna yana yaroqli bo'lganda. Joylarni almashtirsangiz, yaroqsiz oyna uzunligi yozilib qoladi. Kodni "Misol" bo'limidagi kabi jadval bilan qo'lda tekshirib chiqing.

### Manfiy sonlarda o'zgaruvchan oyna

$a=[-5,3,3]$, $S=6$ uchun asosiy kod $-1$ chiqaradi: oyna yig'indisi $-5$, $-2$, $1$ bo'lib, hech qachon 6 ga yetmaydi va qisqartirish boshlanmaydi. Holbuki $[2,3]$ oraliq yig'indisi $3+3=6$, javob 2. Manfiy elementni chiqarish yig'indini **oshiradi**, algoritm esa buni hisobga olmaydi.

Manfiy sonlar bo'lsa, odatda $p_r-p_{l-1}$ formulasiga qaytiladi. Masalan, yig'indisi aynan $k$ ga teng oraliqlar soni "Prefiks yig'indi" darsidagi prefikslar chastotasi usuli bilan istalgan ishorali sonlarda topiladi. Eng qisqa yoki eng uzun oraliq izlash uchun esa prefikslar ustida qo'shimcha vositalar kerak bo'ladi.

> [!WARNING]
> O'zgaruvchan oynani yozishdan oldin cheklovlarga qarang: elementlar musbat (yoki hech bo'lmaganda manfiy emas) ekani kafolatlanganmi? $|a_i|\le10^9$ kabi cheklov — sirpanuvchi oyna emas, boshqa usul kerakligi haqidagi signal.

### Yig'indini `int` da saqlash

Har bir element `int` ga sig'adi, lekin oyna yig'indisi $2\cdot10^{14}$ gacha yetadi va $S$ ning o'zi $10^{15}$ gacha. `sum` va `s` ni `long long` da saqlang, aks holda taqqoslash to'lib ketgan qiymat bilan bajariladi.

## Xulosa

- Oyna — uzluksiz oraliq $[l,r]$. Surishda kirgan elementni qo'shamiz, chiqqanini ayiramiz: har bir surish $O(1)$.
- Qat'iy uzunlikdagi oyna har qanday sonlar bilan ishlaydi; o'zgaruvchan oyna esa monotonlikka tayanadi.
- Eng qisqa oyna ($sum\ge S$): kengaytiramiz, yaroqli ekan javobni yozib qisqartiramiz. Eng uzun oyna ($sum\le S$): yaroqsiz ekan qisqartiramiz, keyin javobni yozamiz.
- $l$ va $r$ faqat o'ngga yuradi, jami surishlar $2n$ dan oshmaydi — vaqt $O(n)$.
- Manfiy sonlarda o'zgaruvchan oyna noto'g'ri ishlaydi; prefiks yig'indiga asoslangan usullar kerak.

**Qachon kerak?** Masala "eng qisqa yoki eng uzun uzluksiz oraliq", "ketma-ket $k$ ta element", "ko'pi bilan $k$ xil qiymat" haqida so'rasa va oynani kengaytirish shartni faqat bir tomonga o'zgartirsa. Keyingi bo'limda saralangan massivda tez qidirishning yana bir kuchli usuli — ikkilik qidiruvni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Qism massiv | Subarray | Massivning uzluksiz qismi, ya'ni oraliq. |
| Oyna | Window | Chegaralari $l$ va $r$ bo'lgan, massiv bo'ylab suriladigan oraliq. |
| Sirpanuvchi oyna | Sliding window | Oynani surib, uning yig'indisi yoki boshqa xossasini har qadamda $O(1)$ da yangilash usuli. |
| Yaroqli oyna | Valid window | Masala shartini qanoatlantiradigan oyna. |

### O'zingizni tekshiring

1. $a=[3,1,4,1,5,9]$, $S=10$ uchun asosiy algoritm qanday javob beradi? Qaysi oyna?
2. $a=[4,2,1,3,5]$, $S=6$ uchun yig'indisi $S$ dan oshmaydigan eng uzun oraliq uzunligini va shunday oraliqlar sonini toping.
3. Asosiy algoritmda nega chap ko'rsatkichni orqaga qaytarish hech qachon kerak bo'lmaydi?
4. Qat'iy uzunlikdagi oyna manfiy sonlarda ishlaydi, o'zgaruvchan oyna esa yo'q. Farq nimada?
5. $n=2\cdot10^5$ bo'lsa, asosiy kodda `l++` va `r++` jami necha martadan ko'p bajarilmaydi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 2: oyna $[5,6]$, ya'ni $5+9=14$. Bitta elementli oyna yetmaydi, chunki eng kattasi $9<10$.
2. Eng uzuni 3: $[2,4]$, ya'ni $2+1+3=6$. Oraliqlar soni 9: $r=1,2,\dots,5$ uchun $r-l+1$ qiymatlari $1,2,2,3,1$. Masalan, $r=5$ da $l=5$, chunki $3+5=8>6$.
3. Chap ko'rsatkich $l$ dan o'tishi uchun $l$ dan boshlanadigan yaroqli oyna topilgan bo'ladi, keyingi oynalar esa undan faqat uzunroq. $l$ dan boshlanadigan eng yaxshi oyna allaqachon yozilgan.
4. Qat'iy oynada hech narsa tashlab ketilmaydi — barcha $n-k+1$ oyna ko'riladi. O'zgaruvchan oyna esa "kengaytirish yig'indini oshiradi" degan xossaga tayanib oynalarni tashlab ketadi; manfiy sonda bu xossa buziladi, masalan $[-5,3,3]$, $S=6$.
5. Har biri $n$ martadan ko'p emas, jami $4\cdot10^5$.

</details>
