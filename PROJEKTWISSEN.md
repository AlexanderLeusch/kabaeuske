# Kabäuske · Reservierung und Tischplanung

Stand 22. Dezember 2026 · Theaterkreis -KABÄUSKE- e. V. · Pastor-Bouwmans-Haus, Neuss-Reuschenberg

Das Projekt verbindet die Platzreservierung für Besucher mit der internen Vorbereitung des Theaterabends. Beide Bereiche nutzen dieselben Tischnummern. Online-Reservierungen zählen zentral für alle Geräte. Die eigentliche Tischplanung findet auf dem Gerät des Teams statt.

| Einstieg | Zweck |
| --- | --- |
| [Reservierung](https://alexanderleusch.github.io/kabaeuske/) | Termin, Plätze, persönliche Angaben und Bestätigung |
| [Anleitung für Gäste](https://alexanderleusch.github.io/kabaeuske/#anleitung) | Bebilderter Ablauf in fünf Schritten |
| [Tischplanung](https://alexanderleusch.github.io/kabaeuske/planer.html) | Excel-Import, Anleitung, Gästeliste, Tische und Saalplan |
| [Quellcode](https://github.com/AlexanderLeusch/kabaeuske) | Gemeinsamer Entwicklungsstand von Oberfläche und Buchungsdienst |

## 1. Was heute gilt

Die 15 [Vereinstermine der Saison 2026](https://www.kabaeuske.de/termine) vom 25. September bis 18. Oktober sind vorbei. Die Anwendung läuft im Testbetrieb. Nur erfundene Namen und Wünsche verwenden. Der Test erzeugt keine gültige Eintrittskarte. Jede Reservierung löst eine echte Bestätigungsmail aus.

Die Reservierung ist verbindlich und verpflichtet zur Zahlung des Eintritts für alle reservierten Plätze vor Ort, in bar oder mit Karte. Wer ohne rechtzeitige Stornierung nicht erscheint, wird als No-Show vermerkt. Im Testbetrieb entsteht keine Zahlungspflicht. Die Software erfasst No-Shows noch nicht, das Team vermerkt sie bis dahin auf der Einlassliste. Eine Erwachsenenkarte kostet 12 Euro. Die Seniorenvorstellung bleibt bis zur Preisentscheidung gesperrt. Es gibt keine Onlinezahlung.

## 2. So reservieren Gäste

1. **Vorstellung wählen.** Das Auswahlfeld zeigt den Bestand je Termin. Der gewählte Termin erneuert sich bei offener Seite alle 30 Sekunden von selbst, die übrigen alle fünf Minuten. Wird ein markierter Platz inzwischen vergeben, erscheint ein Hinweis. „Aktualisieren“ lädt alle Zahlen sofort neu.
2. **Eine bis zehn Personen angeben.** Wer selbst wählen möchte, kommt über „Weiter zur Platzwahl“ zum Saal und markiert dort pro Person einen nummerierten Stuhl. Vorher sind Saal und Bühnenblick nicht zu sehen. Die Gruppe darf sich auf mehrere Tische verteilen. Bei „Nur Ticket reservieren“ übernimmt das Team die Zuteilung später.
3. **Auswahl prüfen.** Grün bedeutet verfügbar, Rot belegt. Eine Bitte um stufenlosen Zugang muss das Team prüfen. Sie garantiert keinen bestimmten Platz. Keine Gesundheitsdaten eingeben.
4. **Weiter zu den Angaben.** Auf einer eigenen Seite stehen Felder für die buchende Person und jeden Gast sowie die Pflichtangabe der E-Mail-Adresse. Ohne feste Platzwahl folgen Wünsche für die Tischplanung (Tischnachbarn, Verein, Bereich, Rand). Ein Platz ohne Stufen und ein Hinweis lassen sich immer angeben. Erst „Zahlungspflichtig reservieren“ übermittelt die Reservierung.
5. **Bestätigung speichern.** Die Bestätigungsseite bietet einen HTML-Download mit den Plätzen oder dem Hinweis zur späteren Vergabe. Den gemeinsamen Stornocode vertraulich aufbewahren. Bei einem E-Mail-Problem die gespeicherte Bestätigung nutzen.

### Wenn zwei Personen denselben Stuhl wählen

Die Auswahl im Browser hält keinen Platz frei. Wenn zwei Gruppen gleichzeitig Tisch 4, Platz 6 für dieselbe Vorstellung anfragen, erhält die erste erfolgreich gespeicherte Gruppe den Platz. Die andere bekommt einen Hinweis und muss neu wählen. Es entsteht keine Teilreservierung. Flexible Tickets reduzieren sofort die Gesamtzahl verfügbarer Karten. Darum können mehr einzelne Stühle frei aussehen, als noch Karten verfügbar sind.

### Stornierung und Ablauf

Bis einschließlich 14 Kalendertage vor Beginn zur selben Ortszeit in Neuss kann die gesamte Gruppe mit Termin und Code storniert werden. Für den 10. Oktober 2026 um 20 Uhr war der letzte Zeitpunkt der 26. September um 20 Uhr. Danach sperrt der Server die Stornierung. Alle Fristen 2026 sind abgelaufen. Testreservierungen verfallen unabhängig davon nach 24 Stunden. Der Dienst bereinigt abgelaufene Einträge beim nächsten Zugriff.

## 3. So arbeitet das Team

Der Teamlink startet auf „Wer sitzt wo?“ mit dem Excel-Import. Daneben steht die Anleitung. Die Startseite ist sichtbar, geschützte Funktionen und Namenslisten erfordern den Masterschlüssel. Diesen privat verwahren. Vor einem Schlüsselwechsel den lokalen Plan exportieren.

- **Excel.** Eine Vorlage aus dem Ordner `vorlage/` verwenden oder das Beispiel mit 132 fiktiven Gästen öffnen. Excel, CSV und ODS werden im Browser verarbeitet. Gruppen und Sitzwünsche nach dem Import kontrollieren.
- **Online.** Im Saalplan die richtige Vorstellung wählen und „Laden & verteilen“ drücken. Fest reservierte Stühle bleiben erhalten. Flexible Tickets werden im lokalen Plan verteilt. „Als Excel speichern“ erzeugt dieselben Reservierungen als Gästeliste mit Namen, Gruppen, Wünschen und festen Plätzen. Diese Datei öffnet der Excel-Import ohne Nacharbeit. Importe ersetzen den bisherigen Stand. Excel und Onlinebestand werden dabei nicht automatisch zusammengeführt.
- **Prüfung.** Zuerst fehlende Gäste, Überbelegung und Konflikte prüfen, dann offene Wünsche. Im Plan Gäste verschieben und gegebenenfalls Gruppen mitnehmen. Eine manuelle Fixierung bindet an einen Tisch. Vor einer neuen Variante die gewünschte Fassung exportieren.
- **Einlass.** Excel enthält Tischplan, alphabetische Liste und Wunschprüfung. Der Druck liefert Plan, Einlassliste und Tischkarten mit Logo und Namen im Fensterrahmen. Vor dem Drucken lädt die Anwendung Bilder und Schriftarten. Exporte und Ausdrucke geschützt verwahren und nach Gebrauch löschen.

Die Planung schreibt manuelle Änderungen nicht in das öffentliche Kontingent zurück. Nach neuen Buchungen oder Stornierungen den bestehenden Plan sichern, neu importieren und Änderungen prüfen. „Neu starten“ im Planer entfernt keine Online-Reservierungen.

### Warum trotz null Konflikten Wünsche offen sein können

Die Konfliktzahl erfasst unerwünschte Tischgemeinschaften und unerfüllte Anforderungen an Barrierefreiheit. Wünsche wie „mit Familie Hoffmann“ oder „Tisch 99“ können offen bleiben, ohne einen solchen Konflikt auszulösen. Auch eine Gruppe mit elf Personen passt nicht an einen einzelnen Tisch. Die automatische Verteilung probiert Verschiebungen und Tausche aus und behält die beste gefundene Lösung. Das Team entscheidet über verbleibende Wünsche.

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

| Dateien | Aufgabe |
| --- | --- |
| `index.html`, `js/booking.js`, `js/guide.js`, `js/season.js` | Besucherseiten, Formular, Anleitung und Spielplan |
| `planer.html`, `js/app.js`, `js/planner.js` | Teamzugang, lokale Planung, Druck und Export |
| `js/gaesteliste.js` | Verknüpfung: Wünsche ins Hinweisfeld schreiben und daraus die Excel-Gästeliste erzeugen |
| `js/parse.js`, `js/allocate.js` | Listen einlesen, Wünsche erkennen und Gruppen verteilen |
| `js/auditorium.js`, `js/viewer.js`, `js/hall.js`, `js/furniture.js` | 3D-Geometrie, Kamera, Auswahl und Plan |
| `css/`, `images/` | Gestaltung, Logo und Bildvorlagen |
| `backend/worker.mjs` | Verfügbarkeit, Reservierung, Fristen und Verwaltung |
| `backend/supabase.sql`, `backend/supabase.mjs`, `backend/postgres.mjs` | Tabellen, Einstieg der Edge Function und Verbindung zu Postgres |
| `js/receipt.mjs`, `backend/confirmation.mjs` | Gemeinsame deutschsprachige Vorlage für Download und Mail |
| `backend/outbox.mjs`, `backend/gmx.mjs`, `tools/GMX-Start.ps1`, `tools/mail-pc.mjs` | Geschützte Warteschlange, Versand direkt aus Supabase und Reserve auf dem Windows-PC |

GitHub Pages liefert die Oberfläche aus dem Hauptzweig main. Die Supabase Edge Function `buchung` im Projekt „Kabaeuske Reservierung“ (Frankfurt) verwaltet die Daten. Das Schema `kabaeuske` ist nicht über die Data API erreichbar. Eine Änderung auf GitHub aktualisiert den Dienst nicht automatisch. Bei einer neuen Datenbank `backend/supabase.sql` im SQL-Editor ausführen. `tools/Supabase-Einrichten.ps1` überträgt die Geheimnisse BOOKING_ADMIN und MAIL_BRIDGE_TOKEN und veröffentlicht den Dienst, nach Änderungen genügt der Schalter `-NurFunktion`. Kostenlose Projekte pausiert Supabase nach etwa sieben Tagen ohne Nutzung. Dann im Supabase-Dashboard wieder starten. schema.sql, 0001_terms.sql und 0002_outbox.sql gehören zum früheren Dienst und zu den SQLite-Tests. Niemals Schlüssel, echte Listen oder Kennwörter veröffentlichen.

**Datenschutz.** Öffentlich sieht man nur Kontingente und belegte Nummern. Intern werden fiktive Namen, Gruppe, Termin, Plätze, Hinweise, Zeitpunkt, Testbedingungen und ein Prüfwert des Codes verarbeitet. Der lokale Plan ist mit dem Masterschlüssel geschützt. Die E-Mail-Adresse wird für den Versand verwendet und nicht in der Buchungstabelle abgelegt. Hinweise fehlen bewusst in der Mail. Für Downloads, Ausdrucke und Postfächer gelten eigene Löschwege. Siehe [Datenschutz](https://alexanderleusch.github.io/kabaeuske/datenschutz.html) und [Impressum](https://alexanderleusch.github.io/kabaeuske/impressum.html).

**Buchungsübersicht.** `js/dashboard.js` zeigt im Tischplaner unter **Buchungen** Kennzahlen, Auslastung, Saalbelegung und Reservierungen aller Termine. Sie liest nur über den Masterschlüssel und speichert nichts auf dem Gerät.

## 6. GMX im Alltag

**Direkt über Supabase.** `powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\Supabase-Einrichten.ps1 -Mail` hinterlegt einmalig das GMX-App-Passwort als Geheimnis und prüft die Anmeldung. Danach verschickt der Buchungsdienst die Bestätigungen ohne PC und wiederholt sie bei Störungen. Das kostenlose Supabase-Projekt pausiert nach etwa sieben Tagen ohne Nutzung, dann stehen Buchung und Versand still.

**Reserve über den PC.** Auf dem eingerichteten Windows-PC im Projektordner `pwsh -NoProfile -STA -File .\tools\GMX-Start.ps1` ausführen. Im Fenster anmelden und es geöffnet lassen. Der PC muss aktiv und online bleiben. Das Passwort gehört ausschließlich in die lokale Anmeldung oder in die verdeckte Eingabe des Einrichtungsskripts. Der Helfer meldet sich regelmäßig beim Server. Nach 45 Sekunden ohne Lebenszeichen weist die Seite auf den fehlenden Versand hin.

Versandaufträge werden verschlüsselt für höchstens 24 Stunden vorgehalten und einmalig abgeholt. Es gelten höchstens drei Nachrichten je Empfänger und 30 insgesamt pro zehn Minuten. Die Annahme durch GMX ist keine Zustellgarantie. Bei einem Problem den Download verwenden und keine zweite Reservierung anlegen. [Einrichtung und Fehlerhilfe](backend/GMX.md).

### Automatische Buchungsliste

`tools/Buchungsliste-Google.gs` füllt eine Google Tabelle alle zehn Minuten mit allen Buchungen. Das Team richtet sie einmal im eigenen Google-Konto ein, siehe `docs/WALKTHROUGH.md`. Termine, Preis und Spalten stehen auch in diesem Skript. Für eine neue Saison dort anpassen und das Skript in der Tabelle ersetzen. Den Masterschlüssel nie in den Skripttext schreiben.

### Erklärvideos

In den Anleitungen beider Seiten und im README stehen drei Filme ohne Ton: Platz selbst wählen, Nur Ticket reservieren und Automatische Tischzuteilung. Bei sichtbaren Änderungen an Buchung, Regeln oder Tischplaner müssen sie neu erstellt werden. Der Weg steht in `docs/WALKTHROUGH.md`.

## 7. Prüfen und weiterentwickeln

- Mit aktuellem Node.js einschließlich node:sqlite `npm test` ausführen. Mit `node tools/serve.mjs --test` läuft der ganze Ablauf lokal mit einem Buchungsdienst im Arbeitsspeicher (Schlüssel: test). Die Tests prüfen unter anderem Gruppen, Platzkonkurrenz, Fristen, Verwaltung und Versand.
- Im Browser beide Reservierungswege, kleine Bildschirme, Bühnenblick, Excel-Startseite und Druck prüfen. Im Beispiel mit 132 Gästen entstanden 22 Druckseiten mit 18 Tischkarten.
- Am 21. Dezember 2026 wurde eine Testreservierung für den 10. Oktober 2026, Tisch 4, Platz 6, zentral gespeichert. GMX nahm die Nachricht an das eigene Testpostfach an. Der Eingang wurde nicht geprüft.
- Für 2027 Termine, Beginnzeiten, Preise, Seniorenregelung, Kontingent, Testmodus, Aufbewahrung, Kontaktadresse und Datenschutz vor der Freigabe mit dem Verein abstimmen. Testablauf nach 24 Stunden und vergangene Fristen keinesfalls unverändert übernehmen. Danach Frontend, Server, Bestätigung und Tests gemeinsam prüfen.
- Bei jeder fachlichen Änderung dieses Dokument, [Regelbuch](RULES.md), [Walkthrough](docs/WALKTHROUGH.md), öffentliche Anleitung und Mailbeispiele abgleichen. Im Regelbuch stehen auch noch unbeschlossene Vorschläge. Der Kontakt für Rückfragen in der Anleitung ist bisher „TBD“.
