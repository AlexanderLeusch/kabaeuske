# Bestätigungen über GMX vorbereiten

Der Versand bleibt standardmäßig deaktiviert. Der alternative Einstieg [worker-gmx.mjs](worker-gmx.mjs) benötigt eine Cloudflare-Workers-Laufzeit mit [ausgehenden TLS-Verbindungen](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/) und der bestehenden Datenbankbindung `DB`. Ob der aktuelle Sites-Host diese Verbindungen zulässt, ist noch offen. Vor einer Umstellung in einer getrennten Testumgebung prüfen. Bei fehlender Unterstützung den bisherigen Dienst unverändert lassen.

1. Das Team richtet bei GMX einen Absender und ein anwendungsspezifisches Passwort ein. [GMX-Serverdaten](https://hilfe.gmx.net/pop-imap/imap/imap-serverdaten.html) gelten für `mail.gmx.net` auf Port 465 mit direktem TLS.
2. Im Dienst die vollständige Anmeldeadresse als `MAIL_FROM` und das Anwendungspasswort als `GMX_APP_PASSWORD` ausschließlich als serverseitige Secrets hinterlegen. Der Absender ist zugleich der Anmeldename. Den bisherigen Masterschlüssel `BOOKING_ADMIN` getrennt halten. Keine Zugangsdaten in Git, Chat oder Browsercode eintragen.
3. Den alternativen Einstieg zunächst ohne `SEND_CONFIRMATIONS` testen. Er setzt den Anbieter intern auf `gmx`. Ein paralleler Versand über Resend entfällt. Der lokale Test `node tools/test-bookings.mjs` simuliert den SMTP-Dialog.
4. Vor öffentlicher Aktivierung Missbrauchsschutz, Versandlimits, Datenschutzinformationen und Texte einrichten. In einer geschützten Testumgebung mit `SEND_CONFIRMATIONS=1` eine eigene Testadresse prüfen. Erst nach Freigabe den Schalter öffentlich setzen. Zum Abschalten die Variable entfernen.

Eine SMTP-Annahme ist keine Zustellgarantie. Bei einem Versandfehler bleibt die Reservierung gültig. Die Bestätigung mit Stornocode direkt herunterladen. Es gibt keinen automatischen Zweitversand.
