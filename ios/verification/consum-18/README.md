# Pufi · Verificarea consumului pe iOS · Task 18

30 decembrie 2026 · Codex · `ios/verificare-consum` → `main`

**Rezultat.** Pe ambele simulatoare, toate cele 15 scene măsurate au folosit mai puțin CPU decât în buildul 6. Am confirmat în WKWebView că harta se oprește sub jocuri, iar Pescuitul se oprește sub Acvariu. În versiunea web mai sunt de urmărit muzica dezactivată și deplasările de pe Insulă. În aplicația livrată nu am schimbat codul. PR-ul adaugă teste și rezultatele verificării.

## Versiuni și metodă

- Referință 1.1 (6), jocul corespunzător reviziei `3d4b7fe8bfd026d8515a42f219d6f9f142d81f86`, SHA-256 `4e661d3346daa24675b4a28404d0c9bd9bee29e800c2dd0c9f3fe509b9fafd35`.
- Optimizarea web a lui Claude, `b541ffbb90669ef020ba1441f989d0d70e75827b`, SHA-256 `13057f960972f15007ca8104a18ead1d00814fba8e112672d4d73803db601155`. Codul nativ este același între revizii. Am rulat sincronizarea și am comparat octet cu octet fișierul din pachetul compilat cu `index.html` de pe main. Xcode 27.0, proiectul local indica 1.1 (6). Nu am schimbat numerotarea.
- Am repetat ambele versiuni în aplicația Debug din simulator, cu WKWebView, StoreKit local, română, progres demonstrativ, noapte pe hartă, voce și muzică oprite, 12 pești în bazinul principal. În prima investigație erau 116 animații pe harta de zi. Aici sunt 135 în ambele versiuni. Tabelul compară numai probele noi între ele.
- iPhone 18 Pro Max, 440 × 956 puncte și iPad Pro 13″ M5, 1032 × 1376, portret. Aceleași dispozitive simulate, aceleași scene și aceleași durate înainte și după. Am folosit sesiunea opțională `AppStoreCaptureTests` pentru a comanda jocul și a interoga pagina din WKWebView.
- Fiecare valoare CPU este mediana a trei ferestre consecutive de câte 1,55 s, cu două ferestre de câte 1,45 s la repaus și două de câte 1,05 s la reluarea decorurilor. Am însumat diferențele de timp CPU din `ps` pentru PufiStars, WebContent, procesul GPU și Networking ale simulatorului, raportate la timpul real. 100% reprezintă un nucleu al Mac-ului. Acest indicator nu măsoară temperatura, încărcarea hardware a GPU-ului sau autonomia. Ferestrele sunt scurte, iar alte teste au rulat pe Mac în paralel.
- Animațiile sunt cele returnate la începutul măsurării de `document.getAnimations().filter(a => a.playState === 'running')`. Ele includ tranziții. Canvas și animațiile JavaScript pot lucra și când contorul este zero. La repaus o fereastră poate include începutul reluării decorative.
- [Cele 168 de ferestre de măsurare](simulator.csv) includ procesele separate, suma memoriei rezidente în MiB (poate dubla pagini partajate) și contoarele hărții la început și la final. La fiecare revenire am folosit același traseu de navigare pe ambele versiuni.

## Simulator · înainte → după

| Scenă | iPhone CPU | Animații | iPad CPU | Animații |
|---|---:|---:|---:|---:|
| Hartă activă | 89,1 → 19,1 | 135 → 135 | 94,7 → 36,0 | 135 → 135 |
| Hartă după 10 s | 89,1 → 6,5 | 135 → 0 | 91,4 → 3,5 | 135 → 0 |
| Hartă la reluarea decorurilor | 90,1 → 20,5 | 135 → 135 | 92,2 → 30,8 | 135 → 135 |
| Portal → Citește | 90,6 → 3,2 | 134 → 0 | 90,1 → 3,9 | 134 → 0 |
| Portal → Matematică | 89,0 → 35,9 | 138 → 4 | 90,7 → 34,1 | 138 → 4 |
| Insula activă | 97,8 → 21,7 | 197 → 61 | 103,6 → 33,9 | 197 → 63 |
| Insula după 10 s | 93,8 → 31,3 | 196 → 1 | 104,7 → 6,5 | 196 → 1 |
| Pescuit | 94,4 → 3,8 | 153 → 18 | 105,6 → 3,2 | 153 → 18 |
| Acvariu cu 12 pești | 102,3 → 23,1 | 153 → 0 | 109,0 → 27,3 | 153 → 0 |
| Înapoi la Pescuit | 98,3 → 3,8 | 153 → 18 | 104,3 → 4,5 | 153 → 18 |
| Pufi, alegerea nivelului | 89,0 → 2,5 | 136 → 1 | 98,2 → 3,9 | 136 → 1 |
| Pufi, nivelul 1 | 97,4 → 35,2 | 135 → 0 | 105,4 → 40,6 | 135 → 0 |
| Înapoi la hartă | 83,9 → 29,5 | 135 → 135 | 99,7 → 25,6 | 135 → 135 |
| RoboPufi, meniu | 91,3 → 32,7 | 168 → 33 | 90,4 → 26,8 | 168 → 33 |
| Roți dințate | 92,4 → 40,9 | 140 → 5 | 106,8 → 34,3 | 140 → 5 |

## Ce am verificat în WebKit

1. **Harta și portalurile, verificat.** Am intrat prin portal în Citește și Matematică și am deschis celelalte activități prin comenzile jocului. Harta acoperită avea zero animații active. Într-o probă separată de 24 s, am urmărit o animație la fiecare 250 ms. Prima pauză a venit după 6 s, cu reluări scurte. Prima atingere în pauză a reactivat imediat cele 135 de animații și a permis deschiderea portalului. În simulatorul de iPhone, la trecerea în Configurări au rămas zero animații și la revenire au reapărut 135. În cele două ferestre de 5 s în fundal am măsurat 9,0% și 4,3% CPU cumulat cu sesiunea de test activă.
2. **Pescuit și Acvariu, verificat.** Centrul fiecăruia dintre cei patru pești a parcurs circa două treimi din lățimea mării în 14,4 s, până aproape de ambele margini. Cele 18 animații ale Pescuitului au trecut la zero sub Acvariu și au revenit la închidere. Pe iPhone, în circa 2 s, actualizările atributelor SVG au scăzut de la 2.700 la 1.232, iar cele cu aceeași valoare de la 1.802 la zero. Pe iPad am observat 2.772 → 1.233, respectiv 1.847 → zero. Într-o fereastră suplimentară de 4 s pe iPhone am numărat aproximativ 20 de actualizări ale bazinului pe secundă. Între două capturi din simulator am văzut schimbarea poziției peștilor și bulelor. Nu am evaluat vizual iPad-ul fizic.
3. **Reveniri și rotații, verificat.** Pe fiecare simulator am deschis și închis de câte 10 ori cele nouă destinații (Matematică, Citește, Timpul, Forme, RoboPufi, Șah, Pufi cu nivel, Lumea și Insula). Am alternat orientarea de 12 ori, de șase ori pe Insulă și de șase ori pe hartă. După revenire, niciun alt ecran principal vizibil și nicio eroare JS captată. Au rămas doar două apeluri `requestAnimationFrame` în 3 s pe fiecare simulator. Acesta este un control al buclelor active, fără a demonstra absența tuturor pierderilor de memorie.
4. **Control vizual.** Am inspectat capturi ale hărții, Insulei, Pescuitului, Acvariului, nivelului Pufi și meniului RoboPufi pe iPhone simulat. Nu am văzut un ecran gol sau un joc acoperit de hartă. Fluiditatea percepută în toate activitățile pe dispozitiv real rămâne o verificare umană.

## Probleme web pentru Claude

**W1 · Confirmat, prioritate medie.** Muzica dezactivată își reactivează contextul audio în liniște. În `src/late_music.html`, liniile 69–73, `update()` reia contextul înainte de verificarea `cfg().on`. Un interval îl cheamă la două secunde, iar `pointerdown` îl creează sau îl reia chiar cu preferința oprită. În paralel, `src/late_perf.html`, liniile 65–66, încearcă să îl suspende.

- Reproducere în WKWebView cu muzica oprită. Reîncarcă, atinge o dată harta și observă `window.__music.state()` și `window.__pfAudio()` timp de 24 s. Fără melodie selectată și cu nivel zero, contextul a fost activ la 80 din 96 de citiri. În proba separată cu apelurile urmărite, după prima atingere am văzut cinci cicluri suspendare → reluare din `update()`, inclusiv o reluare după 15 ms. Nu am izolat efectul asupra temperaturii.
- Corecție propusă. Verifică preferința înainte de crearea sau reluarea contextului pentru muzică. La dezactivare păstrează estomparea, oprește sursele și programarea, apoi suspendă contextul dacă opțiunea este încă dezactivată. Verifică revenirea din fundal, reactivarea explicită și faptul că efectele jocului continuă să se audă separat.

**W2 · De optimizat, prioritate redusă.** Pe Insulă în timpul zilei, în `src/late_isl.html` liniile 57, 96, 296–297 și 393, `walk()` mută personajele la fiecare 2,7 s prin tranziții de până la 2,6 s. Pauza CSS din `src/late_perf.html` nu oprește tranzițiile. Pe iPhone simulat, cu ora de joc fixată la 12, am văzut una sau două tranziții active chiar în modul economic. În altă probă de noapte, fără deplasări, ferestrele liniștite au coborât la 2,7–5,1%, iar reluările au ajuns la 32,5%. Scenariile diferă și nu izolează contribuția fiecărui efect. Merită o comparație cu și fără deplasări, la aceeași oră, apoi suspendarea pornirii plimbărilor decorative în faza de repaus dacă se confirmă beneficiul. Păstrați atingerea și plasarea obiectelor.

## Partea nativă

- `SpeechService` configurează și activează sesiunea de redare la inițializare, inclusiv când vocea este oprită. Xcode semnalează activarea sincronă pe firul principal. Nu am identificat un consum susținut imputabil acelei activări. O dezactivare generală ar trebui să țină cont de redare, citire, efectele jocului și muzică.
- `SpeechService.stop()` eliberează cererile și oprește sintetizatorul. `CompactSpeechPlayer.finish()` trece prin `stop()`, care anulează temporizatorul și oprește motorul. Am verificat testele de pronunție, anulare și reluare. Nu am găsit un motor rămas activ după redare în aceste probe.
- `RecognitionService.stop()` scoate tap-ul de pe intrare, anulează limita, elimină observatorii și oprește motorul și fluxul. Intrarea în fundal finalizează citirea. `RecorderService.stop()` revine la redare după înregistrare. Nu am făcut o sesiune lungă de dictare pe telefon. Nu am găsit un temporizator Swift continuu care să explice încălzirea.
- Nu am modificat implementarea nativă, contractul JS, achizițiile sau fișierele web. Analiza se referă la scenariile testate. Am lucrat anterior la aplicația nativă, deci raportul este o verificare tehnică de proiect.

## Compilări și teste

- Compilare Debug și pregătire pentru teste cu schema PufiStars, atât pentru simulatorul iPhone, cât și pentru iPad. Fișierul HTML din ambele pachete finale și din copia pentru telefon are amprenta optimizării de mai sus.
- Am adăugat `BridgeTests.testCoveredMapAndFishingPauseAndResume`. Testul așteaptă ca animațiile să pornească, acoperă harta prin portal, acoperă Pescuitul cu Acvariul, simulează o interacțiune pentru a exclude repausul accidental și verifică reluarea ambelor scene când redevin vizibile. A trecut pe ambele simulatoare.
- La prima rulare pe iPad simulat au trecut toate cele 7 teste UI, inclusiv înregistrarea, redarea și pornirea ascultării. Ulterior Mac-ul nu mai avea intrare audio. Fără modul pentru acest caz, două teste pe iPad așteptau înregistrarea sau ascultarea. În modul fără intrare audio, testul pentru iPhone căuta un mesaj vechi. Am corectat textul așteptat în `GameUITests.testParentRecording`, păstrând verificările că meniul rămâne utilizabil.
- Rularea finală pe **fiecare simulator** cu `TEST_RUNNER_PUFI_NO_AUDIO_INPUT=1` și testele executate pe rând a avut 38 din 39 de teste unitare și de integrare reușite, 6 din 7 teste UI reușite, zero eșecuri. Cele două omisiuni sunt sesiunea de capturi folosită separat la măsurători și înregistrarea efectivă, după verificarea mesajului și a butoanelor când lipsește intrarea audio.

## iPhone 16 fizic

Am rulat varianta optimizată pe iOS 27.2.1, într-o copie Debug separată „Pufi Test”, cu date fictive și navigare automatizată. Progresul și cumpărăturile din jocul instalat de utilizator sunt separate. Codul de măsurare a rămas în afara proiectului. Utilizatorul a confirmat răcirea inițială și a descris telefonul drept „doar călduț” în timpul probei. Telefonul a fost deconectat de la încărcător. Luminozitatea a rămas la 60% în aplicație, muzica activată la 35% în joc. Nu am măsurat separat volumul sistemului.

Am folosit Instruments cu Power Profiler, Thermal State, Core Animation FPS, Time Profiler și Activity Monitor. Aplicația a eșantionat starea dispozitivului la fiecare 10 s și la schimbările de scenă. La 7 min 21 s, prima sesiune a ieșit din starea activă și proba s-a oprit. Am continuat după 96 s cu 2 min 39 s de joc. Sunt 10 minute de joc cumulate, cu o întrerupere. Primele momente de după fiecare lansare lipsesc din Instruments cât se conectează instrumentele.

În prima parte s-au combinat navigarea manuală și cea automată. Au apărut Insula, RoboPufi și Șahul. La deschiderea Citește au apărut simultan în jurnal și elementele Șahului, deci nu atribui un consum izolat activității Citește. Am verificat separat Pescuitul după relansare. S-au văzut 12 pești în Acvariu și starea activă a nivelului Pufi, apoi Pescuit, RoboPufi și Roți dințate în a doua parte.

**Stare termică și baterie.** La început și la final, `ProcessInfo.thermalState` a indicat `nominal`. Ambele înregistrări Thermal State au rămas integral la acest nivel. Nu există o temperatură în grade în aceste date. Bateria a fost raportată la 100% la fiecare citire, deci diferența observabilă este de 0 puncte procentuale. Din acest indicator nu se poate deduce consumul exact.

**Măsurători.** Am sincronizat înregistrările după ora de pornire, am exclus pauza și timpul de după test și am ponderat valorile cu durata efectiv acoperită. Secundele din tabel folosesc timpul cumulat al scenariului. Ultimele patru rânduri sunt ferestre din timpul jocului.

| Interval | Durată măsurată de Power Profiler | Sistem (% baterie/oră, estimare) | CPU proces nativ (%) | Core Animation (cadre/s) |
|---|---:|---:|---:|---:|
| Joc, cumulat | 569,4 s | 13,1 | 5,0 | 37,0 |
| Hartă în repaus | 300,0 s | 9,4 | 1,2 | 6,6 |
| Întreaga probă | 869,4 s | 11,8 | 3,7 | 26,5 |
| Acvariu, sec. 225–310 | 85,0 s | 10,8 | 5,2 | 19,7 |
| Nivelul Pufi, sec. 350–440 | 90,0 s | 17,1 | 7,5 | 57,3 |
| Pescuit, sec. 460–473 | 13,0 s | 11,5 | 0,4 | 59,8 |
| Roți dințate, sec. 515–575 | 60,0 s | 13,4 | 7,1 | 59,6 |

- Power Profiler a estimat pentru întregul telefon o rată medie cu aproximativ **29% mai mică** pe harta în repaus decât în jocul activ din aceeași versiune. Coloana folosește `SystemPowerLevel` în %/oră, cu ecran, sistem și instrumentare incluse. Media nu reprezintă procentul pierdut în 15 minute. Exportul `ProcessSubsystemPowerImpact` conține indicatori separați pentru proces, fără un scor global Energy Impact al jocului. Nu i-am însumat. CPU-ul nativ din Activity Monitor exclude procesele WebKit și nu este comparabil direct cu tabelul simulatoarelor.
- În cele 90 s din nivelul Pufi, Core Animation a avut media de **57,3 cadre/s** și mediana de 59 cadre/s. Contorul auxiliar a urmărit 5.203 apeluri de cadru în acea perioadă. Cele două măsurători sunt compatibile cu redarea aproape de 60 cadre/s. O medie nu exclude întreruperi scurte.
- În cele **5 minute continue de repaus**, numai harta a rămas vizibilă. La 23 din 31 de citiri nu rula nicio animație detectată de pagină. La celelalte opt citiri erau 133 de animații. Mediana Core Animation a fost zero cadre/s. Rezultatul corespunde reluărilor periodice ale decorurilor.
- Comparația cu buildul 6 s-a făcut în simulatoare. Pe telefon am măsurat numai versiunea optimizată. Nu am reprodus încălzirea puternică în această probă. Efectul exact asupra autonomiei față de 1.1 (6) și comportamentul după sesiuni mai lungi rămân de măsurat.

## Verificări rămase pe dispozitive

- **iPad fizic** indisponibil pentru probă. Rezultatele iPad din tabel sunt exclusiv din simulator.
- Pentru repetare, porniți cu fiecare aparat răcit cel puțin 15 minute, fără alimentare, cu luminozitate și volum fixe, ideal cu bateria sub 100%. Rulați zece minute fără întrerupere prin hartă, Citește, Pescuit, Acvariu cu 12 pești, un nivel Pufi și RoboPufi, apoi cinci minute fără atingere pe hartă. Păstrați aceleași setări pentru ambele versiuni. Verificați vizual revenirea la prima atingere, înotul până spre ambele margini, bulele și fluiditatea la comenzi.
- Separat, faceți o citire lungă cu pauze, închideți microfonul și lăsați aplicația în fundal. Verificați în Instruments motorul audio și consumul după revenire.
