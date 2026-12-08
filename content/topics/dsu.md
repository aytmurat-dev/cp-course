---
summary: "Guruhlarni birlashtirish va ikki element bitta guruhdaligini deyarli O(1) da tekshiradigan DSU tuzilmasi."
prerequisites: [connected-components]
---

## Kirish

"Bog'liqlik komponentalari" darsidagi viloyatda bo'rondan keyin tiklash ishlari boshlandi: har kuni yangi yo'l quriladi. Qutqaruv shtabiga esa kun bo'yi savollar keladi: "Hozir 3-qishloqdan 7-qishloqqa yetib borsa bo'ladimi?" O'sha darsdagi `comp` massivi har bir yangi yo'ldan keyin eskiradi, DFS ni har safar qaytadan yurgizishga esa vaqt yetmaydi. Bizga guruhlarni tez birlashtiradigan va "ikkisi bitta guruhdami?" degan savolga tez javob beradigan tuzilma kerak. Bu darsda shunday tuzilma — DSU ni bosqichma-bosqich qurishni va uni deyarli $O(1)$ gacha tezlashtiradigan ikki usulni o'rganasiz.

## Muammo

$n$ ta qishloq 1 dan $n$ gacha raqamlangan, boshida birorta ham yo'l yo'q. Keyin $q$ ta so'rov keladi, ular ikki xil:

- `union a b` — $a$ va $b$ qishloqlar orasida ikki tomonlama yo'l qurildi;
- `same a b` — hozirgacha qurilgan yo'llar bo'ylab $a$ dan $b$ ga borish mumkinmi?

Grafga qirralar birma-bir qo'shiladi, savollar esa ular orasida aralash keladi: har biriga aynan o'sha paytdagi yo'llar bo'yicha javob beriladi.

- **Kirish:** birinchi qatorda $n$ va $q$; keyingi $q$ ta qatorning har birida so'rov turi (`union` yoki `same`) va ikkita son $a$, $b$.
- **Chiqish:** har bir `same` so'roviga alohida qatorda `YES` yoki `NO`.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $1\le a,b\le n$. $a=b$ bo'lishi va bitta yo'l qayta qurilishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
7 10
union 1 2
union 3 4
same 1 3
union 5 6
union 2 4
same 1 3
union 4 1
same 6 7
union 7 5
same 6 7
```

Chiqish:

```text
NO
YES
NO
YES
```

Uchinchi so'rov paytida faqat 1–2 va 3–4 yo'llari bor: `NO`. `union 2 4` dan keyin 1–2–4–3 yo'li paydo bo'ladi: `YES`. `union 4 1` hech narsani o'zgartirmaydi — 4 va 1 allaqachon bog'langan.

Sodda usul — har bir `same` so'rovida "Bog'liqlik komponentalari" darsidagidek $a$ dan DFS yurgizish. $n=10^5$ bo'lsin: avval $10^5$ ta `union` grafni bog'liq qiladi, keyin $10^5$ ta `same` keladi. Har bir DFS $n+2m=10^5+2\cdot10^5=3\cdot10^5$ qadam qiladi, jami $3\cdot10^{10}$. Har bir `union` dan keyin `comp` ni qayta hisoblash ham o'n milliardlab qadam oladi — "Brute force va Big-O" darsidagi baho bo'yicha bu vaqtga sig'maydi.

## G'oya

### Har bir guruhning boshlig'i

Har bir guruhdan bitta uchni guruhning **vakili (representative)** qilib tanlaymiz. Har bir uch o'z vakilini bilsa, `same a b` bitta taqqoslashga aylanadi. Lekin vakilni har bir uchda to'g'ridan-to'g'ri saqlasak, `union` da bir guruhning barcha a'zolariga yangi vakil yozishga to'g'ri keladi — bu $O(n)$.

Shuning uchun uch vakilning o'zini emas, vakilga yaqinroq bitta uchni eslaydi: `parent[v]` — $v$ ning **otasi (parent)**, vakilda esa `parent[r] == r`. Otalar bo'ylab yursak, oxiri vakilga yetamiz. Har bir guruh daraxtga aylanadi, vakil esa uning **ildizi (root)** bo'ladi. Namunadagi dastlabki beshta so'rovdan keyingi holat:

```text
    1        5      7
   / \       |
  2   3      6
      |
      4
```

Bizga ikki amal kerak:

- `find(v)` — $v$ dan otalar bo'ylab `parent[v] == v` bo'lguncha yurib, ildizni qaytaradi. `same a b` $\Leftrightarrow$ `find(a) == find(b)`.
- `union a b` — ildizlar `ra = find(a)` va `rb = find(b)` ni topadi. Ular teng bo'lsa, birlashtirish kerak emas. Aks holda bir ildiz ikkinchisiga ulanadi: `parent[ra] = rb`. Bitta yozuv butun guruhni ko'chiradi.

Bu tuzilma **kesishmaydigan to'plamlar tizimi (disjoint set union, DSU)** yoki "union–find" deyiladi: guruhlar o'zaro kesishmaydi.

### O'lcham bo'yicha birlashtirish

`find` uchning **chuqurligi (depth)** — ildizgacha bo'lgan qirralar soni qadar qadam qiladi. Oddiy `parent[ra] = rb` qoidasida daraxt zanjirga aylanishi mumkin. `union 1 2`, `union 1 3`, …, `union 1 n` ketma-ketligida har safar 1 ning ildizi yangi uchga ulanadi: $n=5$ da `parent` $=[2,3,4,5,5]$, ya'ni $1\to2\to3\to4\to5$. $k$-uchni ulashda `find(1)` $k-2$ qadam yuradi; $n=10^5$ da birlashtirishlarning o'zi $\frac{(n-1)(n-2)}{2}\approx5\cdot10^9$ qadam oladi.

Tuzatish: kichik daraxt ildizini katta daraxt ildiziga ulaymiz. Buning uchun `sz[r]` — $r$ ildizli daraxtdagi uchlar sonini saqlaymiz. Bu **o'lcham bo'yicha birlashtirish (union by size)** deyiladi. Yuqoridagi ketma-ketlikda endi har bir yangi uch to'g'ridan-to'g'ri 1 ga ulanadi.

Bu qoidada chuqurlik $\log_2 n$ dan oshmaydi. Uchning chuqurligi faqat uning daraxti ildizi boshqa ildizga ulanganda, aynan 1 ga oshadi. Bu faqat uning daraxti ikkinchisidan katta bo'lmaganda sodir bo'ladi, demak uch yotgan daraxt kamida ikki baravar kattalashadi. O'lcham 1 dan $n$ gacha ko'pi bilan $\log_2 n$ marta ikki baravar o'sa oladi. $n=2\cdot10^5$ da $\log_2 n\approx17{,}6$: chuqurlik 17 dan, `find` ko'radigan uchlar 18 tadan oshmaydi.

> [!NOTE]
> To'xtang va o'ylang: 8 ta uchda o'lcham bo'yicha birlashtirish bilan chuqurligi 3 bo'lgan uch hosil qilish mumkinmi? Chuqurligi 4 bo'lgan-chi?

3 — mumkin: `union 1 2`, `union 3 4`, `union 5 6`, `union 7 8`, keyin `union 1 3`, `union 5 7` va `union 1 5`. Teng o'lchamlarda birinchi argumentning ildizi qoladi va $8\to7\to5\to1$ zanjiri chiqadi. 4 esa mumkin emas: buning uchun kamida $2^4=16$ ta uch kerak.

### Yo'lni siqish

`find(v)` ildizni topgach, yo'ldagi har bir uchni to'g'ridan-to'g'ri ildizga ulab qo'yamiz: keyingi safar ular uchun `find` bir qadamda tugaydi. Bu **yo'lni siqish (path compression)** deyiladi va kodda bitta qator: `return parent[v] = find(parent[v]);`. Namunadagi `union 4 1` so'rovida `find(4)` $4\to3\to1$ yo'lini yurib, `parent[4] = 1` qilib qo'yadi.

Ikkala usul birga har bir amalga amortizatsiyalangan $O(\alpha(n))$ vaqt beradi. $\alpha$ — **teskari Akkerman funksiyasi (inverse Ackermann function)**: $n$ koinotdagi atomlar sonidan ko'p bo'lsa ham $\alpha(n)\le4$. Bu natijani isbotsiz qabul qilamiz. "Ikki ko'rsatkich" darsidagi amortizatsiyalangan tahlil kabi, baho alohida amalga emas, barcha amallarning jami ishiga tegishli. Sezgi shunday: uzoq yurgan `find` o'z yo'lini yassilab ketadi, shuning uchun qimmat yurish o'sha uchlarda takrorlanmaydi. Amalda `find` odatda 1–2 qadamda tugaydi.

Rekursiya chuqurligi daraxt chuqurligi bilan cheklangan — o'lcham bo'yicha birlashtirish tufayli 18 ta chaqiruvdan oshmaydi. Faqat yo'l siqish ishlatilsa, `union 1 2`, `union 2 3`, … zanjir quradi va birinchi `find(1)` $n$ ta ichma-ich chaqiruv qiladi: "Chuqurlik bo'yicha qidiruv (DFS)" darsidagidek, katta $n$ da stek to'lishi mumkin.

### Nega bu to'g'ri?

O'zgarmas shart: istalgan paytda ikki uch bitta daraxtda $\Leftrightarrow$ ular shu paytgacha qurilgan yo'llar bilan bog'langan. Shuningdek, otalar zanjiri aylanib qolmaydi: istalgan uchdan yurib, ildizga yetamiz.

- Boshida yo'l yo'q, har bir uch alohida daraxt: shart bajariladi.
- `union a b`, `find(a) == find(b)`: $a$ va $b$ allaqachon bog'langan, komponentalar ham, DSU ham o'zgarmaydi.
- `find(a) != find(b)`: yangi yo'l aynan $a$ va $b$ ning komponentalarini birlashtiradi, DSU ham aynan shu ikki daraxtni birlashtiradi. Ulangan ildiz otani boshqa daraxtdan oladi, shuning uchun aylanish paydo bo'lmaydi.
- Yo'l siqish uchni o'z daraxtining ildiziga ulaydi, o'lcham bo'yicha qoida esa faqat qaysi ildiz pastga tushishini tanlaydi — guruhlar tarkibi o'zgarmaydi.

Demak, `find(a) == find(b)` aynan $a$ va $b$ bog'langan bo'lganda bajariladi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<int> parent;  // parent[v] — v ning otasi; ildizda parent[v] == v
vector<int> sz;      // sz[r] — r ildizli daraxtdagi uchlar soni (faqat ildizda to'g'ri)

int find(int v) {
    if (parent[v] == v) return v;
    return parent[v] = find(parent[v]);  // yo'lni siqish: v endi to'g'ridan-to'g'ri ildizga qaraydi
}

bool unite(int a, int b) {
    a = find(a);
    b = find(b);
    if (a == b) return false;       // allaqachon bitta guruhda
    if (sz[a] < sz[b]) swap(a, b);  // a — kattaroq daraxt ildizi
    parent[b] = a;                  // kichik daraxt kattasiga ulanadi
    sz[a] += sz[b];
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;
    parent.resize(n + 1);
    sz.assign(n + 1, 1);
    for (int v = 1; v <= n; v++) parent[v] = v;  // boshida har bir uch alohida guruh

    for (int i = 0; i < q; i++) {
        string type;
        int a, b;
        cin >> type >> a >> b;
        if (type == "union") {
            unite(a, b);
        } else {
            cout << (find(a) == find(b) ? "YES" : "NO") << '\n';
        }
    }

    return 0;
}
```

- Uchlar 1-indeksli, boshida `parent[v] = v` va `sz[v] = 1`. DFS darsidagi `parent` dan farqli, "otasi yo'q" belgisi 0 emas, uchning o'zi.
- `union` — C++ ning kalit so'zi, shuning uchun funksiya `unite` deb nomlangan. `size` o'rniga `sz`: `using namespace std;` bilan global `size` nomi `std::size` bilan to'qnashib, kompilyatsiya xatosi beradi.
- `sz` faqat ildizda to'g'ri; uch yotgan guruh o'lchami — `sz[find(v)]`.
- O'lchamlar teng bo'lsa, `swap` bajarilmaydi va birinchi argumentning ildizi ildiz bo'lib qoladi. `unite` birlashtirish bo'lgan-bo'lmaganini qaytaradi — bu variantlarda kerak bo'ladi.

## Misol

"Ildizlar" ustunida so'rov boshidagi `find(a)` va `find(b)` qiymatlari.

| Qadam | So'rov | Ildizlar | O'zgarish | Javob |
|---|---|---|---|---|
| 1 | `union 1 2` | 1, 2 | `parent[2] = 1`, `sz[1] = 2` | — |
| 2 | `union 3 4` | 3, 4 | `parent[4] = 3`, `sz[3] = 2` | — |
| 3 | `same 1 3` | 1, 3 | — | `NO` |
| 4 | `union 5 6` | 5, 6 | `parent[6] = 5`, `sz[5] = 2` | — |
| 5 | `union 2 4` | 1, 3 | `parent[3] = 1`, `sz[1] = 4` | — |
| 6 | `same 1 3` | 1, 1 | — | `YES` |
| 7 | `union 4 1` | 1, 1 | faqat siqish: `parent[4] = 1` | — |
| 8 | `same 6 7` | 5, 7 | — | `NO` |
| 9 | `union 7 5` | 7, 5 | `parent[7] = 5`, `sz[5] = 3` | — |
| 10 | `same 6 7` | 5, 5 | — | `YES` |

1- va 5-qadamlarda o'lchamlar teng va birinchi argumentning ildizi qoladi; 5-qadamdan keyingi holat yuqoridagi rasmda. 9-qadamda $1<2$ bo'lgani uchun `swap` ishlaydi. Yakuniy massiv:

| $v$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| `parent[v]` | 1 | 1 | 1 | 1 | 5 | 5 | 5 |

Ikki guruh qoldi: $\{1,2,3,4\}$ (`sz[1] = 4`) va $\{5,6,7\}$ (`sz[5] = 3`); hech bir uchning chuqurligi 1 dan oshmaydi.

## Murakkablik

Boshlang'ich holat $O(n)$, har bir so'rov amortizatsiyalangan $O(\alpha(n))$. Umumiy vaqt **$O(n+q\,\alpha(n))$** — amalda chiziqli. Faqat o'lcham bo'yicha birlashtirish ham yetarli bo'lardi: har bir so'rovda ikkita `find`, har biri ko'pi bilan 18 ta uchni ko'radi, jami taxminan $2\cdot2\cdot10^5\cdot18=7{,}2\cdot10^6$ qadam — sodda usuldagi $3\cdot10^{10}$ o'rniga. Biz o'lchaganimizda eng katta testda dastur 0,05 soniyadan kam ishladi.

Xotira **$O(n)$**: ikkita `int` massiv, $2\cdot2\cdot10^5\cdot4$ bayt $=1{,}6$ MB. Qirralar umuman saqlanmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `parent`, `sz`, `find` va `unite` asosiy dasturdagidek tayyor deb hisoblaymiz.

### Guruhlar soni va eng katta guruh

Har bir muvaffaqiyatli `unite` guruhlar sonini aynan 1 ga kamaytiradi, eng katta guruh esa faqat birlashtirishda o'sadi:

```cpp
int comps = n;  // hozirgi guruhlar soni
int best = 1;   // eng katta guruh o'lchami
// "union a b" so'rovida:
if (unite(a, b)) {
    comps--;
    best = max(best, sz[find(a)]);
}
// v yotgan guruh o'lchami: sz[find(v)]
```

Namuna oxirida `comps = 2` (beshta `unite` muvaffaqiyatli, `union 4 1` esa yo'q), `best = 4`, `sz[find(6)] = 3`. "Bog'liqlik komponentalari" darsidagidek, grafni bog'liq qilish uchun `comps - 1` ta yangi yo'l kerak. Har bir so'rov baribir $O(\alpha(n))$.

### Rekursiyasiz `find`

Stek haqida o'ylamaslik uchun `find` ni ikki o'tish bilan yozamiz: avval ildizni topamiz, keyin yo'lni qayta yurib, har bir uchni ildizga ulaymiz.

```cpp
int find(int v) {
    int root = v;
    while (parent[root] != root) root = parent[root];
    while (parent[v] != root) {  // ikkinchi o'tish: yo'lni siqish
        int next = parent[v];
        parent[v] = root;
        v = next;
    }
    return root;
}
```

Natija va murakkablik rekursiv versiya bilan bir xil.

### Ortiqcha qirralar va sikllar

Graf $n$ ta uch va $m$ ta qirra ro'yxati bilan berilgan. Boshlang'ich uchiga qaytib keladigan, qirralari takrorlanmaydigan yo'l **sikl (cycle)** deyiladi. Qirralarni birma-bir `unite` qilsak, `false` qaytgan qirraning uchlari allaqachon bog'langan, ya'ni bu qirra sikl yopadi. Bunday qirralarni olib tashlasak ham bog'langanlik o'zgarmaydi.

```cpp
int extra = 0;  // sikl yopgan (ortiqcha) qirralar soni
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    if (!unite(u, v)) extra++;
}
```

$n=5$ va `1 2`, `2 3`, `3 1`, `4 5`, `5 4` qirralarida `3 1` va `5 4` ortiqcha: `extra = 2`. Umuman, muvaffaqiyatli birlashtirishlar soni $n-k$ ($k$ — oxirgi guruhlar soni), shuning uchun `extra` $=m-(n-k)$; bu yerda $5-(5-2)=2$. Vaqt $O(n+m\,\alpha(n))$.

> [!TIP]
> `unite` qaytargan `true`/`false` — keyingi darsdagi algoritmning yuragi: u qirra ikki guruhni bog'laydimi yoki behuda sikl yopadimi, shuni bir zumda aytadi.

## Ko'p uchraydigan xatolar

### Ildizlarni emas, uchlarning o'zini ulash

`unite` ichida `parent[a] = b` deb yozish xato: $a$ ildiz bo'lmasa, u eski guruhidan uzilib qoladi. `union 1 2` dan keyin `parent[1] = 2`, `union 1 3` esa uni `parent[1] = 3` ga almashtiradi va `same 1 2` ga `NO` chiqadi. Doim avval `find`, keyin ildizlarni ulang.

### `parent` ni ildiz deb hisoblash

`parent[a] == parent[b]` tekshiruvi ham xato: ota ildiz bo'lishi shart emas. Namunada `union 2 4` dan keyin `parent[2] = 1`, `parent[4] = 3`, shuning uchun `same 2 4` ga noto'g'ri `NO` chiqadi. Guruhni faqat `find` aniqlaydi.

### Boshlang'ich holatni unutish

`parent.assign(n + 1, 0)` dan keyin `parent[v] = v` sikli unutilsa, har bir `find` 0 ga yetib, o'sha yerda to'xtaydi (`parent[0] == 0`). Hamma uchlarning ildizi 0 bo'ladi va namunada to'rtta `YES` chiqadi.

### O'lchamni ildiz bo'lmagan uchda o'qish

`sz[v]` faqat $v$ ildiz bo'lsa ma'noli. Namuna oxirida `sz[6] = 1`, holbuki 6 yotgan guruhda 3 ta uch bor. Guruh o'lchami uchun `sz[find(v)]` yozing, `unite` da esa `sz` ni faqat yangi ildizga qo'shing.

> [!WARNING]
> DSU faqat birlashtiradi: yo'l buzilsa, guruhni ikkiga ajratib bo'lmaydi. Masalada qirralar o'chirilsa va barcha so'rovlar oldindan ma'lum bo'lsa, ularni teskari tartibda qayta ishlang — shunda o'chirish birlashtirishga aylanadi.

## Xulosa

- DSU har bir guruhni daraxt sifatida saqlaydi: `parent[v]` — ota, ildiz — guruh vakili; `same a b` $\Leftrightarrow$ `find(a) == find(b)`.
- `unite` ikki ildizni ulaydi: bitta yozuv butun guruhni ko'chiradi.
- O'lcham bo'yicha birlashtirish chuqurlikni $\log_2 n$ bilan cheklaydi, yo'lni siqish daraxtni yanada yassilaydi.
- Ikkalasi birga — amortizatsiyalangan $O(\alpha(n))$, amalda $O(1)$; xotira $O(n)$.
- Muvaffaqiyatli `unite` guruhlar sonini 1 ga kamaytiradi, muvaffaqiyatsizi esa qirra sikl yopganini bildiradi.

**Qachon kerak?** Shartda guruhlar faqat qo'shilib boradigan va "endi bog'langanmi?", "nechta guruh qoldi?", "eng katta guruh qancha?" kabi savollar bo'lsa. Keyingi darsda DSU yordamida grafning barcha uchlarini eng arzon qirralar bilan bog'laymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Kesishmaydigan to'plamlar tizimi | Disjoint set union (DSU), union–find | Guruhlarni birlashtirish va uch qaysi guruhda ekanini topish uchun tuzilma. |
| Vakil | Representative | Guruhni ifodalovchi bitta uch; DSU da daraxt ildizi. |
| Ildiz | Root | Otasi o'zi bo'lgan uch: `parent[r] == r`. |
| Chuqurlik | Depth | Uchdan ildizgacha bo'lgan qirralar soni. |
| O'lcham bo'yicha birlashtirish | Union by size | Kichik daraxt ildizini katta daraxt ildiziga ulash. |
| Yo'lni siqish | Path compression | `find` yo'lidagi uchlarni to'g'ridan-to'g'ri ildizga ulash. |
| Teskari Akkerman funksiyasi | Inverse Ackermann function | $\alpha(n)$; juda sekin o'sadi, amalda 4 dan oshmaydi. |
| Sikl | Cycle | Boshlang'ich uchiga qaytadigan, qirralari takrorlanmaydigan yo'l. |

### O'zingizni tekshiring

1. $n=6$: `union 1 2`, `union 3 4`, `union 2 3`, `union 5 6`, `union 6 4`. Asosiy koddagi `unite` bilan oxirida `parent` massivi va `sz[1]` qanday bo'ladi?
2. Faqat o'lcham bo'yicha birlashtirish ishlatilsa (yo'l siqishsiz), $n=1000$ da uchning chuqurligi eng ko'pi bilan qancha bo'lishi mumkin?
3. $n=10$, 12 ta `union` so'rovidan 4 tasida `unite` `false` qaytardi. Nechta guruh qoldi?
4. `if (sz[a] < sz[b]) swap(a, b);` qatori o'chirilsa, javoblar to'g'riligicha qoladimi? `union 2 1`, `union 3 2`, …, `union n n-1` ketma-ketligida nima bo'ladi?
5. To'xtang-o'ylang savolidagi 8 uchli daraxtda (`parent` $=[1,1,1,3,1,5,5,7]$) `find(8)` chaqirilgach, `parent` qanday bo'ladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `parent` $=[1,1,1,1,1,5]$, `sz[1] = 6`. Oxirgi so'rovda `find(4)` $4\to3\to1$ yo'lini siqib, `parent[4] = 1` qiladi; keyin `sz[5] = 2 < sz[1] = 4`, demak `parent[5] = 1`. 6 esa chuqurlik 2 da qoladi.
2. 9, chunki $2^9=512\le1000<2^{10}$: uch yotgan daraxt ko'pi bilan 9 marta ikki baravar o'sa oladi.
3. Muvaffaqiyatli birlashtirishlar $12-4=8$ ta, har biri guruhlar sonini 1 ga kamaytiradi: $10-8=2$.
4. Javoblar to'g'ri: o'zgarmas shart qaysi ildiz pastga tushishiga bog'liq emas. Lekin har safar eski zanjir ildizi yangi uchga ulanib, $1\to2\to\dots\to n$ hosil bo'ladi va birinchi `find(1)` $n$ ta ichma-ich chaqiruv qiladi.
5. $[1,1,1,3,1,5,1,1]$: yo'ldagi 8 va 7 to'g'ridan-to'g'ri 1 ga ulanadi, 5 esa allaqachon 1 ning bolasi edi.

</details>
