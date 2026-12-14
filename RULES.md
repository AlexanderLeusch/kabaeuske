# Kabäuske | Regelbuch

Stand 14. Dezember 2026 · [Anleitung und Technik](docs/WALKTHROUGH.md) · [Buchungsseite](https://alexanderleusch.github.io/kabaeuske/#buchung)

Dieses Regelbuch beschreibt das Verhalten der Software. Es ist keine Verkaufsbedingung. Die [Termine der Saison 2026](https://www.kabaeuske.de/termine) liegen in der Vergangenheit. Für Onlinebuchungen erzeugt das System einen Testnamen.

## 1. Wer darf was?

Für Gäste gilt der [Reservierungslink](https://alexanderleusch.github.io/kabaeuske/). Das Team verwendet den [Tischplaner](https://alexanderleusch.github.io/kabaeuske/planer.html). „Laden & verteilen“ übernimmt eine Vorstellung und verteilt die flexiblen Tickets automatisch.

| Aktion | Besucher | Master |
|---|---|---|
| Verfügbarkeit sehen und ein Ticket buchen | Ja | Ja |
| Eigene Testbuchung aufheben | Mit Termin und Stornocode | Mit Termin und Stornocode |
| Namensliste einer Vorstellung abrufen | Nein | Ja |
| Excel importieren, Saal ändern und Gäste verteilen | Nein | Ja |
| Tischplan exportieren und drucken | Nein | Ja |

Der Buchungsdienst prüft den Masterschlüssel vor der Ausgabe personenbezogener Daten. Der Schlüssel gehört weder in das Repository noch in Screenshots oder Nachrichten. Nach der Arbeit abmelden. Wer den Stornocode kennt, kann die zugehörige Buchung aufheben.

## 2. Buchung und Kapazität

1. Jede Buchung gilt für genau eine Person und eine Vorstellung. Die 15 Termine haben getrennte Bestände. Die Seniorenvorstellung am 28. September bleibt gesperrt, bis ihre Bedingungen feststehen.
2. **Platz selbst wählen** reserviert genau einen Stuhl. Erst die Bestätigung des Servers sichert den Platz. Bei zwei gleichzeitigen Anfragen erhält nur eine den Zuschlag.
3. **Nur Ticket reservieren** verbraucht sofort eine Karte aus dem Kontingent. Die Platznummer bleibt bis zur Planung offen.
4. Eine Vorstellung fasst 136 Gäste. Auch wenn noch freie Stühle angezeigt werden, kann das Kontingent durch Tickets ohne Platzwahl erschöpft sein.
5. Dasselbe Paar aus Tisch- und Platznummer darf an verschiedenen Terminen erneut vergeben werden.
6. Eine Testbuchung gilt 24 Stunden. Beim nächsten Zugriff auf den Buchungsdienst werden abgelaufene Einträge aus der aktiven Datenbank gelöscht.
7. Nach einer erfolgreichen Stornierung wird das Kontingent der gewählten Vorstellung frei. Ein bereits importierter lokaler Plan muss neu geladen werden.

**Beispiel**
Zwei Personen buchen für den 10. Oktober, eine davon Tisch 18, Platz 7 und die andere ein flexibles Ticket. Es bleiben 134 Tickets. Am 11. Oktober ist Tisch 18, Platz 7 unabhängig davon buchbar.

## 3. Preis und Bestätigung

- Der vorgesehene Preis für Erwachsene beträgt **12,00 €**. Die Reservierung ist kostenlos und ohne Kaufverpflichtung. Wer die Eintrittskarte vor Ort kauft, zahlt in bar oder mit Karte. Das Tool verarbeitet keine Zahlungsdaten.
- Eine Reservierung ist kostenlos und begründet keine Kauf- oder Zahlungspflicht. Nur wer die Karte vor Ort kauft, zahlt den Eintritt. Die Testbestätigung ist keine Eintrittskarte.
- Die Bestätigung enthält Termin, Uhrzeit, Spielstätte, Platz oder spätere Zuteilung, Preis, Zahlungsweise und Stornocode. Der E-Mail-Versand ist deaktiviert. Die Bestätigung kann lokal gespeichert werden.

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

## 7. Vor Freigabe einer neuen Saison

Termine, Bestuhlung, Preise, Ausnahmen, Buchungsschluss und Stornoregeln mit der Spielleitung abstimmen. Vor dem Saisonstart Reservierungstexte, Datenschutz, Zugriffsschutz, Schutz vor automatisierten Buchungen und Versand prüfen. Die Tests aus der [Anleitung](docs/WALKTHROUGH.md#prüfung-und-veröffentlichung) mit fiktiven Daten wiederholen.
