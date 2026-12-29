# Task 15 — Decorațiuni noi și mai scumpe pentru Insula lui Pufi

Copilul are multe stele și nu mai are ce cumpăra. Magazinul are acum 12 decorațiuni, de 5–40 ⭐. Claude a pus deja prețuri în trepte (până la 5 bucăți din fiecare) și „Surprize” (artificii, petrecere).

Este nevoie de **12 decorațiuni noi, mai mari și mai spectaculoase**, care vor costa 40–200 ⭐. Tu generezi doar imaginile. Claude face prețurile, numele în 12 limbi și integrarea.

**Nu modifica `index.html`, nimic din `src/` și nu scrie cod de joc.**

## Unde salvezi

- `isl/raw/d-<cheie>.png`, cu numele exacte din titlurile de mai jos.
- PNG 1024×1024, **fundal transparent real** (`sips -g hasAlpha` → `yes`).
- Excepție de la `AGENTS.md`: pentru acest task ai voie să adaugi fișiere **doar** în `isl/raw/` și să completezi „Raport” la finalul acestui fișier.

## Pași

1. `git checkout main && git pull`, apoi creează branch-ul `assets/insula-deco-2`.
2. La **fiecare** imagine dă ca referință de stil 2–3 decorațiuni existente: `isl/raw/d-carousel.png`, `isl/raw/d-treehouse.png`, `isl/raw/d-fountain.png`. Noile obiecte trebuie să arate ca din același set.
3. Generează cu promptul exact, plus blocul „Stil comun”.
4. Verifică fiecare imagine: 1024×1024, transparentă, un singur obiect întreg, centrat, fără text, litere, cifre sau logo-uri, fără umbră pe fundal. Dacă nu trece, regenereaz-o de maximum 3 ori, apoi notează în raport.
5. Fă o planșă de control, `isl/raw/_sheet-deco2.png`, completează „Raport”, apoi commit, `git pull --rebase origin main`, push și un PR spre `main` cu titlul „Insula: decorațiuni noi (imagini)”. **Nu face merge.** Răspunde-i lui Hory în română, pe scurt.

## Stil comun (adaugă-l la sfârșitul fiecărui prompt)

```text
Single isolated object for a children's island-building game, exactly matching the style of the attached reference decorations: premium soft 3D clay / vinyl-toy render, rounded chunky friendly shapes, matte materials, warm soft light, gentle ambient occlusion, no hard black outlines, cheerful bright but not neon colors (orange #FF8A3D, cream #FFF6E5, sunflower #FFC93C, sky blue #8FD8FF, turquoise #2EC4D6, grass green #7ED957, coral #FF6B6B, lilac #B79CFF). Three-quarter front view from slightly above, whole object visible, centered with generous empty margin, standing on a small soft grass base. Fully transparent background, no ground shadow outside the base. No text, letters, numbers, logos or signs with writing. No characters or animals unless the prompt asks for them.
```

## Decorațiunile (`isl/raw/`)

### 1. `isl/raw/d-trampoline.png`
```text
A round kids' trampoline with a turquoise safety net and soft coral padding, a few colorful balls bouncing above it.
```
### 2. `isl/raw/d-garden.png`
```text
A small vegetable garden bed with wooden border: carrots, pumpkins, lettuce and a cute little scarecrow made of straw with a yellow hat (no face text).
```
### 3. `isl/raw/d-icecream.png`
```text
A tiny ice-cream kiosk on wheels with a striped coral-and-cream awning and a giant ice-cream cone sculpture on the roof.
```
### 4. `isl/raw/d-rainbow.png`
```text
A playful rainbow arch made of soft clay, both ends resting on fluffy white clouds sitting on the grass base, small sparkles around.
```
### 5. `isl/raw/d-windmill.png`
```text
A cute little windmill with a round cream tower, a coral roof and four sunflower-yellow sails, flowers at its base.
```
### 6. `isl/raw/d-telescope.png`
```text
A small round observatory dome in lilac and cream with an open roof slit and a brass telescope pointing at the sky, tiny stars floating above.
```
### 7. `isl/raw/d-dinoslide.png`
```text
A playground slide shaped like a friendly green dinosaur: stairs up its back, the slide along its long tail, big smiling face.
```
### 8. `isl/raw/d-rocket.png`
```text
A playground rocket climbing frame: a tall rounded coral-and-cream rocket with round windows, a ladder, a little slide coming out the side and fins on the ground.
```
### 9. `isl/raw/d-pirateship.png`
```text
A playground pirate ship on the grass: wooden hull, a sky-blue sail with a star shape (no skull, no text), a small rope net and a slide off the side.
```
### 10. `isl/raw/d-train.png`
```text
A small toy railway: a cute round locomotive in coral and sunflower yellow with two little open wagons on a short oval track, puffs of white cloud smoke.
```
### 11. `isl/raw/d-ferris.png`
```text
A small Ferris wheel with pastel-colored round gondolas, cream frame with tiny warm lights, on a round base with flowers.
```
### 12. `isl/raw/d-pufistatue.png`, referință suplimentară `isl/raw/pufi-idle.png`
```text
A shiny golden trophy statue of Pufi the little fox from the attached reference, standing proudly with one paw raised, on a round cream marble pedestal with a soft glow and sparkles. Polished gold material, same face and proportions as the reference.
```

---

## Raport (completează Codex)

- Instrument folosit:
- Transparență reală:
- Imagini regenerate sau nereușite:
