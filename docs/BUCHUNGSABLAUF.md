# Kabäuske | So funktioniert eine Buchung technisch

Stand 26. Dezember 2026 · [Reservierung](https://alexanderleusch.github.io/kabaeuske/) · [Regelbuch](../RULES.md) · [Projektanleitung](WALKTHROUGH.md)

Dieses Dokument erklärt, was zwischen dem Klick auf „Zahlungspflichtig reservieren“ und der Bestätigung im Postfach passiert. Das Wichtigste: Die Seite im Browser zeigt nur an. **Ob ein Platz frei ist, entscheidet allein der Buchungsdienst.**

## Der Weg im Überblick

<img src="bilder/buchungsablauf.png" width="900" alt="Ablauf in Bildern: Der Gast wählt einen Bereich, trägt Namen und E-Mail ein und reserviert. Der Buchungsdienst prüft, ob noch Platz ist. Wenn ja, wird gespeichert, sofort bestätigt und die E-Mail verschickt. Wenn nein, wählt der Gast neu. Später teilt das Team den Tisch zu.">

<details>
<summary>Technisches Diagramm für Entwickler anzeigen</summary>

```mermaid
sequenceDiagram
  participant B as Browser des Gastes
  participant S as Buchungsdienst (Supabase)
  participant D as Datenbank
  participant G as GMX
  B->>S: Wie viele Plätze sind frei?
  S->>D: Buchungen dieser Vorstellung zählen
  S-->>B: Frei im Saal und je Bereich
  Note over B: Bereich wählen, Namen und E-Mail eintragen
  B->>S: Reservierung mit Stornocode senden
  S->>S: Angaben prüfen
  S->>D: Platz prüfen und speichern in einem Schritt
  alt genug Plätze
    S->>D: Bestätigung verschlüsselt in die Warteschlange
    S-->>B: Reservierung bestätigt
    S->>G: Bestätigung verschicken
    G-->>B: E-Mail im Postfach
  else Bereich oder Saal voll
    S-->>B: Hinweis, nichts wurde gespeichert
  end
```

</details>

## Schritt für Schritt

### 1. Freie Plätze anzeigen

Die Seite liegt bei GitHub Pages. Sie fragt den Buchungsdienst nach dem Bestand jeder Vorstellung. Der gewählte Termin wird alle 30 Sekunden neu abgefragt, die übrigen alle fünf Minuten. Als Antwort kommen nur Zahlen, keine Namen: freie Plätze im Saal und je Bereich.

### 2. Bereich und Angaben

Der Gast wählt Parkett, Empore 1, 2 oder 3 oder reserviert nur ein Ticket. Damit ist noch nichts gesichert. Der Bereich steht mit den Wünschen in einem gemeinsamen Textfeld, zum Beispiel `Wünsche: Bereich Empore 2; mit Gabi Roth`. Den Tisch vergibt später das Team.

### 3. Absenden

Der Browser erzeugt den Stornocode, zum Beispiel K7MF-3QX9, und schickt ihn mit Termin, Namen, E-Mail-Adresse und Wünschen verschlüsselt über HTTPS an den Dienst. Der Code dient zugleich als Kennung der Anfrage. Bricht die Verbindung ab und wird dieselbe Anfrage wiederholt, entsteht keine zweite Buchung.

### 4. Prüfen

Der Dienst prüft Termin, Gruppengröße (eine bis zehn Personen), Namen, E-Mail-Adresse und Textlänge. Ist etwas ungültig, lehnt er ab. Auf die Prüfung im Browser verlässt er sich nicht.

### 5. Speichern, ohne zu überbuchen

Zählen und Speichern geschehen in einem einzigen Datenbankschritt. Dabei gelten zwei Grenzen:

| Grenze | Plätze |
|---|---:|
| Ganzer Saal | 136 |
| Parkett | 40 |
| Empore 1 | 40 |
| Empore 2 | 28 |
| Empore 3 | 28 |

Eine Gruppe wird ganz oder gar nicht gespeichert. Wollen zwei Gruppen gleichzeitig die letzten Plätze, bekommt sie die zuerst gespeicherte. Die andere sieht einen Hinweis und kann neu wählen. Tickets ohne Bereich zählen nur zum ganzen Saal.

### 6. Bestätigen

Der Gast sieht die Bestätigung sofort und kann sie als Datei speichern. Gleichzeitig legt der Dienst die E-Mail verschlüsselt in eine Warteschlange. Danach meldet er sich mit dem hinterlegten App-Passwort bei GMX an und verschickt sie. **Dafür muss kein PC laufen.** Wie das genau geht, steht unter [So funktioniert der E-Mail-Versand](#so-funktioniert-der-e-mail-versand).

- Klappt der Versand nicht, bleibt die E-Mail in der Warteschlange. Der Dienst versucht es nach etwa einer Minute noch einmal. Danach stößt jeder Aufruf der Seite und jeder Abruf der Google Tabelle einen neuen Versuch an, höchstens 24 Stunden lang.
- Lehnt GMX die Anmeldung ab, pausiert der Versand 30 Minuten, damit das Konto nicht gesperrt wird.
- **Bei großem Andrang warten die E-Mails.** In zehn Minuten gehen höchstens 30 hinaus, die übrigen folgen der Reihe nach. Keine geht dadurch verloren. Bei 100 Buchungen auf einmal kommt die letzte E-Mail nach gut 30 Minuten. Die Seite kündigt vorsichtshalber bis zu 60 Minuten an.
- Immer nur ein Aufruf spricht mit GMX, damit nicht viele Anmeldungen gleichzeitig eingehen.
- Je Adresse gibt es höchstens drei E-Mails in zehn Minuten. Eine vierte Buchung gilt trotzdem, bekommt aber keine E-Mail. Die Seite bittet dann, die Bestätigung zu speichern.
- Das Fenster `GMX-Start.ps1` auf dem PC ist nur noch die Reserve.

### 7. Stornieren

Termin und Code genügen. Der Dienst prüft die Frist von 14 Tagen selbst und löscht dann alle Plätze der Gruppe. Sie sind sofort wieder frei.

### 8. Übergabe an das Team

Mit dem Masterschlüssel liest der [Tischplaner](https://alexanderleusch.github.io/kabaeuske-tischplaner/) die Buchungen einer Vorstellung und sucht jedem Gast einen Tisch im gebuchten Bereich. Eine Google Tabelle holt dieselben Daten alle zehn Minuten. Beide lesen nur und ändern keine Buchung.

## So funktioniert der E-Mail-Versand

Supabase verschickt selbst keine E-Mails. Dort läuft unser Buchungsdienst als kleines Programm, eine sogenannte Edge Function. Dieses Programm meldet sich bei GMX an, so wie es ein Mailprogramm auf dem PC tut, und übergibt die Nachricht. Absender ist das GMX-Konto des Theaterkreises.

<img src="bilder/mailversand.png" width="900" alt="Versand in fünf Schritten: E-Mail schreiben, verschlüsseln, in die Warteschlange einreihen, prüfen ob gesendet werden darf, an GMX übergeben. Danach ist die E-Mail übernommen, kommt bei einer Störung zurück in die Warteschlange oder wurde wegen der Adresse abgelehnt.">

### Die fünf Schritte

1. **Schreiben.** [js/receipt.mjs](../js/receipt.mjs) setzt Betreff und Inhalt aus der Buchung zusammen. Dieselbe Vorlage nutzt die Seite für „Bestätigung speichern“.
2. **Verschlüsseln.** Empfänger, Betreff und Inhalt werden mit AES-GCM verschlüsselt. Der Schlüssel wird aus dem Geheimnis `MAIL_BRIDGE_TOKEN` gebildet, das nicht in der Datenbank steht.
3. **Einreihen.** Die Nachricht kommt in die Tabelle `bridge_jobs`. Damit ist die Anfrage des Gastes beantwortet. Mit `EdgeRuntime.waitUntil` arbeitet Supabase danach im Hintergrund weiter, der Gast wartet nicht auf GMX.
4. **Prüfen.** Vor jeder Nachricht fragt der Dienst drei Dinge ab: Gibt es gerade eine Pause? Spricht schon ein anderer Aufruf mit GMX? Sind in den letzten zehn Minuten weniger als 30 hinausgegangen? Erst dann nimmt er die älteste Nachricht aus der Tabelle. Weil sie vor dem Senden entnommen wird, kann kein zweiter Aufruf sie noch einmal verschicken.
5. **Übergeben.** [backend/gmx.mjs](../backend/gmx.mjs) baut eine verschlüsselte Verbindung zu `mail.gmx.net` auf Port 465 auf und überträgt die Nachricht nach dem Standard SMTP. Nach zwölf Sekunden ohne Ergebnis bricht der Dienst ab.

### Das Gespräch mit GMX

Dienst und GMX wechseln sich ab. Auf jeden Befehl antwortet GMX mit einer Zahl. Zahlen mit 2 oder 3 am Anfang bedeuten „weiter“, mit 4 „später noch einmal“, mit 5 „abgelehnt“.

| Der Dienst sendet | Bedeutung | GMX antwortet |
|---|---|---:|
| (Verbindung mit TLS) | GMX meldet sich | 220 |
| `EHLO` | Begrüßung | 250 |
| `AUTH LOGIN`, Adresse, App-Passwort | Anmeldung | 334, 334, 235 |
| `MAIL FROM` | Absender | 250 |
| `RCPT TO` | Empfänger | 250 |
| `RCPT TO` | Kopie an das eigene Postfach | 250 |
| `DATA` | Ankündigung der Nachricht | 354 |
| Kopfzeilen und Inhalt | Die eigentliche E-Mail | 250 |

### Was nach der Übergabe passiert

| Ergebnis im Protokoll | Bedeutung | Was der Dienst tut |
|---|---|---|
| `accepted` | GMX hat die E-Mail übernommen | Fertig. Ob sie im Posteingang oder im Spam landet, erfährt er nicht. |
| `failed` | Störung oder Zeitüberschreitung vor der Übergabe | Zurück in die Warteschlange, eine Minute Pause, neuer Versuch |
| `denied` | GMX lehnt die Anmeldung ab | Zurück in die Warteschlange, 30 Minuten Pause |
| `rejected` | Adresse oder Nachricht endgültig abgelehnt | Kein weiterer Versuch |
| `unclear` | Übertragen, aber die Antwort fehlt | Kein weiterer Versuch, sonst käme die E-Mail womöglich doppelt |

Das Protokoll steht in Supabase unter **Edge Functions → buchung → Logs**. Es enthält nur diese Wörter, keine Adressen und keine Inhalte.

### Sicherungskopie jeder Buchung

Jede Bestätigung geht zugleich als Blindkopie an das GMX-Postfach des Theaterkreises. So bleibt jede verschickte Buchung auch dann erhalten, wenn die Datenbank ausfällt. Der Gast sieht davon nichts.

- **Enthalten:** Namen aller Gäste, Termin, Bereich, Preis, Stornocode und E-Mail-Adresse des Gastes.
- **Nicht enthalten:** Wünsche und Hinweise. Sie stehen in der Datenbank und in der Google Tabelle.
- **Stornierungen** fehlen. Vor einer Wiederherstellung mit der Google Tabelle abgleichen.
- **Ohne E-Mail keine Kopie.** Das betrifft die vierte Buchung derselben Adresse in zehn Minuten und Nachrichten, die nach 24 Stunden verfallen oder deren Adresse GMX ablehnt.
- Lehnt GMX nur die Kopie ab, etwa weil das Postfach voll ist, bekommt der Gast seine E-Mail trotzdem. Im Protokoll steht dann `Kopie abgelehnt`.
- **Geordnet nach Spielwochenende.** Im GMX-Postfach liegt unter „Buchungen“ ein Ordner je Wochenende. Vier Filterregeln sortieren die Kopien nach dem Datum im Betreff ein.
- Die Kopien enthalten Stornocodes. Zugang zum Postfach haben deshalb nur Personen aus dem Team, die ihn brauchen.

| Ordner unter „Buchungen“ | Vorstellungen |
|---|---|
| 1 - 25 bis 28 September | 25., 26., 27. und 28.09.2026 (Seniorenvorstellung, noch gesperrt) |
| 2 - 2 bis 4 Oktober | 2., 3. und 4.10.2026 |
| 3 - 8 bis 11 Oktober | 8., 9., 10. und 11.10.2026 |
| 4 - 15 bis 18 Oktober | 15., 16., 17. und 18.10.2026 |

Die Regeln stehen in GMX unter **Einstellungen → Postfach organisieren → Filterregeln** und suchen zum Beispiel nach `Testreservierung für den 25.09.2026`. **Ändern sich Betreff oder Termine, müssen die Regeln mitgeändert werden.** Sonst landen die Kopien im Posteingang oder im Spam.

Soll die Kopie an eine andere Adresse gehen, in Supabase unter **Edge Functions → Secrets** den Eintrag `MAIL_COPY` anlegen.

### Buchungen einer Vorstellung in Supabase ansehen

Unterordner gibt es in der Datenbank nicht. Dafür stehen im **Table Editor** im Schema `kabaeuske` fertige Ansichten mit lesbaren Spalten, eine Zeile je Gast:

| Ansicht | Inhalt |
|---|---|
| `alle_buchungen` | Alle Vorstellungen |
| `woche_1_25_bis_28_september` | 25. bis 28.09.2026 |
| `woche_2_02_bis_04_oktober` | 2. bis 4.10.2026 |
| `woche_3_08_bis_11_oktober` | 8. bis 11.10.2026 |
| `woche_4_15_bis_18_oktober` | 15. bis 18.10.2026 |

Eine einzelne Vorstellung zeigt der **Filter** `Vorstellung` gleich `2026-09-25`. Die Ansichten speichern nichts und sind deshalb **keine Sicherung**. Verschwindet eine Buchung aus `bookings`, fehlt sie auch hier. Zum Arbeiten ist die Google Tabelle besser, sie hat je buchbarer Vorstellung ein eigenes Blatt.

Angelegt werden sie einmalig mit [backend/ansichten.sql](../backend/ansichten.sql) im SQL-Editor. Für neue Termine die Daten dort anpassen und die Datei noch einmal ausführen.

### Was den Versand anstößt

Es läuft kein dauerhaftes Programm. Der Dienst arbeitet nur, wenn ihn jemand aufruft:

- **Eine neue Buchung** verschickt ihre E-Mail in der Regel sofort.
- **Jeder Aufruf der Buchungsseite** arbeitet wartende Nachrichten mit ab.
- **Die Google Tabelle** ruft den Dienst alle zehn Minuten auf und leert die Warteschlange auch nachts.

Nach 24 Stunden verfällt eine nicht verschickte Nachricht. Wird vorher storniert, verschwindet sie sofort.

### Welche Geheimnisse nötig sind

| Name | Zweck |
|---|---|
| `MAIL_FROM` | Absenderadresse bei GMX |
| `GMX_APP_PASSWORD` | Eigenes App-Passwort nur für diesen Dienst, nicht das normale Kennwort |
| `MAIL_COPY` | Freiwillig: andere Adresse für die Sicherungskopie |
| `MAIL_BRIDGE_TOKEN` | Verschlüsselung der Warteschlange und Zugang für den Reserve-PC |
| `BOOKING_ADMIN` | Masterschlüssel für den Tischplaner |
| `BOOKING_SHEET` | Eigener Schlüssel nur für die Google Tabelle, einzeln austauschbar |
| `BOOKING_PEPPER` | Prüfwerte für Stornocodes und Grenzen. Entsteht beim Veröffentlichen von selbst, nie ersetzen. |
| `TURNSTILE_SITE`, `TURNSTILE_SECRET` | Bot-Prüfung von Cloudflare |

Alle liegen als Geheimnisse bei Supabase und nie auf GitHub. `MAIL_BRIDGE_TOKEN` entsteht bei der Ersteinrichtung, Absender und App-Passwort setzt `tools/Supabase-Einrichten.ps1 -Mail`. Mehr dazu unter [Versand über GMX](../backend/GMX.md).

## Schutz vor automatischen Buchungen

Der Dienst prüft jede Buchung in dieser Reihenfolge, bevor er sie speichert. Der Code steht in [backend/schutz.mjs](../backend/schutz.mjs).

| Prüfung | Grenze | Meldung an den Gast |
|---|---|---|
| Bot-Prüfung mit Cloudflare Turnstile, sobald sie eingeschaltet ist | Ein gültiges Ergebnis je Buchung | Prüfung abgelaufen, noch einmal versuchen |
| E-Mail-Adresse | 20 Personen je Vorstellung. Zusätze wie `anna+test@…` zählen zur selben Adresse. | In einer Stunde erneut versuchen oder beim Theaterkreis melden |
| Internetanschluss | 60 Personen in einer Stunde, über alle Vorstellungen | Wie bei der E-Mail-Adresse |
| Notbremse | 500 Personen in zehn Minuten insgesamt | In zehn Minuten erneut versuchen |
| Falsche Stornocodes | 20 je Internetanschluss und Stunde | In einer Stunde erneut versuchen |

- **Die Werte** stehen am Anfang der Datei unter `limits`. Nach einer Änderung den Dienst neu veröffentlichen.
- **Warum der Anschluss so viel darf:** Viele Handys teilen sich eine Internetadresse. Eine enge Grenze würde am ersten Verkaufstag echte Gäste treffen.
- **Notbremse:** Sie löst sich von selbst. Im Protokoll von Supabase steht dann `Notbremse`.
- **Gespeichert** werden E-Mail- und Internetadresse nur als Prüfwerte. Der Prüfwert des Anschlusses verschwindet nach etwa einer Stunde.
- **Stornocodes** liegen als Prüfwert vor, der vom Geheimnis `BOOKING_PEPPER` abhängt. Eine gestohlene Datenbank genügt deshalb nicht, um Codes zurückzurechnen. **Dieses Geheimnis nie ersetzen,** sonst lassen sich bestehende Buchungen nicht mehr stornieren.
- **Kein vollständiger Schutz:** Wer viele Adressen und Anschlüsse nutzt, umgeht die Grenzen. Deshalb gehören sie mit der Bot-Prüfung zusammen. Falsche E-Mail-Adressen verhindert nur eine Bestätigung per Link, die es noch nicht gibt.

### Bot-Prüfung einschalten

1. Kostenloses Konto bei [Cloudflare](https://dash.cloudflare.com/sign-up) anlegen und dort **Turnstile → Widget hinzufügen** wählen.
2. Als Hostnamen `alexanderleusch.github.io` eintragen und den Modus **Verwaltet** (Managed) wählen.
3. `tools\Supabase-Einrichten.ps1 -Turnstile` ausführen und beide Schlüssel eingeben. Das Skript prüft den geheimen Schlüssel bei Cloudflare und schaltet die Prüfung ein.
4. Eine Testbuchung machen. Klappt etwas nicht, schaltet `-Turnstile -Aus` die Prüfung wieder ab.

Die Buchungsseite lädt Turnstile erst im letzten Schritt. Ist Cloudflare nicht erreichbar, nimmt der Dienst keine Buchung an. Zieht die Seite auf eine andere Adresse um, muss der Hostname bei Cloudflare und in `backend/worker.mjs` angepasst werden.

## Technische Grenzen

**Ergebnis:** Für echte Buchungen reicht Supabase Pro für 25 $ im Monat. Alle übrigen Dienste bleiben kostenlos. Datenbank und Seitenaufrufe sind weit von ihren Grenzen entfernt. Offen ist vor allem, **wie viele E-Mails GMX am ersten Verkaufstag zulässt**.

### Vor dem echten Verkauf zu lösen

| Grenze | Folge | Was zu tun ist |
|---|---|---|
| GMX schränkt den Versand ein, wenn viele E-Mails in kurzer Zeit hinausgehen. Eine Zahl nennt GMX nicht. | Bestätigungen kommen verspätet oder gar nicht | Mit GMX klären oder zu einem Versanddienst wie Resend wechseln |
| GitHub Pages ist nicht für Seiten gedacht, die vor allem Verkäufe abwickeln | Die Seite könnte gesperrt werden. Ob eine Reservierung mit Zahlung vor Ort darunter fällt, ist offen. | Klären oder die Seite auf den Webspace von kabaeuske.de legen |
| Testbuchungen verfallen nach 24 Stunden | Echte Reservierungen wären am nächsten Tag weg | Ablauf entfernen |
| Bot-Prüfung muss eingeschaltet sein | Sonst bremsen nur die Grenzen ein Programm, das den Saal leer bucht | [Turnstile einrichten](#bot-prüfung-einschalten) |
| E-Mail-Adressen werden nicht bestätigt | Jemand kann eine fremde Adresse eintragen | Entscheiden, ob eine Buchung erst nach einem Klick in der E-Mail gilt |
| Termine 2026 stehen fest im Code | Neue Vorstellungen werden abgelehnt | Termine in Seite, Dienst und Google-Skript gemeinsam ändern |

**Schon gelöst:** Der Dienst verschickt höchstens 30 E-Mails in zehn Minuten, das sind bis zu 180 in der Stunde. Überzählige warten in der Warteschlange. Der Wert steht als `sendLimit` in [backend/outbox.mjs](../backend/outbox.mjs) und lässt sich senken, falls GMX bremst.

### Grenzen der Dienste

| Dienst | Grenze | Unser Bedarf |
|---|---|---|
| Supabase, Aufrufe im Monat | Kostenlos 500.000, Pro 2 Millionen | Google Tabelle rund 66.000. Eine offene Buchungsseite braucht rund 280 pro Stunde. Es bleiben mit Pro etwa 6.900 Besucherstunden, kostenlos etwa 1.500. |
| Supabase, Datenbank | Kostenlos 500 MB, Pro 8 GB | Rund 2.000 Karten je Saison, weit unter 10 MB |
| Supabase, Datenverkehr im Monat | Kostenlos 5 GB, Pro 250 GB | Gering, die Antworten sind sehr klein |
| Supabase, gleichzeitige Verbindungen | 60 zur Datenbank, 200 über den Verteiler, in beiden Tarifen | Höchstens drei je laufender Instanz des Dienstes. Ein großer Ansturm ist noch nicht getestet. |
| Supabase, Laufzeit eines Aufrufs | Kostenlos 150 Sekunden, Pro 400 | Nach einer Störung bis etwa 100 Sekunden, sonst wenige Sekunden |
| Supabase, Pause | Kostenlos nach einer Woche ohne Nutzung, Pro nie | Im Verkauf darf nichts pausieren |
| GitHub Pages | Seite höchstens 1 GB, Richtwert 100 GB Datenverkehr im Monat | Projekt rund 21 MB. Ein Film hat 8 MB, das wären über 10.000 Abrufe. |
| Google Tabelle | 20.000 Abrufe und 90 Minuten Laufzeit am Tag | 2.160 Abrufe. Jeder Lauf darf im Schnitt 37 Sekunden dauern. |

Quellen: Supabase zu [Tarifen](https://supabase.com/pricing), [Funktionen](https://supabase.com/docs/guides/functions/limits) und [Verbindungen](https://supabase.com/docs/guides/platform/compute-and-disk) · [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Google Apps Script](https://developers.google.com/apps-script/guides/services/quotas) · [GMX](https://hilfe.gmx.net/email/keine-emails-senden.html). Gelesen am 26. Dezember 2026.

### Grenzen der Buchung

- Eine bis zehn Personen je Reservierung, 136 Plätze je Vorstellung.
- Bereich, Wünsche und Hinweis zusammen höchstens 180 Zeichen, jeder Name höchstens 70.
- Höchstens drei E-Mails je Adresse in zehn Minuten.
- Stornieren bis 14 Tage vor Beginn, immer für die ganze Gruppe.

Welche Tarife daraus folgen, steht im [Kostenvergleich](KOSTEN.md#welche-tarife-wir-brauchen).

## Was wo gespeichert wird

| Daten | Ort | Dauer |
|---|---|---|
| Namen, Termin, Bereich, Wünsche | Datenbank bei Supabase in Frankfurt | Im Testbetrieb 24 Stunden |
| Stornocode | Dort nur als Prüfwert, nicht im Klartext | Wie die Buchung |
| Prüfwert der E-Mail-Adresse | Datenbank, Tabelle `guard_log` | Wie die Buchung, mindestens eine Stunde |
| Prüfwert des Internetanschlusses | Datenbank, Tabelle `guard_log` | Etwa eine Stunde |
| E-Mail-Adresse und fertige E-Mail | Verschlüsselt in der Warteschlange, nicht bei der Buchung | Bis zum Versand, höchstens 24 Stunden |
| Zugänge zu GMX und Masterschlüssel | Geheimnisse bei Supabase | Bis sie ersetzt werden |
| Sicherungskopie jeder Bestätigung | GMX-Postfach des Theaterkreises | Löscht das Team selbst, spätestens nach der Saison |
| Kopien der Buchungen | Tischplaner, Excel, Google Tabelle | Löscht das Team selbst |

Nach 24 Stunden löscht der nächste Aufruf des Dienstes eine Testbuchung. Für echte Buchungen muss dieser Ablauf vorher entfernt werden.

## Welche Datei was macht

| Datei | Aufgabe |
|---|---|
| [js/booking.js](../js/booking.js) | Formular, Anzeige und Absenden |
| [js/hall.js](../js/hall.js) | Bereichswahl im Saal |
| [js/gaesteliste.js](../js/gaesteliste.js) | Bereich und Wünsche in das Textfeld schreiben und wieder lesen |
| [backend/worker.mjs](../backend/worker.mjs) | Prüfen, zählen, speichern, stornieren |
| [backend/outbox.mjs](../backend/outbox.mjs) | Warteschlange, Wiederholung und Grenzen für E-Mails |
| [backend/gmx.mjs](../backend/gmx.mjs) | Verbindung zu GMX |
| [backend/schutz.mjs](../backend/schutz.mjs) | Grenzen, Notbremse und Bot-Prüfung |
| [js/receipt.mjs](../js/receipt.mjs) | Text und Gestaltung der Bestätigung, Stornofrist |
| [backend/supabase.sql](../backend/supabase.sql) | Tabellen der Datenbank |
| [backend/ansichten.sql](../backend/ansichten.sql) | Lesbare Ansichten je Spielwochenende |

Änderungen an `backend/` oder `js/receipt.mjs` wirken erst, wenn der Dienst mit `tools/Supabase-Einrichten.ps1 -NurFunktion` neu veröffentlicht wurde. Alles andere aktualisiert sich mit dem Hochladen auf GitHub.
