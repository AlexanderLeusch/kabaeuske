# Kabäuske · Reservierung und Tischplanung

Stand 21. Dezember 2026 · Theaterkreis -KABÄUSKE- e. V. · Pastor-Bouwmans-Haus, Neuss-Reuschenberg

Das Projekt verbindet die Platzreservierung für Besucher mit der internen Vorbereitung des Theaterabends. Beide Bereiche nutzen dieselben Tischnummern. Online-Reservierungen zählen zentral für alle Geräte. Die eigentliche Tischplanung findet auf dem Gerät des Teams statt.

| Einstieg | Zweck |
| --- | --- |
| [Reservierung](https://alexanderleusch.github.io/kabaeuske/) | Termin, Plätze, persönliche Angaben und Bestätigung |
| [Anleitung für Gäste](https://alexanderleusch.github.io/kabaeuske/#anleitung) | Bebilderter Ablauf in fünf Schritten |
| [Tischplanung](https://alexanderleusch.github.io/kabaeuske/planer.html) | Excel-Import, Anleitung, Gästeliste, Tische und Saalplan |
| [Quellcode](https://github.com/AlexanderLeusch/kabaeuske) | Gemeinsamer Entwicklungsstand von Oberfläche und Buchungsdienst |

## 1. Was heute gilt

Die 15 [Vereinstermine der Saison 2026](https://www.kabaeuske.de/termine) vom 25. September bis 18. Oktober sind vorbei. Die Anwendung läuft im Testbetrieb. Nur erfundene Namen und Wünsche verwenden. Der Test erzeugt keine gültige Eintrittskarte. Eine echte E-Mail kann auf Wunsch verschickt werden.

Die Reservierung ist kostenlos und ohne Kaufverpflichtung. Wer vor Ort eine Erwachsenenkarte kauft, zahlt 12 Euro bar oder per Karte. Die Seniorenvorstellung bleibt bis zur Preisentscheidung gesperrt. Es gibt keine Onlinezahlung.

## 2. So reservieren Gäste

1. **Vorstellung wählen.** Das Auswahlfeld zeigt den Bestand je Termin. „Aktualisieren“ lädt die Zahlen neu.
2. **Eine bis acht Personen angeben.** Wer selbst wählen möchte, markiert pro Person einen nummerierten Stuhl. Die Gruppe darf sich auf mehrere Tische verteilen. Bei „Nur Ticket reservieren“ übernimmt das Team die Zuteilung später.
3. **Auswahl prüfen.** Grün bedeutet verfügbar, Rot belegt. Ein optionaler Hinweis mit bis zu 180 Zeichen erreicht das Team. Eine Bitte um stufenlosen Zugang muss das Team prüfen. Sie garantiert keinen bestimmten Platz. Keine Gesundheitsdaten eingeben.
4. **Weiter zu den Angaben.** Auf einer eigenen Seite stehen Felder für die buchende Person und jeden Gast. Die buchende Person kann als erster Gast übernommen werden. Wenn der Versand-PC verbunden ist, kann man die eigene E-Mail-Adresse ergänzen. Erst „Kostenlos reservieren“ übermittelt die Reservierung.
5. **Bestätigung speichern.** Die Bestätigungsseite bietet einen HTML-Download mit den Plätzen oder dem Hinweis zur späteren Vergabe. Den gemeinsamen Stornocode vertraulich aufbewahren. Bei einem E-Mail-Problem die gespeicherte Bestätigung nutzen.

### Wenn zwei Personen denselben Stuhl wählen

Die Auswahl im Browser hält keinen Platz frei. Wenn zwei Gruppen gleichzeitig Tisch 4, Platz 6 für dieselbe Vorstellung anfragen, erhält die erste erfolgreich gespeicherte Gruppe den Platz. Die andere bekommt einen Hinweis und muss neu wählen. Es entsteht keine Teilreservierung. Flexible Tickets reduzieren sofort die Gesamtzahl verfügbarer Karten. Darum können mehr einzelne Stühle frei aussehen, als noch Karten verfügbar sind.

### Stornierung und Ablauf

Bis einschließlich 14 Kalendertage vor Beginn zur selben Ortszeit in Neuss kann die gesamte Gruppe mit Termin und Code storniert werden. Für den 10. Oktober 2026 um 20 Uhr war der letzte Zeitpunkt der 26. September um 20 Uhr. Danach sperrt der Server die Stornierung. Alle Fristen 2026 sind abgelaufen. Testreservierungen verfallen unabhängig davon nach 24 Stunden. Der Dienst bereinigt abgelaufene Einträge beim nächsten Zugriff.

## 3. So arbeitet das Team

Der Teamlink startet auf „Wer sitzt wo?“ mit dem Excel-Import. Daneben steht die Anleitung. Die Startseite ist sichtbar, geschützte Funktionen und Namenslisten erfordern den Masterschlüssel. Diesen privat verwahren. Vor einem Schlüsselwechsel den lokalen Plan exportieren.

- **Excel.** Eine Vorlage aus dem Ordner `vorlage/` verwenden oder das Beispiel mit 132 fiktiven Gästen öffnen. Excel, CSV und ODS werden im Browser verarbeitet. Gruppen und Sitzwünsche nach dem Import kontrollieren.
- **Online.** Im Saalplan die richtige Vorstellung wählen und „Laden & verteilen“ drücken. Fest reservierte Stühle bleiben erhalten. Flexible Tickets werden im lokalen Plan verteilt. Importe ersetzen den bisherigen Stand. Excel und Onlinebestand werden dabei nicht automatisch zusammengeführt.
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

Die Übersicht blickt von der Bühne in den Saal. Hinten links liegt die leere Durchreiche mit der Aufschrift „Kellnerbar“. Eine Tischnummer öffnet die Stühle. „Alle Tische“ führt zurück. „Bühnenblick“ dreht die Perspektive um. Das bereitgestellte Bühnenfoto bildet die Beispielkulisse hinter den dreidimensionalen Möbeln. Die Stockwerke, Gänge, Türen, Geländer und Stuhlprofile orientieren sich an Fotos. Die Maße sind geschätzt. Für die tatsächliche Bestuhlung und Zugänglichkeit ist eine Prüfung vor Ort nötig.

Ohne WebGL steht der zweidimensionale Plan bereit. Original-Logo, Violetttöne, warme Holztöne und Fensterrahmen verbinden Website, Tab-Symbol, Tischkarten und Bestätigungen.

## 5. Technik und Verantwortung

| Dateien | Aufgabe |
| --- | --- |
| `index.html`, `js/booking.js`, `js/guide.js`, `js/season.js` | Besucherseiten, Formular, Anleitung und Spielplan |
| `planer.html`, `js/app.js`, `js/planner.js` | Teamzugang, lokale Planung, Druck und Export |
| `js/parse.js`, `js/allocate.js` | Listen einlesen, Wünsche erkennen und Gruppen verteilen |
| `js/auditorium.js`, `js/viewer.js`, `js/hall.js`, `js/furniture.js` | 3D-Geometrie, Kamera, Auswahl und Plan |
| `css/`, `images/` | Gestaltung, Logo und Bildvorlagen |
| `backend/worker.mjs`, `backend/*.sql` | Verfügbarkeit, Reservierung, Fristen, Verwaltung und D1-Datenbank |
| `js/receipt.mjs`, `backend/confirmation.mjs` | Gemeinsame deutschsprachige Vorlage für Download und Mail |
| `backend/outbox.mjs`, `backend/gmx.mjs`, `tools/GMX-Start.ps1`, `tools/mail-pc.mjs` | Geschützte Warteschlange und Versand auf dem Windows-PC |

GitHub Pages liefert die Oberfläche aus dem Hauptzweig main. Der separate Sites-Dienst unter `kabaeuske-platzreservierung.alexander-leusch01.chatgpt.site` verwaltet die Daten. Eine Änderung auf GitHub aktualisiert den Dienst nicht automatisch. Bei einer neuen Datenbank zuerst schema.sql, dann 0001_terms.sql und 0002_outbox.sql anwenden. Den Worker mit seinen Abhängigkeiten einschließlich receipt.mjs bündeln und separat veröffentlichen. DB, erlaubte Herkunft und die Geheimnisse BOOKING_ADMIN und MAIL_BRIDGE_TOKEN prüfen. Niemals Schlüssel, echte Listen oder Kennwörter veröffentlichen.

**Datenschutz.** Öffentlich sieht man nur Kontingente und belegte Nummern. Intern werden fiktive Namen, Gruppe, Termin, Plätze, Hinweise, Zeitpunkt, Testbedingungen und ein Prüfwert des Codes verarbeitet. Der lokale Plan ist mit dem Masterschlüssel geschützt. Die E-Mail-Adresse wird für den Versand verwendet und nicht in der Buchungstabelle abgelegt. Hinweise fehlen bewusst in der Mail. Für Downloads, Ausdrucke und Postfächer gelten eigene Löschwege. Siehe [Datenschutz](https://alexanderleusch.github.io/kabaeuske/datenschutz.html) und [Impressum](https://alexanderleusch.github.io/kabaeuske/impressum.html).

## 6. GMX im Alltag

Auf dem eingerichteten Windows-PC im Projektordner `pwsh -NoProfile -STA -File .\tools\GMX-Start.ps1` ausführen. Im Fenster anmelden und es geöffnet lassen. Der PC muss aktiv und online bleiben. Das Passwort gehört ausschließlich in die lokale Anmeldung. Der Helfer meldet sich regelmäßig beim Server. Nach 45 Sekunden ohne Lebenszeichen entfällt das E-Mail-Angebot beim nächsten Laden.

Versandaufträge werden verschlüsselt für höchstens zehn Minuten vorgehalten und einmalig abgeholt. Es gelten höchstens drei Nachrichten je Empfänger und 30 insgesamt pro zehn Minuten. Die Annahme durch GMX ist keine Zustellgarantie. Bei einem Problem den Download verwenden und keine zweite Reservierung anlegen. [Einrichtung und Fehlerhilfe](backend/GMX.md).

## 7. Prüfen und weiterentwickeln

- Mit aktuellem Node.js einschließlich node:sqlite die Prüfungen `npm test`, `node tools/test-bookings.mjs` und `node tools/test-outbox.mjs` ausführen. Sie prüfen unter anderem Gruppen, Platzkonkurrenz, Fristen, Verwaltung und Versand.
- Im Browser beide Reservierungswege, kleine Bildschirme, Bühnenblick, Excel-Startseite und Druck prüfen. Im Beispiel mit 132 Gästen entstanden 22 Druckseiten mit 18 Tischkarten.
- Am 21. Dezember 2026 wurde eine Testreservierung für den 10. Oktober 2026, Tisch 4, Platz 6, zentral gespeichert. GMX nahm die Nachricht an das eigene Testpostfach an. Der Eingang wurde nicht geprüft.
- Für 2027 Termine, Beginnzeiten, Preise, Seniorenregelung, Kontingent, Testmodus, Aufbewahrung, Kontaktadresse und Datenschutz vor der Freigabe mit dem Verein abstimmen. Testablauf nach 24 Stunden und vergangene Fristen keinesfalls unverändert übernehmen. Danach Frontend, Server, Bestätigung und Tests gemeinsam prüfen.
- Bei jeder fachlichen Änderung dieses Dokument, [Regelbuch](RULES.md), [Walkthrough](docs/WALKTHROUGH.md), öffentliche Anleitung und Mailbeispiele abgleichen. Im Regelbuch stehen auch noch unbeschlossene Vorschläge. Der Kontakt für Rückfragen in der Anleitung ist bisher „TBD“.
