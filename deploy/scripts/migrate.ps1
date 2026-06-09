# Run migrations + clear cache, then restart Frappe services.
#   pwsh deploy/scripts/migrate.ps1 -EnvFile deploy/.env.production
param(
  [string]$EnvFile  = "$PSScriptRoot/../.env.production",
  [string]$Override = "$PSScriptRoot/../docker-compose.production.yml"
)
$ErrorActionPreference = "Stop"
$DeployDir = (Resolve-Path "$PSScriptRoot/..").Path
Get-Content $EnvFile | Where-Object { $_ -match '^\s*[^#].+=' } | ForEach-Object {
  $kv = $_ -split '=', 2; Set-Item "env:$($kv[0].Trim())" $kv[1].Trim()
}
$Compose = @("compose", "-f", "$DeployDir/docker-compose.yml", "-f", $Override, "--env-file", $EnvFile)
$Site = $env:FRAPPE_SITE_NAME

Write-Host "==> Migrating $Site"
docker @Compose exec -T frappe-backend bash -lc "cd /home/frappe/frappe-bench && bench --site $Site migrate && bench --site $Site clear-cache"
Write-Host "==> Restarting Frappe services"
docker @Compose restart frappe-backend frappe-worker-short frappe-worker-long frappe-scheduler
Write-Host "==> Migration complete"
