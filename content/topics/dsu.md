---
summary: "Guruhlarni birlashtirish va ikki element bitta guruhdaligini deyarli O(1) da tekshiradigan DSU tuzilmasi."
prerequisites: [connected-components]
---

## Kirish

"Bog'liqlik komponentalari" darsidagi viloyatda tiklash ishlari boshlandi: har kuni yangi yo'l quriladi. Shtabga esa kun bo'yi savol keladi: "Hozir 3-qishloqdan 7-qishloqqa borsa bo'ladimi?" O'sha darsdagi `comp` raqamlari har bir yangi yo'ldan keyin eskirib qoladi.

Bu darsda guruhlarni tez birlashtiradigan va "ikkisi bitta guruhdami?" degan savolga darhol javob beradigan tuzilmani qurishni o'rganasiz.

## Muammo

$n$ ta qishloq bor, boshida birorta ham yo'l yo'q. Keyin $q$ ta so'rov keladi. Ular ikki xil:

- `union a b` — $a$ va $b$ qishloqlar orasida ikki tomonlama yo'l qurildi;
- `same a b` — hozirgacha qurilgan yo'llar bilan $a$ dan $b$ ga borsa bo'ladimi?

Har bir savolga aynan o'sha paytdagi yo'llar bo'yicha javob beriladi.

- **Kirish:** birinchi qatorda $n$ va $q$; keyingi $q$ ta qatorda so'rov turi (`union` yoki `same`) va ikkita son $a$, $b$.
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

Birinchi savolda faqat 1–2 va 3–4 yo'llari bor: `NO`. `union 2 4` dan keyin 1–2–4–3 yo'li paydo bo'ladi: `YES`.

Sodda usul — har bir `same` so'rovida $a$ dan DFS boshlab, $b$ ga yetishini tekshirish. $n=10^5$ bo'lsin, avval $10^5$ ta `union`, keyin $10^5$ ta `same` kelsin. Bitta DFS $n+2m=3\cdot10^5$ gacha qadam qiladi. Jami $3\cdot10^{10}$ — 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? Yangi yo'l ko'pi bilan ikkita guruhni qo'shadi, qolganlari o'zgarmaydi. DFS esa guruhni har safar qaytadan topadi.

## G'oya

### Har bir qishloq bitta qishloqni ko'rsatadi

Har bir guruhning bitta boshlig'i bo'lsin. Har bir qishloq boshliqni yoki unga yaqinroq bitta qishloqni ko'rsatib turadi. Boshliq o'zini ko'rsatadi. Boshida hamma o'ziga boshliq.

Namunadagi birinchi to'rtta `union` ni bajaramiz. Jadvalda — har bir qishloq kimni ko'rsatayotgani, 0-qator — boshlang'ich holat:

| № | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ | $7$ |
|---|---|---|---|---|---|---|---|
| 0 | $1$ | $2$ | $3$ | $4$ | $5$ | $6$ | $7$ |
| 1 | $1$ | $\mathbf{1}$ | $3$ | $4$ | $5$ | $6$ | $7$ |
| 2 | $1$ | $1$ | $3$ | $\mathbf{3}$ | $5$ | $6$ | $7$ |
| 3 | $1$ | $1$ | $3$ | $3$ | $5$ | $\mathbf{5}$ | $7$ |
| 4 | $1$ | $1$ | $\mathbf{1}$ | $3$ | $5$ | $5$ | $7$ |

1. `union 1 2`: 2 endi 1 ni ko'rsatadi.
2. `union 3 4`: 4 endi 3 ni ko'rsatadi.
3. `union 5 6`: 6 endi 5 ni ko'rsatadi.
4. `union 2 4`: 2 ning boshlig'i 1, 4 niki 3. Boshliqlarni ulaymiz: 3 endi 1 ni ko'rsatadi.

![To'rtta birlashtirishdan keyingi holat: 2 va 3 uchlar 1 ga, 4 uch 3 ga, 6 uch 5 ga qaraydi, 7 yolg'iz.](/topics/dsu/dsu-daraxtlar.svg)

Rasmda strelka — kim kimni ko'rsatishi, yashil doiralar — boshliqlar. `same 1 3` ga javob beramiz: 3 dan strelka bo'ylab 1 ga chiqamiz, 1 ning o'zi boshliq. Boshliq bitta — `YES`. 6 va 7 ning boshliqlari esa 5 va 7 — `NO`.

**Ikki guruhni birlashtirish uchun bitta strelkani o'zgartirish yetadi: bir boshliq ikkinchisini ko'rsatadi.**

### DSU

"Chuqurlik bo'yicha qidiruv (DFS)" darsidagi daraxtni eslang: ildizdan boshqa har bir uchning bitta otasi bor. Strelkalar har bir guruhni shunday daraxt qiladi. $v$ ko'rsatgan uch — uning otasi, `parent[v]`. Eng yuqoridagi uch — **ildiz (root)**. DSU da u o'zini ko'rsatadi: `parent[r] == r`. Boshliq, ya'ni guruhning **vakili** — shu ildiz. Tuzilmaning nomi — **kesishmaydigan to'plamlar tizimi (disjoint set union, DSU)**.

1. Boshida har bir $v$ uchun `parent[v] = v`.
2. `find(v)` — $v$ dan otalar bo'ylab ildizgacha chiqamiz.
3. `same a b` — `find(a)` va `find(b)` ni solishtiramiz.
4. `union a b` — ikkala ildizni topamiz. Ular har xil bo'lsa, birini ikkinchisiga ulaymiz.

> [!NOTE]
> To'xtang va o'ylang: doim $a$ ning ildizini $b$ ning ildiziga ulaylik. `union 1 2`, `union 1 3`, `union 1 4`, `union 1 5` dan keyin daraxt qanday ko'rinadi?

<details>
<summary>Javobni ko'rish</summary>

1 → 2 → 3 → 4 → 5 zanjiri chiqadi: har safar eski ildiz yangi uch ostiga tushadi. `find(1)` endi 4 qadam yuradi. $n=10^5$ da shunday ketma-ketlik $5\cdot10^9$ ga yaqin qadam oladi.

</details>

Demak, daraxt zanjirga cho'zilib ketsa, `find` sekinlashadi. Buni ikki qoida to'xtatadi.

### Daraxtni past saqlaymiz

Uchdan ildizgacha bo'lgan qirralar soni uning **chuqurligi (depth)** deyiladi.

**O'lcham bo'yicha birlashtirish (union by size).** Kichik daraxt ildizini katta daraxt ildiziga ulaymiz. Uchning chuqurligi faqat uning daraxti ulanganda 1 ga oshadi. Bunda daraxt kamida ikki baravar kattalashadi, shuning uchun chuqurlik $\log_2 n$ dan oshmaydi. $n=2\cdot10^5$ da bu ko'pi bilan 17.

**Yo'lni siqish (path compression).** `find(v)` ildizni topgach, yo'ldagi hamma uchlarni to'g'ridan-to'g'ri ildizga ulab ketadi. Namunada `union 4 1` so'rovi hech narsani birlashtirmaydi, lekin `find(4)` yo'lni qisqartiradi:

![Yo'lni siqishdan oldin 4 uch 3 orqali 1 ga boradi, keyin 4 to'g'ridan-to'g'ri 1 ga ulangan.](/topics/dsu/dsu-siqish.svg)

Ko'k chiziq — 4 dan ildizgacha yo'l: oldin ikki qadam edi, endi bitta.

### Nega bu to'g'ri?

Doim bitta narsa to'g'ri qoladi: **ikki uch bitta daraxtda bo'lsa, ular yo'llar bilan bog'langan, va aksincha.** `union 2 4` da ikki guruh qo'shildi, ikki daraxt ham qo'shildi. `union 4 1` da guruhlar ham, daraxtlar tarkibi ham o'zgarmadi. Yo'lni siqish uchni faqat o'z ildiziga ulaydi, demak uni boshqa guruhga o'tkazib yubormaydi.

<details>
<summary>To'liq isbot</summary>

Chuqurlik bahosi. $v$ ning chuqurligi faqat uning ildizi $x$ boshqa ildiz $y$ ga ulanganda oshadi. Qoida bo'yicha $y$ daraxti $x$ daraxtidan kichik emas. Demak, $v$ yotgan daraxt hajmi kamida ikki baravar o'sadi. Hajm 1 dan $n$ gacha ko'pi bilan $\log_2 n$ marta ikkilana oladi.

Otalar zanjiri aylanib qolmaydi: ulashda ildiz otani boshqa daraxtdan oladi, siqishda esa uch o'z ildiziga ulanadi. Shuning uchun `find` doim ildizda to'xtaydi.

</details>

## Amalga oshirish

Jadvaldagi strelkalar — `parent` massivi, daraxtdagi uchlar soni — `sz`.

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<int> parent;  // parent[v] — v ning otasi; ildizda parent[v] == v
vector<int> sz;      // sz[r] — r ildizli daraxtdagi uchlar soni (faqat ildizda to'g'ri)

int find(int v) {
    if (parent[v] == v) return v;
    return parent[v] = find(parent[v]);  // yo'lni siqish: v endi ildizga qaraydi
}

bool unite(int a, int b) {
    a = find(a);
    b = find(b);
    if (a == b) return false;       // allaqachon bitta guruhda
    if (sz[a] < sz[b]) swap(a, b);  // a — kattaroq daraxt ildizi
    parent[b] = a;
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
    for (int v = 1; v <= n; v++) parent[v] = v;  // har bir uch alohida guruh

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

- `return parent[v] = find(parent[v]);` ikki ish qiladi: ildizni `parent[v]` ga yozadi va o'sha qiymatni qaytaradi.
- `union` — C++ ning kalit so'zi, shuning uchun funksiya nomi `unite`. U birlashtirish bo'lgan-bo'lmaganini qaytaradi.
- O'lchamlar teng bo'lsa, $a$ ning ildizi ildiz bo'lib qoladi.
- Rekursiya chuqurligi 18 chaqiruvdan oshmaydi: daraxtlar past.

## Misol

$n=5$. Bu safar o'lchamlar har xil va bitta keraksiz `union` bor. $a'$ va $b'$ — so'rov boshida topilgan ildizlar. $2\to1$ — 2 ning otasi 1 bo'ldi, ya'ni `parent[2] = 1`:

| № | So'rov | $a'$ | $b'$ | Harakat |
|---|---|---|---|---|
| 1 | $\mathtt{union\ 1\ 2}$ | $1$ | $2$ | $2\to1$ |
| 2 | $\mathtt{union\ 3\ 2}$ | $3$ | $1$ | $3\to1$ |
| 3 | $\mathtt{union\ 3\ 1}$ | $1$ | $1$ | hech narsa |
| 4 | $\mathtt{union\ 4\ 5}$ | $4$ | $5$ | $5\to4$ |
| 5 | $\mathtt{union\ 5\ 3}$ | ? | ? | ? |
| 6 | $\mathtt{same\ 5\ 2}$ | ? | ? | ? |

2-qadamda `sz[3] = 1`, `sz[1] = 2`. Kichigi kattasiga ulanadi, shuning uchun `swap` ishlaydi va 3 ning otasi 1 bo'ladi. 3-qadamda ildizlar bir xil, `unite` `false` qaytaradi.

Oxirgi ikki qatorni o'zingiz to'ldiring. 6-qadamda `parent` ning qaysi katagi o'zgaradi?

<details>
<summary>Tekshirish</summary>

| № | $a'$ | $b'$ | Harakat |
|---|---|---|---|
| 5 | $4$ | $1$ | $4\to1$ |
| 6 | $1$ | $1$ | `YES` |

5-qadamda `sz[4] = 2 < sz[1] = 3`, shuning uchun 4 pastga tushadi, `sz[1] = 5` bo'ladi. 6-qadamda `find(5)` 5 → 4 → 1 yo'lini yuradi va siqadi: `parent[5] = 1`.

</details>

## Murakkablik

O'lcham bo'yicha birlashtirishning o'zi bilan har bir `find` ko'pi bilan 18 ta uchni ko'radi. $2\cdot10^5$ ta so'rovda bu $2\cdot2\cdot10^5\cdot18=7{,}2\cdot10^6$ qadam, sodda usulda $3\cdot10^{10}$ edi.

Yo'lni siqish bilan bundan ham tez: umumiy vaqt **$O(n+q\,\alpha(n))$**. $\alpha(n)$ — **teskari Akkerman funksiyasi (inverse Ackermann function)**. U juda sekin o'sadi va amalda 4 dan oshmaydi, ya'ni bitta amal deyarli $O(1)$. Buni isbotsiz qabul qilamiz. "Ikki ko'rsatkich" darsidagi kabi, bu baho alohida amalga emas, hamma amallarning jami ishiga tegishli.

Xotira **$O(n)$**: ikkita `int` massiv. Qirralar saqlanmaydi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `parent`, `sz`, `find` va `unite` asosiy dasturdagidek tayyor.

### Guruhlar soni va eng katta guruh

"Har bir yangi yo'ldan keyin nechta guruh borligini va eng katta guruhda nechta qishloq borligini ayting."

`true` qaytargan har bir `unite` guruhlar sonini aynan 1 ga kamaytiradi. Eng katta guruh ham faqat shunda o'zgaradi:

```cpp
int comps = n, best = 1;
// har bir "union a b" so'rovida:
if (unite(a, b)) {
    comps--;
    best = max(best, sz[find(a)]);
}
```

Namuna oxirida `comps = 2`, `best = 4`. $v$ yotgan guruh o'lchami — `sz[find(v)]`.

### Ortiqcha qirralar va sikllar

"Tarmoqda $m$ ta kabel bor. Hech kim aloqadan uzilib qolmasligi sharti bilan eng ko'pi nechta kabelni olib tashlash mumkin?"

`unite(u, v)` `false` qaytarsa, $u$ va $v$ oldingi qirralar bilan bog'langan. Demak, bu qirra sikl yopadi va ortiqcha:

```cpp
int extra = 0;
for (int i = 0; i < m; i++) {
    int u, v;
    cin >> u >> v;
    if (!unite(u, v)) extra++;
}
```

$n=5$ va `1 2`, `2 3`, `3 1`, `4 5`, `5 4` qirralarida ortiqchasi 2 ta: `3 1` va `5 4`.

### Yo'llar buziladi: oxiridan boshlaymiz

"$m$ ta yo'ldan $q$ tasi birma-bir buziladi. Har bir buzilishdan keyin guruhlar sonini ayting."

DSU guruhni ikkiga ajrata olmaydi. Lekin buzilishlar oldindan ma'lum bo'lsa, vaqtni teskari yuritamiz: oxirgi holatdan boshlab, yo'llarni qaytadan quramiz. DSU — bu yerda yechimning bir qadami.

```cpp
// Avval buzilmaydigan hamma yo'llar unite qilinadi, comps — guruhlar soni.
for (int i = q - 1; i >= 0; i--) {
    ans[i] = comps;                            // i-buzilishdan keyingi holat
    if (unite(broken[i].first, broken[i].second)) comps--;
}
```

## Ko'p uchraydigan xatolar

### Otani ildiz deb hisoblash

`find` o'rniga `parent[a] == parent[b]` yoziladi. Namunada `union 2 4` dan keyin `parent[2] = 1`, `parent[4] = 3`. Shuning uchun `same 2 4` ga `YES` o'rniga `NO` chiqadi. Tuzatish: `find(a) == find(b)`.

### Boshlang'ich holatni unutish

`parent[v] = v` sikli yozilmasa, massivda faqat 0 lar turadi. Hamma `find` 0 ni qaytaradi, namunada to'rttala javob `YES` bo'ladi. Tuzatish: so'rovlardan oldin har bir uchni o'ziga ota qiling.

### O'lchamni ildiz bo'lmagan uchda o'qish

`sz[v]` faqat ildizda to'g'ri. Namuna oxirida `sz[6] = 1`, holbuki 6 ning guruhida 3 ta qishloq bor. Tuzatish: `sz[find(v)]`.

### Ildizlarni emas, uchlarning o'zini ulash

> [!WARNING]
> `unite` ichida `find` siz `parent[b] = a` deb yozilsa, ba'zi testlar baribir o'tadi. Qarshi misol: `union 1 2`, `union 3 2`, `same 1 2`. Ikkinchi so'rov 2 ning otasini 1 dan 3 ga o'zgartiradi, 1 esa guruhdan uzilib qoladi: `YES` o'rniga `NO`. Tuzatish: avval ikkala ildizni toping, keyin ildizlarni ulang.

## Xulosa

- DSU har bir guruhni daraxt qilib saqlaydi, guruhning vakili — ildiz.
- `find` ildizni topadi, `unite` ikki ildizni bitta yozuv bilan ulaydi.
- O'lcham bo'yicha birlashtirish chuqurlikni $\log_2 n$ dan oshirmaydi, yo'lni siqish esa yo'llarni qisqartirib boradi.
- `unite` `true` qaytarsa, guruhlar soni 1 ga kamaydi, `false` qaytarsa, qirra sikl yopdi.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "yo'l qo'shildi" va "bog'langanmi?" so'rovlari aralash keladi | DSU: `unite` va `find` |
| "har bir qo'shilishdan keyin nechta guruh, eng kattasi qancha?" | `comps` va `sz` |
| "qaysi qirra sikl yopadi?", "ortiqcha qirralar soni" | `unite` `false` qaytargan qirralar |
| qirralar o'chiriladi, hamma so'rovlar oldindan ma'lum | teskari tartibda birlashtirish |
| $n,q\le2\cdot10^5$, sodda usul har bir savolda DFS yurgizadi | DFS o'rniga DSU |

**Ishlamaydi:** qirralar o'chirilsa va javob darhol talab qilinsa, teskari tartib yordam bermaydi. Bir tomonlama yo'llarda ham DSU mos emas: $a$ dan $b$ ga borish mumkinligi $b$ dan $a$ ga qaytishni bildirmaydi.

**Adashtirmang:** hamma qirralar boshidan ma'lum bo'lsa, "Bog'liqlik komponentalari" darsidagi `comp` yetadi. DSU qirralar birma-bir qo'shilganda kerak.

Keyingi darsda DSU yordamida grafning hamma uchlarini eng arzon qirralar bilan bog'laymiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Kesishmaydigan to'plamlar tizimi | Disjoint set union (DSU), union–find | Guruhlarni birlashtiradigan va uch qaysi guruhda ekanini topadigan tuzilma. |
| Vakil | Representative | Guruhni ifodalovchi bitta uch, DSU da — ildiz. |
| Ildiz | Root | Otasi o'zi bo'lgan uch: `parent[r] == r`. |
| Chuqurlik | Depth | Uchdan ildizgacha bo'lgan qirralar soni. |
| O'lcham bo'yicha birlashtirish | Union by size | Kichik daraxt ildizini katta daraxt ildiziga ulash. |
| Yo'lni siqish | Path compression | `find` yo'lidagi uchlarni to'g'ridan-to'g'ri ildizga ulash. |
| Teskari Akkerman funksiyasi | Inverse Ackermann function | Juda sekin o'sadigan $\alpha(n)$, amalda 4 dan oshmaydi. |

### O'zingizni tekshiring

1. Qo'lda bajaring: $n=6$, `union 1 2`, `union 3 4`, `union 2 3`, `union 5 6`, `union 6 4`. Asosiy koddagi `unite` bilan oxirida `parent` va `sz[1]` qanday bo'ladi?
2. $n=10$, 12 ta `union` dan 4 tasida `unite` `false` qaytardi. Nechta guruh qoldi?
3. Bu yerda shu usul ishlaydimi? "Yo'llar quriladi va buziladi, har bir savolga darhol javob berish kerak." "Yo'llar faqat buziladi, hamma so'rovlar oldindan berilgan."
4. Xato qayerda? `if (sz[a] < sz[b]) swap(a, b);` qatori `a = find(a)` dan oldin turibdi.
5. Yo'lni siqish bo'lmasa, o'lcham bo'yicha birlashtirish bilan $n=1000$ da chuqurlik eng ko'pi qancha?

<details>
<summary>Javoblarni ko'rish</summary>

1. `parent`: 1, 1, 1, 1, 1, 5; `sz[1] = 6`. Oxirgi so'rovda `find(4)` yo'lni siqib `parent[4] = 1` qiladi, keyin 5 ning otasi 1 bo'ladi. 6 esa 5 ostida qoladi.
2. $12-4=8$ marta guruh kamaydi: $10-8=2$.
3. Birinchisiga yo'q. Ikkinchisiga ha: teskari tartibda yo'llar qo'shiladi.
4. `sz` ildiz bo'lmagan uchlarda o'qiladi va katta daraxt kichigining ostiga tushishi mumkin. Javoblar to'g'ri qoladi, lekin chuqurlik bahosi buziladi.
5. 9, chunki $2^9=512\le1000<1024$.

</details>
