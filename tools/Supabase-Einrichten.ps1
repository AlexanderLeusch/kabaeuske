# Veröffentlicht den Buchungsdienst als Supabase Edge Function "buchung".
# Erster Aufruf ohne Schalter: Anmeldung, Schlüssel und Funktion. Später genügt -NurFunktion.
# Schlüssel gehen direkt an Supabase und erscheinen weder in der Ausgabe noch in der Befehlszeile.
param([switch]$NurFunktion)
$ErrorActionPreference = 'Stop'
$projekt = 'uefttrpgvbsfykjagcqg'
$wurzel = Split-Path $PSScriptRoot
$arbeit = Join-Path ([IO.Path]::GetTempPath()) ('kabaeuske-' + [Guid]::NewGuid())
function Invoke-Supabase {
    & npx.cmd --yes supabase@latest @args
    if ($LASTEXITCODE -ne 0) { throw 'Supabase hat den Schritt abgelehnt: ' + $args[0] + ' ' + $args[1] }
}
try {
    if (!$NurFunktion) {
        Write-Host '1/3 Anmeldung bei Supabase. Es öffnet sich ein Browserfenster.' -ForegroundColor Magenta
        Invoke-Supabase login
    }
    $ziel = Join-Path $arbeit 'supabase\functions\buchung'
    New-Item -ItemType Directory -Force (Join-Path $ziel 'backend'),(Join-Path $ziel 'js') | Out-Null
    foreach ($datei in 'supabase.mjs','worker.mjs','postgres.mjs','outbox.mjs','confirmation.mjs','gmx.mjs') {
        Copy-Item -LiteralPath (Join-Path $wurzel "backend\$datei") (Join-Path $ziel 'backend')
    }
    Copy-Item -LiteralPath (Join-Path $wurzel 'js\receipt.mjs') (Join-Path $ziel 'js')
    [IO.File]::WriteAllText((Join-Path $ziel 'index.ts'), "import './backend/supabase.mjs';`n")
    [IO.File]::WriteAllText((Join-Path $arbeit 'supabase\config.toml'), "project_id = `"$projekt`"`n[functions.buchung]`nverify_jwt = false`n")
    Push-Location $arbeit
    if (!$NurFunktion) {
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
    Write-Host '3/3 Buchungsdienst wird veröffentlicht.' -ForegroundColor Magenta
    Invoke-Supabase functions deploy buchung --project-ref $projekt --no-verify-jwt --use-api
    Write-Host 'Fertig. Der Buchungsdienst läuft in Supabase.' -ForegroundColor Green
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
} finally {
    Set-Location $wurzel
    if (Test-Path -LiteralPath $arbeit) { Remove-Item -Recurse -Force -LiteralPath $arbeit }
}
