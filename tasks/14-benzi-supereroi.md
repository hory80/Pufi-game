# Task 14 — Benzi desenate cu supereroi: „Echipa Stelelor” (sezonul 1)

Hory vrea benzi desenate **mai multe, mai lungi și mai palpitante, cu supereroi**, pentru copiii de 6–8 ani. Seria are 6 episoade noi a câte **10 casete**. Pe lângă ele se fac imaginile care lipsesc pentru episoadele 3 și 4, care au acum doar emoji.

Tu (Codex) **generezi imaginile** și le salvezi în repo. Claude le optimizează apoi (WebP mic, ca aplicația să rămână ușoară) și adaugă baloanele, textele în 12 limbi, vocea și partea interactivă.

**Nu modifica `index.html`, nimic din `src/` și nu scrie cod de joc.**

## Unde salvezi

- Totul se salvează în **`benzi/raw/`**, în rădăcina repo-ului (`~/Documents/IOS Apps/Pufi-game/benzi/raw/`):
  - `benzi/raw/chars/` — fișele de personaj și de loc (lista de mai jos);
  - `benzi/raw/ep03/`, `benzi/raw/ep04/` — `cover.png`, `p1.png` … `p6.png`;
  - `benzi/raw/ep05/` … `benzi/raw/ep10/` — `cover.png`, `p1.png` … `p10.png`.
- Folosește numele **exacte** din titluri, cu litere mici.
- Format: **PNG 1024×1024**.
  - Fișele de personaj au fundal transparent.
  - Fișele de loc (`city.png`, `hq.png`), casetele și copertele au fundal plin.
- Excepție de la `AGENTS.md`: pentru acest task ai voie să adaugi fișiere **doar** în `benzi/raw/` și să completezi „Raport” la finalul acestui fișier.

## Pași

1. `git checkout main && git pull`, apoi creează branch-ul `assets/benzi-supereroi`.
2. Generează în ordinea etapelor de mai jos. Folosește promptul **exact** (blocul `text`) și adaugă la final blocul „Stil comun”.
3. **Consecvența personajelor** este cel mai important lucru. La **fiecare** imagine, dă ca referință fișa fiecărui personaj care apare în ea:
   - Super Pufi: `benzi/raw/chars/super-pufi.png`. Pentru fișa lui, referința este `isl/raw/pufi-idle.png`.
   - Pufi fără costum: `isl/raw/pufi-idle.png`.
   - Fulger: `chars/hero-fulger.png`. Pentru fișă, referința este `chars/raw/hedgehog/happy.png`.
   - Lumi: `chars/hero-lumi.png`. Pentru fișă, referința este `chars/raw/owl/happy.png`.
   - Zuzu: `chars/hero-zuzu.png`. Pentru fișă, referința este `chars/raw/turtle/happy.png`.
   - Arici, bufniță și broască țestoasă **fără costum** (episodul 6, casetele 3–4): `chars/raw/hedgehog/happy.png`, `chars/raw/owl/happy.png`, `chars/raw/turtle/happy.png`.
   - Iepurașa: `chars/raw/bunny/` (oricare). Koala bibliotecar: `chars/raw/koala/` (oricare).
   - Doctor Coțo, droniile, robotul uriaș și iezii: fișele lor din `benzi/raw/chars/`.
   - Orașul și baza: `chars/city.png` și `chars/hq.png`, ori de câte ori scena e în oraș sau la bază.
   - În același episod, fiecare casetă primește ca referință și caseta anterioară, pentru loc, culori și lumină.
4. **Spațiu pentru baloane:** jocul pune singur baloanele de vorbire. De aceea fiecare casetă și copertă are **treimea de sus liniștită și liberă** (cer, perete simplu), fără fețe sau obiecte importante. Acțiunea se petrece la mijloc și jos.
5. **Verifică fiecare imagine** înainte s-o păstrezi. Dacă nu trece, regenereaz-o, de maximum 3 ori, apoi notează în raport.
   - Mărimea e exact 1024×1024: `sips -g pixelWidth -g pixelHeight`.
   - Fișele au transparență reală: `sips -g hasAlpha` → `yes`. Dacă instrumentul nu poate face transparență, folosește magenta plin `#FF00FF` și notează în raport.
   - **Niciun text, nicio literă, nicio cifră, niciun balon, niciun „BOOM/POW” scris, niciun logo, nicio emblemă cu litere.** Emblemele sunt doar forme: stea, fulger, frunză.
   - Fără ramă de bandă desenată.
   - Personajele seamănă cu fișele lor. Pufi are mereu fața și culorile din `pufi-idle.png`.
   - **Fără violență:** nimeni nu lovește, nu sângerează și nu e rănit. Eroii salvează, protejează, păcălesc și rezolvă. Răufăcătorul e caraghios, nu înfricoșător.
   - Personajele originale nu trebuie să semene cu supereroi cunoscuți (Marvel, DC, Paw Patrol, PJ Masks etc.): fără costumele, culorile sau emblemele lor.
6. Fă câte o planșă de control pe episod (`benzi/raw/epNN/_sheet.png`), cu casetele în ordine. Numele sunt permise pe planșă.
7. Completează „Raport”, apoi commit, `git pull --rebase origin main` și push. Deschide un PR spre `main` cu titlul „Benzi desenate: Echipa Stelelor (imagini)”. **Nu face merge.** Răspunde-i lui Hory în română, pe scurt.

**Etape** (toate în același PR; dacă nu ajungi la final, oprește-te după o etapă terminată și scrie în raport):
- **Etapa 1:** toate fișele din `chars/`, apoi episoadele 05 și 06.
- **Etapa 2:** episoadele 07 și 08.
- **Etapa 3:** episoadele 09 și 10.
- **Etapa 4:** episoadele 03 și 04.

Dacă nu ai deloc acces la generare de imagini, oprește-te și spune-i lui Hory. Nu desena imaginile cu cod sau SVG.

## Stil comun (adaugă-l la sfârșitul fiecărui prompt)

```text
Art style: premium children's picture-book / animated-film look, soft 3D clay and vinyl-toy render exactly like the attached reference characters: rounded chunky friendly shapes, matte materials with a very subtle soft fur/felt texture, warm soft light, gentle ambient occlusion, no hard black outlines, cheerful and bright but not neon. Dynamic superhero-comic camera angles (low angle, motion lines made of soft light, wind in capes) while staying cute and safe for 6-8 year olds; nobody is ever hurt, no weapons, no fighting. Expressive faces and clear body language. Palette: Pufi's fur #FF8A3D, cream #FFF6E5, sunflower yellow #FFC93C, sky blue #8FD8FF, sea turquoise #2EC4D6, grass green #7ED957, coral red #FF6B6B, lilac #B79CFF, villain gray #8E96A8. Square 1:1 composition. The TOP THIRD of the image must be a calm, simple, uncluttered area (sky, plain wall or soft background) with no faces or important objects, because a speech bubble will be placed there; keep the action in the middle and lower part. Absolutely no text, letters, numbers, speech bubbles, written sound effects, logos, letter emblems, signatures, watermarks or comic panel borders. Original characters only — no resemblance to existing superhero costumes or emblems.
```

---

## Fișele (`benzi/raw/chars/`, 1024×1024)

Fișele de personaj se fac pe fundal transparent, un singur personaj, corp întreg, vedere din trei sferturi, centrat, cu margine largă.

### 1. `benzi/raw/chars/super-pufi.png`, referință `isl/raw/pufi-idle.png`
```text
Character reference sheet, single character, full body, heroic standing pose with fists on hips, three-quarter front view, centered with generous empty margin, on a fully transparent background. Pufi the small orange fox from the reference, exactly the same face, fur colors and big brown eyes, now as a kid superhero: his sunflower-yellow knitted scarf has grown into a short flowing cape, a small sky-blue eye mask, a sky-blue suit with a single glowing golden five-pointed star shape on the chest (no letters), yellow boots and yellow gloves. Brave, kind and a bit proud smile.
```

### 2. `benzi/raw/chars/hero-fulger.png`, referință `chars/raw/hedgehog/happy.png`
```text
Character reference sheet, single character, full body, running-start pose leaning forward, three-quarter front view, centered with generous empty margin, on a fully transparent background. The hedgehog from the reference as a speed superhero named Fulger: same face and soft brown spines, now wearing turquoise #2EC4D6 aviator goggles pushed up on the head, a turquoise suit with a sunflower-yellow lightning-bolt shape on the chest (no letters), chunky red-and-white running sneakers with tiny glowing wing shapes at the heels. Energetic, cheeky grin.
```

### 3. `benzi/raw/chars/hero-lumi.png`, referință `chars/raw/owl/happy.png`
```text
Character reference sheet, single character, full body, wings slightly open, three-quarter front view, centered with generous empty margin, on a fully transparent background. The owl from the reference as a smart inventor superhero named Lumi: same face and feathers, round golden goggles, a lilac #B79CFF cape, a small tool belt with a magnifying glass and a tiny flashlight, wing tips that softly glow warm yellow light. Clever and calm expression.
```

### 4. `benzi/raw/chars/hero-zuzu.png`, referință `chars/raw/turtle/happy.png`
```text
Character reference sheet, single character, full body, strong friendly pose holding both arms up, three-quarter front view, centered with generous empty margin, on a fully transparent background. The turtle from the reference as a strong gentle superhero named Zuzu: same face and colors, a grass-green #7ED957 headband with flowing tails, green wristbands, and a shell whose pattern glows soft turquoise like a protective shield. Big warm smile, calm and kind.
```

### 5. `benzi/raw/chars/villain-coto.png`
```text
Character reference sheet, single character, full body, standing with one wing raised dramatically, three-quarter front view, centered with generous empty margin, on a fully transparent background. Doctor Coto, a small grumpy but funny magpie inventor, about the size of the fox: gray #8E96A8 and white feathers, a long gray lab coat that is too big for him, a big round pair of brass goggles, a tiny gray top hat, a dramatic raised eyebrow and a pouty beak. He looks silly and lonely, never scary.
```

### 6. `benzi/raw/chars/coto-drone.png`
```text
Character reference sheet, single small flying object, three-quarter view, centered with generous empty margin, on a fully transparent background. A small round gray helper drone built by a magpie inventor: gray #8E96A8 metal ball with two little propellers, one big round cartoon eye, a small vacuum-cleaner nozzle underneath. Funny and clumsy, not threatening.
```

### 7. `benzi/raw/chars/giant-toy-robot.png`
```text
Character reference sheet, single character, full body, standing, three-quarter front view, centered with generous empty margin, on a fully transparent background. A giant soft-looking toy robot made for a city festival, shaped like a cute wind-up toy: rounded coral-red #FF6B6B and cream body, big round button eyes, a large yellow wind-up key on its back and a big round blinking sunflower-yellow button on its back, chunky rounded arms and legs. Friendly but confused expression.
```

### 8. `benzi/raw/chars/goat-kid.png`
```text
Character reference sheet, single character, full body, standing, three-quarter front view, centered with generous empty margin, on a fully transparent background. A tiny cute mountain goat kid: fluffy cream-white fur, small rounded horns, big shiny eyes, a little red bell on a ribbon around the neck. Sweet and a bit scared.
```

### 9. `benzi/raw/chars/robot.png` (pentru episodul 3)
```text
Character reference sheet, single character, full body, standing, three-quarter front view, centered with generous empty margin, on a fully transparent background. A small round friendly household robot named Bip, a bit shorter than a fox cub: glossy cream-white #FFF6E5 egg-shaped body with sky-blue #8FD8FF panels, a rounded screen face showing two big friendly dot eyes and a smile, a short antenna with a coral #FF6B6B light, two little round vent holes where a nose would be, short bendy arms with mitten hands, rolling on a single small wheel. Cheerful and slightly clumsy.
```

### 10. `benzi/raw/chars/parrot.png` (pentru episodul 4)
```text
Character reference sheet, single character, full body, perched pose standing on its feet, three-quarter front view, centered with generous empty margin, on a fully transparent background. A cheeky small parrot: bright coral-red #FF6B6B body, sunflower-yellow #FFC93C and turquoise #2EC4D6 wing tips, big round eyes with a mischievous look, a curved cream beak, a tiny tuft on the head. Funny and lovable, a little troublemaker.
```

### 11. `benzi/raw/chars/city.png` (fișă de loc, fundal plin)
```text
Location reference, wide establishing view, full background. Star City, a cheerful small toy-like city for animal families: rounded colorful houses with red and turquoise roofs, a clock-less round tower in the middle, a big green park with tall trees and a pond, a library with large round windows, a toy shop, little rounded buses, hills and snowy mountains far in the distance, a river with a small bridge. Sunny day, soft clouds, calm sky in the top third.
```

### 12. `benzi/raw/chars/hq.png` (fișă de loc, fundal plin)
```text
Location reference, full background. The Star Team headquarters: a big cozy treehouse in a huge old oak at the edge of the park, with round windows, a rope ladder, a small telescope on the roof, a slide, string lights and a glowing golden star shape hanging over the door (no letters). Evening light, calm sky in the top third.
```

---

## Episodul 05 — „Steaua căzătoare” (`benzi/raw/ep05/`)

*Pe scurt: Pufi găsește o stea căzută, devine Super Pufi și salvează un pisoi. La final apare, din umbră, Doctor Coțo.*

### `cover.png`
```text
Comic cover illustration. Super Pufi (reference) flying over Star City (reference) at sunrise, cape streaming, one paw forward, joyful; a golden shooting-star trail behind him; small birds flying alongside. Top third: calm sunrise sky.
```
### `p1.png`
```text
Night. Pufi (normal, no costume, in cozy pajamas) at his bedroom window, eyes wide, pointing at a bright golden shooting star falling toward the park of Star City. Top third: calm starry night sky.
```
### `p2.png`
```text
Night in the park. Pufi in pajamas with a little flashlight kneels by a small soft crater in the grass; inside glows a small golden star-shaped crystal. Fireflies around. Top third: dark calm sky.
```
### `p3.png`
```text
Pufi touches the star crystal; swirls of warm golden light spiral around him and his yellow scarf glows and lifts in the air. Amazed face. Top third: calm night sky with soft glow.
```
### `p4.png`
```text
Morning in Pufi's bedroom. Pufi now in his Super Pufi costume (reference) looks at himself in a round mirror, surprised and delighted, touching the glowing star on his chest. Top third: plain warm wall.
```
### `p5.png`
```text
Super Pufi floating a little above his bed, arms out for balance, laughing; pillows and a teddy bear floating too. Top third: plain wall with a window showing blue sky.
```
### `p6.png`
```text
Street in Star City. A tiny gray kitten clings to the top branch of a very tall tree, scared; below, a little bunny girl (reference bunny) and other small animal kids look up worried. Top third: calm blue sky.
```
### `p7.png`
```text
Low-angle heroic view: Super Pufi launches upward from the street toward the kitten in the tree, cape flowing, soft golden light trail. The children below cheer. Top third: blue sky.
```
### `p8.png`
```text
Super Pufi gently holds the tiny kitten in his arms while floating down beside the tree, kitten snuggling, both smiling. Top third: blue sky with leaves.
```
### `p9.png`
```text
Super Pufi gives the kitten back to the little bunny girl who hugs it happily; animal kids clap around them on the sidewalk. Top third: calm sky over rooftops.
```
### `p10.png`
```text
Sunset over Star City. Super Pufi sits on a rooftop looking proudly at the city. Far away on another roof, in the shadow, Doctor Coto (reference) peeks through big binoculars with a sneaky grin. Top third: calm orange sunset sky.
```

## Episodul 06 — „Echipa Stelelor” (`benzi/raw/ep06/`)

*Pe scurt: Pufi nu poate fi peste tot deodată. Steaua se împarte în trei și prietenii lui devin eroi.*

### `cover.png`
```text
Comic cover illustration. The four heroes together in a heroic group pose on the roof of the treehouse headquarters (hq reference) at dusk: Super Pufi in the middle, Fulger, Lumi with glowing wings, Zuzu with glowing shell (all references). Golden star shapes sparkle around. Top third: calm dusk sky.
```
### `p1.png`
```text
Busy city square. Super Pufi tries to do three rescues at once: catching a floating red balloon, pushing a little bus, and reaching for a kitten — he looks stretched and overwhelmed (funny, not hurt). Top third: calm sky.
```
### `p2.png`
```text
Park bench at evening. Super Pufi sits tired with drooping ears, holding the glowing star crystal in his paws, thinking. Top third: calm evening sky.
```
### `p3.png`
```text
Same bench. Three friends without costumes arrive smiling with cups of lemonade: the hedgehog, the owl and the turtle (plain references, no costumes). Pufi looks up and smiles. Top third: calm evening sky.
```
### `p4.png`
```text
The star crystal in Pufi's paws shines brightly and splits into three small golden stars that fly toward the hedgehog, the owl and the turtle, who look amazed. Top third: calm sky with soft glow.
```
### `p5.png`
```text
The hedgehog transformed into Fulger (reference) dashing across the park, leaving a glowing turquoise speed trail, leaves swirling; huge grin. Top third: calm sky.
```
### `p6.png`
```text
The owl transformed into Lumi (reference) hovering, wings glowing warm light that brightens the dark trees, adjusting her golden goggles. Top third: calm night sky.
```
### `p7.png`
```text
The turtle transformed into Zuzu (reference) easily lifting a huge round boulder above his head with a gentle smile, shell glowing turquoise. Top third: calm sky.
```
### `p8.png`
```text
The four heroes training together on a playful obstacle course in the park: Fulger zooming around cones, Lumi lighting a tunnel, Zuzu holding a heavy log, Super Pufi flying through a hoop. Top third: calm sky.
```
### `p9.png`
```text
Teamwork rescue: a little city bus stuck in a muddy puddle. Zuzu lifts the bus, Lumi lights the road, Fulger guides cars aside, Super Pufi helps small passengers down. Happy faces. Top third: calm cloudy sky.
```
### `p10.png`
```text
Night. The four heroes sit together on the treehouse headquarters roof (hq reference) eating cookies under a starry sky, laughing, a team. Top third: calm starry sky.
```

## Episodul 07 — „Orașul fără culori” (`benzi/raw/ep07/`)

*Pe scurt: Doctor Coțo fură culorile orașului cu o mașinărie-aspirator. Echipa le aduce înapoi.*

### `cover.png`
```text
Comic cover illustration. A funny gray airship shaped like a giant vacuum cleaner with propellers, piloted by Doctor Coto (reference), sucks rainbow color streams out of Star City; the four heroes fly and run toward it bravely. Half the city colorful, half gray. Top third: calm sky.
```
### `p1.png`
```text
Sunny colorful morning in Star City (reference): animal kids playing with a colorful kite, flowers, painted houses. Top third: calm blue sky.
```
### `p2.png`
```text
A funny gray airship shaped like a giant vacuum cleaner with propellers appears over the rooftops; Doctor Coto (reference) at the wheel with a dramatic pose. Kids point up. Top third: calm sky above the airship.
```
### `p3.png`
```text
A wide soft gray beam from the airship nozzle sucks streams of rainbow color out of the street; half of the street is already completely gray and colorless. Top third: calm sky.
```
### `p4.png`
```text
Gray, colorless park: sad gray children holding gray balloons, gray flowers, a gray ice-cream; only a tiny bit of color left on a ladybug. Top third: plain gray sky.
```
### `p5.png`
```text
At the treehouse headquarters (hq reference): Lumi (reference) points with her magnifying glass at the airship's tail through the telescope; there is a big glass tank swirling with rainbow colors. The team leans in. Top third: plain wooden wall.
```
### `p6.png`
```text
Fulger (reference) zooms across gray rooftops in a spiral, and several funny gray drones (coto-drone reference) chase him and bump into each other in a comic tangle. Top third: calm gray sky.
```
### `p7.png`
```text
Zuzu (reference) holds his glowing turtle shell like a big shield, and the soft gray beam bounces harmlessly off it, sparkling. Kids hide behind him smiling. Top third: calm sky.
```
### `p8.png`
```text
Super Pufi (reference) flies to the back of the airship and turns a big wheel valve on the glass color tank, with determined face. Top third: calm sky.
```
### `p9.png`
```text
Rainbow colors burst out of the tank and pour back over Star City like a joyful wave; houses, flowers and kids become colorful again, everyone cheering. Top third: bright calm sky with a rainbow arc.
```
### `p10.png`
```text
Evening. Doctor Coto (reference) sits alone and grumpy on a rooftop, still gray; Super Pufi lands next to him and kindly offers him a colorful paintbrush. Coto looks surprised. Top third: calm evening sky.
```

## Episodul 08 — „Robotul uriaș de jucărie” (`benzi/raw/ep08/`)

*Pe scurt: Coțo pornește robotul uriaș de la festival cu o telecomandă. Robotul o ia razna prin parc, iar echipa îl oprește cu grijă.*

### `cover.png`
```text
Comic cover illustration. The giant toy robot (reference) stomping confusedly through the park among balloons and festival flags, the four heroes in action around it, Doctor Coto with a remote control hiding behind a bush. Top third: calm sky.
```
### `p1.png`
```text
Festival square decorated with colorful flags and balloons: the giant toy robot (reference) stands still as a festival statue; animal families admire it. Top third: calm sky.
```
### `p2.png`
```text
Night. Doctor Coto (reference) sneaks behind the giant toy robot holding a big gray remote control with a tall antenna, sneaky grin. Top third: calm dark sky.
```
### `p3.png`
```text
Morning. The giant toy robot walks clumsily through the park, stepping over benches, its button eyes spinning in confusion. Top third: calm sky.
```
### `p4.png`
```text
Animal kids run to safety laughing-surprised as the giant toy robot wobbles near the playground; nobody is hurt. Top third: calm sky.
```
### `p5.png`
```text
Lumi (reference) hovering with her magnifying glass notices the big blinking yellow button on the robot's back. Close-up on Lumi's clever face and the button. Top third: calm sky.
```
### `p6.png`
```text
Fulger (reference) runs fast circles around the robot's legs leaving a turquoise light trail; the robot gets dizzy and wobbles. Top third: calm sky.
```
### `p7.png`
```text
Zuzu (reference) gently holds the giant robot's hand so it does not fall onto the playground, steady and calm. Top third: calm sky.
```
### `p8.png`
```text
Super Pufi (reference) flies to the robot's back and presses the big blinking yellow button with both paws. Top third: calm sky.
```
### `p9.png`
```text
The giant toy robot sits down calmly and smiles; happy animal kids climb on it and slide down its arm like a playground. Top third: calm sky.
```
### `p10.png`
```text
Doctor Coto (reference) is comically tangled in the long wires of his own remote control; the four heroes laugh kindly; Coto blushes. Top third: calm sky.
```

## Episodul 09 — „Hoțul de cărți” (`benzi/raw/ep09/`)

*Pe scurt: din bibliotecă dispar cărți. Indiciile duc la Coțo. Cărțile i le lua pentru că nu știe să citească, iar eroii îl învață.*

### `cover.png`
```text
Comic cover illustration. Night, the four heroes follow a trail of dropped books through Star City toward a tall gray tower with one lit window at the top. Lumi lights the way. Top third: calm starry sky.
```
### `p1.png`
```text
Inside the cozy library with large round windows: a koala librarian (reference koala) looks worried at shelves with many empty gaps. Top third: plain library wall.
```
### `p2.png`
```text
The four heroes in the library examine bird footprints on the floor and a single gray feather. Top third: plain library wall.
```
### `p3.png`
```text
Close-up: Lumi (reference) studies the gray feather through her magnifying glass, thinking; the others lean in. Top third: soft plain background.
```
### `p4.png`
```text
Night street: a trail of small dropped books leads around a corner; the heroes follow on tiptoe, Lumi's wings lighting the way. Top third: calm night sky.
```
### `p5.png`
```text
The heroes arrive at the foot of a tall crooked gray tower with one warm lit window at the top. Top third: calm starry sky.
```
### `p6.png`
```text
Inside the tower room: Doctor Coto (reference) sits among tall piles of library books, holding one book upside down, looking sad and confused. Top third: plain wall.
```
### `p7.png`
```text
Doctor Coto admits a secret with a tear in his eye, wings over his face, embarrassed; the heroes listen kindly. Top third: plain wall.
```
### `p8.png`
```text
Super Pufi sits next to Doctor Coto, holding a picture book the right way up and pointing at a picture; Lumi, Fulger and Zuzu smile encouragingly. Top third: plain wall.
```
### `p9.png`
```text
Morning: the heroes and Doctor Coto carry stacks of books back into the library; the koala librarian smiles happily. Top third: calm sky through the round windows.
```
### `p10.png`
```text
Library reading corner: Doctor Coto proudly reads a picture book aloud to a group of tiny chicks on cushions; the heroes watch proudly from the doorway. Top third: plain cozy wall.
```

## Episodul 10 — „Furtuna de pe munte” (`benzi/raw/ep10/`)

*Pe scurt: trei iezi rămân pe un pod suspendat în timpul unei furtuni. Echipa îi salvează, iar Coțo, acum prieten, vine să ajute.*

### `cover.png`
```text
Comic cover illustration. Stormy mountain scene: the four heroes rescue three little goat kids (reference) on a swaying rope bridge; Zuzu's glowing shell shields them from rain; Doctor Coto's airship approaches as a friend. Top third: calm (not dark) cloudy sky.
```
### `p1.png`
```text
A little mountain village with wooden chalets; dark storm clouds gather over the peaks; three goat kids (reference) play on a mountain path. Top third: cloudy but calm sky area.
```
### `p2.png`
```text
At the treehouse headquarters (hq reference): Lumi (reference) at the telescope sees lightning over the mountain; the team jumps into action. Top third: plain wooden wall.
```
### `p3.png`
```text
The team rushing to the mountain: Super Pufi flying while carrying Zuzu, Lumi flying beside, Fulger running up the mountain road with a turquoise trail. Top third: calm cloudy sky.
```
### `p4.png`
```text
A long rope bridge swaying in the wind and rain over a gorge; three little goat kids clinging in the middle, scared. Top third: calm cloudy sky area.
```
### `p5.png`
```text
Zuzu (reference) on the bridge holds his glowing shell above the goat kids like a big umbrella, rain bouncing off. Top third: calm cloudy sky.
```
### `p6.png`
```text
Fulger (reference) carries one goat kid in his arms, running super fast across the bridge to safety, turquoise speed trail. Top third: calm cloudy sky.
```
### `p7.png`
```text
Thick fog: Lumi (reference) lights the path with her glowing wings so everyone can see the way. Top third: soft foggy calm area.
```
### `p8.png`
```text
One side rope of the bridge comes loose; Super Pufi (reference) flies and holds the rope tight with both paws, determined. Nobody falls. Top third: calm cloudy sky.
```
### `p9.png`
```text
Doctor Coto (reference) arrives in his gray airship as a friend, a rope ladder hanging down; everyone climbs up safely. Top third: clearing sky.
```
### `p10.png`
```text
After the storm: a big rainbow over the mountain; the heroes, Doctor Coto, the three goat kids and their mother goat celebrate together in the sunny village. Top third: calm bright sky with rainbow.
```

---

## Episoadele 03 și 04 (lipsesc imaginile; 6 casete fiecare)

### Episodul 03 — „Robotul care strănută” (`benzi/raw/ep03/`, referințe: Pufi și `chars/robot.png`)
- `cover.png`:
```text
Comic cover illustration. Pufi (reference, normal, no costume) and the little robot Bip (reference) in a cozy kitchen, flour flying everywhere, both laughing. Top third: plain kitchen wall.
```
- `p1.png`:
```text
Cozy kitchen. Pufi and Bip prepare a cake together: eggs, a bag of flour, a whisk and a bowl on the table, both happy. Top third: plain kitchen wall.
```
- `p2.png`:
```text
Bip sneezes a giant funny sneeze; a white cloud of flour bursts across the kitchen and covers Pufi. Top third: plain kitchen wall.
```
- `p3.png`:
```text
Bip sneezes again; colorful socks from a laundry basket fly through the kitchen; Pufi ducks, laughing. Top third: plain kitchen wall.
```
- `p4.png`:
```text
Pufi looks into Bip's little nose vent with a big magnifying glass and spots a tiny soft feather inside. Top third: plain kitchen wall.
```
- `p5.png`:
```text
Pufi carefully pulls the tiny feather out of Bip's nose vent with tweezers; Bip looks relieved. Top third: plain kitchen wall.
```
- `p6.png`:
```text
Pufi and Bip proudly show a finished cake; the little feather is stuck on top like a decoration. Top third: plain kitchen wall.
```

### Episodul 04 — „Comoara papagalului” (`benzi/raw/ep04/`, referințe: Pufi și `chars/parrot.png`)
- `cover.png`:
```text
Comic cover illustration. Pufi (reference) runs along a sunny beach after the cheeky parrot (reference) that flies away holding an old treasure map (map with drawn lines only, no text). Top third: calm sky.
```
- `p1.png`:
```text
Sunny beach: waves bring a glass bottle to the shore; inside the bottle is a rolled old map. Pufi picks it up, excited. Top third: calm sky.
```
- `p2.png`:
```text
The cheeky parrot swoops down and snatches the old map from Pufi's paws; Pufi reaches up, surprised. Top third: calm sky.
```
- `p3.png`:
```text
The parrot flies between tall palm trees with the map; Pufi runs after it across the sand. Top third: calm sky.
```
- `p4.png`:
```text
The parrot drops the map on the sand next to two sticks crossed like an X; Pufi points at the spot. Top third: calm sky.
```
- `p5.png`:
```text
Pufi digs in the sand with a small shovel; the corner of a wooden treasure chest appears. Top third: calm sky.
```
- `p6.png`:
```text
The open chest is full of books and cookies; Pufi shares a cookie with the happy parrot. Top third: calm sky.
```

---

## Raport (completează Codex)

- Am generat ilustrațiile cu generatorul de imagini OpenAI, folosind fiecare prompt urmat de „Stil comun”. De la `p2` încolo am inclus caseta precedentă în toate cele 64 de cazuri. Pentru scenele cu multe personaje am grupat fișe pe planșe temporare, ca să încapă în limita de cinci referințe. Unele personaje secundare au apărut prin continuitatea cu decorul sau caseta precedentă, fără fișă separată, de exemplu Super Pufi în `ep05/p6`.
- Toate cele 10 fișe de personaj au fundal transparent real, fără magenta. Am verificat canalul alfa și conturul vizibil. Cele două locuri, cele opt coperte și cele 72 de casete au fundal plin. Toate cele 92 de PNG-uri au 1024 × 1024 px, verificat cu `sips`.
- Am terminat etapele 1–4 în ordinea cerută. Fiecare dintre cele opt planșe `_sheet.png` are coperta în stânga și casetele în ordine, pe două rânduri. Am verificat vizual imaginile și planșele. Nu am observat text, litere, cifre, baloane de dialog, sigle sau rame. Balonul roșu din `ep06/p1` este obiectul din poveste.
- Am regenerat următoarele imagini, de cel mult trei ori fiecare. Nu lipsește niciun fișier.
  - Fișele `giant-toy-robot`, `goat-kid`, `city` și `hq`.
  - `ep05` — p3, p6, p9, p10. `ep06` — p1, p3, p4, p6.
  - `ep07` — p4, p5. `ep08` — p1.
  - `ep09` — coperta, p3, p5, p9. `ep10` — p1, p3, p9. `ep03` — p1.
- Diferențe vizuale rămase după selecție
  - Iedul are clopoțel auriu pe panglică roșie. Ambele fișe de loc includ și echipa.
  - În `ep05/p3`, Pufi trece deja de la pijama la eșarfă. În p10 stă în picioare pe acoperiș. În `ep07/p5` se vede un rezervor și în prim-plan.
  - În `ep09/p5` echipa se apropie de turn. În p6 nu se distinge clar dacă volumul fără text este cu susul în jos.
- La integrarea baloanelor, verificați în special marginea treimii superioare în `ep06/p1` (balonul de jucărie), `ep08/p1–p3` (antena), `ep09/p5` (fereastra din dreapta) și `ep10/p9` (cupola). Centrul de sus este liber. Am verificat imaginile separat de joc, înaintea adăugării dialogurilor.
