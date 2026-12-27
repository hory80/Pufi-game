# Task 11 — Verificarea build-ului 6 din `main`

`main` conține acum, pentru prima dată împreună:
- **regulile de cumpărare** din PR #14 (instalările noi sunt blocate până la cumpărare; eligibilitatea deja salvată în Keychain se păstrează);
- **vocea cu ton și pauze** din PR #17 (task 08);
- tot **jocul web actualizat** (Arhipelagul lui Pufi, lumi cu fundaluri, șah extins, nume rostite în limba țării, ajutor în toate jocurile, ecranul mare de victorie).

**Deblocarea ascunsă prin 9 apăsări** (PR #15) **NU** este în `main`, intenționat. Build-ul 5 aprobat de Apple a avut-o, dar Hory a decis s-o scoată, fiindcă e riscantă față de regulile App Store. **Nu o readuce.** PR #15 rămâne deschis doar ca istoric.

Numărul de build în `ios/project.yml` este **6** (versiunea 1.0). Nu-l schimba.

Tu (Codex) **verifici** că totul se construiește și funcționează. Nu adăuga funcții noi. Dacă găsești o problemă în `ios/`, o repari minimal. Dacă problema e în jocul web, **nu modifica `index.html` sau `src/`**: o descrii în raport pentru Claude.

## Pași

1. `git checkout main && git pull`, apoi creează branch-ul `ios/verificare-build-6`.
2. `ios/sync_web.sh`, apoi build Debug pentru **iPhone** și **iPad** (simulatoare iOS 27).
3. Rulează **toate** testele unitare și UI pe ambele simulatoare, inclusiv cumpărarea, restaurarea, anularea, Ask to Buy, rambursarea și instalarea nouă blocată. Testul cu timeout cunoscut (`ParentsMenuTests/testBirthdayIsRemovedAndLegacyValueIsDeleted`) îl notezi separat, dacă apare iar.
4. Verifică manual în simulator, pe iPhone și pe iPad, cu capturi de ecran:
   - **ecranul de start:** marea cu 9 insule, portalurile, bărcuța, cadoul misiunii zilei pe una dintre insule;
   - **o insulă atinsă:** bărcuța navighează, se deschide vârtejul și intrăm în lume;
   - **meniul unei lumi** (Matematică, Șah) are fundalul lumii și drumul aurit între jocuri;
   - **un joc blocat** (de exemplu „Ce e atacat?” la șah) arată poarta de cumpărare pe o instalare nouă;
   - **vocea:** RoboPufi are ton mai jos, prietenii mai sus, iar poveștile au pauze între propoziții. Notează dacă se aude bine sau dacă ceva sună ciudat.
   - **la Lumea → Japonia,** după un răspuns corect: numele fotbalistului și al monumentului se aud cu voce japoneză, dacă simulatorul are vocea instalată. Notează ce voci au lipsit.
5. **Arhivă Release** pentru build 6. Verifică semnătura (`codesign --verify --deep --strict`), că `WebContent/index.html` e identic cu `index.html` din repo și că `ITSAppUsesNonExemptEncryption = false`. **Nu încărca nimic în App Store Connect**: încărcarea o face Hory.
6. Scrie raportul în `ios/BUILD_REPORT.md`, într-o secțiune nouă „27 decembrie 2026 — Pufi 1.0 (6)”, și completează „Raport” de mai jos.
7. Commit, `git pull --rebase origin main`, push, apoi deschide un **pull request** spre `main` cu titlul „Verificare build 6 (task 11)”. **Nu face merge.** Răspunde-i lui Hory în română, pe scurt: ce a trecut, ce nu, unde e arhiva.

## Raport

27 decembrie 2026 · `ios/verificare-build-6` · bază `main` la `484d0f9`

- Pufi 1.0 (6) compilat în Debug pe iPhone 18 Pro Max și iPad Pro 13″ (M5), iOS 27.0. Pe fiecare simulator au trecut 20 de teste unitare și 6 teste UI. Un test UI a rămas parțial, cu statutul „skipped”, deoarece Mac-ul nu are intrare audio.
- Au trecut instalarea nouă blocată, eligibilitatea deja salvată, cumpărarea, restaurarea, anularea, Ask to Buy și rambursarea. Nu am readus deblocarea prin nouă apăsări.
- Am verificat arhipelagul, tranziția, fundalurile, drumul aurit, poarta la Șah și vocile pe ambele simulatoare. S-au auzit tonurile distincte și pauzele. Kyoko a rostit numele japoneze. Nicio voce standard verificată nu a lipsit.
- Am corectat oprirea aplicației când microfonul nu oferă un format valid și salvarea eronată a laudelor fără audio. Testul pentru data nașterii a expirat inițial pe iPhone și a trecut pe ambele după corectarea sincronizării.
- **De probat pe un dispozitiv cu microfon** rămân înregistrarea, redarea și ștergerea unei laude reale și recunoașterea cuvintelor citite.
- Arhiva Release `Pufi 1.0 (6) - task 11.xcarchive` a trecut verificările de semnătură, conținut web și configurare a exportului. Fără încărcare în App Store Connect și fără merge.

[Raport complet](../ios/BUILD_REPORT.md#27-decembrie-2026--pufi-10-6) · [Capturi iPhone](../ios/verification/build-6/iphone.jpg) · [Capturi iPad](../ios/verification/build-6/ipad.jpg)
