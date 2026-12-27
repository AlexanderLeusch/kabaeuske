# Kabäuske | Regelbuch der Reservierung

Stand 26. Dezember 2026 · [Anleitung und Technik](docs/WALKTHROUGH.md) · [Buchungsseite](https://alexanderleusch.github.io/kabaeuske/#buchung)

Dieses Regelbuch beschreibt das Verhalten der Software. Es ist keine Verkaufsbedingung. Die [Termine der Saison 2026](https://www.kabaeuske.de/termine) liegen in der Vergangenheit. Zuerst werden Termin, Personenzahl und Art der Reservierung gewählt. „Weiter zum Saal“ öffnet die Bereichswahl, danach führt „Weiter zu den Angaben“ zu einer eigenen Seite. Für die buchende Person und jeden Platz ist ein fiktiver Name erforderlich. Die buchende Person kann als erster Gast übernommen werden. Die eigene E-Mail-Adresse ist Pflicht. Erst „Zahlungspflichtig reservieren“ sendet die Anfrage.

## 1. Wer darf was?

Für Gäste gilt der [Reservierungslink](https://alexanderleusch.github.io/kabaeuske/). Das Team verwendet den [Tischplaner](https://alexanderleusch.github.io/kabaeuske-tischplaner/). „Laden & verteilen“ übernimmt eine Vorstellung und verteilt die flexiblen Tickets automatisch.

| Aktion | Besucher | Master |
|---|---|---|
| Verfügbarkeit sehen und ein Ticket buchen | Ja | Ja |
| Eigene Testbuchung aufheben | Bis 14 Tage vor Beginn mit Termin und Code | Bis 14 Tage vor Beginn mit Termin und Code |
| Namensliste einer Vorstellung abrufen | Nein | Ja |
| Excel importieren, Saal ändern und Gäste verteilen | Nein | Ja |
| Tischplan exportieren und drucken | Nein | Ja |

Der Buchungsdienst prüft den Masterschlüssel vor der Ausgabe personenbezogener Daten. Die Google Tabelle hat einen eigenen Schlüssel. Über eine E-Mail-Adresse lassen sich je Vorstellung höchstens 20 Personen anmelden. Der Schlüssel gehört weder in das Repository noch in Screenshots oder Nachrichten. Nach der Arbeit abmelden. Wer den Stornocode kennt, kann die zugehörige Buchung aufheben.

## 2. Buchung und Kapazität

1. Jede Buchung gilt für eine bis zehn Personen und eine Vorstellung. Die 15 Termine haben getrennte Bestände. Die Seniorenvorstellung am 28. September bleibt gesperrt, bis ihre Bedingungen feststehen.
2. **Bereich selbst wählen** reserviert je Person einen Platz im Parkett oder auf Empore 1, 2 oder 3. Tisch und Stuhl legt das Team später innerhalb dieses Bereichs fest. Erst die Bestätigung des Servers sichert die Plätze.
3. **Nur Ticket reservieren** verbraucht sofort pro Person eine Karte aus dem Kontingent. Auch der Bereich bleibt bis zur Planung offen.
4. Eine Vorstellung fasst 136 Gäste, davon 40 im Parkett, 40 auf Empore 1 und je 28 auf Empore 2 und 3. Der Dienst überbucht weder den Saal noch einen Bereich. Tickets ohne Bereich zählen nur zum Saal.
5. Jeder Termin hat eigene Bestände je Bereich.

**Gruppen** werden vollständig oder gar nicht eingebucht. Reichen die Plätze im Bereich oder im Saal nicht mehr, erhält die Gruppe keine Teilbuchung. Gruppen werden gemeinsam in den Tischplaner übernommen. Zusammenhängende Plätze sind nicht garantiert.

**Angaben für die Tischplanung.** Diese Daten fragt die Reservierung ab, weil die Gästeliste sie braucht.

| Angabe | Pflicht | Spalte in der Excel-Liste |
|---|---|---|
| Vor- und Nachname jeder Person | Ja | Vorname, Nachname |
| Gemeinsame Reservierung | Automatisch | Gruppe / Buchung |
| Gerne am selben Tisch mit (bis zu 3 Namen) | Nein | Präferenzen · „mit …“ |
| Lieber nicht am selben Tisch mit (bis zu 3 Namen) | Nein | Präferenzen · „nicht mit …“ |
| Bevorzugter Bereich, Tisch am Rand | Nein | Präferenzen · „vorne“, „hinten“, „Empore“, „Randplatz“ |
| Platz ohne Stufen | Nein | Präferenzen · „barrierefrei“ |
| Verein, Firma oder Freundeskreis | Nein | Verein. Reservierungen mit gleichem Namen werden gegenseitig als „mit …“ eingetragen |
| Selbst gewählter Bereich (Parkett, Empore 1 bis 3) | Je nach Weg | Fester Bereich. Verbindlich, der Tisch wird nur dort gesucht |
| Besonderer Hinweis | Nein | Bemerkung. Wird angezeigt, aber nicht automatisch ausgewertet |

Wer den Bereich selbst wählt, kann trotzdem Tischnachbarn, Verein und Randplatz angeben. Nur der Wunsch „Bevorzugter Bereich“ entfällt dann. Bereich, Wünsche und Hinweis dürfen zusammen 180 Zeichen lang sein. Im Test nur fiktive Namen und Wünsche verwenden, keine Gründe oder Diagnosen. Ein Wunsch reserviert keinen Platz. Das Team prüft ihn bei der Planung.

### Wenn zwei Gäste den letzten Platz möchten

Die angezeigte Zahl freier Karten ist eine Momentaufnahme. Das Anklicken eines Bereichs hält dort noch keinen Platz frei. **Es zählt, welche Reservierung der Buchungsdienst zuerst erfolgreich speichert.** Er prüft das Restkontingent im Saal und im Bereich in einem Schreibvorgang.

Beispiel für den 10. Oktober, letzter freier Platz auf Empore 3

1. Anna und Ben sehen beide den letzten freien Platz und wählen den Bereich aus.
2. Der Dienst speichert Bens Anfrage zuerst. Ben erhält die Bestätigung. Das Kontingent sinkt um eine Karte.
3. Anna erhält eine Konfliktmeldung. Die Seite lädt die Verfügbarkeit neu. Anna kann einen anderen Bereich wählen oder bei Restkontingent ein Ticket ohne Bereich reservieren. Sie wird nie automatisch umgebucht.

Dasselbe gilt für die letzte verfügbare Karte, auch wenn eine Person einen Bereich und die andere nur ein Ticket wählt.

**Bei Verbindungsabbruch** kann die Reservierung bereits gespeichert sein. Im selben geöffneten Tab mit unveränderten Angaben erneut versuchen. Solange die Anfragekennung erhalten ist und die Buchung besteht, liefert der Dienst bei Wiederholung dieselbe Bestätigung. Nach dem Neuladen oder in einem neuen Tab kann insbesondere bei flexiblen Tickets eine zweite Reservierung entstehen.

### Stornofrist und Ablauf

**Eine Stornierung ist nur bis einschließlich 14 Kalendertage vor Vorstellungsbeginn möglich.** Maßgeblich ist der Eingang beim Buchungsdienst zur Ortszeit in Neuss (Europe/Berlin). Die gleiche Uhrzeit gilt auch bei einem Wechsel der Sommerzeit. Danach lehnt der Server Stornierungen für beide Buchungsarten ab. Das gilt auch bei kurzfristig eingegangenen Reservierungen. Nach Ablauf der Frist bleibt die Reservierung verbindlich. Im Testbetrieb entsteht keine Zahlungspflicht.

| Vorstellungsbeginn | Letzter möglicher Stornozeitpunkt |
| --- | --- |
| Samstag, 10.10.2026 um 20 Uhr | Samstag, 26.09.2026 um 20 Uhr |
| Sonntag, 18.10.2026 um 17 Uhr | Sonntag, 04.10.2026 um 17 Uhr |

Alle Fristen der Testsaison 2026 sind abgelaufen. Der automatische Ablauf der Testdaten nach 24 Stunden bleibt davon unabhängig. Die folgenden Schritte gelten innerhalb der Frist.

1. Wähle die Vorstellung aus deiner Bestätigung und öffne **Testreservierung stornieren**.
2. Gib den Stornocode ein, zum Beispiel K7MF-3QX9. Groß- und Kleinschreibung sowie der Bindestrich sind egal. Er steht oben im lila Feld der Bestätigung. Ältere lange Codes gelten weiter. Klicke danach auf **Reservierung stornieren** und bestätige die Nachfrage.
3. Passen Termin und Code zusammen, werden alle Karten dieser Reservierung gemeinsam freigegeben. Eine Teilstornierung ist nicht möglich. Bei einem falschen Termin oder bereits verwendeten Code bleibt der Bestand unverändert. Die allgemeine Rückmeldung verrät nicht, ob der Code gültig war.

Die Stornierung ist für beide Reservierungsarten kostenlos. Eine Umbuchung erfordert Stornierung und neue Reservierung. Ein Ersatzplatz ist dabei nicht garantiert. Bei verlorenem Code gibt es im Test keine Wiederherstellung. **Nach 24 Stunden ab Reservierung** läuft der Testeintrag ab und wird beim nächsten Zugriff auf den Buchungsdienst gelöscht.

**Für das Team** bleiben bereits importierte Pläne und Ausdrucke unverändert. Vor der Ausgabe den bisherigen Plan sichern, die Vorstellung erneut über „Laden & verteilen“ abrufen und die Zuteilung prüfen. Das Entfernen eines Gastes in einer lokalen Liste storniert keine Onlinebuchung.

## 3. Preis und Bestätigung

- Der vorgesehene Preis für Erwachsene beträgt **12,00 €**. Die Reservierung ist verbindlich und verpflichtet zur Zahlung des Eintritts für alle reservierten Plätze vor Ort, in bar oder mit Karte. Wer ohne rechtzeitige Stornierung nicht erscheint, wird als No-Show vermerkt. Im Testbetrieb entsteht keine Zahlungspflicht. Die Software erfasst No-Shows noch nicht, das Team vermerkt sie bis dahin auf der Einlassliste. Das Tool verarbeitet keine Zahlungsdaten.
- Die Testbestätigung ist keine Eintrittskarte.
- Die Bestätigung enthält Termin, Uhrzeit, Spielstätte, Bereich oder spätere Zuteilung, Preis, Zahlungsweise und Stornocode. Eine E-Mail-Adresse ist für jede Reservierung Pflicht. Die Bestätigung geht über GMX an diese Adresse. Die Vormerkung bestätigt keine Zustellung. Die Bestätigung kann lokal gespeichert werden.

## 4. Standardbestuhlung

Die Bühne liegt unten. Die Zuordnung zum [Zuschauerraum](https://www.kabaeuske.de/zuschauerraum) beruht auf dem Plan des Projekts. Das Foto zeigt ungefähre Positionen.

| Bereich | Tische | Plätze pro Tisch | Gesamt |
|---|---|---:|---:|
| Parkett | 1–5 | 8 | 40 |
| Empore 1 | 6–10 | 8 | 40 |
| Empore 2 | 11–14 | 7 | 28 |
| Empore 3 | 15–18 | 7 | 28 |
| **Saal** | **18** | | **136** |

Die Nummerierung beginnt pro Tisch bei 1. Von der Bühne aus gesehen stehen 1–3 hinten. Links steht 4, bei acht Plätzen rechts 5. Vorne stehen 5–7 oder 6–8. Im öffentlichen System gilt stets dieser Standard. Lokal geänderte Tische ändern das Onlinekontingent nicht.

## 5. E-Mail-Versand

Mit hinterlegtem GMX-Zugang verschickt der Buchungsdienst die Bestätigungen selbst, ohne PC. Der Versand-PC bleibt die Reserve. Ist keiner der beiden Wege verbunden, weist die Seite auf den fehlenden Versand hin. Reservieren bleibt möglich. In zehn Minuten gehen höchstens drei Nachrichten je Empfänger und 30 insgesamt hinaus. Bei großem Andrang warten die übrigen und folgen danach. Die Seite kündigt dafür bis zu 60 Minuten an. Die Warteschlange hält verschlüsselte Aufträge bis zu 24 Stunden vor, damit sie nach einer Störung oder der nächsten Anmeldung des Versand-PCs hinausgehen. Die Entnahme ist einmalig. Bei Störungen die Bestätigung lokal speichern. Die Buchung bleibt gültig.

Wie das Team die Gäste verteilt und was es vor der Ausgabe prüft, steht im [Regelbuch des Tischplaners](https://github.com/AlexanderLeusch/kabaeuske-tischplaner/blob/main/RULES.md).

## 6. Vor Freigabe einer neuen Saison

### Vorschläge für den Vereinsbetrieb

**Diese Vorschläge stehen zur Entscheidung und sind noch nicht aktiv.** Alle Zeitangaben beziehen sich auf die Ortszeit in Neuss.

| Thema | Vorschlag | Beispiel bei Beginn um 20 Uhr |
|---|---|---|
| Gültigkeit | Die Reservierung bleibt bis zur Abholfrist bestehen. Der automatische Ablauf nach 24 Stunden entfällt. | Auch eine Woche vorher reservierte Plätze bleiben vorgemerkt. |
| Online-Schluss | Neue Online-Reservierungen bis zwei Stunden vor Beginn erlauben. Danach verwaltet die Abendkasse die endgültige Liste. | Um 18 Uhr den finalen Stand laden, prüfen und ausdrucken. |
| Nicht abgeholte Karten | Plätze bis 15 Minuten vor Beginn freihalten. Danach darf die Abendkasse sie ohne Ausfallgebühr an Wartende in Reihenfolge ihrer Anmeldung vergeben. | Freigabe ab 19.45 Uhr. |
| Code verloren | Nach Einrichtung des E-Mail-Versands einen Ersatzcode ausschließlich an die hinterlegte Adresse senden und den alten Code sperren. | Keine Herausgabe allein auf Zuruf eines Namens. |
| Absage durch den Verein | Reservierungen für die betroffene Vorstellung schließen, Gäste informieren und einen Ersatztermin nur auf Wunsch reservieren. | Für einen Ersatztermin erneut das Kontingent prüfen. |

Vor Einführung den Kontakt der Abendkasse festlegen und die Fristen sowohl vor dem Absenden als auch in der Bestätigung anzeigen. Bei jeder Vorstellung eine Person für die verbindliche Einlassliste benennen, damit freigegebene Plätze nur einmal vergeben werden.

### Prüfliste

Termine, Bestuhlung, Preise, Ausnahmen, Buchungsschluss und Stornoregeln mit der Spielleitung abstimmen. Vor dem Saisonstart Reservierungstexte, Datenschutz, Zugriffsschutz, Schutz vor automatisierten Buchungen und Versand prüfen. Die Tests aus der [Anleitung](docs/WALKTHROUGH.md#prüfung-und-veröffentlichung) mit fiktiven Daten wiederholen.
