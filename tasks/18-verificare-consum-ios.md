# Task 18 · Verificarea consumului de energie (iOS)

## Context

Pufi 1.1 (build 6) încălzea repede iPhone 16. Măsurătorile tale anterioare au arătat că harta rula până la 116 animații simultane, inclusiv sub jocuri, și că acvariul, pescuitul și meniul lui Pufi desenau continuu.

Claude a optimizat jocul web în `src/` (commitul de pe `main` care adaugă `src/late_perf.html`). Pe scurt:

- **O singură scenă vizibilă desenează.** Orice scenă acoperită complet (harta sub un joc, pescuitul sub acvariu, meniurile sub alte ecrane) își pune animațiile pe pauză. Detectarea se face după ce se vede efectiv (`elementFromPoint`), nu după atributul `hidden`. Când aplicația trece în fundal, toate animațiile se opresc.
- **Mod economic.** Harta, Insula lui Pufi, harta RoboPufi și hărțile cu stații din lumi intră în modul economic după ~6 s fără atingere. Decorurile rulează atunci în „respirații” de ~2,6 s la ~9 s. Prima atingere le reactivează imediat, fără să consume atingerea.
- **Decoruri la 10 cadre/s.** Animațiile decorative (valuri, sclipiri, nori, plutirea insulelor, zăpada, bărcuța etc.) merg în pași de 0,1 s, aliniați. SVG-ul mare se redesenează de câteva ori mai rar. Animațiile de joc (Pufi, mecanismele din RoboPufi, peștii de prins) au rămas fluide.
- **Lumina portalurilor.** S-a scos `mix-blend-mode:screen` de pe luminile portalurilor.
- **Acvariu:**
  - scrie în SVG doar valorile schimbate (de la ~2.000 la ~440 de scrieri/s cu 12 pești);
  - mișcarea liniștită rulează la ~25 cadre/s, cu viteza calculată din timpul real;
  - rulează la 60 cadre/s când cade mâncare sau copilul se joacă cu degetul;
  - bulele nu mai folosesc animații SMIL separate.
- **Pescuit.** Peștii înoată cu `transform`, nu cu `left`, deci nu se mai recalculează pagina la fiecare cadru.
- **Pufi.** Bucla de desen se oprește în meniul nivelurilor și pe ecranul de final, după efecte. Pornește doar când nivelul e activ.
- **Sunete Web Audio.** Fiecare `AudioContext` inactiv se suspendă după ~6 s de liniște și se reia automat la următorul sunet. Muzica în buclă nu e atinsă.

Rezultate în Chromium headless (CPU cumulat al proceselor browserului, iPad 1180×820):

| Scenă | Înainte | După |
|---|---:|---:|
| Harta activă | ~80% | ~18% |
| Harta după 10 s de repaus | ~80% | ~1% |
| Harta → portal → Citește | ~28% | ~3% |
| Pescuit | ~90% | ~26% |
| Pescuit → Acvariu (12 pești) | ~125% | ~26% |
| Meniul nivelurilor Pufi | ~96% | ~8% |
| Hub RoboPufi | ~59% | ~18% |

Chromium desenează pe procesor, deci cifrele servesc doar la comparație. Trebuie confirmate în WebKit și pe dispozitive reale.

## Ce trebuie făcut

Nu modifica nimic în afara `ios/` (vezi `AGENTS.md`). Dacă găsești probleme în jocul web, descrie-le în raport cu scena, cifrele și pașii de reproducere.

1. **Actualizează proiectul.** `git checkout main && git pull`, apoi creează branch-ul `ios/verificare-consum`.
2. **Sincronizează jocul web.** Rulează build-ul normal (`ios/sync_web.sh` copiază jocul). Verifică faptul că `WebContent/index.html` din aplicație e identic cu `index.html` de pe `main`.
3. **Repetă măsurătorile în WKWebView**, cu aceleași scene ca în studiul tău anterior:
   - harta la pornire și după 10 s fără atingere;
   - harta → portal → Citește;
   - harta → Matematică;
   - harta → Insula lui Pufi;
   - Pescuit, apoi Pescuit → Acvariu cu 12 pești, apoi înapoi la Pescuit;
   - meniul nivelurilor Pufi, un nivel în desfășurare, apoi revenirea la hartă;
   - hub-ul RoboPufi și un joc de mecanisme (de exemplu Roțile dințate);
   - deschiderea și închiderea fiecărei lumi de 10 ori, plus rotiri repetate ale ecranului.

   Folosește aceeași metodă de măsurare, CPU cumulat al aplicației și al proceselor WebKit. Notează și numărul de animații active (`document.getAnimations().filter(a => a.playState === 'running').length` prin Web Inspector).
4. **Compară cu versiunea 1.1 (build 6)**, cu aceleași scene, același simulator și aceeași durată. Dă tabelul „înainte / după” pentru fiecare scenă.
5. **Verifică pe dispozitive reale**, pe iPhone (ideal iPhone 16) și pe iPad:
   - Dispozitivul trebuie să fie răcit (lăsat în repaus cel puțin 15 minute) și deconectat de la încărcător. Luminozitatea fixă la ~50%, sunetul fix.
   - Măsoară cu Instruments (Energy Log / Power Profiler, Time Profiler, Core Animation FPS):
     - 10 minute de joc obișnuit, adică hartă, Citește, Pescuit, Acvariu, Pufi și RoboPufi;
     - 5 minute cu harta lăsată în repaus.
   - Notează:
     - starea termică iOS (`ProcessInfo.thermalState`) la început și la final;
     - procentul de baterie consumat;
     - consumul energetic mediu (Energy Impact);
     - FPS-ul în timpul jocului Pufi.
   - Confirmă că nu există degradări vizibile:
     - harta trebuie să rămână vie;
     - în respirații, decorurile se mișcă;
     - la atingere, totul revine imediat;
     - jocul Pufi rămâne fluid;
     - în Pescuit, peștii înoată pe toată lățimea mării;
     - în acvariu, peștii și bulele se mișcă natural.
6. **Investighează separat componentele native**, dacă mai există consum excesiv după optimizările web:
   - **Audio:** `AVAudioSession` rămâne activă inutil? Categoria `.playAndRecord` rămâne pornită după ce microfonul nu mai e folosit?
   - **Vocea:** `AVSpeechSynthesizer` și `CompactSpeechPlayer` din task-ul 17 — rămân procese sau buffere active după vorbire?
   - **Microfonul și recunoașterea vocală:** `SFSpeechRecognizer` / `AVAudioEngine` se opresc complet după citire? Verifică tap-urile instalate pe `inputNode`.
   - **WKWebView:** consumul în fundal, după `applicationDidEnterBackground`.
   - **Temporizatoare sau observatori Swift** care rulează continuu.

   Repară în `ios/` doar problemele clare de consum, fără să schimbi contractul `window.native`. Adaugă teste unde se poate.
7. **Livrează.**
   - Build pe iPad și iPhone (simulator), cu testele existente trecute.
   - Commit, `git pull --rebase origin main`, push și PR spre `main`, fără merge.
   - Raportul în română, în secțiunea de mai jos:
     - tabelul înainte/după în simulator;
     - rezultatele pe dispozitive reale;
     - problemele native găsite și reparate;
     - ce rămâne de făcut în jocul web, dacă e cazul.

## Raport Codex

_(de completat)_
