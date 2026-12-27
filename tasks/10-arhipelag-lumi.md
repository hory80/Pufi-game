# Task 10 — Arhipelagul lui Pufi: o insulă cu portal pentru fiecare lume

Ecranul de start al jocului a devenit o **mare cu insule**. Fiecare lume (Matematică, Citește, Timpul, Forme, Lumea, RoboPufi, Șah, Pufi) are insula ei, cu o **poartă magică (portal)**. Când copilul atinge o insulă, bărcuța lui Pufi navighează până acolo, portalul se deschide într-un vârtej și copilul intră în lume. În mijloc e Insula lui Pufi, cu căsuța lui.

Claude a făcut deja codul. Acum insulele sunt desenate provizoriu, din clădirile vechi, și un portal desenat simplu. Tu (Codex) generezi **imaginile finale**. Jocul le folosește automat când apar în repo: Claude rulează `tools/worlds/build_worlds.py`.

**Nu modifica `index.html`, nimic din `src/` și nu scrie cod de joc.**

## Unde salvezi

- Folderul: **`worlds/raw/`**, în rădăcina repo-ului.
- Numele fișierelor sunt **exact** cele din titlurile de mai jos, cu litere mici.
- Excepție de la `AGENTS.md`: pentru acest task ai voie să adaugi fișiere **doar** în `worlds/raw/` și să completezi secțiunea „Raport” din acest fișier.

## Pași

1. `git checkout main && git pull`, apoi creează branch-ul `assets/arhipelag`.
2. Generează imaginile **în ordinea din listă**. Folosește promptul **exact cum e scris** (blocul `text`) și adaugă la final blocul de stil comun al etapei.
3. **Referințe**, la fiecare imagine:
   - `isl/raw/bg-day.png` pentru insulă (iarbă, nisip, apă, lumină);
   - clădirea veche a lumii, scrisă la fiecare insulă (de exemplu `isl/raw/b-time.png`). Clădirea nouă trebuie să semene clar cu ea, fiindcă copiii o cunosc deja.
4. **Toate insulele trebuie să arate ca o familie**: aceeași cameră, aceeași lumină, aceeași scară, același stil 3D de jucărie. Fă întâi `island-home.png` și `island-math.png`, compară-le, apoi folosește-le ca referință de stil pentru celelalte.
5. **Verifică fiecare imagine** înainte s-o păstrezi (maximum 3 încercări, apoi notezi în raport):
   - `sips -g pixelWidth -g pixelHeight fișier.png`: insulele sunt 1024×1024, fundalurile 1536×1024;
   - `sips -g hasAlpha fișier.png` → `yes` la insule, fără pătrățele pictate și fără fundal colorat;
   - **niciun text, nicio literă, nicio cifră** (nici pe cuburi, cărți, ceasuri sau steaguri), niciun logo, niciun watermark;
   - fără steaguri de țări reale;
   - insula e întreagă, nimic nu e tăiat de margine.
6. Fă planșele de control `worlds/raw/_sheet-islands.png` și `worlds/raw/_sheet-bg.png` (toate imaginile unei etape pe fundal gri deschis, cu numele fișierului dedesubt; numele sunt permise doar pe planșe).
7. Completează „Raport” la finalul acestui fișier.
8. Commit, `git pull --rebase origin main`, push, apoi deschide un **pull request** spre `main` cu titlul „Arhipelagul lui Pufi (task 10)”. **Nu face merge.** Răspunde-i lui Hory în română, pe scurt.

**Etapa 1** (obligatorie): cele 9 insule. **Etapa 2** (în același PR, dacă ai timp): cele 8 fundaluri ale lumilor.

Dacă nu ai deloc acces la generare de imagini, oprește-te și spune-i lui Hory. Nu desena imaginile cu cod, SVG sau alte scripturi.

---

## Etapa 1 — Insulele (9 imagini, PNG 1024×1024, fundal transparent)

### Stil comun pentru insule (adaugă-l la sfârșitul fiecărui prompt)

```text
Art style: premium children's animated-film look, soft 3D clay and vinyl-toy render exactly like the attached reference images: rounded chunky friendly shapes, matte materials with a subtle soft texture, warm soft light from the upper left, gentle ambient occlusion, no hard black outlines, bright cheerful colours but not neon. Composition: ONE small round island seen from a three-quarter top-down camera (about 35 degrees from above), exactly the same camera angle and scale for every island in this set. The island is centered and fills about 90% of the image width; its shore (sandy beach with a thin ring of white sea foam and a narrow band of light turquoise shallow water hugging the beach) ends at about 88% of the image height. Nothing outside that thin water ring: transparent background with a real alpha channel, no open sea, no sky, no horizon, no cast shadow outside the island, no border. The landmark stands on the LEFT half of the island; the magic portal (when described) stands on the RIGHT half, both facing the viewer and fully visible. A few small flowers and bushes; keep the island tidy and readable at small size. No characters, no animals, no people. No text, letters, numbers, digits, logos, watermarks or real-world flags anywhere. Square 1024x1024.
```

**Portalul** (la insulele 2–9): un arc de poartă, puțin mai mic decât clădirea, cu deschiderea umplută de un **vârtej magic strălucitor** în culoarea lumii, cu lumină caldă care iese din el și câteva scântei mici în jur. Fiecare lume are poarta ei, descrisă în prompt.

### 1. `worlds/raw/island-home.png` — Insula lui Pufi (mijloc, fără portal)
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-pufi.png`

```text
Pufi's home island: a cosy cottage with a warm orange-red tiled roof, round windows, a chimney with a little puff of smoke and a small white picket fence with sunflowers (the same cottage as the reference), two palm trees, a tiny vegetable garden, a small wooden jetty on the right side reaching into the turquoise shallow water. This island has no portal. It is slightly more detailed than the others because it is the central home island.
```

### 2. `worlds/raw/island-math.png` — Matematică
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-math.png`

```text
The Island of Numbers: on the left, a tall playful tower of stacked colourful toy blocks with dice-like dots (the same block tower as the reference, dots only, no written digits), a small fence made of big round abacus beads on wooden rods, a staircase of blocks growing from small to tall. On the right, a magic portal gate shaped like an arch built from rainbow-coloured toy blocks and counting beads, its opening filled with a glowing swirling vortex of warm golden-orange light.
```

### 3. `worlds/raw/island-read.png` — Citește
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-read.png`

```text
The Forest of Stories: on the left, a cute storybook house with a blue roof and a round window (the same house as the reference) next to a small tree whose leaves look like little paper pages, and a giant open book lying on the grass like a small hill, with blank pages. On the right, a magic portal gate shaped like an arch made of stacked colourful books, its opening filled with a glowing swirling vortex of soft pink and magenta light. Absolutely no letters or writing on any book or page.
```

### 4. `worlds/raw/island-time.png` — Timpul
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-time.png`

```text
The Town of Clocks: on the left, a slim clock tower with a red pointed roof and a round clock face (the same tower as the reference; the clock face has only simple tick marks and two hands, no numbers), a small stone sundial and a large friendly hourglass with golden sand. On the right, a magic portal gate shaped like a giant round pocket watch ring standing upright on little feet, its opening filled with a glowing swirling vortex of fresh mint-green light.
```

### 5. `worlds/raw/island-shapes.png` — Forme
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-shapes.png`

```text
The Valley of Shapes: on the left, the round green house with a blue cone roof and an orange cube base (the same building as the reference), surrounded by big shiny geometric toys: a cube, a pyramid, a sphere and a cylinder, plus a few colourful crystals. On the right, a magic portal gate shaped like a pointed triangular arch built from coloured triangle, square and circle blocks, its opening filled with a glowing swirling vortex of warm tangerine-orange light.
```

### 6. `worlds/raw/island-world.png` — Lumea
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-world.png`

```text
The Travellers' Harbour: on the left, a red-and-white striped lighthouse (the same lighthouse as the reference), a small wooden dock with a tiny sailboat, and a small hot-air balloon tied to a post, plus a big toy globe on a stand (simple blue oceans and green land, no writing). On the right, a magic portal gate shaped like an arch decorated with a garland of small plain triangular pennants in single solid colours (not national flags) and a little globe on top, its opening filled with a glowing swirling vortex of bright sky-blue light.
```

### 7. `worlds/raw/island-robo.png` — RoboPufi
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-robo.png`

```text
The Island of Robots: on the left, the cheerful lilac robot workshop with a big yellow gear and a garage door (the same building as the reference), a small wind turbine, a solar panel and a few big friendly gears and bolts lying on the grass. On the right, a magic portal gate shaped like a metal arch made of riveted panels and turning gears with small round lights, its opening filled with a glowing swirling vortex of electric violet-blue light. No robot characters.
```

### 8. `worlds/raw/island-chess.png` — Șah
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-chess.png`

```text
The Chess Kingdom: on the left, a small grey stone castle with purple flags without symbols and a black-and-white checkered band (the same castle as the reference), the ground in front made of a small black-and-white checkerboard patio with two big friendly chess pieces (a rook and a pawn). On the right, a magic portal gate shaped like a castle gate arch flanked by a giant king chess piece and a giant knight chess piece, its opening filled with a glowing swirling vortex of silver and pale lavender light.
```

### 9. `worlds/raw/island-pufi.png` — Pufi (aventura cu sărituri)
Referințe: `isl/raw/bg-day.png`, `isl/raw/b-pufi.png` (doar pentru stil)

```text
The Adventure Island: on the left, a small friendly cartoon volcano with a rounded top puffing a soft white cloud, jungle palms with hanging vines, a few floating stepping-stone platforms with grass on top and a small treasure chest. On the right, a magic portal gate shaped like a wooden jungle arch wrapped in green vines and big tropical flowers, its opening filled with a glowing swirling vortex of warm sunset-orange light.
```

---

## Etapa 2 — Fundalurile lumilor (8 imagini, PNG 1536×1024, fără transparență)

Când copilul intră printr-un portal, lumea lui are un fundal propriu. Peste fundal, Claude pune butoanele jocurilor ca niște „stații” pe hartă. De aceea **mijlocul imaginii trebuie să fie liniștit** (pajiște, piață, podea), cu detaliile pe margini și în depărtare.

### Stil comun pentru fundaluri (adaugă-l la sfârșitul fiecărui prompt)

```text
Art style: premium children's animated-film look, soft 3D clay and vinyl-toy render exactly like the attached reference images, warm soft light, bright cheerful colours but not neon, gentle depth of field in the far background. Composition: a wide landscape scene seen from a slightly elevated angle. The central area (about 70% of the width and the middle 60% of the height) is a calm, open, softly lit space with only very small details, because game buttons will be placed on top of it. Interesting landmarks only along the left and right edges and in the far background; the top 15% is sky. Same camera and light for the whole set. No characters, no animals, no people. No text, letters, numbers, digits, logos, watermarks or real-world flags anywhere. Size 1536x1024, landscape, no transparency.
```

Referința fiecăruia: insula lui din etapa 1 (de exemplu `worlds/raw/island-math.png`) și `isl/raw/bg-day.png`.

### 10. `worlds/raw/bg-math.png`
```text
Inside the Island of Numbers: a sunny meadow with soft rolling hills; along the edges, towers of colourful toy blocks with dots, giant abacus bead fences and a staircase of blocks; in the far background, block-shaped hills and a rainbow of beads in the sky.
```

### 11. `worlds/raw/bg-read.png`
```text
Inside the Forest of Stories: a gentle sunlit forest clearing with soft grass; along the edges, trees with paper-page leaves, stacks of colourful books like little houses and a giant open book with blank pages forming a hill; in the far background, a storybook house with a blue roof among the trees. No letters anywhere.
```

### 12. `worlds/raw/bg-time.png`
```text
Inside the Town of Clocks: a calm little town square with smooth pastel paving; along the edges, small houses with round clock windows (tick marks only, no numbers), a sundial and a big friendly hourglass; in the far background, the slim clock tower with a red roof, and the sky going from morning to evening colours from left to right.
```

### 13. `worlds/raw/bg-shapes.png`
```text
Inside the Valley of Shapes: a smooth pastel valley floor; along the edges, big glossy geometric toys (cubes, pyramids, spheres, cylinders) and colourful crystals; in the far background, hills shaped like a dome, a cone and a pyramid under a soft sky.
```

### 14. `worlds/raw/bg-world.png`
```text
Inside the Travellers' Harbour: a calm sunny harbour promenade with smooth wooden boards and turquoise water; along the edges, the striped lighthouse, little boats and a hot-air balloon; in the far background, distant islands, a big toy globe on a hill and soft clouds.
```

### 15. `worlds/raw/bg-robo.png`
```text
Inside the Island of Robots: a clean, bright workshop yard with a soft light-grey floor; along the edges, big friendly gears, a wind turbine, solar panels and the lilac robot workshop with a yellow gear; in the far background, rounded hills with small blinking antennas. No robot characters.
```

### 16. `worlds/raw/bg-chess.png`
```text
Inside the Chess Kingdom: a large soft black-and-white checkerboard courtyard seen in gentle perspective; along the edges, giant friendly chess pieces (rooks, knights, bishops) and green hedges; in the far background, the small grey stone castle with purple pennants without symbols.
```

### 17. `worlds/raw/bg-pufi.png`
```text
Inside the Adventure Island: a soft jungle meadow; along the edges, palm trees with hanging vines, floating stepping-stone platforms and a treasure chest; in the far background, the friendly round volcano puffing a white cloud and a warm sunset sky.
```

---

## Raport

### Imagini livrate

- [9 insule](../worlds/raw/_sheet-islands.png) în format PNG 1024 × 1024, cu transparență reală, fără magenta. Insula centrală are căsuță și ponton. Cele opt lumi au clădirea sau reperul în stânga și portalul în dreapta.
- [8 fundaluri](../worlds/raw/_sheet-bg.png) în format PNG 1536 × 1024, RGB fără transparență. Am verificat spațiul central destinat butoanelor și am pus numele fișierelor doar pe planșe.

### Generare și verificări

Am folosit OpenAI Image Generation (`image_gen`) cu prompturile integrale de mai sus și blocul de stil al fiecărei etape. Am comparat primele două insule și le-am folosit ca referințe pentru următoarele șapte, împreună cu `bg-day.png` și clădirea indicată. Fiecare fundal are ca referințe insula corespunzătoare și `bg-day.png`.

Am uniformizat proporțional încadrarea cu `sips`. Am verificat dimensiunile, canalul alfa și marginile fiecărei insule. Țărmul se termină la aproximativ 88% din înălțime. Insulele au lumină caldă, plajă cu o bordură de apă turcoaz și forme rotunjite. Am verificat vizual imaginile și ambele planșe pe gri deschis. Fără text, litere, cifre, sigle sau steaguri naționale în imagini.

Am păstrat prima variantă pentru fiecare fișier. Două insule au avut câte trei încercări.

- La `island-pufi.png`, toate cele trei variante au dat vulcanului ochi și un zâmbet. Am ales prima variantă, cu expresia cea mai discretă. Vulcanul zâmbește și în `bg-pufi.png`. Este o abatere de la cerința privind absența personajelor.
- La `island-time.png`, cele două variante suplimentare au mutat vârful turnului mai aproape de textul etichetei de deasupra. Am păstrat turnul mai la stânga din prima variantă.

### Probă în joc și observații pentru Claude

Într-o copie temporară a proiectului din `ae199f2`, am rulat `tools/worlds/build_worlds.py`, `src/build.py` și sincronizarea iOS. Am verificat că toate cele 17 imagini se decodifică după conversie, iar planșele sunt excluse. Am compilat și lansat aplicația pe simulatoarele iPhone 18 Pro Max și iPad Pro 13″ (M5). Toate cele 9 insule apar pe hartă în portret.

- Pe iPhone în română, vârful turnului atinge partea stângă a etichetei „Matematică”. Pe iPad în engleză, eticheta „Maths” are loc. În ambele capturi, insigna galbenă apare parțial tăiată în stânga sus. De verificat pozițiile în portret și animația `.ar-hot` din `src/late_worlds.html`.
- Cele 8 fundaluri sunt incluse sub cheile `wbg-*`. În versiunea testată nu am găsit cod care să le afișeze în interiorul lumilor. Claude va trebui să le conecteze la ecranele respective și să verifice poziționarea butoanelor.
