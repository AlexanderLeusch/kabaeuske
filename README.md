# Kabäuske · Reservierung und Tischplanung

Theaterkreis -KABÄUSKE- e. V. · Neuss-Reuschenberg

| Für Besucher | Für das Team |
| --- | --- |
| **[Platz reservieren →](https://alexanderleusch.github.io/kabaeuske/)** | **[Tischplanung öffnen →](https://alexanderleusch.github.io/kabaeuske/planer.html)** |
| Termin auswählen, Platz sichern oder später zuteilen lassen | Excel importieren, Sitzwünsche prüfen und Tischkarten drucken |
| [Anleitung in fünf Schritten](https://alexanderleusch.github.io/kabaeuske/#anleitung) | [Projektanleitung](docs/WALKTHROUGH.md) · [Regelbuch](RULES.md) |

[Gesamtes Projektwissen und Betriebsanleitung](PROJEKTWISSEN.md)

## Reservierungen für Besucher

Die Terminauswahl zeigt die freien Karten je Vorstellung. Sie erneuern sich bei offener Seite von selbst, der gewählte Termin alle 30 Sekunden, die übrigen alle fünf Minuten. Über **Aktualisieren** lädst du alle Zahlen sofort neu. Die 3D-Ansicht zeigt den Saal von der Bühne aus. Wähle eine Tischnummer und dann einen freien Stuhl. Über **Plan** erreichst du die zweidimensionale Übersicht. Erst die Bestätigung sichert deine Reservierung für 24 Stunden im Testbetrieb.

[Ticketbuchung öffnen](https://alexanderleusch.github.io/kabaeuske/#buchung). Für die [Saison 2026](https://www.kabaeuske.de/termine) läuft ausschließlich ein Test mit fiktiven Namen. Eine Erwachsenenkarte kostet im Beispiel 12,00 € mit Bar- oder Kartenzahlung vor Ort. Die Seniorenvorstellung ist gesperrt. Es gibt keine gültigen Tickets oder echten Zahlungen.

Je Vorstellung stehen 136 Plätze zur Verfügung. Besucher wählen einen nummerierten Platz oder ein Ticket mit späterer Zuteilung. Die Bestätigung lässt sich als HTML speichern. [Vorschau der E-Mail mit Beispielplatz](https://alexanderleusch.github.io/kabaeuske/docs/bestaetigung.html) · [Vorschau mit späterer Zuteilung](https://alexanderleusch.github.io/kabaeuske/docs/zuteilung.html). Den persönlichen Stornocode vertraulich behandeln. Je Reservierung sind eine bis zehn Personen und ein optionaler Hinweis für das Team möglich. Ein Stornocode gilt für alle Plätze gemeinsam. Die Frist endet 14 Kalendertage vor Beginn zur gleichen Uhrzeit in Neuss. Alle Stornofristen 2026 sind abgelaufen.

## Tischplanung für das Team

Die Startseite **Wer sitzt wo?** zeigt **Excel-Import** und Vorlagen sofort. Erst zum Einlesen oder Bearbeiten meldest du dich an. Direkt daneben findest du die **Anleitung**. Über **Gästeliste**, **Tische** und **Saalplan** bearbeitest du die Verteilung.

Im separaten [Tischplaner](https://alexanderleusch.github.io/kabaeuske/planer.html) mit dem Masterschlüssel anmelden. Im Saalplan die Vorstellung auswählen und **Laden & verteilen** drücken. Das übernimmt die Reservierungen und verteilt flexible Tickets automatisch. Mit **Als Excel speichern** entsteht aus denselben Reservierungen eine Gästeliste, die der Excel-Import direkt öffnet. Bestehende Pläne werden erst nach Rückfrage ersetzt. Feste Plätze bleiben erhalten. Die Zuordnung flexibler Tickets bleibt im lokalen Plan. Neue Buchungen oder Stornierungen erfordern einen erneuten Import. Vorher den bisherigen Stand exportieren. Ein lokaler Neustart löscht keine Onlinebuchungen.

### Von der Excel-Datei zur Tischkarte

1. **Excel-Import** · Excel-Datei hereinziehen oder das Beispiel mit 132 fiktiven Gästen laden. Neben jedem Präferenz-Text steht, was erkannt wurde. Hinweise zeigen unklare oder unbekannte Namen. Der Text lässt sich direkt korrigieren.
2. **Tische:** Bereiche (Parkett, Empore 1–3), Platzzahl und Merkmale (vorne, hinten, Empore, barrierefrei, Rand) je Tisch. Voreingestellt sind 18 Tische mit 136 Plätzen. Bitte an den echten Saal anpassen.
3. **Saalplan:** automatische Verteilung, Darstellung wie im Zuschauerraum (Bühne, Parkett, drei Emporen). In der Ansicht „Plan“ lassen sich Gäste per Drag & Drop verschieben und werden dabei fixiert. Danach Export als Excel (Tischplan, Gäste A–Z, Wunsch-Check) oder Druck (Tischplan, Einlassliste, Tischkarten).

**Startseite und Neu starten:** Das Logo und „Excel-Import“ öffnen die Startseite. Dort steht die aktuelle Planung mit „Weiter bearbeiten“. „⟲ Neu starten“ löscht nach einer Rückfrage Gästeliste, Tischplan, Fixierungen und geänderte Tische vollständig.

### Excel-Format

| Spalte | Pflicht | Bedeutung |
|---|---|---|
| Vorname, Nachname | ja | eine Zeile pro Person |
| Gruppe / Buchung | nein | gleicher Eintrag = sitzt sicher am selben Tisch |
| Präferenzen | nein | Freitext, z. B. `mit Familie Becker; vorne`, `nicht neben Uwe Brandt`, `barrierefrei`, `Tisch 12` |
| Bemerkung | nein | wird nur angezeigt und exportiert |
| Fester Tisch, Fester Platz | nein | selbst gewählter Stuhl aus der Reservierung, bleibt gesperrt |
| Verein | nein | Information aus der Reservierung |

Vorlagen: [leere Vorlage](vorlage/Kabaeuske_Gaesteliste_Vorlage.xlsx) · [Beispiel mit fiktiven Gästen](vorlage/Kabaeuske_Gaesteliste_Beispiel.xlsx). Das Blatt „Anleitung“ erklärt alle erkannten Formulierungen.

## Betrieb und E-Mail

GitHub Pages liefert die Oberfläche. Der Buchungsdienst läuft als Supabase Edge Function mit einer Postgres-Datenbank in Frankfurt. GitHub-Pushes aktualisieren nur das Frontend automatisch. Für eine neue Datenbank backend/supabase.sql im SQL-Editor ausführen. tools/Supabase-Einrichten.ps1 überträgt die Schlüssel und veröffentlicht den Dienst, nach Änderungen an backend/ oder js/receipt.mjs genügt der Schalter -NurFunktion.

Den geheimen Wert BOOKING_ADMIN nur im Hosting hinterlegen. Vor einem Schlüsselwechsel lokale Pläne exportieren. Der Schlüssel dient auch zur Verschlüsselung des lokalen Plans.

Im Schritt **Weiter zu den Angaben** trägst du fiktive Namen für die buchende Person und alle Gäste ein. Die E-Mail-Adresse ist Pflicht. Der [Windows-Versand über GMX](backend/GMX.md) schickt die Bestätigung dorthin. Dafür muss der Versand-PC angemeldet sein. Der Download bleibt verfügbar.

Der alternative [Resend-Versand](https://resend.com/docs/api-reference/emails/send-email) ist ausgeschaltet. Nach Einrichtung der Absenderdomain RESEND_API_KEY als Secret und MAIL_FROM als verifizierten Absender konfigurieren. Erst nach Einrichtung von Missbrauchsschutz, Prüfung der Vorlagen und Datenschutzinformationen SEND_CONFIRMATIONS auf 1 setzen und den Dienst neu veröffentlichen. Die E-Mail-Adresse wird dann für den Versand abgefragt. Sie wird nicht in der Buchungstabelle gespeichert. Ein Fehler im Versand macht die Buchung nicht rückgängig.

Der gemeinnützige Verein bietet verbindliche Reservierungen mit Zahlung vor Ort an. Im Testbetrieb entsteht keine Zahlungspflicht. Vor der nächsten Saison die [Hostingbedingungen](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) und die Verarbeitung mit allen Dienstleistern klären. Außerdem die Termine, Preise, Texte, Verbindlichkeit, Stornoregeln und Buchungsschluss in Oberfläche und Buchungsdienst aktualisieren. Die angezeigten Tischpositionen im Foto sind geschätzt. Den Standardplan vor der Freigabe mit der tatsächlichen Bestuhlung abgleichen.

## Datenschutz

Excel-Dateien werden im Browser verarbeitet. Die öffentliche Buchung speichert fiktive Namen, Gruppenzuordnung, optionale Hinweise, Vorstellung, Sitzwahl, den Prüfwert des Buchungscodes, Zeitpunkt und Testbedingungen zentral. Öffentlich abrufbar sind nur freie Kapazität und belegte Platznummern. Keine echten Gästelisten oder Schlüssel ins Repository einchecken.

[Datenschutzhinweise](datenschutz.html) und [Impressum](impressum.html) sind öffentlich verfügbar. Testbuchungen verfallen nach 24 Stunden und werden beim nächsten Dienstzugriff aus der aktiven Datenbank gelöscht. Die Masteranmeldung endet nach 15 Minuten Inaktivität.

## Projektstruktur

```
index.html                 Öffentliche Reservierung
planer.html                Interner Tischplaner
css/style.css              Gestaltung (Lila wie kabaeuske.de, Saal wie der Zuschauerraum)
js/gaesteliste.js          Verknüpfung Reservierung → Excel-Gästeliste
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
npm test                   # alle Prüfungen: Erkennung, Verteilung, Verknüpfung, Buchung, Versand (ab Node 22.13)
npm run sample             # erzeugt die Excel-Dateien in vorlage/ neu
node tools/serve.mjs       # lokal starten: http://localhost:5173
node tools/serve.mjs --test  # zusätzlich mit Buchungsdienst im Arbeitsspeicher (Schlüssel: test)
```

Die PDF-Erklärung wird aus `docs/Funktionsweise.html` erzeugt, z. B. mit
`msedge --headless --no-pdf-header-footer --print-to-pdf=docs/Tischplaner_Funktionsweise.pdf docs/Funktionsweise.html`.
