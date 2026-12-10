# antislop-Audit 001: Nachbericht

Datum: 2026-12-10 · Freigegeben: alle Nummern außer 6 · Nummer 6 unverändert.

## Umgesetzt

| Nr. | Was geändert wurde | Geprüft |
|---|---|---|
| 1 | Nicht aufgewertete Telefonnummer (`span.btn`) ohne Rahmen, als große Ziffernzeile; Rahmen erst als `tel:`-Link. Kreis-Zeiger reagiert nur noch auf `a[href], button`. | Desktop-UA: Hero und Kopfzeile `SPAN`, Rand transparent. iPhone-UA: `A tel:+495184359` mit Rahmen, 44 bzw. 55 px hoch. |
| 2 | `min-height: 44px` für `.btn`, `.nav a`, `.foot__nav a`, `.sprung a`, `a.fon`; Navigation unter 380 px enger gesetzt; `scroll-padding-top` nach gemessener Kopfzeilenhöhe (200/156/104 px). | Alle 6 Seiten bei 320/390/768/1440 px: kein Bedienelement unter 44 px (Inline-Textlinks ausgenommen), kein Überlauf. Kopfzeile max. 189 px unter 390, 143 px bis 859, 79 px darüber. |
| 3 | Sende-Zustand: Petrol Nacht statt Hellgrau. | Berechnet: `rgb(0,66,73)` mit Weiß, 11:1; Cursor `progress`. |
| 4 | Unbelegte Aussagen gestrichen oder auf den Fragebogen zurückgeführt (Chronik, Ablauf-Intro, „zwei Tischler", Antwortgeschwindigkeit, Werte, Materiallisten). Restliche Ausschmückungen als Punkt 7 in `README.md`. | Zeilen einzeln gegen den Fragebogen gelesen. |
| 5 | Karte: Ladehinweis (`role="status"`), Fallback-Text nach 12 s, Direktlink bleibt unter der Karte, Fokus auf das iframe. `src` wird vor dem Einhängen gesetzt. | Online: Hinweis sofort sichtbar, nach Laden ausgeblendet, Fokus `IFRAME`. Bei gesperrtem OSM meldet Chrome trotzdem `load` (eigene Fehlerseite im Rahmen); der Direktlink steht dann darunter. |
| 7 | „Wofür wir stehen": zwei Kacheln für die zwei Werte aus dem Fragebogen, neue Variante `.grid--zwei`; Grammatik „ausgerissener Beschlag". | Screenshot 1440 px. |
| 8 | Einblendung des Seitenkopfs entfernt; Hero-Animation nur noch innerhalb von `.hero` (griff vorher auch in Handlungsblöcken der Unterseiten). | Code. |
| 9 | Gründe (Über uns) und Besonderheiten (Leistungen) als neue Zeilenliste ohne Nummern; doppelter Ablauf auf der Leistungsseite durch einen Satz plus Handlung ersetzt. | Screenshots 1440 und 390 px. |
| 10 | „und eines, das wir nicht in der Hand haben"; Meta-Satz über fehlende Zahlen ersetzt. | Gelesen. |
| 11 | CSS: Kicker 0,75 rem. `DESIGN.md`: sechs Routen, Regler-Zeile, Trefferflächen, Ausnahme 2-px-Oberkante, Telefonnummer ohne Telefonfunktion, Sende-Zustand, Seitenkopf ohne Einblendung, Zeilenliste, Werkstatt-Band; Hero-Beschreibung im Layout-Abschnitt korrigiert. | Gelesen. |
| 12 | `PRODUCT.md` nach dem Fragebogen neu: Freden, Leistungen, Zuständigkeiten, keine Reaktionszeit-Zusage, Farben über `DESIGN.md`. | Gelesen. |
| 13 | E-Mail überall als `mailto:` (Anruf-Block Startseite, Fußzeile aller sechs Seiten). | `grep`: jede Seite mit mindestens einem `mailto:`. |
| 14 | `fetchpriority="high"` am Logo auf allen sechs Seiten entfernt; nur das Hero-Foto behält es. | `grep`. |
| 15 | `--schatten-chip`, `--logo-rot`, `.foot__nav a[data-placeholder]` entfernt. | `grep`. |

Konsole: auf allen Seiten keine Fehler. Einzige Meldung ist die beabsichtigte Warnung
zum fehlenden Formspree-Endpoint.

## Delivery Gate (eingegrenzt auf die Änderungen)

- R-02 PASS: kein Gedankenstrich in HTML, CSS, JS, README, PRODUCT (`grep`).
- R-03 PASS: Messung oben, kein Überlauf, alle Bedienelemente ≥ 44 px.
- R-25 PASS: neue Paarungen Weiß/Petrol Nacht 11:1, Petrol hell/Petrol Nacht 5,0:1
  (Zeilenliste).
- R-26/R-35 PASS: Klickpfad aufgezeichnet: leeres Formular zeigt Fehler an vier Feldern,
  Fokus auf Name; gültiges Formular zeigt den Endpoint-Hinweis; „Karte laden" bettet die
  Karte ein, zeigt den Status und behält den Direktlink; `tel:`-Aufwertung nur mit
  Telefon-UA.
- R-27 PASS: Sende-Zustand lesbar, Karte mit Lade- und Fehlerweg.
- R-32/R-39 PASS: Fokus geht nach dem Kartenklick an das iframe; die Nummer ohne Funktion
  sieht nicht mehr wie ein Bedienelement aus.
- R-36/R-38 PASS: unbelegte Aussagen entfernt, Rest in README zur Bestätigung.
- R-05/R-14 PASS: Nummern nur noch bei echten Abfolgen, kein doppelter Viererblock.
- R-19: Motion reduziert; Regler in `DESIGN.md` als MOTION 2 erklärt, solange Nummer 6
  offen ist.
- Unberührte Blöcke (außerhalb dieser Änderungen): Palette, Typografie, Icons, Rechtstexte.

## Offen

- **Nummer 6** (Kreis-Zeiger, Mausrad-Glättung, Dauerschleife) braucht deine Entscheidung.
- **README Punkt 7:** Formulierungen, die der Auftraggeber noch bestätigen sollte.
- **Kartenmarkierung** sitzt im Wald westlich von Freden; die echten Koordinaten der
  Mittleren Dorfstraße 8 fehlen (README Punkt 6).
