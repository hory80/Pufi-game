# Task 09 — Două personaje noi pentru poveștile RoboPufi: vrăjitorul și șarpele

În poveștile RoboPufi (lumea „Grădina bunicii”), două misiuni au încă emoji în loc de personaj:
- **nivelul 8**: „Vrăjitorul îți dă o săgeată fermecată” 🧙;
- **nivelul 10**: „Șarpele îți arată un drum în zigzag” 🐍.

Celelalte personaje sunt deja imagini 3D (task 07, `chars/raw/`). Jocul e deja pregătit pentru aceste două personaje: când imaginile apar în `chars/raw/wizard/` și `chars/raw/snake/`, Claude le pune în joc și emoji-urile dispar.

Tu (Codex) **generezi 6 imagini** și le **salvezi în repo**. **Nu modifica `index.html`, nimic din `src/` și nu scrie cod de joc.**

## Unde salvezi

- `chars/raw/wizard/idle.png`, `chars/raw/wizard/worried.png`, `chars/raw/wizard/happy.png`
- `chars/raw/snake/idle.png`, `chars/raw/snake/worried.png`, `chars/raw/snake/happy.png`
- Format: **PNG 1024×1024**, cu **fundal transparent (canal alfa real)**.
- Excepție de la `AGENTS.md`: pentru acest task ai voie să adaugi fișiere **doar** în `chars/raw/wizard/` și `chars/raw/snake/`, plus planșa `chars/raw/_sheet-D.png`, și să completezi secțiunea „Raport” din acest fișier.

## Pași

1. `git checkout main && git pull`, apoi creează branch-ul `assets/personaje-vrajitor-sarpe`.
2. Pentru fiecare personaj generează **întâi `idle.png`**, cu referințele de stil **`chars/raw/cat/idle.png`, `chars/raw/squirrel/idle.png` și `isl/raw/pufi-idle.png`**, ca să iasă în același stil și la aceeași scară ca prietenii din task 07.
3. Apoi folosește `idle.png` al personajului ca referință pentru `worried.png` și `happy.png`. Personajul trebuie să fie **același** în toate trei: aceeași față, aceleași culori, aceleași haine, aceleași proporții.
4. Folosește promptul **exact cum e scris** (blocul `text`) și adaugă la final blocul „Stil comun” de mai jos.
5. **Aceeași încadrare** ca la task 07:
   - personajul e întreg și centrat, cu baza pe o linie de sol invizibilă la aproximativ **90% din înălțimea imaginii**;
   - ocupă aproximativ **80% din înălțimea imaginii**;
   - nimic nu e tăiat de margine.
6. **Verifică fiecare imagine** (maximum 3 încercări, apoi notezi în raport):
   - `sips -g pixelWidth -g pixelHeight fișier.png` → 1024×1024;
   - `sips -g hasAlpha fișier.png` → `yes`, fără pătrățele pictate și fără fundal colorat;
   - fără umbră pe sol și fără obiecte în plus;
   - **niciun text, nicio literă, nicio cifră, niciun simbol** (fără stele, luni sau semne desenate pe pălărie sau pe haine).
   - Dacă instrumentul tău nu poate face transparență, folosește fundal magenta plin `#FF00FF` și notează în raport.
7. Fă planșa de control `chars/raw/_sheet-D.png`: cele 6 imagini pe fundal gri deschis, cu numele fișierului dedesubt (numele sunt permise doar pe planșă).
8. Completează „Raport” la finalul acestui fișier.
9. Commit, `git pull --rebase origin main`, push, apoi deschide un **pull request** spre `main` cu titlul „Personaje: vrăjitorul și șarpele (task 09)”. **Nu face merge.** Răspunde-i lui Hory în română, pe scurt.

Dacă nu ai deloc acces la generare de imagini, oprește-te și spune-i lui Hory. Nu desena imaginile cu cod, SVG sau alte scripturi.

## Stil comun (adaugă-l la sfârșitul fiecărui prompt)

```text
Art style: premium children's animated-film look, soft 3D clay and vinyl-toy render exactly like the attached reference images: rounded chunky friendly shapes, matte materials with a very subtle soft felt texture, warm soft light from the upper left, gentle ambient occlusion, no hard black outlines, bright but not neon. Big expressive eyes, rosy cheeks, clear body language that a 6-year-old understands without words. Full body, the whole character visible and centered, front three-quarter view, standing on an invisible ground line at about 90% of the image height, the character fills about 80% of the image height, same camera, scale and proportions as the references. Transparent background with a real alpha channel. No ground, no grass, no cast shadow, no props unless described, no symbols, no text, letters, numbers, logos, watermarks or borders. Square 1024x1024.
```

---

## A. Vrăjitorul (`wizard`)

Un vrăjitor mic și blând, de aceeași mărime cu animalele: un bunicuț-gnom rotofei, cu barbă albă și pufoasă, pălărie ascuțită și mantie mov **simple, fără stele sau luni desenate**, și o baghetă scurtă de lemn. Trebuie să fie prietenos, deloc înfricoșător.

### 1. `chars/raw/wizard/idle.png`

```text
A kind little wizard, a brand-new friend in the same family of characters as the references (same style, same scale, same proportions: big head, small chunky body): a chubby, cheerful grandpa-gnome with rosy cheeks, round glasses, a long fluffy white beard, a plain lavender-purple pointed hat with a soft droopy tip and a matching plain purple robe with no patterns, holding a short wooden wand in one hand and waving hello with the other, warm friendly smile, looking at the viewer.
```

### 2. `chars/raw/wizard/worried.png`

```text
The kind little wizard, exactly the same character as the reference (same face, glasses, beard, plain purple hat and robe, wooden wand, same proportions), a little worried and asking for help: both hands holding the wand close to the chest, eyebrows raised in the middle, a small "oh no" mouth under the beard, big hopeful eyes looking at the viewer. Cute and gentle, not scary and not crying.
```

### 3. `chars/raw/wizard/happy.png`

```text
The kind little wizard, exactly the same character as the reference (same face, glasses, beard, plain purple hat and robe, wooden wand, same proportions), jumping for joy with both arms raised and the wand held high, eyes closed in a big happy smile, the hat tip bouncing, celebrating as if saying "thank you, you did it!". No sparkles, no stars, no magic effects.
```

---

## B. Șarpele (`snake`)

Un șarpe mic, verde, rotunjor și simpatic, ca o jucărie de pluș: **fără colți, fără limbă despicată, fără solzi ascuțiți**. Fiindcă nu are lăbuțe, emoțiile se văd din ochi, gură și din cum își ține corpul și coada.

### 4. `chars/raw/snake/idle.png`

```text
A small friendly snake, a brand-new friend in the same family of characters as the references (same style, same scale, same proportions: big round head, soft chunky body): a plump, plush-toy-like lime-green snake with a soft butter-yellow belly and a few rounded darker-green spots, big shiny brown eyes, rosy cheeks, coiled in a neat spiral with the head raised up high, the tip of the tail lifted and curled like a little wave hello, a warm closed-mouth smile, looking at the viewer. No fangs, no forked tongue, nothing scary.
```

### 5. `chars/raw/snake/worried.png`

```text
The small friendly snake, exactly the same character as the reference (same lime-green colour, yellow belly, spots, eyes and proportions), a little worried and asking for help: coiled tighter, head lowered and tilted, the tail tip curled shyly in front of the chest, eyebrows raised in the middle, a small "oh no" mouth, big hopeful eyes looking at the viewer. Cute and gentle, not scary and not crying. No fangs, no forked tongue.
```

### 6. `chars/raw/snake/happy.png`

```text
The small friendly snake, exactly the same character as the reference (same lime-green colour, yellow belly, spots, eyes and proportions), bouncing up joyfully in a springy S-shape with the head high, eyes closed in a big happy open-mouth smile, the tail tip flicked up like a cheering arm, celebrating as if saying "thank you, you did it!". No fangs, no forked tongue, no symbols.
```

---

## Raport

- Am generat cu OpenAI Image Generation (`image_gen`) cele 6 imagini din [wizard](../chars/raw/wizard/) și [snake](../chars/raw/snake/), în ordinea `idle`, `worried`, `happy`. Am folosit integral prompturile de mai sus, fiecare urmat de „Stil comun”. Pentru ambele ipostaze de bază am folosit referințele cu pisica, veverița și Pufi. Celelalte expresii au ca referință propriul `idle.png`.
- Cinci imagini au reușit din prima. Prima încercare pentru `snake/happy.png` avea un halou gălbui între corp și coadă. Am păstrat a doua variantă. Toate cele 6 fișiere sunt gata.
- Am ajustat proporțional încadrarea cu `sips` și am verificat fiecare PNG la 1024 × 1024 px, cu `hasAlpha: yes` și fundal complet transparent, fără magenta. Personajele ocupă 81–84% din înălțime, cu baza la 90–91%. Pe [planșa D](../chars/raw/_sheet-D.png) am verificat expresiile, culorile și contururile. Personajele sunt întregi, fără umbre pe sol, text, simboluri sau obiecte suplimentare.
- Am compilat și lansat jocul dintr-o copie temporară a surselor pe simulatoarele iPhone 18 Pro Max și iPad Pro 13″ (M5). Meniul principal s-a afișat pe ambele. Claude va integra imaginile în nivelurile 8 și 10 din „Grădina bunicii”. Afișarea lor în joc rămâne de verificat după integrare.
