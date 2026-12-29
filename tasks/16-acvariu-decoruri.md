# Task 16 — Acvariul: decoruri desenate profesional

Acum acvariul folosește emoji pentru plante, pietre și decorațiunile cumpărate cu stele (🌿 🪨 🏰 ⚓ 🪷 …). Hory vrea ca acestea să arate profesional, în stilul jocului: 3D moale, ca lutul sau jucăriile de vinil.

Tu (Codex) **generezi doar imaginile**. Claude le optimizează și le pune în joc.

**Nu modifica `index.html`, nimic din `src/` și nu scrie cod de joc.**

## Unde salvezi

- Totul se salvează în `aq/raw/` (folder nou), cu numele exacte din titlurile de mai jos.
- Obiectele: PNG 1024×1024, **fundal transparent real** (`sips -g hasAlpha` → `yes`).
- Fundalurile: PNG **1536×1024**, fără transparență.
- Excepție de la `AGENTS.md`: pentru acest task ai voie să adaugi fișiere **doar** în `aq/raw/` și să completezi „Raport” la finalul acestui fișier.

## Pași

1. `git checkout main && git pull`, apoi creează branch-ul `assets/acvariu-decor`.
2. Referințe de stil pentru **fiecare** imagine: `isl/raw/d-fountain.png`, `isl/raw/d-treehouse.png` și `isl/raw/bg-day.png`. Totul trebuie să arate din același set cu insula.
3. Generează cu promptul exact, plus blocul „Stil comun” potrivit.
4. Verifică fiecare imagine. Dacă nu trece, regenereaz-o de maximum 3 ori, apoi notează în raport.
   - Mărimea e corectă.
   - Obiectele au transparență reală.
   - Un singur obiect, întreg, cu baza jos și centrat.
   - Fără text, litere, cifre sau logo-uri.
   - Fără animale sau pești (peștii sunt desenați separat de joc).
5. Fă o planșă de control, `aq/raw/_sheet.png`, completează „Raport”, apoi commit, `git pull --rebase origin main`, push și un PR spre `main` cu titlul „Acvariu: decoruri (imagini)”. **Nu face merge.** Răspunde-i lui Hory în română, pe scurt.

## Stil comun — obiecte (adaugă-l la sfârșitul promptului fiecărui obiect)

```text
Single isolated underwater decoration for a children's aquarium game, exactly matching the style of the attached reference images: premium soft 3D clay / vinyl-toy render, rounded chunky friendly shapes, matte materials, soft light coming from above with a gentle cool underwater tint, gentle ambient occlusion, no hard black outlines, cheerful but natural river colors. Front view, slightly from above, the whole object visible, its base resting at the bottom edge area, centered with generous empty margin. Fully transparent background, no ground or shadow outside the object. No text, letters, numbers, logos, fish or animals.
```

## Stil comun — fundaluri (adaugă-l la sfârșitul celor două fundaluri)

```text
Wide underwater background for a children's aquarium game, same style as the attached references: soft 3D clay look, gentle light rays from the surface, soft gradient water, a low sandy river bottom along the lower 12% of the image with a few tiny pebbles. The middle of the image must be calm open water with no objects, because fish and decorations are placed on top by the game. No plants, rocks or objects in the foreground, no fish, no animals, no text. Size 1536x1024, landscape, no transparency.
```

---

## A. Decorul de bază (înlocuiește emoji-urile de pe fundul acvariului)

### 1. `aq/raw/plant-tall.png`
```text
A tall bunch of soft green river water plants (long ribbon-like leaves of slightly different greens), gently curved as if moving in a current.
```
### 2. `aq/raw/plant-round.png`
```text
A short round bushy clump of bright green underwater moss-plant with small rounded leaves.
```
### 3. `aq/raw/rock.png`
```text
A smooth rounded group of two or three river stones in soft grey-beige tones, one slightly covered with a little green moss.
```
### 4. `aq/raw/weed-red.png`
```text
A small bunch of feathery reddish-orange freshwater aquarium plants (like a soft red ludwigia), friendly and colorful.
```

## B. Decorațiunile cumpărate cu stele

### 5. `aq/raw/d-log.png`
```text
A hollow fallen log lying horizontally, warm brown bark, a round opening where small fish could swim through, a little moss on top.
```
### 6. `aq/raw/d-shell.png`
```text
A big friendly freshwater mussel shell, slightly open, cream and lilac inside with a small shiny pearl.
```
### 7. `aq/raw/d-lily.png`
```text
A floating water lily seen from slightly below the water surface: a pink lotus flower on top of a round green lily pad, with a short stem hanging down. The object floats, so its base is the lily pad.
```
### 8. `aq/raw/d-bubbler.png`
```text
A cute aquarium air stone shaped like a small treasure clam on the sand, with a stream of round shiny air bubbles rising from it.
```
### 9. `aq/raw/d-amphora.png`
```text
An old clay amphora lying slightly tilted on its side, warm terracotta with a simple painted wave band (no letters), a little moss and a tiny pebble near its mouth.
```
### 10. `aq/raw/d-castle.png`
```text
A whimsical underwater toy castle for an aquarium: cream and lilac towers with rounded coral-red roofs, round windows, an open arched gate fish can swim through, small tufts of water plants at its base.
```
### 11. `aq/raw/d-anchor.png`
```text
An old ship's anchor half resting on the sand, rounded chunky shape, slightly rusty warm brown-orange metal with a short loop of thick rope.
```

## C. Fundalurile acvariilor

### 12. `aq/raw/bg-main.png`
```text
Bright friendly freshwater aquarium: light turquoise water at the top fading to deeper blue, soft sunbeams from the surface, a warm golden sand bottom.
```
### 13. `aq/raw/bg-pred.png`
```text
A deeper, darker freshwater river pool for big hunting fish: teal-green water fading to deep blue-green, fewer and softer light rays, a darker grey-brown sandy bottom with small pebbles. Still friendly, not scary.
```

---

## Raport (completează Codex)

- **Instrument folosit** — Am generat cele 13 imagini cu generatorul de imagini integrat în Codex. Am preluat fiecare prompt direct din acest fișier și am adăugat blocul de stil corespunzător. La fiecare generare am atașat `d-fountain.png`, `d-treehouse.png` și `bg-day.png` din `isl/raw/`.
- **Transparență reală** — Toate cele 11 obiecte sunt PNG RGBA de 1024 × 1024. La export am păstrat proporțiile, am centrat obiectele și am aliniat bazele, cu excepția nufărului plutitor. Am adus valorile alfa de 1–4 din 255 la zero. Am verificat cu `sips` și prin citirea pixelilor că marginile sunt complet transparente, inclusiv deschiderile din buștean și castel. Cele două fundaluri sunt PNG RGB de 1536 × 1024, fără canal alfa.
- **Imagini regenerate sau nereușite** — Am regenerat o dată `d-lily.png` din cauza unui halou albastru sub frunză și o dată `d-anchor.png` din cauza unei stele de mare. Ambele variante finale au trecut verificarea. Nicio imagine lipsă.
- **Control vizual** — [Planșa](../aq/raw/_sheet.png) prezintă cele 13 imagini și două exemple pe apă la scară redusă. Am verificat încadrarea, lipsa textului, a siglelor și a animalelor, precum și spațiul liber pentru pești.
- **Aplicație** — Am compilat și am verificat pornirea jocului existent pe simulatoarele de iPhone și iPad. Decorurile sunt livrate separat pentru optimizare și integrare de către Claude. Nu am modificat codul jocului.
