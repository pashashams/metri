# Build + bring up the stack, create site/app if missing, migrate, healthcheck.
#   pwsh deploy/scripts/deploy.ps1 -EnvFile deploy/.env.production
param(
  [string]$EnvFile  = "$PSScriptRoot/../.env.production",
  [string]$Override = "$PSScriptRoot/../docker-compose.production.yml"
)
$ErrorActionPreference = "Stop"
$DeployDir = (Resolve-Path "$PSScriptRoot/..").Path

if (-not (Test-Path $EnvFile)) { throw "Env file not found: $EnvFile (copy deploy/.env.example)" }
Get-Content $EnvFile | Where-Object { $_ -match '^\s*[^#].+=' } | ForEach-Object {
  $kv = $_ -split '=', 2; Set-Item "env:$($kv[0].Trim())" $kv[1].Trim()
}
$Compose = @("compose", "-f", "$DeployDir/docker-compose.yml", "-f", $Override, "--env-file", $EnvFile)
$Site = $env:FRAPPE_SITE_NAME
function Bench([string]$cmd) { docker @Compose exec -T frappe-backend bash -lc "cd /home/frappe/frappe-bench && $cmd" }

Write-Host "==> Building images"; docker @Compose build
Write-Host "==> Starting data stores"; docker @Compose up -d mariadb redis-cache redis-queue
Write-Host "==> Waiting for MariaDB"
for ($i=0; $i -lt 60; $i++) { docker @Compose exec -T mariadb healthcheck.sh --connect *> $null; if ($?) { break }; Start-Sleep 3 }
Write-Host "==> Starting backend"; docker @Compose up -d frappe-backend; Start-Sleep 8

Write-Host "==> Creating site if missing: $Site"
Bench "[ -d sites/$Site ] || bench new-site --no-mariadb-socket --db-root-password '$($env:MYSQL_ROOT_PASSWORD)' --admin-password '$($env:FRAPPE_ADMIN_PASSWORD)' --mariadb-user-host-login-scope='%' $Site"
Write-Host "==> Installing melkmetri_core if missing"
Bench "bench --site $Site list-apps | grep -qw melkmetri_core || bench --site $Site install-app melkmetri_core"
Write-Host "==> Enforcing production config"
Bench "bench --site $Site set-config developer_mode 0 && bench --site $Site set-config melkmetri_demo 0 && bench --site $Site set-config allow_tests 0"
Write-Host "==> Build assets + migrate + clear-cache"
Bench "bench build && bench --site $Site migrate && bench --site $Site clear-cache && bench use $Site"

Write-Host "==> Starting workers, scheduler, frontend, nginx"; docker @Compose up -d
& "$PSScriptRoot/healthcheck.ps1" -EnvFile $EnvFile -Override $Override
Write-Host "==> Done. App on http://localhost:$($env:HTTP_PORT)/"
