# Task 13 — Recunoașterea citirii: ascultare continuă, fără cuvinte pierdute

Ramură: `ios/asr-continuu`. Modifici doar `ios/`. Nu atinge `index.html` sau `src/`.

## Problema (raportată de Hory, testată cu copilul)

1. Când copilul citește **pe silabe** („ca… sa… ma… re”), face pauze lungi între silabe. Recunoașterea iOS (`SFSpeechRecognizer`) încheie sarcina după pauză (`isFinal` sau eroare). Aplicația trimite `asr.end`, iar jocul pornește alt `asr.start`. În pauza dintre ele se pierd silabe.
2. La **poveștile citite de copil** (benzile desenate, `asr.playLast` / `asr.saveLast`), înregistrarea nu are toate cuvintele. `RecognitionService.start()` șterge `lastReading.caf` la fiecare pornire. După o repornire, fișierul are doar ultima bucată.
3. Când copilul **vorbește repede**, se pierd cuvinte la granița dintre două sarcini de recunoaștere.

## Ce s-a schimbat deja în joc (Claude, `src/nt_module.html`, `src/late_mystory.html`)

- Potrivirea acceptă silabe separate, silabe repetate, cuvinte lipite („dela” = „de la”), cratime („pi-si-ca”) și cuvinte sărite când copilul citește repede.
- Dacă textul parțial se scurtează brusc, jocul tratează asta ca transcriere resetată și continuă de unde a rămas copilul.
- `asr.partial` cu `final:true` este tratat corect (jocul își fixează progresul).
- La repornire, jocul trimite acum **`asr.start` cu `append:true`**. Prima pornire a unei citiri are `append:false`, sau parametrul lipsește.
- Repornirea vine după 40 ms (înainte erau 250 ms).

## Ce trebuie făcut în aplicație

### A. Ascultare continuă (cel mai important)
- Motorul audio (`AVAudioEngine` + tap) **rămâne pornit** pe toată sesiunea, de la `asr.start` până la `asr.stop` sau `stopAll`.
- Când o sarcină de recunoaștere se termină singură (`isFinal` sau eroare de tip „no speech” / timeout), pornește **imediat** o sarcină nouă pe același motor, cu un `SFSpeechAudioBufferRecognitionRequest` nou.
  - Tap-ul trimite bufferele către cererea **curentă**: păstrează cererea într-o proprietate, nu captura una fixă în closure.
  - Așa nu se pierde nimic între sarcini.
- La finalul natural al unei sarcini, trimite `asr.partial` cu `{text, final:true}`. **Nu** trimite `asr.end`.
- `asr.end` se trimite doar la erori grave (microfon pierdut, recunoaștere indisponibilă) sau după oprire.
  - Jocul repornește oricum singur la `asr.end`, deci și comportamentul vechi rămâne compatibil.
- Pune o limită de siguranță: maximum ~5 minute pe sesiune, apoi `asr.end`.

### B. Înregistrarea întreagă
- `lastReading.caf` se șterge **doar** la `asr.start` fără `append:true`.
- Cu `append:true`, sau la repornirea internă de la punctul A, scrierea continuă în același fișier.
- Verifică dacă `asr.saveLast` (`{key}` → copiază ultima citire sub cheia dată, ca s-o poată reda `rec.play`) și `asr.perm` există în `Bridge.swift` pe `main`.
  - Pe `main` nu le-am găsit (`grep saveLast ios/` nu găsește nimic în cod). Jocul le folosește deja (`src/late_comic.html`, `src/late_micperm.html`).
  - Dacă lipsesc, implementează-le. `asr.saveLast` întoarce `true` la succes. `asr.perm` e descris în `ios/tasks/04-microfon-ipad.md`.

### C. Recunoaștere mai bună pentru copii
- Păstrează `requiresOnDeviceRecognition = true` când e suportat. Audio nu pleacă de pe dispozitiv (aplicație pentru copii).
- `contextualStrings`: păstrează cuvintele trimise de joc.
- **Opțional, doar dacă e simplu și sigur:** pe iOS 26+, încearcă noul `SpeechAnalyzer` + `SpeechTranscriber`, cu rezultate volatile. E făcut pentru ascultare lungă, continuă, și nu se oprește la pauze. Fallback pe `SFSpeechRecognizer` pentru iOS 17–25.
  - Modelele se descarcă de la Apple prin `AssetInventory`. Asta e în regulă. Fără alte servicii.
  - Dacă e prea complicat, sari peste și scrie în raport.

### D. Ce NU se schimbă
- Contractul `window.native.call` / `native.on` și numele evenimentelor (`asr.partial` cu `{text, final}`, `asr.end`).
- Fără analytics, fără servicii plătite, fără audio trimis pe server.

## Testare
- Build pe un simulator de iPad și unul de iPhone (`xcodebuild ... build`).
- Pe simulator recunoașterea e limitată. Pentru teste:
  - fă un mic test unitar sau log pentru logica de repornire (tap → cererea curentă);
  - scrie în raport pașii pentru Hory, pe dispozitiv real:
    1. Lumea Citește → un text cu „Citesc eu” → citește **pe silabe**, cu pauze de 2–3 secunde. Toate cuvintele trebuie să se coloreze.
    2. Citește repede o propoziție întreagă. Trebuie să se coloreze toată.
    3. Benzi desenate → citește un balon cu pauze → „Ascultă-mă”. Înregistrarea trebuie să aibă **tot** ce s-a spus, nu doar ultima bucată.
    4. Povestea mea → Dictează → vorbește 30 de secunde, cu pauze. Textul trebuie să fie complet.
- PR în `main`, cu raport scurt în română. Nu face merge.
