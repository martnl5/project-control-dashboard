$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -eq 'Desktop') { $env:PSModulePath = "$PSHOME\Modules;$env:ProgramFiles\WindowsPowerShell\Modules" }
$directory = $PSScriptRoot
$log = Join-Path $directory 'logger.log'
if ((Test-Path -LiteralPath $log) -and (Get-Item -LiteralPath $log).Length -gt 5MB) {
    Move-Item -LiteralPath $log -Destination (Join-Path $directory 'logger.previous.log') -Force
}
try {
    $secure = (Get-Content -Raw -LiteralPath (Join-Path $directory 'token.dpapi')).Trim() | ConvertTo-SecureString
    $credential = New-Object System.Management.Automation.PSCredential ('logger', $secure)
    $env:PROJECT_LOGGER_TOKEN = $credential.GetNetworkCredential().Password
    $runtime = Get-Content -Raw -LiteralPath (Join-Path $directory 'node-path.txt')
    & $runtime.Trim() (Join-Path $directory 'logger-bridge.mjs') (Join-Path $directory 'bridge-config.json') >> $log 2>&1
} finally {
    Remove-Item Env:\PROJECT_LOGGER_TOKEN -ErrorAction SilentlyContinue
}
