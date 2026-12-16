# ==============================================================================
# Sanskruti Banquet — One-Step Local Launcher (Windows PowerShell)
# Loads backend/.env (if present), resolves Java 21 + Maven, and starts Spring Boot.
# ==============================================================================

$ErrorActionPreference = "Stop"
$BackendDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$EnvFile = Join-Path $BackendDir ".env"

if (Test-Path $EnvFile) {
    Get-Content $EnvFile | ForEach-Object {
        $line = $_.Trim()
        if (-not $line -or $line.StartsWith("#")) { return }
        $idx = $line.IndexOf("=")
        if ($idx -le 0) { return }
        $key = $line.Substring(0, $idx).Trim()
        $val = $line.Substring($idx + 1).Trim()
        if (($val.StartsWith('"') -and $val.EndsWith('"')) -or ($val.StartsWith("'") -and $val.EndsWith("'"))) {
            $val = $val.Substring(1, $val.Length - 2)
        }
        [Environment]::SetEnvironmentVariable($key, $val, "Process")
    }
    Write-Host "Loaded environment from $EnvFile" -ForegroundColor Green
}

foreach ($required in @("DB_URL", "DB_USERNAME", "DB_PASSWORD", "JWT_SECRET")) {
    $current = [Environment]::GetEnvironmentVariable($required, "Process")
    if ([string]::IsNullOrWhiteSpace($current) -or $current -like "*REPLACE_WITH_YOUR*" -or $current -like "*your_supabase_database_password*" -or $current -like "*change-this-to*") {
        Write-Error "Missing or placeholder '$required'. Copy backend\.env.example to backend\.env and fill in your Supabase & JWT values."
    }
}

if (-not $env:JAVA_HOME -or -not (Test-Path $env:JAVA_HOME)) {
    $jdk21 = "C:\Program Files\Java\jdk-21.0.12"
    if (Test-Path $jdk21) {
        $env:JAVA_HOME = $jdk21
        $env:Path = "$jdk21\bin;$env:Path"
    }
}

$mvnCmd = Get-Command mvn -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source
if (-not $mvnCmd) {
    $bundledMvn = "C:\Program Files\Java\IntelliJ IDEA Community Edition 2025.2.1\plugins\maven\lib\maven3\bin\mvn.cmd"
    if (Test-Path $bundledMvn) {
        $mvnCmd = $bundledMvn
    } else {
        Write-Error "Maven (mvn) not found on PATH. Install Maven or add it to PATH."
    }
}

$port = if ($env:SERVER_PORT) { $env:SERVER_PORT } else { '8080' }
Write-Host "Starting Sanskruti Banquet Full-Stack Server at http://localhost:$port ..." -ForegroundColor Cyan
Set-Location $BackendDir
& $mvnCmd spring-boot:run
