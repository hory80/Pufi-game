# Task 08 — Vocea: ton pe personaj și pauze între propoziții (iOS)

Hory nu vrea servicii plătite de voce și vrea ca aplicația să rămână mică. Îmbunătățim deci vocea iOS gratuit, din aplicație.

Jocul web (Claude) trimite deja la `native.call('speak', …)` doi parametri noi:
- `pitch` (număr): tonul vocii pe personaj. RoboPufi are `0.86` (mai grav, de robot), prietenii animale din povești au `1.2` (mai subțire), iar naratorul are `1`.
- `pause` (bool): `true` când textul nu e folosit la citit cu evidențierea cuvintelor.

Acum aplicația nativă îi ignoră pe amândoi. **Tu (Codex) îi implementezi** în `ios/`. Nu modifica `index.html` și nimic din `src/`.

## Ce schimbi

1. **`ios/PufiStars/Web/Bridge.swift`**, la `case "speak"`:
   - citește `pitch` (`Double`, implicit `1.0`) și `pause` (`Bool`, implicit `false`);
   - trimite-le la `SpeechService.speak(...)`;
   - restul contractului rămâne exact la fel (`text`, `lang`, `rate`, `words`, evenimentul `speak.word`, răspunsul `true/false`).
2. **`ios/PufiStars/Services/SpeechService.swift`**:
   - **Tonul:** `u.pitchMultiplier = pitch`, limitat la intervalul `0.75…1.5`.
   - **Pauzele:**
     - Dacă `pause == true` și `words == false`, împarte textul în propoziții cu `NLTokenizer(unit: .sentence)`.
     - Pune câte un `AVSpeechUtterance` pe propoziție, toate cu aceeași voce, același ritm și același ton, și cu `postUtteranceDelay = 0.22` (fără întârziere după ultima).
     - Corecturile IPA existente (`withPronunciation`) se aplică pe fiecare propoziție.
     - `completion(true)` vine **o singură dată**, după ultima propoziție.
     - Dacă vorbirea e oprită (`stop()` sau o frază nouă), `completion(false)` vine o singură dată, iar propozițiile rămase nu se mai spun.
   - Dacă `words == true` (modulul de citit), rămâne **o singură** rostire, exact ca acum, ca să nu se strice evidențierea cuvintelor.
   - Textul cu o singură propoziție se comportă exact ca acum.
3. Nu schimba alegerea vocii (`voice(for:)`) și nici `info(lang:)`.

## Verificare

- Build pentru un simulator iPad și unul iPhone (`xcodebuild ... build`), apoi rulează aplicația.
- În RoboPufi, insula și o misiune de programare:
  - RoboPufi sună mai grav;
  - personajul misiunii (de exemplu puiul) sună mai subțire;
  - între propozițiile poveștii cu furtuna se aude o mică pauză.
- În modulul de citit, cuvintele se evidențiază în continuare corect cât sunt rostite.
- Butonul „Înapoi” în timpul unei povești oprește vocea imediat, fără propoziții care continuă.

## Livrare

Branch `ios/voce-ton-pauze`. Commit, `git pull --rebase origin main`, push, apoi **pull request** spre `main` cu titlul „Vocea: ton pe personaj și pauze”. Scrie un raport scurt: ce s-a schimbat și cum ai testat. **Nu face merge.** Răspunde-i lui Hory în română.
