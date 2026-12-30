# ROADMAP Pufi — lucru autonom (din 27 decembrie 2026)

Statusuri: ⬜ De făcut · 🔄 În lucru · ✅ Implementat și testat · 🟡 Implementat, necesită verificare suplimentară · 🔴 Blocat

Fluxul de lucru: sursele web sunt în `src/`; build cu `python3 src/build.py`; teste Playwright în `src/tests/`. `ios/` aparține lui Codex: pentru el se scriu sarcini în `tasks/`. Fără publicare în App Store Connect.

| # | Sarcină | Status | Note |
|---|---|---|---|
| 1 | Turul interactiv cu Pufi la prima pornire (animații, voce, sari peste, reluare) | ✅ | `src/late_tour.html`; reluare din Părinți → „Turul cu Pufi”; teste `tour.cjs` |
| 2 | 💡 pulsează după ~12 s fără atingere într-un joc (fără răspuns automat) | ✅ | `src/late_tour.html`; test `tour.cjs` |
| 3 | Raportul săptămânii pentru părinți (progres, rezultate, timp, dificultăți, recomandări; doar local) | ✅ | `src/late_report.html`; statistică în `pufi_stats` (40 de zile); test `report.cjs` |
| 4 | Limita zilnică opțională de timp (doar părinții, oprită implicit) | 🟡 | `pufi_limit`; „+10 min” trece prin poarta nativă pentru părinți (`__parentsGate`) — de verificat pe aparat |
| 5 | Problema zilei la șah devine gratuită (restul regulilor comerciale neschimbate) | ✅ | `late_lock.html` FREE.ch += 'daily'; verificat cu `__gate` |
| 6 | Hărți interactive ale stațiilor în fiecare lume (trasee, progres, recompense, animații) | ✅ | `late_worlds.html`: stații rotunde pe drum șerpuit (2–4 pe rând), indicatoare pentru grupe, cufere la fiecare 3 stații (+3 puncte pe insulă), Pufi sare la stația curentă; Matematică, Citește, Timpul, Forme, Șah. Reparat: bucla de redesenare a drumului (120 → 1 modificare/2 s) | |
| 7 | Muzică ambientală originală per lume (oprire, volum, coborâre în timpul vocii) | 🟡 | `late_music.html`: compusă în timp real (Web Audio, fără fișiere), 9 teme (tonalitate/tempo/instrument), valuri pe arhipelag, tic-tac la Timpul; volum 35% implicit; scade la 22% cât vorbește vocea; Părinți → 🎵. Logica testată (`music.cjs`); sunetul trebuie ascultat pe aparat |
| 8 | Verificarea listelor de cuvinte (accent pe hu, pl, uk, ru); marcaj pentru vorbitor nativ | 🟡 | 12 limbi verificate automat + hu/pl/uk/ru citite; 3 corecturi (pl, uk, pt); lista pentru vorbitori nativi în `tasks/verificare-cuvinte-vorbitori-nativi.md` |
| 9 | Materiale App Store actualizate, 12 limbi (task pentru Codex cu scenele) | ✅ | `tasks/12-app-store-materiale.md`: 9 scene, texte pe capturi și „Ce e nou” în 12 limbi, scenariul filmului, actualizarea politicii de confidențialitate; executat de Codex în PR #22 (unit 28.12): 216 capturi portret + 3 peisaj, 4 filme (ro/en), planșe pentru 12 limbi, politica de confidențialitate actualizată; încărcarea în App Store Connect o face Hory |
| 10 | Verificare generală copil + părinte; teste finale (regresie, rotații, navigare rapidă, apăsări aleatorii, limbi, progres, gratuit/plătit) | ✅ | `final.cjs` (tur, 36 de rotiri, navigare rapidă, 12 limbi + Părinți, progres după repornire, gratuit/plătit); navigare completă în 12 limbi (telefon + iPad); apăsări aleatorii pe hărți (ru) și șah; suita de regresie (lecții șah, voce șah, partidă, steaguri, victorie, nume native, tur, raport, muzică, arhipelag, ceas, citit): 0 erori | |

## Jurnal

- 27.12 — Raportul și limita: `late_report.html` (statistica se bazează pe sunetele corect/greșit și pe nivelurile terminate, deci e aproximativă la jocurile care folosesc alte semnale). Problema zilei gratuită. Hărțile stațiilor.

- 27.12 — Turul: overlay cu Pufi, două pași (bun venit, insula luminată cu mâna care arată), voce în 12 limbi, „Sari peste”; se arată o singură dată (`pufi_tour1`). 💡: clasa `idle-help` pe butoanele 💡 vizibile după 12 s, dispare la prima atingere.
- Observație test: Chromium headless pierde uneori la reîncărcare ultimele scrieri în localStorage pentru `file://` (se pierd și alte chei, nu doar turul). Nu e o eroare a jocului.

## Rezultatul final al testelor (27.12, seara)

- Navigare prin toate meniurile (`crawl.cjs`), în 12 limbi: ro, de, en, fr, pl, uk, ru, hu pe telefon; es, it, pt, nl pe iPad. Toate „ok”, 0 erori JS.
- Apăsări aleatorii pe hărțile lumilor și în șah: ok.
- `final.cjs`: 0 suprapuneri de stații după rotiri (în animația de 0,35 s pot apărea suprapuneri trecătoare; după aceea, niciuna); portalurile se curăță după atingeri rapide; progresul se păstrează.
- Probleme găsite și reparate pe parcurs: bucla de redesenare a drumului (120 → 1 modificare în 2 s); cuferele recreate la fiecare redesenare; titlurile grupelor de la Citește acoperite de stații; subtitlul cardului de șah peste pictogramă; trei greșeli în listele de cuvinte.

## Ce rămâne în afara accesului meu

- 🟡 Sunetul muzicii și al vocilor pe un aparat real (eu am testat doar logica).
- 🟡 Butonul „+10 minute” al limitei folosește poarta nativă pentru părinți: de verificat pe aparat.
- 🟡 Listele de cuvinte: confirmarea unui vorbitor nativ (vezi `tasks/verificare-cuvinte-vorbitori-nativi.md`).
- Codex: `tasks/12-app-store-materiale.md` (capturi, film, politica de confidențialitate).

## 28.12 — după raportul Codex (task 12)

- ✅ Reparat: meniul hartă de la Citește/Șah/Soroban rămânea vizibil peste activitate, pentru că `display:block!important` bătea `hidden`. Acum `.wm-on[hidden]` rămâne ascuns (verificat la Citește și Șah).
- Fotografii lipsă (9 monumente, 2 fotbaliști): jocul arată corect pictograma desenată. Cel puțin Luvrul (piramida Pei) și Mica Sirenă sunt opere protejate, fără libertatea panoramei în FR/DK, deci lipsa lor e probabil intenționată. Rămân pe pictograme.
- Avertismentele WebP din WebKit: toate cele 141 de imagini WebP încorporate se decodează corect, iar tipul declarat corespunde. Nu se pot reproduce aici și nu afectează afișarea.
- ✅ Șah: rocadă și prin rege → turn, cu explicație vocală când nu e permisă; mutarea înapoi e imediată, un pas pe apăsare; fără săgeata verde la Sfat.
- ✅ Hărți: lumea Timpului și toate cele 26 de liste de niveluri sunt stații mici pe drum, nu cartonașe mari (`lvscan.cjs`: 0 suprapuneri, iPad + telefon).
- ✅ Citire cu voce (joc): potrivirea acceptă silabe, silabe repetate, cratime, cuvinte lipite, cuvinte sărite la citire rapidă și transcriere resetată (`micsyl.cjs`).
- ✅ Citire cu voce (aplicație): ascultare continuă și înregistrare completă — PR #23 (merge 28.12); local când e posibil, altfel prin Apple. 🟡 De probat pe iPad real.
- ✅ Baterie: buclele de desenare ale jocurilor cu platforme (Pufi, Aventura) rulau 60 de cadre/s și când erau ascunse, ceea ce forța recalcularea animațiilor tot timpul. Acum se opresc cât jocul nu e pe ecran și pornesc la deschidere (`cpu.cjs`: procesor ~40–52% → ~1–2% pe ecranele obișnuite).
- ✅ Hărți: fără spațiu gol deasupra (meniul centra titlul pe verticală și împingea harta în jos); mărimea stațiilor se alege ca harta să încapă pe ecran; lista „Povești” e și ea hartă; ultimul cufăr stă lângă ultima stație (`mapfit.cjs`: iPad și telefon vertical fără derulare).

## 29.12 — îmbunătățiri citire și adaptare
- ✅ Silabe: colorare silabă cu silabă la citirea cu microfonul; silabe colorate în baloanele din benzi desenate; despărțire automată pentru copii în 12 limbi (`late_syl.html`, `sylacc.cjs`: 89–99% față de textele despărțite de mână; maghiara are acum despărțire).
- ✅ Raport: secțiunea „📖 Citire cu voce” (cuvinte citite singur, cu ajutor, cuvinte de exersat) — `late_rdwords.html`, `rdwords.cjs`.
- ✅ „🧠 Cuvintele grele”: cuvintele la care s-a blocat revin a doua zi, apoi după 2 zile, până la 2 reușite fără ajutor.
- ✅ Dificultate adaptivă: Pufi propune nivelul mai ușor după 3 greșeli și nivelul următor după 6 răspunsuri rapide corecte (`late_adapt.html`, `adapt.cjs`). Nu schimbă nimic singur.
- ✅ Curățenie: `rbgames.cjs` și `comic.cjs` nu picau (afișează „ERR” urmat de lista goală de erori); consum procesor verificat din nou (`cpu.cjs`: 2–4%).
- 🟡 De probat pe iPad: colorarea pe silabe cu microfonul real.
- ✅ Benzi desenate „Echipa Stelelor”: 6 episoade noi × 10 casete (PR #24) + imagini pentru ep03/ep04; texte în 12 limbi; WebP (~3,9 MB pentru toate cele 10 episoade); serie separată, cu ordinea ei; baloanele folosesc toată lățimea (`cmfit.cjs`: toate replicile în treimea de sus).
- ✅ Pescuiește litera: un joc nou pe nivel (aceeași literă → imagine → literă mare/mică → doar după sunet → pescuiește un cuvânt), litere și pești mai mari, butoanele mutate jos ca să nu acopere apa, bară cu 5 puncte până la nivelul următor; 12 limbi (`fish2.cjs`).
- ✅ Magazinul insulei: decorațiunile se pot cumpăra de până la 5 ori, cu preț în trepte (preț × bucata următoare); „✨ Surprize” repetabile: 🎆 Artificii 25 ⭐, 🎉 Petrecere 50 ⭐ (`shop2.cjs`). 🔄 Decorațiuni noi 40–200 ⭐: task Codex `tasks/15-insula-decoratiuni-noi.md`.
- ✅ RoboPufi: zonele (Programare, Circuite, Mecanisme, Senzori, Laboratorul de culori) au hartă cu drum pentru jocuri și niveluri, ca celelalte lumi; cu fundalul propriu `worlds/raw/bg-robo.png` din task 10 (WebP 60 KB) (`rbmap.cjs`).
- ✅ RoboPufi: Rețeaua electrică are hartă cu drum pentru cele 8 niveluri; drumul de pe insulă trece și pe la Garaj.
- ✅ Acvariu: decorațiuni cumpărate cu stele (buștean, scoică, nufăr, bule, amforă, castel, ancoră; până la 3 din fiecare, preț în trepte), „🫳 Joacă-te” (peștii vin după deget), nume pentru pești, pui (doi pești mari din aceeași specie hrăniți azi, cel mult unul pe zi), o stea pe zi când toți peștii sunt sătui; 12 limbi (`aq2.cjs`).
- ✅ Acvariu: decoruri desenate (4 plante/pietre de bază, 7 decorațiuni, 2 fundaluri; Codex PR #26), integrate ca webp decupat (~234 KB în total) în `late_aq_img.html`; magazinul arată desenele; pe telefon ținut orizontal butoanele sunt pe un rând, ca acvariul să aibă loc.
- ✅ Semnul „NOU” (jocurile noi din Citire, benzile desenate) dispare după prima deschidere, ținut minte pe aparat (`newbadge.cjs`).
- ✅ Voce română: „Paris” se citește „Pa-ris”, nu englezește. 🔄 Pronunții IPA trimise din joc + volum egal pentru vocile simple ale altor limbi: task Codex `tasks/17-voce-pronuntie-volum.md`.
- ✅ Aventura lui Pufi: ieșirea blocată din camera secretă a nivelului 4 reparată (+ protecție automată pentru toate ieșirile); stele ascunse în cărămizi invizibile (2–3 pe nivel, +3 ⭐); trambuline; 4 niveluri noi și mai grele (9–12, în versiunea completă, ca toate nivelurile după 2); `pqrooms.cjs`, `pqreach.cjs` (toate cele 12 niveluri se pot termina), `pqplay.cjs`.
- ✅ Versiunea gratuită (aprobată de Hory 29.12): primul episod din fiecare serie de benzi desenate gratuit (ep1, ep5); Pufi nivelurile 1–3 gratuite; RoboPufi: zonele Circuite/Mecanisme/Senzori se pot deschide, primul nivel din fiecare joc e gratuit, la Culori „Eprubetele” gratuite; steaguri „Ușor” gratuit, „Toate țările” în versiunea completă.
- ✅ „🎁 Azi gratis”: în fiecare zi un joc din versiunea completă se joacă gratuit (listă `POOL` în `late_lock.html`, același joc toată ziua, insignă pe card).
- ✅ Ecranul de cumpărare pentru părinți: lista „Ce primește copilul” (12 limbi); butoanele „Deblochează tot / Restaurează” erau în engleză pentru ro/de/en — reparat (`__ntT`).
- ✅ Raportul părinților: secțiunea „🔒 A încercat din versiunea completă” (câte încercări, ce jocuri, doar local) + explicația „Azi gratis”. Test: `paywall2.cjs`.
- ✅ Voce (task 17, Codex PR #27): aplicația acceptă pronunții IPA (`speak.caps`) și ridică volumul vocilor simple ale altor limbi. Jocul trimite IPA pentru „Paris” și „pion” (toate formele) și păstrează textul neschimbat, deci evidențierea rămâne exactă; pe aplicațiile vechi rămâne „Pa-ris” / „pi-on”. Test: `ipa.cjs`. De verificat pe iPad: „din Paris”, „pionul”, volumul la Turnul Eiffel și la fotbaliștii japonezi.
- ✅ Consum de energie (30.12, după raportul Codex despre încălzirea pe iPhone 16): `src/late_perf.html` — doar scena vizibilă desenează (scenele acoperite își pun animațiile pe pauză, detectat cu `elementFromPoint`), pauză totală în fundal, mod economic după 6 s fără atingere pe hartă / insulă / hub Robo / hărțile din lumi (respirații 2,6 s la ~9 s), `AudioContext`-urile inactive se suspendă după 6 s. Decorurile (hartă, insulă, Robo, Ceas, Arena, Ghid) în pași de 0,1 s aliniați; fără `mix-blend-mode` pe portaluri. Acvariu: scrieri SVG doar la schimbare, ~25 cadre/s în repaus, bule fără SMIL. Pescuit: peștii înoată cu `transform`. Pufi: bucla oprită în meniu și pe ecranul de final. Test permanent: `src/tests/performance.cjs --check`. Verificare WebKit / dispozitive reale: `tasks/18-verificare-consum-ios.md` (Codex).
- ✅ Task 18 (Codex PR #29): iPhone 16 real — stare termică normală tot timpul, Pufi 57 FPS, ~13%/oră în joc. Rezolvate punctele web rămase: W1 muzica oprită nu mai creează/repornește contextul audio (se suspendă după estompare); W2 personajele Insulei nu mai pornesc plimbări în modul economic sau când insula e acoperită. De verificat: iPad fizic.
