# Task 07 — Personaje: expresii pentru Pufi și prietenii lui

Jocul are deja un set de personaje în stil 3D de jucărie: Pufi în `isl/raw/pufi-*.png` și 12 animale în `isl/raw/a-*.png`. Acum Claude le pune în joc, în locul emoji-urilor:
- pe ecranul de victorie;
- la butonul 💡 Ajutor;
- când copilul greșește;
- în poveștile cu misiuni.

Pentru asta lipsesc **emoțiile**: bucurie, „ups”, gândire, arată cu mâna, îngrijorat. Lipsesc și câteva **animale noi** din povești.

Tu (Codex) **generezi imaginile** de mai jos și le **salvezi în repo**. Claude le optimizează, le decupează și le pune în joc cu animații. **Nu modifica `index.html`, nimic din `src/` și nu scrie cod de joc.**

## Unde salvezi

- Folderul: **`chars/raw/`**, în rădăcina repo-ului (`~/Documents/IOS Apps/Pufi-game/chars/raw/`).
- Câte un subfolder pentru fiecare personaj, cu numele **exact** ca în titlurile de mai jos, de exemplu `chars/raw/pufi/cheer.png` sau `chars/raw/bunny/worried.png`.
- Numele se scriu cu litere mici, exact ca în titluri.
- Format: **PNG 1024×1024**, cu **fundal transparent (canal alfa real)**.
- Excepție de la `AGENTS.md`: pentru acest task ai voie să adaugi fișiere **doar** în `chars/raw/` și să completezi secțiunea „Raport” din `tasks/07-personaje-expresii.md`.

## Pași

1. `git checkout main && git pull`, apoi creează branch-ul `assets/personaje-expresii`.
2. Generează imaginile **în ordinea din listă**. Folosește promptul **exact cum e scris** (blocul `text`) și adaugă la final blocul „Stil comun”.
3. **Consecvența personajelor** este cel mai important lucru:
   - Dă la **fiecare** imagine imaginea de referință indicată la ea (de exemplu `isl/raw/pufi-idle.png` sau `isl/raw/a-bunny.png`).
   - Personajul trebuie să fie **același**: aceeași față, aceleași culori, aceeași eșarfă sau același accesoriu, aceleași proporții.
   - Animalele noi (secțiunea C) nu au încă imagine. Generează **întâi `idle.png`** cu referințele de stil indicate, apoi folosește-l ca referință pentru `worried.png` și `happy.png` ale aceluiași animal.
4. **Aceeași încadrare peste tot.** Jocul le afișează la aceeași mărime și pe aceeași linie de sol, deci:
   - personajul e întreg, centrat, cu picioarele pe o linie de sol invizibilă la aproximativ **90% din înălțimea imaginii**;
   - personajul ocupă aproximativ **80% din înălțimea imaginii**, la aceeași scară ca în referință;
   - mâinile, coada și urechile rămân în interiorul imaginii, nimic tăiat de margine.
5. **Verifică fiecare imagine** înainte s-o păstrezi. Dacă una nu trece, regenereaz-o (maximum 3 încercări), apoi notează în raport.
   - Mărimea e exact 1024×1024: `sips -g pixelWidth -g pixelHeight fișier.png`.
   - Transparența e reală: `sips -g hasAlpha fișier.png` → `yes`, fără pătrățele pictate și fără fundal colorat.
   - Fără umbră pe sol, fără iarbă, fără obiecte în plus față de prompt.
   - **Niciun text, nicio literă, nicio cifră, niciun simbol** (fără becuri, semne de întrebare, inimioare sau steluțe desenate), niciun logo sau watermark.
   - Personajul seamănă clar cu referința lui.
   - Dacă instrumentul tău nu poate face fundal transparent, folosește fundal **magenta plin `#FF00FF`** și notează în raport. Claude îl scoate.
6. Fă o planșă de control pentru fiecare secțiune: `chars/raw/_sheet-A.png`, `_sheet-B.png`, `_sheet-C.png`. Pune toate imaginile secțiunii pe fundal gri deschis, cu numele fișierului dedesubt (numele sunt permise doar pe planșe).
7. Completează „Raport” la finalul acestui fișier: ce s-a generat, ce a eșuat, ce instrument ai folosit, dacă transparența e reală sau magenta.
8. Commit, `git pull --rebase origin main`, push, apoi deschide un **pull request** spre `main` cu titlul „Personaje: expresii (task 07)”. **Nu face merge.** Răspunde-i lui Hory în română, pe scurt.

**Etapa 1** (obligatorie): secțiunea A (Pufi) și primul animal din secțiunea C (`cat`). **Etapa 2** (în același PR, dacă ai timp): secțiunile B și C complete.

Dacă nu ai deloc acces la generare de imagini, oprește-te și spune-i lui Hory. Nu desena imaginile cu cod, SVG sau alte scripturi.

## Stil comun (adaugă-l la sfârșitul fiecărui prompt)

```text
Art style: premium children's animated-film look, soft 3D clay and vinyl-toy render exactly like the attached reference image: rounded chunky friendly shapes, matte materials with a very subtle soft fur/felt texture, warm soft light from the upper left, gentle ambient occlusion, no hard black outlines, bright but not neon. Big expressive eyes, rosy cheeks, clear body language that a 6-year-old understands without words. Full body, the whole character visible and centered, front three-quarter view, standing on an invisible ground line at about 90% of the image height, the character fills about 80% of the image height, same camera, scale and proportions as the reference. Paws, tail and ears stay fully inside the image. Transparent background with a real alpha channel. No ground, no grass, no cast shadow, no props unless described, no symbols, no text, letters, numbers, logos, watermarks or borders. Square 1024x1024.
```

---

## A. Pufi (referință: `isl/raw/pufi-idle.png` la fiecare imagine)

Pufi este vulpița portocalie cu obraji crem, ochi mari și căprui și **eșarfă galbenă tricotată**. Pentru `cheer` dă și `isl/raw/pufi-jump.png` ca a doua referință.

### 1. `chars/raw/pufi/cheer.png` — victorie

```text
Pufi, the little orange fox with cream cheeks, big brown eyes and a knitted sunflower-yellow scarf (exactly the character in the reference), jumping for joy with both arms raised high above the head, eyes squeezed shut in a huge happy open-mouth smile, tail swishing, both feet slightly off the ground, celebrating a big victory.
```

### 2. `chars/raw/pufi/oops.png` — când copilul greșește

```text
Pufi, the little orange fox with the knitted sunflower-yellow scarf (exactly the character in the reference), with a gentle, sheepish "oops" expression: one paw scratching the back of the head, small apologetic smile, eyebrows raised, ears tilted slightly back, a tiny shrug. Light and friendly, not sad and not crying: it says "never mind, let's try again".
```

### 3. `chars/raw/pufi/think.png` — butonul 💡 Ajutor

```text
Pufi, the little orange fox with the knitted sunflower-yellow scarf (exactly the character in the reference), thinking hard: one paw under the chin, eyes looking up to the side, head tilted, a small curious smile, tail curled around the feet, the pose of someone about to find a clever idea. No light bulb and no symbols.
```

### 4. `chars/raw/pufi/point.png` — arată unde e răspunsul

```text
Pufi, the little orange fox with the knitted sunflower-yellow scarf (exactly the character in the reference), helping a friend: body turned slightly to the right, the right arm stretched out clearly pointing to the right side of the image, looking toward where he points with an encouraging smile, as if saying "look, over here!". The pointing paw stays fully inside the image.
```

### 5. `chars/raw/pufi/clap.png` — răspuns corect

```text
Pufi, the little orange fox with the knitted sunflower-yellow scarf (exactly the character in the reference), clapping both paws in front of the chest, delighted wide smile, sparkling eyes, as if a friend just did something great.
```

### 6. `chars/raw/pufi/thumbs.png` — încurajare

```text
Pufi, the little orange fox with the knitted sunflower-yellow scarf (exactly the character in the reference), giving a big thumbs-up with one paw and winking with one eye, a confident warm smile, the other paw on the hip, as if saying "you can do it!".
```

---

## B. Prietenii care există deja (câte 2 imagini fiecare)

Referința fiecăruia este imaginea lui din `isl/raw/`, scrisă în paranteză. Păstrează exact culorile și accesoriile (de exemplu eșarfa galbenă a ursului, eșarfa albastră a iepurașului).

Pentru **fiecare** animal din listă generezi două imagini, cu aceste două prompturi. Înlocuiești `{ANIMAL}` cu descrierea din listă.

**`chars/raw/<nume>/happy.png`**

```text
{ANIMAL}, exactly the same character as the reference (same face, colours, clothes and proportions), jumping for joy with both arms raised, eyes closed in a big happy open-mouth smile, celebrating, as if saying "thank you, you did it!".
```

**`chars/raw/<nume>/worried.png`**

```text
{ANIMAL}, exactly the same character as the reference (same face, colours, clothes and proportions), a little worried and asking for help: paws held together near the chest, eyebrows raised in the middle, a small "oh no" mouth, big hopeful eyes looking at the viewer. Cute and gentle, not scary and not crying.
```

| Nume (subfolder) | Referință | `{ANIMAL}` |
|---|---|---|
| `bear` | `isl/raw/a-bear.png` | a small brown bear cub with a knitted sunflower-yellow scarf |
| `bunny` | `isl/raw/a-bunny.png` | a small grey-and-white bunny with long ears and a light-blue knitted scarf |
| `duck` | `isl/raw/a-duck.png` | a small fluffy yellow duckling with an orange beak |
| `frog` | `isl/raw/a-frog.png` | a small green frog with darker green spots |
| `hedgehog` | `isl/raw/a-hedgehog.png` | a small brown hedgehog with a cream face and soft spines |
| `koala` | `isl/raw/a-koala.png` | a small grey koala with big fluffy ears |
| `lion` | `isl/raw/a-lion.png` | a small golden lion cub with a fluffy mane |
| `owl` | `isl/raw/a-owl.png` | a small brown owl chick with big eyes |
| `panda` | `isl/raw/a-panda.png` | a small panda cub |
| `penguin` | `isl/raw/a-penguin.png` | a small grey penguin chick |
| `piglet` | `isl/raw/a-piglet.png` | a small pink piglet |
| `turtle` | `isl/raw/a-turtle.png` | a small green turtle with a teal shell |

---

## C. Animale noi din povești (câte 3 imagini fiecare)

Referințe de stil pentru `idle.png`: **`isl/raw/a-bunny.png` și `isl/raw/pufi-idle.png`**, ca să iasă în același stil și la aceeași scară. Apoi `idle.png` devine referința pentru `worried.png` și `happy.png` ale aceluiași animal. Pentru `worried` și `happy` folosești prompturile din secțiunea B.

**`chars/raw/<nume>/idle.png`**

```text
{ANIMAL}, a brand-new friend in the same family of characters as the references (same style, same scale, same proportions: big head, small chunky body), standing and waving hello with one paw, friendly open smile, looking at the viewer.
```

| Nume (subfolder) | `{ANIMAL}` |
|---|---|
| `cat` | Miti, a small kitten girl with cream fur and soft ginger tabby stripes, green eyes and a little pink bow on one ear |
| `puppy` | a small white puppy with floppy brown ears, a brown patch around one eye and a red collar with a tiny plain golden tag |
| `mouse` | a small grey mouse with big round pink ears, a long thin tail and a tiny lilac neckerchief |
| `squirrel` | a small red squirrel with tufted ears and a very big fluffy curled tail |
| `giraffe` | a baby giraffe with short chunky toy proportions (the whole head fits in the image), yellow with soft brown patches and tiny round horns |
| `raccoon` | a small raccoon with grey fur, a black eye mask and a striped bushy tail |
| `snail` | a cute snail with a big swirl shell in coral and cream, a friendly face with big eyes on short stalks (no arms: it greets by tilting its head and smiling instead of waving) |

---

## Raport

### Etapa 1 — Pufi și Miti

- Bază: `main`, commit `c2b8dcf`; branch: `assets/personaje-expresii`.
- Generate în ordinea etapei 1: `pufi/cheer.png`, `oops.png`, `think.png`, `point.png`, `clap.png`, `thumbs.png`, apoi `cat/idle.png`, `worried.png`, `happy.png` (toate în `chars/raw/`).
- Instrument: generatorul de imagini integrat `image_gen`, cu fundal transparent. Prompturile sunt cele din task, cu blocul „Stil comun” adăugat la final; fără desenare procedurală a personajelor.
- Referințe: `isl/raw/pufi-idle.png` pentru fiecare Pufi, plus `isl/raw/pufi-jump.png` pentru `cheer`; `isl/raw/a-bunny.png` și `isl/raw/pufi-idle.png` pentru Miti `idle`; apoi `chars/raw/cat/idle.png` pentru ambele expresii Miti.
- Fișierele finale sunt exportate la exact **1024×1024 PNG RGBA**, păstrând alfa generată. Generatorul a livrat inițial alte dimensiuni pătrate; exportul cu `sips` schimbă doar rezoluția, fără decupare, desenare sau înlocuire de fundal. Nu s-a folosit magenta.

### Verificări și încercări

- `sips -g pixelWidth -g pixelHeight -g hasAlpha` pentru fiecare fișier; suplimentar, verificarea numerică a canalului alfa, a pixelilor complet transparenți și a încadrării personajului în interiorul imaginii.
- Control vizual individual și pe fundal gri: identitatea personajelor, expresiile, lipsa textelor/simbolurilor, lipsa umbrelor pe sol, urechile/coada/lăbuțele întregi. Cele șase imagini Pufi sunt acceptate.
- `pufi/cheer.png`: prima încercare respinsă pentru artefacte în jurul cozii; a doua încercare păstrată. Celelalte cinci expresii Pufi: câte o încercare.
- **Miti** a primit o eșarfă roz la toate cele trei încercări pentru `cat/idle.png`. Am păstrat a treia variantă ca referință pentru `worried` și `happy`. Hory a acceptat explicit eșarfa pentru etapa 2. Cele trei fișiere din PR #16 au rămas neschimbate.
- Încadrarea este aproximativ cea cerută (circa 80–85% din înălțime, picioare în jur de 90–92%; poza de salt rămâne ridicată). Nu s-au făcut ajustări manuale ale proporțiilor.
- Planșe de control: `chars/raw/_sheet-A.png` (toate cele șase expresii Pufi) și `chars/raw/_sheet-C.png` (cele trei imagini Miti), pe gri deschis, cu numele fișierelor dedesubt.

### La încheierea etapei 1

- Etapa 2 opțională nu este inclusă: secțiunea B și celelalte șase animale din C. `_sheet-B.png` nu este creată deoarece această secțiune nu conține imagini generate în etapa 1.
- Optimizarea, integrarea și animațiile în joc rămân la Claude. Nu am modificat `index.html`, `src/` sau `ios/`; imaginile raw nu sunt încă folosite de aplicație. Nu am rulat builduri sau teste UI iOS pentru acest PR de resurse neintegrate; verificările efectuate sunt cele ale imaginilor și planșelor.

### Etapa 2 — secțiunile B și C

Am pornit de la `main` la `96ddb24`, cu PR #16 integrat, pe branch-ul separat `assets/personaje-expresii-2`. Am salvat **42 de PNG-uri noi** în `chars/raw/<personaj>/`. Nicio ipostază nu lipsește.

| Secțiune | Personaje în ordinea generării | Fișiere pentru fiecare personaj | Total nou |
|---|---|---|---:|
| B | bear, bunny, duck, frog, hedgehog, koala, lion, owl, panda, penguin, piglet, turtle | `happy.png`, `worried.png` | 24 |
| C | puppy, mouse, squirrel, giraffe, raccoon, snail | `idle.png`, `worried.png`, `happy.png` | 18 |

Am folosit generatorul integrat `image_gen` cu transparență, descrierile și șabloanele din B și C, urmate de „Stil comun”. În B am dat la fiecare imagine referința corespunzătoare din `isl/raw/a-*.png`. În C am dat iepurașul și `pufi-idle.png` pentru fiecare salut, apoi propriul `idle.png` exportat pentru cele două expresii. Accesoriile se păstrează în fiecare trio. Cățelușul are zgardă roșie cu medalion auriu, șoricelul are batistă lila, veverița are eșarfă galbenă, iar girafa, ratonul și melcul au fiecare eșarfa albastră din propria referință.

#### Variante refăcute

- `lion/worried.png` a avut o lăbuță suplimentară în primele două variante. La a treia am adăugat `lion/happy.png` ca reper de anatomie lângă referința originală.
- `panda/worried.png` și `giraffe/idle.png` au avut urme semitransparente în afara conturului. Am păstrat a doua încercare la fiecare.
- `snail/idle.png` a avut inițial patru ochi și o lăbuță. De la a doua încercare, inclusiv pentru expresii, am precizat înaintea șablonului că descrierea melcului are prioritate asupra gesturilor cu lăbuțele. Melcul are doar doi ochi pe tentacule și un corp continuu, fără brațe. Salută prin înclinarea capului, iar la bucurie se arcuiește într-un salt.
- Celelalte 38 de fișiere au trecut din prima încercare. În total am generat 47 de variante și am păstrat 42.

#### Verificări finale

- Am folosit `sips` pentru încadrare prin ajustarea marginilor transparente și redimensionare proporțională. Am păstrat canalul alfa generat. Toate cele 42 de fișiere sunt PNG RGBA distincte de **1024 × 1024 px**, cu transparență reală, fără magenta. Am verificat dimensiunile și `hasAlpha` cu `sips`, apoi am măsurat valorile alfa și limitele siluetei în fiecare fișier.
- La pragul alfa peste 24 din 255, siluetele au între 832 și 859 px înălțime, cu marginea de jos la 922–934 px. Am folosit drept reper încadrarea lui Miti pentru fiecare ipostază. Am verificat vizual expresiile, accesoriile, contururile întregi și absența textului, simbolurilor și umbrelor pe sol.
- [Planșa B](../chars/raw/_sheet-B.png) conține cele 12 perechi, iar [planșa C](../chars/raw/_sheet-C.png) conține toate cele 7 trio-uri, inclusiv Miti. Ambele au fundal gri deschis și numele fișierelor sub imagini. Planșa A și imaginile din etapa 1 au rămas intacte.
- Am compilat și pornit aplicația dintr-o copie temporară a surselor de la `96ddb24` pe simulatoarele iPhone 18 Pro Max și iPad Pro 13″ (M5). La 10 secunde se vedea doar fundalul albastru pe ambele. La relansare, capturile de la 65 de secunde au confirmat meniul principal în română pe iPhone și în engleză pe iPad. Am oprit apoi simulatoarele.
- Imaginile sunt pregătite pentru optimizare și integrare de către Claude. Am verificat imaginile individual și pe planșe. Afișarea lor în joc va putea fi verificată după integrare. Nu am modificat `index.html`, `src/` sau `ios/`.
