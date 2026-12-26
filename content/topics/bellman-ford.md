---
summary: "Vaznlari manfiy bo'lishi mumkin bo'lgan grafda eng qisqa yo'llarni topish va manfiy sikllarni aniqlash."
prerequisites: [dijkstra]
---

## Kirish

Kompyuter o'yinida xonalar orasida bir tomonlama portallar bor. Ko'p portal qahramonning energiyasini oladi, ba'zilari esa energiya qo'shadi. Qahramon har bir xonaga eng kam energiya sarflab yetmoqchi. Portallar halqa hosil qilsa, u aylanib yurib, cheksiz energiya ham to'plashi mumkin.

Bu darsda narxlar manfiy bo'lganda ham eng arzon yo'lni topishni va shunday foydali halqalarni aniqlashni o'rganasiz.

## Muammo

$n$ ta xona va $m$ ta portal bor. $u\to v$ portali $w$ energiya oladi. $w<0$ bo'lsa, u $|w|$ energiya qo'shadi. Bu — yo'naltirilgan vaznli graf. $s$ xonadan har bir xonagacha masofani, ya'ni eng kam sarfni toping.

Ba'zi xonalarga borishda halqani qayta-qayta aylanib, sarfni istalgancha kamaytirish mumkin. Ular uchun `-INF` chiqaring.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$, $v$, $w$ — $u\to v$ qirrasi; oxirgi qatorda $s$.
- **Chiqish:** bitta qatorda $n$ ta qiymat: $1,2,\dots,n$ uchlargacha masofa. Yetib bo'lmaydigan uch uchun `INF`, sarfi istalgancha kamayadigan uch uchun `-INF`.
- **Cheklovlar:** $1\le n\le2500$, $0\le m\le5000$, $1\le u,v,s\le n$, $|w|\le10^9$. Sirtmoq va karrali qirralar bo'lishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
9 9
1 2 4
1 3 5
3 2 -3
2 4 2
4 5 2
5 6 1
6 5 -2
6 7 3
8 9 -5
1
```

Chiqish:

```text
0 2 5 4 -INF -INF -INF INF INF
```

2 ga to'g'ri portal 4 turadi, 3 orqali esa $5-3=2$. $5\to6\to5$ halqasi $1-2=-1$ turadi: har aylanishda sarf 1 ga kamayadi. 7 ga ham shu halqa orqali boriladi. 8 va 9 ga 1 dan yo'l yo'q.

"Deykstra algoritmi" darsida ko'rdik: manfiy vaznda yakunlangan uchga keyin arzonroq yo'l topilishi mumkin. Sodda usul — uchlari takrorlanmaydigan hamma yo'llarni sanash. Hamma juft uchlari tutashgan 20 ta uchli grafda bitta juftlik orasida ham bunday yo'llar $1{,}7\cdot10^{16}$ tadan ko'p.

Vaqt qayerga ketyapti? Ko'p yo'llarning boshi bir xil, sodda usul esa ularni har safar boshidan hisoblaydi. Har bir uchda eng yaxshi natijani saqlab, uni oldinga uzatish yetadi.

## G'oya

### Hamma qirralarni qayta-qayta ko'ramiz

Deykstra "avval qaysi uch?" deb o'ylaydi, manfiy vaznlar esa shu tartibni buzadi. Biz tartibni o'ylamaymiz: hamma qirralarni kirishdagi tartibda birma-bir relaksatsiya qilamiz. Keyin boshidan yana, yana.

![Namuna graf: 9 ta uch, 9 ta yo'naltirilgan vaznli qirra. 5 va 6 uchlar orasidagi vazni −1 bo'lgan halqa qizil rangda.](/topics/bellman-ford/bellman-ford-graf.svg)

Sariq sonlar — musbat vaznlar, qizil sonlar — manfiy. Qalin qizil strelkalar — foydali halqa. Boshida `dist[1] = 0`, qolganlari `INF`. Birinchi aylanib chiqish:

1. $1\to2$: `dist[2] = 4`. $1\to3$: `dist[3] = 5`.
2. $3\to2$: $5-3=2$, bu 4 dan kichik. `dist[2] = 2`.
3. $2\to4$: $2+2=4$. $4\to5$: $4+2=6$. $5\to6$: $6+1=7$.
4. $6\to5$: $7-2=5$, bu 6 dan kichik. `dist[5] = 5`. $6\to7$: $7+3=10$.
5. $8\to9$: 8 ga hali yetilmagan, bu qirrani o'tkazib yuboramiz.

Shu ishni takrorlaymiz. Jadvalda har bir aylanib chiqishdan keyingi `dist`, ustunlar — 2–7-uchlar:

| № | $2$ | $3$ | $4$ | $5$ | $6$ | $7$ |
|---|---|---|---|---|---|---|
| 1 | $2$ | $5$ | $4$ | $5$ | $7$ | $10$ |
| 2 | $2$ | $5$ | $4$ | $4$ | $6$ | $9$ |
| 3 | $2$ | $5$ | $4$ | $3$ | $5$ | $8$ |
| … | … | … | … | … | … | … |
| 8 | $2$ | $5$ | $4$ | $-2$ | $0$ | $3$ |

2, 3, 4 uchlar darhol joyiga tushdi. 5, 6, 7 esa har safar 1 ga kamayadi va to'xtamaydi.

Halqasiz yo'lda uchlar takrorlanmaydi. 9 ta uchdan ko'pi bilan 8 ta qirrali yo'l tuzish mumkin. Demak, haqiqiy eng qisqa yo'llar 8 marta aylanib chiqishda albatta topiladi.

**$n-1$ marta aylanib chiqqandan keyin ham kamayadigan son — foydali halqa belgisi.**

### Bellman–Ford algoritmi

Bu usul **Bellman–Ford algoritmi (Bellman–Ford algorithm)** deyiladi. Hamma qirralarni bir marta ko'rib chiqish — **davra (round)**. Vaznlari yig'indisi manfiy bo'lgan yo'naltirilgan sikl — **manfiy sikl (negative cycle)**. Namunada bu $5\to6\to5$.

1. `dist[s] = 0`, qolganlari `INF`.
2. $n-1$ ta davra o'tkazamiz: har bir $u\to v$ qirrasini relaksatsiya qilamiz. `dist[u]` hali `INF` bo'lsa, qirrani o'tkazib yuboramiz.
3. Davrada hech narsa o'zgarmasa, keyingilari ham o'zgartirmaydi. Shu yerda to'xtaymiz — bu **erta to'xtash (early exit)**.
4. Yana $n$ ta davra o'tkazamiz. Endi kamayishi mumkin bo'lgan `dist[v]` ga darhol `-INF` yozamiz.

4-qadamni namunada ko'raylik. $5\to6$: $-2+1=-1$, bu 0 dan kichik, demak `dist[6] = -INF`. Keyin $6\to5$ va $6\to7$ qirralari `-INF` ni 5 va 7 ga uzatadi.

> [!NOTE]
> To'xtang va o'ylang: $1\to2\to3\to4$ zanjirida har bir vazn 1. Qirralar teskari tartibda berilgan: $3\to4$, $2\to3$, $1\to2$. Nechta davrada hamma masofalar topiladi? To'g'ri tartibda-chi?

<details>
<summary>Javobni ko'rish</summary>

Teskari tartibda uchta. 1-davrada faqat 2 ga, 2-davrada 3 ga, 3-davrada 4 ga yetiladi. To'g'ri tartibda bitta davra yetadi: qiymat zanjir bo'ylab bir yo'la o'tib ketadi.

</details>

Demak, qirralar tartibi tezlikka ta'sir qiladi, natijaga esa yo'q.

### Nega bu to'g'ri?

Bitta narsa doim to'g'ri: **$k$ ta davradan keyin `dist[v]` ko'pi bilan $k$ ta qirrali eng qisqa yo'ldan uzun emas.** Masalan, 2 ga $1\to3\to2$ yo'li ikki qirrali, demak u ko'pi bilan ikki davrada topiladi. Har bir davra yo'lni kamida bitta qirraga uzaytiradi. Manfiy sikl xalaqit bermasa, eng qisqa yo'lda $n-1$ tadan ko'p qirra bo'lmaydi.

<details>
<summary>To'liq isbot</summary>

$k$ bo'yicha induksiya. $k$ ta qirrali yo'lning oxirgi qirrasi $u\to v$ bo'lsin. $k-1$ davradan keyin `dist[u]` yo'lning boshidan uzun emas. $k$-davrada $u\to v$ relaksatsiya qilinadi, demak `dist[v]` butun yo'ldan uzun emas. Yo'lda musbat yoki nol sikl bo'lsa, uni olib tashlaymiz, yo'l uzaymaydi. Shuning uchun masofasi chekli uch $n-1$ davradan keyin kamaymaydi.

Endi yetib boriladigan manfiy siklni olaylik. Uning hech bir qirrasi `dist` ni kamaytirmasin: har bir $u\to v$ da `dist[v]` ko'pi bilan `dist[u]` $+w$. Bularni sikl bo'ylab qo'shsak, `dist` lar qisqaradi va vaznlar yig'indisi manfiy emas bo'lib chiqadi — ziddiyat. Demak, 4-qadamning birinchi davrasida siklda `-INF` paydo bo'ladi. Qolgan $n-1$ davra uni yetib boriladigan hamma uchlarga yetkazadi.

</details>

## Amalga oshirish

Rasmdagi har bir strelka kodda — `edges` ro'yxatining bitta elementi. "Graflar va ularni saqlash" darsidagi qirralar ro'yxatini eslang.

> [!NOTE] C++ eslatma: `struct`
> `struct Edge { int u, v, w; };` uchta sonni bitta tur ichiga yig'adi. `Edge e;` deb yaratamiz, maydonlarini `e.u`, `e.v`, `e.w` deb olamiz. `pair` da ikkita qiymat turadi, bu yerda esa nechta kerak bo'lsa, shuncha. `auto [u, v, w]` uni ham maydonlarga ajratadi.

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;  // "hali yetib borilmagan" belgisi

struct Edge {
    int u, v, w;  // u -> v qirra, vazni w
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    vector<Edge> edges(m);
    for (int i = 0; i < m; i++) cin >> edges[i].u >> edges[i].v >> edges[i].w;
    int s;
    cin >> s;

    vector<long long> dist(n + 1, INF);
    dist[s] = 0;
    for (int pass = 1; pass <= n - 1; pass++) {
        bool changed = false;
        for (auto [u, v, w] : edges) {
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                changed = true;
            }
        }
        if (!changed) break;  // keyingi davralar ham hech narsani o'zgartirmaydi
    }

    // Hali ham kamayadigan masofa cheksiz kamayadi. -INF ni qirralar bo'ylab tarqatamiz.
    for (int pass = 1; pass <= n; pass++)
        for (auto [u, v, w] : edges)
            if (dist[u] != INF && dist[u] + w < dist[v]) dist[v] = -INF;

    for (int v = 1; v <= n; v++) {
        if (dist[v] == INF) cout << "INF";
        else if (dist[v] == -INF) cout << "-INF";
        else cout << dist[v];
        cout << (v == n ? '\n' : ' ');
    }

    return 0;
}
```

- `pass` — davra raqami, `changed` — davrada biror son o'zgardimi.
- `long long` shart. Bitta davrada qiymat ko'pi bilan $m\cdot10^9$ ga kamayadi. $n$ ta davrada bu $2500\cdot5000\cdot10^9=1{,}25\cdot10^{16}$, ya'ni `-INF` dan ancha uzoq.
- `-INF` dan chiqqan qirra ham "kamayadi" shartidan o'tadi. Shuning uchun uni tarqatishga alohida kod kerak emas.

## Misol

Endi $n=5$, $s=1$ va qirralar shu tartibda: `2 3 -1`, `1 2 2`, `3 4 5`, `5 4 -9`. 5-uchga yo'l yo'q. Ustunlar — davradan keyingi `dist`, chiziqcha — `INF`:

| $\mathtt{pass}$ | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|
| 1 | $0$ | $2$ | — | — | — |
| 2 | ? | ? | ? | ? | ? |
| 3 | ? | ? | ? | ? | ? |

1-davrani qirrama-qirra kuzataylik. $2\to3$ ko'rilganda `dist[2]` hali `INF` edi, 3 ga hech narsa yozilmadi. Keyin $1\to2$ qirrasi `dist[2]` ga 2 yozdi. $3\to4$ da `dist[3]` yana `INF`. $5\to4$ esa hamma davrada o'tkazib yuboriladi: 5 ga yetib bo'lmaydi. Aks holda $-9$ bizni aldagan bo'lardi.

Qolgan ikki davrani o'zingiz to'ldiring. $n-1=4$, lekin sikl qachon to'xtaydi?

<details>
<summary>Tekshirish</summary>

| $\mathtt{pass}$ | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|
| 2 | $0$ | $2$ | $1$ | $6$ | — |
| 3 | $0$ | $2$ | $1$ | $6$ | — |

3-davrada hech narsa o'zgarmadi, `changed` `false` bo'lib qoldi. `break` ishlaydi va 4-davra bajarilmaydi. Javob: `0 2 1 6 INF`.

</details>

## Murakkablik

Ko'pi bilan $n-1$ ta oddiy va $n$ ta `-INF` davrasi bor, har birida $m$ ta qirra ko'riladi. Vaqt **$O(nm)$**. Eng katta cheklovda bu $2\cdot2500\cdot5000=2{,}5\cdot10^7$ ta tekshiruv. Biz erta to'xtash yordam bermaydigan testda o'lchadik: 0,03 soniya atrofida.

Xotira **$O(n+m)$**: qirralar ro'yxati va `dist`.

Deykstra tezroq: $n=m=2\cdot10^5$ da u $7\cdot10^6$ ga yaqin amal bajaradi, Bellman–Ford esa $4\cdot10^{10}$ dan ko'p. Vaznlar manfiy bo'lmasa, Deykstrani tanlang.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `s`, `edges` va `INF` asosiy dasturdagidek tayyor.

### Manfiy siklni chiqarish

"O'yinning biror joyida cheksiz energiya beradigan halqa bormi? Bo'lsa, undagi xonalarni aylanish tartibida chiqaring."

Endi $s$ yo'q, sikl grafning istalgan joyida bo'lishi mumkin. Hamma uchlarga 0 vaznli qirrasi bor **xayoliy manba (virtual source)** qo'shilgan deb tasavvur qilamiz. Unda hamma `dist` 0 dan boshlanadi.

Bellman–Ford bu yerda birinchi qadam. $n$-davrada kamaygan `x` topilsa, `parent` bo'ylab $n$ marta orqaga yuramiz va albatta sikl ichiga tushamiz. Keyin siklni bir marta aylanib chiqamiz.

```cpp
vector<long long> dist(n + 1, 0);  // xayoliy manbadan hammaga 0
vector<int> parent(n + 1, 0);
int x = 0;
for (int pass = 1; pass <= n; pass++) {
    x = 0;  // shu davrada oxirgi kamaygan uch
    for (auto [u, v, w] : edges) {
        if (dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            parent[v] = u;
            x = v;
        }
    }
}
// x == 0 bo'lsa, manfiy sikl yo'q. Aks holda:
for (int i = 0; i < n; i++) x = parent[x];
vector<int> cycle = {x};
for (int v = parent[x]; v != x; v = parent[v]) cycle.push_back(v);
cycle.push_back(x);
reverse(cycle.begin(), cycle.end());
```

Namunada `6 5 6` chiqadi.

### Ko'pi bilan $k$ ta qirrali yo'l

"$s$ dan har bir shaharga ko'pi bilan $k$ ta reys bilan eng arzon qanday uchsa bo'ladi?"

Boshida `dist[s] = 0`, qolganlari `INF`. $k$ ta davra o'tkazamiz. Lekin oddiy davrada qiymat bir yo'la bir necha qirradan o'tib ketishi mumkin. Shuning uchun har bir davra faqat **oldingi** davra natijalariga tayanadi:

```cpp
for (int pass = 1; pass <= k; pass++) {
    vector<long long> prev = dist;  // oldingi davra natijalari
    for (auto [u, v, w] : edges)
        if (prev[u] != INF) dist[v] = min(dist[v], prev[u] + w);
}
```

Namunada 2 ga $k=1$ da 4, $k=2$ da 2 energiya ketadi. Qirralar soni cheklangani uchun manfiy sikl ham xavfli emas.

## Ko'p uchraydigan xatolar

### `INF` dan relaksatsiya qilish

`dist[u] != INF` sharti tushib qolsa, yetilmagan uchdan "yo'l" paydo bo'ladi. Qarshi misol: $n=3$, bitta `2 3 -5` qirrasi, $s=1$. 3-uch uchun `INF` o'rniga `999999999999999995` chiqadi. Tuzatish: shartni ikkala siklda ham yozing.

### `-INF` ni bitta davrada tarqatish

Bitta tekshiruv davrasi `-INF` ni hamma uchga yetkazmasligi mumkin. Qarshi misol: $n=2$, qirralar `2 1 1`, `1 2 1`, `2 2 -2`, $s=1$. To'g'ri javob `-INF -INF`, bitta davra bilan esa `0 -INF` chiqadi. Tuzatish: $n$ ta davra.

### Siklni faqat $s$ dan qidirish

"Grafda manfiy sikl bormi?" deb so'ralsa, `INF` bilan boshlangan `dist` faqat $s$ dan yetib boriladigan siklni ko'radi. Qarshi misol: $n=3$, qirralar `2 3 -1`, `3 2 -1`, $s=1$. Sikl bor, lekin natija `0 INF INF`. Tuzatish: hamma `dist` ni 0 dan boshlang.

### Ikki tomonlama manfiy qirra

> [!WARNING]
> Ikki tomonlama yo'lning vazni manfiy bo'lsa, uning o'zi manfiy sikl: borib-qaytish $2w<0$ turadi. Qarshi misol: qirralar `1 2 -1` va `2 1 -1`, $s=1$ — `-INF -INF` chiqadi. Kod to'g'ri ishlayapti. Bunday shartni ko'rsangiz, yo'lda uchlar takrorlanishi mumkinmi, qayta o'qing.

## Xulosa

- Bellman–Ford hamma qirralarni davra-davra relaksatsiya qiladi, vaznlar manfiy bo'lishi mumkin.
- Eng qisqa yo'lda ko'pi bilan $n-1$ ta qirra bor, shuning uchun $n-1$ davra yetadi.
- Undan keyin ham kamaysa, manfiy sikl bor. `-INF` ni yana $n$ ta davra bilan tarqatamiz.
- Vaqt $O(nm)$. `dist[u] != INF` sharti va `long long` shart.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "eng kam sarf", ba'zi vaznlar manfiy | Bellman–Ford |
| "cheksiz foyda olsa bo'ladimi?" | $n$-davrada kamayish bormi |
| "foydali halqani chiqaring" | `dist` 0 dan, `parent` bilan sikl |
| "ko'pi bilan $k$ ta reys" | `prev` bilan $k$ ta davra |
| $nm$ ko'paytma $10^8$ gacha | hamma qirralarni $n$ marta ko'rish sig'adi |

**Ishlamaydi:** uchlari takrorlanmaydigan eng qisqa yo'l so'ralib, grafda manfiy sikl bo'lsa. Usul siklni aylanib o'tishni ham yo'l deb biladi. Bu ancha qiyin masala.

**Adashtirmang:** Deykstra har bir uchni bir marta yakunlaydi va manfiy vaznda adashadi. Bellman–Ford hech narsani yakunlangan demaydi, buning evaziga sekinroq.

Keyingi darsda hamma juft uchlar orasidagi masofalarni bitta jadvalda topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Bellman–Ford algoritmi | Bellman–Ford algorithm | Hamma qirralarni $n-1$ marta relaksatsiya qilib, manfiy vaznli grafda masofalarni topish. |
| Manfiy sikl | Negative cycle | Vaznlari yig'indisi manfiy bo'lgan yo'naltirilgan sikl. |
| Davra | Round (pass) | Hamma qirralarni bir marta relaksatsiya qilish. |
| Erta to'xtash | Early exit | Hech narsa o'zgarmagan davradan keyin siklni tugatish. |
| Xayoliy manba | Virtual source | Hamma uchlarga 0 vaznli qirrasi bor deb tasavvur qilingan qo'shimcha uch. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: namunada $6\to5$ ning vazni $-2$ emas, $-1$ bo'lsa, javob qanday bo'ladi?
2. $n=3$, qirralar `1 1 -1` va `1 2 5`, $s=1$. Dastur nima chiqaradi?
3. Bu yerda shu usul ishlaydimi? $n,m\le2\cdot10^5$, hamma vaznlar musbat.
4. Xato qayerda? "Ko'pi bilan $k$ ta reys" kodida `prev[u]` o'rniga `dist[u]` yozilgan. Namunada $k=1$ da 7 ga masofa nechta chiqadi?

<details>
<summary>Javoblarni ko'rish</summary>

1. `0 2 5 4 6 7 10 INF INF`. Halqaning vazni endi 0, u foyda bermaydi.
2. `-INF -INF INF`. Manfiy sirtmoq ham manfiy sikl, 2 ga u orqali boriladi.
3. To'g'ri javob beradi, lekin $4\cdot10^{10}$ ta tekshiruv vaqtga sig'maydi. Deykstra kerak.
4. `INF` o'rniga 10. Qiymat bitta davrada bir necha qirradan o'tib ketadi, 7 ga esa bitta reys bilan borib bo'lmaydi.

</details>
