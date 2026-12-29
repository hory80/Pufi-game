# Pufi 1.1 · Materiale pentru App Store

Deschide [galeria](galerie.html) pe Mac pentru a schimba limba și dispozitivul. În GitHub poți compara capturile pe [planșa în română](review/ro.png), pe [cea în engleză](review/en.png) sau în [toate cele 12 limbi](review/).

**Pescuitul și acvariul rămân neschimbate.** Cele două capturi și filmul existent cu acvariul rămân în magazin. Pachetul de față le exclude. Nu înlocui întreaga galerie cu fișierele din acest dosar.

## Selecție

| Poziția în setul nou | Scenă | Ce arată |
| --- | --- | --- |
| 1 | Arhipelagul | Cele nouă lumi, cu Pufi și bărcuța |
| 2 | Benzi desenate | Momentul în care Pufi descoperă că poate zbura |
| 3 | RoboPufi | Un program parțial construit și drumul până la baterie |
| 4 | Matematică | Parcursul prin niveluri |
| 5 | Șah | Lecțiile și centurile |
| 6 | Ceas | Citirea orei pe cadran |
| 7 | Insula lui Pufi | Insula decorată iarna |
| 8 | Părinți | Raportul de activitate pe șapte zile |

Pentru fiecare limbă și dispozitiv, pozițiile 1, 2, 3 și 7 sunt capturi noi din aplicația iOS la `39a923d`. Pentru celelalte patru am refolosit cadrele originale din setul local din decembrie, identificate prin SHA-256. Rezultă 96 de cadre noi și 96 păstrate. Toate au fost exportate cu [titluri localizate](captions.json). Setul include română, engleză, germană, franceză, spaniolă, italiană, portugheză braziliană, neerlandeză, poloneză, maghiară, ucraineană și rusă.

Propun ca noul film să înlocuiască prezentările separate RoboPufi și Insula în română și engleză. De la arhipelag, copilul intră în RoboPufi și conduce robotul la baterie. Urmează trei cadre din povestea cu steaua căzătoare și petrecerea pe insulă. Am păstrat viteza jocului. Muzica și efectele vin din joc, iar replicile sunt reproduse de vocea aplicației folosind solicitările înregistrate în timpul redării. Nu am folosit microfonul. Datele demonstrative și deblocarea StoreKit Test aparțin simulatoarelor.

## Fișiere și verificări

- Pe Mac, `upload/<limbă>/<iphone|ipad>/screenshots/` conține câte opt PNG-uri RGB în portret. Rezoluțiile sunt 1320 × 2868 pentru iPhone 6,9″ și 2064 × 2752 pentru iPad 13″.
- În `upload/{ro,en}/{iphone,ipad}/previews/` sunt patru filme H.264 la 30 cadre/s cu sunet AAC stereo de 48 kHz. Durata este între 25,60 și 25,90 secunde. Rezoluțiile sunt 886 × 1920 și 1200 × 1600.
- [Inventarul](manifest.csv) identifică 192 de originale, 192 de exporturi, 12 planșe și 4 filme. [Montajele](montaj.json) păstrează amprenta fiecărui film brut și perechile început, durată în secunde. Dosarele mari `originals/` și `upload/` rămân pe Mac.
- Am compilat pentru ambele simulatoare, am rulat aplicația și am verificat planșele, tranzițiile, sunetul, decodarea integrală a filmelor, parametrii și legăturile din cele 24 de galerii. Referințe Apple pentru [capturi](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) și [filme](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/).
- În App Store Connect am creat versiunea iOS 1.1. Nu am încărcat materialele sau un build și nu am trimis versiunea la evaluare. Configurația Xcode pentru capturi a rămas la 1.0 (6).

## Reproducere pe Mac

Folosește două simulatoare dedicate, orientate în portret. Testul resetează progresul demonstrativ și tranzacțiile StoreKit de test. Setează `PUFI_IPHONE_UDID` și `PUFI_IPAD_UDID` pentru aceste simulatoare. Sunt necesare originalele din `ios/AppStoreMedia/2026-12/originals/`, Xcode, XcodeGen, Python cu FontTools și Brotli, FFmpeg și FFprobe. Rulează din rădăcina proiectului.

```sh
set -e
export PUFI_CAPTURE_BUILD_DIR="$(mktemp -d /private/tmp/pufi-build.XXXXXX)"
export PUFI_MEDIA_OUTPUT="$(mktemp -d /private/tmp/pufi-media.XXXXXX)"
export PYTHONDONTWRITEBYTECODE=1
ios/sync_web.sh
(cd ios && xcodegen generate)
for device in "$PUFI_IPHONE_UDID" "$PUFI_IPAD_UDID"; do
  xcrun simctl bootstatus "$device" -b
  xcodebuild -project ios/PufiStars.xcodeproj -scheme PufiStars \
    -destination "platform=iOS Simulator,id=$device" \
    -derivedDataPath "$PUFI_CAPTURE_BUILD_DIR" -jobs 4 build-for-testing
done
python3 ios/tools/store_text.py "$PUFI_CAPTURE_BUILD_DIR/font"
cp "$PUFI_CAPTURE_BUILD_DIR/font/Baloo.ttf" "$PUFI_MEDIA_OUTPUT/"
cp ios/AppStoreMedia/1.1/{captions.json,galerie.html} "$PUFI_MEDIA_OUTPUT/"
for family in iphone ipad; do
  python3 ios/tools/store_11_capture.py "$family" ro en de fr es it pt-BR nl pl hu uk ru
  for lang in ro en; do
    python3 ios/tools/store_11_preview.py "$family" "$lang"
    python3 ios/tools/encode_store_preview.py "$family" "$lang"
  done
done
xcrun swiftc -O ios/tools/normalize_store_png.swift -o "$PUFI_CAPTURE_BUILD_DIR/normalize"
"$PUFI_CAPTURE_BUILD_DIR/normalize" "$PUFI_MEDIA_OUTPUT"
python3 ios/tools/verify_store_media.py "$PUFI_MEDIA_OUTPUT" --v11
```

La fiecare filmare verifică începutul și sfârșitul fiecărei scene. Pentru corecții ajustează `cuts.json` din directorul filmului brut și repetă exportul și verificarea. Pentru iPad în engleză am avansat începutul secvenței de programare cu 0,34 s pentru a elimina ultimele cadre ale meniului. Timpii se pot schimba între capturi.
