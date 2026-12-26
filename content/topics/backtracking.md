---
summary: "Yechimni qadamma-qadam qurish, natija bermaydigan davomlarni kesish va tanlovdan keyin holatni tiklash."
prerequisites: [recursion, complete-search]
---

## Kirish

Labirintda ketyapsiz va yo'l boshi berk ko'chaga olib keldi. Boshidan boshlamaysiz: oxirgi burilishga qaytib, boshqa tomonga yurasiz. Yo'lakda "bu yoqda chiqish yo'q" degan yozuvni ko'rsangiz, unga kirmaysiz ham.

Bu darsda shunday qidiruvni dasturga aylantirasiz: yechimni bittalab quradi, foydasiz yo'ldan erta qaytadi va boshqasini sinaydi.

## Muammo

1 dan $n$ gacha sonlarni bir qatorga tering. Har bir son aynan bir marta ishlatilsin va yonma-yon turgan sonlar farqi kamida 2 bo'lsin. Shunday tartiblar nechta?

- **Kirish:** bitta butun son $n$.
- **Chiqish:** shartga mos tartiblar soni.
- **Cheklovlar:** $1\le n\le9$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4
```

Chiqish:

```text
2
```

Mos tartiblar: `2 4 1 3` va `3 1 4 2`. $n=1$ da qo'shnilar yo'q, yagona tartib mos keladi va javob 1.

Bu masalani "To'liq qidiruv: permutatsiyalar va qism to'plamlar" darsida yechganmiz. `next_permutation` har bir tartibni to'liq tuzadi, keyin qo'shnilarini tekshiramiz. $n=9$ da $9!=362\,880$ ta tartib bor. Har birida 8 ta qo'shni juftlik, jami ko'pi bilan $2\,903\,040$ ta tekshiruv. Bu vaqtga sig'adi.

Vaqt qayerga ketyapti? `1 2` bilan boshlanadigan tartibni olaylik. Uning farqi 1, demak u yaroqsiz. Davomiga nima yozmaylik, bu tuzalmaydi. Lekin sodda usul $n=9$ da shunday boshlanadigan $7!=5040$ ta tartibning hammasini oxirigacha tuzib chiqadi.

## G'oya

### Sonlarni bittalab qo'yamiz

$n=4$ ni qo'lda yechamiz. Bo'sh qatordan boshlab, har safar o'ng tomonga bitta son yozamiz. Yangi son oldingisidan kamida 2 ga farq qilishi kerak.

Chizmada har bir qator — qo'yilgan son, chuqurroq surilgani — uning davomi. `x` — qo'yib bo'lmaydigan son. Ishlatilgan sonlar ko'rsatilmagan.

```text
bo'sh
+-- 1
|   +-- 2  x
|   +-- 3
|   |   +-- 2  x
|   |   +-- 4  x
|   +-- 4
|       +-- 2
|       |   +-- 3  x
|       +-- 3  x
+-- 2
    +-- 1  x
    +-- 3  x
    +-- 4
        +-- 1
        |   +-- 3  topildi: 2 4 1 3
        +-- 3  x
```

1. 1 ni qo'yamiz. 2 mos emas: farq 1. Bu davomni darhol tashlaymiz.
2. 3 ni sinaymiz: `1 3`. Keyin 2 ham, 4 ham mos emas. Boshi berk ko'cha: 3 ni o'chirib, `1` ga qaytamiz.
3. 4 ni sinaymiz: `1 4`, keyin `1 4 2`. 3 qoldi, u mos emas. Yana ortga qaytamiz. 1 bilan boshlanadigan yechim yo'q ekan.
4. 2 ni qo'yamiz. 1 va 3 mos emas, 4 mos: `2 4`. Keyin 1 va 3: `2 4 1 3` topildi.

3 va 4 bilan boshlanadigan shoxlar ham shunday tekshiriladi. Ulardan yana bitta yechim chiqadi: `3 1 4 2`.

**Boshlanishi buzilgan qatorni davom ettirish befoyda. Uni shu joydayoq tashlab, oxirgi tanlovni o'chiramiz va keyingi sonni sinaymiz.**

### Backtracking

Hali tugamagan `2 4` kabi qator **qisman yechim (partial solution)** deyiladi. Yechimni bittalab quramiz, davomi tugagach oxirgi tanlovni bekor qilib, boshqasini sinaymiz. Bu usul **backtracking** deb ataladi.

Yuqoridagi chizma — **qidiruv daraxti (search tree)**: unda qisman yechimlar va ularning davomlari ko'rsatilgan. Javob bermasligi aniq bo'lgan shoxga kirmaslik **kesish (pruning)** deyiladi. Chizmada kesilgan joylar `x` bilan belgilangan.

Qatorni `path` massivida saqlaymiz. `used[x]` esa $x$ soni hozir qatorda bor-yo'qligini bildiradi.

1. Qatorda $n$ ta son bo'lsa, yechim topildi: javobni 1 ga oshiramiz va qaytamiz.
2. Aks holda 1 dan $n$ gacha sonlarni sinaymiz. Ishlatilganini va oxirgi songa mos kelmaganini o'tkazib yuboramiz.
3. Mos sonni `path` ga qo'shamiz, `used` da belgilaymiz va davomini rekursiya bilan quramiz.
4. Rekursiyadan qaytgach, sonni `path` dan ham, `used` dan ham o'chiramiz.

4-qadam **holatni tiklash (undo)** deyiladi. "Rekursiya asoslari" darsida har bir chaqiruvning o'z `n` qiymati bor edi. `path` va `used` esa hamma chaqiruvga umumiy, ular o'zi tiklanib qolmaydi.

> [!NOTE]
> To'xtang va o'ylang: `1 3` boshi berk chiqdi. 3 ni `path` dan o'chirdik, lekin `used[3]` ni o'chirish esdan chiqdi. Nima bo'ladi?

<details>
<summary>Javobni ko'rish</summary>

3 qatorda yo'q, lekin dastur uni ishlatilgan deb o'ylaydi va boshqa hech qachon qo'ymaydi. `2 4 1 3` topilmay qoladi. Shu xato bilan $n=4$ da dastur 2 o'rniga 0 chiqaradi.

</details>

Demak, tanlov nimani o'zgartirgan bo'lsa, hammasini tiklash kerak.

### Nega bu to'g'ri?

Dastur faqat qo'shnilari buzilgan qatorlarni tashlaydi. `1 2` da farq 1, keyin qo'yiladigan sonlar uni o'zgartirmaydi. Shuning uchun kesilgan shoxda yechim yo'q.

To'g'ri tartib esa yo'qolmaydi. `2 4 1 3` da har bir son qo'yilayotganda oldingisiga mos keladi, shuning uchun dastur uni oxirigacha quradi. Unga olib boradigan yo'l bitta, demak u bir marta sanaladi.

## Amalga oshirish

Chizmadagi har bir tugunga bitta `search()` chaqiruvi mos keladi. `path`, `used` va `answer` funksiyalardan tashqarida e'lon qilingan, shuning uchun hamma chaqiruv ularni ko'radi.

> [!NOTE] C++ eslatma: `vector` ning oxiri bilan ishlash
> `push_back(x)` oxiriga element qo'shadi, `pop_back()` oxirgisini o'chiradi, `back()` oxirgisini o'qiydi. `used.assign(n + 1, 0)` esa `used` ni $n+1$ ta nolga to'ldiradi.

```cpp
#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> path;
vector<int> used;
long long answer = 0;

void search() {
    if ((int)path.size() == n) {
        answer++;
        return;
    }

    for (int x = 1; x <= n; x++) {
        if (used[x]) continue;
        // Kesish: oxirgi son bilan farq juda kichik.
        if (!path.empty() && abs(path.back() - x) < 2) continue;

        path.push_back(x);
        used[x] = 1;

        search();

        // Boshqa sonni sinashdan oldin holatni tiklaymiz.
        used[x] = 0;
        path.pop_back();
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cin >> n;
    used.assign(n + 1, 0);

    search();
    cout << answer << '\n';
    return 0;
}
```

- `used` da $n+1$ ta katak bor, chunki sonlar 1 dan $n$ gacha.
- `path` bo'sh bo'lsa, `back()` ni o'qib bo'lmaydi. Shuning uchun avval `!path.empty()` tekshiriladi.
- Har bir chaqiruv qatorni bittaga uzaytiradi, demak rekursiya $n$ ta sondan keyin to'xtaydi.
- `answer` tiklanmaydi. U qidiruv holati emas, topilgan yechimlar soni.

## Misol

Endi $n=3$. "`used`" ustunida `used[1]`, `used[2]`, `used[3]` yonma-yon yozilgan. "Harakat" da `+` — son qo'shildi, `-` — olib tashlandi.

| № | Harakat | `path` | `used` |
|---|---|---|---|
| 1 | `+1` | `1` | `100` |
| 2 | `+3` | `1 3` | `101` |
| 3 | `-3` | `1` | `100` |
| 4 | `-1` | bo'sh | `000` |
| 5 | `+2` | `2` | `010` |
| 6 | `-2` | bo'sh | `000` |
| 7 | ? | ? | ? |
| 8 | ? | ? | ? |

3-qadamda `1 3` dan keyin faqat 2 qolgan edi, farqi 1. Shuning uchun 3 olib tashlandi. 6-qadamda ham shunday: 2 ga na 1, na 3 mos keladi.

7- va 8-qadamlarni o'zingiz to'ldiring. Dastur oxirida nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | Harakat | `path` | `used` |
|---|---|---|---|
| 7 | `+3` | `3` | `001` |
| 8 | `+1` | `3 1` | `101` |

2 yana mos emas. Keyin 1 va 3 olib tashlanadi, qator yana bo'sh qoladi. Uzunlik 3 ga biror marta ham yetmadi, dastur 0 chiqaradi.

</details>

## Murakkablik

Ish miqdori qidiruv daraxtidagi tugunlar soniga bog'liq. Dasturga hisoblagich qo'shib, `search()` necha marta chaqirilganini sanadik:

| $n$ | Kesishsiz | Kesish bilan |
|---|---|---|
| $4$ | $65$ | $17$ |
| $9$ | $986\,410$ | $167\,514$ |
| $10$ | $9\,864\,101$ | $1\,635\,971$ |

Kesish ishni taxminan 6 baravar kamaytirdi. Lekin o'sish tezligi deyarli o'zgarmadi: $n$ bittaga oshsa, ish yana 10 baravarcha ko'payadi.

Har bir chaqiruvda $n$ ta son sinaladi. Kesish qancha yordam berishini oldindan aytish qiyin, shuning uchun eng yomon holat olinadi: **$O(n\cdot n!)$**. Xotira $O(n)$: `path`, `used` va $n+1$ chuqurlikdagi rekursiya.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda kirish allaqachon o'qilgan.

### Faqat bitta yechim kerak bo'lsa

"Shartga mos tartiblardan istalgan bittasini chiqaring yoki yo'qligini ayting."

Funksiya endi "topildimi?" degan savolga javob qaytaradi. Topilsa, hamma chaqiruv darhol tugaydi va `path` tiklanmaydi: unda tayyor javob turibdi.

```cpp
bool findOne() {
    if ((int)path.size() == n) return true;
    for (int x = 1; x <= n; x++) {
        if (used[x]) continue;
        if (!path.empty() && abs(path.back() - x) < 2) continue;
        path.push_back(x);
        used[x] = 1;
        if (findOne()) return true;  // javob path da
        used[x] = 0;
        path.pop_back();
    }
    return false;
}
```

### Yig'indi bo'yicha kesish

"$n$ ta musbat son berilgan. Yig'indisi aynan $s$ bo'lgan nechta qism to'plam bor?"

Har bir son uchun ikki tanlov bor: olmaymiz yoki olamiz. Yig'indi $s$ dan oshsa, shoxni kesamiz, chunki musbat son uni faqat oshiradi.

```cpp
void go(int i, long long sum) {
    if (sum > s) return;  // kesish
    if (i == n) {
        if (sum == s) answer++;
        return;
    }
    go(i + 1, sum);         // a[i] ni olmaymiz
    go(i + 1, sum + a[i]);  // a[i] ni olamiz
}
```

`sum` — funksiya parametri, har bir chaqiruvda o'ziniki. Shuning uchun uni tiklash shart emas. Boshlanishi: `go(0, 0)`.

### Hamma yechimni oldindan yig'ish

"$q\le10^5$ ta so'rov: lug'aviy tartibda $k$-mos tartibni chiqaring."

Bu yerda backtracking — yechimning birinchi qadami. U bir marta ishlab, hamma yechimni saqlaydi. Keyin har bir so'rovga tayyor ro'yxatdan javob beramiz:

```cpp
vector<vector<int>> all;  // har bir elementi — bitta tartib
// search() da answer++ o'rniga:
all.push_back(path);
// so'rovga javob: all[k - 1]
```

Sonlarni kichigidan sinaymiz, shuning uchun ro'yxat lug'aviy tartibda chiqadi. $n=9$ da unda $47\,622$ ta tartib bor.

## Ko'p uchraydigan xatolar

### `used` ni tiklamaslik

`used[x] = 0;` qatori tushib qolsa, dastur ishlayveradi, lekin yechimlarni yo'qotadi: $n=4$ da 2 o'rniga 0. Tuzatish: har bir o'zgarishga juft qator yozing. `push_back` ga `pop_back`, `= 1` ga `= 0`.

### Natijani ham tiklash

`used` bilan birga `answer--` ham yozilsa, topilgan yechim o'chib ketadi. $n=1$ da 1 o'rniga 0 chiqadi. Tuzatish: faqat joriy tanlovga tegishli narsani tiklang.

### Asossiz kesish

> [!WARNING]
> `if (sum > s) return;` faqat manfiy son bo'lmaganda to'g'ri. Qarshi misol: $a=[12,-2]$, $s=10$. 12 da shox kesiladi va 1 o'rniga 0 chiqadi, holbuki $12+(-2)=10$. Tuzatish: kesishdan oldin "keyingi tanlovlar buni tuzata oladimi?" deb so'rang. Tuzata olsa, kesmang.

## Xulosa

- Yechimni bittalab quring va yaroqsiz davomga kirmang.
- Tanlash, rekursiya, tiklash — doim shu tartibda.
- Umumiy massivlarni tiklash kerak, funksiya parametrlarini esa yo'q.
- Faqat yechim bermasligi aniq bo'lgan shoxni kesing.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "nechta usul", $n\le10$, shart yonma-yon elementlarga | tartibni bittalab qurib, erta tekshiring |
| "istalgan bitta yechimni toping" | birinchi topilganda `true` qaytaring |
| musbat sonlar va "yig'indisi aynan $s$" | yig'indi oshib ketgan shoxni kesing |
| so'rovlar ko'p, yechimlar soni kam | hammasini bir marta yig'ib oling |
| sodda usul boshidayoq buzilgan variantni oxirigacha tuzadi | tekshiruvni qurish ichiga ko'chiring |

**Ishlamaydi:** $n$ katta bo'lsa. Yuqoridagi jadvalda $n$ ning har bir qo'shimcha birligi ishni 10 baravarcha oshirdi. $n=20$ da kesish ham qutqarmaydi. Bunday masalalar uchun kursda keyinroq boshqa usullar o'rganiladi.

**Adashtirmang:** shartni faqat to'liq variantda tekshirish mumkin bo'lsa, kesadigan narsa yo'q. Unda `next_permutation` yoki 0/1 hisoblagich soddaroq.

Keyingi darsda ikkilik sonlar bilan tanishamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Qisman yechim | Partial solution | Hali tugamagan, hozirgacha tanlangan qism. |
| Backtracking | Backtracking | Tanlab, davomini ko'rib, keyin tanlovni bekor qilib boshqasini sinash usuli. |
| Kesish | Pruning | Yechim bermasligi aniq shoxga kirmaslik. |
| Qidiruv daraxti | Search tree | Qisman yechimlar va ularning davomlari tasvirlangan daraxt. |
| Holatni tiklash | Undo | Tanlov kiritgan o'zgarishlarni bekor qilish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $n=5$, `path` da `3 1` turibdi. Keyin qaysi sonlarni qo'yish mumkin?
2. $n=2$ da javob nechta? Nega?
3. Xato qayerda? Dastur `path.back()` ni `path.empty()` ni tekshirmasdan o'qiydi.
4. Bu yerda shu usul ishlaydimi? $a$ da nollar ham bor, manfiy son yo'q. Yig'indi $s$ dan oshganda kesish mumkinmi?

<details>
<summary>Javoblarni ko'rish</summary>

1. 4 va 5. 1 va 3 ishlatilgan, 2 esa 1 dan atigi 1 ga farq qiladi.
2. 0. `1 2` da ham, `2 1` da ham farq 1.
3. Birinchi chaqiruvda `path` bo'sh, oxirgi element yo'q. Dastur begona xotirani o'qiydi.
4. Mumkin: 0 yig'indini kamaytirmaydi. Lekin yig'indi $s$ ga *teng* bo'lganda darhol to'xtash xato. $a=[5,0]$, $s=5$ da `5` va `5, 0` — ikki xil qism to'plam.

</details>
