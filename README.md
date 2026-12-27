# Kabäuske · Reservierung

Theaterkreis -KABÄUSKE- e. V. · Neuss-Reuschenberg

| Für Besucher | Für das Team |
| --- | --- |
| **[Platz reservieren →](https://alexanderleusch.github.io/kabaeuske/)** | **[Tischplanung öffnen →](https://alexanderleusch.github.io/kabaeuske-tischplaner/)** · [eigenes Projekt](https://github.com/AlexanderLeusch/kabaeuske-tischplaner) |
| Termin auswählen, Parkett oder Empore wählen oder alles dem Team überlassen | Excel importieren, Sitzwünsche prüfen und Tischkarten drucken |
| [Anleitung in fünf Schritten](https://alexanderleusch.github.io/kabaeuske/#anleitung) | [Projektanleitung](docs/WALKTHROUGH.md) · [Regelbuch](RULES.md) · [Kosten](docs/KOSTEN.md) |

Der Theaterkreis nimmt hier Platzreservierungen für 18 Tische mit 136 Plätzen an. Besucher wählen in einer 3D-Ansicht des Saals das Parkett oder eine Empore und bekommen eine Bestätigung per E-Mail. Das Team übernimmt die Buchungen in den [Tischplaner](https://github.com/AlexanderLeusch/kabaeuske-tischplaner) und verteilt dort die Gäste auf die Tische.

> **Testbetrieb:** Alle Termine 2026 sind vorbei. Bitte nur erfundene Namen verwenden. Es entstehen keine gültigen Karten und keine Zahlungen, jede Buchung verfällt nach 24 Stunden.

![Bereichswahl mit Parkett und drei Emporen](docs/bilder/platzwahl.jpg)

## Kurze Erklärvideos

| Bereich selbst wählen | Nur Ticket reservieren |
|---|---|
| [![Video: Bereich selbst wählen](videos/bereich-waehlen.jpg)](https://alexanderleusch.github.io/kabaeuske/videos/bereich-waehlen.mp4) | [![Video: Nur Ticket reservieren](videos/nur-ticket.jpg)](https://alexanderleusch.github.io/kabaeuske/videos/nur-ticket.mp4) |
| Vom Termin über Parkett oder Empore bis zur Bestätigung · 1 Minute | Wünsche angeben, das Team teilt den Platz später zu · 1 Minute |

Ein Klick auf ein Bild startet das Video. Beide laufen ohne Ton mit Text im Bild und stehen auch in der [Anleitung](https://alexanderleusch.github.io/kabaeuske/#anleitung). Wie der Planer die Gäste verteilt, zeigt das [Video im Tischplaner](https://alexanderleusch.github.io/kabaeuske-tischplaner/videos/tischzuteilung.mp4).

**Inhalt:** [Reservierung](#reservierungen-für-besucher) · [Bestätigung per E-Mail](#bestätigung-per-e-mail) · [Buchungsliste](#buchungsliste-für-das-team) · [Technik](#so-hängt-alles-zusammen) · [Buchungsablauf](docs/BUCHUNGSABLAUF.md) · [Kosten und Vergleich mit Eventfrog](docs/KOSTEN.md) · [Zusammenspiel](#zusammenspiel-mit-dem-tischplaner) · [Betrieb](#betrieb) · [Datenschutz](#datenschutz) · [Entwicklung](#entwicklung) · [Gesamtes Projektwissen](PROJEKTWISSEN.md)

## Reservierungen für Besucher

1. **Termin und Personen:** Vorstellung und eine bis zehn Personen auswählen. Entweder den Bereich selbst wählen oder nur ein Ticket reservieren, dann sucht das Team auch den Bereich aus.
2. **Bereich wählen:** Parkett, Empore 1, 2 oder 3 anklicken. Einen bestimmten Tisch oder Stuhl vergibt das Team. **Bühnenblick** zeigt die Sicht aus dem Bereich, **Plan** die zweidimensionale Übersicht.
3. **Namen und E-Mail:** Wünsche zu Tischnachbarn sind möglich. Namen aller Gäste und eine E-Mail-Adresse eintragen und mit **Zahlungspflichtig reservieren** abschließen.

| Regel | Bedeutung |
|---|---|
| Freie Plätze | Der gewählte Termin erneuert sich alle 30 Sekunden, die übrigen alle fünf Minuten. **Aktualisieren** lädt sofort neu. |
| Bereich inzwischen voll | Ein Hinweis erscheint und der Bereich muss neu gewählt werden. Der Buchungsdienst nimmt je Bereich nur so viele Gäste an, wie es dort Plätze gibt. |
| Zahlung | Die Reservierung verpflichtet zur Zahlung vor Ort, bar oder mit Karte. Eine Erwachsenenkarte kostet im Beispiel 12,00 €. Im Testbetrieb ist nichts zu zahlen. |
| No-Show | Wer ohne rechtzeitige Stornierung nicht erscheint, wird vermerkt. Die Software erfasst das noch nicht, das Team notiert es auf der Einlassliste. |
| Stornierung | Mit dem Stornocode bis 14 Kalendertage vor Beginn zur gleichen Uhrzeit. Ein Code gilt für alle Plätze der Reservierung. Die Fristen 2026 sind abgelaufen. |
| Seniorenvorstellung | Nicht online buchbar. |

## Bestätigung per E-Mail

<img src="docs/bilder/mail.jpg" alt="Bestätigung als Eintrittskarte mit Saalbild, Datum, Beginn, Bereich und Personenzahl, darunter der Stornocode" width="420">

Die E-Mail sieht aus wie eine Eintrittskarte in den Farben von Kabäuske: Unter dem Bild des Saals liegt ein Ticket mit Datum, Beginn, Bereich und Abriss mit Personenzahl und Preis. Der Stornocode steht bewusst darunter und nicht auf dem Ticket, damit ein weitergeschicktes Foto des Tickets ihn nicht verrät. Danach folgen Gäste, Adresse, Zahlungspflicht und Stornofrist. Dieselbe Bestätigung lässt sich nach der Buchung als Datei speichern. Manche Mailprogramme laden Bilder erst nach einem Klick, das Ticket bleibt trotzdem vollständig lesbar.

Vorschau: [mit gewähltem Bereich](https://alexanderleusch.github.io/kabaeuske/docs/bestaetigung.html) · [mit späterer Zuteilung](https://alexanderleusch.github.io/kabaeuske/docs/zuteilung.html)

## Buchungsliste für das Team

Der Bereich **Buchungen** im [Tischplaner](https://alexanderleusch.github.io/kabaeuske-tischplaner/) zeigt alle Reservierungen und speichert sie als Excel.

**Automatisch:** Eine [Google Tabelle](docs/WALKTHROUGH.md#buchungsliste-die-sich-selbst-füllt) kann dieselbe Liste alle zehn Minuten selbst abholen, auch bei ausgeschaltetem Rechner.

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

Was bei einer Buchung im Einzelnen passiert, erklärt [So funktioniert eine Buchung technisch](docs/BUCHUNGSABLAUF.md).

## Zusammenspiel mit dem Tischplaner

Reservierung und Tischplaner sind zwei getrennte Projekte mit eigenem Repository. Sie berühren sich an zwei Stellen:

- **Teamabruf.** Der Tischplaner liest die Buchungen über `GET /admin` mit dem Masterschlüssel. Das Muster dieser Antwort liegt in beiden Projekten unter `tools/testdaten/reservierungen.json`. Im Reservierungsprojekt prüft ein Test den Buchungsdienst dagegen, im Tischplaner den Weg bis zur Verteilung.
- **Gemeinsame Dateien.** Saal, Möbel, Termine, Gestaltung und die Übersetzung der Wünsche (`js/gaesteliste.js`) liegen in beiden Projekten als Kopie. `node tools/gemeinsam.mjs` vergleicht sie, wenn beide Ordner nebeneinander liegen. Mit `--uebernehmen` holt es die Fassung des Nachbarprojekts.

Bis zum 24. Dezember 2026 lag beides in einem Repository. Der gesamte frühere Verlauf steckt in beiden Projekten, der letzte gemeinsame Stand trägt die Marke [`vor-der-trennung`](https://github.com/AlexanderLeusch/kabaeuske/tree/vor-der-trennung).

## Betrieb

Ein Push auf GitHub aktualisiert nur die Webseite. Den Buchungsdienst veröffentlicht am eingerichteten Windows-PC das Skript [Supabase-Einrichten.ps1](tools/Supabase-Einrichten.ps1), jeweils mit `powershell -NoProfile -ExecutionPolicy Bypass -File`:

| Aufruf | Wann |
|---|---|
| `.\tools\Supabase-Einrichten.ps1` | Ersteinrichtung: Anmeldung, Schlüssel und Dienst. Vorher für eine neue Datenbank [supabase.sql](backend/supabase.sql) und [ansichten.sql](backend/ansichten.sql) im SQL-Editor ausführen. |
| `.\tools\Supabase-Einrichten.ps1 -NurFunktion` | Nach Änderungen an `backend/` oder `js/receipt.mjs` |
| `.\tools\Supabase-Einrichten.ps1 -Mail` | Einmalig, damit Bestätigungen ohne laufenden PC hinausgehen. Fragt verdeckt nach dem GMX-App-Passwort und prüft die Anmeldung. |
| `.\tools\Supabase-Einrichten.ps1 -Tabelle` | Eigenen Schlüssel für die Google Tabelle erzeugen oder austauschen |
| `.\tools\Supabase-Einrichten.ps1 -Turnstile` | Bot-Prüfung einschalten, mit `-Aus` abschalten |

**Schutz vor automatischen Buchungen.** Grenzen je E-Mail-Adresse und Internetanschluss, eine Notbremse und auf Wunsch Cloudflare Turnstile. [Werte und Einrichtung](docs/BUCHUNGSABLAUF.md#schutz-vor-automatischen-buchungen).

**Mailversand.** Mit hinterlegtem GMX-Zugang verschickt der Buchungsdienst die Bestätigungen selbst. Bei einer Störung bleiben sie bis zu 24 Stunden verschlüsselt in der Warteschlange und werden erneut versucht. Ohne diesen Zugang muss der Versand-PC laufen. In zehn Minuten gehen höchstens drei Nachrichten je Adresse und 30 insgesamt hinaus. Bei großem Andrang warten die übrigen und folgen danach. Die Seite kündigt dafür bis zu 60 Minuten an. Eine Störung macht die Buchung nicht rückgängig. [Einrichtung und Fehlerhilfe](backend/GMX.md). Ein Versand über [Resend](https://resend.com/docs/api-reference/emails/send-email) ist im Code vorbereitet, aber nicht eingerichtet.

**Schlüssel.** `BOOKING_ADMIN` (Tischplaner), `BOOKING_SHEET` (Google Tabelle), `BOOKING_PEPPER` (Prüfwerte, nie ersetzen), `MAIL_BRIDGE_TOKEN`, `GMX_APP_PASSWORD` und `TURNSTILE_SECRET` liegen nur als Geheimnisse in Supabase, nie in diesem Repository. Der Masterschlüssel verschlüsselt auch den lokalen Plan. Vor einem Wechsel deshalb lokale Pläne exportieren.

**Pause.** Das kostenlose Supabase-Projekt pausiert nach etwa sieben Tagen ohne Nutzung. Dann stehen Buchung und Versand still, bis es im Dashboard wieder gestartet wird. Was der Tarif ohne Pause kostet, steht im [Kostenvergleich](docs/KOSTEN.md).

**Vor der nächsten Saison** Termine, Preise, Texte, Verbindlichkeit, Stornoregeln und Buchungsschluss in Oberfläche und Buchungsdienst aktualisieren, den Standardplan mit der tatsächlichen Bestuhlung abgleichen und die [Hostingbedingungen](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) sowie die Datenverarbeitung mit allen Dienstleistern klären.

## Datenschutz

Die öffentliche Buchung speichert fiktive Namen, Gruppenzuordnung, optionale Hinweise, Vorstellung, Sitzwahl, den Prüfwert des Buchungscodes, Zeitpunkt und Testbedingungen zentral. Öffentlich abrufbar sind nur freie Kapazität und belegte Platznummern. Keine echten Gästelisten oder Schlüssel ins Repository einchecken.

[Datenschutzhinweise](datenschutz.html) und [Impressum](impressum.html) sind öffentlich verfügbar. Testbuchungen verfallen nach 24 Stunden und werden beim nächsten Dienstzugriff aus der aktiven Datenbank gelöscht.

## Projektstruktur

```
index.html                 Öffentliche Reservierung
planer.html                Weiterleitung alter Links zum Tischplaner
css/                       Gestaltung (Lila wie kabaeuske.de)
js/booking.js              Ablauf der Reservierung
js/hall.js, viewer.js      Saalansicht mit Tischen und Plätzen
js/auditorium.js, stage.js 3D-Modell von Saal und Bühne
js/receipt.mjs             Vorlage der Bestätigung, Stornocode und Fristen
js/gaesteliste.js          Wünsche ins Hinweisfeld schreiben, gemeinsam mit dem Tischplaner
js/parse.js                Standardtische, gemeinsam mit dem Tischplaner
backend/                   Buchungsdienst, Datenbankschema, Warteschlange und GMX-Versand
fonts/                     Raleway und Lato (SIL Open Font License)
docs/                      Projektanleitung, Mailvorschau, Bilder
tools/                     Einrichtung, Versand-PC, Google Tabelle, Filme, Tests, lokaler Server
```

## Entwicklung

Voraussetzung: Node.js.

```bash
npm install                # nur für Tests
npm test                   # alle Prüfungen: Schnittstelle, Buchung, Versand, Google Tabelle (ab Node 22.13)
node tools/serve.mjs       # lokal starten: http://localhost:5173
node tools/serve.mjs --test  # zusätzlich mit Buchungsdienst im Arbeitsspeicher (Schlüssel: test)
```

Liegt `kabaeuske-tischplaner` im Ordner daneben, läuft der Tischplaner unter `http://localhost:5173/kabaeuske-tischplaner/` mit. So lässt sich der ganze Weg von der Buchung bis zum Tischplan lokal prüfen.
