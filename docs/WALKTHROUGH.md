# Kabäuske | Von der Ticketbuchung bis zum Einlass

Stand 22. Dezember 2026 · [Buchungsseite](https://alexanderleusch.github.io/kabaeuske/#buchung) · [Bebilderte Anleitung](https://alexanderleusch.github.io/kabaeuske/#anleitung) · [Regelbuch](../RULES.md)

Das Projekt verbindet eine öffentliche Buchung mit der internen Tischplanung für das Pastor-Bouwmans-Haus in Neuss-Reuschenberg. Gäste wählen einen Platz oder lassen sich später einen zuteilen. Die Verwaltung kann dieselben Buchungen im Saalplan prüfen, verteilen und für den Einlass ausgeben.

**Testbetrieb** · Die [15 Termine aus dem Jahr 2026](https://www.kabaeuske.de/termine) sind vergangen. Verwende fiktive Namen. Im Test entsteht keine Zahlungspflicht. Die Testbestätigung ist keine Eintrittskarte.

## 1. Ein Ticket buchen

1. Öffne **Buchung** und wähle eine Vorstellung. Kontrolliere Datum und Uhrzeit. Wähle eine bis zehn Personen. Der Bestand erneuert sich alle 30 Sekunden von selbst, mit **Aktualisieren** sofort. Die Seniorenvorstellung bleibt bis zur Preisfestlegung gesperrt.
2. Entscheide dich für einen der beiden Wege.
   - **Platz selbst wählen** · Klicke auf **Weiter zur Platzwahl**. Erst dort erscheinen Saal, freie Plätze und Bühnenblick. „Termin oder Personen ändern“ führt zurück. Wähle beispielsweise Tisch 4 im Parkett. Unterhalb der Bühne erscheint der Tisch im Detail. Klicke auf Stuhl 6. In der Zusammenfassung steht nun „Tisch 4 · Platz 6“. In der Übersicht kennzeichnen grüne Punkte freie Stühle und rote Kreuze belegte. Die Zahlen pro Tisch und Bereich zeigen die freien Stühle. Tickets ohne Platzwahl verringern das gesamte Ticketkontingent, bevor sie einem bestimmten Stuhl zugeteilt sind. In der Detailansicht steht unter jedem Stuhl „Verfügbar“ oder „Belegt“.
   - **Nur Ticket reservieren** · Die Stuhlauswahl entfällt. Jede Person zählt sofort zum Kontingent. Die Verwaltung teilt den Platz später im Saalplan zu.
3. Wähle **Weiter zu den Angaben**. Trage fiktive Namen für die buchende Person und jeden Gast ein. Deine eigene E-Mail-Adresse ist Pflicht, denn dorthin geht die Bestätigung. Ohne feste Platzwahl kannst du Wünsche zu Tischnachbarn, Verein und Bereich angeben. Prüfe die Zusammenfassung mit Termin und Platzwahl. Der vorgesehene Preis für Erwachsene beträgt 12,00 €. Die Reservierung ist verbindlich und verpflichtet zur Zahlung des Eintritts für alle reservierten Plätze vor Ort, in bar oder mit Karte. Wer ohne rechtzeitige Stornierung nicht erscheint, wird als No-Show vermerkt. Im Testbetrieb entsteht keine Zahlungspflicht.
4. Klicke auf **Zahlungspflichtig reservieren**. War ein anderer Gast schneller, wird die Verfügbarkeit aktualisiert. Wähle einen freien Stuhl und prüfe die Zusammenfassung erneut.
5. Klicke nach erfolgreicher Buchung auf **Bestätigung speichern**. Die HTML-Datei lässt sich im Browser öffnen und drucken. Bewahre sie vor der nächsten Buchung auf. Die Reservierung bleibt auch bei einem Versandfehler bestehen.

**Stornierung** · Bis einschließlich 14 Tage vor Beginn (Ortszeit Neuss) lässt sich die gesamte Reservierung aufheben. Danach ist der Vorgang gesperrt. Bei den Tests für 2026 ist die Frist bereits abgelaufen. Innerhalb der Frist gilt Folgendes. Wähle die ursprüngliche Vorstellung. Öffne „Testreservierung stornieren“, füge den persönlichen Code aus der Bestätigung ein und bestätige. Prüfe anschließend die Verfügbarkeit. Bei einem falschen Code oder Termin ändert sich der Bestand nicht.

## 2. Als Master arbeiten

Öffne den [separaten Tischplaner](https://alexanderleusch.github.io/kabaeuske/planer.html), dort siehst du **Wer sitzt wo?** und kannst eine Datei auswählen. Erst beim Einlesen oder für geschützte Arbeitsschritte brauchst du den Masterschlüssel. Über „Team anmelden“ startest du im **Excel-Import**, auch nach der Anmeldung über einen alten Saalplan-Link. Der zweite Reiter öffnet die **Anleitung**. Danach folgen **Gästeliste**, **Tische** und **Saalplan**. Ein Klick auf das Logo führt zum Import zurück und behält deine Planung bei. Die Anleitung im Planer erklärt die Tischplanung. Die öffentliche Seite zeigt nur Reservierung und Besucheranleitung. Die Anmeldung endet beim Neuladen und nach 15 Minuten Inaktivität. Melde dich auf gemeinsam genutzten Geräten nach der Arbeit ab.

### Mit Onlinebuchungen starten

Unter **Buchungen** siehst du vorab Auslastung, Saalbelegung und alle Reservierungen je Vorstellung. **Alle Buchungen als Excel** speichert den aktuellen Stand mit einem Blatt je Vorstellung.

1. Im **Saalplan** wählst du die Vorstellung. Ihre Buchungen werden geladen und verteilt, ein früherer Plan dieser Vorstellung erscheint wieder. **Laden & verteilen** übernimmt neue Buchungen. Bei einem leeren Termin bleibt der bisherige Plan erhalten.
2. Prüfe vor dem Bestätigen, ob ein vorhandener Plan noch gebraucht wird. Sichere ihn über **Excel**. Der Import ersetzt die lokale Planung einschließlich Tischkonfiguration.
3. Kontrolliere in der Gästeliste Termin, Anzahl und feste Plätze. Flexible Tickets werden beim Laden automatisch verteilt.
4. Prüfe im **Saalplan** das Ergebnis. Mit **Automatisch verteilen** kannst du erneut rechnen lassen. Feste Plätze bleiben erhalten. Prüfe nach dem Lauf insbesondere „Ohne Tisch“ und „Offene Wünsche“.

Die Onlinebuchungen werden als Momentaufnahme geladen. Die lokale Platzverteilung wird nicht an den Buchungsdienst zurückgeschrieben. Wenn weitere Buchungen eingehen, können Gäste online noch einen Stuhl wählen, den du lokal bereits einem flexiblen Ticket zugeordnet hast. Deshalb den endgültigen Plan erst nach Ende der Buchungsannahme aus dem neuesten Stand erstellen. Eine automatische Reservierungssperre zum Vorstellungsbeginn ist derzeit nicht eingerichtet.

### Reservierungen als Excel ausgeben

1. Im **Saalplan** die Vorstellung wählen und auf **Als Excel speichern** klicken. Der lokale Plan bleibt unverändert.
2. Die Datei enthält die Blätter „Gäste“, „Tische“ und „Hinweise“. Namen, Gruppen, Wünsche und feste Plätze stehen in den Spalten, die der Import liest. Welche Angabe wohin gehört, steht im [Regelbuch](../RULES.md#2-buchung-und-kapazität).
3. Bei Bedarf in Excel ergänzen, zum Beispiel telefonische Reservierungen. Danach unter **Excel-Import** öffnen und den **Saalplan** aufrufen. Selbst gewählte Stühle bleiben gesperrt, alle anderen Gäste werden verteilt.

„Laden & verteilen“ nutzt dieselbe Umwandlung ohne Umweg über eine Datei.

### Buchungsliste, die sich selbst füllt

Eine Google Tabelle kann alle Buchungen selbst abholen, auch wenn kein Rechner läuft. Sie hat eine Übersicht und je Vorstellung ein Blatt mit Datum, Uhrzeit, buchender Person, Gästen und Plätzen, wie die Excel aus dem Tischplaner. Sie aktualisiert sich alle zehn Minuten.

1. Unter [sheets.new](https://sheets.new) eine leere Tabelle anlegen und **Erweiterungen → Apps Script** öffnen.
2. Den vorhandenen Text löschen, den Inhalt von [Buchungsliste-Google.gs](../tools/Buchungsliste-Google.gs) vollständig einfügen und speichern.
3. Die Tabelle neu laden. Nach einigen Sekunden erscheint das Menü **Kabäuske**. Dort **Einrichten** wählen, den Zugriff erlauben und nochmals **Einrichten** wählen, falls keine Eingabe erscheint. Google warnt bei selbst eingefügten Skripten, dass die App nicht überprüft ist.
4. Den Masterschlüssel eingeben. Er liegt danach in den Nutzereinstellungen des eigenen Google-Kontos und nicht in der Tabelle.

**Gut zu wissen**

- **Jetzt aktualisieren** holt den Stand sofort. **Datei → Herunterladen → Microsoft Excel** speichert ihn als Excel-Datei.
- Stornierte und abgelaufene Buchungen verschwinden beim nächsten Abruf. Der Versionsverlauf von Google kann ältere Stände behalten.
- Die Blätter der Vorstellungen werden überschrieben. Eigene Notizen gehören in ein eigenes Blatt.
- Die Tabelle enthält Namen und Wünsche. Nur gezielt im Team freigeben, nie über einen öffentlichen Link. Nach der Saison löschen.
- Bei einer Störung bleiben die alten Daten stehen, die Übersicht nennt den Grund.
- Nach einem Wechsel des Masterschlüssels erneut **Einrichten** wählen. **Automatik ausschalten** löscht den gespeicherten Schlüssel.

### Mit einer Excel-Liste starten

1. Öffne **Excel-Import**. Für einen Probelauf wähle **Beispiel ausprobieren** mit 132 fiktiven Gästen. Für eigene Daten nutze die [leere Vorlage](../vorlage/Kabaeuske_Gaesteliste_Vorlage.xlsx). Der Excel-Import ist ein alternativer Start und führt keine Listen zusammen.
2. Verwende eine Zeile pro Gast und die Spalten Vorname, Nachname, Gruppe / Buchung, Präferenzen und Bemerkung. Gleiche Gruppenbezeichnungen verbinden Gäste.
3. Kontrolliere die erkannten Angaben. Beispiele sind „mit Familie Becker“, „nicht neben Uwe Brandt“, „barrierefrei“ und „Tisch 12“. Mit den Filtern findest du Hinweise und Wünsche. Korrigiere den Text direkt in der Liste.
4. Prüfe unter **Tische** die Nummern, Bereiche, Kapazitäten und Merkmale. Das Blatt „Tische“ einer Arbeitsmappe kann eine eigene Bestuhlung mitbringen.
5. Öffne **Saalplan**. Bei einer neuen Excel-Liste startet die automatische Verteilung, sofern noch kein Plan vorliegt.

## 3. Saalplan lesen und korrigieren

[hall.js](../js/hall.js) verbindet die bestehende Sitzplatzwahl mit [viewer.js](../js/viewer.js). [auditorium.js](../js/auditorium.js) baut den Raum mit der lokal eingebundenen Three.js-Bibliothek auf.

![Blick von der Bühne auf die drei Emporen](../images/zuschauerraum.png)

Die Besucheransicht zeigt die freie Kartenzahl im Terminmenü. Der gewählte Termin erneuert sich alle 30 Sekunden, die übrigen alle fünf Minuten. „Aktualisieren“ lädt alle sofort neu. Flexible Reservierungen reduzieren das Kontingent, ohne schon einen bestimmten Stuhl zu belegen.

Im Standardsaal öffnet sich bei WebGL-Unterstützung die **3D-Ansicht**. Ein Klick auf die Tischnummer zeigt die Stühle. Besucher wählen dort ihre Platznummer, das Team sieht die Belegung und die zugehörige Liste. **Alle Tische** führt zurück. Bei geöffnetem Tisch zeigt **Bühnenblick** die Sicht von diesem Platz, über die Nummern im Bild wechselst du den Stuhl. Aus der Übersicht ohne gewählten Stuhl gilt die Sicht aus der Saalmitte. **Bühnenblick** zeigt aus dem Saal die Bühne mit einer Beispielkulisse, gekennzeichnet als Demo-Bild. Die Maße sind aus dem Foto geschätzt. **Plan** zeigt die Übersicht für das Verschieben von Gästen und steht auch ohne 3D zur Verfügung. Beim Drucken stehen die Namen und Platznummern im Fensterrahmen neben der Tischnummer.

Im Plan liegt die Bühne unten. Von dort folgen Parkett und drei Emporen. Die Fotoansicht legt geschätzte Positionen über das Saalfoto und ist bei mehr als vier Bereichen oder mehr als fünf Tischen in einer Reihe nicht verfügbar. Lokale Änderungen am Saal verändern die öffentliche Buchungsansicht nicht.

- Klicke auf einen Tisch, um Belegung, freie Plätze, Merkmale und die Gästeliste zu sehen. Auf dem Handy stehen die Details unter dem Plan.
- Klicke auf einen Namen, um Wünsche und Gruppenzugehörigkeit zu prüfen. Ändere bei Bedarf den Tisch im Detailfenster. Am Computer kannst du den Namen auch auf den Zieltisch ziehen.
- Prüfe vorher „Gruppe beim Verschieben mitnehmen“. Eine Verschiebung fixiert den Tisch für weitere Berechnungen. „Fixierungen lösen“ gibt manuelle Zuordnungen frei. Fest reservierte Stühle bleiben geschützt.
- Mit **Neue Variante** probierst du eine andere Verteilung. Vergleiche die folgenden Werte und prüfe danach die einzelnen Hinweise.

| Anzeige | So liest du sie |
|---|---|
| Gäste platziert | Zugeordnete Gäste im Verhältnis zur gesamten Gästeliste |
| Personenwünsche erfüllt | Zusammen- und Getrenntsitze, bei Gruppen teilweise anteilig |
| Bereichswünsche erfüllt | Wie viele erkannte Bereichswünsche zum gewählten Tisch passen |
| Konflikte | Verletzte Trennungswünsche und unerfüllte Wünsche nach Barrierefreiheit |

Ohne auswertbare Wünsche zeigt die jeweilige Quote 100 %. Prüfe die Tischkapazitäten separat. Eine konfliktfreie Anzeige allein genügt nicht für die Freigabe.

## 4. Einlass vorbereiten

**Excel** erstellt eine Arbeitsmappe mit Tischplan, alphabetischer Übersicht, Wunschprüfung und Tischen. **Drucken** erzeugt Tischübersichten, Einlassliste und Tischkarten. Prüfe im Druckdialog den Seitenbereich. Die Karten nehmen jeweils eine eigene Seite ein. Sichere die exportierte Datei unter einem eindeutigen Namen mit Vorstellungsdatum.

Der Browser speichert den aktuellen Plan verschlüsselt auf dem Gerät. Der Masterschlüssel wird zum Entschlüsseln benötigt. Ein lokaler Neustart oder das Löschen der Browserdaten entfernt den lokalen Stand. Die zentralen Buchungen bleiben bestehen. Sichere lokale Änderungen vor Geräte- oder Schlüsselwechsel.

## 5. Technischer Aufbau

```text
GitHub Pages
  ├─ Öffentliche Buchung und Anleitung
  │    └─ HTTPS → Supabase Edge Function → Postgres-Datenbank je Vorstellung gefiltert
  │                     └─ Bestätigung als HTML und E-Mail
  └─ Masterzugang
       ├─ Geschützter Abruf → lokale Kopie der Buchungen
       └─ Alternativ Excel → Wünsche → Verteilung → Plan → Excel / Druck
```

| Datei | Aufgabe |
|---|---|
| [index.html](../index.html) und [css](../css) | Reiter, Dialoge, responsive Darstellung und Druck |
| [booking.js](../js/booking.js) | Öffentliches Reservierungsformular und Verfügbarkeit |
| [planer.html](../planer.html) und [planner.js](../js/planner.js) | Masteranmeldung, Import, automatische Verteilung und verschlüsselter lokaler Speicher |
| [season.js](../js/season.js) | Gemeinsame Termine und Verbindung zum Reservierungsdienst |
| [guide.js](../js/guide.js) | Öffentliche Anleitung und zusätzliche Schritte für die Verwaltung |
| [furniture.js](../js/furniture.js) und [photo.js](../js/photo.js) | Gemeinsame SVG-Möbel und Umschaltung auf das Saalfoto |
| [gaesteliste.js](../js/gaesteliste.js) | Verknüpfung zwischen Reservierung und Tischplaner, Excel-Gästeliste |
| [parse.js](../js/parse.js) | Standardtische, Excel-Einlesen, Namensabgleich und Wunschinterpretation |
| [allocate.js](../js/allocate.js) | Gruppenbildung, erste Verteilung, Optimierung und Auswertung |
| [app.js](../js/app.js) | Lokaler Plan, reservierte Stühle, manuelle Eingriffe, Export und Druck |
| [worker.mjs](../backend/worker.mjs) | Serverseitige Prüfung von Terminen, Sitzcodes, Kontingent und Masterzugriff |
| [confirmation.mjs](../backend/confirmation.mjs) | [Gemeinsame Vorlage für Download und E-Mail](../js/receipt.mjs) mit eingerichtetem [GMX-Versand](../backend/GMX.md) oder Resend |
| [schema.sql](../backend/schema.sql) und [0001_terms.sql](../backend/0001_terms.sql) | Buchungstabelle und Kennung der bestätigten Bedingungen |

**Verteilung** · Die Software bündelt Gruppen, berücksichtigt feste Tische und baut eine erste Belegung auf. Danach verschiebt oder tauscht sie Gruppen in mehreren Durchläufen. Das Verfahren heißt Simulated Annealing. Es kann vorübergehend schlechtere Zwischenstände zulassen, um weitere Kombinationen zu finden. Die beste gefundene Lösung ist keine Garantie für das mathematische Optimum. Die [Regeln](../RULES.md) erklären die Prioritäten.

**Gemeinsamer Speicher** · GET /tickets liefert nur verfügbare Anzahl, vergebene Sitzcodes und Versandstatus. POST /tickets speichert eine Buchung oder hebt sie mit dem passenden Code auf. Der Parameter show enthält das Datum im Format JJJJ-MM-TT. Die Datenbank lässt jeden festen Sitz pro Termin einmal zu. Ein flexibles Ticket hat einen leeren Sitzwert. Die Kapazitätsprüfung erfolgt beim selben Schreibvorgang. GET /admin prüft den Masterschlüssel und liefert die Liste der ausgewählten Vorstellung.

## Prüfung und Veröffentlichung

1. Installiere mit npm install die Entwicklungsabhängigkeiten. Verwende für die Buchungstests Node.js ab 22.13.
2. Führe npm test aus. Dazu gehört auch die Prüfung des Skripts für die Google Tabelle mit nachgebauten Google-Diensten. Die Buchungstests arbeiten mit temporären Datenbanken (SQLite und Postgres) und prüfen unter anderem die 137. Buchung, Doppelplätze, getrennte Termine, Bestätigung und Zugriffsrechte.
3. Starte die Oberfläche bei Bedarf mit node tools/serve.mjs. Der öffentliche Dienst erlaubt Browserzugriffe von der GitHub-Pages-Domain. Für lokale Tests der Buchung node tools/serve.mjs --test verwenden. Der Buchungsdienst läuft dann im Arbeitsspeicher, der Masterschlüssel lautet test.
4. Prüfe am Desktop und auf dem Handy die beiden Buchungswege, einen bereits vergebenen Stuhl, einen Terminwechsel, die abgelaufene Stornofrist und die Masteransicht. Verwende ausschließlich fiktive Testdaten und entferne nur deine eigenen Testbuchungen.
5. GitHub Pages veröffentlicht die Oberfläche aus main. Der Buchungsdienst wird separat mit tools/Supabase-Einrichten.ps1 -NurFunktion veröffentlicht. Bei Backend-Änderungen ausstehende Datenbankänderungen einbeziehen und die aktive Version prüfen. Einzelheiten zur Konfiguration stehen in der [README](../README.md#betrieb-und-e-mail).
6. Bei Änderungen an Rollen, Terminen, Preisen, Abläufen oder Schnittstellen auch Regelbuch, diese Anleitung und den visuellen Reiter prüfen. Beim Saisonwechsel Datumsliste, serverseitige Terminprüfung, Preise, Texte, Uhrzeiten und Tests gemeinsam aktualisieren.

## Erklärvideos neu erstellen

Die drei Filme in `videos/` zeigen echte Bildschirmansichten mit erfundenen Namen. Der Film zur Zuteilung nutzt das Ergebnis des echten Algorithmus für die Beispielliste mit 132 Gästen. Nach sichtbaren Änderungen an der Buchung oder am Tischplaner die Filme neu erstellen. Nötig sind Node und Google Chrome sowie der laufende Testdienst auf Port 5174 (`PORT=5174 node tools/serve.mjs --test`). Danach im Ordner `tools/filme`:

1. `node capture.mjs <Projektordner> <Projektordner>/tools/filme/shots 1`, ebenso mit 2 und 3. Das nimmt die Ansichten auf. Pfade vollständig angeben.
2. `node trace.mjs <Projektordner> .` rechnet die Zuteilung für den dritten Film.
3. `node all.mjs <Projektordner>` schreibt die drei MP4-Dateien.

Texte und Ablauf stehen in `films.js`.

## Datenschutz und Testbetrieb

[Impressum](../impressum.html) und [Datenschutzhinweise](../datenschutz.html) stehen im Seitenfuß. Für Testbuchungen werden die eingetragenen fiktiven Namen verarbeitet. Der Server speichert zur Codeprüfung einen Prüfwert. Für den Versand wird die Bestätigung einschließlich Code bis zum Versand verschlüsselt zwischengespeichert. [Versand über GMX](../backend/GMX.md). Nach 24 Stunden verfällt die Buchung und der nächste Zugriff löscht sie aus der aktiven Datenbank. Die Verwaltung muss lokale Kopien und Exporte selbst löschen. Die Druck- und Exportfunktionen sind nur für die interne Arbeit vorgesehen.

**Bei Rückfragen melde dich per E-Mail an TBD.** Die Adresse wird noch ergänzt.
