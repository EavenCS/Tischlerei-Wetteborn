# antislop-Audit 002: Nachbericht

Datum: 2026-12-10 · Freigegeben: A1–A4, Hobelspäne entfernen, Mausrad-Glättung
entfernen. Bleibt: Punktraster mit Mitlauf, Hero-Auftritt, Kreis-Zeiger.
Zusätzlich auf Zuruf: Sprungleiste der Leistungsseite und Stechbeitel-Foto entfernt.

## Umgesetzt

| Punkt | Änderung | Geprüft |
|---|---|---|
| A1 | Leistungskacheln der Startseite sind Links (Überschrift-Link, `::after` über die ganze Kachel) auf `leistungen.html#…`; „Beratung & Planung" springt zum Formular. Hover nur noch auf `.card--link`; Wertekacheln „Über uns" bleiben flach. | Trefferfläche: Ecken und Mitte jeder sichtbaren Kachel treffen den Link. Hover Startseite: Kachel-Schatten; Hover „Über uns": `none`, Zeiger nicht aktiv. Fenster-Kachel → `/leistungen.html#fenster`, Ziel 104 px unter dem Seitenkopf, Kopfzeile 79 px. Beratung → Fokus im Namensfeld. |
| A2 | Untertitel gestrichen: „Wie es dazu kam", „Wofür wir stehen", „Warum mit uns arbeiten?" (Über uns), „Was bei uns besonders ist" (Leistungen). Regel in DESIGN.md. | Über uns: Untertitel nur noch bei „Wer wir sind" und im Handlungsblock. |
| A3 | Kontaktzeilen unter beiden Personen entfernt (Über uns, Kontakt); ein Satz nennt Nummer und E-Mail einmal. `.person__k` aus dem CSS entfernt. | Jede Seite enthält Telefon, E-Mail und Anschrift weiterhin (Fußzeile). |
| A4 | H1 „Über uns": „Seit 1900 eine Tischlerei. Seit 2026 in neuer Hand."; doppelter Hero-Fakt entfernt; „Jetzt" aus beiden Buttons. | Hero-Fakten: „Freden · Landkreis Hildesheim", „Kurzfristige Beratung, schnelles Angebot". |
| B2 | Hobelspäne: Markup, CSS, Keyframes entfernt. | `.spaene` auf allen Seiten: 0. |
| Nr. 6 | Mausrad-Glättung entfernt; Kreis-Zeiger bleibt, Bildschleife ruht bei stillstehender Maus. | Wheel `defaultPrevented: false`, Seite scrollt nativ. `requestAnimationFrame` in 1,5 s Ruhe: 0 Aufrufe. |
| Zuruf | Sprungleiste Leistungsseite entfernt (Markup, CSS, DESIGN.md). | `.sprung`: 0. |
| Zuruf | Stechbeitel-Foto-Band auf Start- und Leistungsseite entfernt (Markup, CSS, DESIGN.md, README). Dateien `hobelbank-*.jpg` bleiben liegen, weil nicht versioniert; README vermerkt sie als löschbar. | Abschnittsfolge ohne Band, keine fehlenden Bilder. |

Alle sechs Seiten bei 320, 390 und 1440 px: kein Überlauf, kein Bedienelement unter
44 px, keine Konsolenfehler.

## Delivery Gate (eingegrenzt auf die Änderungen)

- R-02 PASS: kein Gedankenstrich in den geänderten Texten.
- R-03 PASS: Messung oben.
- R-12/R-26/R-39 PASS: Hover-Schatten nur noch auf Elementen mit echtem Ziel.
- R-16/R-05 PASS: Zählsätze und Floskel-Überschrift entfernt, Untertitel nur mit Information.
- R-19 PASS: Hobelspäne und Mausrad-Glättung weg, Zeiger-Schleife ohne Dauerlauf;
  MOTION 2 in DESIGN.md begründet (Hero-Auftritt, Punktraster, Kreis-Zeiger).
- R-35 PASS: Klickpfad aufgezeichnet (Kacheln, Beratung, Mausrad, Hover).
- R-38 PASS: keine neuen Inhalte; H1 und Lead „Über uns" nach dem Fragebogen
  („Übernahme der Tischlerei Uwe Wetteborn, GmbH-Gründung aufgrund von Partnerschaft").

## Bewusst behalten (Entscheidung Auftraggeber)

- Punktraster mit Mitlauf beim Scrollen (R-07, Begründung in DESIGN.md)
- Hero: Fett/Leicht und Blendenauftritt
- Kreis-Zeiger
