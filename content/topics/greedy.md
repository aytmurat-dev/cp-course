---
summary: "Har qadamda eng yaxshi ko'ringan tanlov: tadbirlarni tanlash, almashtirish usuli bilan isbot va qarshi misollar."
prerequisites: [brute-force]
---

## Kirish

Maktab majlislar zaliga bir kunga 7 ta so'rov tushdi. Har birida tadbir qachon boshlanib, qachon tugashi yozilgan. Zalda bir vaqtda faqat bitta tadbir o'tadi. Zal mas'uli iloji boricha ko'p tadbirga ruxsat bermoqchi. "Kim ertaroq boshlasa, zal o'shaniki" degan qoida adolatli ko'rinadi, lekin u bilan 4 ta o'rniga atigi 2 ta tadbir o'tadi.

Bu darsda har qadamda bitta tanlov qilib javob quradigan algoritmlarni va to'g'ri tanlov qoidasini noto'g'risidan ajratishni o'rganasiz.

## Muammo

$n$ ta tadbir berilgan. $i$-tadbir zalni $[l_i,r_i)$ vaqt oralig'ida band qiladi: $l_i$ kiradi, $r_i$ kirmaydi. Bunday oraliq **yarim ochiq oraliq (half-open interval)** deyiladi. Demak, bir tadbir tugagan paytda keyingisi boshlanishi mumkin. Umumiy vaqti bor ikki tadbir **kesishadi**. Hech qaysi ikkitasi kesishmaydigan eng ko'p tadbirni tanlang.

- **Kirish:** birinchi qatorda $n$, keyingi $n$ ta qatorda $l_i$ va $r_i$.
- **Chiqish:** o'zaro kesishmaydigan tadbirlarning eng katta soni.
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
4
```

$[2,4)$, $[4,7)$, $[7,9)$ va $[10,12)$ ni olish mumkin: har biri oldingisi tugaganda yoki undan keyin boshlanadi.

Eng sodda usul — "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsidagidek barcha qism to'plamlarni ko'rib chiqish. Har biri uchun tadbirlar kesishmasligini tekshiramiz va eng kattasini olamiz.

Qism to'plamlar soni $2^n$. $n=40$ dayoq bu taxminan $1{,}1\cdot10^{12}$ ta, $n$ esa $2\cdot10^5$ gacha. Vaqtga sig'maydi.

Vaqt qayerga ketyapti? Sodda usul har bir tadbir uchun "olsak" va "olmasak" yo'llarining ikkalasini ham oxirigacha sinaydi. Ba'zi tadbirni olish aniq foydali bo'lsa ham, buni sezmaydi.

## G'oya

### Qaysi tadbirni birinchi olamiz?

Tadbirlarni bittalab olamiz va qarorimizdan qaytmaymiz. Qaysi qoida bilan tanlaymiz? Tabiiy ko'ringan ikki qoidani sinaymiz.

**Eng erta boshlanadigani.** Namunada bu $[1,10)$. U deyarli butun kunni egallaydi, undan keyin faqat $[10,12)$ sig'adi.

**Eng qisqasi.** Endi boshqa kirish: $[1,5)$, $[4,7)$, $[6,10)$. Eng qisqasi — $[4,7)$, lekin u qolgan ikkalasi bilan kesishadi.

| Qoida | Olindi | Eng yaxshisi |
|---|---|---|
| eng erta boshlanadigani | $2$ | $4$ |
| eng qisqasi | $1$ | $2$ |

Algoritm noto'g'ri javob beradigan aniq kirish **qarshi misol (counterexample)** deyiladi. Har bir qoidani rad etishga bitta qarshi misol yetdi.

Bizga nima muhim? Zal ertaroq bo'shasa, qolganlarga ko'proq vaqt qoladi. Shuning uchun **eng erta tugaydigan** tadbirni olib ko'ramiz. Namunadagi tadbirlarni tugash vaqti bo'yicha tartiblaymiz:

![Vaqt o'qida 7 ta tadbir, yuqoridan pastga tugash vaqti bo'yicha. 2–4, 4–7, 7–9 va 10–12 tanlangan, 3–6, 1–10 va 8–11 tashlangan.](/topics/greedy/greedy-tadbirlar.svg)

Yashil, uzluksiz chiziqli to'rtburchaklar — olingan tadbirlar, qizil, uzuq chiziqlilari — tashlanganlari. Yuqoridan pastga yuramiz:

1. $[2,4)$ hammadan erta tugaydi — olamiz. Zal 4 da bo'shaydi.
2. $[3,6)$ esa 3 da boshlanadi, zal hali band — tashlaymiz.
3. $[4,7)$ aynan zal bo'shagan paytda boshlanadi — olamiz.
4. $[7,9)$ ham shunday — olamiz. Zal endi 9 da bo'shaydi.
5. $[1,10)$ va $[8,11)$ 9 dan oldin boshlanadi — ikkalasini tashlaymiz.
6. $[10,12)$ sig'adi — olamiz. Jami 4 ta.

**Zalni eng erta bo'shatadigan tadbir qolganlarga eng ko'p joy qoldiradi.**

### Greedy algoritm

Javobni qadam-baqadam quradigan, har qadamda hozir eng yaxshi ko'ringan tanlovni qilib, unga qaytmaydigan algoritm **greedy algoritm (greedy algorithm)** deyiladi. "Backtracking" darsidagi qidiruv tanlovni bekor qilib, boshqasini sinar edi, greedy bunday qilmaydi. Shuning uchun u tez, lekin qoida noto'g'ri bo'lsa, jimgina noto'g'ri javob beradi.

1. Tadbirlarni tugash vaqti $r_i$ bo'yicha saralaymiz.
2. `last` — oxirgi olingan tadbirning tugash vaqti. Boshida u barcha $l_i$ dan kichik.
3. Tadbirlarni tartib bilan ko'ramiz. $l_i\ge$ `last` bo'lsa, tadbirni olamiz va `last` ga $r_i$ ni yozamiz.
4. Aks holda tadbirni tashlab ketamiz.

> [!NOTE]
> To'xtang va o'ylang: yangi tadbirni nega faqat oxirgi olingani bilan solishtiramiz? Oldingilari bilan kesishib qolsa-chi?

<details>
<summary>Javobni ko'rish</summary>

Olinganlar ichida eng kech tugaydigani — oxirgisi. Yangi tadbir u tugagandan keyin boshlansa, oldingilarining hammasidan ham keyin boshlanadi. Demak, bitta solishtirish yetadi.

</details>

### Nega bu to'g'ri?

Kimdir namunada $[3,6)$, $[7,9)$, $[10,12)$ ni tanladi deylik. Uning birinchi tadbirini bizning birinchi tanlovimiz $[2,4)$ ga almashtiramiz. $[2,4)$ ertaroq tugaydi, shuning uchun $[7,9)$ va $[10,12)$ ga xalaqit bermaydi. Tadbirlar soni o'zgarmadi.

Istalgan eng yaxshi javob bilan ham shunday qilish mumkin. Demak, eng erta tugaydiganini olish hech qachon zarar qilmaydi. Keyin qolgan tadbirlar bilan xuddi shu mulohaza takrorlanadi. Bunday isbot **almashtirish usuli (exchange argument)** deyiladi: eng yaxshi javobni yomonlashtirmasdan greedy tanloviga o'zgartiramiz.

<details>
<summary>To'liq isbot</summary>

$g$ — eng erta tugaydigan tadbir, $O$ — istalgan optimal javob, $o$ — undagi eng erta tugaydigani. $O$ dagi boshqa har bir $p$ tadbir $o$ dan keyin tugaydi va u bilan kesishmaydi, demak $l_p\ge r_o\ge r_g$. Shuning uchun $o$ ni $g$ ga almashtirsak, javob to'g'ri qoladi va hajmi o'zgarmaydi.

Demak, $g$ kirgan optimal javob bor. Unda qolgan $|O|-1$ ta tadbirning hammasi $l\ge r_g$ bo'lganlardan olingan. Greedy ham aynan shu tadbirlar ustida o'sha qoida bilan davom etadi. Bu kichikroq masala, induksiya bo'yicha greedy unda kamida $|O|-1$ ta tadbir topadi. $g$ bilan birga kamida $|O|$ ta.

</details>

## Amalga oshirish

Rasmda yuqoridan pastga yurganimiz — kodda saralangan massiv bo'ylab sikl. Zal bo'shaydigan vaqt — `last`.

> [!NOTE] C++ eslatma: `auto [r, l]`
> "Ikki ko'rsatkich" darsidagi `pair` ni eslang. `for (auto [r, l] : seg)` har bir juftlikni ikki o'zgaruvchiga ajratadi: `r` — birinchi element, `l` — ikkinchisi. Bu `seg[i].first` va `seg[i].second` yozuvining qulay shakli.

```cpp
#include <bits/stdc++.h>
using namespace std;

// seg[i] = {r, l}: tugash vaqti birinchi turadi,
// chunki sort juftliklarni birinchi elementi bo'yicha tartiblaydi.
int maxEvents(vector<pair<int, int>> seg) {
    sort(seg.begin(), seg.end());
    int count = 0;
    int last = -1;  // hamma l >= 0, birinchi tadbir albatta olinadi
    for (auto [r, l] : seg) {
        if (l >= last) {
            count++;
            last = r;
        }
    }
    return count;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<pair<int, int>> seg(n);
    for (int i = 0; i < n; i++) {
        int l, r;
        cin >> l >> r;
        seg[i] = {r, l};
    }

    cout << maxEvents(seg) << '\n';
    return 0;
}
```

- Kirishda avval $l$, keyin $r$ keladi, juftlikda esa tartib teskari: `{r, l}`.
- Tugash vaqtlari teng bo'lsa, tartib javobga ta'sir qilmaydi: ulardan ko'pi bilan bittasi olinadi.
- `int` yetadi: vaqtlar $10^9$ dan oshmaydi va ular qo'shilmaydi.
- Yechim alohida `maxEvents` funksiyasida turgani uchun uni boshqa yechim bilan solishtirish oson. Bu "Variantlar"da kerak bo'ladi.

## Misol

To'rtta tadbir: $[5,6)$, $[0,6)$, $[0,2)$, $[2,5)$. Ikkitasi bir vaqtda, 6 da tugaydi. Saralangandan keyin (`last` va `count` — qaror qabul qilingandan keyingi qiymatlar):

| № | $\mathtt{l}$ | $\mathtt{r}$ | $\mathtt{last}$ | $\mathtt{count}$ | Harakat |
|---|---|---|---|---|---|
| 1 | $0$ | $2$ | $2$ | $1$ | olamiz |
| 2 | $2$ | $5$ | $5$ | $2$ | olamiz |
| 3 | $0$ | $6$ | ? | ? | ? |
| 4 | $5$ | $6$ | ? | ? | ? |

1-qadamda `last` hali $-1$ edi, $0\ge-1$ bo'lgani uchun tadbir olindi. 2-tadbir birinchisi tugagan paytda boshlanadi, `>=` tufayli u ham olinadi.

Oxirgi ikki qatorni o'zingiz to'ldiring. 3- va 4-tadbirlar o'rnini almashtirsak, javob o'zgaradimi?

<details>
<summary>Tekshirish</summary>

3-qadam: $0<5$ — tashlaymiz, `last = 5`, `count = 2`.

4-qadam: $5\ge5$ — olamiz, `last = 6`, `count = 3`.

O'rinlari almashsa, avval $[5,6)$ olinadi, keyin $[0,6)$ tashlanadi. Javob baribir 3.

</details>

## Murakkablik

Saralash $O(n\log n)$, bitta o'tish $O(n)$. Umumiy vaqt **$O(n\log n)$**. $n=2\cdot10^5$ da bu taxminan $3{,}6\cdot10^6$ ta taqqoslash, 1 soniyaga bemalol sig'adi. Eng qimmat qism — saralash: tadbirlar tugash vaqti bo'yicha tayyor tartibda berilsa, $O(n)$ yetadi.

Sodda usul $n=40$ dayoq $1{,}1\cdot10^{12}$ ta qism to'plamni ko'rar edi. Xotira $O(n)$: $2\cdot10^5$ ta juftlik, taxminan 1,6 MB.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Kirish o'qilgan deb hisoblaymiz.

### Barcha kesmalarni teshadigan eng kam nuqta

"Sonlar o'qida $[l_i,r_i]$ kesmalar berilgan, ikkala chet ham kiradi. Eng kam nuqta qo'yingki, har bir kesmada kamida bitta nuqta bo'lsin."

Eng erta tugaydigan kesmaga baribir nuqta kerak. Uni iloji boricha o'ngga, kesmaning o'ng chetiga qo'yamiz: shunda u ko'proq boshqa kesmaga tushadi. `seg` yana `{r, l}` ko'rinishida saralangan, $l_i\ge0$:

```cpp
int points = 0;
int last = -1;  // oxirgi qo'yilgan nuqta
for (auto [r, l] : seg) {
    if (l > last) {  // bu kesmada hali nuqta yo'q
        points++;
        last = r;
    }
}
```

$[1,3]$, $[2,5]$, $[4,8]$, $[6,7]$, $[9,10]$ uchun 3 ta nuqta yetadi: 3, 7 va 10.

### Umumiy kutish vaqti

"Bitta kassaga $n$ ta mijoz keldi, $i$-mijozga xizmat $t_i$ daqiqa oladi. Navbatni shunday tuzingki, hammaning kutish vaqtlari yig'indisi eng kichik bo'lsin."

Bu yerda greedy — yechimning birinchi qadami: u faqat tartibni tanlaydi, javobni esa yig'indi hisoblaydi. Tez xizmat qilinadiganlar oldinda tursin. Qo'shni ikki mijozdan sekinrog'i oldinda tursa, o'rnini almashtirish yig'indini kamaytiradi:

```cpp
sort(t.begin(), t.end());
long long wait = 0, total = 0;  // wait — navbatdagi mijozning kutishi
for (int i = 0; i < n; i++) {
    total += wait;
    wait += t[i];
}
```

$t=[3,1,2]$ shu tartibda $0+3+4=7$ beradi, saralangach esa $0+1+3=4$.

### Greedy'ni brute force bilan tekshirish

"Qoida topdim, lekin isbotlay olmayapman. To'g'rimi?"

Greedy'ni sekin, lekin aniq to'g'ri yechim bilan ko'p tasodifiy kichik testlarda solishtiramiz. Bu **stress-test (stress testing)** deyiladi. `brute(seg)` — "Bitmask bilan qism to'plamlarni sanash" darsidagidek barcha qism to'plamlarni ko'radigan funksiya. `mt19937` — C++ dagi tasodifiy sonlar manbai: `rng() % 10` 0 dan 9 gacha son beradi.

```cpp
mt19937 rng(42);
for (int it = 1; it <= 2000; it++) {
    int n = rng() % 8 + 1;
    vector<pair<int, int>> seg(n);
    for (int i = 0; i < n; i++) {
        int l = rng() % 10;
        int r = l + 1 + rng() % 5;
        seg[i] = {r, l};
    }
    if (maxEvents(seg) != brute(seg)) {
        cout << "Farq topildi, test #" << it << '\n';
        break;
    }
}
```

`maxEvents` 2000 ta testning hammasidan o'tadi. "Eng qisqasini olamiz" degan qoida esa shu testlarning 66-sidayoq xato beradi.

> [!TIP]
> Testlar kichik bo'lsin: $n\le8$, vaqtlar 15 dan kichik. Shunda topilgan qarshi misolni qo'lda tahlil qilish oson.

## Ko'p uchraydigan xatolar

### Juftlikni `{l, r}` tartibida saqlash

`sort` birinchi element bo'yicha tartiblaydi. `{l, r}` saqlansa, dastur "eng erta boshlanadigani" qoidasiga aylanadi va namunada 4 o'rniga 2 chiqadi. Tuzatish: `{r, l}`.

### `>=` va `>` ni adashtirish

Asosiy kodda `l > last` yozilsa, namunada 4 o'rniga 3 chiqadi: 4 da tugab, 4 da boshlangan tadbirlar kesishgan deb hisoblanadi. Shartda "$r_i$ da ham zal band" deyilsa, aksincha, aynan `>` kerak. Tuzatish: chetlar kirish-kirmasligini shartdan aniqlang.

### `last` ni 0 dan boshlash

Nuqtalar masalasida `last = 0` bo'lsa, $[0,5]$ kesmasi tashlab ketiladi: 1 o'rniga 0 chiqadi. Tuzatish: `last` barcha $l_i$ dan kichik bo'lsin.

### Qoidani isbotsiz qabul qilish

Summani eng kam tanga bilan to'lash kerak. Tabiiy qoida: har safar sig'adigan eng katta tangani olamiz. $\{1,2,5,10\}$ tangalarida bu doim to'g'ri, bunday to'plam **kanonik tizim (canonical coin system)** deyiladi. $\{1,3,4\}$ tangalari va 6 summada esa greedy $4+1+1$ ni, ya'ni 3 ta tanga oladi. Holbuki $3+3$ — 2 ta.

> [!WARNING]
> Namunadan o'tish — isbot emas. "Eng qisqasi" qoidasi ham bizning namunada to'g'ri javob 4 ni beradi, $[1,5)$, $[4,7)$, $[6,10)$ da esa adashadi. Tuzatish: qoidani almashtirish usuli bilan isbotlang yoki stress-test qiling.

## Xulosa

- Greedy algoritm har qadamda bitta tanlov qiladi va unga qaytmaydi: tez, lekin faqat to'g'ri qoida bilan to'g'ri.
- Kesishmaydigan tadbirlar: tugash vaqti bo'yicha saralang, $l_i\ge$ `last` bo'lsa oling.
- To'g'rilik almashtirish usuli bilan isbotlanadi, noto'g'rilik esa bitta qarshi misol bilan.
- Isbot topilmasa, stress-test qiling.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "eng ko'p kesishmaydigan oraliq" | tugash vaqti bo'yicha saralash |
| "har bir kesmada kamida bitta nuqta bo'lsin" | nuqta eng erta tugaydigan kesmaning o'ng chetida |
| "qaysi tartibda bajarsak, yig'indi eng kichik" | ikki qo'shnini almashtirib, saralash qoidasini toping |
| $n\le2\cdot10^5$, sodda usul barcha $2^n$ tanlovni ko'radi | saralab, bitta o'tishda tanlash mumkinmi |

**Ishlamaydi:** bitta tanlov keyingilarini buzsa. $\{1,3,4\}$ tangalarida 4 ni olish $3+3$ yo'lini yopib qo'yadi. Bunday masalalar kursning keyingi qismida dinamik dasturlash bilan yechiladi.

**Adashtirmang:** "Backtracking" barcha tanlovlarni sinaydi va doim to'g'ri, lekin faqat kichik $n$ da ulguradi. $n\le20$ bo'lsa, to'liq qidiruv xavfsizroq: isbot kerak emas.

Keyingi darsda g'oyasi oddiy, lekin kodi uzun va xatoga moyil masalalarni ko'ramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Greedy algoritm | Greedy algorithm | Har qadamda hozir eng yaxshi ko'ringan tanlovni qilib, unga qaytmaydigan algoritm. |
| Yarim ochiq oraliq | Half-open interval | $[l,r)$: $l$ kiradi, $r$ kirmaydi. |
| Qarshi misol | Counterexample | Algoritm noto'g'ri javob beradigan aniq kirish. |
| Almashtirish usuli | Exchange argument | Eng yaxshi javobni yomonlashtirmasdan greedy tanloviga o'zgartirib isbotlash. |
| Kanonik tizim | Canonical coin system | Greedy doim eng kam tanga beradigan tangalar to'plami. |
| Stress-test | Stress testing | Ko'p tasodifiy kichik testlarda tez yechimni sekin, ishonchli yechim bilan solishtirish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $[1,3)$, $[2,5)$, $[3,4)$, $[4,6)$, $[5,8)$. Greedy qaysi tadbirlarni oladi?
2. Shu tadbirlarda $r_i$ payti ham band bo'lsa, kodda nima o'zgaradi va javob nechaga teng bo'ladi?
3. Uchta tadbirdan iborat qarshi misol tuzing: "eng erta boshlanadigani" qoidasi 1 ta, to'g'ri javob esa 2 ta tadbir bersin.
4. Bu yerda shu usul ishlaydimi? Tangalar $\{1,6,10\}$, summa 12, har safar eng katta tangani olamiz.
5. Xato qayerda? Tadbirlar `{r, l}` tartibida saqlangan, siklda esa `for (auto [l, r] : seg)` yozilgan.

<details>
<summary>Javoblarni ko'rish</summary>

1. $[1,3)$, $[3,4)$, $[4,6)$ — 3 ta.
2. Shart `l > last` bo'ladi. $[1,3]$ va $[4,6]$ olinadi, javob 2.
3. Masalan, $[1,10)$, $[2,3)$, $[4,5)$. Qoida $[1,10)$ ni oladi va boshqasiga joy qolmaydi.
4. Yo'q. Greedy $10+1+1$ — 3 ta tanga oladi, $6+6$ esa 2 ta.
5. Nomlar almashib qolgan: `l` da tugash, `r` da boshlanish vaqti turadi. Namunada dastur 4 o'rniga 7 chiqaradi. To'g'risi — `auto [r, l]`.

</details>
