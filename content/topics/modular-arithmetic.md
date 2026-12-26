---
summary: "Qoldiqlar bilan qo'shish, ayirish, ko'paytirish va a^n mod m ni tez darajaga ko'tarish bilan O(log n) da topish."
prerequisites: [binary-numbers, recursion]
---

## Kirish

Devordagi soat 9 ni ko'rsatib turibdi. 100 soatdan keyin nechani ko'rsatadi? $9+100=109=9\cdot12+1$, demak 1 ni. Soat to'liq aylanishlarni eslamaydi, unga faqat 12 ga bo'lgandagi qoldiq kerak.

Dasturlash masalalarida ham shunday bo'ladi. Javob minglab xonali son chiqsa, uning o'zi emas, qoldig'i so'raladi.

Bu darsda qoldiqlar bilan hisoblashni va $a^n$ ning qoldig'ini tez topishni o'rganasiz. $n=10^{18}$ bo'lsa ham, 60 ta qadam yetadi.

## Muammo

"EKUB, EKUK va Evklid algoritmi" darsida $a\bmod b$ belgisini ishlatgan edik. Butun $a$ va musbat $m$ uchun $a=q\cdot m+r$, $0\le r<m$ bo'lsa, $r$ soni $a$ ning $m$ ga bo'lgandagi **qoldig'i (remainder)** deyiladi. $m$ esa **modul (modulus)** deyiladi. Masalan, $17\bmod5=2$.

$T$ ta so'rov berilgan. Har birida $a^n\bmod(10^9+7)$ ni toping. $0^0=1$ deb hisoblanadi.

- **Kirish:** birinchi qatorda $T$, keyingi $T$ ta qatorda $a$ va $n$.
- **Chiqish:** har bir so'rovga alohida qatorda javob.
- **Cheklovlar:** $1\le T\le10^5$, $0\le a\le10^9$, $0\le n\le10^{18}$.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
4
2 10
1000000000 2
7 0
3 1000000006
```

Chiqish:

```text
1024
49
1
1
```

$2^{10}=1024$ moduldan kichik, qoldiq — sonning o'zi. Ikkinchi so'rovda $10^{18}=(10^9+7)(10^9-7)+49$. Uchinchisida $7^0=1$. To'rtinchi javobning sababi "Variantlar" bo'limida.

Eng sodda usul — $a$ ga $n$ marta ko'paytirish:

```cpp
long long res = 1;
for (long long i = 0; i < n; i++) res = res * a % MOD;
```

$n=10^{18}$ da bitta so'rovga $10^{18}$ ta ko'paytirish kerak. Soniyasiga $10^8$ ta amal desak, bu 300 yildan ortiq.

Vaqt qayerga ketyapti? $2^5=32$ ni topgan bo'lsak, $2^{10}=32\cdot32$ ga bitta ko'paytirish yetadi. Sodda usul esa yana besh marta ko'paytiradi: tayyor natijadan foydalanmaydi.

## G'oya

### $2^{10}$ ni kvadratlar bilan yig'amiz

2 ni ketma-ket kvadratga ko'taramiz: har safar sonni o'ziga ko'paytiramiz.

$$
2\to4\to16\to256
$$

Bular $2^1$, $2^2$, $2^4$, $2^8$. Uchta ko'paytirish bilan sakkizinchi darajaga yetdik.

Bizga $2^{10}$ kerak. $10=8+2$, demak $2^{10}=2^8\cdot2^2=256\cdot4=1024$. Darajalardan 8 va 2 ni oldik, 1 va 4 ni qoldirdik.

Bu "Ikkilik sonlar" darsidagi toshlarning o'zi: $10=1010_2$. Qaysi toshni olishni bitlar aytadi. Bitlarni o'sha darsdagidek o'ngdan o'qiymiz: `n % 2` va `n / 2`. Jadvalda $a$ — joriy kvadrat, $res$ — hozirgacha yig'ilgan ko'paytma.

| № | $n$ | Bit | $a$ | $res$ |
|---|---|---|---|---|
| 1 | $10$ | $0$ | $2$ | $1$ |
| 2 | $5$ | $1$ | $4$ | $4$ |
| 3 | $2$ | $0$ | $16$ | $4$ |
| 4 | $1$ | $1$ | $256$ | $1024$ |

1. 10 juft: $res$ o'zgarmaydi. $a$ kvadratga ko'tariladi, $n$ ikkiga bo'linadi.
2. 5 toq: $res$ ni 4 ga ko'paytiramiz.
3. 2 juft: $res$ o'zgarmaydi.
4. 1 toq: $4\cdot256=1024$. Keyin $n=0$, to'xtaymiz.

**Har qadamda $n$ ikki baravar kamayadi, shuning uchun qadamlar soni $n$ ga emas, uning bitlari soniga teng.**

### Tez darajaga ko'tarish

Bu usul **tez darajaga ko'tarish (binary exponentiation)** deyiladi.

1. `res = 1` dan boshlaymiz.
2. $n$ toq bo'lsa, `res` ni `a` ga ko'paytiramiz.
3. `a` ni kvadratga ko'taramiz.
4. $n$ ni 2 ga bo'lamiz. $n>0$ bo'lsa, 2-qadamga qaytamiz.

> [!NOTE]
> To'xtang va o'ylang: $3^{13}$ da `res` qaysi darajalarga ko'paytiriladi? $13=1101_2$.

<details>
<summary>Javobni ko'rish</summary>

$13=8+4+1$, demak $3^1$, $3^4$ va $3^8$ ga: $3\cdot81\cdot6561=1\,594\,323$. $3^2$ olinmaydi, chunki 1-bit nolga teng.

</details>

### Sonlar juda katta bo'lsa-chi?

$2^{1000}$ `long long` ga sig'maydi. Lekin soatni eslang: to'liq aylanishlarni tashlab yuborsak ham, natija to'g'ri chiqadi. $23\cdot40$ ni 7 modul bo'yicha ikki xil hisoblaymiz:

- to'g'ridan-to'g'ri: $23\cdot40=920$, $920\bmod7=3$;
- avval qoldiqlar: $23\bmod7=2$, $40\bmod7=5$, $2\cdot5=10$, $10\bmod7=3$.

Javob bir xil. Shunday bo'lishining sababi — 7 ga karrali qism qoldiqqa ta'sir qilmaydi.

> [!IMPORTANT]
> Qo'shish, ayirish va ko'paytirishda qoldiqni istalgan oraliq qadamda olish mumkin. Oxirgi qoldiq o'zgarmaydi.

23 va 2 ning 7 ga bo'lgandagi qoldig'i teng. Bu **taqqoslama (congruence)** deyiladi va $23\equiv2\pmod7$ deb yoziladi. Demak, hisobda 23 o'rniga 2 ni ishlatish mumkin.

Manfiy sonda ehtiyot bo'ling. $-17=(-4)\cdot5+3$, demak $(-17)\bmod5=3$. C++ esa `-17 % 5` uchun $-2$ beradi. Tuzatish: `(x % m + m) % m`.

### Nega aynan $10^9+7$?

- U tub son, shuning uchun u bo'yicha bo'lish ham mumkin ("Variantlar" bo'limi).
- Ikki qoldiq yig'indisi ko'pi bilan $2\,000\,000\,012$, bu `int` ga sig'adi.
- Ikki qoldiq ko'paytmasi $10^{18}$ atrofida, bu `long long` ga sig'adi.

### Nega bu to'g'ri?

Jadvalning har bir qadamida $res\cdot a^n$ ni hisoblab ko'ring. Boshida $1\cdot2^{10}$, keyin $1\cdot4^5$, $4\cdot16^2$, $4\cdot256^1$. Hammasi 1024. Bu — **o'zgarmas shart**: $res\cdot a^n$ doim izlangan darajaga teng.

Oxirida $n=0$, $a^0=1$ va javob `res` ning o'zida qoladi. Qoldiq olish esa hech narsani buzmaydi, chunki bu yerda faqat ko'paytirish bor.

<details>
<summary>To'liq isbot</summary>

Ko'paytirish qoidasi. $a=q_1m+r_1$, $b=q_2m+r_2$ bo'lsin. Unda $ab=(q_1q_2m+q_1r_2+q_2r_1)\,m+r_1r_2$. Birinchi qo'shiluvchi $m$ ga karrali, demak $ab\equiv r_1r_2\pmod m$. Qo'shishda $a+b=(q_1+q_2)m+r_1+r_2$, ayirishda ham shunday.

O'zgarmas shart. $n$ juft bo'lsa, $a^n=(a^2)^{n/2}$: `a` ni kvadratga ko'tarib, $n$ ni ikkiga bo'lsak, ko'paytma o'zgarmaydi. $n$ toq bo'lsa, $a^n=a\cdot(a^2)^{(n-1)/2}$: ortiqcha bitta $a$ `res` ga o'tadi.

</details>

## Amalga oshirish

Jadvaldagi `n`, `a` va `res` ustunlari kodda ham shu nomda.

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

long long power(long long a, long long n) {
    a %= MOD;                                 // asos MOD dan kichik bo'lsin
    long long res = 1;
    while (n > 0) {
        if (n % 2 == 1) res = res * a % MOD;  // joriy bit 1
        a = a * a % MOD;
        n /= 2;
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t;
    cin >> t;
    while (t--) {
        long long a, n;
        cin >> a >> n;
        cout << power(a, n) << '\n';
    }
    return 0;
}
```

- `long long` shart: `a * a` $10^{18}$ atrofiga yetadi, keyin `% MOD` uni yana kichraytiradi.
- $n=0$ da sikl aylanmaydi va 1 qaytadi. Shartdagi $0^0=1$ ham shu bilan bajariladi.
- `while (t--)` — $t$ marta aylanadigan sikl.
- Shu ishni rekursiya bilan ham yozish mumkin: avval $a^{\lfloor n/2\rfloor}$ topiladi, keyin u kvadratga ko'tariladi. $n$ toq bo'lsa, yana $a$ ga ko'paytiriladi.

## Misol

Qoldiq ishini ko'rish uchun kichik modul olamiz: `MOD = 7`, $a=3$, $n=13$. `res` va `a` ustunlarida shu qadamdan *keyingi* qiymatlar turibdi.

| № | `n` | Toq? | `res` | `a` |
|---|---|---|---|---|
| 1 | $13$ | ha | $3$ | ${9\to2}$ |
| 2 | $6$ | yo'q | $3$ | $4$ |
| 3 | ? | ? | ? | ? |
| 4 | ? | ? | ? | ? |

$9\to2$ yozuvi qoldiq olinganini bildiradi: $3\cdot3=9$, $9\bmod7=2$. Ko'paytma 7 dan kichik bo'lsa, faqat uning o'zi yozilgan. Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur nima qaytaradi?

<details>
<summary>Tekshirish</summary>

| № | `n` | Toq? | `res` | `a` |
|---|---|---|---|---|
| 3 | $3$ | ha | ${12\to5}$ | ${16\to2}$ |
| 4 | $1$ | ha | ${10\to3}$ | $4$ |

Javob 3. Tekshiramiz: $3^{13}=1\,594\,323=227\,760\cdot7+3$.

</details>

Hisob davomida 16 dan katta son chiqmadi, holbuki $3^{13}$ yetti xonali. Qoldiq olish sonlarni shunday kichik ushlab turadi.

## Murakkablik

Sikl $n$ ning bitlari sonicha aylanadi. $10^{18}<2^{60}$, demak ko'pi bilan 60 ta qadam. Har qadamda ko'pi bilan ikkita ko'paytirish bor.

Bitta so'rov **$O(\log n)$**, hammasi $O(T\log n)$. Eng katta cheklovda bu $10^5\cdot120=1{,}2\cdot10^7$ ta ko'paytirish. Sodda usulda bitta so'rovning o'ziga $10^{18}$ ta kerak edi. Xotira $O(1)$.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `MOD` va `power` asosiy dasturdagidek.

### Modul bo'yicha bo'lish

"$x/y$ butun son ekani ma'lum. Uning $10^9+7$ ga bo'lgandagi qoldig'ini toping. $x$ va $y$ ning faqat qoldiqlari berilgan."

Qoldiqlarni oddiy bo'lib bo'lmaydi. $12/4=3$, lekin 8 modul bo'yicha $12\bmod8=4$ va $4/4=1$. Bo'lish o'rniga shunday songa ko'paytiramizki, u $y$ ni 1 ga aylantirsin. Bu son $y$ ga **modul bo'yicha teskari son (modular inverse)** deyiladi va $y^{-1}$ deb yoziladi. 7 modul bo'yicha $3^{-1}=5$, chunki $3\cdot5=15\equiv1$.

Uni **Fermaning kichik teoremasi (Fermat's little theorem)** beradi: $p$ tub va $a$ unga bo'linmasa, $a^{p-1}\equiv1\pmod p$. Namunadagi to'rtinchi so'rov aynan shu. Teoremani isbotsiz qabul qilamiz. $a\cdot a^{p-2}=a^{p-1}\equiv1$, demak $a^{-1}\equiv a^{p-2}$:

```cpp
long long inverse(long long y) {        // y % MOD != 0
    return power(y, MOD - 2);
}

long long divideMod(long long x, long long y) {
    return x % MOD * inverse(y) % MOD;
}
```

`inverse(2)` — $500\,000\,004$: ikkiga ko'paytirsak, $1\,000\,000\,008\equiv1$. `divideMod(12, 4)` — 3.

Modul tub bo'lmasa, bu usul ishlamaydi. Unda $\gcd(y,m)=1$ bo'lsagina teskari son bor. Uni kengaytirilgan Evklid algoritmi topadi: $y\cdot x+m\cdot k=1$ dan $y\cdot x\equiv1\pmod m$.

### Geometrik progressiya yig'indisi

"$1+a+a^2+\dots+a^{n-1}$ yig'indini modul bo'yicha toping, $n\le10^{18}$."

Bu yerda tez daraja — yechimning bir qadami. Maktab formulasi: $\frac{a^n-1}{a-1}$. $a=1$ da maxraj nol, lekin unda yig'indi $n$ ning o'zi.

```cpp
long long geomSum(long long a, long long n) {
    a %= MOD;
    if (a == 1) return n % MOD;
    long long top = (power(a, n) - 1 + MOD) % MOD;
    return top * inverse((a - 1 + MOD) % MOD) % MOD;
}
```

`geomSum(2, 10)` — 1023. `+ MOD` manfiy qoldiqdan saqlaydi.

### Katta modul: `__int128`

"$a^n\bmod m$ ni toping, $m\le10^{18}$."

Endi ikki qoldiq ko'paytmasi $10^{36}$ ga yetadi. GCC kompilyatorida 128 bitli `__int128` turi bor, unga bunday son sig'adi:

```cpp
long long mulMod(long long a, long long b, long long m) {
    return (long long)((__int128)a * b % m);
}
```

`power` ichidagi ikkala ko'paytirishni `mulMod` ga, `MOD` ni `m` ga almashtiramiz. `__int128` ni `cin` va `cout` bilan o'qib-chiqarib bo'lmaydi.

## Ko'p uchraydigan xatolar

### `int` larni ko'paytirish

`int a, b;` bo'lsa, `a * b % MOD` da ko'paytma qoldiqdan oldin to'lib ketadi. Qarshi misol: $a=b=10^5$. To'g'ri javob $999\,999\,937$, odatda esa $410\,065\,401$ chiqadi. Tuzatish: `1LL * a * b % MOD`. `1LL` — `long long` turidagi 1.

### Manfiy qoldiq

`(x - y) % MOD` da $x<y$ bo'lsa, manfiy son chiqadi: `(2 - 5) % 7` — $-3$, javob esa 4. Tuzatish: `(x - y + MOD) % MOD`.

### `pow` funksiyasi

`pow` haqiqiy sonlar bilan ishlaydi va katta natijani yaxlitlaydi. $3^{34}$ ning oxirgi raqami 9, `(long long)pow(3, 34)` esa 8 yoki 0 bilan tugaydigan son beradi. Tuzatish: butun sonli `power`.

### Qoldiqlarni taqqoslash

> [!WARNING]
> Kattaroq sonning qoldig'i kichikroq bo'lishi mumkin: $10^9+8>5$, lekin uning qoldig'i 1. "Eng katta qiymatni toping va qoldig'ini chiqaring" deyilsa, `max` ni qoldiqlar ustida olmang. Tuzatish: haqiqiy qiymatlarni taqqoslab, qoldiqni faqat oxirida oling.

## Xulosa

- Qo'shish, ayirish va ko'paytirishda qoldiqni har qadamda olish mumkin.
- Ayirishdan keyin `+ MOD`, ko'paytirishda `long long`.
- Tez darajaga ko'tarish: $n$ ning bitlari bo'yicha yuramiz, $a$ ni kvadratga ko'taramiz. Vaqt $O(\log n)$.
- Tub modul bo'yicha bo'lish — $y^{p-2}$ ga ko'paytirish.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "javobni $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring" | har bir amaldan keyin `% MOD` |
| $a^n$, $n\le10^{18}$; sodda usul $n$ marta ko'paytiradi | tez darajaga ko'tarish |
| formulada bo'lish bor, javob modul bo'yicha | teskari songa ko'paytirish |
| "$1+a+\dots+a^{n-1}$", $n$ juda katta | formula, daraja va teskari son |
| modul $10^{18}$ gacha | ko'paytirishda `__int128` |

**Ishlamaydi:** daraja ko'rsatkichini modulga qisqartirib bo'lmaydi. $2^{10^9+7}$ ning $10^9+7$ ga bo'lgandagi qoldig'i 2, ko'rsatkichni qisqartirsak $2^0=1$ chiqadi. Qisqartirish faqat qo'shiladigan, ayiriladigan va ko'paytiriladigan sonlarga tegishli.

**Adashtirmang:** $a^1,a^2,\dots,a^n$ ning hammasi kerak bo'lsa, oddiy sikl yaxshiroq: keyingisi oldingisidan bitta ko'paytirish bilan chiqadi.

Keyingi darsda shu bilimlar bilan "nechta usul bor?" degan savollarga javob beramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Qoldiq | Remainder | $a=qm+r$, $0\le r<m$ tenglikdagi $r$. |
| Modul | Modulus | Qoldiq olinadigan son $m$. |
| Taqqoslama | Congruence | $a\equiv b\pmod m$: ikki sonning qoldiqlari teng. |
| Tez darajaga ko'tarish | Binary exponentiation | $a^n$ ni $n$ ning bitlari bo'yicha $O(\log n)$ da hisoblash. |
| Modul bo'yicha teskari son | Modular inverse | $a\cdot a^{-1}\equiv1\pmod m$ bo'ladigan $a^{-1}$ soni. |
| Fermaning kichik teoremasi | Fermat's little theorem | $p$ tub va $a$ unga bo'linmasa, $a^{p-1}\equiv1\pmod p$. |

### O'zingizni tekshiring

1. Qo'lda hisoblang: `power(2, 20)` sikli necha marta aylanadi? `res` necha marta ko'paytiriladi?
2. $(-17)\bmod5$ nechaga teng? C++ da `-17 % 5` nima beradi?
3. 3 ning 7 modul bo'yicha teskarisini Fermaning kichik teoremasi bilan toping.
4. Xato qayerda? Masalada $a\le10^{18}$, `power` dan esa `a %= MOD` qatori olib tashlangan.
5. Bu yerda shu usul ishlaydimi? $n\le10^{18}$, $7^n$ ning oxirgi raqamini toping.

<details>
<summary>Javoblarni ko'rish</summary>

1. $20=10100_2$: 5 marta aylanadi. `res` 2 marta ko'paytiriladi: $2^4\cdot2^{16}=1\,048\,576$.
2. Javob 3. C++ $-2$ beradi, `(-17 % 5 + 5) % 5` esa 3.
3. $3^5=243=34\cdot7+5$, demak 5. Tekshiruv: $3\cdot5=15\equiv1$.
4. Birinchi `a * a` ning o'zi $10^{36}$ ga yetadi va `long long` to'lib ketadi.
5. Ha. Oxirgi raqam — 10 ga bo'lgandagi qoldiq, demak `MOD` o'rniga 10 qo'yamiz.

</details>
