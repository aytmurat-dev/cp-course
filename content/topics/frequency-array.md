---
summary: "Qiymatlarning uchrash sonini oldindan sanash, so'rovlarga javob berish va qiymatlar diapazonini baholash."
prerequisites: [brute-force]
---

## Kirish

Sinfda ovoz berish o'tdi: har bir o'quvchi qog'ozga bitta nomzodning raqamini yozdi. "3-nomzod nechta ovoz oldi?" Qog'ozlarni birma-bir ko'rib, sanash mumkin. Keyin 1-nomzodni so'rashadi, keyin 4-nomzodni. Har safar hamma qog'ozni qaytadan ko'rasizmi?

Doskaga jadval chizib, har bir qog'oz uchun bitta belgi qo'ygan qulayroq. Bu darsda shunday jadvalni kodda tuzib, savollarga bir zumda javob berishni o'rganasiz.

## Muammo

$n$ ta butun son berilgan. Keyin $q$ ta savol keladi: $x$ qiymati shu sonlar orasida necha marta uchraydi? Dastur javob berishi kerak bo'lgan bunday savol **so'rov (query)** deyiladi. So'rovlar davomida sonlar o'zgarmaydi.

- **Kirish:** birinchi qatorda $n$ va $q$, ikkinchi qatorda $n$ ta qiymat, uchinchi qatorda $q$ ta so'rov qiymati.
- **Chiqish:** har bir so'rovga alohida qatorda javob.
- **Cheklovlar:** $1\le n,q\le2\cdot10^5$, $0\le a_i,x_j\le10^6$.
- Vaqt chegarasi: 2 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
7 3
3 1 3 5 1 3 2
3 4 1
```

Chiqish:

```text
3
0
2
```

3 uch marta, 1 ikki marta uchraydi. 4 umuman yo'q, javobi 0.

Eng sodda usul — har bir so'rovda butun massivni ko'rib chiqish:

```cpp
int count = 0;
for (int i = 0; i < n; i++)
    if (a[i] == x) count++;
```

Bitta so'rov — $n$ ta taqqoslash, hammasi $nq=200\,000\cdot200\,000=4\cdot10^{10}$ ta. Bu 2 soniyaga sig'maydi.

Vaqt qayerga ketyapti? 3 haqidagi so'rovda dastur 1, 5 va 2 ni ham ko'rib o'tdi, lekin ular haqida hech narsa yozib qo'ymadi. Keyingi so'rovda hammasi boshidan boshlanadi.

## G'oya

### Har bir qiymatga bitta katak

Namunani doskadagi jadval bilan yechamiz. Har bir qiymat uchun katak ochamiz, hammasiga 0 yozamiz. Keyin sonlarni chapdan o'ngga o'qiymiz va har safar bitta katakni 1 ga oshiramiz. Quyida har bir qator — bitta son o'qilgandan keyingi holat:

| O'qildi | $0$ | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|---|
| — | $0$ | $0$ | $0$ | $0$ | $0$ | $0$ |
| $3$ | $0$ | $0$ | $0$ | $1$ | $0$ | $0$ |
| $1$ | $0$ | $1$ | $0$ | $1$ | $0$ | $0$ |
| $3$ | $0$ | $1$ | $0$ | $2$ | $0$ | $0$ |
| $5$ | $0$ | $1$ | $0$ | $2$ | $0$ | $1$ |

Birinchi 3 kelganda 3-katakda 1 paydo bo'ldi, ikkinchi 3 kelganda u 2 ga aylandi. Boshqa kataklarga tegmadik. Qolgan uchta son — 1, 3, 2 — o'qilgach, ikkala massiv shunday bo'ladi:

| Massiv | $3$ | $1$ | $3$ | $5$ | $1$ | $3$ | $2$ |
|---|---|---|---|---|---|---|---|

| Qiymat | $0$ | $1$ | $2$ | $3$ | $4$ | $5$ |
|---|---|---|---|---|---|---|
| Soni | $0$ | $2$ | $1$ | $3$ | $0$ | $1$ |

Endi so'rovlarga javob beramiz. 3 haqida so'rashdi — 3-katakka qaraymiz: 3. 4 haqida — 0. 1 haqida — 2. Massivga qaytish kerak bo'lmadi: har bir so'rov bitta katakni o'qish.

**Qiymatning o'zi katak raqami bo'lsa, uning sonini qidirmasdan topamiz.**

### Chastota massivi

Qiymat necha marta uchrashi uning **chastotasi (frequency)** deyiladi. Chastotalar saqlanadigan massiv — **chastota massivi (frequency array)**. Kodda u `freq`: `freq[v]` — $v$ qiymatining chastotasi. Namunada `freq[3]` — 3.

Nechta katak kerak? Buni sonlar miqdori emas, ularning kattaligi hal qiladi. Bitta son bo'lsa ham, u $10^6$ ga teng bo'lishi mumkin va `freq[1000000]` katagi kerak bo'ladi. Qiymatlar yotadigan oraliq **qiymatlar diapazoni (value range)** deyiladi. Bizda u 0 dan $V=10^6$ gacha, demak $V+1$ ta katak kerak.

1. $V+1$ ta katakli `freq` ochib, hammasini 0 qilamiz.
2. Har bir o'qilgan `value` uchun `freq[value]++` bajaramiz.
3. Har bir $x$ so'roviga `freq[x]` ni chiqaramiz.

> [!NOTE]
> To'xtang va o'ylang: namunada "Soni" qatoridagi hamma sonlarni qo'shsak, nechchi chiqadi? Nega?

<details>
<summary>Javobni ko'rish</summary>

$0+2+1+3+0+1=7$. Har bir o'qilgan son aynan bitta katakni 1 ga oshirdi. Sonlar 7 ta, demak yig'indi ham 7.

</details>

Chastotalar yig'indisi doim $n$ ga teng. Bu bilan jadvalni tekshirish qulay.

### Nega bu to'g'ri?

Har qadamdan keyin `freq` shu paytgacha o'qilgan sonlarning aniq hisobini saqlaydi. Boshida hech narsa o'qilmagan, hamma katak 0. Yangi $v$ kelsa, faqat $v$ ning soni bittaga oshadi, boshqalarniki o'zgarmaydi. `freq[value]++` aynan shuni qiladi.

Namunada to'rtta son o'qilgach, jadvalda ikkita 3, bitta 1 va bitta 5 bor edi. $3,1,3,5$ da ham shunday. Hamma son o'qilgach, jadval butun massiv uchun to'g'ri.

## Amalga oshirish

Jadvaldagi "Soni" qatori kodda — `freq`, o'qilayotgan son — `value`.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, q;
    cin >> n >> q;

    const int MAX_VALUE = 1000000;
    vector<int> freq(MAX_VALUE + 1, 0);

    for (int i = 0; i < n; i++) {
        int value;
        cin >> value;
        freq[value]++;
    }

    // Jadval tayyor: har bir so'rov — bitta katak.
    for (int i = 0; i < q; i++) {
        int x;
        cin >> x;
        cout << freq[x] << '\n';
    }

    return 0;
}
```

- `MAX_VALUE + 1` ta katak: indekslar 0 dan boshlanadi, oxirgisi `MAX_VALUE` bo'lishi kerak.
- Massivning o'zini saqlamaymiz: son o'qilishi bilan jadvalga yoziladi.
- Chastota $n=2\cdot10^5$ dan oshmaydi, shuning uchun `int` yetadi.
- `x` ham 0 dan $10^6$ gacha ekani shartda aytilgan. Aks holda `freq[x]` massivdan chiqib ketardi.

## Misol

$n=5$, sonlar $2,0,2,0,2$, so'rovlar $2,1,0$. Bu yerda 0 ham oddiy qiymat, 1 esa umuman uchramaydi. Faqat birinchi uchta katakni yozamiz, qolganlari doim 0. Jadvalda `f` — `freq`:

| № | $\mathtt{value}$ | $\mathtt{f[0]}$ | $\mathtt{f[1]}$ | $\mathtt{f[2]}$ |
|---|---|---|---|---|
| 1 | $2$ | $0$ | $0$ | $1$ |
| 2 | $0$ | $1$ | $0$ | $1$ |
| 3 | $2$ | $1$ | $0$ | $2$ |
| 4 | $0$ | ? | ? | ? |
| 5 | $2$ | ? | ? | ? |

Har bir qatorda faqat bitta katak o'zgaradi. Qaysi biri ekanini `value` ustuni aytadi. 1-katak esa oxirigacha 0 bo'lib qoladi: 1 haqidagi so'rovga ham alohida `if` yozish shart emas.

Oxirgi ikki qatorni o'zingiz to'ldiring. Keyin uchta so'rovga javob bering: dastur nima chiqaradi?

<details>
<summary>Tekshirish</summary>

| № | $\mathtt{value}$ | $\mathtt{f[0]}$ | $\mathtt{f[1]}$ | $\mathtt{f[2]}$ |
|---|---|---|---|---|
| 4 | $0$ | $2$ | $0$ | $2$ |
| 5 | $2$ | $2$ | $0$ | $3$ |

Javoblar: 3, 0, 2. Tekshirish: $2+0+3=5$ — sonlar miqdoriga teng.

</details>

## Murakkablik

Kataklarni nollash — $V+1$ ta amal, sonlarni sanash — $n$ ta, so'rovlar — $q$ ta. Umumiy vaqt **$O(V+n+q)$**. Eng katta cheklovda bu $10^6+4\cdot10^5=1{,}4\cdot10^6$ ta amal, sodda usulda $4\cdot10^{10}$ ta edi.

Bitta so'rovga javob — $O(1)$. Lekin butun dastur $O(1)$ emas: jadvalni tayyorlash ham vaqt oladi. $n=1$ bo'lganda ham bir million katak nollanadi.

Xotira $O(V)$. `int` 4 bayt, demak $10^6+1$ ta katak taxminan 4 MB. $V=10^9$ bo'lganda esa 4 GB kerak bo'lardi va 256 MB ga sig'masdi. Shuning uchun avval qiymatlar diapazoniga qarang.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Birinchi ikkitasida `freq` va `MAX_VALUE` asosiy dasturdagidek tayyor.

### Hammasini teng qilish

"$n$ ta sondan eng kami bilan nechtasini o'zgartirsak, hamma son teng bo'ladi?"

Eng ko'p uchragan qiymatni qoldirib, boshqalarini shunga o'zgartiramiz. Eng ko'p uchragan qiymat **moda (mode)** deyiladi. Chastota bu yerda — yechimning bir qadami:

```cpp
int mode = 0;
for (int v = 0; v <= MAX_VALUE; v++) {
    if (freq[v] > freq[mode]) mode = v;
}
// Javob: n - freq[mode]
```

Namunada moda — 3, javob $7-3=4$. Shu siklda `freq[v] > 0` bo'lgan kataklarni sanasak, turli qiymatlar soni chiqadi.

### Sanab saralash

"$10^6$ ta o'quvchining 0 dan 100 gacha ballari berilgan. Ballarni o'sish tartibida chiqaring."

Qiymatlarni kichikdan kattaga ko'rib, har birini chastotasicha marta chiqaramiz. Bu **sanab saralash (counting sort)** deyiladi:

```cpp
for (int v = 0; v <= MAX_VALUE; v++) {
    for (int times = 0; times < freq[v]; times++)
        cout << v << ' ';
}
```

Namunadan `1 1 2 3 3 3 5` chiqadi. Ichki sikl jami $n$ marta aylanadi, vaqt $O(V+n)$.

### Manfiy va juda katta qiymatlar

"Haroratlar $-50$ dan $50$ gacha." yoki "Qiymatlar $10^9$ gacha."

Manfiy son indeks bo'la olmaydi. Hamma qiymatga 50 ni qo'shamiz: $-50$ endi 0-katakka, $50$ esa 100-katakka tushadi. Bu **siljitish (offset)** deyiladi. Kataklar 101 ta: `freq[value + 50]++`.

$10^9$ gacha qiymatlarga massiv sig'maydi. `map` faqat uchragan qiymatlarni saqlaydi, har bir amali esa $O(\log n)$.

> [!NOTE] C++ eslatma: `find` va `auto`
> `freq.find(x)` kalit turgan joyni qaytaradi, kalit bo'lmasa — `freq.end()`. Bu joyning turi uzun yoziladi, `auto` uni kompilyatorga topshiradi. `it->first` — kalit, `it->second` — uning qiymati.

```cpp
map<int, int> freq;
// Har bir o'qilgan son uchun:
freq[value]++;
// Har bir so'rov uchun:
auto it = freq.find(x);
if (it == freq.end()) cout << 0 << '\n';
else cout << it->second << '\n';
```

## Ko'p uchraydigan xatolar

### Massivni $n$ o'lchamda ochish

`vector<int> freq(n)` yozilsa, katak raqami qiymat ekani unutilgan. Qarshi misol: $n=1$, son $5$. Bitta katak bor, `freq[5]` esa massivdan chiqadi. Tuzatish: o'lcham — eng katta qiymatdan bitta ko'p.

### Oxirgi katakni unutish

`vector<int> freq(MAX_VALUE)` da oxirgi indeks — $999\,999$. Kirishda $10^6$ uchrasa, dastur massivdan chiqadi. Kichik testlarda bu ko'rinmaydi. Tuzatish: `MAX_VALUE + 1`.

### Indeks bilan qiymatni almashtirib yuborish

`freq[i]++` yozilsa, qiymat emas, uning o'rni sanaladi. Namunada hamma o'rin bir martadan uchraydi: 3 haqidagi so'rovga 3 o'rniga 1 chiqadi. Tuzatish: `freq[value]++`, massiv saqlangan bo'lsa, `freq[a[i]]++`.

### Testlar orasida jadvalni to'liq tozalash

> [!WARNING]
> Bir faylda $10^4$ ta test bo'lsin. Har testda $10^6$ ta katakni nollash $10^{10}$ ta amal: javob to'g'ri, lekin vaqt tugaydi. Umuman tozalamasak, eski test sonlari yangisiga qo'shiladi. Tuzatish: test oxirida faqat shu testda uchragan qiymatlarning kataklarini 0 ga qaytaring.

## Xulosa

- `freq[v]` — $v$ qiymati necha marta uchragani.
- Har bir son bitta katakni oshiradi, har bir so'rov bitta katakni o'qiydi.
- Massiv o'lchami qiymatlar diapazoniga bog'liq, $n$ ga emas.
- Manfiy qiymatlarga siljitish, juda kattalariga `map` kerak.
- Chastotalar yig'indisi doim $n$.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "necha marta uchraydi", so'rovlar ko'p, qiymatlar $10^6$ gacha | chastota massivi |
| "eng ko'p uchragan", "hammasini teng qiling", "nechta turli" | `freq` bo'yicha bitta sikl |
| qiymatlar kichik, sonlar juda ko'p, tartib kerak | sanab saralash |
| qiymatlar manfiy | siljitish |
| qiymatlar $10^9$ gacha | `map` |

**Ishlamaydi:** elementlarning o'rni muhim bo'lsa. $[1,2,1]$ va $[1,1,2]$ ning chastotalari bir xil. Shuning uchun "teng sonlar yonma-yon turibdimi?" degan savolga `freq` javob bera olmaydi. Bunda massivning o'ziga qarash kerak.

**Adashtirmang:** so'rov bitta bo'lsa, "Brute force va Big-O" darsidagi oddiy sikl yetadi: $n$ ta taqqoslash. Jadval so'rovlar ko'p bo'lganda foyda beradi.

Keyingi darsda shu jadvalni harflar uchun tuzamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| So'rov | Query | Dastur javob berishi kerak bo'lgan alohida savol. |
| Chastota | Frequency | Qiymat necha marta uchrashi. |
| Chastota massivi | Frequency array | $v$-katagida $v$ qiymatining chastotasi turadigan massiv. |
| Qiymatlar diapazoni | Value range | Qiymatlar yotadigan oraliq: eng kichigidan eng kattasigacha. |
| Moda | Mode | Eng ko'p uchragan qiymat. |
| Siljitish | Offset | Indeks manfiy bo'lmasligi uchun hamma qiymatga bir xil son qo'shish. |
| Sanab saralash | Counting sort | Qiymatlarni chastotasicha marta, o'sish tartibida chiqarish. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: $[4,2,4,0,2]$ uchun `freq[0]` dan `freq[4]` gacha kataklarni yozing.
2. Shu massivda yuqoridagi `mode` kodi 2 ni tanlaydimi yoki 4 ni?
3. Xato qayerda? Qiymatlar $-100$ dan $100$ gacha. Dastur 200 ta katak ochib, `freq[value + 100]++` bajaradi.
4. Bu yerda shu usul ishlaydimi? $n,q\le2\cdot10^5$, qiymatlar $10^6$ gacha. So'rov: "$l$-elementdan $r$-elementgacha $x$ necha marta uchraydi?"

<details>
<summary>Javoblarni ko'rish</summary>

1. $1,0,2,0,2$. Yig'indi 5 — sonlar miqdoriga teng.
2. 2 ni. Ikkalasining chastotasi 2, lekin 2 oldin ko'riladi. Shart `>` bo'lgani uchun teng chastota modani almashtirmaydi.
3. $100+100=200$-katak kerak, oxirgisi esa 199. $-100$ dan $100$ gacha 201 ta qiymat bor.
4. Bitta `freq` yetmaydi: u butun massivni sanaydi, oraliqni bilmaydi. Oraliq so'rovlarining bir turini "Prefiks yig'indi" darsida ko'ramiz.

</details>
