---
summary: "Jadvalning istalgan to'g'ri to'rtburchagidagi yig'indini ikki o'lchamli prefiks yig'indi va kiritish-chiqarish formulasi bilan O(1) da topish."
prerequisites: [prefix-sums, difference-array]
---

## Kirish

Fermer yerini $n\times m$ katakli jadvalga bo'lgan: har bir katakda shu yerdan olingan hosil yozilgan. Xaridor so'raydi: "3–5-qatorlar va 2–7-ustunlar kesishgan to'rtburchakdan qancha hosil olinadi?" Keyin boshqa to'rtburchak, keyin yana boshqasi. "Prefiks yig'indi" darsida qatordagi oraliq yig'indisini bitta ayirish bilan topgan edik. Bu darsda xuddi shu g'oyani jadvalga olib o'tamiz: istalgan to'rtburchak yig'indisi to'rtta tayyor sondan hisoblanadi.

## Muammo

$n$ qator va $m$ ustundan iborat $a$ jadval berilgan, $a_{i,j}$ — $i$-qator, $j$-ustundagi son. Keyin $q$ ta so'rov keladi: har birida $x_1,y_1,x_2,y_2$ beriladi. $x_1$-qatordan $x_2$-qatorgacha va $y_1$-ustundan $y_2$-ustungacha bo'lgan **to'g'ri to'rtburchak (rectangle)** ichidagi barcha sonlar yig'indisini chiqarish kerak. Jadval so'rovlar davomida o'zgarmaydi.

- **Kirish:** birinchi qatorda $n$, $m$, $q$; keyingi $n$ ta qatorda $m$ tadan son; keyingi $q$ ta qatorda $x_1,y_1,x_2,y_2$.
- **Chiqish:** har bir so'rovga alohida qatorda to'rtburchak yig'indisi.
- **Cheklovlar:** $1\le n,m\le1000$, $1\le q\le2\cdot10^5$, $|a_{i,j}|\le10^9$, $1\le x_1\le x_2\le n$, $1\le y_1\le y_2\le m$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
3 4 3
1 2 3 4
5 6 7 8
9 10 11 12
2 2 3 3
1 1 3 4
2 4 3 4
```

Chiqish:

```text
34
78
20
```

Birinchi so'rov: $6+7+10+11=34$. Ikkinchisi — butun jadval. Uchinchisi — oxirgi ustunning pastki ikki katagi: $8+12=20$.

Eng sodda usul — har bir so'rovda to'rtburchakning barcha kataklarini qo'shish. Bitta so'rov eng yomon holatda $nm=10^6$ ta qo'shish, jami $2\cdot10^{11}$ ta. Har bir qatorga alohida 1D prefiks yig'indi qursak ham, bitta so'rov $x_2-x_1+1$ ta, ya'ni $10^3$ gacha ayirish oladi — jami $2\cdot10^8$. Biz har bir so'rovni o'zgarmas sondagi amal bilan bajarmoqchimiz.

## G'oya

### Burchakdan boshlanadigan to'rtburchaklar

1D da $p_i$ — boshidan $i$-elementgacha yig'indi edi. 2D da $P_{i,j}$ — **chap yuqori burchakdan $(i,j)$ katakkacha** bo'lgan to'rtburchak yig'indisi:

$$
P_{i,j}=\sum_{r=1}^{i}\sum_{c=1}^{j}a_{r,c},\qquad P_{0,j}=P_{i,0}=0.
$$

$P$ jadvali **ikki o'lchamli prefiks yig'indi (2D prefix sum)** deyiladi. 0-qator va 0-ustundagi nollar 1D dagi $p_0=0$ ning vazifasini bajaradi.

### $P$ ni qanday to'ldiramiz?

$P_{i,j}$ to'rtburchagini uch qismdan yig'amiz: yuqoridagi $P_{i-1,j}$, chapdagi $P_{i,j-1}$ va $a_{i,j}$ katagining o'zi. Lekin yuqori va chap to'rtburchaklar $P_{i-1,j-1}$ qismida ustma-ust tushadi — u ikki marta qo'shiladi. Shuning uchun uni bir marta ayiramiz:

```text
        j-1  j
     ┌──────┬───┐
     │  A   │ B │   A = P[i-1][j-1]
 i-1 │      │   │   A + B = P[i-1][j]
     ├──────┼───┤   A + C = P[i][j-1]
  i  │  C   │ a │   a = a[i][j]
     └──────┴───┘
```

$$
P_{i,j}=a_{i,j}+P_{i-1,j}+P_{i,j-1}-P_{i-1,j-1}.
$$

Rasmda: $(A+B)+(A+C)+a-A=A+B+C+a$ — aynan kerakli to'rtburchak. Bu "ikki marta sanalganini bir marta ayir" qoidasi **kiritish-chiqarish (inclusion–exclusion)** deyiladi.

### To'rtburchak yig'indisi — to'rtta son

Endi $(x_1,y_1)$–$(x_2,y_2)$ to'rtburchagini topamiz. $P_{x_2,y_2}$ dan keraksiz qismlarni olib tashlaymiz:

```text
              y1-1 │ y1 ... y2
           ┌───────┼──────────┐
    x1-1   │   D   │    U     │   D = P[x1-1][y1-1]
           ├───────┼──────────┤   D + U = P[x1-1][y2]
 x1 ... x2 │   L   │  KERAK   │   D + L = P[x2][y1-1]
           └───────┴──────────┘
```

- Yuqoridagi qatorlar ($D+U$) ni ayiramiz: $-P_{x_1-1,y_2}$.
- Chapdagi ustunlar ($D+L$) ni ayiramiz: $-P_{x_2,y_1-1}$.
- Burchakdagi $D$ ikki marta ayirildi — bir marta qaytaramiz: $+P_{x_1-1,y_1-1}$.

$$
S=P_{x_2,y_2}-P_{x_1-1,y_2}-P_{x_2,y_1-1}+P_{x_1-1,y_1-1}.
$$

**Katta burchakdan yuqori va chap bo'laklarni ayir, ikki marta ayirilgan burchakni qaytar.**

> [!NOTE]
> To'xtang va o'ylang: $x_1=1$ va $y_1=1$ bo'lsa, formulaning qaysi hadlari nolga aylanadi?

Uchala ayiriladigan va qo'shiladigan had ham 0-qator yoki 0-ustunga tushadi, ular esa nol. Natija $P_{x_2,y_2}$ — burchakdan boshlangan to'rtburchakning o'zi. 0-qator va 0-ustun aynan shu uchun kerak.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m, q;
    cin >> n >> m >> q;

    // P[i][j] — (1,1) dan (i,j) gacha to'rtburchak yig'indisi; 0-qator va 0-ustun nol.
    vector<vector<long long>> P(n + 1, vector<long long>(m + 1, 0));
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            long long value;
            cin >> value;
            P[i][j] = value + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
        }
    }

    for (int k = 0; k < q; k++) {
        int x1, y1, x2, y2;
        cin >> x1 >> y1 >> x2 >> y2;
        long long sum = P[x2][y2] - P[x1 - 1][y2] - P[x2][y1 - 1] + P[x1 - 1][y1 - 1];
        cout << sum << '\n';
    }

    return 0;
}
```

- `P` jadvali $(n+1)\times(m+1)$ o'lchamda: 0-qator va 0-ustun nollardan iborat.
- Jadvalning o'zini alohida saqlamaymiz — `P` ni o'qish bilan bir vaqtda to'ldiramiz. Bu ishlaydi, chunki $(i,j)$ uchun kerakli $(i-1,j)$, $(i,j-1)$, $(i-1,j-1)$ kataklar undan oldin hisoblangan.
- `long long` kerak: butun jadval yig'indisi $10^6\cdot10^9=10^{15}$ gacha yetishi mumkin.

## Misol

Kirishdagi jadval uchun $P$ ni hisoblaymiz:

| $a$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **1** | 1 | 2 | 3 | 4 |
| **2** | 5 | 6 | 7 | 8 |
| **3** | 9 | 10 | 11 | 12 |

| $P$ | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| **0** | 0 | 0 | 0 | 0 | 0 |
| **1** | 0 | 1 | 3 | 6 | 10 |
| **2** | 0 | 6 | 14 | 24 | 36 |
| **3** | 0 | 15 | 33 | 54 | 78 |

Bitta katakni tekshiramiz: $P_{2,3}=a_{2,3}+P_{1,3}+P_{2,2}-P_{1,2}=7+6+14-3=24$. Haqiqatan, birinchi ikki qatorning birinchi uch ustuni: $1+2+3+5+6+7=24$.

Endi so'rovlar:

- $(2,2)$–$(3,3)$: $P_{3,3}-P_{1,3}-P_{3,1}+P_{1,1}=54-6-15+1=34$.
- $(1,1)$–$(3,4)$: $P_{3,4}-0-0+0=78$.
- $(2,4)$–$(3,4)$: $P_{3,4}-P_{1,4}-P_{3,3}+P_{1,3}=78-10-54+6=20$.

Uchala javob ham qo'lda qo'shganimiz bilan mos keldi.

## Murakkablik

$P$ ni to'ldirish $O(nm)$, har bir so'rov $O(1)$. Umumiy vaqt **$O(nm+q)$**, xotira $O(nm)$.

Bizning chegaralarda bu taxminan $10^6$ ta katak va $2\cdot10^5$ ta so'rov — oddiy usuldagi $2\cdot10^{11}$ amaldan beqiyos kam. Xotira: $1001\cdot1001$ ta `long long`, taxminan 8 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `n`, `m` va kerakli jadvallar allaqachon o'qib olingan deb hisoblaymiz.

### Belgilangan kataklarni sanash

Ko'p masalalarda jadval sonlardan emas, belgilardan iborat: `#` — devor, `.` — bo'sh. "To'rtburchakda nechta `#` bor?" Har bir katakni 1 (`#`) yoki 0 ga almashtirib, xuddi shu $P$ ni tuzamiz:

```cpp
// g[i][j] — i-qator, j-ustundagi belgi (0 dan boshlangan satrlar)
P[i][j] = (g[i - 1][j - 1] == '#' ? 1 : 0) + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
```

Bu "Prefiks yig'indi" darsidagi 0/1 sanoqning ikki o'lchamli ko'rinishi. Sanoq $nm$ dan oshmagani uchun `int` yetadi.

### Eng katta yig'indili $k\times k$ kvadrat

Barcha $k\times k$ kvadratlarni ko'rib chiqamiz: chap yuqori burchagi $(i,j)$ bo'lsa, o'ng pastkisi $(i+k-1,j+k-1)$. Har birining yig'indisi formula bilan $O(1)$ da topiladi:

```cpp
long long best = LLONG_MIN;
for (int i = 1; i + k - 1 <= n; i++) {
    for (int j = 1; j + k - 1 <= m; j++) {
        int x2 = i + k - 1, y2 = j + k - 1;
        best = max(best, P[x2][y2] - P[i - 1][y2] - P[x2][j - 1] + P[i - 1][j - 1]);
    }
}
```

Hammasi $O(nm)$. Har bir kvadratni qo'lda qo'shsak, $O(nmk^2)$ bo'lardi.

### Ikki o'lchamli farqlar massivi

"Farqlar massivi" darsida oraliqqa qo'shish ikki katak bilan bajarilgan edi. To'g'ri to'rtburchakning barcha kataklariga $x$ qo'shish uchun esa to'rtta burchakka yozamiz:

```cpp
// D jadvali (n+2) x (m+2) o'lchamda; (x1,y1)-(x2,y2) ga x qo'shamiz:
D[x1][y1] += x;
D[x1][y2 + 1] -= x;
D[x2 + 1][y1] -= x;
D[x2 + 1][y2 + 1] += x;
```

Barcha amallardan keyin $D$ ning **2D prefiks yig'indisi** yakuniy qo'shimchalarni beradi. Belgilar xuddi so'rov formulasidagidek: bir burchakda $+$, ikki qo'shnisida $-$, qarama-qarshi burchakda yana $+$. Bu prefiks yig'indi va farqlar massivi bir-birining teskarisi ekanini ikki o'lchamda ham ko'rsatadi.

## Ko'p uchraydigan xatolar

### Ishoralarni chalkashtirish

Eng ko'p xato — $+P_{x_1-1,y_1-1}$ o'rniga $-$ yozish yoki uni umuman unutish. Formulani tekshirishning oson yo'li: bitta katakli to'rtburchak $(x,y)$–$(x,y)$ so'rang. Javob aynan $a_{x,y}$ chiqishi kerak.

### $x_1-1$ o'rniga $x_1$ ni ayirish

1D dagidek: $P_{x_1,y_2}$ ni ayirsangiz, $x_1$-qator ham yo'qoladi. To'rtburchakning ichida qoladigan qator va ustunlar ayirilmasligi kerak.

### Qator va ustunni almashtirib yuborish

Ba'zi masalalarda koordinata $(x,y)$ "ustun, qator" tartibida beriladi, ba'zilarida "qator, ustun". Kirish formatini diqqat bilan o'qing va `P[qator][ustun]` tartibiga bir marta keltirib oling.

### Jadvalni noto'g'ri o'lchamda yaratish

0-qator va 0-ustun bo'lmasa, `P[x1 - 1][...]` uchun $x_1=1$ da $-1$ indeksga murojaat qilinadi. Jadval $(n+1)\times(m+1)$ bo'lsin. 2D farqlar massivida esa $(n+2)\times(m+2)$ kerak.

> [!WARNING]
> $n=m=10^4$ bo'lsa, `long long` jadval $10^8\cdot8$ bayt, ya'ni 800 MB oladi. Kodni yozishdan oldin $(n+1)(m+1)$ ni katak hajmiga ko'paytirib, xotira chegarasiga sig'ishini tekshiring.

## Xulosa

- $P_{i,j}$ — chap yuqori burchakdan $(i,j)$ gacha to'rtburchak yig'indisi; 0-qator va 0-ustun nol.
- To'ldirish: $P_{i,j}=a_{i,j}+P_{i-1,j}+P_{i,j-1}-P_{i-1,j-1}$.
- So'rov: $P_{x_2,y_2}-P_{x_1-1,y_2}-P_{x_2,y_1-1}+P_{x_1-1,y_1-1}$ — har biri $O(1)$.
- Belgilarni 0/1 ga almashtirib, to'rtburchakdagi kataklar sonini sanaymiz.
- To'rtburchakka qo'shish uchun 2D farqlar massivi — to'rtta burchak va oxirida 2D prefiks yig'indi.

**Qachon kerak?** Jadval o'zgarmaydi va ko'p marta "to'rtburchakdagi yig'indi" yoki "to'rtburchakda nechta …" degan savol beriladi. Keyingi bo'limda massiv bo'ylab ikki ko'rsatkich bilan harakatlanishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| To'g'ri to'rtburchak so'rovi | Rectangle query | $(x_1,y_1)$–$(x_2,y_2)$ to'rtburchagidagi yig'indini so'rash. |
| 2D prefiks yig'indi | 2D prefix sum | Chap yuqori burchakdan $(i,j)$ gacha to'rtburchak yig'indisi $P_{i,j}$. |
| Kiritish-chiqarish | Inclusion–exclusion | Ikki marta sanalgan qismni bir marta ayirib, to'g'ri jami olish. |
| 2D farqlar massivi | 2D difference array | To'rtburchakka qo'shishni to'rt burchakka yozish orqali bajaradigan jadval. |

### O'zingizni tekshiring

1. $a=\begin{pmatrix}2&0\\1&3\end{pmatrix}$ uchun $P_{1,1},P_{1,2},P_{2,1},P_{2,2}$ ni toping.
2. Misoldagi $3\times4$ jadvalda $(1,2)$–$(2,4)$ to'rtburchak yig'indisini $P$ orqali hisoblang.
3. Nega so'rov formulasida $P_{x_1-1,y_1-1}$ qo'shiladi, ayirilmaydi?
4. $n=m=1000$, $q=2\cdot10^5$. Har bir qator uchun alohida 1D prefiks yig'indi ishlatilsa, eng yomon holatda nechta ayirish bajariladi? 2D usulda-chi?
5. $5\times5$ nolli jadvalda $(2,2)$–$(3,4)$ to'rtburchakka 7 qo'shish uchun 2D farqlar massivining qaysi kataklari o'zgaradi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $P_{1,1}=2$, $P_{1,2}=2$, $P_{2,1}=3$, $P_{2,2}=6$.
2. $P_{2,4}-P_{0,4}-P_{2,1}+P_{0,1}=36-0-6+0=30$. Tekshiruv: $2+3+4+6+7+8=30$.
3. Burchakdagi qism ham yuqori, ham chap bo'lak bilan birga — ikki marta ayirildi. To'g'ri natija uchun uni bir marta qaytarish kerak.
4. 1D usulda har so'rovga 1000 tagacha, jami $2\cdot10^8$ tagacha. 2D usulda har so'rovga 3 ta, jami $6\cdot10^5$ ta.
5. $D_{2,2}\mathrel{+}=7$, $D_{2,5}\mathrel{-}=7$, $D_{4,2}\mathrel{-}=7$, $D_{4,5}\mathrel{+}=7$.

</details>
