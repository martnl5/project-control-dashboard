param([string]$Endpoint, [Security.SecureString]$LoggerToken, [switch]$ApprovedSources)
$ErrorActionPreference = 'Stop'
$taskName = 'ProjectControlLogger'
$destination = Join-Path $env:LOCALAPPDATA 'ProjectControlLogger'
if (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue) {
    throw 'De logger-taak bestaat al. De installatie stopt om je bestaande configuratie niet te overschrijven.'
}
$node = (Get-Command node -ErrorAction Stop).Source
$nodeVersion = & $node -p 'parseInt(process.versions.node)'
if ([int]$nodeVersion -lt 24) { throw 'Installeer eerst Node.js 24 LTS of nieuwer vanaf nodejs.org.' }
if (!$Endpoint) { $endpoint = Read-Host 'Basis-URL van je dashboard, bijvoorbeeld http://192.168.1.50:3080' }
$sourceCodex = Join-Path $env:USERPROFILE '.codex\sessions'
$sourceClaude = Join-Path $env:USERPROFILE '.claude\projects'
$repositories = Join-Path $env:USERPROFILE 'websiteklus'
$historyInput = if (!$ApprovedSources) { Read-Host 'Hoeveel dagen chat- en commithistorie wil je bij de eerste start meenemen? [14]' }
$historyDays = 14
if ($historyInput) {
    $validDays = 0
    if (-not [int]::TryParse($historyInput, [ref]$validDays) -or $validDays -lt 1 -or $validDays -gt 3650) { throw 'Kies een geheel aantal dagen van 1 tot 3650.' }
    $historyDays = $validDays
}
Write-Host "Deze logger leest automatisch gewone gebruiker-/assistenttekst uit $sourceCodex en $sourceClaude."
Write-Host "Hij leest ook lokale Git-commitmetadata onder $repositories. Geen tooluitvoer, systeemprompts of interne redeneertekst."
Write-Host "De tekst gaat naar $endpoint en wordt daar opgeslagen. Geheimherkenning is best-effort, geen garantie."
Write-Host 'ChatGPT-web en Claude-web worden hiermee niet uitgelezen.'
Write-Host "De eerste start neemt maximaal $historyDays dagen historie mee; daarna blijven nieuwe updates automatisch binnenkomen."
if (!$ApprovedSources -and (Read-Host 'Wil je deze bronnen automatisch naar je eigen NAS sturen en de logger bij aanmelden starten? Typ JA') -cne 'JA') { throw 'Installatie geannuleerd.' }
$token = if ($LoggerToken) { $LoggerToken } else { Read-Host 'Logger-sleutel uit de NAS .env (LOGGER_TOKEN)' -AsSecureString }
New-Item -ItemType Directory -Path $destination -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'logger-bridge.mjs') -Destination $destination
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'app-inventory.mjs') -Destination $destination
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'project-config.mjs') -Destination $destination
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'projects.json') -Destination $destination
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'start-logger.ps1') -Destination $destination
ConvertFrom-SecureString -SecureString $token | Set-Content -LiteralPath (Join-Path $destination 'token.dpapi') -Encoding ASCII
$node | Set-Content -LiteralPath (Join-Path $destination 'node-path.txt') -Encoding UTF8
@{
    endpoint = $endpoint.TrimEnd('/')
    historyDays = $historyDays
    sources = @(@{ name = 'Codex'; directory = $sourceCodex }, @{ name = 'Claude Code'; directory = $sourceClaude })
    repositoryRoots = @($repositories)
} | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $destination 'bridge-config.json') -Encoding UTF8
$user = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-WindowStyle Hidden -NoProfile -NonInteractive -File "' + (Join-Path $destination 'start-logger.ps1') + '"') -WorkingDirectory $destination
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $user
$retryTrigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(5) -RepetitionInterval (New-TimeSpan -Minutes 5)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
$settings.MultipleInstances = 'IgnoreNew'
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger @($trigger, $retryTrigger) -Settings $settings -Description 'Leest toegestane lokale chats en Git-metadata en stuurt ze naar het eigen projectdashboard.' | Out-Null
Start-ScheduledTask -TaskName $taskName
Write-Host "Logger geïnstalleerd. Controleer Logger & geheugen in je dashboard. Diagnostiek: $destination\logger.log"
