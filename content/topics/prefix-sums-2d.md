---
summary: "Jadvalning istalgan to'g'ri to'rtburchagidagi yig'indini oldindan tayyorlangan to'rtta sondan O(1) da topish."
prerequisites: [prefix-sums, difference-array]
---

## Kirish

Fermer yerini kataklarga bo'lib, har bir katakdan olingan hosilni jadvalga yozdi. Xaridor so'raydi: "2–3-qatorlar va 2–3-ustunlardagi yerdan jami qancha hosil olindi?" Keyin boshqa bo'lakni so'raydi, keyin yana boshqasini. "Prefiks yig'indi" darsida bir qatordagi bunday savollarga bitta ayirish bilan javob bergan edik.

Bu darsda shu usulni jadvalga olib o'tib, istalgan to'rtburchak yig'indisini to'rtta tayyor sondan topishni o'rganasiz.

## Muammo

$n$ qator va $m$ ustundan iborat $a$ jadval berilgan. $a_{i,j}$ — $i$-qator va $j$-ustundagi son. Keyin $q$ ta so'rov keladi, har birida $x_1,y_1,x_2,y_2$ beriladi. $x_1$-qatordan $x_2$-qatorgacha va $y_1$-ustundan $y_2$-ustungacha bo'lgan to'g'ri to'rtburchak ichidagi sonlar yig'indisini chiqarish kerak. Bunday so'rov **to'g'ri to'rtburchak so'rovi (rectangle query)** deyiladi. So'rovlar davomida jadval o'zgarmaydi.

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

Eng sodda usul — to'rtburchakdagi hamma katakni qo'shib chiqish:

```cpp
long long sum = 0;
for (int i = x1; i <= x2; i++)
    for (int j = y1; j <= y2; j++) sum += a[i][j];
```

Bitta so'rov $nm=10^6$ tagacha katakni ko'radi. Jami $2\cdot10^5\cdot10^6=2\cdot10^{11}$ ta qo'shish — 2 soniyaga sig'maydi.

Vaqt qayerga ketyapti? So'ralgan to'rtburchaklar ustma-ust tushadi. Sodda usul esa umumiy kataklarni har safar qaytadan qo'shadi.

## G'oya

### Burchakdan boshlangan jami

Bir qatorda "boshidan shu yergacha jami"ni yozgan edik. Jadvalda "boshi" — chap yuqori burchak. Har bir katakka **chap yuqori burchakdan shu katakkacha** bo'lgan to'rtburchak yig'indisini yozamiz. Masalan, 2-qator, 3-ustunga $1+2+3+5+6+7=24$ yoziladi.

Namuna uchun hamma "jami"lar shunday. 0-qator va 0-ustunda hali hech narsa yo'q, shuning uchun u yerda nollar turibdi:

| Jami | $0$ | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|---|
| $0$ | $0$ | $0$ | $0$ | $0$ | $0$ |
| $1$ | $0$ | $1$ | $3$ | $6$ | $10$ |
| $2$ | $0$ | $6$ | $14$ | $24$ | $36$ |
| $3$ | $0$ | $15$ | $33$ | $54$ | $78$ |

Endi birinchi so'rovga javob beramiz: 2–3-qatorlar, 2–3-ustunlar.

![Namuna jadvali to'rt marta: 54 qo'shiladi, 6 va 15 ayiriladi, 1 qo'shiladi; so'ralgan to'rtburchak yashil ramkada.](/topics/prefix-sums-2d/prefix-sums-2d-tortburchaklar.svg)

Yashil ramka — so'ralgan to'rtburchak. Ko'k kataklar qo'shiladi, qizil kataklar ayiriladi:

1. Burchakdan (3, 3) katakkacha jami — 54. Ichida keraksiz 1-qator va 1-ustun ham bor.
2. 1-qatorning keraksiz qismini ayiramiz: $54-6=48$.
3. 1-ustunning keraksiz qismini ayiramiz: $48-15=33$.
4. Burchakdagi 1 ikkala qizil bo'lakda ham bor edi, ya'ni ikki marta ayirildi. Uni bir marta qaytaramiz: $33+1=34$.

Javob 34 — namunadagidek. Qo'shilgan va ayirilgan sonlarning hammasi "Jami" jadvalidan olindi.

**To'rtburchak yig'indisi — to'rtta "jami"dan: kattasidan yuqorisini va chapini ayiramiz, ikki marta ayirilgan burchakni qaytaramiz.**

### "Jami" jadvalini to'ldirish

Har bir "jami"ni noldan hisoblash shart emas. 2-qator, 3-ustunni qo'shnilaridan topamiz. Bir xil harfli kataklar — bitta bo'lak, `d` — katakning o'zi:

```text
1  2  3        A  A  B
5  6  7        C  C  d
```

- Yuqoridagi jami — A va B: $1+2+3=6$.
- Chapdagi jami — A va C: $1+2+5+6=14$.
- A ikki marta kirdi, bir marta ayiramiz: $1+2=3$.
- Katakning o'zi — 7.

Natija: $7+6+14-3=24$, jadvaldagi sonning o'zi.

### Nomlar va qadamlar

Bu "jami" **2D prefiks yig'indi (2D prefix sum)** deyiladi. Uni $P_{i,j}$ deb belgilaymiz: masalan, $P_{2,3}=24$. "Ikki marta hisoblanganini bir marta tuzatish" qoidasi esa **kiritish-chiqarish (inclusion–exclusion)** deyiladi.

1. 0-qator va 0-ustunni nol qilamiz.
2. Kataklarni yuqoridan pastga, chapdan o'ngga to'ldiramiz:

$$
P_{i,j}=a_{i,j}+P_{i-1,j}+P_{i,j-1}-P_{i-1,j-1}
$$

3. Har bir so'rovda $S$ ni hisoblaymiz:

$$
\begin{aligned}
S={}&P_{x_2,y_2}-P_{x_1-1,y_2}\\
&-P_{x_2,y_1-1}+P_{x_1-1,y_1-1}
\end{aligned}
$$

Birinchi so'rovda $S=P_{3,3}-P_{1,3}-P_{3,1}+P_{1,1}=54-6-15+1=34$.

> [!NOTE]
> To'xtang va o'ylang: uchinchi so'rov — $(2,4)$ dan $(3,4)$ gacha. Unda qaysi to'rtta "jami" kerak va javob nima?

<details>
<summary>Javobni ko'rish</summary>

$x_1-1=1$, $y_1-1=3$. Kerakli sonlar: $P_{3,4}=78$, $P_{1,4}=10$, $P_{3,3}=54$, $P_{1,3}=6$. Javob: $78-10-54+6=20$.

</details>

### Nega bu to'g'ri?

$P_{x_2,y_2}$ ichidagi har bir katak necha marta hisobga kirganini sanaymiz:

- so'ralgan katak: bir marta qo'shildi, ayirilmadi — hisobda 1 marta;
- faqat yuqorida yoki faqat chapda turgan katak: $1-1=0$ marta;
- ham yuqorida, ham chapda turgan katak: $1-1-1+1=0$ marta.

Demak, yig'indida faqat so'ralgan kataklar qoladi va har biri aynan bir marta. Namunada 1 — uchinchi turdagi katak, 2 va 5 — ikkinchi turdagi.

## Amalga oshirish

"Jami" jadvali kodda — `P`. U `vector<vector<long long>>`: bunday jadvalni "Prefiks yig'indi" darsida ishlatgan edik.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m, q;
    cin >> n >> m >> q;

    // P[i][j] — (1,1) dan (i,j) gacha yig'indi; 0-qator va 0-ustun nol.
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
        long long sum = P[x2][y2] - P[x1 - 1][y2]
                      - P[x2][y1 - 1] + P[x1 - 1][y1 - 1];
        cout << sum << '\n';
    }

    return 0;
}
```

- `P` ning o'lchami $(n+1)\times(m+1)$. 0-qator va 0-ustun tufayli $x_1=1$ yoki $y_1=1$ uchun alohida `if` kerak emas.
- `P[i][j]` uchun kerakli uchta katak undan oldin to'ldirilgan. Shuning uchun `a` ni alohida saqlamaymiz.
- `long long` shart: butun jadval yig'indisi $10^6\cdot10^9=10^{15}$ gacha yetadi.

## Misol

Endi $n=2$, $m=3$ va jadvalda manfiy sonlar ham bor:

```text
2 -1  0
3  4 -5
```

"Harakat" ustunida hisob formuladagi tartibda yozilgan: katakning o'zi, yuqori, chap, burchak.

| `i` | `j` | `P[i][j]` | Harakat |
|---|---|---|---|
| 1 | 1 | $2$ | $2+0+0-0$ |
| 1 | 2 | $1$ | $-1+0+2-0$ |
| 1 | 3 | $1$ | $0+0+1-0$ |
| 2 | 1 | $5$ | $3+2+0-0$ |
| 2 | 2 | $8$ | $4+1+5-2$ |
| 2 | 3 | ? | ? |

Keyin ikkita so'rov keladi. Birinchisi — bitta katak, $(1,3)$ dan $(1,3)$ gacha: $P_{1,3}-P_{0,3}-P_{1,2}+P_{0,2}=1-0-1+0=0$. Haqiqatan ham, u yerda 0 turibdi.

Ikkinchisi — $(2,2)$ dan $(2,3)$ gacha. Jadvalning oxirgi qatorini va shu so'rov javobini o'zingiz toping.

<details>
<summary>Tekshirish</summary>

`P[2][3]` $=-5+1+8-1=3$. So'rov: $P_{2,3}-P_{1,3}-P_{2,1}+P_{1,1}=3-1-5+2=-1$. Qo'lda ham shunday: $4+(-5)=-1$.

</details>

## Murakkablik

`P` ni to'ldirishda har bir katakka 3 ta amal ketadi, har bir so'rovga ham 3 ta. Umumiy vaqt **$O(nm+q)$**.

Eng katta cheklovda bu $3\cdot10^6+6\cdot10^5=3{,}6\cdot10^6$ ta amal. Sodda usulda $2\cdot10^{11}$ ta edi.

Har bir qatorga alohida oddiy prefiks yig'indi tuzsak-chi? Unda bitta so'rov $1000$ tagacha qatorni ko'radi, jami $2\cdot10^8$ ta ayirish. Bu ham ikki o'lchamli usuldan ancha sekin.

Xotira $O(nm)$: $1001\cdot1001$ ta `long long`, taxminan 8 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `n`, `m` va boshqa sonlar o'qilgan, `P` esa $(n+1)\times(m+1)$ o'lchamli.

### Belgilangan kataklarni sanash

"Xaritada `#` — devor, `.` — bo'sh katak. Har bir so'rovda to'rtburchakdagi devorlar sonini ayting."

`#` ni 1 ga, `.` ni 0 ga almashtiramiz. Shunda yig'indi — devorlar soni:

```cpp
for (int i = 1; i <= n; i++) {
    string row;
    cin >> row;  // belgilar 0 dan indekslangan
    for (int j = 1; j <= m; j++) {
        int value = 0;
        if (row[j - 1] == '#') value = 1;
        P[i][j] = value + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
    }
}
```

### Eng katta yig'indili $k\times k$ kvadrat

"Jadvaldan yig'indisi eng katta $k\times k$ kvadratni toping."

So'rovlar berilmagan, ularni o'zimiz tuzamiz: har bir $k\times k$ kvadrat — bitta so'rov. O'ng pastki burchagi $(i,j)$ bo'lsa, yuqorisida $i-k$ ta qator, chapida $j-k$ ta ustun qoladi:

```cpp
long long best = P[k][k];  // birinchi kvadrat
for (int i = k; i <= n; i++) {
    for (int j = k; j <= m; j++) {
        long long sum = P[i][j] - P[i - k][j]
                      - P[i][j - k] + P[i - k][j - k];
        best = max(best, sum);
    }
}
```

Vaqt $O(nm)$. Bu yerda 2D prefiks yig'indi — to'liq tanlashni tezlashtiradigan qadam.

### Ikki o'lchamli farqlar massivi

"$q$ ta amalning har biri to'rtburchakdagi hamma katakka $x$ qo'shadi. Oxirida jadvalni chiqaring."

"Farqlar massivi" darsida oraliqqa qo'shish uchun ikki katakka yozgan edik. Jadvalda esa to'rtta katakka yozamiz. Bunday `D` jadvali **2D farqlar massivi (2D difference array)** deyiladi, o'lchami $(n+2)\times(m+2)$:

```cpp
D[x1][y1] += x;
D[x1][y2 + 1] -= x;
D[x2 + 1][y1] -= x;
D[x2 + 1][y2 + 1] += x;  // burchakni qaytaramiz
```

Hamma amaldan keyin `D` ning 2D prefiks yig'indisini olamiz. U har bir katakka jami qancha qo'shilganini beradi.

## Ko'p uchraydigan xatolar

### Burchakni qaytarmaslik

So'rovda oxirgi `+ P[x1 - 1][y1 - 1]` tushib qoladi. Qarshi misol: $2\times2$ jadval, hamma katakda 1. $(2,2)$ katak so'ralsa, $4-2-2=0$ chiqadi, to'g'risi — 1. Tuzatish: formulani doim bitta katakli so'rovda tekshiring.

### $x_1-1$ o'rniga $x_1$

`P[x1][y2]` ayirilsa, so'ralgan birinchi qator ham yo'qoladi. $y_1$ da ham shunday. Qarshi misol: jadvalda bitta 7, so'rov $(1,1)$ dan $(1,1)$ gacha — $7-7-7+7=0$ chiqadi. Tuzatish: `x1 - 1` va `y1 - 1`.

### Xotirani hisoblamaslik

$n=m=10^4$ bo'lsa, `long long` jadval taxminan 800 MB oladi va xotira chegarasidan oshadi. Tuzatish: kod yozishdan oldin $nm\cdot8$ baytni hisoblang.

### Qator va ustunni almashtirish

> [!WARNING]
> Ba'zi masalalarda koordinata "ustun, qator" tartibida beriladi. Kvadrat jadvalda dastur to'xtamaydi, faqat noto'g'ri javob chiqaradi. Qarshi misol: qatorlari $1,2$ va $3,4$ bo'lgan jadvalda 1-qator, 2-ustun so'ralgan — 2 o'rniga 3 chiqadi. Tuzatish: o'qish paytida `P[qator][ustun]` tartibiga keltiring.

## Xulosa

- $P_{i,j}$ — chap yuqori burchakdan $(i,j)$ gacha yig'indi, 0-qator va 0-ustun nol.
- To'ldirish: katakning o'zi, qo'shuv yuqori, qo'shuv chap, ayiruv burchak.
- So'rov: katta to'rtburchakdan yuqori va chap ayiriladi, burchak qaytariladi — $O(1)$.
- To'rtburchakka qo'shish uchun `D` ning to'rtta katagiga yozamiz va oxirida 2D prefiks yig'indi olamiz.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| jadval o'zgarmaydi, ko'p marta "to'rtburchakdagi yig'indi" so'raladi | 2D prefiks yig'indi |
| `#` va `.` li xarita, "to'rtburchakda nechta …" | 0 va 1 lardan 2D prefiks yig'indi |
| "eng yaxshi $k\times k$ kvadrat" | hamma kvadratni ko'ring, yig'indini $O(1)$ da oling |
| "to'rtburchakdagi hamma katakka $x$ qo'shing", natija oxirida | 2D farqlar massivi |
| $n,m\le1000$, so'rovlar $10^5$ atrofida, sodda usulda har so'rovga ikki ichma-ich sikl | ikkala siklni to'rtta tayyor songa almashtiring |

**Ishlamaydi:** so'rovlar orasida katak qiymati o'zgarsa. Bitta $a_{1,1}$ o'zgarsa, `P` ning $nm$ ta katagi eskiradi. Bunday masalalar uchun kursning keyingi qismlaridagi ma'lumot tuzilmalari kerak.

**Adashtirmang:** har bir so'rovda faqat bitta qator qatnashsa, 2D shart emas. Har bir qatorga "Prefiks yig'indi" darsidagi oddiy `p` yetadi.

Keyingi bo'limda massiv bo'ylab ikkita indeks bilan yurib, juftliklarni tez topishni o'rganamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| To'g'ri to'rtburchak so'rovi | Rectangle query | Jadvalning to'rtburchak qismidagi yig'indini so'rash. |
| 2D prefiks yig'indi | 2D prefix sum | Chap yuqori burchakdan $(i,j)$ gacha to'rtburchak yig'indisi $P_{i,j}$. |
| Kiritish-chiqarish | Inclusion–exclusion | Ikki marta hisoblangan qismni bir marta tuzatish qoidasi. |
| 2D farqlar massivi | 2D difference array | To'rtburchakka qo'shishni to'rtta katakka yozib boradigan jadval. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: qatorlari $2,0$ va $1,3$ bo'lgan jadval uchun $P_{1,1},P_{1,2},P_{2,1},P_{2,2}$ ni toping.
2. Namunadagi $3\times4$ jadvalda $(1,2)$ dan $(2,4)$ gacha yig'indini `P` orqali toping.
3. Xato qayerda? To'ldirishda `P[i][j] = value + P[i - 1][j] + P[i][j - 1]` yozilgan. Hamma katagi 1 bo'lgan $2\times2$ jadvalda `P[2][2]` nechaga teng bo'ladi?
4. Bu yerda shu usul ishlaydimi? $1000\times1000$ jadval o'zgarmaydi, $10^5$ ta so'rovda to'rtburchakdagi *eng katta* son so'raladi.
5. $5\times5$ nolli jadvalda $(2,2)$ dan $(3,4)$ gacha 7 qo'shildi. `D` ning qaysi kataklari o'zgaradi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $P_{1,1}=2$, $P_{1,2}=2$, $P_{2,1}=3$, $P_{2,2}=6$.
2. $P_{2,4}-P_{0,4}-P_{2,1}+P_{0,1}=36-0-6+0=30$. Tekshiruv: $2+3+4+6+7+8=30$.
3. Burchak ikki marta qo'shiladi: $1+2+2=5$. To'g'risi — 4, buning uchun `P[i - 1][j - 1]` ni ayirish kerak.
4. Yo'q. Yig'indidan keraksiz bo'lakni ayirish mumkin, eng katta sondan esa ayirib bo'lmaydi.
5. `D[2][2]` ga 7 qo'shiladi, `D[2][5]` va `D[4][2]` dan 7 ayiriladi, `D[4][5]` ga 7 qo'shiladi.

</details>
