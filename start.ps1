# From the campuslarp folder run .\start.ps1 in PowerShell.
param(
    [ValidateRange(1,65535)]
    [int]$Port = $(if ($env:PORT) { $env:PORT } else { 8080 })
)

$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
$askPassword = -not $env:DB_PASSWORD
$previousPort = $env:PORT
$sqlServer = $env:SPRING_PROFILES_ACTIVE -eq 'sqlserver'
try {
    if (-not (Get-Command java -ErrorAction SilentlyContinue)) { throw 'Install JDK 17 or 21 and reopen PowerShell.' }
    if (-not (Get-Command mvn.cmd -ErrorAction SilentlyContinue)) { throw 'Install Maven 3.9 and add its bin folder to Path.' }
    $env:PORT = $Port
    if (-not $env:DB_USER) { $env:DB_USER = 'campusly_app' }
    if (-not $env:DB_HOST) { $env:DB_HOST = '127.0.0.1' }
    if ($sqlServer -and $env:DB_HOST -in @('localhost','127.0.0.1') -and -not $env:DB_TRUST_CERT) {
        # Classroom setup with a self-signed certificate on this computer only.
        $env:DB_TRUST_CERT = 'true'
    }
    $localConfig = '.mysql-local\private\campusly_app.cnf'
    if (-not $sqlServer -and $env:DB_HOST -eq '127.0.0.1' -and
        (!$env:DB_PORT -or $env:DB_PORT -eq '3306') -and !$env:SPRING_DATASOURCE_URL -and
        (Test-Path -LiteralPath $localConfig)) {
        & .\mysql-start.cmd
        if ($LASTEXITCODE) { throw 'Could not start the local MySQL database.' }
        if ($askPassword -and $env:DB_USER -eq 'campusly_app') {
            $env:DB_PASSWORD = (Get-Content -LiteralPath $localConfig | Where-Object { $_ -like 'password=*' }) -replace '^password=',''
        }
    }
    if (!$env:DB_PASSWORD) {
        $secret = Read-Host "Database password for $env:DB_USER" -AsSecureString
        $env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', $secret).Password
    }
    Write-Host "Wait for 'Started Campusly', then open http://127.0.0.1:$Port"
    & mvn.cmd spring-boot:run
    if ($LASTEXITCODE -ne 0) { throw 'The application stopped. See the first error above.' }
} finally {
    $env:PORT = $previousPort
    if ($askPassword) { Remove-Item Env:DB_PASSWORD -ErrorAction SilentlyContinue }
    Pop-Location
}
