# -KABÄUSKE- Tischplaner

Tischplanung für den Theaterkreis **-KABÄUSKE-** (Neuss-Reuschenberg): Gästeliste als Excel hereinziehen. Das Tool erkennt Gruppen und Sitzwünsche und verteilt alle Gäste automatisch auf die Bistrotische im Saal.

[Für Besucher · Reservierung](https://alexanderleusch.github.io/kabaeuske/) | [Für das Team · Tischplanung](https://alexanderleusch.github.io/kabaeuske/planer.html)

[Regelbuch](RULES.md) · [Deutsche Projektanleitung](docs/WALKTHROUGH.md) · [Bebilderte Schritt-für-Schritt-Anleitung](https://alexanderleusch.github.io/kabaeuske/#anleitung)

**Ältere PDF zur ursprünglichen Tischplanung:** [docs/Tischplaner_Funktionsweise.pdf](docs/Tischplaner_Funktionsweise.pdf)

## Öffentliche Buchung und Masterzugang

[Ticketbuchung öffnen](https://alexanderleusch.github.io/kabaeuske/#buchung). Für die [Saison 2026](https://www.kabaeuske.de/termine) läuft ausschließlich ein Test mit fiktiven Namen. Eine Erwachsenenkarte kostet im Beispiel 12,00 € mit Bar- oder Kartenzahlung vor Ort. Die Seniorenvorstellung ist gesperrt. Es gibt keine gültigen Tickets oder echten Zahlungen.

Je Vorstellung stehen 136 Plätze zur Verfügung. Besucher wählen einen nummerierten Platz oder ein Ticket mit späterer Zuteilung. Die Bestätigung lässt sich als HTML speichern. Den persönlichen Stornocode vertraulich behandeln. Für eine Stornierung zuerst den gebuchten Termin wählen.

Im separaten [Tischplaner](https://alexanderleusch.github.io/kabaeuske/planer.html) mit dem Masterschlüssel anmelden. Im Saalplan die Vorstellung auswählen und **Laden & verteilen** drücken. Das übernimmt die Reservierungen und verteilt flexible Tickets automatisch. Bestehende Pläne werden erst nach Rückfrage ersetzt. Feste Plätze bleiben erhalten. Die Zuordnung flexibler Tickets bleibt im lokalen Plan. Neue Buchungen oder Stornierungen erfordern einen erneuten Import. Vorher den bisherigen Stand exportieren. Ein lokaler Neustart löscht keine Onlinebuchungen.

## Betrieb und E-Mail

GitHub Pages liefert die Oberfläche. Der separate Sites-Worker läuft mit D1 (Binding DB). GitHub-Pushes aktualisieren nur das Frontend automatisch. Für eine neue Datenbank zuerst backend/schema.sql und danach backend/0001_terms.sql anwenden. Der Worker unter backend/worker.mjs verwendet backend/confirmation.mjs. Für Sites beide als ein ES-Modul bündeln, den Worker separat veröffentlichen und die erlaubte Herkunft mit der GitHub-Pages-Domain abgleichen.

Den geheimen Wert BOOKING_ADMIN nur im Hosting hinterlegen. Vor einem Schlüsselwechsel lokale Pläne exportieren. Der Schlüssel dient auch zur Verschlüsselung des lokalen Plans.

Der vorbereitete [Resend-Versand](https://resend.com/docs/api-reference/emails/send-email) ist ausgeschaltet. Nach Einrichtung der Absenderdomain RESEND_API_KEY als Secret und MAIL_FROM als verifizierten Absender konfigurieren. Erst nach Einrichtung von Missbrauchsschutz, Prüfung der Vorlagen und Datenschutzinformationen SEND_CONFIRMATIONS auf 1 setzen und den Dienst neu veröffentlichen. Die E-Mail-Adresse wird dann für den Versand abgefragt. Sie wird nicht in der Buchungstabelle gespeichert. Ein Fehler im Versand macht die Buchung nicht rückgängig.

Der gemeinnützige Verein bietet ausschließlich kostenlose Reservierungen ohne Kaufverpflichtung an. Vor der nächsten Saison die [Hostingbedingungen](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) und die Verarbeitung mit allen Dienstleistern klären. Außerdem die Termine, Preise, Texte, Verbindlichkeit, Stornoregeln und Buchungsschluss in Oberfläche und Worker aktualisieren. Die angezeigten Tischpositionen im Foto sind geschätzt. Den Standardplan vor der Freigabe mit der tatsächlichen Bestuhlung abgleichen.

## Ablauf der Tischplanung

1. **Gästeliste:** Excel-Datei hereinziehen oder das Beispiel mit 132 fiktiven Gästen laden. Neben jedem Präferenz-Text steht, was erkannt wurde. Hinweise zeigen unklare oder unbekannte Namen. Der Text lässt sich direkt korrigieren.
2. **Tische:** Bereiche (Parkett, Empore 1–3), Platzzahl und Merkmale (vorne, hinten, Empore, barrierefrei, Rand) je Tisch. Voreingestellt sind 18 Tische mit 136 Plätzen. Bitte an den echten Saal anpassen.
3. **Saalplan:** automatische Verteilung, Darstellung wie im Zuschauerraum (Bühne, Parkett, drei Emporen). Gäste lassen sich per Drag & Drop verschieben und werden dabei fixiert. Danach Export als Excel (Tischplan, Gäste A–Z, Wunsch-Check) oder Druck (Tischplan, Einlassliste, Tischkarten).

**Startseite und Neu starten:** Das Logo öffnet den Saalplan. Über „⌂ Startseite“ erreichst du den Excel-Import. Dort steht die aktuelle Planung mit „Weiter bearbeiten“. „⟲ Neu starten“ löscht nach einer Rückfrage Gästeliste, Tischplan, Fixierungen und geänderte Tische vollständig.

## Excel-Format

| Spalte | Pflicht | Bedeutung |
|---|---|---|
| Vorname, Nachname | ja | eine Zeile pro Person |
| Gruppe / Buchung | nein | gleicher Eintrag = sitzt sicher am selben Tisch |
| Präferenzen | nein | Freitext, z. B. `mit Familie Becker; vorne`, `nicht neben Uwe Brandt`, `barrierefrei`, `Tisch 12` |
| Bemerkung | nein | wird nur angezeigt und exportiert |

Vorlagen: [leere Vorlage](vorlage/Kabaeuske_Gaesteliste_Vorlage.xlsx) · [Beispiel mit fiktiven Gästen](vorlage/Kabaeuske_Gaesteliste_Beispiel.xlsx). Das Blatt „Anleitung“ erklärt alle erkannten Formulierungen.

## Datenschutz

Excel-Dateien werden im Browser verarbeitet. Die öffentliche Buchung speichert Testname, Vorstellung, Sitzwahl, den Prüfwert des Buchungscodes, Zeitpunkt und Testbedingungen zentral. Öffentlich abrufbar sind nur freie Kapazität und belegte Platznummern. Keine echten Gästelisten oder Schlüssel ins Repository einchecken.

[Datenschutzhinweise](datenschutz.html) und [Impressum](impressum.html) sind öffentlich verfügbar. Testbuchungen verfallen nach 24 Stunden und werden beim nächsten Dienstzugriff aus der aktiven Datenbank gelöscht. Die Masteranmeldung endet nach 15 Minuten Inaktivität.

## Projektstruktur

```
index.html                 Öffentliche Reservierung
planer.html                Interner Tischplaner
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
node tools/test-bookings.mjs  # lokaler Buchungstest mit SQLite ab Node 22.13
npm run sample             # erzeugt die Excel-Dateien in vorlage/ neu
node tools/serve.mjs       # lokal starten: http://localhost:5173
```

Die PDF-Erklärung wird aus `docs/Funktionsweise.html` erzeugt, z. B. mit
`msedge --headless --no-pdf-header-footer --print-to-pdf=docs/Tischplaner_Funktionsweise.pdf docs/Funktionsweise.html`.
