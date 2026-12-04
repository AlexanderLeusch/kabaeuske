# -KABÄUSKE- Tischplaner

Tischplanung für den Theaterkreis **-KABÄUSKE-** (Neuss-Reuschenberg): Gästeliste als Excel hereinziehen. Das Tool erkennt Gruppen und Sitzwünsche und verteilt alle Gäste automatisch auf die Bistrotische im Saal.

**Zur App:** https://alexanderleusch.github.io/kabaeuske/

**So funktioniert es (PDF):** [docs/Tischplaner_Funktionsweise.pdf](docs/Tischplaner_Funktionsweise.pdf)

## Ablauf

1. **Gästeliste:** Excel-Datei hereinziehen oder das Beispiel mit 132 fiktiven Gästen laden. Neben jedem Präferenz-Text steht, was erkannt wurde. Hinweise zeigen unklare oder unbekannte Namen. Der Text lässt sich direkt korrigieren.
2. **Tische:** Bereiche (Parkett, Empore 1–3), Platzzahl und Merkmale (vorne, hinten, Empore, barrierefrei, Rand) je Tisch. Voreingestellt sind 18 Tische mit 136 Plätzen. Bitte an den echten Saal anpassen.
3. **Saalplan:** automatische Verteilung, Darstellung wie im Zuschauerraum (Bühne, Parkett, drei Emporen). Gäste lassen sich per Drag & Drop verschieben und werden dabei fixiert. Danach Export als Excel (Tischplan, Gäste A–Z, Wunsch-Check) oder Druck (Tischplan, Einlassliste, Tischkarten).

**Startseite und Neu starten:** Über „⌂ Startseite“ oder das Logo kommst du jederzeit zurück zum Start. Dort steht die aktuelle Planung mit „Weiter bearbeiten“. „⟲ Neu starten“ löscht nach einer Rückfrage Gästeliste, Tischplan, Fixierungen und geänderte Tische vollständig.

## Excel-Format

| Spalte | Pflicht | Bedeutung |
|---|---|---|
| Vorname, Nachname | ja | eine Zeile pro Person |
| Gruppe / Buchung | nein | gleicher Eintrag = sitzt sicher am selben Tisch |
| Präferenzen | nein | Freitext, z. B. `mit Familie Becker; vorne`, `nicht neben Uwe Brandt`, `barrierefrei`, `Tisch 12` |
| Bemerkung | nein | wird nur angezeigt und exportiert |

Vorlagen: [leere Vorlage](vorlage/Kabaeuske_Gaesteliste_Vorlage.xlsx) · [Beispiel mit fiktiven Gästen](vorlage/Kabaeuske_Gaesteliste_Beispiel.xlsx). Das Blatt „Anleitung“ erklärt alle erkannten Formulierungen.

## Datenschutz

Alles läuft im Browser. Die Excel-Datei wird nicht hochgeladen, es gibt keinen Server und keine Datenbank. Schriften und Bibliotheken liegen im Projekt, es wird nichts von fremden Servern nachgeladen. **Echte Gästelisten bitte nicht in dieses Repository hochladen.** Hier liegen nur fiktive Beispieldaten.

## Projektstruktur

```
index.html                 Oberfläche
css/style.css              Gestaltung (Lila wie kabaeuske.de, Saal wie der Zuschauerraum)
js/parse.js                Excel einlesen, Präferenzen erkennen, Namen zuordnen
js/allocate.js             Verteilung (gierige Startlösung + Simulated Annealing), Bewertung
js/app.js                  Bedienung, Saalplan, Drag & Drop, Export, Druck
vendor/xlsx.full.min.js    SheetJS 0.20.3 (Excel lesen/schreiben)
fonts/                     Raleway und Lato (SIL Open Font License)
vorlage/                   Excel-Vorlage und Beispiel
docs/                      Erklärung als PDF (und HTML-Quelle)
tools/                     Beispiel erzeugen, Tests, lokaler Server
```

## Entwicklung

Voraussetzung: Node.js.

```bash
npm install                # nur für Beispiel-Erzeugung und Tests
npm test                   # prüft Präferenz-Erkennung und Verteilung mit dem Beispiel
npm run sample             # erzeugt die Excel-Dateien in vorlage/ neu
node tools/serve.mjs       # lokal starten: http://localhost:5173
```

Die PDF-Erklärung wird aus `docs/Funktionsweise.html` erzeugt, z. B. mit
`msedge --headless --no-pdf-header-footer --print-to-pdf=docs/Tischplaner_Funktionsweise.pdf docs/Funktionsweise.html`.
