# Kabäuske · Versand über den Windows-PC

Stand 21. Dezember 2026

## Versand starten

1. Am eingerichteten Windows-PC mit dem üblichen Benutzerkonto anmelden. Internet, Node.js und PowerShell mit Windows Forms werden benötigt.
2. Im Projektordner PowerShell öffnen und `pwsh -NoProfile -STA -File .\tools\GMX-Start.ps1` ausführen.
3. Das [GMX-App-Passwort](https://hilfe.gmx.net/sicherheit/2fa/anwendungsspezifisches-passwort.html) ausschließlich im lokalen Anmeldefenster eingeben oder den gespeicherten Zugang verwenden. Speichern nur auf dem geschützten Vereinsrechner auswählen.
4. Anmeldung starten und die Erfolgsmeldung abwarten. Fenster geöffnet lassen. Ruhezustand und Ausschalten unterbrechen den Versand.
5. Die Reservierungsseite neu laden. Bei aktivem Dienst erscheint im zweiten Schritt das optionale E-Mail-Feld. Für Tests nur das eigene Postfach verwenden. Den Eingang dort einschließlich Spamordner prüfen.

Das Schließen des Fensters beendet den Versand. Nach 45 Sekunden ohne Lebenszeichen verschwindet das Feld beim nächsten Abruf. Die Reservierung und ihr Download funktionieren unabhängig davon.

## Konfiguration und Datenschutz

- Die lokale, ignorierte Datei `.dev.vars` enthält `MAIL_FROM` mit der Absenderadresse. Das GMX-Passwort gehört weder dort hinein noch in Chat, Git oder die Website.
- Im Windows-Profil unter `%LOCALAPPDATA%\KabaeuskeMail` liegen das geschützte Verbindungsgeheimnis `bridge.protected` und bei gewählter Speicherung `gmx.xml`. Ein vorhandenes gespeichertes Passwort lässt sich durch Entfernen der Datei gmx.xml bei geschlossenem Fenster löschen.
- Auf einem neuen Rechner muss die Verwaltung denselben privaten Wert wie im Server-Geheimnis `MAIL_BRIDGE_TOKEN` im richtigen Windows-Konto über eine geschützte Eingabe mit `Read-Host -AsSecureString` und `ConvertFrom-SecureString` als bridge.protected hinterlegen. Vor einem Wechsel die Warteschlange leeren. Die Dateien sind an das Windows-Profil gebunden.
- [Windows-Helfer](../tools/mail-pc.mjs) und [Server](outbox.mjs) kommunizieren über HTTPS. Der PC holt verschlüsselt zwischengespeicherte Nachrichten ab und sendet über [GMX](https://hilfe.gmx.net/pop-imap/imap/imap-serverdaten.html) mit SMTP und TLS auf Port 465. Es werden keine E-Mails gelesen.
- Die Warteschlange verfällt nach zehn Minuten. Ein abgeholter Auftrag wird vor dem Versand entfernt. Bei Fehlern gibt es keinen automatischen zweiten Versuch. Die Bestätigung immer lokal sichern. Die Annahme durch GMX belegt noch keinen Posteingang.
- Bei fehlendem Feld zuerst die Anmeldung, die Internetverbindung und die Aktualität der Buchungsseite prüfen. Bei Versandfehlern keine zweite Reservierung auslösen. Keine Stornocodes, privaten Namen oder Zugangsdaten in Fehlermeldungen weitergeben.
