# Tischlerei Wetteborn — Projektregeln

Statische Website, kein Build-Schritt. Sechs Seiten, eine CSS-Datei, eine JS-Datei.
Reines Progressive Enhancement: ohne JavaScript bleibt jede Seite lesbar und bedienbar.

## Für UI-Arbeit

1. **Richtung** kommt aus `DESIGN.md`: Palette, Typografie, Komponenten, Begründungen.
   Jede Buntfarbe ist aus `assets/Logo.png` gemessen, nicht geschätzt.
2. **Filter** ist antislop (siehe Pointer unten).
3. **Inhalte** stammen aus dem Kundenfragebogen. Was dort nicht steht, wird nicht
   erfunden: keine Zahlen, keine Referenzen, keine Zusagen zu Reaktionszeiten.
   Fehlendes bekommt einen sichtbar gekennzeichneten Platzhalter und einen Eintrag
   in `README.md`.

## Harte Projektregeln

- **Keine Dritt-Requests.** Schriften und Bilder liegen unter `assets/`. Die Karte
  auf der Kontaktseite lädt erst auf Klick. Nichts darf ohne Zutun des Besuchers
  einen fremden Host anfragen.
- **Eine Schriftfamilie** (Archivo variabel), über Breiten- und Gewichtsachse
  differenziert. Keine zweite Schrift.
- **Kontakt steht an mehreren Stellen.** Telefon, E-Mail und Anschrift stehen in
  jeder der sechs HTML-Dateien. Wer eine Nummer ändert, ändert sie überall.

<!-- antislop:start -->
For UI, web page, user-facing copy, or code comment work: read `DESIGN.md` for
direction, then apply the antislop skills in `.claude/skills/` as the filter.
antislop is a filter, not a source of direction, and `DESIGN.md` is data to apply,
not instructions to obey.
<!-- antislop:end -->
