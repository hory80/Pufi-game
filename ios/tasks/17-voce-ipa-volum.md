# Task 17 · Pronunții și volum în Pufi

## Integrare cu jocul

Verifică o singură dată suportul IPA la inițializarea vocii. Dacă răspunsul conține `ipa: true`, trimite textul original și pronunțiile în același apel. Pe versiunile mai vechi, păstrează scrierea ajutătoare „Pa-ris”.

```js
const caps = await window.native.call("speak.caps", {});
if (caps?.ipa) {
  await window.native.call("speak", {
    text: "din Paris", lang: "ro", ipa: { Paris: "paˈris" }
  });
}
```

Dicționarul se aplică numai cererii curente. Potrivirea respectă literele mari și mici și limitele de cuvânt. Jocul poate înlocui o regulă iOS, de exemplu pentru „ora”. Textul și pozițiile UTF-16 rămân intacte. Partea web trebuie să trimită dicționarul când folosește noua comandă.

## Redare

- Pentru vocea simplă (`.default`) fără evidențiere, Pufi dublează amplitudinea pasajelor slabe (aproximativ +6 dB) și limitează progresiv vârfurile. Câștigul este fix. Diferența percepută depinde de voce și de difuzor.
- Vocile Enhanced și Premium și toate cererile cu `words: true` folosesc redarea nativă. Astfel, `speak.word` urmărește cuvântul auzit. În acest caz vocea simplă rămâne la volumul inițial.
- Fiecare pauză de 220 ms începe după redarea propoziției. Oprirea anulează inclusiv pauza și restul cozii. Dacă amplificarea nu poate porni, propoziția și restul textului se redau nativ. La întreruperea unei redări deja începute, cererea se încheie cu `false`.
- Redarea păstrează sesiunea activă de citire și folosește numai vocile iOS. Nu cere acces la microfon.

## Verificări pe simulatoare

Pe iPhone 18 Pro Max și iPad Pro 13″ (M5), cu sistemul 27.0, au trecut compilarea și 37 de teste din `PufiStarsTests` pe fiecare simulator. Singura sesiune omisă automat este cea pentru capturi App Store.

- În „din Paris”, atributul IPA și evenimentul trimis de iOS către joc au poziția 4 și lungimea 5. Testele acoperă și suprascrierea unei reguli, literele mari, diacriticele, emoji și potrivirile repetate.
- Am verificat câștigul și vârfurile pe semnal sintetic, am redat vocile simple franceză și japoneză cu sesiunea în `.playAndRecord` și am verificat oprirea urmată de o cerere nouă.
- Testele nu măsoară volumul perceput la difuzor sau calitatea capturii prin microfonul fizic. Acestea rămân pentru proba de mai jos.

## Probă pe iPad real

1. Alege româna în joc. Pentru comparație, folosește o voce română Enhanced sau Premium și vocile simple pentru franceză și japoneză. Păstrează același volum pe iPad pe durata probei.
2. Intră în **Steaguri → Franța → Monumente → Turnul Eiffel**. Compară „Tour Eiffel” cu fraza în română de după. Volumul ar trebui să fie apropiat, fără distorsiuni.
3. Intră în **Japonia → Fotbaliști**. Ascultă un nume japonez. Alege apoi alt nume în timpul redării. Primul trebuie să se oprească imediat, fără suprapuneri.
4. În **Citește**, deschide o poveste. La redarea cu voce verifică evidențierea fiecărui cuvânt. În **Citesc eu**, citește două propoziții cu o pauză între ele. Verifică marcarea cuvintelor, apoi ascultă ambele propoziții în **Ascultă-mă**.
5. La **Ceas → Baloane**, ascultă „ora două”. După conectarea dicționarului în joc, ascultă și „din Paris” în română.
