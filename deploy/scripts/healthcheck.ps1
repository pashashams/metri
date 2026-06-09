# Check that every tier is alive.
#   pwsh deploy/scripts/healthcheck.ps1 -EnvFile deploy/.env.production
param(
  [string]$EnvFile  = "$PSScriptRoot/../.env.production",
  [string]$Override = "$PSScriptRoot/../docker-compose.production.yml"
)
$DeployDir = (Resolve-Path "$PSScriptRoot/..").Path
Get-Content $EnvFile | Where-Object { $_ -match '^\s*[^#].+=' } | ForEach-Object {
  $kv = $_ -split '=', 2; Set-Item "env:$($kv[0].Trim())" $kv[1].Trim()
}
$Compose = @("compose", "-f", "$DeployDir/docker-compose.yml", "-f", $Override, "--env-file", $EnvFile)
$port = if ($env:HTTP_PORT) { $env:HTTP_PORT } else { "80" }
$fail = $false
function Check([string]$name, [scriptblock]$test) {
  try { & $test *> $null; if ($?) { Write-Host "  OK   $name" } else { Write-Host "  FAIL $name"; $script:fail = $true } }
  catch { Write-Host "  FAIL $name"; $script:fail = $true }
}
Write-Host "Health check:"
Check "MariaDB"          { docker @Compose exec -T mariadb healthcheck.sh --connect }
Check "Redis cache"      { docker @Compose exec -T redis-cache redis-cli ping }
Check "Redis queue"      { docker @Compose exec -T redis-queue redis-cli ping }
Check "Frappe ping"      { docker @Compose exec -T frappe-backend bash -lc "curl -fsS http://localhost:8000/api/method/ping" }
Check "Homepage API"     { docker @Compose exec -T frappe-backend bash -lc "curl -fsS http://localhost:8000/api/method/melkmetri_core.api.public.get_homepage_data" }
Check "Frontend (nginx)" { Invoke-WebRequest -UseBasicParsing "http://localhost:$port/" -TimeoutSec 8 }
if ($fail) { Write-Host "Health check FAILED"; exit 1 }
Write-Host "All healthy."
