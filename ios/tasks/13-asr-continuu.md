# Task 13 · Citire continuă pe iOS

Ramura `ios/asr-continuu` pornește de la `639c10b`. Jocul web și contractul de mesaje rămân neschimbate.

## Ce face aplicația

- Microfonul, motorul și fișierul audio rămân deschise atunci când iOS încheie o transcriere. O coadă serială ordonează fragmentele audio și schimbarea cererii de recunoaștere. Fiecare fragment intră o singură dată în înregistrare.
- Un rezultat final, lipsa vorbirii sau expirarea unei cereri fixează ultimul text disponibil prin `asr.partial` cu `final: true`. Următoarea cerere folosește același context. Evenimentele întârziate ale unei cereri vechi sunt ignorate.
- Pierderea microfonului, o eroare nerecuperabilă, intrarea în fundal sau atingerea limitei de cinci minute închid sesiunea și emit `asr.end`. Reluarea automată cu `append: true` nu resetează limita. O citire nouă o resetează. La `asr.stop` explicit se răspunde direct, fără un eveniment care ar declanșa o repornire dublă când copilul cere ajutor.
- `append: true` redeschide fișierul CAF la ultimul pachet audio. O citire nouă îl înlocuiește. `asr.saveLast` păstrează o copie locală separată pentru cadrul din banda desenată. Copia poate fi redată prin `rec.play` și ștearsă prin `rec.delete`. Laudele părintelui rămân în formatul lor original.
- `asr.perm` citește starea ambelor permisiuni fără să solicite acces. Dacă se oprește citirea cât timp utilizatorul decide, răspunsul întârziat nu pornește microfonul.

## Limite și confidențialitate

`asr.available` raportează separat disponibilitatea recunoașterii (`isAvailable`) și suportul local (`supportsOnDeviceRecognition`). Pentru fiecare segment, Pufi cere procesare locală când limba este acceptată pe dispozitiv. În caz contrar, iOS poate trimite sunetul și contextul exercițiului către Apple pentru transcriere. `asr.start` răspunde cu `true` la pornire și cu `false` dacă pornirea eșuează sau permisiunile lipsesc. Vezi documentația Apple pentru [suportul local](https://developer.apple.com/documentation/speech/sfspeechrecognizer/supportsondevicerecognition), [procesarea locală](https://developer.apple.com/documentation/speech/sfspeechrecognitionrequest/requiresondevicerecognition) și [codurile de eroare](https://developer.apple.com/documentation/speech/sfspeechrecognitiontask/error).

Am păstrat `SFSpeechRecognizer` pentru iOS 17 și versiunile ulterioare. Varianta opțională cu `SpeechAnalyzer` ar necesita gestionarea modelelor, verificări pe fiecare limbă și teste pe dispozitive reale. Politica în română și engleză explică ce înregistrări rămân pe dispozitiv și când se poate folosi serviciul Apple.

## Verificări pe simulatoare

- Build, instalare și pornire pe iPhone 18 Pro Max și iPad Pro 13″ (M5), cu iOS și iPadOS 27.0. Am verificat ecranul de start și identitatea jocului inclus în pachet cu pagina de pe `main`. A trecut și compilarea Release arm64 fără semnare, cu versiunea minimă iOS 17.0.
- Pe fiecare simulator au trecut 29 de teste din `PufiStarsTests`. Sesiunea interactivă pentru capturi App Store a fost exclusă. La o rulare pe iPad, testul StoreKit „Ask to Buy” a eșuat înainte de aprobare. A trecut apoi separat și în suita completă, fără schimbări în logica de cumpărare.
- Teste pentru configurarea cererilor cu și fără suport local, trecerea între cereri, rezultate vechi, pauze și erori, limita de timp, reluarea după oprire, schimbarea formatului microfonului, permisiuni, copiere și redare prin interfața JavaScript.
- Proba cu semnal sintetic de 30 de secunde la 48 kHz verifică inclusiv o pauză de trei secunde și ordinea tuturor celor 1.440.000 de cadre. O citire scurtă de la `AVAudioFile` se continuă până la sfârșitul fișierului.
- Testul panoului Părinți reflectă cele șase secțiuni de pe `main`, cu raportul săptămânii înaintea cardului de cumpărare. Au rămas verificările pentru accesibilitate și laude.
- Testele folosesc semnale sintetice și rezultate de recunoaștere simulate. Nu măsoară acuratețea transcrierii vocii copilului sau latența reală a sistemului după o pauză.

## Test pe iPhone și iPad reale

Instalează ramura `ios/asr-continuu` cu schema `PufiStars`. Verifică mai întâi în română, apoi în engleză. Folosește texte de probă fără informații personale.

1. Deschide **Citește → Citesc eu**. Acordă permisiunile pentru microfon și recunoaștere când le cere iOS. Citește „ca… sa… ma… re” cu pauze de 2–3 secunde. Urmărește colorarea cuvintelor și indicatorul microfonului. Repetă cu o pauză mai lungă, de 10–15 secunde.
2. Citește repede o propoziție întreagă, inclusiv imediat după pauză. Verifică dacă se colorează toate cuvintele. Atinge apoi un cuvânt pentru ajutor și continuă citirea. La redare trebuie să auzi ambele părți.
3. În **Benzi desenate**, citește cu pauze un balon și apasă **Ascultă-mă**. Trebuie să se audă citirea completă. Citește și următorul balon, apoi redă povestea. Primul balon trebuie să își păstreze propria înregistrare.
4. În **Povestea mea → Dictează**, vorbește timp de 30 de secunde, cu mai multe pauze. După oprire verifică începutul, finalul și absența fragmentelor repetate.
5. Verifică oprirea la ieșire, după cinci minute și la trecerea în fundal. Începe o citire nouă și verifică dacă redarea conține doar noul exercițiu.
6. Cu internet activ și permisiunile acordate, repetă citirea într-o limbă cu `available: true` și `onDevice: false`. Verifică pornirea și reluarea după pauză. Refuză apoi permisiunea pentru microfon și verifică dacă `asr.start` întoarce `false`. Restabilește permisiunea după probă.
