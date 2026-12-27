# Kabäuske · Reservierung

Stand 26. Dezember 2026 · Theaterkreis -KABÄUSKE- e. V. · Pastor-Bouwmans-Haus, Neuss-Reuschenberg

Dieses Projekt nimmt die Platzreservierungen der Besucher an. Die Vorbereitung des Theaterabends geschieht im [Tischplaner](https://github.com/AlexanderLeusch/kabaeuske-tischplaner), einem eigenen Projekt. Beide Bereiche nutzen dieselben Tischnummern. Online-Reservierungen zählen zentral für alle Geräte. Die eigentliche Tischplanung findet auf dem Gerät des Teams statt.

| Einstieg | Zweck |
| --- | --- |
| [Reservierung](https://alexanderleusch.github.io/kabaeuske/) | Termin, Plätze, persönliche Angaben und Bestätigung |
| [Anleitung für Gäste](https://alexanderleusch.github.io/kabaeuske/#anleitung) | Bebilderter Ablauf in fünf Schritten |
| [Quellcode](https://github.com/AlexanderLeusch/kabaeuske) | Oberfläche und Buchungsdienst |
| [Tischplaner](https://alexanderleusch.github.io/kabaeuske-tischplaner/) · [Quellcode](https://github.com/AlexanderLeusch/kabaeuske-tischplaner) | Excel-Import, Anleitung, Gästeliste, Tische und Saalplan |

## 1. Was heute gilt

Die 15 [Vereinstermine der Saison 2026](https://www.kabaeuske.de/termine) vom 25. September bis 18. Oktober sind vorbei. Die Anwendung läuft im Testbetrieb. Nur erfundene Namen und Wünsche verwenden. Der Test erzeugt keine gültige Eintrittskarte. Jede Reservierung löst eine echte Bestätigungsmail aus.

Die Reservierung ist verbindlich und verpflichtet zur Zahlung des Eintritts für alle reservierten Plätze vor Ort, in bar oder mit Karte. Wer ohne rechtzeitige Stornierung nicht erscheint, wird als No-Show vermerkt. Im Testbetrieb entsteht keine Zahlungspflicht. Die Software erfasst No-Shows noch nicht, das Team vermerkt sie bis dahin auf der Einlassliste. Eine Erwachsenenkarte kostet 12 Euro. Die Seniorenvorstellung bleibt bis zur Preisentscheidung gesperrt. Es gibt keine Onlinezahlung.

## 2. So reservieren Gäste

1. **Vorstellung wählen.** Das Auswahlfeld zeigt den Bestand je Termin. Der gewählte Termin erneuert sich bei offener Seite alle 30 Sekunden von selbst, die übrigen alle fünf Minuten. Reichen die Plätze im gewählten Bereich nicht mehr, erscheint ein Hinweis. „Aktualisieren“ lädt alle Zahlen sofort neu.
2. **Eine bis zehn Personen angeben.** Bei „Bereich selbst wählen“ führt „Weiter zum Saal“ zur Auswahl zwischen Parkett und den Emporen 1 bis 3. Einzelne Tische und Stühle sind seit dem 26. Dezember 2026 nicht mehr wählbar, die vergibt das Team. Bei „Nur Ticket reservieren“ sucht das Team auch den Bereich aus.
3. **Auswahl prüfen.** Jeder Bereich zeigt seine freien Plätze. Reichen sie für die Gruppe nicht, ist er gesperrt. Nur das Parkett ist ohne Stufen erreichbar. Eine Bitte um stufenlosen Zugang muss das Team prüfen. Keine Gesundheitsdaten eingeben.
4. **Weiter zu den Angaben.** Auf einer eigenen Seite stehen Felder für die buchende Person und jeden Gast sowie die Pflichtangabe der E-Mail-Adresse. Danach folgen Wünsche für die Tischplanung (Tischnachbarn, Verein, Rand und ohne Bereichswahl auch der bevorzugte Bereich). Ein Platz ohne Stufen und ein Hinweis lassen sich immer angeben. Erst „Zahlungspflichtig reservieren“ übermittelt die Reservierung.
5. **Bestätigung speichern.** Die Bestätigungsseite bietet einen HTML-Download mit dem Bereich oder dem Hinweis zur späteren Vergabe. Den gemeinsamen Stornocode vertraulich aufbewahren. Bei einem E-Mail-Problem die gespeicherte Bestätigung nutzen.

### Wenn ein Bereich knapp wird

Die Auswahl im Browser hält keinen Platz frei. Wenn zwei Gruppen gleichzeitig die letzten Plätze auf Empore 2 anfragen, erhält die erste erfolgreich gespeicherte Gruppe den Zuschlag. Die andere bekommt einen Hinweis und muss neu wählen. Es entsteht keine Teilreservierung. Der Buchungsdienst zählt je Bereich höchstens 40, 40, 28 und 28 Personen. Tickets ohne Bereich verringern nur die Gesamtzahl von 136. Deshalb zeigt ein Bereich nie mehr freie Plätze, als insgesamt noch Karten da sind.

Der Bereich steht als erster Eintrag im Hinweisfeld, zum Beispiel „Wünsche: Bereich Empore 2; mit Gabi Roth“. So braucht die Datenbank keine neue Spalte, und auch die Google Tabelle zeigt ihn an. Feste Stühle nimmt der Dienst technisch weiter an, die Seite bietet sie nicht mehr an.

### Stornierung und Ablauf

Bis einschließlich 14 Kalendertage vor Beginn zur selben Ortszeit in Neuss kann die gesamte Gruppe mit Termin und Code storniert werden. Für den 10. Oktober 2026 um 20 Uhr war der letzte Zeitpunkt der 26. September um 20 Uhr. Danach sperrt der Server die Stornierung. Alle Fristen 2026 sind abgelaufen. Testreservierungen verfallen unabhängig davon nach 24 Stunden. Der Dienst bereinigt abgelaufene Einträge beim nächsten Zugriff.

## 3. Übergabe an das Team

Das Team liest die Buchungen mit dem Masterschlüssel im [Tischplaner](https://alexanderleusch.github.io/kabaeuske-tischplaner/). Diesen Schlüssel privat verwahren. Die Planung schreibt manuelle Änderungen nicht in das öffentliche Kontingent zurück. Wie das Team arbeitet, steht im [Projektwissen des Tischplaners](https://github.com/AlexanderLeusch/kabaeuske-tischplaner/blob/main/PROJEKTWISSEN.md).

## 4. Saal und Gestaltung

| Bereich | Tische | Plätze pro Tisch | Gesamt |
| --- | --- | ---: | ---: |
| Parkett | 1–5 | 8 | 40 |
| Empore 1 | 6–10 | 8 | 40 |
| Empore 2 | 11–14 | 7 | 28 |
| Empore 3 | 15–18 | 7 | 28 |
| **Saal** | **18 Tische** | | **136** |

Die Übersicht blickt von der Bühne in den Saal. Links hinter der Doppeltür springt die Wand ein. Dort liegt die Kellnertheke mit Rollladen. Auf beiden Seiten führt eine glatte Holzfläche ohne Stufen zum ebenen Gang hinter Empore 3. Links vorn hat Empore 1 eine kleine Treppe, rechts hat jede Empore einen Aufgang mit Stufen. Dach und Holzbinder sind nur im Bühnenblick zu sehen, damit die Übersicht frei bleibt. Eine Tischnummer öffnet die Stühle. „Alle Tische“ führt zurück. „Bühnenblick“ dreht die Perspektive um. Ist ein Tisch geöffnet oder ein Stuhl gewählt, zeigt er die Sicht von diesem Platz. Die Nummern im Bild wechseln den Platz am Tisch, ohne die Auswahl zu ändern. Ein Hinweis kennzeichnet das Demo-Bild. Maße sind geschätzt und Personen davor nicht dargestellt. Die Stockwerke, Gänge, Türen, Geländer und Stuhlprofile orientieren sich an Fotos. Die Maße sind geschätzt. Für die tatsächliche Bestuhlung und Zugänglichkeit ist eine Prüfung vor Ort nötig. Die Kulisse im Bühnenblick ist ein eigenes 3D-Modell (`js/stage.js`) nach dem Foto. Tapete, Gemälde und Vorhang stammen aus dem Bild, alles andere sind räumliche Körper. So stimmt die Ansicht von jedem Platz.

Ohne WebGL steht der zweidimensionale Plan bereit. Original-Logo, Violetttöne, warme Holztöne und Fensterrahmen verbinden Website, Tab-Symbol, Tischkarten und Bestätigungen.

## 5. Technik und Verantwortung

Den Weg einer Buchung vom Klick bis zur E-Mail erklärt [So funktioniert eine Buchung technisch](docs/BUCHUNGSABLAUF.md). Die laufenden Kosten und den Vergleich mit Eventfrog zeigt der [Kostenvergleich](docs/KOSTEN.md).

| Dateien | Aufgabe |
| --- | --- |
| `index.html`, `js/booking.js`, `js/guide.js`, `js/season.js` | Besucherseiten, Formular, Anleitung und Spielplan |
| `js/gaesteliste.js`, `js/parse.js` | Gemeinsam mit dem Tischplaner: Wünsche ins Hinweisfeld schreiben, Standardtische |
| `planer.html` | Weiterleitung alter Links zum Tischplaner |
| `js/auditorium.js`, `js/viewer.js`, `js/hall.js`, `js/furniture.js` | 3D-Geometrie, Kamera, Auswahl und Plan |
| `css/`, `images/` | Gestaltung, Logo und Bildvorlagen |
| `backend/worker.mjs` | Verfügbarkeit, Reservierung, Fristen und Verwaltung |
| `backend/supabase.sql`, `backend/ansichten.sql`, `backend/supabase.mjs`, `backend/postgres.mjs` | Tabellen, lesbare Ansichten je Spielwochenende, Einstieg der Edge Function und Verbindung zu Postgres |
| `js/receipt.mjs`, `backend/confirmation.mjs` | Gemeinsame deutschsprachige Vorlage für Download und Mail |
| `backend/schutz.mjs` | Grenzen je E-Mail-Adresse und Internetanschluss, Notbremse, Bot-Prüfung mit Cloudflare Turnstile. Werte und Einrichtung in `docs/BUCHUNGSABLAUF.md` |
| `backend/outbox.mjs`, `backend/gmx.mjs`, `tools/GMX-Start.ps1`, `tools/mail-pc.mjs` | Geschützte Warteschlange, Versand direkt aus Supabase und Reserve auf dem Windows-PC |

GitHub Pages liefert die Oberfläche aus dem Hauptzweig main. Die Supabase Edge Function `buchung` im Projekt „Kabaeuske Reservierung“ (Frankfurt) verwaltet die Daten. Das Schema `kabaeuske` ist nicht über die Data API erreichbar. Eine Änderung auf GitHub aktualisiert den Dienst nicht automatisch. Bei einer neuen Datenbank `backend/supabase.sql` im SQL-Editor ausführen. `tools/Supabase-Einrichten.ps1` überträgt die Geheimnisse BOOKING_ADMIN und MAIL_BRIDGE_TOKEN und veröffentlicht den Dienst, nach Änderungen genügt der Schalter `-NurFunktion`. Kostenlose Projekte pausiert Supabase nach etwa sieben Tagen ohne Nutzung. Dann im Supabase-Dashboard wieder starten. schema.sql, 0001_terms.sql und 0002_outbox.sql gehören zum früheren Dienst und zu den SQLite-Tests. Niemals Schlüssel, echte Listen oder Kennwörter veröffentlichen.

**Datenschutz.** Öffentlich sieht man nur Kontingente, auch je Bereich, und belegte Nummern. Intern werden fiktive Namen, Gruppe, Termin, Plätze, Hinweise, Zeitpunkt, Testbedingungen und ein Prüfwert des Codes verarbeitet. Die E-Mail-Adresse wird für den Versand verwendet und nicht in der Buchungstabelle abgelegt. Eine Blindkopie jeder Bestätigung geht zur Sicherung an das GMX-Postfach des Theaterkreises, das Team löscht sie spätestens nach der Saison. Hinweise fehlen bewusst in der Mail. Für Downloads, Ausdrucke und Postfächer gelten eigene Löschwege. Siehe [Datenschutz](https://alexanderleusch.github.io/kabaeuske/datenschutz.html) und [Impressum](https://alexanderleusch.github.io/kabaeuske/impressum.html).

### Zusammenspiel mit dem Tischplaner

Reservierung und Tischplaner sind zwei getrennte Projekte mit eigenem Repository. Sie berühren sich an zwei Stellen:

- **Teamabruf.** Der Tischplaner liest die Buchungen über `GET /admin` mit dem Masterschlüssel. Das Muster dieser Antwort liegt in beiden Projekten unter `tools/testdaten/reservierungen.json`. Im Reservierungsprojekt prüft ein Test den Buchungsdienst dagegen, im Tischplaner den Weg bis zur Verteilung.
- **Gemeinsame Dateien.** Saal, Möbel, Termine, Gestaltung und die Übersetzung der Wünsche (`js/gaesteliste.js`) liegen in beiden Projekten als Kopie. `node tools/gemeinsam.mjs` vergleicht sie, wenn beide Ordner nebeneinander liegen. Mit `--uebernehmen` holt es die Fassung des Nachbarprojekts.

Bis zum 24. Dezember 2026 lag beides in einem Repository. Der gesamte frühere Verlauf steckt in beiden Projekten, der letzte gemeinsame Stand trägt die Marke [`vor-der-trennung`](https://github.com/AlexanderLeusch/kabaeuske/tree/vor-der-trennung).

## 6. GMX im Alltag

**Direkt über Supabase.** `powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\Supabase-Einrichten.ps1 -Mail` hinterlegt einmalig das GMX-App-Passwort als Geheimnis und prüft die Anmeldung. Danach verschickt der Buchungsdienst die Bestätigungen ohne PC und wiederholt sie bei Störungen. Das kostenlose Supabase-Projekt pausiert nach etwa sieben Tagen ohne Nutzung, dann stehen Buchung und Versand still.

**Reserve über den PC.** Auf dem eingerichteten Windows-PC im Projektordner `pwsh -NoProfile -STA -File .\tools\GMX-Start.ps1` ausführen. Im Fenster anmelden und es geöffnet lassen. Der PC muss aktiv und online bleiben. Das Passwort gehört ausschließlich in die lokale Anmeldung oder in die verdeckte Eingabe des Einrichtungsskripts. Der Helfer meldet sich regelmäßig beim Server. Nach 45 Sekunden ohne Lebenszeichen weist die Seite auf den fehlenden Versand hin.

Versandaufträge werden verschlüsselt für höchstens 24 Stunden vorgehalten und einmalig abgeholt. Es gelten höchstens drei Nachrichten je Empfänger pro zehn Minuten. Insgesamt gehen in dieser Zeit höchstens 30 hinaus, weitere warten in der Warteschlange. Die Annahme durch GMX ist keine Zustellgarantie. Bei einem Problem den Download verwenden und keine zweite Reservierung anlegen. [Einrichtung und Fehlerhilfe](backend/GMX.md).

### Automatische Buchungsliste

`tools/Buchungsliste-Google.gs` füllt eine Google Tabelle alle zehn Minuten mit allen Buchungen. Das Team richtet sie einmal im eigenen Google-Konto ein, siehe `docs/WALKTHROUGH.md`. Termine, Preis und Spalten stehen auch in diesem Skript. Für eine neue Saison dort anpassen und das Skript in der Tabelle ersetzen. Den Masterschlüssel nie in den Skripttext schreiben.

### Erklärvideos

In der Anleitung und im README stehen zwei Filme ohne Ton: Bereich selbst wählen und Nur Ticket reservieren. Der dritte, Automatische Tischzuteilung, gehört zum Tischplaner. Erstellt werden alle drei hier, weil die Aufnahme beide Seiten braucht. Bei sichtbaren Änderungen an Buchung, Regeln oder Tischplaner müssen sie neu erstellt werden. Der Weg steht in `docs/WALKTHROUGH.md`.

## 7. Prüfen und weiterentwickeln

- Mit aktuellem Node.js einschließlich node:sqlite `npm test` ausführen. Mit `node tools/serve.mjs --test` läuft der ganze Ablauf samt Tischplaner im Nachbarordner lokal mit einem Buchungsdienst im Arbeitsspeicher (Schlüssel: test). Die Tests prüfen unter anderem Gruppen, Grenzen je Bereich, Platzkonkurrenz, Fristen, Verwaltung und Versand.
- Im Browser beide Reservierungswege, kleine Bildschirme und Bühnenblick prüfen.
- Am 21. Dezember 2026 wurde eine Testreservierung für den 10. Oktober 2026, Tisch 4, Platz 6, zentral gespeichert. GMX nahm die Nachricht an das eigene Testpostfach an. Der Eingang wurde nicht geprüft.
- Für 2027 Termine, Beginnzeiten, Preise, Seniorenregelung, Kontingent, Testmodus, Aufbewahrung, Kontaktadresse und Datenschutz vor der Freigabe mit dem Verein abstimmen. Testablauf nach 24 Stunden und vergangene Fristen keinesfalls unverändert übernehmen. Danach Frontend, Server, Bestätigung und Tests gemeinsam prüfen.
- Bei jeder fachlichen Änderung dieses Dokument, [Regelbuch](RULES.md), [Walkthrough](docs/WALKTHROUGH.md), öffentliche Anleitung und Mailbeispiele abgleichen. Im Regelbuch stehen auch noch unbeschlossene Vorschläge. Der Kontakt für Rückfragen in der Anleitung ist bisher „TBD“.
