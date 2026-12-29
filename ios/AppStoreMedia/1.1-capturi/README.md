# Pufi 1.1 (6) · App Store

Apple a înregistrat trimiterea pentru evaluare pe 29 decembrie 2026, la 22:24:47 CET. La verificarea de după trimitere, [versiunea iOS și dosarul](https://appstoreconnect.apple.com/apps/6831141594/distribution/ios/version/inflight) erau în starea `WAITING_FOR_REVIEW`. Publicarea după aprobare a rămas automată. Versiunea 1.0 rămâne cea publicată la momentul trimiterii.

## Materiale

[Planșa în română](review/ro.png) și [planșa în engleză](review/en.png) arată fiecare scenă pe iPhone și iPad. Toate cele 12 planșe sunt în [review](review/). Setul complet de mai jos îl înlocuiește pentru această versiune pe cel parțial din 1.1.

1. Arhipelagul
2. Benzi desenate
3. RoboPufi
4. Pescuitul literelor
5. Acvariul cu decorurile noi
6. Matematică
7. Șah
8. Ceas
9. Insula lui Pufi
10. Raportul pentru părinți

[Titlurile](captions.json), [noutățile și paragraful despre cumpărare](release.json) și [instrucțiunile de evaluare](review-notes.txt) corespund materialelor trimise. [Inventarul](manifest.csv) păstrează dimensiunile și amprentele SHA-256. Pe Mac, exporturile trimise sunt în `upload/<limbă>/<dispozitiv>/screenshots/`, iar cadrele fără titluri sunt în `originals/`. Exporturile alternative de iPhone de 6,9″ sunt în `iphone-69/`. Fișierele mari rămân locale.

## Verificări

- Aplicația iOS a fost compilată pentru două simulatoare. Cele 24 de sesiuni de captură din aplicație au trecut, câte una pentru fiecare combinație limbă–dispozitiv. Datele de progres sunt demonstrative. Accesul complet a fost simulat prin StoreKit Test. Această operațiune nu a inclus o nouă suită completă de regresie pe dispozitive fizice.
- Jocul web din arhiva locală 1.1 (6) corespunde fișierului de la revizia `3d4b7fe8bfd026d8515a42f219d6f9f142d81f86`. Semnătura arhivei locale a fost verificată cu macOS. Buildul distribuit a fost valid și selectat în App Store Connect.
- 120 de PNG-uri de iPhone la 1206 × 2622 și 120 de iPad la 2064 × 2752. Toate cele 240 sunt RGB, fără transparență. Am verificat starea finală `COMPLETE`, ordinea și suma de control a fiecărui fișier primit de Apple. Cele 72 de previzualizări video existente au rămas în starea `COMPLETE`.
- Am recitit descrierile și noutățile în cele 12 limbi, notele pentru evaluare și datele de contact. Paginile publice de suport și confidențialitate au răspuns cu succes. Produsul `unlock_all` era deja aprobat.
- La cererea titularului am trimis un singur element, aplicația iOS 1.1, build 6. Trimiterea este confirmată. Aprobarea și publicarea rămân în așteptare. Pentru corecții înainte de aprobare, verifică starea dosarului în App Store Connect și opțiunea de retragere.

## Referințe

Identificatorul aplicației este `6831141594`. Buildul Apple este `66cc084c-37b6-4e1d-8dc8-a9750f712c77`, iar dosarul este `2a5f186e-45b9-4788-ae06-bee732156675`.

Am consultat documentația Apple la 29 decembrie 2026 pentru [încărcarea fișierelor](https://developer.apple.com/documentation/appstoreconnectapi/uploading-assets-to-app-store-connect), [informațiile versiunii](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information) și [trimiterea la review](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app).
