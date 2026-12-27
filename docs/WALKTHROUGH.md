# Kabäuske | Reservierung von der Buchung bis zur Übergabe

Stand 26. Dezember 2026 · [Buchungsseite](https://alexanderleusch.github.io/kabaeuske/#buchung) · [Bebilderte Anleitung](https://alexanderleusch.github.io/kabaeuske/#anleitung) · [Regelbuch](../RULES.md)

Dieses Projekt nimmt Buchungen für das Pastor-Bouwmans-Haus in Neuss-Reuschenberg an. Gäste wählen das Parkett oder eine Empore oder überlassen dem Team die Zuteilung. Die Verwaltung prüft und verteilt dieselben Buchungen im [Tischplaner](https://alexanderleusch.github.io/kabaeuske-tischplaner/), siehe dessen [Projektanleitung](https://github.com/AlexanderLeusch/kabaeuske-tischplaner/blob/main/docs/WALKTHROUGH.md).

**Testbetrieb** · Die [15 Termine aus dem Jahr 2026](https://www.kabaeuske.de/termine) sind vergangen. Verwende fiktive Namen. Im Test entsteht keine Zahlungspflicht. Die Testbestätigung ist keine Eintrittskarte.

## 1. Ein Ticket buchen

1. Öffne **Buchung** und wähle eine Vorstellung. Kontrolliere Datum und Uhrzeit. Wähle eine bis zehn Personen. Der Bestand erneuert sich alle 30 Sekunden von selbst, mit **Aktualisieren** sofort. Die Seniorenvorstellung bleibt bis zur Preisfestlegung gesperrt.
2. Entscheide dich für einen der beiden Wege.
   - **Bereich selbst wählen** · Klicke auf **Weiter zum Saal**. Erst dort erscheinen Saal, freie Plätze und Bühnenblick. „Termin oder Personen ändern“ führt zurück. Klicke zum Beispiel auf **Empore 2**. Die Fläche leuchtet violett, in der Zusammenfassung steht „Empore 2“. Jeder Bereich zeigt seine freien Plätze und ist gesperrt, wenn sie für deine Gruppe nicht reichen. Tisch und Stuhl teilt das Team später in diesem Bereich zu.
   - **Nur Ticket reservieren** · Die Bereichswahl entfällt. Jede Person zählt sofort zum Kontingent. Das Team teilt Bereich und Tisch später im Saalplan zu.
3. Wähle **Weiter zu den Angaben**. Trage fiktive Namen für die buchende Person und jeden Gast ein. Deine eigene E-Mail-Adresse ist Pflicht, denn dorthin geht die Bestätigung. Du kannst Wünsche zu Tischnachbarn und Verein angeben, ohne Bereichswahl auch zum Bereich. Prüfe die Zusammenfassung mit Termin und Bereich. Der vorgesehene Preis für Erwachsene beträgt 12,00 €. Die Reservierung ist verbindlich und verpflichtet zur Zahlung des Eintritts für alle reservierten Plätze vor Ort, in bar oder mit Karte. Wer ohne rechtzeitige Stornierung nicht erscheint, wird als No-Show vermerkt. Im Testbetrieb entsteht keine Zahlungspflicht.
4. Klicke auf **Zahlungspflichtig reservieren**. War ein anderer Gast schneller, wird die Verfügbarkeit aktualisiert. Wähle einen Bereich mit genug Plätzen und prüfe die Zusammenfassung erneut.
5. Klicke nach erfolgreicher Buchung auf **Bestätigung speichern**. Die HTML-Datei lässt sich im Browser öffnen und drucken. Bewahre sie vor der nächsten Buchung auf. Die Reservierung bleibt auch bei einem Versandfehler bestehen.

**Stornierung** · Bis einschließlich 14 Tage vor Beginn (Ortszeit Neuss) lässt sich die gesamte Reservierung aufheben. Danach ist der Vorgang gesperrt. Bei den Tests für 2026 ist die Frist bereits abgelaufen. Innerhalb der Frist gilt Folgendes. Wähle die ursprüngliche Vorstellung. Öffne „Testreservierung stornieren“, füge den persönlichen Code aus der Bestätigung ein und bestätige. Prüfe anschließend die Verfügbarkeit. Bei einem falschen Code oder Termin ändert sich der Bestand nicht.

## Buchungsliste, die sich selbst füllt

Eine Google Tabelle kann alle Buchungen selbst abholen, auch wenn kein Rechner läuft. Sie hat eine Übersicht und je Vorstellung ein Blatt mit Datum, Uhrzeit, buchender Person, Gästen, Bereich, Tischnachbarn und weiteren Wünschen in eigenen Spalten, wie die Excel aus dem Tischplaner. Sie aktualisiert sich alle zehn Minuten.

1. Unter [sheets.new](https://sheets.new) eine leere Tabelle anlegen und **Erweiterungen → Apps Script** öffnen.
2. Den vorhandenen Text löschen, den Inhalt von [Buchungsliste-Google.gs](../tools/Buchungsliste-Google.gs) vollständig einfügen und speichern.
3. Die Tabelle neu laden. Nach einigen Sekunden erscheint das Menü **Kabäuske**. Dort **Einrichten** wählen, den Zugriff erlauben und nochmals **Einrichten** wählen, falls keine Eingabe erscheint. Google warnt bei selbst eingefügten Skripten, dass die App nicht überprüft ist.
4. Den Schlüssel für die Google Tabelle eingeben. `tools\Supabase-Einrichten.ps1 -Tabelle` erzeugt ihn und legt ihn in die Zwischenablage. Er liegt danach in den Nutzereinstellungen des eigenen Google-Kontos und nicht in der Tabelle.

**Gut zu wissen**

- **Jetzt aktualisieren** holt den Stand sofort. **Datei → Herunterladen → Microsoft Excel** speichert ihn als Excel-Datei.
- Stornierte und abgelaufene Buchungen verschwinden beim nächsten Abruf. Der Versionsverlauf von Google kann ältere Stände behalten.
- **Neue Fassung des Skripts:** Unter **Erweiterungen → Apps Script** den ganzen Text ersetzen, speichern und in der Tabelle **Kabäuske → Jetzt aktualisieren** wählen. Schlüssel und Automatik bleiben erhalten.
- Die Blätter der Vorstellungen werden überschrieben. Eigene Notizen gehören in ein eigenes Blatt.
- Die Tabelle enthält Namen und Wünsche. Nur gezielt im Team freigeben, nie über einen öffentlichen Link. Nach der Saison löschen.
- Bei einer Störung bleiben die alten Daten stehen, die Übersicht nennt den Grund.
- Die Tabelle hat einen eigenen Schlüssel, getrennt vom Masterschlüssel des Tischplaners. Nach einem Wechsel erneut **Einrichten** wählen. **Automatik ausschalten** löscht den gespeicherten Schlüssel.

## Saalansicht

[hall.js](../js/hall.js) verbindet die Bereichswahl mit [viewer.js](../js/viewer.js). [auditorium.js](../js/auditorium.js) baut den Raum mit der lokal eingebundenen Three.js-Bibliothek auf.

![Blick von der Bühne auf die drei Emporen](../images/zuschauerraum.png)

Die Besucheransicht zeigt die freie Kartenzahl im Terminmenü. Der gewählte Termin erneuert sich alle 30 Sekunden, die übrigen alle fünf Minuten. „Aktualisieren“ lädt alle sofort neu. Flexible Reservierungen reduzieren das Kontingent, ohne schon einen Bereich zu belegen.

Im Standardsaal öffnet sich bei WebGL-Unterstützung die **3D-Ansicht**. Besucher klicken dort auf Parkett, Empore 1, 2 oder 3 oder auf die Namen über dem Bild. **Bühnenblick** zeigt die Bühne aus der Mitte des gewählten Bereichs, über die Namen im Bild lassen sich die Bereiche vergleichen. **Zum Saal** führt zurück. Die Beispielkulisse ist als Demo-Bild gekennzeichnet. Die Maße sind aus dem Foto geschätzt. **Plan** zeigt dieselbe Auswahl in 2D und steht auch ohne 3D zur Verfügung. Im Tischplaner sieht das Team weiterhin jeden Tisch und jeden Stuhl.

## Technischer Aufbau

Den Weg einer Buchung erklärt [So funktioniert eine Buchung technisch](BUCHUNGSABLAUF.md), die Kosten der [Kostenvergleich](KOSTEN.md).

```text
GitHub Pages
  └─ Öffentliche Buchung und Anleitung
       └─ HTTPS → Supabase Edge Function → Postgres-Datenbank je Vorstellung gefiltert
                        ├─ Bestätigung als HTML und E-Mail
                        └─ Geschützter Abruf → Tischplaner und Google Tabelle
```

| Datei | Aufgabe |
|---|---|
| [index.html](../index.html) und [css](../css) | Reiter, Dialoge, responsive Darstellung und Druck |
| [booking.js](../js/booking.js) | Öffentliches Reservierungsformular und Verfügbarkeit |
| [season.js](../js/season.js) | Gemeinsame Termine und Verbindung zum Reservierungsdienst |
| [worker.mjs](../backend/worker.mjs) | Serverseitige Prüfung von Terminen, Sitzcodes, Kontingent und Masterzugriff |
| [confirmation.mjs](../backend/confirmation.mjs) | [Gemeinsame Vorlage für Download und E-Mail](../js/receipt.mjs) mit eingerichtetem [GMX-Versand](../backend/GMX.md) oder Resend |
| [schema.sql](../backend/schema.sql) und [0001_terms.sql](../backend/0001_terms.sql) | Buchungstabelle und Kennung der bestätigten Bedingungen |
| [guide.js](../js/guide.js) | Öffentliche Anleitung mit Filmen |
| [furniture.js](../js/furniture.js) | Gemeinsame SVG-Möbel |
| [gaesteliste.js](../js/gaesteliste.js) und [parse.js](../js/parse.js) | Gemeinsam mit dem Tischplaner: Wünsche im Hinweisfeld, Standardtische |

**Gemeinsamer Speicher** · GET /tickets liefert nur verfügbare Anzahl, vergebene Sitzcodes und Versandstatus. POST /tickets speichert eine Buchung oder hebt sie mit dem passenden Code auf. Der Parameter show enthält das Datum im Format JJJJ-MM-TT. Die Datenbank lässt jeden festen Sitz pro Termin einmal zu. Ein flexibles Ticket hat einen leeren Sitzwert. Die Kapazitätsprüfung erfolgt beim selben Schreibvorgang. Vor dem Speichern gelten [Grenzen und die Bot-Prüfung](BUCHUNGSABLAUF.md#schutz-vor-automatischen-buchungen). GET /admin prüft den Masterschlüssel oder den Schlüssel der Google Tabelle und liefert die Liste der ausgewählten Vorstellung.

## Zusammenspiel mit dem Tischplaner

Reservierung und Tischplaner sind zwei getrennte Projekte mit eigenem Repository. Sie berühren sich an zwei Stellen:

- **Teamabruf.** Der Tischplaner liest die Buchungen über `GET /admin` mit dem Masterschlüssel. Das Muster dieser Antwort liegt in beiden Projekten unter `tools/testdaten/reservierungen.json`. Im Reservierungsprojekt prüft ein Test den Buchungsdienst dagegen, im Tischplaner den Weg bis zur Verteilung.
- **Gemeinsame Dateien.** Saal, Möbel, Termine, Gestaltung und die Übersetzung der Wünsche (`js/gaesteliste.js`) liegen in beiden Projekten als Kopie. `node tools/gemeinsam.mjs` vergleicht sie, wenn beide Ordner nebeneinander liegen. Mit `--uebernehmen` holt es die Fassung des Nachbarprojekts.

Bis zum 24. Dezember 2026 lag beides in einem Repository. Der gesamte frühere Verlauf steckt in beiden Projekten, der letzte gemeinsame Stand trägt die Marke [`vor-der-trennung`](https://github.com/AlexanderLeusch/kabaeuske/tree/vor-der-trennung).

## Prüfung und Veröffentlichung

1. Installiere mit npm install die Entwicklungsabhängigkeiten. Verwende für die Buchungstests Node.js ab 22.13.
2. Führe npm test aus. Dazu gehört auch die Prüfung des Skripts für die Google Tabelle mit nachgebauten Google-Diensten. Die Buchungstests arbeiten mit temporären Datenbanken (SQLite und Postgres) und prüfen unter anderem die 137. Buchung, die Grenzen je Bereich, Doppelplätze, getrennte Termine, Bestätigung und Zugriffsrechte.
3. Starte die Oberfläche bei Bedarf mit node tools/serve.mjs. Der öffentliche Dienst erlaubt Browserzugriffe von der GitHub-Pages-Domain. Für lokale Tests der Buchung node tools/serve.mjs --test verwenden. Der Buchungsdienst läuft dann im Arbeitsspeicher, der Masterschlüssel lautet test. Liegt der Tischplaner im Ordner daneben, läuft er unter /kabaeuske-tischplaner/ mit.
4. Prüfe am Desktop und auf dem Handy die beiden Buchungswege, einen vollen Bereich, einen Terminwechsel, die abgelaufene Stornofrist. Verwende ausschließlich fiktive Testdaten und entferne nur deine eigenen Testbuchungen.
5. GitHub Pages veröffentlicht die Oberfläche aus main. Der Buchungsdienst wird separat mit tools/Supabase-Einrichten.ps1 -NurFunktion veröffentlicht. Bei Backend-Änderungen ausstehende Datenbankänderungen einbeziehen und die aktive Version prüfen. Einzelheiten zur Konfiguration stehen in der [README](../README.md#betrieb).
6. Bei Änderungen an Rollen, Terminen, Preisen, Abläufen oder Schnittstellen auch Regelbuch, diese Anleitung und den visuellen Reiter prüfen. Beim Saisonwechsel Datumsliste, serverseitige Terminprüfung, Preise, Texte, Uhrzeiten und Tests gemeinsam aktualisieren.

## Erklärvideos neu erstellen

Zwei Filme liegen hier in `videos/`, der Film zur Zuteilung liegt im Tischplaner. Beide Projekte müssen dafür in benachbarten Ordnern liegen (`kabaeuske` und `kabaeuske-tischplaner`), mit `npm install` in beiden. Die Filme zeigen echte Bildschirmansichten mit erfundenen Namen. Der Film zur Zuteilung nutzt das Ergebnis des echten Algorithmus für die Beispielliste mit 132 Gästen. Nach sichtbaren Änderungen an der Buchung oder am Tischplaner die Filme neu erstellen. Nötig sind Node und Google Chrome sowie der laufende Testdienst auf Port 5174 (`PORT=5174 node tools/serve.mjs --test`). Danach im Ordner `tools/filme`:

1. `node capture.mjs <Projektordner> <Projektordner>/tools/filme/shots 1`, ebenso mit 2 und 3. Das nimmt die Ansichten auf. Pfade vollständig angeben.
2. `node trace.mjs <Projektordner> .` rechnet die Zuteilung für den dritten Film.
3. `node all.mjs <Projektordner>` schreibt die drei MP4-Dateien, den Film zur Zuteilung in den Ordner des Tischplaners.

Texte und Ablauf stehen in `films.js`.

## Datenschutz und Testbetrieb

[Impressum](../impressum.html) und [Datenschutzhinweise](../datenschutz.html) stehen im Seitenfuß. Für Testbuchungen werden die eingetragenen fiktiven Namen verarbeitet. Der Server speichert zur Codeprüfung einen Prüfwert. Für den Versand wird die Bestätigung einschließlich Code bis zum Versand verschlüsselt zwischengespeichert. [Versand über GMX](../backend/GMX.md). Nach 24 Stunden verfällt die Buchung und der nächste Zugriff löscht sie aus der aktiven Datenbank. Die Verwaltung muss lokale Kopien und Exporte selbst löschen. Die Druck- und Exportfunktionen sind nur für die interne Arbeit vorgesehen.

**Bei Rückfragen melde dich per E-Mail an TBD.** Die Adresse wird noch ergänzt.
