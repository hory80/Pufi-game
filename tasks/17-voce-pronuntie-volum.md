# Task 17 — Vocea: pronunții din joc (IPA) și volum egal pentru vocile simple

Ramură: `ios/voce-ipa-volum`. Modifici doar `ios/`. Nu atinge `index.html` sau `src/`.

## Problema (raportată de Hory)

1. **Volumul.** În lumea steagurilor, numele monumentelor și ale fotbaliștilor se citesc cu vocea limbii țării (`say(nume,{lang:'fr-FR'})` → `speak` cu `lang: "fr-FR"`). Pe iPad, pentru multe limbi e instalată doar vocea simplă („compact”, `quality == .default`). Aceasta sună **mai încet** decât vocea principală, care e Premium sau Enhanced, așa că diferența se aude clar.
2. **Pronunția.** Unele nume sunt pronunțate greșit de vocea jocului. De exemplu, vocea română spune „Peris” în loc de „Paris”. Acum corecturile IPA sunt scrise fix în Swift (`SpeechService.ipaFixes`, doar „ora”). Claude trebuie să le poată adăuga din joc, pentru orice limbă, fără un nou build iOS pentru fiecare cuvânt.

## Ce trebuie făcut

### A. Dicționar de pronunții trimis din joc
- `speak` acceptă un parametru opțional nou, **`ipa`**: un obiect `{ "cuvânt": "transcriere IPA", ... }`.
- Pentru fiecare potrivire de cuvânt întreg (aceeași regulă ca acum în `withPronunciation`, cu majuscule/minuscule exacte), se pune `AVSpeechSynthesisIPANotationAttribute`.
- Se combină cu `ipaFixes` existent; dacă un cuvânt apare în ambele, are prioritate cel venit din joc.
- Dacă `ipa` lipsește sau e gol, comportamentul rămâne exact ca acum.
- Mai adaugă o comandă nouă în bridge, `speak.caps` → `{ ipa: true }`. Jocul o folosește ca să afle dacă poate trimite IPA; până atunci, jocul folosește o scriere ajutătoare („Pa-ris”).

### B. Volum egal pentru vocile simple
- Când vocea aleasă are `quality == .default`, mărește volumul ei perceput, astfel încât să se audă cam la fel de tare ca o voce Premium sau Enhanced.
- Variantă recomandată: `AVSpeechSynthesizer.write(_:toBufferCallback:)` către un `AVAudioEngine` cu `AVAudioPlayerNode` și câștig moderat (de exemplu `AVAudioUnitEQ.globalGain` +6…+8 dB, cu limitator ca să nu distorsioneze). Doar pentru vocile `.default`; cele Premium și Enhanced rămân cum sunt.
- Păstrează tot ce funcționează acum, fără regresii:
  - callback-urile de cuvânt (`onWord`), folosite la evidențierea karaoke;
  - `stop()` imediat;
  - pauzele dintre propoziții;
  - categoria sesiunii audio, iar microfonul rămâne activ în timpul citirii.
- Dacă varianta cu `write` complică prea mult evidențierea karaoke, aplică amplificarea **doar** pentru vorbirea fără `onWord` (acesta e cazul numelor din steaguri) și scrie în raport.

### C. Ce NU se schimbă
- Contractul `window.native.call` / `native.on` rămâne același; doar se adaugă `ipa` și `speak.caps`.
- Fără servicii plătite, fără voci descărcate de altundeva decât din iOS.

## Testare
- Build pe un simulator de iPad și unul de iPhone.
- Test unitar pentru A: textul „din Paris” cu `ipa: {"Paris":"paˈris"}` produce atributul IPA pe exact cuvântul „Paris”.
- Pentru B, notează în raport pașii pentru Hory, pe iPad real:
  1. Steaguri → Franța → Monumente → Turnul Eiffel. „Tour Eiffel” trebuie să se audă la fel de tare ca fraza românească de după.
  2. Japonia → Fotbaliști. Numele japonez trebuie să se audă la fel de tare.
  3. Citește o poveste cu „Citesc eu”: evidențierea cuvintelor merge ca înainte.
- PR în `main`, cu raport scurt în română. Nu face merge.
