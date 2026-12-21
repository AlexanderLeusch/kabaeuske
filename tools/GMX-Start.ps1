# Windows-Benutzerkonto schützt beide lokalen Geheimnisse. Keine Zugangsdaten als Argumente übergeben.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$directory = Join-Path $env:LOCALAPPDATA 'KabaeuskeMail'
$bridgeFile = Join-Path $directory 'bridge.protected'
$credentialFile = Join-Path $directory 'gmx.xml'
$address = ((Get-Content -LiteralPath (Join-Path $PSScriptRoot '..\.dev.vars') | Where-Object { $_ -like 'MAIL_FROM=*' }) -replace '^MAIL_FROM=', '').Trim()
$token = Get-Content -LiteralPath $bridgeFile | ConvertTo-SecureString
$node = (Get-Command node.exe).Source

function Start-KabaeuskeSender([PSCredential]$Account, [bool]$CheckOnly) {
    $start = New-Object System.Diagnostics.ProcessStartInfo
    $start.FileName = $node
    $start.WorkingDirectory = $PSScriptRoot
    $start.Arguments = 'mail-pc.mjs'
    if ($CheckOnly) { $start.Arguments += ' --check' }
    $start.UseShellExecute = $false
    $start.CreateNoWindow = $true
    $start.RedirectStandardInput = $true
    $process = [Diagnostics.Process]::Start($start)
    $payload = @{
        token = ([PSCredential]::new('bridge',$token)).GetNetworkCredential().Password
        from = $Account.UserName
        password = $Account.GetNetworkCredential().Password
    } | ConvertTo-Json -Compress
    $bytes = [Text.Encoding]::UTF8.GetBytes($payload)
    $process.StandardInput.BaseStream.Write($bytes,0,$bytes.Length)
    $process.StandardInput.Close()
    return $process
}
$form = New-Object Windows.Forms.Form
$form.Text = 'Kabäuske | Bestätigungen über GMX'
$form.ClientSize = [Drawing.Size]::new(486,316)
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false
$form.BackColor = [Drawing.Color]::White
$form.Font = [Drawing.Font]::new('Segoe UI',10)
function Add-KabaeuskeControl($kind,$title,$top,$height) {
    $item = New-Object ('Windows.Forms.' + $kind)
    $item.Text = $title
    $item.SetBounds(24,$top,438,$height)
    $form.Controls.Add($item)
    return $item
}
$headline = Add-KabaeuskeControl 'Label' ('GMX · ' + $address) 18 32
$headline.ForeColor = [Drawing.Color]::FromArgb(121,43,97)
$headline.Font = [Drawing.Font]::new('Segoe UI',14,[Drawing.FontStyle]::Bold)
$tip = Add-KabaeuskeControl 'Label' 'GMX-App-Passwort für den automatischen Versand eingeben. Es bleibt auf diesem PC.' 60 48
$pass = Add-KabaeuskeControl 'TextBox' '' 110 30
$pass.UseSystemPasswordChar = $true
$save = Add-KabaeuskeControl 'CheckBox' 'Für dieses Windows-Konto verschlüsselt speichern' 143 28
$button = Add-KabaeuskeControl 'Button' 'Anmelden und Versand starten' 185 44
$button.BackColor = $headline.ForeColor
$button.ForeColor = [Drawing.Color]::White
$button.FlatStyle = 'Flat'
$status = Add-KabaeuskeControl 'Label' 'Das Schließen dieses Fensters beendet den Versand.' 244 60
$form.AcceptButton = $button
$form.Add_Shown({
    $form.Activate()
    $pass.Focus()
})
$timer = New-Object Windows.Forms.Timer
$timer.Interval = 2000
$script:sender = $null
$timer.Add_Tick({
    if ($script:sender.HasExited) {
        $timer.Stop()
        $status.Text = switch ($script:sender.ExitCode) {
            2 { 'GMX-Anmeldung fehlgeschlagen. App-Passwort und Verbindung prüfen.' }
            3 { 'Der Buchungsdienst hat diesen PC nicht erkannt.' }
            4 { 'Versand fehlgeschlagen. Bitte GMX prüfen. Kein automatischer Zweitversand.' }
            default { 'Versand beendet. Bitte die Verbindung prüfen und neu starten.' }
        }
        $button.Enabled = $pass.Enabled = $save.Enabled = $true
    } else {
        $status.Text = 'Bei GMX angemeldet. Für den Versand dieses Fenster geöffnet lassen. Zum Beenden schließen.'
    }
})
$button.Add_Click({
    try {
        $button.Enabled = $false
        $status.Text = 'Anmeldung wird geprüft …'
        $form.Refresh()
        if ($pass.Text.Length) {
            $account = [PSCredential]::new($address,(ConvertTo-SecureString $pass.Text -AsPlainText -Force))
            $pass.Clear()
        } elseif (Test-Path -LiteralPath $credentialFile) {
            $account = Import-Clixml -LiteralPath $credentialFile
            if ($account.UserName -ne $address) { throw 'account' }
        } else { throw 'password' }
        $check = Start-KabaeuskeSender $account $true
        $check.WaitForExit()
        if ($check.ExitCode -ne 0) { throw 'authentication' }
        if ($save.Checked) { $account | Export-Clixml -LiteralPath $credentialFile }
        $pass.Enabled = $save.Enabled = $false
        $script:sender = Start-KabaeuskeSender $account $false
        $timer.Start()
    } catch {
        $status.Text = 'Anmeldung fehlgeschlagen. Bitte App-Passwort und Verbindung prüfen.'
        $button.Enabled = $true
    }
})
if (Test-Path -LiteralPath $credentialFile) {
    $tip.Text = 'Gespeicherten Zugang verwenden oder ein neues GMX-App-Passwort eingeben.'
    $save.Checked = $true
}
$form.Add_FormClosed({
    $timer.Stop()
    if ($script:sender -and !$script:sender.HasExited) { $script:sender.Kill() }
})
[void]$form.ShowDialog()
