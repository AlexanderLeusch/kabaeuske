# Veröffentlicht den Buchungsdienst als Supabase Edge Function "buchung".
# Erster Aufruf ohne Schalter: Anmeldung, Schlüssel und Funktion. Später genügt -NurFunktion.
# -Mail hinterlegt das GMX-App-Passwort, veröffentlicht die Funktion und prüft die Anmeldung bei GMX von Supabase aus.
# Schlüssel gehen direkt an Supabase und erscheinen weder in der Ausgabe noch in der Befehlszeile.
# -Tabelle erzeugt einen eigenen Schlüssel für die Google Tabelle und legt ihn in die Zwischenablage.
# -Turnstile hinterlegt die Schlüssel der Bot-Prüfung von Cloudflare. -Turnstile -Aus schaltet sie wieder ab.
param([switch]$NurFunktion, [switch]$Mail, [switch]$Tabelle, [switch]$Turnstile, [switch]$Aus)
$ErrorActionPreference = 'Stop'
$projekt = 'uefttrpgvbsfykjagcqg'
$wurzel = Split-Path $PSScriptRoot
$arbeit = Join-Path ([IO.Path]::GetTempPath()) ('kabaeuske-' + [Guid]::NewGuid())
function Invoke-Supabase {
    & npx.cmd --yes supabase@latest @args --yes
    if ($LASTEXITCODE -ne 0) { throw 'Supabase hat den Schritt abgelehnt: ' + $args[0] + ' ' + $args[1] }
}
function New-Schluessel {
    $bytes = New-Object byte[] 32
    $zufall = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $zufall.GetBytes($bytes) } finally { $zufall.Dispose() }
    -join ($bytes | ForEach-Object { $_.ToString('x2') })
}
# Schlüssel gehen über eine kurzlebige Datei an Supabase, damit sie nicht in der Befehlszeile stehen.
function Set-Geheimnis([string[]]$zeilen) {
    $geheim = Join-Path $arbeit 'geheim.env'
    [IO.File]::WriteAllText($geheim, ($zeilen -join "`n") + "`n")
    try { Invoke-Supabase secrets set --env-file $geheim --project-ref $projekt }
    finally { Remove-Item -LiteralPath $geheim }
}
try {
    if ($Tabelle -or $Turnstile) {
        New-Item -ItemType Directory -Force $arbeit | Out-Null
        Push-Location $arbeit
        if ($Tabelle) {
            $neu = New-Schluessel
            Set-Geheimnis "BOOKING_SHEET='$neu'"
            Set-Clipboard -Value $neu
            Write-Host 'Der neue Schlüssel liegt in der Zwischenablage.' -ForegroundColor Magenta
            Write-Host 'Jetzt in der Google Tabelle: Menü Kabäuske > Einrichten, mit Strg+V einfügen und bestätigen.' -ForegroundColor Magenta
            Read-Host 'Danach hier die Eingabetaste drücken, dann wird die Zwischenablage geleert' | Out-Null
            Set-Clipboard -Value ' '
        } elseif ($Aus) {
            Invoke-Supabase secrets unset TURNSTILE_SITE TURNSTILE_SECRET --project-ref $projekt
            Write-Host 'Die Bot-Prüfung ist aus. Die Grenzen für Buchungen gelten weiter.' -ForegroundColor Yellow
        } else {
            $seite = (Read-Host 'Websiteschlüssel (Site Key) von Cloudflare').Trim()
            $eingabe = Read-Host 'Geheimer Schlüssel (Secret Key, Eingabe bleibt verdeckt)' -AsSecureString
            $kennwort = [PSCredential]::new('turnstile',$eingabe).GetNetworkCredential().Password.Trim()
            if ($seite -notmatch '^[\w-]{10,}$' -or $kennwort -notmatch '^[\w-]{10,}$' -or $seite -eq $kennwort) { throw 'Diese Schlüssel sind nicht zulässig. Es wurde nichts geändert.' }
            # Cloudflare nennt einen falschen geheimen Schlüssel invalid-input-secret, auch ohne echte Prüfung.
            [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
            try { $antwort = (Invoke-WebRequest -UseBasicParsing -Method Post -TimeoutSec 20 -Uri 'https://challenges.cloudflare.com/turnstile/v0/siteverify' -Body @{secret=$kennwort;response='test'}).Content }
            catch { $antwort = "$($_.ErrorDetails.Message)"; if (!$antwort -and $_.Exception.Response) { $antwort = [IO.StreamReader]::new($_.Exception.Response.GetResponseStream()).ReadToEnd() } }
            if ($antwort -notmatch 'invalid-input-response') { throw 'Cloudflare nimmt den geheimen Schlüssel nicht an oder ist nicht erreichbar. Es wurde nichts geändert.' }
            Set-Geheimnis "TURNSTILE_SITE='$seite'","TURNSTILE_SECRET='$kennwort'"
            Write-Host 'Die Bot-Prüfung ist eingeschaltet. Bitte jetzt eine Testbuchung machen.' -ForegroundColor Green
        }
        return
    }
    if (!$NurFunktion -and !$Mail) {
        Write-Host '1/3 Anmeldung bei Supabase. Es öffnet sich ein Browserfenster.' -ForegroundColor Magenta
        Invoke-Supabase login
    }
    $ziel = Join-Path $arbeit 'supabase\functions\buchung'
    New-Item -ItemType Directory -Force (Join-Path $ziel 'backend'),(Join-Path $ziel 'js') | Out-Null
    foreach ($datei in 'supabase.mjs','worker.mjs','postgres.mjs','outbox.mjs','confirmation.mjs','gmx.mjs','schutz.mjs') {
        Copy-Item -LiteralPath (Join-Path $wurzel "backend\$datei") (Join-Path $ziel 'backend')
    }
    Copy-Item -LiteralPath (Join-Path $wurzel 'js\receipt.mjs') (Join-Path $ziel 'js')
    [IO.File]::WriteAllText((Join-Path $ziel 'index.ts'), "import './backend/supabase.mjs';`n")
    [IO.File]::WriteAllText((Join-Path $arbeit 'supabase\config.toml'), "project_id = `"$projekt`"`n[functions.buchung]`nverify_jwt = false`n")
    Push-Location $arbeit
    if ($Mail) {
        $geschuetzt = Get-Content -LiteralPath (Join-Path $env:LOCALAPPDATA 'KabaeuskeMail\bridge.protected') | ConvertTo-SecureString
        $bruecke = [PSCredential]::new('bridge',$geschuetzt).GetNetworkCredential().Password
        $vars = Join-Path $wurzel '.dev.vars'
        $absender = ''
        if (Test-Path -LiteralPath $vars) { $absender = ("$(Get-Content -LiteralPath $vars | Where-Object { $_ -like 'MAIL_FROM=*' } | Select-Object -First 1)" -replace '^MAIL_FROM=','').Trim() }
        if (!$absender) { $absender = (Read-Host 'GMX-Adresse des Absenders').Trim() }
        Write-Host "GMX-App-Passwort für $absender eingeben (Eingabe bleibt verdeckt)." -ForegroundColor Magenta
        $eingabe = Read-Host 'App-Passwort' -AsSecureString
        $kennwort = [PSCredential]::new('gmx',$eingabe).GetNetworkCredential().Password.Trim()
        if (!$kennwort -or ($absender + $kennwort) -match "['\r\n]") { throw 'Diese Eingabe ist nicht zulässig.' }
        Write-Host '1/3 Anmeldung bei GMX wird von diesem PC aus geprüft.' -ForegroundColor Magenta
        @{token=$bruecke;from=$absender;password=$kennwort} | ConvertTo-Json -Compress | & node (Join-Path $wurzel 'tools\mail-pc.mjs') --check
        if ($LASTEXITCODE -ne 0) { throw 'GMX nimmt Adresse oder App-Passwort nicht an. Es wurde nichts geändert.' }
        Write-Host '2/3 Zugang wird als Geheimnis bei Supabase hinterlegt.' -ForegroundColor Magenta
        $geheim = Join-Path $arbeit 'gmx.env'
        [IO.File]::WriteAllText($geheim, "MAIL_FROM='$absender'`nGMX_APP_PASSWORD='$kennwort'`n")
        try { Invoke-Supabase secrets set --env-file $geheim --project-ref $projekt }
        finally { Remove-Item -LiteralPath $geheim }
    } elseif (!$NurFunktion) {
        Write-Host '2/3 Masterschlüssel für den Tischplaner eingeben (Eingabe bleibt verdeckt).' -ForegroundColor Magenta
        $eingabe = Read-Host 'Masterschlüssel' -AsSecureString
        $master = [PSCredential]::new('master',$eingabe).GetNetworkCredential().Password
        $geschuetzt = Get-Content -LiteralPath (Join-Path $env:LOCALAPPDATA 'KabaeuskeMail\bridge.protected') | ConvertTo-SecureString
        $bruecke = [PSCredential]::new('bridge',$geschuetzt).GetNetworkCredential().Password
        if ($master.Length -lt 12) { throw 'Der Masterschlüssel braucht mindestens 12 Zeichen.' }
        if ($master -match "['\r\n]" -or $master -eq $bruecke) { throw 'Dieser Masterschlüssel ist nicht zulässig.' }
        $geheim = Join-Path $arbeit 'schluessel.env'
        [IO.File]::WriteAllText($geheim, "BOOKING_ADMIN='$master'`nMAIL_BRIDGE_TOKEN='$bruecke'`n")
        Invoke-Supabase secrets set --env-file $geheim --project-ref $projekt
        Remove-Item -LiteralPath $geheim
    }
    # Das Geheimnis für Stornocodes und Grenzen entsteht einmal und wird nie ersetzt. Sonst wären alte Stornocodes ungültig.
    $liste = (& npx.cmd --yes supabase@latest secrets list --project-ref $projekt) -join "`n"
    if ($LASTEXITCODE -ne 0 -or $liste -notmatch 'MAIL_BRIDGE_TOKEN') { throw 'Die Liste der Geheimnisse war nicht lesbar. Es wurde nichts veröffentlicht.' }
    if ($liste -notmatch 'BOOKING_PEPPER') {
        Write-Host 'Neues Geheimnis für Stornocodes wird hinterlegt.' -ForegroundColor Magenta
        Set-Geheimnis "BOOKING_PEPPER='$(New-Schluessel)'"
    }
    Write-Host '3/3 Buchungsdienst wird veröffentlicht.' -ForegroundColor Magenta
    Invoke-Supabase functions deploy buchung --project-ref $projekt --no-verify-jwt --use-api
    if ($Mail) {
        Write-Host 'Anmeldung bei GMX wird jetzt von Supabase aus geprüft.' -ForegroundColor Magenta
        [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
        $ergebnis = ''
        for ($i = 0; $i -lt 5 -and $ergebnis -notin 'authenticated','denied'; $i++) {
            if ($i) { Start-Sleep -Seconds 5 }
            try { $ergebnis = (Invoke-RestMethod -Method Post -TimeoutSec 30 -Uri "https://$projekt.supabase.co/functions/v1/buchung/mailtest" -Headers @{Authorization="Bearer $bruecke"}).result }
            catch { $ergebnis = 'nicht erreichbar' }
        }
        if ($ergebnis -ne 'authenticated') {
            Invoke-Supabase secrets unset GMX_APP_PASSWORD --project-ref $projekt
            throw "GMX lässt die Anmeldung von Supabase aus nicht zu (Ergebnis: $ergebnis). Das Passwort wurde dort wieder entfernt. Der Versand läuft weiter über diesen PC."
        }
        Write-Host 'GMX hat die Anmeldung angenommen. Bestätigungen gehen jetzt ohne diesen PC hinaus.' -ForegroundColor Green
    }
    Write-Host 'Fertig. Der Buchungsdienst läuft in Supabase.' -ForegroundColor Green
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
} finally {
    Set-Location $wurzel
    if (Test-Path -LiteralPath $arbeit) { Remove-Item -Recurse -Force -LiteralPath $arbeit }
}
