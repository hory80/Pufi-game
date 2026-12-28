# Task 12 — Materiale App Store noi (capturi, film de prezentare, texte) în 12 limbi

Pufi s-a schimbat mult după capturile din noiembrie:
- ecranul de start e Arhipelagul lui Pufi, cu portaluri;
- lumile au hărți cu stații;
- șahul are lecții noi, centuri și Problema zilei;
- există raportul pentru părinți, turul cu Pufi și muzica.

Materialele din App Store trebuie refăcute. Tu (Codex) faci capturile și filmul **din aplicația reală**, nu machete. **Nu încărca nimic în App Store Connect**: Hory le încarcă manual.

**Nu modifica `index.html` sau `src/`.** Dacă o scenă nu se poate obține fără o schimbare în joc, descrie problema în raport pentru Claude.

## Pregătire

1. `git checkout main && git pull`, apoi creează branch-ul `ios/app-store-media-2`.
2. Uneltele de captură existente sunt în PR #8 (`ios/app-store-media`, neunit): `ios/tools/app_store_capture.py`, `AppStoreCaptureTests.swift` și normalizarea PNG. Adu-le în branch-ul nou (cherry-pick sau copiere) și adaptează-le la ecranele noi. Nu reintroduce nimic din PR #15 (deblocarea prin 9 apăsări).
3. **Progresul demonstrativ** e doar pentru capturi, pe simulator, setat înaintea fiecărei capturi prin `localStorage` în WebView (de exemplu din testul de captură). Nu se livrează în aplicație. Ce setezi:
   - **`pufi_tour1 = "1"`:** turul să nu apară, cu excepția scenei 2;
   - **`mw_data`:** câteva jocuri începute, ca drumul de la Matematică să fie aurit parțial;
   - **`ch_lv`** și **`cg_data`:** centura de șah „Cal”;
   - **`pufi_stats`:** o săptămână de joc, pentru raportul părinților. Exemplu de format în `src/tests/report.cjs`;
   - **acces:** versiune completă (accesul cumpărat în StoreKit-ul local de test), ca să nu apară lacăte.
4. Dispozitive:
   - **iPhone 6,9″** (iPhone 18 Pro Max): 1320 × 2868, portret;
   - **iPad 13″** (iPad Pro M5): 2064 × 2752, portret.
   
   Fă și 2–3 capturi în peisaj pe iPad pentru scenele 1, 3 și 5, dacă arată mai bine. Hory alege.
5. Limbile: ro, de, en, fr, es, it, pt-BR, nl, pl, uk, ru, hu. Schimbi limba jocului din selectorul de pe ecranul de start (sau `window.__switchLang`) și localizarea sistemului simulatorului.

## Scenele (capturi)

| # | Scena | Cum ajungi | Ce trebuie să se vadă |
|---|---|---|---|
| 1 | **Arhipelagul** | pornire | cele 9 insule, bărcuța lui Pufi, cadoul misiunii zilei pe o insulă; ziua (ora simulatorului între 10 și 16) |
| 2 | **Turul cu Pufi** | șterge `pufi_tour1`, atinge ecranul, „Mai departe” | Pufi cu bula „Atinge o insulă…”, insula Matematică luminată și mâna care arată |
| 3 | **Harta Matematicii** | atinge insula Matematică | fundalul lumii, stațiile pe drumul aurit, un cufăr care strălucește, Pufi lângă stația curentă |
| 4 | **Citește** | Citește → „Pescuiește litere” sau „Trenulețul silabelor” | jocul în desfășurare, cu litere sau silabe mari |
| 5 | **Șah** | Șah → meniul cu centura „Cal”, sau o partidă cu săgeata verde de la „Sfat” | centura sau săgeata pe tablă |
| 6 | **Timpul** | Timpul → „Ceasul cu cuc” nivelul 3 → 💡 | acele-fantomă pe cadran |
| 7 | **Lumea** | Lumea → un răspuns corect → monumentele țării | harta cu țara și cardurile monumentelor (de exemplu Japonia sau Franța) |
| 8 | **Ecranul de victorie** | termină un nivel la Matematică | Pufi bucuros, 3 stele, confetti (captura la ~1,6 s după final) |
| 9 | **Pentru părinți** | ⚙️ → „Raportul săptămânii” deschis | rezumatul, barele pe zile și lumi, recomandările |

Ordinea în App Store: 1, 3, 4, 5, 6, 7, 8, 9, 2 (Hory poate schimba).

## Textele de pe capturi

Un rând scurt deasupra capturii, cu stilul din PR #8 (fundal colorat, fontul rotunjit al jocului). Dacă PR #8 nu avea texte, adaugă-le cu aceeași unealtă de normalizare.

| # | ro | en | de | fr |
|---|---|---|---|---|
| 1 | 9 lumi magice de explorat | 9 magical worlds to explore | 9 magische Welten entdecken | 9 mondes magiques à explorer |
| 2 | Pufi îi arată copilului drumul | Pufi shows the way | Pufi zeigt den Weg | Pufi montre le chemin |
| 3 | Matematică prin joacă | Math through play | Mathe spielerisch lernen | Les maths en s’amusant |
| 4 | Citește literă cu literă | Reading, letter by letter | Lesen, Buchstabe für Buchstabe | Lire, lettre après lettre |
| 5 | Școală de șah cu centuri | Chess school with belts | Schachschule mit Gürteln | École d’échecs avec ceintures |
| 6 | Ceasul și timpul, pas cu pas | Telling time, step by step | Die Uhr lernen, Schritt für Schritt | Lire l’heure, pas à pas |
| 7 | Steaguri, țări și monumente | Flags, countries and landmarks | Flaggen, Länder und Wahrzeichen | Drapeaux, pays et monuments |
| 8 | Fiecare reușită e o sărbătoare | Every success is a celebration | Jeder Erfolg wird gefeiert | Chaque réussite est une fête |
| 9 | Raport pentru părinți. Fără reclame. | Parent report. No ads. | Elternbericht. Keine Werbung. | Rapport parents. Sans publicité. |

| # | es | it | pt-BR | nl |
|---|---|---|---|---|
| 1 | 9 mundos mágicos para explorar | 9 mondi magici da esplorare | 9 mundos mágicos para explorar | 9 magische werelden om te ontdekken |
| 2 | Pufi enseña el camino | Pufi mostra la strada | Pufi mostra o caminho | Pufi wijst de weg |
| 3 | Matemáticas jugando | La matematica giocando | Matemática brincando | Rekenen met spelletjes |
| 4 | Leer, letra a letra | Leggere, lettera per lettera | Ler, letra por letra | Lezen, letter voor letter |
| 5 | Escuela de ajedrez con cinturones | Scuola di scacchi con cinture | Escola de xadrez com faixas | Schaakschool met banden |
| 6 | La hora, paso a paso | L’orologio, passo dopo passo | As horas, passo a passo | Klokkijken, stap voor stap |
| 7 | Banderas, países y monumentos | Bandiere, paesi e monumenti | Bandeiras, países e monumentos | Vlaggen, landen en bezienswaardigheden |
| 8 | Cada logro es una fiesta | Ogni successo è una festa | Cada conquista é uma festa | Elk succes is een feestje |
| 9 | Informe para padres. Sin anuncios. | Rapporto per i genitori. Niente pubblicità. | Relatório para os pais. Sem anúncios. | Ouderrapport. Geen reclame. |

| # | pl | uk | ru | hu |
|---|---|---|---|---|
| 1 | 9 magicznych światów do odkrycia | 9 чарівних світів для відкриттів | 9 волшебных миров для открытий | 9 varázslatos világ felfedezésre |
| 2 | Pufi pokazuje drogę | Пуфі показує дорогу | Пуфи показывает дорогу | Pufi mutatja az utat |
| 3 | Matematyka przez zabawę | Математика граючись | Математика в игре | Matek játékosan |
| 4 | Czytanie litera po literze | Читання літера за літерою | Чтение буква за буквой | Olvasás betűről betűre |
| 5 | Szkoła szachów z pasami | Шахова школа з поясами | Шахматная школа с поясами | Sakkiskola övekkel |
| 6 | Zegar krok po kroku | Годинник крок за кроком | Часы шаг за шагом | Az óra lépésről lépésre |
| 7 | Flagi, kraje i zabytki | Прапори, країни та пам’ятки | Флаги, страны и достопримечательности | Zászlók, országok és látnivalók |
| 8 | Każdy sukces to święto | Кожен успіх — це свято | Каждый успех — это праздник | Minden siker ünnep |
| 9 | Raport dla rodziców. Bez reklam. | Звіт для батьків. Без реклами. | Отчёт для родителей. Без рекламы. | Szülői jelentés. Reklám nélkül. |

## Filmul de prezentare (App Preview)

- **Format:** 15–30 s, portret, înregistrat din simulator (`xcrun simctl io booted recordVideo`), pe iPhone 6,9″ și pe iPad 13″. Cerințele Apple de rezoluție și durată le verifici în documentație.
- **Limbi:** **en** și **ro** obligatoriu; restul dacă timpul permite.
- **Scenariu:**
  1. Arhipelagul (2 s).
  2. Atingerea insulei Matematică: bărcuța navighează, se deschide vârtejul portalului (2 s).
  3. Harta Matematicii (2 s).
  4. Un joc scurt cu 2–3 răspunsuri corecte (6 s).
  5. Ecranul de victorie (3 s).
  6. Înapoi, insula Șah și o mutare cu săgeata verde (5 s).
  7. Citește, cu silabele trenulețului (4 s).
  8. Final pe arhipelag (2 s).
- **Sunet:** vocea și muzica jocului, fără muzică adăugată din afară.

## Textul „Ce e nou” (versiunea următoare)

- **ro:** Pufi are acum un arhipelag cu 9 insule magice și portaluri spre fiecare lume. Lumile au hărți cu stații și cufere cu comori, iar Pufi îi arată copilului drumul la prima pornire. Șah: lecții noi, centuri și Problema zilei, gratuită. Pentru părinți: raportul săptămânii și o limită zilnică opțională. Plus muzică pentru fiecare lume, ajutor în toate jocurile și voci mai expresive.
- **en:** Pufi now has an archipelago of 9 magical islands, with a portal to every world. Worlds have station maps and treasure chests, and Pufi shows the way on the first launch. Chess: new lessons, belts and a free Puzzle of the Day. For parents: a weekly report and an optional daily time limit. Plus music for every world, help in every game and more expressive voices.
- **de:** Pufi hat jetzt ein Archipel mit 9 magischen Inseln und einem Portal zu jeder Welt. Die Welten haben Stationskarten und Schatztruhen, und beim ersten Start zeigt Pufi den Weg. Schach: neue Lektionen, Gürtel und ein kostenloses Rätsel des Tages. Für Eltern: ein Wochenbericht und ein optionales Tageslimit. Dazu Musik für jede Welt, Hilfe in jedem Spiel und ausdrucksvollere Stimmen.
- **fr:** Pufi a maintenant un archipel de 9 îles magiques, avec un portail vers chaque monde. Les mondes ont des cartes à étapes et des coffres au trésor, et Pufi montre le chemin au premier lancement. Échecs : nouvelles leçons, ceintures et un Problème du jour gratuit. Pour les parents : un rapport hebdomadaire et une limite quotidienne facultative. Et aussi de la musique pour chaque monde, de l’aide dans chaque jeu et des voix plus expressives.
- **es:** Pufi tiene ahora un archipiélago de 9 islas mágicas, con un portal a cada mundo. Los mundos tienen mapas con paradas y cofres del tesoro, y Pufi enseña el camino la primera vez. Ajedrez: nuevas lecciones, cinturones y un Problema del día gratis. Para los padres: un informe semanal y un límite diario opcional. Además, música para cada mundo, ayuda en todos los juegos y voces más expresivas.
- **it:** Pufi ha ora un arcipelago di 9 isole magiche, con un portale verso ogni mondo. I mondi hanno mappe a tappe e forzieri del tesoro, e Pufi mostra la strada al primo avvio. Scacchi: nuove lezioni, cinture e un Problema del giorno gratuito. Per i genitori: un rapporto settimanale e un limite giornaliero facoltativo. In più musica per ogni mondo, aiuto in ogni gioco e voci più espressive.
- **pt-BR:** O Pufi agora tem um arquipélago com 9 ilhas mágicas e um portal para cada mundo. Os mundos têm mapas com paradas e baús do tesouro, e o Pufi mostra o caminho na primeira vez. Xadrez: novas lições, faixas e um Problema do dia grátis. Para os pais: um relatório semanal e um limite diário opcional. E ainda música para cada mundo, ajuda em todos os jogos e vozes mais expressivas.
- **nl:** Pufi heeft nu een archipel van 9 magische eilanden, met een poort naar elke wereld. De werelden hebben kaarten met haltes en schatkisten, en Pufi wijst de weg bij de eerste start. Schaken: nieuwe lessen, banden en een gratis Puzzel van de dag. Voor ouders: een weekrapport en een optionele daglimiet. Plus muziek voor elke wereld, hulp in elk spel en expressievere stemmen.
- **pl:** Pufi ma teraz archipelag 9 magicznych wysp z portalem do każdego świata. Światy mają mapy z przystankami i skrzynie ze skarbami, a przy pierwszym uruchomieniu Pufi pokazuje drogę. Szachy: nowe lekcje, pasy i darmowe Zadanie dnia. Dla rodziców: raport tygodniowy i opcjonalny dzienny limit czasu. Do tego muzyka w każdym świecie, pomoc w każdej grze i bardziej wyraziste głosy.
- **uk:** У Пуфі тепер архіпелаг із 9 чарівних островів і портал до кожного світу. Світи мають мапи з зупинками та скрині зі скарбами, а під час першого запуску Пуфі показує дорогу. Шахи: нові уроки, пояси й безкоштовна Задача дня. Для батьків: тижневий звіт і необов’язковий щоденний ліміт часу. А ще музика для кожного світу, допомога в кожній грі та виразніші голоси.
- **ru:** У Пуфи теперь архипелаг из 9 волшебных островов и портал в каждый мир. В мирах есть карты с остановками и сундуки с сокровищами, а при первом запуске Пуфи показывает дорогу. Шахматы: новые уроки, пояса и бесплатная Задача дня. Для родителей: недельный отчёт и необязательный дневной лимит времени. А ещё музыка для каждого мира, помощь в каждой игре и более выразительные голоса.
- **hu:** Pufinak most egy 9 varázslatos szigetből álló szigetvilága van, minden világba vezető kapuval. A világokban állomásos térképek és kincsesládák vannak, és első indításkor Pufi mutatja az utat. Sakk: új leckék, övek és ingyenes Napi feladvány. A szülőknek: heti jelentés és választható napi időkorlát. Ezen felül zene minden világhoz, segítség minden játékban és kifejezőbb hangok.

## Politica de confidențialitate (obligatoriu înainte de trimitere)

`ios/store/privacy/index.html` trebuie să menționeze, în engleză și română, noile date care rămân **doar local, în WebView**:
- **`pufi_stats`:** statistica de joc pentru raportul părinților (timp pe zi, răspunsuri corecte/greșite și niveluri, pe lume și joc; ultimele 40 de zile);
- **`pufi_limit`** și **`pufi_limit_extra`:** limita zilnică;
- **`pufi_music`:** muzica;
- **`pufi_tour1`:** turul văzut;
- **`wm_chest`:** cuferele deschise.

Nimic nu se trimite. Declarațiile App Privacy rămân „Data Not Collected”, dacă buildul nu adaugă altceva. Verifică.

## Raport

### Materiale pentru încărcare manuală

Am folosit jocul din `ddfccc5` pe simulatoarele iPhone 18 Pro Max și iPad Pro 13″ (M5). Sunt prezente toate cele nouă scene în fiecare dintre cele 12 limbi, pe ambele dispozitive. Cele trei variante peisaj de pe iPad sunt în română.

[Inventarul complet](../ios/AppStoreMedia/2026-12/manifest.csv) enumeră fișierele, rezoluțiile, numărul de octeți și amprentele SHA-256. [Ghidul de reproducere](../ios/AppStoreMedia/2026-12/README.md) descrie uneltele și convențiile de numire. În directorul local `ios/AppStoreMedia/2026-12/`, `upload/` conține exporturile finale, iar `originals/` păstrează cadrele originale și înregistrările de lucru. Fișierele mari rămân pe Mac. În PR intră planșele, inventarul, textele, instrumentele de captură și politica actualizată.

| Material | Număr | Rezoluție / format |
|---|---:|---|
| iPhone 6,9″, portret | 108 | 1320 × 2868, PNG RGB |
| iPad 13″, portret | 108 | 2064 × 2752, PNG RGB |
| iPad, peisaj, RO | 3 | 2752 × 2064, PNG RGB |
| App Preview iPhone | 2 | 886 × 1920, RO 27,90 s, EN 28,21 s |
| App Preview iPad | 2 | 1200 × 1600, RO 28,30 s, EN 28,53 s |
| Planșe de control | 12 | 2100 × 1780, respectiv 2100 × 2290 pentru RO |
| [Titluri](../ios/AppStoreMedia/2026-12/captions.json) și [„Ce e nou”](../ios/AppStoreMedia/2026-12/whats-new/) | 108 și 12 | Textele originale din acest task, UTF-8 |

### Planșe de control

Fiecare scenă apare în pereche, cu iPhone în stânga și iPad în dreapta. Ordinea din export este Arhipelag, Matematică, Citește, Șah, Timpul, Lumea, Victorie, Părinți, Tur. Pe planșa RO, ultima linie arată Arhipelagul, Matematica și Șahul în peisaj.

[Română](../ios/AppStoreMedia/2026-12/review/ro.png) · [Deutsch](../ios/AppStoreMedia/2026-12/review/de.png) · [English](../ios/AppStoreMedia/2026-12/review/en.png) · [Français](../ios/AppStoreMedia/2026-12/review/fr.png) · [Español](../ios/AppStoreMedia/2026-12/review/es.png) · [Italiano](../ios/AppStoreMedia/2026-12/review/it.png) · [Português (Brasil)](../ios/AppStoreMedia/2026-12/review/pt-BR.png) · [Nederlands](../ios/AppStoreMedia/2026-12/review/nl.png) · [Polski](../ios/AppStoreMedia/2026-12/review/pl.png) · [Українська](../ios/AppStoreMedia/2026-12/review/uk.png) · [Русский](../ios/AppStoreMedia/2026-12/review/ru.png) · [Magyar](../ios/AppStoreMedia/2026-12/review/hu.png)

### Captură și verificări

- Am sincronizat jocul cu `ios/sync_web.sh`, am verificat că pagina inclusă în aplicație este identică cu cea din repo și am compilat și rulat aplicația pe ambele simulatoare. Am adaptat uneltele din PR #8. Sesiunea de captură este disponibilă numai în ținta de teste, pe simulator, cu activare explicită și achiziția `unlock_all` verificată în StoreKit Test.
- Testul configurează limba jocului, limba și regiunea procesului pe simulator și progresul demonstrativ. Pentru raport am folosit șapte zile fictive și am simulat confirmarea adultului doar la deschiderea meniului în test. Aplicația livrată nu primește date demonstrative sau metode noi de acces.
- Capturile provin din interfața jocului. Pentru animația scurtă de victorie am folosit și captura directă a ferestrei iOS în XCTest, după șase răspunsuri corecte, pentru a evita întârzierea comenzii de captură. Am verificat prezența cadrului cu cele trei stele. Exporturile păstrează proporțiile, cu titlul pe un rând deasupra. Pentru ucraineană și rusă am utilizat fontul rotunjit al sistemului pentru caracterele chirilice.
- Am filmat în portret cu `simctl io recordVideo`. Montajul arată cele două adunări de la finalul nivelului, victoria, o mutare cu săgeata verde, trenulețul și revenirea pe arhipelag. Înregistrarea simulatorului nu avea pistă audio. Am sincronizat sunetele și muzica din Web Audio cu replicile cerute de joc, redate prin sintetizatorul nativ cu vocea, tonul și ritmul aplicației. Nu am folosit microfonul sau muzică externă. Filmele sunt în EN și RO, H.264 la 30 fps, cu AAC stereo la 48 kHz.
- Pentru Claude, la intrarea în „Citește” am observat că harta `#rd-menu.wm-on` poate rămâne vizibilă peste activitate dacă se termină inițializarea hărții înainte de selectarea jocului. Am deschis activitatea imediat la intrare și am verificat vizual rezultatul. Pentru „Lumea” am ales Japonia cu cele trei fotografii disponibile. Jocul afișează o pictogramă pentru Louvre deoarece `foto/FR-2.jpg` lipsește. Nu am modificat jocul, fișierele din `src/` sau activele lui.

- Jurnalele WebKit conțin și avertismente de decodare WebP. Nu am identificat fișierul care le provoacă. Am verificat vizual scenele selectate, inclusiv cele trei fotografii ale Japoniei. Verificările automate au acoperit rezoluțiile, transparența, unicitatea și prezența cadrelor de victorie, apoi durata, imaginea și sunetul filmelor. Inventarul conține 466 de fișiere, dintre care 223 sunt destinate încărcării.

### Confidențialitate

Am actualizat [politica EN și RO](../ios/store/privacy/index.html) pentru raport, limita zilnică și prelungiri, muzică, tur și cufere. Raportul arată șapte zile și păstrează cel mult 40 de zile înregistrate. Am verificat stocarea din WebView și copia locală din preferințele aplicației (`pufi.localStorage.snapshot`). Aceste funcții nu transmit datele către dezvoltator sau servicii externe. Ele nu schimbă încadrarea „Data Not Collected” pentru aceste date. Recunoașterea vocală rămâne descrisă separat, inclusiv posibilitatea procesării de către Apple.

Verificările sunt locale. Nu am încărcat materiale în App Store Connect și nu am publicat politica.
