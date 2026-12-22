# Kabäuske · Reservierung und Tischplanung

Theaterkreis -KABÄUSKE- e. V. · Neuss-Reuschenberg

| Für Besucher | Für das Team |
| --- | --- |
| **[Platz reservieren →](https://alexanderleusch.github.io/kabaeuske/)** | **[Tischplanung öffnen →](https://alexanderleusch.github.io/kabaeuske/planer.html)** |
| Termin auswählen, Platz sichern oder später zuteilen lassen | Excel importieren, Sitzwünsche prüfen und Tischkarten drucken |
| [Anleitung in fünf Schritten](https://alexanderleusch.github.io/kabaeuske/#anleitung) | [Projektanleitung](docs/WALKTHROUGH.md) · [Regelbuch](RULES.md) |

Der Theaterkreis nimmt hier Platzreservierungen an und verteilt seine Gäste auf 18 Tische mit 136 Plätzen. Besucher wählen ihren Stuhl in einer 3D-Ansicht des Saals und bekommen eine Bestätigung per E-Mail. Das Team übernimmt die Buchungen in den Tischplaner oder liest eine Excel-Liste mit Sitzwünschen ein.

> **Testbetrieb:** Alle Termine 2026 sind vorbei. Bitte nur erfundene Namen verwenden. Es entstehen keine gültigen Karten und keine Zahlungen, jede Buchung verfällt nach 24 Stunden.

![Platzwahl mit Parkett und drei Emporen](docs/bilder/platzwahl.jpg)

## Kurze Erklärvideos

| Platz selbst wählen | Nur Ticket reservieren | Automatische Tischzuteilung |
|---|---|---|
| [![Video: Platz selbst wählen](videos/platz-selbst-waehlen.jpg)](https://alexanderleusch.github.io/kabaeuske/videos/platz-selbst-waehlen.mp4) | [![Video: Nur Ticket reservieren](videos/nur-ticket.jpg)](https://alexanderleusch.github.io/kabaeuske/videos/nur-ticket.mp4) | [![Video: Automatische Tischzuteilung](videos/tischzuteilung.jpg)](https://alexanderleusch.github.io/kabaeuske/videos/tischzuteilung.mp4) |
| Vom Termin über Tisch und Stuhl bis zur Bestätigung · 1 Minute | Wünsche angeben, das Team teilt den Platz später zu · 1 Minute | Wie der Planer Wünsche liest, bewertet und verteilt · 1,5 Minuten |

Ein Klick auf ein Bild startet das Video. Alle drei laufen ohne Ton mit Text im Bild und stehen auch in den Anleitungen der beiden Seiten.

**Inhalt:** [Reservierung](#reservierungen-für-besucher) · [Bestätigung per E-Mail](#bestätigung-per-e-mail) · [Tischplanung](#tischplanung-für-das-team) · [Technik](#so-hängt-alles-zusammen) · [Betrieb](#betrieb) · [Datenschutz](#datenschutz) · [Entwicklung](#entwicklung) · [Gesamtes Projektwissen](PROJEKTWISSEN.md)

## Reservierungen für Besucher

1. **Termin und Personen:** Vorstellung und eine bis zehn Personen auswählen. Entweder den Platz selbst wählen oder nur ein Ticket reservieren, dann teilt das Team den Platz später zu.
2. **Platz wählen:** Tischnummer und freie Stühle anklicken. **Bühnenblick** zeigt die Sicht vom gewählten Platz, **Plan** die zweidimensionale Übersicht.
3. **Namen und E-Mail:** Namen aller Gäste und eine E-Mail-Adresse eintragen und mit **Zahlungspflichtig reservieren** abschließen.

| Regel | Bedeutung |
|---|---|
| Freie Plätze | Der gewählte Termin erneuert sich alle 30 Sekunden, die übrigen alle fünf Minuten. **Aktualisieren** lädt sofort neu. |
| Platz inzwischen vergeben | Ein Hinweis erscheint und der Platz muss neu gewählt werden. Kein Stuhl wird doppelt vergeben. |
| Zahlung | Die Reservierung verpflichtet zur Zahlung vor Ort, bar oder mit Karte. Eine Erwachsenenkarte kostet im Beispiel 12,00 €. Im Testbetrieb ist nichts zu zahlen. |
| No-Show | Wer ohne rechtzeitige Stornierung nicht erscheint, wird vermerkt. Die Software erfasst das noch nicht, das Team notiert es auf der Einlassliste. |
| Stornierung | Mit dem Stornocode bis 14 Kalendertage vor Beginn zur gleichen Uhrzeit. Ein Code gilt für alle Plätze der Reservierung. Die Fristen 2026 sind abgelaufen. |
| Seniorenvorstellung | Nicht online buchbar. |

## Bestätigung per E-Mail

<img src="docs/bilder/mail.jpg" alt="Bestätigung mit Saalbild, Datum, Beginn, Personenzahl und Stornocode" width="420">

Oben stehen vor dem Bild des Saals Datum, Beginn, Personenzahl und Stornocode. Darunter folgen Gäste mit Tisch und Platz, Adresse, Preis, Zahlungspflicht und Stornofrist. Dieselbe Bestätigung lässt sich nach der Buchung als Datei speichern. Manche Mailprogramme laden Bilder erst nach einem Klick, der Kopf bleibt dann lila und lesbar.

Vorschau: [mit gewähltem Platz](https://alexanderleusch.github.io/kabaeuske/docs/bestaetigung.html) · [mit späterer Zuteilung](https://alexanderleusch.github.io/kabaeuske/docs/zuteilung.html)

## Tischplanung für das Team

Die Startseite **Wer sitzt wo?** zeigt **Excel-Import** und Vorlagen sofort. Erst zum Einlesen oder Bearbeiten meldest du dich an. Direkt daneben findest du die **Anleitung**. Über **Gästeliste**, **Tische** und **Saalplan** bearbeitest du die Verteilung.

Im separaten [Tischplaner](https://alexanderleusch.github.io/kabaeuske/planer.html) mit dem Masterschlüssel anmelden. Im Saalplan die Vorstellung auswählen. Das lädt deren Reservierungen und verteilt flexible Tickets automatisch. Jede Vorstellung behält auf diesem Gerät ihren eigenen Plan. **Laden & verteilen** übernimmt neue Buchungen, darauf weist der Saalplan hin. Mit **Als Excel speichern** entsteht aus denselben Reservierungen eine Gästeliste, die der Excel-Import direkt öffnet. Bestehende Pläne werden erst nach Rückfrage ersetzt. Feste Plätze bleiben erhalten. Die Zuordnung flexibler Tickets bleibt im lokalen Plan. Neue Buchungen oder Stornierungen erfordern einen erneuten Import. Vorher den bisherigen Stand exportieren. Ein lokaler Neustart löscht keine Onlinebuchungen.

### Übersicht der Buchungen

Der Bereich **Buchungen** im Tischplaner zeigt nach der Anmeldung gebuchte Tickets, Reservierungen, Auslastung und den erwarteten Eintritt. Ein Klick auf eine Vorstellung öffnet die Saalbelegung mit Namen je Tisch und die durchsuchbare Liste aller Reservierungen. Die Zahlen erneuern sich bei offener Ansicht etwa jede Minute. **Alle Buchungen als Excel** speichert den aktuellen Stand in einer Datei: ein Blatt mit der Übersicht und je Vorstellung ein eigenes Blatt mit Buchungsdatum, Uhrzeit, buchender Person, Gästen, Plätzen und Wünschen. Die Übersicht ändert keine Buchung.

**Automatisch:** Eine [Google Tabelle](docs/WALKTHROUGH.md#buchungsliste-die-sich-selbst-füllt) kann dieselbe Liste alle zehn Minuten selbst abholen, auch bei ausgeschaltetem Rechner.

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

## So hängt alles zusammen

```mermaid
flowchart LR
  B[Besucher im Browser] -->|bucht| S[Buchungsdienst<br>Supabase, Frankfurt]
  P[GitHub Pages] -->|liefert die Seiten| B
  S --> D[(Postgres<br>Buchungen)]
  S --> W[(Verschlüsselte<br>Warteschlange)]
  W -->|direkt oder über den Reserve-PC| G[GMX]
  G -->|Bestätigung| B
  T[Tischplaner des Teams] -->|Masterschlüssel| S
  E[Excel-Liste] --> T
  T --> A[Tischplan, Einlassliste,<br>Tischkarten]
```

## Betrieb

Ein Push auf GitHub aktualisiert nur die Webseite. Den Buchungsdienst veröffentlicht am eingerichteten Windows-PC das Skript [Supabase-Einrichten.ps1](tools/Supabase-Einrichten.ps1), jeweils mit `powershell -NoProfile -ExecutionPolicy Bypass -File`:

| Aufruf | Wann |
|---|---|
| `.\tools\Supabase-Einrichten.ps1` | Ersteinrichtung: Anmeldung, Schlüssel und Dienst. Vorher für eine neue Datenbank [supabase.sql](backend/supabase.sql) im SQL-Editor ausführen. |
| `.\tools\Supabase-Einrichten.ps1 -NurFunktion` | Nach Änderungen an `backend/` oder `js/receipt.mjs` |
| `.\tools\Supabase-Einrichten.ps1 -Mail` | Einmalig, damit Bestätigungen ohne laufenden PC hinausgehen. Fragt verdeckt nach dem GMX-App-Passwort und prüft die Anmeldung. |

**Mailversand.** Mit hinterlegtem GMX-Zugang verschickt der Buchungsdienst die Bestätigungen selbst. Bei einer Störung bleiben sie bis zu 24 Stunden verschlüsselt in der Warteschlange und werden erneut versucht. Ohne diesen Zugang muss der Versand-PC laufen. Höchstens drei Nachrichten je Adresse und 30 insgesamt gehen in zehn Minuten hinaus. Eine Störung macht die Buchung nicht rückgängig. [Einrichtung und Fehlerhilfe](backend/GMX.md). Ein Versand über [Resend](https://resend.com/docs/api-reference/emails/send-email) ist im Code vorbereitet, aber nicht eingerichtet.

**Schlüssel.** `BOOKING_ADMIN`, `MAIL_BRIDGE_TOKEN` und `GMX_APP_PASSWORD` liegen nur als Geheimnisse in Supabase, nie in diesem Repository. Der Masterschlüssel verschlüsselt auch den lokalen Plan. Vor einem Wechsel deshalb lokale Pläne exportieren.

**Pause.** Das kostenlose Supabase-Projekt pausiert nach etwa sieben Tagen ohne Nutzung. Dann stehen Buchung und Versand still, bis es im Dashboard wieder gestartet wird.

**Vor der nächsten Saison** Termine, Preise, Texte, Verbindlichkeit, Stornoregeln und Buchungsschluss in Oberfläche und Buchungsdienst aktualisieren, den Standardplan mit der tatsächlichen Bestuhlung abgleichen und die [Hostingbedingungen](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) sowie die Datenverarbeitung mit allen Dienstleistern klären.

## Datenschutz

Excel-Dateien werden im Browser verarbeitet. Die öffentliche Buchung speichert fiktive Namen, Gruppenzuordnung, optionale Hinweise, Vorstellung, Sitzwahl, den Prüfwert des Buchungscodes, Zeitpunkt und Testbedingungen zentral. Öffentlich abrufbar sind nur freie Kapazität und belegte Platznummern. Keine echten Gästelisten oder Schlüssel ins Repository einchecken.

[Datenschutzhinweise](datenschutz.html) und [Impressum](impressum.html) sind öffentlich verfügbar. Testbuchungen verfallen nach 24 Stunden und werden beim nächsten Dienstzugriff aus der aktiven Datenbank gelöscht. Die Masteranmeldung endet nach 15 Minuten Inaktivität.

## Projektstruktur

```
index.html                 Öffentliche Reservierung
planer.html                Interner Tischplaner
css/                       Gestaltung (Lila wie kabaeuske.de)
js/booking.js              Ablauf der Reservierung
js/hall.js, viewer.js      Saalansicht mit Tischen und Plätzen
js/auditorium.js, stage.js 3D-Modell von Saal und Bühne
js/receipt.mjs             Vorlage der Bestätigung, Stornocode und Fristen
js/gaesteliste.js          Verknüpfung Reservierung → Excel-Gästeliste
js/parse.js                Excel einlesen, Präferenzen erkennen, Namen zuordnen
js/allocate.js             Verteilung (gierige Startlösung + Simulated Annealing), Bewertung
js/dashboard.js            Buchungsübersicht für das Team
js/app.js                  Bedienung, Saalplan, Drag & Drop, Export, Druck
backend/                   Buchungsdienst, Datenbankschema, Warteschlange und GMX-Versand
vendor/xlsx.full.min.js    SheetJS 0.20.3 (Excel lesen/schreiben)
fonts/                     Raleway und Lato (SIL Open Font License)
vorlage/                   Excel-Vorlage und Beispiel
docs/                      Projektanleitung, Erklärung als PDF, Mailvorschau, Bilder
tools/                     Einrichtung, Versand-PC, Beispiel erzeugen, Tests, lokaler Server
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
