# Pufi — free-launch entitlement implementation report

Date: 2026-11-02. Branch: `codex/free-launch-entitlements`; tested web base: `main` at `59a4e71` (including Pufi’s Island).
Task: `ios/tasks/01-free-until-dec-15.md`.

The final required publication rebase also included `1689413` (the separate
Soroban Arena Anzan web module). That diff was reviewed and the 12 unit/bridge
tests rerun on both devices, including bundled-page loading. The complete
19-test suites below were run against `59a4e71`; Arena gameplay was not tested.

The app now grants full access before **15 December 2026, 00:00 Europe/Zurich**
(`2026-12-14T23:00:00Z`), permanently to verified early users, or while RevenueCat
entitlement `premium` is active. The strict comparison excludes an original
purchase exactly at the cutoff. Eligibility is based on Apple's verified
`AppTransaction.shared.originalPurchaseDate`, never a local installation date
or app version. [Apple AppTransaction](https://developer.apple.com/documentation/storekit/apptransaction),
[originalPurchaseDate](https://developer.apple.com/documentation/storekit/apptransaction/originalpurchasedate).

Hory confirmed **`com.horace.pufistars`** as the app's bundle identifier. The
project generator and documentation now retain that ID. The fox/star AppIcon
from PR #2 is included as a tracked 1024×1024 opaque asset, so regenerating the
Xcode project does not remove it. Only repository files inside `ios/` changed;
no generated WebContent, Xcode project, DerivedData, or secrets are committed.

## Changes, file by file

- `PufiStars/Services/EntitlementPolicy.swift`: pure access rule and Debug-only, isolated launch overrides.
- `PufiStars/Services/GrandfatheredStore.swift`: persistent, app-scoped Keychain flag for verified early users, available after first device unlock. New devices recover eligibility from Apple's transaction rather than a device-local date.
- `PufiStars/Services/PurchaseService.swift`: combine the policy with verified StoreKit evidence and RevenueCat's cached/current CustomerInfo; bound status waits to three seconds; coalesce StoreKit requests; preserve known data on fetch errors. `iap.status`, `iap.buy`, and `iap.restore` return the policy result. Already-entitled users are not sent into another purchase.
- `PufiStars/Web/GameWebView.swift`: log content-rule compilation failure and still load the bundled game. External-navigation blocking remains in place; the content rule is installed when compilation succeeds.
- `PufiStarsTests/EntitlementPolicyTests.swift`: cutoff/time-zone boundaries, all four scenarios, missing StoreKit/offline evidence, and Keychain persistence across new store instances.
- `PufiStarsUITests/GameUITests.swift`: scroll the first recording row into the visible area before tapping on tall home pages.
- `PufiStarsUITests/EntitlementUITests.swift`: all four Debug scenarios; new users after the cutoff see the lock on “Lumea numerelor → Strada vecinilor,” enter the paywall, pass the native parental gate, and reach buy/restore controls.
- `project.yml`, `README.md`, `CODEX_PROMPT.md`: retain the confirmed bundle ID through XcodeGen; document the policy and simulator overrides.
- `PufiStars/Assets.xcassets/AppIcon.appiconset/Contents.json`, `PufiIcon-1024.png`, `Design/AppIcon-prompt.txt`: retain the generated fox/star icon and its original prompt in Git.
- `BUILD_REPORT.md`: current implementation, verification, limitations, and App Store setup.

## Offline and Debug behavior

Production uses the Keychain flag and RevenueCat CustomerInfo cache when store
lookups fail. A successful verified early purchase sets the permanent flag; test
overrides never read or write it. A StoreKit request that stalls cannot keep the
JS status Promise waiting beyond the scheduled three-second fallback. Late
results are retained for subsequent status/foreground checks. RevenueCat is only
accessed after configuration; without a key the policy still works and the game
loads. No error clears an existing grandfathered flag.
[RevenueCat cache behavior](https://www.revenuecat.com/docs/test-and-launch/debugging/caching).

Debug defaults to fully unlocked. Supplying any test flag activates an isolated
simulation that bypasses real StoreKit, RevenueCat, purchases, and persistent
eligibility. All override code is excluded from Release:

| Scenario | Debug launch arguments |
| --- | --- |
| Before cutoff | `-PufiNow 2026-12-14T22:59:59Z -PufiOriginalPurchase none` |
| Early user after cutoff | `-PufiNow 2026-12-15T00:00:00Z -PufiOriginalPurchase 2026-12-14T22:59:59Z` |
| New user after cutoff | `-PufiNow 2026-12-15T00:00:00Z -PufiOriginalPurchase none` |
| New paid user after cutoff | `-PufiNow 2026-12-15T00:00:00Z -PufiOriginalPurchase none -PufiPremium true` |

The paid scenario simulates an active entitlement; it does not perform a real
purchase. Unit tests cover cached/offline access, not live server outages.

## Verification

Environment: Xcode 27.0 (27A266a), XcodeGen 2.46.0, RevenueCat 5.101.0;
iPad (A16) and iPhone 17 Pro, iOS 26.5. Build output is under `/tmp` because
Finder metadata in the synced Documents folder can interfere with signing.

- iPhone full suite: **PASS — 19 tests**, zero failures after simulator restart; rotation assertions unchanged.
- iPad full suite: **PASS — 19 tests**, zero failures after simulator restart; rotation assertions unchanged.
- Release build: **PASS**; installed and launched on iPad with the confirmed bundle ID and compiled AppIcon.
- Release Debug-override exclusion: **PASS**; override flag strings absent from the Release executable. Launching Release with test arguments still loads the real policy path.
- Policy boundaries/time zone: **PASS**.
- Four access scenarios and parental paywall: **PASS on iPad and iPhone**.
- Keychain flag round trip/new instance: **PASS**.
- Existing voice, language, persistence, recording, and gate regression tests: run as part of each complete suite.
- Offline-rule compilation-error branch: fixed and source-reviewed; not forced through an injected WebKit error.
- Real purchases, sandbox restore, verified early-user recovery after uninstall or on another device: **NOT TESTABLE here** without App Store/RevenueCat configuration. These remain device acceptance checks.
- Romanian live recognition, audio quality and audible randomized praise: **NOT TESTED** in this task.

The first paywall test used Romanian purchase labels, but the current web page
uses English fallback labels; the final test verifies the actual buy/restore
controls. Earlier simulator runs ignored a requested orientation change; the
rotation assertion was kept intact and each affected simulator restarted for a full rerun.
The new Island banner made the home page taller. On iPhone the existing
recording test tapped its first recording row beneath the status bar; an exported
UI hierarchy confirmed the button at y=24, above the web view’s visible area.
The test now scrolls the row below the status bar before tapping; all recording,
playback and deletion assertions remain. The microphone permission was explicitly
granted in the simulator during diagnosis; a new permission prompt was not tested.
The app-source concurrency warning found during compilation was corrected.
Xcode's no-AppIntents metadata notice and simulator audio/QoS diagnostics remain.

Final local result bundles (not committed):

- iPad: `/tmp/pufi-derived/Logs/Test/Test-PufiStars-2026.11.02_17-31-19-+0100.xcresult`
- iPhone: `/tmp/pufi-island-iphone/Logs/Test/Test-PufiStars-2026.11.02_17-31-12-+0100.xcresult`

Reproduce (repeat with the iPhone simulator destination):

```sh
cd ios
./sync_web.sh
xcodegen
xcodebuild -project PufiStars.xcodeproj -scheme PufiStars \
  -destination 'platform=iOS Simulator,name=iPad (A16),OS=26.5' \
  -derivedDataPath /tmp/pufi-derived \
  -parallel-testing-enabled NO -collect-test-diagnostics never test
```

## Web follow-up (index.html remains unchanged)

The paywall's `NT()` helper reads `window.L10N.nt`, while the Romanian native
purchase labels are defined in a private `NT` object in the integration IIFE.
After the parental gate, the current Romanian paywall therefore displays
“Unlock” and “Restore” and no localized purchase heading. Publish the native
translations through `L10N.nt` or a shared localized getter and use it in
`paywall().buy()`. The lock, parental gate, and native commands work; localization
is a separate web follow-up.

## Required setup by Hory before release

1. Use the App Store Connect app record matching **`com.horace.pufistars`** (create it only if none exists) and select Hory's Apple Developer Team in Xcode for physical-device signing. Reuse the existing record for updates; no Team ID was invented.
2. Create the **non-consumable** `unlock_all` in that app's In-App Purchases. [Apple setup](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/overview-for-configuring-in-app-purchases/).
3. Enable **Family Sharing** for the product if desired. [Apple Family Sharing](https://developer.apple.com/documentation/storekit/supporting-family-sharing-in-your-app).
4. Set the product's price, localization and review information.
5. Submit the first IAP together with this app version for App Review.
6. In RevenueCat, connect this app/product, create entitlement **`premium`**, attach `unlock_all`, and place its package in the **current offering**.
7. Set this app's public iOS SDK key (`appl_…`) in `PurchaseService.swift`; the placeholder is unchanged. [RevenueCat SDK configuration](https://www.revenuecat.com/docs/getting-started/configuring-sdk).
8. Test StoreKit/RevenueCat purchase, cancellation, restore, offline relaunch, and original-download eligibility on real devices/Apple IDs before release.

An app's bundle ID is its store identity and cannot be changed on an existing
uploaded app record. The confirmed original ID must match the record used for
updates and IAP. [Apple bundle ID guidance](https://developer.apple.com/documentation/bundleresources/information-property-list/cfbundleidentifier).


## 2026-11-05 — App Store support, privacy and disclaimer pages

Added static English/Romanian pages under `ios/store/` for the existing GitHub
Pages site. Public contact: `iptvnou@gmail.com`, explicitly approved by Hory.
Personal name removed on request. No app code or root web files changed.

Privacy covers local progress/stories/birthday, recordings, optional Apple
server speech processing, purchase verification/Keychain, support emails and
GitHub hosting logs. RevenueCat remains unconfigured; update privacy disclosures
before enabling it. Disclaimer preserves mandatory consumer/privacy rights and
does not replace Wikimedia licensing or Apple Standard EULA.

Validation: iPhone 17 Pro and iPad Pro 13-inch (M5), OS 26.5, `xcodebuild build`
PASS with CODE_SIGNING_ALLOWED=NO. Installed/launched both; home screen visible.
Built in `/tmp/PufiSupportBuild` from matching source/configuration/web content
to avoid iCloud file coordination delays. Static links/anchors, contact address,
EN/RO navigation and FAQ checked; mobile/tablet layout checked. No new unit tests
needed for static pages. No physical-device voice or purchase tests performed.

Publication awaits PR integration into `main` and the existing Pages deployment.
Do not merge automatically. Then verify public HTTP 200 before entering URLs
in App Store Connect. See `ios/store/README.md` for exact URLs and maintenance.

Web follow-up for Claude: add readily accessible offline privacy/disclaimer text
in `parents()` or `window.__parentsExtra`, keeping external navigation blocked.
Wikimedia content-rights verification remains separate.

## StoreKit 2, Sandbox și meniul Părinți — 6 noiembrie 2026

Branch `ios/storekit-unlock`, PR #11, baza main `837d01f`.
Secțiunile datate anterior descriu implementările istorice; starea actuală este aici.

### Implementare

- `PurchaseService.swift` folosește direct StoreKit 2 pentru achiziția permanentă
  `unlock_all`: preț Apple localizat, cumpărare, restaurare, tranzacții verificate,
  actualizări, aprobare ulterioară și rambursare. SDK-ul RevenueCat neactivat a
  fost eliminat. Contractul `iap.status/price/buy/restore` rămâne identic.
- Accesul gratuit până la **15 decembrie 2026, 00:00 Europe/Zurich** și eligibilitatea
  permanentă verificată a primilor utilizatori rămân. Bundle ID
  `com.horace.pufistars`, product ID `unlock_all`, fără analytics sau tracking.
- Catalogul StoreKit local și scenariile izolate sunt exclusiv pentru dezvoltare;
  catalogul nu este inclus în aplicația Release. Configurația reală Sandbox a fost
  testată fără catalog local selectat, cu schema PufiStars.
- La solicitarea lui Hory și cu **excepția explicit autorizată pentru index.html**,
  meniul Părinți a fost refăcut: card IAP distinct primul, restaurare disponibilă
  și când există acces complet; stări de verificare/eroare și reîncercarea prețului.
- Titlu/Închide fixate în panou, derulare internă cu indicator și mesaj când
  există setări mai jos; fundal inert și gestionarea focusului/tastaturii.
- Carduri restrânse pentru sunet, vocea părintelui și aniversare. Cele cinci laude
  se aleg dintr-o singură listă, cu un singur set Înregistrează/Ascultă/Șterge;
  comenzile indisponibile sunt dezactivate, înregistrarea se oprește la închidere.
- „Datele copilului” a fost înlocuit cu **„Ziua de naștere — opțional”**: se cer
  numai ziua și luna pentru Calendar, se salvează local ca MM-DD, există Șterge.
  Valorile vechi YYYY-MM-DD sunt citite compatibil, fără modificare la deschidere.
  Textele meniului sunt traduse în toate cele 12 limbi.
- `ParentsMenuTests.swift` verifică geometria celor 12 limbi, secțiunile, focusul,
  derularea și închiderea, selectarea unui slot/opritul înregistrării prin bridge
  simulat, restaurarea cardului owned și compatibilitatea/ștergerea aniversării.
- Capturi originale actualizate pentru iPhone/iPad în `store/iap-review/`.
  Nu se comit proiectul Xcode, WebContent generat sau DerivedData.

### Rezultate

- **iPhone 17 Pro, iOS 26.1: 18 teste PASS**, zero eșecuri: 8 politică/Keychain,
  5 meniu, 4 StoreKit și 1 UI cu poarta nativă și captura originală.
- **iPad Pro 13-inch (M5), iPadOS 26.1: aceleași 18 teste PASS**.
- Debug build/rulare pe ambele simulatoare și Release build simulator: **PASS**.
- StoreKit local: preț, cumpărare/restaurare într-un serviciu nou, anulare,
  Ask to Buy/aprobare, refund. Problemele Apple pe runtime 26.5/27.0 nu sunt
  raportate ca reușite; suita finală folosește 26.1.
- **Sandbox real pe iPhone 16 HR: PASS, confirmat de Hory** — produsul încarcă un
  preț, fereastra Apple indică Sandbox, cumpărarea de test deblochează aplicația.
  După instalarea noului meniu, accesul persistă și „Restaurează cumpărăturile”
  afișează „Accesul a fost verificat”. Moneda/prețul exact de pe telefon nu au fost
  transcrise; prețul de bază configurat în App Store Connect este 3 USD.
- Build semnat și instalarea noului meniu pe telefon: **PASS**. Ultima schimbare
  exclusiv pentru aniversare nu este încă instalată: telefonul a devenit
  indisponibil înaintea acelei instalări. Nu a fost dezinstalată aplicația.
- **iPad HR fizic: build semnat, instalare și lansare PASS**, inclusiv ultima
  ajustare a aniversării. Actualizare fără dezinstalare. Hory a confirmat:
  „Se aude corect, meniul este în regulă” după înregistrarea și redarea unei
  laude prin noile comenzi și verificarea meniului/butonului Închide.
  Aceasta este o probă audio reală asistată de utilizator, separată de testele
  automate cu bridge simulat.

Jurnale: `/tmp/pufi-parents-phone-birthday.log`,
`/tmp/pufi-parents-pad-birthday.log`, `/tmp/pufi-parents-release-build.log`,
`/tmp/pufi-parents-physical-build.log`,
`/tmp/pufi-parents-ipad-physical-build.log`.
Rezultate: `/tmp/PufiParentsPhoneBirthday.xcresult`,
`/tmp/PufiParentsPadBirthday.xcresult`.
Build/test în `/tmp/PufiIAPBuild`, publicare din clona curată `/tmp/PufiIAPPublish`
deoarece iCloud blochează citirea Git în copia Documents.

### App Store și limite

IAP **Pufi Full Access**, `unlock_all`, Apple ID `6831593303`, are prețul de bază
3 USD și 12 localizări. Notele și vechea captură sunt salvate; starea rămâne
Prepare for Submission, fără Add for Review/Submit. Captura nouă iPad din acest
PR trebuie încă încărcată în locul celei vechi. Sesiunea browserului nu mai este
disponibilă la finalul acestei verificări.

Pentru Claude: în ecranul separat al unui joc blocat, `paywall()` citește greșit
`window.L10N.nt`, astfel titlul/prețul nu sunt afișate corect. Acest ecran este în
afara excepției autorizate pentru meniul Părinți și nu a fost schimbat.
Licențierea materialelor rămâne o verificare separată înainte de lansare.
PR fără merge automat.


## 28 noiembrie 2026 — Pufi 1.0 (3), IAP pentru instalări noi

Sursă: `main` la `11a1f0a`, branch `ios/iap-review-build3`.
Apple a respins buildul 2 la 2.1(b): instalarea nouă avea deja versiunea completă.
Cu acordul lui Hory, promoția care acorda automat acces înainte de 15 decembrie
2026 a fost eliminată pentru instalări noi. Nici data curentă, nici data primei
descărcări nu mai acordă acces. Se păstrează eligibilitatea **deja salvată în
Keychain pe dispozitiv** de versiuni anterioare și achizițiile Apple verificate.
Eligibilitatea promoțională nu se reconstruiește pe un dispozitiv nou.

### Modificări și arhivă

- Build 3, versiune 1.0, minim iOS 17.0; `unlock_all` rămâne non-consumable.
- Sincronizarea web include acum și resursele optimizate `isl/` și `benzi/`,
  excluzând subfolderele `raw/`. `index.html` și `src/` nu sunt modificate.
- Testele acoperă explicit data de 28 noiembrie, când vechea promoție era activă.
  Testele sincronizează resetarea StoreKit, iar testul rambursării așteaptă
  propagarea tranzacției înainte de verificare.
- Buildurile pentru iPhone 18 Pro Max și iPad Pro 13-inch (M5), simulator iOS 27,
  au reușit. Arhiva Release a reușit și semnătura `codesign --verify --deep --strict`
  a trecut. Bundle ID `com.horace.pufistars`, echipa `ZKNL85HJ94`.
- Arhivă locală: `~/Library/Developer/Xcode/Archives/2026-11-28/Pufi 1.0 (3).xcarchive`.
  `WebContent/index.html` este identic cu sursa sincronizată; cele 14 JPEG ale
  benzilor desenate sunt incluse; originale `raw/` excluse. Export compliance:
  `ITSAppUsesNonExemptEncryption = false`.

### Verificări și limite

Testele unitare finale: **10/10 trecute pe iPhone și 10/10 pe iPad**, incluzând
preț 3 USD, achiziție, restaurare într-un serviciu nou, anulare, Ask to Buy,
rambursare și persistența eligibilității Keychain. Testele UI: **4/4 trecute pe iPhone și 4/4 pe iPad**,
instalare nouă blocată + poartă, eligibilitate existentă, utilizator plătitor și
meniu Părinți cu cumpărare/restaurare vizibile. O primă rulare fără
semnare a eșuat la Keychain; testul trece când aplicația simulatorului este semnată.
Rularea extinsă iPad a găsit separat un timeout în testul existent
`ParentsMenuTests/testBirthdayIsRemovedAndLegacyValueIsDeleted`; celelalte patru
teste ale meniului au trecut. Nu s-a modificat jocul web pentru acest timeout.

Nu s-a făcut încă o cumpărare Sandbox pe un dispozitiv fizic cu buildul 3.
Nu s-a validat în Organizer și nu s-a încărcat/trimis buildul 3 în App Store Connect.
Captura IAP și notele de review trebuie verificate înainte de retrimitere.
Keychain poate supraviețui reinstalării: un dispozitiv eligibil din buildul 2
va rămâne deblocat, conform cerinței de păstrare a accesului existent.

### Proposed App Review notes (English)

Build 3 removes the automatic launch promotion for new installations. New users
receive the free activities and can purchase permanent full access through the
non-consumable `unlock_all`. There is no subscription or date-based free unlock.
Open Home > Parents, complete the parental gate, then use Full version > Unlock
everything or Restore purchases. Existing verified purchases and promotional
eligibility already saved on a device by an older version remain valid. Such
legacy eligibility may persist in the Keychain after reinstalling; please test
the new-user purchase flow on a device without that previously saved eligibility.
No sign-in is required. This behavior is the same for review and customers.

Jurnale finale: `/private/tmp/pufi-build3-phone-purchase-final.log`,
`/private/tmp/pufi-build3-pad-purchase-final.log`,
`/private/tmp/pufi-build3-phone-final-tests.log` (UI 4/4; vechea rulare unitară
Ask to Buy eșuată este înlocuită de rerularea unitară finală),
`/private/tmp/pufi-build3-pad-ui-final.log`.

Nu s-au executat pentru acest build: cumpărare Sandbox pe dispozitiv fizic,
Validate App în Organizer, încărcare sau retrimitere la App Review.
Notele în engleză de mai sus sunt propunere pentru dosarul nou, încă nesalvate
în App Store Connect. Captura IAP din dosar trebuie verificată față de buildul 3.


## 30 noiembrie 2026 — pregătire Xcode, Pufi 1.0 (4)

- Joc web: `main` la `0eca129` (RoboPufi: ajutor în 17 jocuri).
  Corecția IAP din PR #14 este păstrată pe branchul `ios/iap-review-build3`.
- `ios/sync_web.sh` executat; versiune 1.0, build 4. Echipa de semnare
  `ZKNL85HJ94` este acum în `project.yml`, pentru ca regenerarea proiectului
  să nu piardă selecția necesară arhivării din Xcode.
- Build Release iPhone simulator: PASS (`/private/tmp/pufi-build4-phone.log`).
- Build Release iPad simulator: PASS (`/private/tmp/pufi-build4-pad.log`).
- Build Release generic iOS: PASS (`/private/tmp/pufi-build4-release.log`).
- Build fără suprascrierea echipei în linia de comandă: PASS
  (`/private/tmp/pufi-build4-xcode-signing.log`).
- Proba de instalare nouă în Release pe simulator curat, efectuată înaintea
  ultimei actualizări web: PASS; jocul premium blocat, poartă pentru părinți,
  cumpărare/restaurare. Log: `/private/tmp/pufi-iap-clean-release-ui.log`.
  Acest rezultat nu reprezintă retestarea tuturor modificărilor RoboPufi noi.
- Pentru buildul 4 nu sunt efectuate: arhivare, Validate App, încărcare,
  retrimitere la review sau probă Sandbox fizică. Hory a cerut proiectul
  deschis în Xcode și va efectua arhivarea și încărcarea.
- Proiectul rămâne la `ios/PufiStars.xcodeproj`, în folderul IOS Apps.
  Fișierele generate nu se comit. PR fără merge.


## 30 noiembrie 2026 — nouă apăsări pe steluța Pufi, build 5

Sursă: main `0eca129` + configurația/corecția IAP din PR #14 (`7b44832`).
Branch: `ios/nine-star-unlock`; numai `ios/` este modificat.
Cerință confirmată de Hory: gestul există și în Release și deblocarea este
permanentă pe dispozitiv. Separat, Hory a cerut să nu se scrie nimic în App Store
Connect; nu s-a făcut nicio modificare acolo, nicio încărcare sau retrimitere.

### Comportament implementat

- Steluța din titlul Pufi (nu contorul alb) primește un marcaj prin WKUserScript.
  Fișierele jocului web nu sunt editate; contractul native.call/native.on rămâne.
- 9 apăsări consecutive, cu cel mult două secunde între ele. Altă atingere,
  ieșirea în fundal sau pauza resetează secvența. 8 apăsări nu deblochează.
- La reușită se salvează un flag Keychain separat, local dispozitivului,
  se actualizează starea premium și se produce feedback haptic. Nu se creează
  tranzacție Apple și nu se modifică progresia internă a nivelurilor.
- Se păstrează accesul la relansare. Funcția nu depinde de dată, rețea,
  cont Apple, mediu Sandbox sau detectarea App Review. Aceeași logică în Release.
- Evenimentele DOM sintetice nu sunt acceptate; utilizarea tastaturii și
  activarea accesibilă a stelei sunt acceptate. Nu se adaugă texte localizabile,
  analitice, reclame sau linkuri externe.

### Verificare

- Builduri Release finale iPhone și iPad: PASS
  (`/private/tmp/pufi-star-phone-release-final.log`,
  `/private/tmp/pufi-star-pad-release-final.log`).
- Primele probe UI au selectat butonul global Acasă din spatele meniului
  de matematică. Testul folosește acum butonul vizibil Înapoi și verifică
  isHittable pentru steluță. Numărarea folosește pointerup pentru atingeri,
  click doar pentru activare accesibilă, fără dublă numărare, touch-action:
  manipulation și fără selecție de text pe stea.
- Teste dedicate: secvență 8/9, resetare la altă țintă, pauză/ceas invers,
  păstrarea flagului în serviciu nou, atingerea reală în WKWebView și relansare.
  iPhone: 10 teste unitare PASS (6 acces + 4 secvență/persistență).
  Proba UI iPhone cu 8/9 apăsări, pornirea jocului și relansare: PASS
  (`/private/tmp/pufi-star-phone-ui-final.log`, 65.202 secunde, TEST SUCCEEDED).
  Log unitar: `/private/tmp/pufi-star-phone-final.log`.
  iPad: 4 teste unitare PASS; proba UI 8/9, pornire joc și relansare PASS
  (`/private/tmp/pufi-star-pad-final.log`, 133.723 secunde).
- Prima încercare de regresie PurchaseServiceTests s-a blocat la cererea
  de autentificare Apple a simulatorului, în AppStore.sync. Nu s-au introdus
  credențiale. Rularea a fost întreruptă; nu se declară PASS pentru această
  regresie StoreKit în buildul 5. Rezultatele istorice din buildurile anterioare
  nu sunt prezentate ca o nouă execuție a tranzacțiilor.
- Cele două simulatoare existente au blocat lansarea testelor; probele au fost
  reluate pe simulatoare noi dedicate. Loguri finale:
  `/private/tmp/pufi-star-phone-ui-final.log`, `/private/tmp/pufi-star-pad-final.log`.
  Încercarea inițială nereușită rămâne în `/private/tmp/pufi-star-phone-clean.log`.

### Distribuție

Implementare locală/PR, nu trimitere sau aprobare pentru App Store.
**Recomandare: nu trimite această variantă publică nedocumentată.** Regula Apple
2.5.19 interzice funcțiile ascunse/nedocumentate; lipsa documentării pentru
review rămâne un blocaj de distribuție, chiar dacă testele tehnice trec.
Sursă oficială verificată la 30 noiembrie 2026:
https://developer.apple.com/app-store/review/guidelines/.
Nu s-a pregătit sau trimis un mesaj către App Review pentru acest gest.
Buildul 5 nu a fost arhivat, validat, încărcat ori trimis la Apple și nu a fost
instalat pe dispozitive fizice. PR fără merge.
