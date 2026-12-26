# Kabäuske · Versand der Bestätigungen über GMX

Stand 22. Dezember 2026

## Versand direkt über Supabase

Mit hinterlegtem Zugang verschickt der Buchungsdienst jede Bestätigung selbst. Es muss kein PC laufen.

1. Bei GMX die Zwei-Faktor-Anmeldung einschalten und ein [anwendungsspezifisches Passwort](https://hilfe.gmx.net/sicherheit/2fa/anwendungsspezifisches-passwort.html) nur für diesen Zweck anlegen. Nicht das normale GMX-Passwort verwenden.
2. Am eingerichteten Windows-PC im Projektordner `powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\Supabase-Einrichten.ps1 -Mail` ausführen und das App-Passwort verdeckt eingeben.
3. Das Skript prüft die Anmeldung zuerst vom PC, legt `MAIL_FROM` und `GMX_APP_PASSWORD` als Geheimnisse in Supabase ab, veröffentlicht den Dienst und prüft die Anmeldung von dort. Lehnt GMX sie ab, entfernt es das Passwort wieder aus Supabase.

- **Störung:** Die Nachricht bleibt verschlüsselt in der Warteschlange. Der Dienst versucht es nach einer Minute noch einmal, danach bei jedem Aufruf der Buchungsseite und jedem Abruf der Google Tabelle. Nach 24 Stunden verfällt sie.
- **Sicherungskopie:** Jede Bestätigung geht als Blindkopie auch an das Absenderkonto. Eine andere Adresse lässt sich in Supabase als `MAIL_COPY` hinterlegen. [Was darin steht](../docs/BUCHUNGSABLAUF.md#sicherungskopie-jeder-buchung).
- **Andrang:** In zehn Minuten gehen höchstens 30 Nachrichten hinaus (`sendLimit` in `outbox.mjs`), auch über den PC. Die übrigen warten und folgen der Reihe nach.
- **Abgelehnte Anmeldung:** 30 Minuten Pause, damit GMX das Konto nicht sperrt. Die Seite meldet so lange den fehlenden Versand.
- **Kein zweiter Versuch** bei einer endgültig abgelehnten Adresse oder wenn nach der Übergabe die Antwort von GMX fehlt. So kommt keine Bestätigung doppelt.
- **Protokoll:** In Supabase steht nur das Ergebnis, etwa `accepted`, ohne Adresse und Inhalt.
- **Abschalten:** App-Passwort bei GMX löschen und in Supabase unter Edge Functions, Secrets den Eintrag `GMX_APP_PASSWORD` entfernen.

## Reserve: Versand über den Windows-PC

1. Am eingerichteten Windows-PC mit dem üblichen Benutzerkonto anmelden. Internet, Node.js und PowerShell mit Windows Forms werden benötigt.
2. Im Projektordner PowerShell öffnen und `pwsh -NoProfile -STA -File .\tools\GMX-Start.ps1` ausführen.
3. Das [GMX-App-Passwort](https://hilfe.gmx.net/sicherheit/2fa/anwendungsspezifisches-passwort.html) ausschließlich im lokalen Anmeldefenster eingeben oder den gespeicherten Zugang verwenden. Speichern nur auf dem geschützten Vereinsrechner auswählen.
4. Anmeldung starten und die Erfolgsmeldung abwarten. Fenster geöffnet lassen. Ruhezustand und Ausschalten unterbrechen den Versand.
5. Die Reservierungsseite neu laden. Die E-Mail-Adresse ist im zweiten Schritt Pflicht. Bei aktivem Dienst steht darunter „Wir senden dir die Kabäuske-Bestätigung an diese Adresse“. Für Tests nur das eigene Postfach verwenden. Den Eingang dort einschließlich Spamordner prüfen.

Das Schließen des Fensters beendet den Versand. Nach 45 Sekunden ohne Lebenszeichen weist die Seite auf den fehlenden Versand hin. Neue Aufträge warten bis zu 24 Stunden auf die nächste Anmeldung. Die Reservierung und ihr Download funktionieren unabhängig davon.

## Konfiguration und Datenschutz des Windows-Versands

- Die lokale, ignorierte Datei `.dev.vars` enthält `MAIL_FROM` mit der Absenderadresse. Das GMX-Passwort gehört weder dort hinein noch in Chat, Git oder die Website. In Supabase liegt es nur als Geheimnis, eingegeben über das Skript.
- Im Windows-Profil unter `%LOCALAPPDATA%\KabaeuskeMail` liegen das geschützte Verbindungsgeheimnis `bridge.protected` und bei gewählter Speicherung `gmx.xml`. Ein vorhandenes gespeichertes Passwort lässt sich durch Entfernen der Datei gmx.xml bei geschlossenem Fenster löschen.
- Auf einem neuen Rechner muss die Verwaltung denselben privaten Wert wie im Server-Geheimnis `MAIL_BRIDGE_TOKEN` im richtigen Windows-Konto über eine geschützte Eingabe mit `Read-Host -AsSecureString` und `ConvertFrom-SecureString` als bridge.protected hinterlegen. Vor einem Wechsel die Warteschlange leeren. Die Dateien sind an das Windows-Profil gebunden.
- [Windows-Helfer](../tools/mail-pc.mjs) und [Server](outbox.mjs) kommunizieren über HTTPS. Der PC holt verschlüsselt zwischengespeicherte Nachrichten ab und sendet über [GMX](https://hilfe.gmx.net/pop-imap/imap/imap-serverdaten.html) mit SMTP und TLS auf Port 465. Es werden keine E-Mails gelesen.
- Aufträge verfallen nach 24 Stunden. Lehnt GMX eine Adresse ab, läuft der Helfer weiter. Nach drei Fehlern in Folge beendet er sich. Ein abgeholter Auftrag wird vor dem Versand entfernt. Beim Versand über den PC gibt es keinen automatischen zweiten Versuch. Die Bestätigung immer lokal sichern. Die Annahme durch GMX belegt noch keinen Posteingang.
- Bei dem Hinweis auf fehlenden Versand zuerst die Anmeldung, die Internetverbindung und die Aktualität der Buchungsseite prüfen. Bei Versandfehlern keine zweite Reservierung auslösen. Keine Stornocodes, privaten Namen oder Zugangsdaten in Fehlermeldungen weitergeben.
