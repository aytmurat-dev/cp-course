---
summary: "Satrdagi har bir harf necha marta uchrashini O(n) da sanash va anagramma, palindrom kabi masalalarni hal qilish."
prerequisites: [frequency-array, brute-force]
---

## Kirish

Stolda harfli kubiklar bor. Ulardan `olma` so'zini terdingiz. O'sha kubiklarning o'rnini almashtirsangiz, `olam` chiqadi. Lekin `lola` chiqmaydi: `l` bitta, kerak esa ikkita.

Ikkala so'z ham 200 000 harfli bo'lsa-chi? Kubiklarni surib sinash cho'zilib ketadi. Bu darsda satrdagi harflarni sanab, bir so'zdan ikkinchisini yasash mumkinligini bir zumda aniqlashni o'rganasiz.

## Muammo

Kichik lotin harflaridan iborat ikkita satr berilgan: $s$ va $t$. $s$ harflarining o'rnini almashtirib, $t$ ni hosil qilish mumkinmi? Shunday satrlar bir-birining **anagrammasi (anagram)** deyiladi. Masalan, `kitob` va `bokit` — anagrammalar.

- **Kirish:** birinchi qatorda $s$, ikkinchi qatorda $t$.
- **Chiqish:** anagramma bo'lsa `YES`, aks holda `NO`.
- **Cheklovlar:** satrlar uzunligi 1 dan $2\cdot10^5$ gacha.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
banana
nabana
```

Chiqish:

```text
YES
```

Ikkala satrda ham uchta `a`, ikkita `n` va bitta `b` bor.

Eng sodda usul — $s$ ning har bir harfi uchun uni ikkala satrda sanab chiqish:

```cpp
bool ok = (s.size() == t.size());
for (int i = 0; i < (int)s.size(); i++) {
    int inS = 0, inT = 0;
    for (char c : s) if (c == s[i]) inS++;
    for (char c : t) if (c == s[i]) inT++;
    if (inS != inT) ok = false;
}
```

Satr uzunligi $n$ bo'lsa, har bir harfga $2n$ ta, jami $2n^2$ ta taqqoslash ketadi. $n=2\cdot10^5$ da bu $8\cdot10^{10}$ ta — 1 soniyaga sig'maydi.

Vaqt qayerga ketyapti? `banana` da `a` uch marta bor, va dastur uni uch marta boshidan sanaydi. Holbuki har xil harflar bor-yo'g'i 26 ta.

## G'oya

### Har bir harfga bitta katak

"Chastota massivi" darsidagi jadvalni harflar uchun chizamiz. Avval `banana` ni o'qiymiz va har bir harf uchun uning katagiga 1 qo'shamiz. Keyin `nabana` ni sanaymiz:

| Harf | `a` | `b` | `n` | boshqa |
|---|---|---|---|---|
| `banana` | $3$ | $1$ | $2$ | $0$ |
| `nabana` | $3$ | $1$ | $2$ | $0$ |
| Farqi | $0$ | $0$ | $0$ | $0$ |

Hamma harf bir xil sonda: javob `YES`.

Endi ikkinchi so'z `bananb` bo'lsin. Oxirgi `a` o'rniga `b` keldi:

| Harf | `a` | `b` | `n` | boshqa |
|---|---|---|---|---|
| `banana` | $3$ | $1$ | $2$ | $0$ |
| `bananb` | $2$ | $2$ | $2$ | $0$ |
| Farqi | $1$ | $-1$ | $0$ | $0$ |

Bitta `a` ortib qoldi, bitta `b` yetmadi. Kubiklarni qanday sursak ham, `a` dan `b` yasab bo'lmaydi: `NO`.

E'tibor bering, bizga oxirgi qator — farqning o'zi yetadi. Uni bitta jadvalda hisoblasa bo'ladi: birinchi so'z harflari $+1$, ikkinchisiniki $-1$.

**Harflarning o'rni muhim emas, faqat soni muhim. Hamma farq 0 bo'lsa, satrlar anagramma.**

### Harfdan katak raqamiga

Massiv kataklari sonlar bilan raqamlanadi, bizda esa harflar. C++ da `char` ichida aslida son turadi. Har bir belgining bu raqami **ASCII kodi (ASCII code)** deyiladi. Kichik harflarning kodlari ketma-ket:

| Belgi | `a` | `b` | `c` | `n` | `z` |
|---|---|---|---|---|---|
| Kodi | $97$ | $98$ | $99$ | $110$ | $122$ |
| Katak | $0$ | $1$ | $2$ | $13$ | $25$ |

Kodlar 97 dan boshlanadi, bizga 0 dan kerak. Hammasidan `a` ning kodini ayiramiz: `c - 'a'`. Masalan, `'n' - 'a'` — $110-97=13$. Bu o'tgan darsdagi siljitishning o'zi, kodlarni yodlash shart emas.

Satrda uchrashi mumkin bo'lgan turli belgilar soni **alifbo hajmi (alphabet size)** deyiladi. Uni $k$ deb belgilaymiz, bizda $k=26$.

1. 26 ta katakli massivni 0 bilan to'ldiramiz.
2. $s$ ning har bir harfi uchun katakka 1 qo'shamiz.
3. $t$ ning har bir harfi uchun katakdan 1 ayiramiz.
4. Hamma katak 0 bo'lsa — `YES`, aks holda `NO`.

> [!NOTE]
> To'xtang va o'ylang: satrlar uzunligi har xil bo'lsa, hamma katak 0 bo'lib qolishi mumkinmi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. Kataklar yig'indisi — $s$ uzunligidan $t$ uzunligini ayirgani. Uzunliklar har xil bo'lsa, yig'indi 0 emas, demak kamida bitta katak ham 0 emas.

</details>

Demak, uzunliklarni alohida solishtirish shart emas. Lekin shunday tekshiruv ortiqcha ishni kamaytiradi.

### Nega bu to'g'ri?

Harflar o'rnini almashtirish ularning sonini o'zgartirmaydi. Shuning uchun anagrammalarda hamma farq 0 bo'ladi.

Teskarisi ham to'g'ri. `banana` va `nabana` da har bir harf teng sonda, demak birinchi so'zning kubiklari ikkinchisiga aynan yetadi. Ularni kerakli tartibda bittalab terib chiqamiz, hech biri ortib qolmaydi.

## Amalga oshirish

"Farqi" qatori kodda — `cnt` massivi. `cnt[0]` — `a` harfi uchun, `cnt[25]` — `z` uchun.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s, t;
    cin >> s >> t;

    // s harflari uchun +1, t harflari uchun -1.
    int cnt[26] = {};
    for (char c : s) cnt[c - 'a']++;
    for (char c : t) cnt[c - 'a']--;

    bool ok = (s.size() == t.size());
    for (int i = 0; i < 26; i++) {
        if (cnt[i] != 0) ok = false;
    }

    cout << (ok ? "YES" : "NO") << '\n';
    return 0;
}
```

- `int cnt[26] = {};` — bo'sh qavslar hamma katakni 0 qiladi. Bu 26 ta katakli oddiy massiv, `vector<int> cnt(26, 0)` ham xuddi shunday ishlaydi.
- `for (char c : s)` — satr harflarini birma-bir olish, "Ikkilik sonlar" darsidan tanish.
- `ok ? "YES" : "NO"` — qisqa `if`: `ok` rost bo'lsa `YES`, aks holda `NO`.
- Dastur `cnt[c - 'a']` ga faqat kichik harflarda murojaat qiladi. Boshqa belgi kelmasligini shart kafolatlaydi.

## Misol

$s$ — `abb`, $t$ — `aab`. Ikkalasida ham faqat `a` va `b` bor, uzunliklar teng. Anagramma bo'ladimi?

| № | `c` | Amal | $\mathtt{cnt[0]}$ | $\mathtt{cnt[1]}$ |
|---|---|---|---|---|
| 1 | `a` | $+1$ | $1$ | $0$ |
| 2 | `b` | $+1$ | $1$ | $1$ |
| 3 | `b` | $+1$ | $1$ | $2$ |
| 4 | `a` | $-1$ | $0$ | $2$ |
| 5 | `a` | $-1$ | ? | ? |
| 6 | `b` | $-1$ | ? | ? |

`cnt[0]` — `a` ning, `cnt[1]` — `b` ning katagi. 1–3-qadamlarda $s$, 4–6-qadamlarda $t$ o'qiladi. Qolgan 24 ta katak doim 0, shuning uchun ularni yozmadik.

Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur nima chiqaradi va qaysi harf aybdor?

<details>
<summary>Tekshirish</summary>

| № | `c` | Amal | $\mathtt{cnt[0]}$ | $\mathtt{cnt[1]}$ |
|---|---|---|---|---|
| 5 | `a` | $-1$ | $-1$ | $2$ |
| 6 | `b` | $-1$ | $-1$ | $1$ |

Javob `NO`. $-1$ — $t$ da bitta `a` ko'p, $1$ — $s$ da bitta `b` ko'p.

</details>

Katak vaqtincha manfiy bo'lishi xato emas: u ikki sonning farqi. Muhimi — oxirgi holat.

## Murakkablik

Ikkala satrni bir martadan o'qiymiz, keyin $k=26$ ta katakni tekshiramiz. Vaqt **$O(n+k)$**: $n=2\cdot10^5$ da taxminan $4\cdot10^5$ ta amal. Sodda usulda $8\cdot10^{10}$ ta edi — 200 000 baravar ko'p.

Satrlardan tashqari xotira $O(k)$: 26 ta `int`. Satr qancha uzun bo'lsa ham, jadval kattalashmaydi. O'tgan darsda jadvalga million katak kerak edi, chunki qiymatlar diapazoni katta edi. Harflarda diapazon juda kichik. Katakdagi son uzunlikdan oshmaydi, shuning uchun `int` yetadi.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar.

### Palindrom yasash

"$s$ ga eng kami bilan nechta harf qo'shsak, harflarining o'rnini almashtirib palindrom yasash mumkin bo'ladi?"

**Palindrom (palindrome)** chapdan ham, o'ngdan ham bir xil o'qiladi: `kiyik`, `abba`. Unda harflar ikki chetda juft-juft turadi, faqat o'rtadagi bitta harf juftsiz qolishi mumkin. Demak, toq marta uchragan harflar bittadan oshmasligi kerak. Bu yerda sanash — yechimning bir qadami:

```cpp
int cnt[26] = {};
for (char c : s) cnt[c - 'a']++;
int odd = 0;
for (int i = 0; i < 26; i++)
    if (cnt[i] % 2 == 1) odd++;
int need = max(0, odd - 1);
```

`aabbc` da faqat `c` toq: hech narsa qo'shilmaydi, `abcba` yasaladi. `aabc` da `b` va `c` toq, bitta harf qo'shish kerak.

### Jurnaldan harf qirqish

"$t$ jurnalidan harflarni qirqib olib, $s$ so'zini yozish mumkinmi? Ortgan harflar qolaveradi."

Masalan, `olam` dan `ola` ni yozish mumkin, `lola` ni esa yo'q: bitta `l` yetmaydi. Demak, tenglik shart emas, harflar yetishi kifoya. $t$ harflariga $+1$, $s$ harflariga $-1$ qilamiz va manfiy katak yo'qligini tekshiramiz:

```cpp
int cnt[26] = {};
for (char c : t) cnt[c - 'a']++;
for (char c : s) cnt[c - 'a']--;
bool ok = true;
for (int i = 0; i < 26; i++)
    if (cnt[i] < 0) ok = false;
```

### Boshqa belgilar

"Satrda raqamlar, katta harflar yoki ixtiyoriy belgilar bor."

Faqat katak raqami o'zgaradi:

- katta harflar: `cnt[c - 'A']`, 26 ta katak;
- raqamlar: `cnt[c - '0']`, 10 ta katak;
- ixtiyoriy ASCII belgilar: `cnt[c]`, 128 ta katak.

Harflarni emas, butun so'zlarni sanash kerak bo'lsa, `map<string, int>` ishlating: `freq[word]++`.

## Ko'p uchraydigan xatolar

### Siljitishni unutish

`cnt[c]++` yozilsa, katak raqami harfning kodi bo'ladi. `a` uchun bu `cnt[97]`, massivda esa atigi 26 ta katak bor: dastur massivdan chiqadi. Tuzatish: `cnt[c - 'a']++`.

### Faqat bor-yo'qligini tekshirish

"$s$ dagi har bir harf $t$ da ham bormi?" degan tekshiruv yetmaydi. Qarshi misol: `aab` va `abb`. Harflar bir xil, uzunlik ham teng, lekin to'g'ri javob — `NO`. Tuzatish: har bir harfning sonini solishtiring.

### Katta harflarni hisobga olmaslik

`'A' - 'a'` natijasi $65-97=-32$: manfiy indeks, dastur massivdan chiqadi. Shartda "lotin harflari" deyilsa, katta harf ham kelishi mumkin. Ular farqlanmasa, avval `c = tolower(c);` qiling: bu funksiya katta harfni kichigiga aylantiradi.

### Massivni nollamaslik

> [!WARNING]
> `int cnt[26];` deb yozilsa, kataklarda tasodifiy sonlar turishi mumkin. Kompyuteringizda ular 0 bo'lib chiqishi, tekshiruvchi tizimda esa javob buzilishi mumkin. Bir nechta test bo'lsa, eski sonlar ham qolib ketadi. Tuzatish: har bir test ichida `int cnt[26] = {};`.

## Xulosa

- `c - 'a'` kichik harfni 0 dan 25 gacha katak raqamiga aylantiradi.
- Satrlar anagramma — har bir harf ikkalasida teng sonda uchrasa.
- Ikki satrni bitta jadvalda solishtiramiz: biriga $+1$, ikkinchisiga $-1$.
- Palindrom yasash uchun toq marta uchragan harf bittadan oshmasin.
- Vaqt $O(n+k)$, jadval esa atigi 26 ta katak.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "harflar o'rnini almashtirib", "anagramma" | har bir harf soni teng bo'lsin |
| "palindrom yasash mumkinmi" | toq uchragan harflarni sanang |
| "harflaridan yozish mumkinmi", ortgani qoladi | hech bir katak manfiy bo'lmasin |
| raqamlar, katta harflar, boshqa belgilar | jadval o'sha, siljitish boshqa |
| satr $2\cdot10^5$ gacha, sodda usul bitta harfni qayta-qayta sanaydi | harflar 26 ta: ularni bir marta sanang |

**Ishlamaydi:** harflarning tartibi muhim bo'lsa. "`ab` satrda ketma-ket uchraydimi?" degan savolga sanoq javob bermaydi: `ab` va `ba` ning jadvali bir xil.

**Adashtirmang:** tayyor satr palindrommi yoki yo'qmi so'ralsa, sanash kerak emas. Birinchi harfni oxirgisi bilan, ikkinchisini oxiridan ikkinchisi bilan solishtiring. Sanash harflarni *joyini almashtirish mumkin* bo'lganda kerak.

Keyingi darsda massivni boshqacha tayyorlaymiz: istalgan oraliq yig'indisini bitta ayirish bilan topamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| ASCII kodi | ASCII code | Belgining kompyuterdagi raqami, masalan `a` uchun 97. |
| Alifbo hajmi | Alphabet size | Satrda uchrashi mumkin bo'lgan turli belgilar soni; kichik lotin harflarida 26. |
| Anagramma | Anagram | Boshqa satr harflarining o'rnini almashtirib hosil qilingan satr. |
| Palindrom | Palindrome | Chapdan ham, o'ngdan ham bir xil o'qiladigan satr. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $s$ — `salom`, $t$ — `lomas`. Qaysi kataklar 0 dan farq qiladi? Javob qanday?
2. `aabbcd` harflaridan palindrom yasash mumkinmi? `racecar` dan-chi?
3. Xato qayerda? Dastur `cnt` kataklarining yig'indisi 0 bo'lsa, `YES` chiqaradi.
4. Bu yerda shu usul ishlaydimi? Satrdagi ixtiyoriy ikki harfning o'rnini istalgancha almashtirish mumkin. Eng kichik lug'aviy tartibdagi satrni toping.

<details>
<summary>Javoblarni ko'rish</summary>

1. Hech qaysi: `s`, `a`, `l`, `o`, `m` ikkalasida bittadan. Javob `YES`.
2. `aabbcd` da `c` va `d` toq — mumkin emas. `racecar` da faqat `e` toq — mumkin, uning o'zi palindrom.
3. Yig'indi 0 bo'lishi faqat uzunliklar tengligini bildiradi. Qarshi misol: `ab` va `cc` — yig'indi 0, lekin javob `NO`. Har bir katakni alohida tekshirish kerak.
4. Ha. Harflarni sanab, `a` dan `z` gacha har birini chastotasicha marta chiqaramiz. Bu — sanab saralash.

</details>
