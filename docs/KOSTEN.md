# Kabäuske | Kosten im Vergleich

Stand 26. Dezember 2026 · Eigene Reservierung gegenüber dem heutigen Verkauf über [Eventfrog](https://www.kabaeuske.de/kartenvorbestellung)

**Kurz gesagt:** Eventfrog kostet pro Karte. Die eigene Lösung kostet einen festen Betrag, egal wie viele Gäste kommen. Bei 0,83 € pro Karte und drei Vierteln Auslastung sind das rund **1.185 €** gegenüber höchstens **84 €** je Saison. Ab der 101. Karte ist die eigene Lösung günstiger.

> **Noch zu prüfen:** Die 0,83 € stammen aus dem Theaterkreis und sind geschätzt. In der veröffentlichten Preisliste steht dieser Betrag nicht. Vor einer Entscheidung bitte eine Eventfrog-Abrechnung ansehen: Wie hoch war die Gebühr, galt sie pro Karte oder pro Buchung und wer hat sie bezahlt, der Verein oder die Gäste?

## Vergleich je Saison

Grundlage sind 14 online buchbare Vorstellungen mit je 136 Plätzen, zusammen 1.904 Karten. Die Seniorenvorstellung ist nicht online buchbar.

| Auslastung | Karten | Eventfrog, 0,83 € pro Karte | Eventfrog, 0,83 € pro Buchung* | Eigene Lösung, kostenlos | Eigene Lösung mit Supabase Pro |
|---|---:|---:|---:|---:|---:|
| 50 % | 952 | 790 € | 316 € | 0 € | 84 € |
| 75 % | 1.428 | 1.185 € | 474 € | 0 € | 84 € |
| 100 % | 1.904 | 1.580 € | 632 € | 0 € | 84 € |

*Angenommen sind 2,5 Karten pro Buchung.

## Welche Tarife wir brauchen

**Der Pro-Tarif von Supabase für 25 $ im Monat genügt.** Ein größerer Tarif ist nicht nötig.

| Dienst | Tarif im Testbetrieb | Tarif im echten Verkauf |
|---|---|---|
| Supabase | Kostenlos | **Pro, 25 $ im Monat**, nur während der Verkaufszeit |
| GitHub | Kostenlos | Kostenlos, sofern die Nutzung für Reservierungen erlaubt ist |
| GMX | Kostenlos | Kostenlos, sofern der Versand am ersten Verkaufstag ausreicht |
| Google | Kostenlos | Kostenlos |

Bei Supabase die Ausgabengrenze („Spend Cap“) eingeschaltet lassen. Sie ist voreingestellt. Dann kostet Mehrverbrauch bei Aufrufen, Speicher und Datenverkehr nichts extra, der Dienst wird stattdessen eingeschränkt.

**Mögliche Zusatzkosten:** Reicht GMX nicht, kämen für Resend höchstens 20 $ im Monat hinzu. Darf die Seite nicht bei GitHub liegen, bietet sich der vorhandene Webspace von kabaeuske.de an. Die Einzelheiten stehen unter [Technische Grenzen](BUCHUNGSABLAUF.md#technische-grenzen).

## Laufende Kosten der eigenen Lösung

| Baustein | Aufgabe | Kosten |
|---|---|---|
| GitHub Pages | Reservierungsseite und Tischplaner | 0 € |
| Supabase kostenlos | Buchungsdienst und Datenbank, für den Testbetrieb | 0 € |
| Supabase Pro | Dasselbe für echte Buchungen, ohne Pause und mit täglicher Sicherung | 25 $ im Monat, rund 23,40 €, mit 19 % Steuer 27,80 € |
| GMX | Bestätigungen verschicken | 0 € pro E-Mail |
| Google Tabelle | Buchungsliste für das Team | 0 € |
| Eigene Internetadresse | Nicht nötig, die Seite läuft unter github.io | 0 € |

**So kommen die 84 € zustande.** Der Verkauf läuft von Mitte August bis Mitte Oktober. Das sind drei Monatsbeiträge zu 25 $, also 75 $ oder rund 70 €, mit 19 % Steuer rund 84 €. Danach lässt sich auf den kostenlosen Tarif zurückwechseln. Zu viel bezahlte Tage schreibt Supabase gut, zahlt sie aber nicht aus. Ein ganzes Jahr Pro kostet 300 $, rund 281 € oder mit Steuer 334 €.

**Eigene Organisation anlegen.** Supabase rechnet pro Organisation ab. Heute liegt das Projekt zusammen mit einem anderen in derselben Organisation. Dort wären es 35 $ statt 25 $ im Monat, solange beide laufen.

**E-Mails.** Weder Supabase noch GMX berechnen etwas pro Nachricht. Der Buchungsdienst verschickt höchstens 30 in zehn Minuten, weitere warten kurz und gehen danach hinaus. Eine verbindliche Tagesgrenze von GMX haben wir nicht gefunden. Falls sie im Vorverkauf stört, wäre [Resend](https://resend.com/pricing) eine Alternative: kostenlos bis 100 E-Mails am Tag und 3.000 im Monat, danach 20 $ im Monat.

## Veröffentlichte Preise von Eventfrog

Beispiel für eine Karte zu 12,00 €. Eventfrog nennt die Preise ohne Mehrwertsteuer.

| Modell | Gebühr pro Karte | Bei 12 €, netto | Mit 19 % Steuer |
|---|---|---:|---:|
| Free | 0,19 € + 1,9 % für die Onlinezahlung | 0,42 € | 0,50 € |
| Plus | 0,49 € + 2,4 % | 0,78 € | 0,93 € |
| Pro | 0,69 € + 2,9 % | 1,04 € | 1,24 € |

- Bei Plus und Pro zeigt die Preisseite zusätzlich höhere Werte (0,69 € + 2,9 % und 0,89 € + 3,9 %). Hier stehen die niedrigeren.
- Im Free-Modell kostet eine Karte nichts, wenn sie nicht online bezahlt wird. Reine Vorbestellungen könnten also schon heute kostenlos sein.
- In der Voreinstellung zahlen die Gäste die Gebühr für die Onlinezahlung. Dann spart die eigene Lösung vor allem den Gästen Geld und nicht der Vereinskasse.
- Eine Karte zu stornieren und zu erstatten kostet 0,99 € + 3,9 %, wenn sie online bezahlt wurde.

## Was der Preis nicht zeigt

| Punkt | Eventfrog | Eigene Lösung |
|---|---|---|
| Bezahlung | Online im Voraus möglich, in der Gebühr enthalten | Nur vor Ort. Barzahlung ist kostenlos |
| Kartenzahlung vor Ort | Getrennt zu regeln | Getrennt zu regeln, zum Beispiel SumUp mit 1,39 %, das sind 0,17 € pro Karte, und einem Gerät ab 40,46 € |
| Nicht erschienene Gäste | Bei Vorauszahlung ist das Geld da | Der Verein muss dem Eintritt nachgehen |
| Einlass | App zum Scannen der Karten | Ausgedruckte Einlassliste |
| Tischplan und Wünsche | Nicht Teil der Buchung | Bereich, Tischnachbarn und Tischkarten sind enthalten |
| Betrieb und Hilfe | Übernimmt Eventfrog | Übernimmt der Verein, auch Termine und Preise vor jeder Saison |
| Verantwortung für die Daten | Eventfrog verarbeitet die Bestellungen | Der Verein ist selbst zuständig |

Der eigene Aufwand für Betreuung und Weiterentwicklung ist ehrenamtlich und nicht eingerechnet.

## Empfehlung

1. Im Testbetrieb beim kostenlosen Supabase bleiben.
2. Eine Eventfrog-Abrechnung prüfen und die 0,83 € hier bestätigen oder ersetzen.
3. Klären, ob Bezahlung vor Ort genügt. Das ist der wichtigste Unterschied, nicht der Preis.
4. Die [offenen Grenzen](BUCHUNGSABLAUF.md#vor-dem-echten-verkauf-zu-lösen) klären, vor allem den E-Mail-Versand am ersten Verkaufstag.
5. Vor dem echten Verkauf Supabase Pro in einer eigenen Organisation buchen und nach der letzten Vorstellung zurückwechseln.

## Rechenweg und Quellen

- 1.428 Karten × 0,83 € = 1.185,24 €. 83,45 € ÷ 0,83 € = 100,5 Karten.
- Wechselkurs vom 24. Dezember 2026: 1 € = 1,0695 $ ([Europäische Zentralbank](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml)). Supabase schreibt Rechnungen in Dollar. Ob deutsche Steuer hinzukommt, zeigt erst die Rechnung. Gerechnet ist vorsichtshalber mit 19 %.
- [Eventfrog, Preise und Funktionen](https://eventfrog.de/de/veranstalten/preise-funktionen/preisuebersicht.html) · [Gebühren weitergeben](https://eventfrog.de/de/help/organizer/finance/pricing/transferring-costs.html)
- [Supabase, Preise](https://supabase.com/pricing) · [Abrechnung](https://supabase.com/docs/guides/platform/billing-on-supabase) · [Tarif wechseln](https://supabase.com/docs/guides/platform/manage-your-subscription)
- [SumUp, Preise](https://www.sumup.com/de-de/preise/) · [Solo Lite](https://www.sumup.com/de-de/solo-lite-kartenterminal/)

Alle Preise wurden am 26. Dezember 2026 gelesen und können sich ändern.
