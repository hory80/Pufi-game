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
| 9 | Materiale App Store actualizate, 12 limbi (task pentru Codex cu scenele) | ✅ | `tasks/12-app-store-materiale.md`: 9 scene, texte pe capturi și „Ce e nou” în 12 limbi, scenariul filmului, actualizarea politicii de confidențialitate; execuția o face Codex |
| 10 | Verificare generală copil + părinte; teste finale (regresie, rotații, navigare rapidă, apăsări aleatorii, limbi, progres, gratuit/plătit) | 🔄 | |

## Jurnal

- 27.12 — Raportul și limita: `late_report.html` (statistica se bazează pe sunetele corect/greșit și pe nivelurile terminate, deci e aproximativă la jocurile care folosesc alte semnale). Problema zilei gratuită. Hărțile stațiilor.

- 27.12 — Turul: overlay cu Pufi, două pași (bun venit, insula luminată cu mâna care arată), voce în 12 limbi, „Sari peste”; se arată o singură dată (`pufi_tour1`). 💡: clasa `idle-help` pe butoanele 💡 vizibile după 12 s, dispare la prima atingere.
- Observație test: Chromium headless pierde uneori la reîncărcare ultimele scrieri în localStorage pentru `file://` (se pierd și alte chei, nu doar turul). Nu e o eroare a jocului.
