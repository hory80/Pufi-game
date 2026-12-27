# ROADMAP Pufi — lucru autonom (din 27 decembrie 2026)

Statusuri: ⬜ De făcut · 🔄 În lucru · ✅ Implementat și testat · 🟡 Implementat, necesită verificare suplimentară · 🔴 Blocat

Fluxul de lucru: sursele web sunt în `src/`; build cu `python3 src/build.py`; teste Playwright în `src/tests/`. `ios/` aparține lui Codex: pentru el se scriu sarcini în `tasks/`. Fără publicare în App Store Connect.

| # | Sarcină | Status | Note |
|---|---|---|---|
| 1 | Turul interactiv cu Pufi la prima pornire (animații, voce, sari peste, reluare) | 🔄 | `src/late_tour.html`; reluarea din meniul Părinți se face la pasul 3 |
| 2 | 💡 pulsează după ~12 s fără atingere într-un joc (fără răspuns automat) | ✅ | `src/late_tour.html`; test `tour.cjs` |
| 3 | Raportul săptămânii pentru părinți (progres, rezultate, timp, dificultăți, recomandări; doar local) | ⬜ | |
| 4 | Limita zilnică opțională de timp (doar părinții, oprită implicit) | ⬜ | |
| 5 | Problema zilei la șah devine gratuită (restul regulilor comerciale neschimbate) | ⬜ | aprobat de Hory pe 27.12.2026 |
| 6 | Hărți interactive ale stațiilor în fiecare lume (trasee, progres, recompense, animații) | ⬜ | |
| 7 | Muzică ambientală originală per lume (oprire, volum, coborâre în timpul vocii) | ⬜ | |
| 8 | Verificarea listelor de cuvinte (accent pe hu, pl, uk, ru); marcaj pentru vorbitor nativ | ⬜ | |
| 9 | Materiale App Store actualizate, 12 limbi (task pentru Codex cu scenele) | ⬜ | |
| 10 | Verificare generală copil + părinte; teste finale (regresie, rotații, navigare rapidă, apăsări aleatorii, limbi, progres, gratuit/plătit) | ⬜ | |

## Jurnal

- 27.12 — Turul: overlay cu Pufi, două pași (bun venit, insula luminată cu mâna care arată), voce în 12 limbi, „Sari peste”; se arată o singură dată (`pufi_tour1`). 💡: clasa `idle-help` pe butoanele 💡 vizibile după 12 s, dispare la prima atingere.
- Observație test: Chromium headless pierde uneori la reîncărcare ultimele scrieri în localStorage pentru `file://` (se pierd și alte chei, nu doar turul). Nu e o eroare a jocului.
