# Kabäuske | Regelbuch

Stand 22. Dezember 2026 · [Anleitung und Technik](docs/WALKTHROUGH.md) · [Buchungsseite](https://alexanderleusch.github.io/kabaeuske/#buchung)

Dieses Regelbuch beschreibt das Verhalten der Software. Es ist keine Verkaufsbedingung. Die [Termine der Saison 2026](https://www.kabaeuske.de/termine) liegen in der Vergangenheit. Zuerst werden Termin, Personenzahl und Art der Reservierung gewählt. „Weiter zur Platzwahl“ öffnet den Saal, danach führt „Weiter zu den Angaben“ zu einer eigenen Seite. Für die buchende Person und jeden Platz ist ein fiktiver Name erforderlich. Die buchende Person kann als erster Gast übernommen werden. Die eigene E-Mail-Adresse ist Pflicht. Erst „Zahlungspflichtig reservieren“ sendet die Anfrage.

## 1. Wer darf was?

Für Gäste gilt der [Reservierungslink](https://alexanderleusch.github.io/kabaeuske/). Das Team verwendet den [Tischplaner](https://alexanderleusch.github.io/kabaeuske/planer.html). „Laden & verteilen“ übernimmt eine Vorstellung und verteilt die flexiblen Tickets automatisch.

| Aktion | Besucher | Master |
|---|---|---|
| Verfügbarkeit sehen und ein Ticket buchen | Ja | Ja |
| Eigene Testbuchung aufheben | Bis 14 Tage vor Beginn mit Termin und Code | Bis 14 Tage vor Beginn mit Termin und Code |
| Namensliste einer Vorstellung abrufen | Nein | Ja |
| Excel importieren, Saal ändern und Gäste verteilen | Nein | Ja |
| Tischplan exportieren und drucken | Nein | Ja |

Der Buchungsdienst prüft den Masterschlüssel vor der Ausgabe personenbezogener Daten. Der Schlüssel gehört weder in das Repository noch in Screenshots oder Nachrichten. Nach der Arbeit abmelden. Wer den Stornocode kennt, kann die zugehörige Buchung aufheben.

## 2. Buchung und Kapazität

1. Jede Buchung gilt für eine bis zehn Personen und eine Vorstellung. Die 15 Termine haben getrennte Bestände. Die Seniorenvorstellung am 28. September bleibt gesperrt, bis ihre Bedingungen feststehen.
2. **Platz selbst wählen** reserviert je Person einen eigenen Stuhl. Erst die Bestätigung des Servers sichert den Platz. Bei zwei gleichzeitigen Anfragen erhält nur eine den Zuschlag.
3. **Nur Ticket reservieren** verbraucht sofort pro Person eine Karte aus dem Kontingent. Die Platznummer bleibt bis zur Planung offen.
4. Eine Vorstellung fasst 136 Gäste. Auch wenn noch freie Stühle angezeigt werden, kann das Kontingent durch Tickets ohne Platzwahl erschöpft sein.
5. Dasselbe Paar aus Tisch- und Platznummer darf an verschiedenen Terminen erneut vergeben werden.

**Gruppen** werden vollständig oder gar nicht eingebucht. Ist ein ausgewählter Stuhl schon belegt oder reicht das Kontingent nicht mehr, erhält die Gruppe keine Teilbuchung. Bei freier Platzwahl können die Stühle auch an verschiedenen Tischen liegen. Flexible Gruppen werden gemeinsam importiert. Zusammenhängende Plätze sind nicht garantiert.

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
| Selbst gewählter Stuhl | Je nach Weg | Fester Tisch, Fester Platz |
| Besonderer Hinweis | Nein | Bemerkung. Wird angezeigt, aber nicht automatisch ausgewertet |

Bei fester Platzwahl entfallen die Wünsche zu Tischnachbarn und Bereich. Wünsche und Hinweis dürfen zusammen 180 Zeichen lang sein. Im Test nur fiktive Namen und Wünsche verwenden, keine Gründe oder Diagnosen. Ein Wunsch reserviert keinen Platz. Das Team prüft ihn bei der Planung.

### Wenn zwei Gäste denselben Platz möchten

Die angezeigte Zahl freier Karten ist eine Momentaufnahme. Das Anklicken eines Stuhls blockiert ihn noch nicht. **Es zählt, welche Reservierung der Buchungsdienst zuerst erfolgreich speichert.** Er prüft das Restkontingent und die eindeutige Platzvergabe in einem Schreibvorgang.

Beispiel für den 10. Oktober, Tisch 18, Platz 7

1. Anna und Ben sehen beide einen freien Stuhl und wählen ihn aus.
2. Der Dienst speichert Bens Anfrage zuerst. Ben erhält die Bestätigung. Das Kontingent sinkt um eine Karte.
3. Anna erhält eine Konfliktmeldung. Die Seite lädt die Verfügbarkeit neu. Anna kann einen anderen Platz wählen oder bei Restkontingent ein Ticket ohne festen Sitz reservieren. Sie wird nie automatisch umgebucht.

Dasselbe gilt für die letzte verfügbare Karte, auch wenn eine Person einen festen Platz und die andere eine spätere Zuteilung wählt. Beim flexiblen Ticket sinkt die Kartenzahl, während die einzelnen Stühle zunächst frei bleiben.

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
3. Passen Termin und Code zusammen, werden alle Karten und zugehörigen Stühle dieser Reservierung gemeinsam freigegeben. Eine Teilstornierung ist nicht möglich. Bei einem falschen Termin oder bereits verwendeten Code bleibt der Bestand unverändert. Die allgemeine Rückmeldung verrät nicht, ob der Code gültig war.

Die Stornierung ist für beide Reservierungsarten kostenlos. Eine Umbuchung erfordert Stornierung und neue Reservierung. Ein Ersatzplatz ist dabei nicht garantiert. Bei verlorenem Code gibt es im Test keine Wiederherstellung. **Nach 24 Stunden ab Reservierung** läuft der Testeintrag ab und wird beim nächsten Zugriff auf den Buchungsdienst gelöscht.

**Für das Team** bleiben bereits importierte Pläne und Ausdrucke unverändert. Vor der Ausgabe den bisherigen Plan sichern, die Vorstellung erneut über „Laden & verteilen“ abrufen und die Zuteilung prüfen. Das Entfernen eines Gastes in einer lokalen Liste storniert keine Onlinebuchung.

## 3. Preis und Bestätigung

- Der vorgesehene Preis für Erwachsene beträgt **12,00 €**. Die Reservierung ist verbindlich und verpflichtet zur Zahlung des Eintritts für alle reservierten Plätze vor Ort, in bar oder mit Karte. Wer ohne rechtzeitige Stornierung nicht erscheint, wird als No-Show vermerkt. Im Testbetrieb entsteht keine Zahlungspflicht. Die Software erfasst No-Shows noch nicht, das Team vermerkt sie bis dahin auf der Einlassliste. Das Tool verarbeitet keine Zahlungsdaten.
- Die Testbestätigung ist keine Eintrittskarte.
- Die Bestätigung enthält Termin, Uhrzeit, Spielstätte, Platz oder spätere Zuteilung, Preis, Zahlungsweise und Stornocode. Eine E-Mail-Adresse ist für jede Reservierung Pflicht. Die Bestätigung geht über GMX an diese Adresse. Die Vormerkung bestätigt keine Zustellung. Die Bestätigung kann lokal gespeichert werden.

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

## 5. Platzvergabe

- **Reserviert** bedeutet, dass Tisch und Stuhl feststehen. Der Planer schützt diese Plätze vor Verschieben und dem Lösen manueller Fixierungen.
- **Manuell fixiert** bedeutet, dass der Gast bei weiteren automatischen Läufen an diesem Tisch bleibt. Die Fixierung lässt sich lösen. Die genaue Stuhlnummer kann sich ändern.
- **Excel-Gruppen** werden möglichst zusammen verteilt. Bei zu großen Gruppen sortiert die Software nach Nachnamen und teilt die Gruppe auf. Einzelne Fixierungen können die Gruppe trennen.
- **Tischwünsche** gelten nach den Fixierungen. Bei widersprüchlichen Tischwünschen in derselben Gruppe verwendet das Programm den ersten gültigen. Unbekannte Tischnummern erscheinen als Hinweis.
- **Sitzwünsche** nach Nähe, Abstand und Bereich fließen in die Bewertung ein. „Nicht neben“ bezieht sich auf den ganzen Tisch. Die Software berechnet keine Abstände zwischen einzelnen Stühlen.
- **Überbelegung** wird bei importierten Onlinebuchungen verhindert. In einer freien Excel-Planung sind Überbelegungen möglich und müssen vor der Ausgabe geprüft werden.

## 6. Vor der Ausgabe

Die Verwaltung prüft zuerst die aktuelle Vorstellung, dann die Zahl platzierter Gäste, überbelegte Tische, Konflikte, Barrierefreiheit und offene Wünsche. Ein Wert von 100 % kann auch bedeuten, dass keine auswertbaren Wünsche vorliegen. Vor einem erneuten Import oder einem Wechsel der Vorstellung den aktuellen Plan exportieren.

### E-Mail-Versand

Mit hinterlegtem GMX-Zugang verschickt der Buchungsdienst die Bestätigungen selbst, ohne PC. Der Versand-PC bleibt die Reserve. Ist keiner der beiden Wege verbunden, weist die Seite auf den fehlenden Versand hin. Reservieren bleibt möglich. Maximal drei Nachrichten pro Empfänger und 30 insgesamt pro zehn Minuten sind vorgesehen. Die Warteschlange hält verschlüsselte Aufträge bis zu 24 Stunden vor, damit sie nach einer Störung oder der nächsten Anmeldung des Versand-PCs hinausgehen. Die Entnahme ist einmalig. Bei Störungen die Bestätigung lokal speichern. Die Buchung bleibt gültig.

## 7. Vor Freigabe einer neuen Saison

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
