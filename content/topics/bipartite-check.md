---
summary: "Grafni ikki rangga bo'yash: uchlarni BFS bilan ikki jamoaga ajratish va toq sikl bunga qachon xalaqit berishi."
prerequisites: [bfs]
---

## Kirish

Murabbiy sinfni ikki jamoaga bo'lib, bahs o'tkazmoqchi. Ba'zi o'quvchilar o'zaro raqib, ular bir jamoaga tushmasligi kerak. Ali, Vali va Sardor uchalasi bir-biriga raqib bo'lsa-chi? Unda qanday bo'lmang, ulardan ikkitasi bir jamoada qoladi.

Bu darsda jamoalarni BFS bilan tuzishni va bu umuman mumkinmi-yo'qmi, aniqlashni o'rganasiz.

## Muammo

Sinfda 1 dan $n$ gacha raqamlangan o'quvchilar va $m$ ta raqib juftlik bor. O'quvchilarni ikki jamoaga shunday bo'lingki, har bir raqib juftlik turli jamoalarga tushsin. O'quvchilar — uchlar, raqib juftliklar — qirralar, ya'ni bu yo'naltirilmagan graf.

- **Kirish:** birinchi qatorda $n$ va $m$; keyingi $m$ ta qatorda $u$ va $v$ — raqib o'quvchilar.
- **Chiqish:** bo'lib bo'lmasa, `NO`. Aks holda birinchi qatorda `YES`, ikkinchisida 1-jamoa a'zolari, uchinchisida 2-jamoa a'zolari, o'sish tartibida. Bir nechta javob bo'lsa, istalganini chiqaring.
- **Cheklovlar:** $1\le n\le10^5$, $1\le m\le2\cdot10^5$, $1\le u,v\le n$, $u\ne v$. Bir juftlik bir necha marta takrorlanishi mumkin.
- Vaqt chegarasi: 1 soniya. Xotira chegarasi: 256 MB.

Kirish:

```text
8 6
1 2
2 3
3 4
4 1
3 5
6 7
```

Chiqish:

```text
YES
1 3 6 8
2 4 5 7
```

Masalan, 3 birinchi jamoada, uning raqiblari 2, 4 va 5 esa ikkinchisida. 8 ning raqibi yo'q, u istalgan jamoaga tushishi mumkin.

Sodda usul — "Bitmask bilan qism to'plamlarni sanash" darsidagidek 1-jamoaning hamma tanlovlarini ko'rish. Har bir tanlovda hamma juftliklarni tekshiramiz. $n=30$ da ham $2^{30}\approx1{,}07\cdot10^9$ ta tanlov bor. $n=10^5$ da esa bu usulning iloji yo'q.

Vaqt qayerga ketyapti? 1 va 2 bir jamoaga tushgan tanlov darhol yaroqsiz. Sodda usul esa qolgan o'quvchilarni baribir har xil bo'lib chiqadi.

## G'oya

### Bitta qaror qolganini hal qiladi

Namunani qo'lda bo'lamiz. 1-o'quvchini 1-jamoaga qo'yamiz. Uning raqiblari 2 va 4 endi faqat 2-jamoaga tusha oladi. Shu tarzda davom etamiz, o'quvchilarni jamoa olgan tartibida ko'ramiz.

![Namuna graf: 8 ta uch. 1, 3, 6, 8 ko'k doira, 2, 4, 5, 7 binafsha kvadrat. Har bir qirra doira bilan kvadratni tutashtiradi.](/topics/bipartite-check/bipartite-check-jamoalar.svg)

Ko'k doira — 1-jamoa, binafsha kvadrat — 2-jamoa. Jadvalda "Yangi" — shu qadamda jamoa olgan raqiblar:

| № | O'quvchi | Jamoa | Yangi |
|---|---|---|---|
| 1 | $1$ | $1$ | $2,4$ |
| 2 | $2$ | $2$ | $3$ |
| 3 | $4$ | $2$ | — |
| 4 | $3$ | $1$ | $5$ |
| 5 | $5$ | $2$ | — |
| 6 | $6$ | $1$ | $7$ |
| 7 | $7$ | $2$ | — |
| 8 | $8$ | $1$ | — |

1. 1 ning raqiblari 2 va 4 — 2-jamoaga.
2. 2 ning raqibi 3 — 1-jamoaga. 1 allaqachon narigi jamoada, hammasi joyida.
3. 4 ning raqiblari 1 va 3 ham narigi jamoada.
4. 3 ning yangi raqibi 5 — 2-jamoaga.
5. 5 ning yangi raqibi yo'q, zanjir tugadi.
6. 6 ga hech kim ta'sir qilmagan. Uni yana 1-jamoaga qo'yamiz, raqibi 7 esa 2-jamoaga tushadi.
7. 7 ning ham yangi raqibi yo'q.
8. 8 yolg'iz, u 1-jamoada.

**Bitta o'quvchining jamoasini tanladikmi, u bilan bog'langan hammaning jamoasi aniq bo'ladi.**

### Ikki rangga bo'yash

Jamoalarni ranglar deb o'ylaymiz: 1-rang va 2-rang. Har bir qirraning uchlari har xil rangda bo'ladigan bo'yash **ikki rangga bo'yash (2-coloring)** deyiladi. Shunday bo'yash mumkin bo'lgan graf **ikki bo'lakli graf (bipartite graph)** deyiladi. Bir xil rangdagi uchlar uning bitta **bo'lagi (part)**.

Qarorlar qirralar bo'ylab "Kenglik bo'yicha qidiruv (BFS)" darsidagi suv kabi tarqaldi. Shuning uchun bizga BFS kerak:

1. Hamma uchlarga 0 yozamiz: "rangsiz".
2. Uchlarni 1 dan $n$ gacha ko'ramiz. Rangsiz $s$ uchrasa, unga 1-rang beramiz va undan BFS boshlaymiz.
3. Navbatdan olingan $v$ ning rangsiz qo'shnisiga narigi rangni beramiz.
4. Qo'shnining rangi $v$ niki bilan bir xil bo'lsa, bu **ziddiyat (conflict)**. Javob — `NO`.

> [!NOTE]
> To'xtang va o'ylang: ziddiyat chiqdi. BFS ni boshqa uchdan boshlasak yoki $s$ ga 2-rang bersak, u yo'qoladimi?

<details>
<summary>Javobni ko'rish</summary>

Yo'q. $s$ ga 2-rang bersak, hamma ranglar almashadi, bir xil rangdagi qo'shnilar esa bir xil rangda qoladi. Boshqa uchdan boshlasak ham shu ikki bo'yashdan biri chiqadi: qolgan ranglar baribir majburiy.

</details>

Demak, bitta ziddiyat `NO` deyish uchun yetarli.

### Ziddiyat qayerdan chiqadi

Namunaga `2 4` juftligini qo'shamiz. 1 birinchi jamoada, 2 va 4 ikkinchisida. Lekin ular endi o'zaro raqib — ziddiyat.

![Chapda 1, 2, 4 uchburchagi: 2 va 4 bir xil rangda, ular orasidagi qirra qizil. O'ngda 1, 2, 3, 4 to'rtburchagi to'g'ri bo'yalgan.](/topics/bipartite-check/bipartite-check-sikllar.svg)

Qizil chiziq — ziddiyatli qirra. Ikkala shakl ham **sikl (cycle)**: boshlang'ich uchiga qaytib keladigan, uchlari takrorlanmaydigan yopiq yo'l. Unda kamida 3 ta qirra bor. Farqi — uzunligida. Sikl bo'ylab yursak, har bir qirrada rang almashadi. To'rtta qirradan keyin boshlang'ich rangga qaytamiz, uchta qirradan keyin esa yo'q. Qirralari soni toq bo'lgan sikl **toq sikl (odd cycle)** deyiladi.

> [!IMPORTANT]
> Graf aynan toq sikli bo'lmaganda ikki bo'lakli bo'ladi. Juft sikllar xalaqit bermaydi.

### Nega bu to'g'ri?

Har bir uch navbatdan olinadi va uning hamma qirralari tekshiriladi. Ziddiyat chiqmasa, har bir qirraning uchlari har xil rangda: namunada oltala juftlik ham ajratilgan. Ziddiyat chiqsa, boshqa bo'yash ham yo'q, chunki ranglar majburiy edi. Bunday grafda doim toq sikl topiladi.

<details>
<summary>To'liq isbot</summary>

$u$–$v$ qirrasida ziddiyat chiqdi deylik. BFS da rang masofaning juft-toqligini bildiradi, demak $s$ dan $u$ va $v$ gacha masofalar bir xil juftlikda. Qo'shni uchlarning masofalari ko'pi bilan 1 ga farq qiladi, shuning uchun ular teng: ikkalasi $d$.

$u$ va $v$ dan otalar bo'ylab bir vaqtda ko'tarilamiz. Ular birinchi uchrashgan uch $w$, unga qadar $k$ qadam bo'lsin. $w$ dan $u$ gacha $k$ ta, $u$–$v$ bitta, $v$ dan $w$ gacha yana $k$ ta qirra bor. Bu uzunligi $2k+1$ bo'lgan sikl, ya'ni toq.

Aksincha, toq siklni bo'yab bo'lmaydi: uni aylanib chiqsak, rang toq marta almashadi va boshlang'ich uchga boshqa rang kerak bo'ladi.

</details>

## Amalga oshirish

O'quvchining jamoasi — `color[v]`: 0 — hali yo'q, 1 yoki 2 — jamoa raqami. Narigi rang — `3 - color[v]`: 1 dan 2, 2 dan 1 chiqadi.

```cpp
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> adj;
vector<int> color;  // 0 — rangsiz, 1 yoki 2 — jamoa raqami

// s dan boshlab bo'yaydi; ziddiyat chiqsa, false qaytaradi.
bool bfs(int s) {
    queue<int> q;
    color[s] = 1;
    q.push(s);
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        for (int to : adj[v]) {
            if (color[to] == 0) {
                color[to] = 3 - color[v];
                q.push(to);
            } else if (color[to] == color[v]) {
                return false;
            }
        }
    }
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    cin >> n >> m;
    adj.assign(n + 1, {});
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    color.assign(n + 1, 0);
    for (int s = 1; s <= n; s++) {
        if (color[s] == 0 && !bfs(s)) {  // rangsiz uch va unda ziddiyat
            cout << "NO\n";
            return 0;
        }
    }

    cout << "YES\n";
    for (int c = 1; c <= 2; c++) {
        for (int v = 1; v <= n; v++)
            if (color[v] == c) cout << v << ' ';
        cout << '\n';
    }
    return 0;
}
```

- `main` dagi sikl — "Bog'liqlik komponentalari" darsidagi tashqi sikl. Har bir komponenta alohida bo'yaladi.
- `color[s] == 0` yolg'on bo'lsa, `&&` dan keyingi `bfs(s)` chaqirilmaydi.
- Rang navbatga qo'yishda beriladi, shuning uchun har bir uch navbatga bir marta tushadi.
- Takroriy juftlik xalaqit bermaydi, u yana bir marta tekshiriladi, xolos.

## Misol

$n=5$, juftliklar `4 1`, `2 3`, `3 5`, `5 2`. Ro'yxatlar: `adj[1] = {4}`, `adj[2] = {3, 5}`, `adj[3] = {2, 5}`. Har bir qatorda bitta qo'shni tekshiriladi. "Rang" — shu paytdagi `color[to]`:

| № | `v` | `to` | Rang | Harakat |
|---|---|---|---|---|
| 1 | 1 | 4 | 0 | 2 beramiz |
| 2 | 4 | 1 | 1 | mos |
| 3 | 2 | 3 | 0 | 2 beramiz |
| 4 | 2 | 5 | 0 | 2 beramiz |
| 5 | 3 | 2 | ? | ? |
| 6 | 3 | 5 | ? | ? |

1–2-qatorlar — `bfs(1)`, keyingilari — `bfs(2)`. Unda `color[2] = 1`.

Oxirgi ikki qatorni o'zingiz to'ldiring. Dastur nima chiqaradi va qaysi toq sikl bunga sabab?

<details>
<summary>Tekshirish</summary>

| № | `v` | `to` | Rang | Harakat |
|---|---|---|---|---|
| 5 | 3 | 2 | 1 | mos |
| 6 | 3 | 5 | 2 | ziddiyat |

3 va 5 ikkalasi 2-rangda. `bfs(2)` `false` qaytaradi, dastur `NO` chiqaradi. Sabab — 2, 3, 5 uchburchagi. 1 va 4 to'g'ri bo'yalgan edi, lekin bu javobni o'zgartirmaydi.

</details>

## Murakkablik

Har bir uch navbatga ko'pi bilan bir marta tushadi, har bir ro'yxat ko'pi bilan bir marta ko'riladi. Vaqt **$O(n+m)$**. Eng katta cheklovda $n+2m=5\cdot10^5$ qadam, sodda usulda $2^n$ ta tanlov bor edi.

Xotira **$O(n+m)$**: `adj`, `color` va navbat.

DFS bilan ham bo'yash mumkin: ranglar baribir majburiy, natija bir xil chiqadi. Lekin uzun zanjirda DFS ning chaqiruvlar steki chuqurlashadi, BFS da bunday xavf yo'q.

## Variantlar

Bu bo'limdagi kodlar to'liq dastur emas, parchalar. `n`, `adj`, `color` va `bfs` asosiy dasturdagidek.

### Do'stlar va raqiblar

"Har bir xabar ikki xil: $u$ va $v$ bir jamoada yoki turli jamoalarda. Hamma xabar rost bo'lishi mumkinmi?"

Rang yana majburiy: "turli" xabarida u almashadi, "bir" xabarida o'zgarmaydi. `adj` da qo'shni bilan birga `diff` ni saqlaymiz: 1 — turli, 0 — bir jamoada. `bfs` ning ichki sikli o'zgaradi:

```cpp
for (auto [to, diff] : adj[v]) {
    int need = color[v];              // to ga kerak bo'lgan rang
    if (diff == 1) need = 3 - color[v];
    if (color[to] == 0) {
        color[to] = need;
        q.push(to);
    } else if (color[to] != need) {
        return false;
    }
}
```

### Eng katta jamoa va bo'yashlar soni

"1-jamoaga eng ko'pi bilan nechta o'quvchi olish mumkin? Jamoalarga bo'lishning necha xil usuli bor?"

Bo'yash — bu yerda faqat birinchi qadam. Har bir komponentada ranglarni boshqalaridan mustaqil almashtirsa bo'ladi. Demak, har biridan ko'p sonli rangni 1-jamoaga beramiz. $k$ ta komponentada usullar soni $2^k$, uni $10^9+7$ ga qoldiqda hisoblaymiz.

```cpp
// cnt[3] — global. bfs da uchga rang berilganda sanaymiz:
//   color[s] = 1; cnt[1]++;
//   color[to] = 3 - color[v]; cnt[color[to]]++;
int best = 0;
long long ways = 1;
for (int s = 1; s <= n; s++) {
    if (color[s] != 0) continue;
    cnt[1] = cnt[2] = 0;
    if (!bfs(s)) { ways = 0; break; }  // bo'lib bo'lmaydi
    best += max(cnt[1], cnt[2]);
    ways = ways * 2 % 1000000007;
}
```

Namunada komponentalar 3 ta. Javob: $3+1+1=5$ o'quvchi va $2^3=8$ xil usul.

### Toq siklni chiqarish

"Bo'lib bo'lmasa, sababini ko'rsating: istalgan toq siklni chiqaring."

Bo'yashda BFS darsidagi `parent[to] = v` ni ham yozamiz. Ziddiyatda `v` va `to` dan $s$ gacha qadamlar soni teng bo'ladi. Ikkalasidan otalar bo'ylab birga ko'tarilamiz, uchrashganda sikl tayyor. Bu kod `return false` dan oldin turadi:

```cpp
vector<int> a, b;
int x = v, y = to;
while (x != y) {
    a.push_back(x);
    b.push_back(y);
    x = parent[x];
    y = parent[y];
}
a.push_back(x);  // uchrashgan joy
reverse(b.begin(), b.end());
for (int z : b) a.push_back(z);  // a — toq sikl
```

`2 4` qo'shilgan namunada `2 1 4` chiqadi.

## Ko'p uchraydigan xatolar

### Faqat 1-uchdan BFS boshlash

Unda boshqa komponentalar tekshirilmaydi. Qarshi misol: `1 2`, `3 4`, `4 5`, `5 3`. `NO` o'rniga `YES` chiqadi, holbuki 3, 4, 5 — toq sikl. Tuzatish: hamma uchlarni ko'radigan tashqi sikl.

### Rangli qo'shnini tekshirmaslik

> [!WARNING]
> Faqat rangsiz qo'shnilarga rang berib, qolganini o'tkazib yuborsangiz, dastur hech qachon `NO` demaydi. Javobi `YES` bo'lgan testlarda xato ko'rinmaydi. Qarshi misol: `1 2`, `2 3`, `3 1` — `YES`, `1`, `2 3` chiqadi. Tuzatish: `else if (color[to] == color[v])`.

### Har qanday siklni xato deb hisoblash

"Sikl bor — demak `NO`" degan tekshiruv namunada adashadi: unda 1, 2, 3, 4 sikli bor, javob esa `YES`. Tuzatish: siklni emas, ziddiyatni qidiring.

## Xulosa

- Ikki bo'lakli grafda uchlarni ikki rangga shunday bo'yash mumkinki, har bir qirraning uchlari har xil rangda bo'ladi.
- Bitta uchning rangi butun komponentaning ranglarini hal qiladi.
- BFS rangsiz qo'shniga `3 - color[v]` beradi, bir xil rangli qo'shni — ziddiyat.
- Faqat toq sikl xalaqit beradi. Vaqt $O(n+m)$.

### Qachon qo'llanadi

| Masalada shuni ko'rsangiz | Demak |
|---|---|
| "ikki guruhga bo'ling, har bir juftlik ajralsin" | ikki rangga bo'yash |
| "bir guruhda" va "turli guruhda" xabarlari | bo'yash, rang almashadi yoki qoladi |
| "guruhlardan biri eng katta bo'lsin", "necha xil usul" | har bir komponentani alohida bo'yash va sanash |
| "toq uzunlikdagi sikl bormi?" | ziddiyat, `parent` bilan siklni tiklash |
| $n\le10^5$, sodda usul hamma bo'linishlarni sinaydi | birinchi tanlov qolganini majburlaydimi, tekshiring |

**Ishlamaydi:** guruhlar uchta bo'lsa. Unda 1-guruhdagi o'quvchining raqibi 2-ga ham, 3-ga ham tushishi mumkin. Qaror majburiy emas va bu usul yetmaydi. Kichik $n$ da "Backtracking" darsidagi usul yordam beradi.

**Adashtirmang:** "Bog'liqlik komponentalari" darsida qirra ikki uchni *bitta* guruhga qo'yardi. Bu yerda u ikki uchni *ajratadi*.

Keyingi darsda yo'naltirilgan grafga o'tamiz va ishlarni bir-biriga bog'liqligini buzmaydigan tartibda joylashtiramiz.

### Atamalar

| Atama | Inglizcha | Ma'nosi |
|---|---|---|
| Ikki bo'lakli graf | Bipartite graph | Uchlarini ikki rangga to'g'ri bo'yash mumkin bo'lgan graf. |
| Bo'lak | Part | Ikki bo'lakli grafda bir xil rangdagi hamma uchlar. |
| Ikki rangga bo'yash | 2-coloring | Har bir qirraning uchlari har xil rangda bo'ladigan bo'yash. |
| Ziddiyat | Conflict | Qo'shni ikki uch bir xil rangda chiqib qolishi. |
| Sikl | Cycle | Boshlang'ich uchiga qaytadigan, uchlari takrorlanmaydigan yopiq yo'l. |
| Toq sikl | Odd cycle | Qirralari soni toq bo'lgan sikl. |

### O'zingizni tekshiring

1. Qo'lda bajaring: namunaga `4 5` qo'shilsa, dastur nima chiqaradi? Ziddiyat qaysi ikki uch orasida?
2. $n$ ta uchli bitta sikl qachon ikki bo'lakli bo'ladi?
3. Bu yerda shu usul ishlaydimi? "O'quvchilarni uchta xonaga joylang, raqiblar bir xonaga tushmasin."
4. Xato qayerda? Ziddiyatda `return false` o'rniga `break` yozilgan, `bfs` oxirida esa `return true` turibdi.
5. $n=4$, bitta juftlik: `1 2`. Jamoalarga bo'lishning necha xil usuli bor?

<details>
<summary>Javoblarni ko'rish</summary>

1. `NO`. 4 navbatdan 3 dan oldin olinadi va 5 ga 1-rang beradi. Keyin 3 olinadi: uning raqibi 5 ham 1-rangda. Toq sikl — 3, 4, 5.
2. $n$ juft bo'lsa. Toq $n$ da siklning o'zi toq.
3. Yo'q: raqibga ikkita xona qoladi, qaror majburiy emas.
4. `break` faqat ichki `for` ni to'xtatadi. BFS davom etadi, `bfs` esa `true` qaytaradi va `NO` o'rniga `YES` chiqadi.
5. Komponentalar 3 ta: 1 va 2, 3, 4. Usullar $2^3=8$ ta.

</details>
