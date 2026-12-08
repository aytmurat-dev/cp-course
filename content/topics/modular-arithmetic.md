---
summary: "Qoldiqlar bilan qo'shish, ayirish, ko'paytirish va a^n mod m ni tez darajaga ko'tarish bilan O(log n) da topish."
prerequisites: [binary-numbers, recursion]
---

## Kirish

Devordagi soat 9 ni ko'rsatib turibdi. 100 soatdan keyin u nechani ko'rsatadi? Kunlarni sanab o'tirish shart emas: $9+100=109=9\cdot12+1$, demak soat 1 ni ko'rsatadi. Soat faqat 12 ga bo'lgandagi qoldiqni "eslaydi". Olimpiada masalalarida ham javob ko'pincha juda katta — masalan, $2^{1000}$ — shuning uchun "javobning $10^9+7$ ga bo'lgandagi qoldig'ini chiqaring" deb so'raladi. Bu darsda qoldiqlar bilan to'g'ri hisoblashni va $a^n$ ni $n=10^{18}$ bo'lganda ham 60 ga yaqin qadamda topishni o'rganasiz.

## Muammo

"EKUB, EKUK va Evklid algoritmi" darsida $a\bmod b$ belgisini ishlatgan edik. Endi uni aniq ta'riflaymiz. Butun $a$ va musbat $m$ uchun $a=q\cdot m+r$, $0\le r<m$ tenglikni qanoatlantiradigan yagona $r$ soni $a$ ning $m$ ga bo'lgandagi **qoldig'i (remainder)** deyiladi va $a\bmod m$ deb yoziladi. $m$ soni **modul (modulus)** deyiladi. Masalan, $17\bmod5=2$, $(-17)\bmod5=3$, chunki $-17=(-4)\cdot5+3$.

$T$ ta so'rov berilgan. Har birida $a$ va $n$ uchun $a^n\bmod(10^9+7)$ ni toping. $0^0=1$ deb hisoblanadi.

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

$2^{10}=1024$ moduldan kichik, shuning uchun qoldiq sonning o'zi. $(10^9)^2=10^{18}=(10^9+7)(10^9-7)+49$, shuning uchun ikkinchi javob 49. $7^0=1$. To'rtinchi javob 1 ekani tasodif emas — sababini "Variantlar" bo'limida ko'ramiz.

Eng sodda usul — `res = res * a % MOD` amalini $n$ marta bajarish. $n=10^{18}$ bo'lgan bitta so'rovning o'ziga $10^{18}$ ta ko'paytirish kerak. "Brute force va Big-O" darsidagi soniyasiga $10^8$ amal mo'ljali bo'yicha bu $10^{10}$ soniya, ya'ni 300 yildan ortiq. $a^n$ ni avval to'liq hisoblab, keyin qoldiq olish undan ham yomon: sonning o'zi kompyuterga sig'maydi.

## G'oya

### Qoldiqlar bilan hisoblash

Soat misolida $9+100$ ning o'zi emas, faqat uning 12 ga bo'lgandagi qoldig'i kerak edi. Qo'shish, ayirish va ko'paytirishda qoldiqni istalgan oraliq qadamda olish mumkin — natijaning qoldig'i o'zgarmaydi:

$$
\begin{aligned}
(a+b)\bmod m&=\big((a\bmod m)+(b\bmod m)\big)\bmod m,\\
(a-b)\bmod m&=\big((a\bmod m)-(b\bmod m)+m\big)\bmod m,\\
(a\cdot b)\bmod m&=\big((a\bmod m)\cdot(b\bmod m)\big)\bmod m.
\end{aligned}
$$

Masalan, $m=7$: $23\cdot40=920$ va $920\bmod7=3$. Qoldiqlar orqali: $23\bmod7=2$, $40\bmod7=5$, $2\cdot5=10$, $10\bmod7=3$ — bir xil. Ko'paytirish qoidasining sababi: $a=q_1m+r_1$, $b=q_2m+r_2$ bo'lsa, $ab=(q_1q_2m+q_1r_2+q_2r_1)\,m+r_1r_2$, ya'ni $ab$ ning qoldig'ini faqat $r_1r_2$ belgilaydi. Shu tufayli hisob davomida sonlar $m$ dan oshib ketmaydi.

Ikki son $m$ ga bo'lganda bir xil qoldiq bersa, ular orasidagi munosabat **taqqoslama (congruence)** deyiladi va $a\equiv b\pmod m$ deb yoziladi. Masalan, $23\equiv2\pmod7$. Qoidalarni shunday ham o'qish mumkin: yig'indi, ayirma va ko'paytmadagi har bir sonni unga taqqoslanadigan son bilan almashtirish mumkin.

C++ da `a % m` natijasi `a` ning ishorasini oladi: `-17 % 5 == -2`, matematik javob esa 3. Manfiy son bo'lishi mumkin bo'lsa, `(x % m + m) % m` yozamiz. Bo'lish uchun esa bunday qoida yo'q: $12/4=3$, lekin $12\bmod8=4$ va $4/4=1\ne3$. Modul bo'yicha bo'lishni "Variantlar" bo'limida ko'ramiz.

### Nega aynan $10^9+7$?

- U tub son. "Tub sonlar" darsidagi sinab bo'lish buni $\sqrt{10^9+7}\approx31\,623$ ta tekshiruvda tasdiqlaydi. Tub modul bo'yicha bo'lish mumkin bo'ladi.
- Ikki qoldiq yig'indisi ko'pi bilan $2\cdot(10^9+6)=2\,000\,000\,012$ — bu `int` ga ($2\,147\,483\,647$ gacha) sig'adi.
- Ikki qoldiq ko'paytmasi $(10^9+6)^2\approx1{,}000000012\cdot10^{18}$ — `int` ga sig'maydi, lekin `long long` ga ($\approx9{,}22\cdot10^{18}$ gacha) sig'adi. Shuning uchun ko'paytirish `long long` da bajariladi: `1LL * a * b % MOD`.

### Darajani ikkiga bo'lamiz

$3^{13}$ ni hisoblash uchun 12 ta ko'paytirish shart emas. $3^{13}=(3^6)^2\cdot3$, $3^6=(3^3)^2$, $3^3=(3^1)^2\cdot3$, $3^1=(3^0)^2\cdot3$. Umuman:

$$
a^n=\left(a^{\lfloor n/2\rfloor}\right)^2\cdot\begin{cases}1,& n\text{ juft},\\ a,& n\text{ toq},\end{cases}\qquad a^0=1.
$$

Har qadamda daraja ko'rsatkichi ikki baravar kamayadi. "Rekursiya asoslari" darsidagidek, buni to'g'ridan-to'g'ri rekursiv funksiyaga aylantiramiz:

```cpp
long long powerRec(long long a, long long n) {   // 0 <= a < MOD
    if (n == 0) return 1;
    long long half = powerRec(a, n / 2);
    long long res = half * half % MOD;
    if (n % 2 == 1) res = res * a % MOD;
    return res;
}
```

$n\le10^{18}$ uchun rekursiya chuqurligi ko'pi bilan 61 ta chaqiruv, stek uchun bu xavfsiz.

> [!NOTE]
> To'xtang va o'ylang: `half` o'rniga `powerRec(a, n / 2) * powerRec(a, n / 2) % MOD` yozsak, nima o'zgaradi?

Javob o'zgarmaydi, lekin har bir chaqiruv endi ikkita chaqiruv qiladi va ular har darajada ikki baravar ko'payadi. Natijada $O(n)$ ta chaqiruv bo'ladi: $n=1024$ da $4095$ ta, $n=10^{18}$ da esa hisoblab bo'lmas darajada ko'p. Bir xil qiymatni bir marta hisoblab, o'zgaruvchida saqlash shart.

### Ikkilik yozuv orqali, rekursiyasiz

"Ikkilik sonlar" darsida $13=1101_2=8+4+1$ ekanini ko'rgan edik. Demak, $3^{13}=3^8\cdot3^4\cdot3^1$. $3^1,3^2,3^4,3^8$ esa ketma-ket kvadratga ko'tarish bilan hosil bo'ladi. $n$ ning bitlarini o'sha darsdagidek `n % 2` va `n / 2` bilan o'ngdan chapga o'qiymiz:

1. `res = 1`.
2. Joriy bit (`n % 2`) 1 bo'lsa, `res` ni `a` ga ko'paytiramiz.
3. `a` ni kvadratga ko'taramiz: $a^{2^k}\to a^{2^{k+1}}$.
4. `n` ni 2 ga bo'lamiz va `n > 0` ekan, 2-qadamga qaytamiz.

Bu usul **tez darajaga ko'tarish (binary exponentiation)** deyiladi. Har bir ko'paytirishdan keyin qoldiq olamiz.

### Nega bu to'g'ri?

Boshlang'ich asos va ko'rsatkichni $A$ va $N$ deb belgilaymiz. Har bir qadam oldidan quyidagi tenglik saqlanadi: $res\cdot a^{n}\equiv A^{N}\pmod m$. Boshida $res=1$, $a=A$, $n=N$ — tenglik to'g'ri. $n$ juft bo'lsa, $a^n=(a^2)^{n/2}$: `a` kvadratga ko'tarilib, `n` ikkiga bo'linsa, ko'paytma o'zgarmaydi. $n$ toq bo'lsa, $a^n=a\cdot(a^2)^{(n-1)/2}$: ortiqcha bitta $a$ ni `res` ga o'tkazamiz.

Sikl $n=0$ da tugaydi, o'shanda $a^0=1$ va $res\equiv A^N$. Qoldiq olish ko'paytirish qoidasi bilan oqlanadi. Har qadamda $n$ ikki baravar kamaygani uchun sikl $n$ ning ikkilik yozuvidagi bitlar soni marta aylanadi.

## Amalga oshirish

```cpp
#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1000000007;

long long power(long long a, long long n) {
    a %= MOD;                          // asos doim [0, MOD) da bo'lsin
    long long res = 1;
    while (n > 0) {
        if (n % 2 == 1) res = res * a % MOD;   // joriy bit 1
        a = a * a % MOD;                        // a^(2^k) -> a^(2^(k+1))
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

- `MOD` va barcha o'zgaruvchilar `long long`: `res * a` va `a * a` ko'paytmalari $(10^9+6)^2\approx10^{18}$ gacha boradi. Bu `int` ga sig'maydi, `long long` ga sig'adi.
- Boshidagi `a %= MOD` asosni $[0,MOD)$ ga keltiradi. Bizda $a\le10^9<MOD$, lekin $a$ $10^{18}$ gacha bo'ladigan masalada usiz `a * a` `long long` da ham to'lib ketardi.
- $n=0$ da sikl umuman ishlamaydi va 1 qaytadi — shartdagi $0^0=1$ bilan mos.
- `n % 2` va `n /= 2` o'rniga "Bit amallari" darsidagi `n & 1` va `n >>= 1` ni yozish ham mumkin.

## Misol

$3^{13}$ ni kuzatamiz. Bu yerda barcha sonlar moduldan kichik, shuning uchun qoldiq olish ularni o'zgartirmaydi va natijani qo'lda tekshirish oson.

| Qadam | `n` | `n` ikkilikda | `n % 2` | `res` | `a` (kvadratdan keyin) |
|---|---|---|---|---|---|
| boshi | 13 | `1101` | — | 1 | 3 |
| 1 | 13 | `1101` | 1 | $1\cdot3=3$ | $3^2=9$ |
| 2 | 6 | `110` | 0 | 3 | $9^2=81$ |
| 3 | 3 | `11` | 1 | $3\cdot81=243$ | $81^2=6561$ |
| 4 | 1 | `1` | 1 | $243\cdot6561=1\,594\,323$ | $6561^2=43\,046\,721$ |

4-qadamdan keyin `n` 0 ga teng bo'ladi va javob $1\,594\,323=3^{13}$. `res` ga $3=3^1$, $81=3^4$ va $6561=3^8$ ko'paytirildi — aynan $13=8+4+1$ dagi bitlar. Jami 7 ta ko'paytirish bajarildi, oddiy sikl esa 13 marta ko'paytirardi.

Namunadagi ikkinchi so'rovda ($a=10^9$, $n=2=10_2$) qoldiq ishga tushadi. 1-qadamda bit 0, `res` 1 bo'lib qoladi, `a` esa $10^{18}\bmod(10^9+7)=49$ ga aylanadi: $10^{18}=999\,999\,993\cdot(10^9+7)+49$. 2-qadamda bit 1, `res` $=49$. Javob 49.

## Murakkablik

Sikl `n` ning ikkilik yozuvidagi bitlar soni marta aylanadi: musbat $n$ uchun $\lfloor\log_2n\rfloor+1$. "Ikkilik sonlar" darsida ko'rganimizdek, $2^{59}\le10^{18}<2^{60}$, demak ko'pi bilan 60 ta qadam va 120 ta ko'paytirish.

Bitta so'rov **$O(\log n)$**, $T$ ta so'rov **$O(T\log n)$** vaqt oladi: eng ko'pi bilan $10^5\cdot120=1{,}2\cdot10^7$ ta ko'paytirish va qoldiq olish. Xotira: iterativ usulda $O(1)$, rekursiv usulda chaqiruvlar steki uchun $O(\log n)$, ya'ni ko'pi bilan 61 ta chaqiruv.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. Ularda `MOD` $=10^9+7$ va yuqoridagi `power` funksiyasi tayyor deb hisoblaymiz.

### Modul bo'yicha bo'lish

**Fermaning kichik teoremasi (Fermat's little theorem):** $p$ tub son va $a$ soni $p$ ga bo'linmasa, $a^{p-1}\equiv1\pmod p$. Namunadagi to'rtinchi so'rov aynan shu: $3^{10^9+6}\bmod(10^9+7)=1$. Kichik misol: $3^6=729=104\cdot7+1$. Teoremani isbotsiz qabul qilamiz.

$a\cdot a^{p-2}=a^{p-1}\equiv1$ bo'lgani uchun $a^{p-2}$ soni $a$ ga **modul bo'yicha teskari son (modular inverse)** bo'ladi, uni $a^{-1}$ deb belgilaymiz. Endi $x/y$ o'rniga $x\cdot y^{-1}$ ni hisoblaymiz:

```cpp
long long inverse(long long y) {        // y % MOD != 0
    return power(y, MOD - 2);
}

long long divideMod(long long x, long long y) {
    return x % MOD * inverse(y) % MOD;
}
```

`inverse(2)` $=500\,000\,004$: haqiqatan, $2\cdot500\,000\,004=1\,000\,000\,008\equiv1$. `divideMod(12, 4)` $=3$ — yuqoridagi $12/4$ muammosi hal bo'ldi. Bitta teskari son — ko'rsatkichi $10^9+5$ bo'lgan daraja, ya'ni 30 ta qadam. Modul tub bo'lmasa, bu usul ishlamaydi. Unda teskari son faqat $\gcd(y,m)=1$ bo'lganda mavjud va uni "EKUB, EKUK va Evklid algoritmi" darsidagi kengaytirilgan Evklid algoritmi topadi: $y\cdot x+m\cdot k=1$ dan $y\cdot x\equiv1\pmod m$.

### Geometrik progressiya yig'indisi

$S=1+a+a^2+\dots+a^{n-1}$ ni modul bo'yicha topamiz. Maktab formulasi: $a\ne1$ da $S=\dfrac{a^n-1}{a-1}$. Bo'lishni teskari songa ko'paytirish bilan almashtiramiz. $a\equiv1\pmod p$ bo'lsa, maxraj 0 ga aylanadi va formula ishlamaydi. Bu holatda har bir had 1 ga taqqoslanadi, demak $S\equiv n$.

```cpp
long long geomSum(long long a, long long n) {   // 1 + a + ... + a^(n-1)
    a %= MOD;
    if (a == 1) return n % MOD;
    long long top = (power(a, n) - 1 + MOD) % MOD;
    return top * inverse((a - 1 + MOD) % MOD) % MOD;
}
```

$a=2$, $n=10$ da $1023=2^{10}-1$ chiqadi. $a=10$, $n=5$ da $11\,111$ — beshta birdan iborat son. `+ MOD` qo'shimchalari manfiy qoldiqdan saqlaydi: masalan, $a=0$ da $a-1=-1$. Vaqt $O(\log n+\log p)$.

### Katta modul: `__int128`

Modul $10^{18}$ gacha bo'lsa, ikki qoldiq ko'paytmasi $10^{36}$ ga yetadi va `long long` ga sig'maydi. GCC kompilyatorida (ko'pchilik olimpiada tizimlarida shu kompilyator) 128 bitli `__int128` turi bor:

```cpp
long long mulMod(long long a, long long b, long long m) {   // 0 <= a, b < m
    return (long long)((__int128)a * b % m);
}
```

`power` dagi ikkala ko'paytmani `mulMod` bilan almashtirsak, funksiya $m\le10^{18}$ uchun ishlaydi. `__int128` standart C++ ning qismi emas, shuning uchun uni faqat kerak bo'lganda ishlating.

## Ko'p uchraydigan xatolar

### `int` larni ko'paytirish

`int a, b;` bo'lsa, `a * b % MOD` dagi ko'paytma `int` da hisoblanadi va qoldiq olinmasdan oldin to'lib ketadi. `long long res = a * b % MOD;` ham yordam bermaydi: tur ko'paytmadan keyin o'zgaradi. `1LL * a * b % MOD` yozing yoki hamma qiymatlarni `long long` da saqlang.

### Ayirishdan keyin manfiy qoldiq

$x<y$ bo'lsa, `(x - y) % MOD` manfiy chiqadi: masalan, `(2 - 5) % 7 == -3`. Bunday qiymat javob sifatida chiqarilsa yoki indeks bo'lsa, xato beradi. $0\le x,y<MOD$ bo'lganda `(x - y + MOD) % MOD` yozing.

### Asosni emas, ko'rsatkichni qisqartirish

Asos qisqartirilmasa, $a\le10^{18}$ bo'lishi mumkin bo'lgan masalada birinchi `a * a` dayoq $10^{36}$ hosil bo'ladi. Daraja ko'rsatkichini esa `n % MOD` bilan qisqartirib bo'lmaydi: $2^{MOD}\bmod MOD=2$, $2^0=1$ esa boshqa son. Qisqartirish faqat qo'shish, ayirish va ko'paytirishdagi sonlarga tegishli.

### `pow` funksiyasidan foydalanish

`pow(a, n)` `double` bilan ishlaydi va katta natijani yaxlitlaydi: $3^{34}=16\,677\,181\,699\,666\,569$ toq va $2^{53}$ dan katta, shuning uchun `double` da aniq ifodalanmaydi — `(long long)pow(3, 34)` kompilyatorga qarab $\dots568$ yoki $\dots570$ beradi. Qoldiq olishdan oldin natija allaqachon buzilgan. Butun sonli `power` funksiyasidan foydalaning.

> [!WARNING]
> Qoldiqlarni taqqoslab bo'lmaydi: $a<b$ dan $a\bmod m<b\bmod m$ kelib chiqmaydi. Masalan, $10^9+8>5$, lekin $(10^9+8)\bmod(10^9+7)=1<5$. Masala eng katta qiymatni tanlab, keyin uning qoldig'ini so'rasa, taqqoslashni haqiqiy qiymatlar bilan bajaring — qoldiq faqat oxirgi javob uchun.

## Xulosa

- $a\bmod m\in[0,m)$; qo'shish, ayirish va ko'paytirishda qoldiqni istalgan qadamda olish mumkin.
- C++ dagi `%` manfiy son uchun manfiy natija beradi: `(x % m + m) % m` bilan tuzating.
- $10^9+7$ tub, ikki qoldiq yig'indisi `int` ga, ko'paytmasi esa faqat `long long` ga sig'adi.
- Tez darajaga ko'tarish: $a^n=\left(a^{\lfloor n/2\rfloor}\right)^2\cdot a^{\,n\bmod2}$, vaqt $O(\log n)$ — $n=10^{18}$ uchun 60 qadam.
- Tub $p$ bo'yicha bo'lish: $y^{-1}\equiv y^{p-2}\pmod p$ (Fermaning kichik teoremasi).

**Qachon kerak?** Shartda "javobni $10^9+7$ (yoki $998\,244\,353$) ga bo'lgandagi qoldig'ini chiqaring" deyilsa yoki juda katta daraja hisoblanishi kerak bo'lsa. Keyingi darsda shu qurollar bilan kombinatorikaga — variantlar sonini sanashga o'tamiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Qoldiq | Remainder | $a=qm+r$, $0\le r<m$ tenglikdagi $r$; $a\bmod m$ deb yoziladi. |
| Modul | Modulus | Qoldiq olinadigan son $m$. |
| Taqqoslama | Congruence | $a\equiv b\pmod m$: $a$ va $b$ ning $m$ ga bo'lgandagi qoldiqlari teng. |
| Tez darajaga ko'tarish | Binary exponentiation | $a^n$ ni ko'rsatkichning ikkilik yozuvi bo'yicha $O(\log n)$ da hisoblash. |
| Modul bo'yicha teskari son | Modular inverse | $a\cdot a^{-1}\equiv1\pmod m$ bo'ladigan $a^{-1}$ soni. |
| Fermaning kichik teoremasi | Fermat's little theorem | $p$ tub va $p\nmid a$ bo'lsa, $a^{p-1}\equiv1\pmod p$. |

### O'zingizni tekshiring

1. $(-17)\bmod5$ nechaga teng? C++ da `-17 % 5` nima beradi va uni qanday tuzatamiz?
2. `power(2, 20)` sikli necha marta aylanadi? `res` necha marta ko'paytiriladi?
3. $MOD=10^9+7$ da nega `res * a % MOD` `long long` da xavfsiz, `int` da esa yo'q? Sonlar bilan asoslang.
4. Fermaning kichik teoremasi yordamida 3 ning 7 modul bo'yicha teskarisini toping va tekshiring.
5. `power` ning boshidagi `a %= MOD` olib tashlansa va $a=10^{18}$, $n\ge2$ kelsa, nima bo'ladi?

<details>
<summary>Javoblarni ko'rish</summary>

1. $-17=(-4)\cdot5+3$, demak 3. C++ da `-17 % 5 == -2`; `(-17 % 5 + 5) % 5 == 3`.
2. $20=10100_2$ — 5 ta bit, sikl 5 marta aylanadi. `res` 2 marta ko'paytiriladi (2- va 4-bitlar): $2^4\cdot2^{16}=16\cdot65\,536=1\,048\,576$.
3. Ikkala son $10^9+6$ dan oshmaydi, ko'paytma $\approx1{,}000000012\cdot10^{18}$. Bu `long long` chegarasidan ($\approx9{,}22\cdot10^{18}$) kichik, `int` chegarasidan ($\approx2{,}1\cdot10^9$) esa ancha katta.
4. $3^{7-2}=3^5=243=34\cdot7+5$, demak $3^{-1}\equiv5\pmod7$. Tekshiruv: $3\cdot5=15=2\cdot7+1$.
5. `a * a` $10^{36}$ ni hisoblashga urinadi va `long long` to'lib ketadi: natijani oldindan aytib bo'lmaydi, javob noto'g'ri chiqadi.

</details>
