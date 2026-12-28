# Pufi • Materiale pentru App Store

Pachetul este pentru verificare și încărcare manuală. Nu conține comenzi care publică în App Store Connect.

## Alegerea materialelor

- **Capturile finale** sunt pe Mac, în `upload/<limbă>/iphone/screenshots/` și `upload/<limbă>/ipad/screenshots/`. Numerele de la începutul fișierelor dau ordinea recomandată pentru magazin.
- **Peisaj**. Cele trei alternative din `upload/ro/ipad/landscape/` pot înlocui imaginile cu același număr din setul portret. Arhipelagul și Matematica folosesc bine lățimea ecranului. La Șah prefer portretul pentru a vedea mai multe stații.
- **Filmele** sunt în `upload/{en,ro}/{iphone,ipad}/previews/`. Verifică limba și dispozitivul înainte de încărcare.
- **Textele** sunt în `whats-new/`. Fișierul `captions.json` păstrează ordinea scenelor din cerință. Ordinea pentru magazin este 1, 3, 4, 5, 6, 7, 8, 9, 2.
- **Planșele** din [review](review/) sunt pentru control. Fiecare pereche arată aceeași scenă pe telefon și tabletă. Pe ultima linie a planșei în română se află variantele peisaj.
- **Inventarul** din [manifest.csv](manifest.csv) include rezoluțiile, dimensiunile în octeți și sumele SHA-256. Fișierele mari rămân local. Originalele și înregistrările de lucru sunt separate de materialele finale.

Progresul demonstrativ aparține exclusiv simulatoarelor. Nu provine de la un copil. Accesul complet se verifică în StoreKit Test. Raportul folosește șapte zile de activitate simulată.

## Reproducere pe Mac

Folosește două simulatoare dedicate acestui scop. Testul înlocuiește progresul demonstrativ și resetează tranzacțiile StoreKit locale. Înainte de captură, orientează ambele simulatoare în portret și verifică rezoluțiile native. Pentru alternativele peisaj, rotește simulatorul iPad înainte de sesiune.

Pornește din rădăcina proiectului, cu Xcode, XcodeGen, Python 3.11+, FontTools cu suport WOFF2, Brotli, FFmpeg și FFprobe. Variabilele `PUFI_IPHONE_UDID` și `PUFI_IPAD_UDID` trebuie să identifice simulatoarele dedicate. Folosește un director de lucru gol pentru fiecare serie nouă.

```sh
export PUFI_CAPTURE_BUILD_DIR="$(mktemp -d /private/tmp/pufi-build.XXXXXX)"
export PUFI_MEDIA_OUTPUT="$(mktemp -d /private/tmp/pufi-media.XXXXXX)"
export PYTHONDONTWRITEBYTECODE=1
ios/sync_web.sh
(cd ios && xcodegen generate)
for device in "$PUFI_IPHONE_UDID" "$PUFI_IPAD_UDID"; do
  xcrun simctl bootstatus "$device" -b
  xcodebuild -project ios/PufiStars.xcodeproj -scheme PufiStars \
    -destination "platform=iOS Simulator,id=$device" \
    -derivedDataPath "$PUFI_CAPTURE_BUILD_DIR" -jobs 3 build-for-testing
done
python3 ios/tools/store_text.py "$PUFI_MEDIA_OUTPUT"
python3 ios/tools/app_store_capture.py iphone
python3 ios/tools/app_store_capture.py ipad
```

Pentru o singură reluare, folosește de exemplu `python3 ios/tools/app_store_capture.py iphone --languages ro --scenes 8`. Numerele de aici sunt cele din task. Pentru o sesiune interactivă de test, pornește `python3 ios/tools/start_store_capture.py ipad ro` și așteaptă confirmarea tranzacției și inițializarea jocului. Din alt terminal, cu aceleași variabile, folosește următoarele comenzi pentru alternativele de pe tabletă.

```sh
PYTHONPATH=ios/tools python3 - <<'PY'
from app_store_capture import Capture
s = Capture("ipad")
s.prepare("ro")
s.home(True)
s.math(True)
s.reset()
s.chess(True)
s.command(action="stop")
PY
```

Pentru film pornește o sesiune interactivă în portret, pe dispozitivul și în limba dorite. Exemplul de mai jos folosește iPhone și română. Repetă pe iPad și pentru engleză. Verifică momentele din `marks.json` față de film. Poți salva selecția locală în `cuts.json` ca perechi de secunde de început și durată, în ordine cronologică.

```sh
python3 ios/tools/app_store_preview.py iphone ro
python3 ios/tools/app_store_capture.py iphone --action stop
python3 ios/tools/encode_store_preview.py iphone ro
```

Generează imaginile cu titlu din cadrele originale. Comanda fără limbi procesează tot setul. Pentru o planșă folosește, de exemplu, `ro` după directorul de ieșire. Verifică toate planșele, în special animațiile de victorie și acele ceasului.

```sh
xcrun swiftc -O ios/tools/normalize_store_png.swift -o "$PUFI_CAPTURE_BUILD_DIR/normalize"
"$PUFI_CAPTURE_BUILD_DIR/normalize" "$PUFI_MEDIA_OUTPUT"
python3 ios/tools/verify_store_media.py "$PUFI_MEDIA_OUTPUT"
```

Surse Apple pentru [capturi](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/), [filme](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/) și [datele procesate local](https://developer.apple.com/app-store/app-privacy-details/).
