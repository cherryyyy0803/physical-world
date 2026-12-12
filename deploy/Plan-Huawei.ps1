param(
    [string]$Region = 'cn-east-3',
    [ValidateRange(1,100)][int]$Bandwidth = 5
)
$ErrorActionPreference = 'Stop'
$taskRepo = Split-Path $PSScriptRoot
$taskLocalTools = Join-Path (Split-Path $taskRepo) 'deployment-tools/Use-DeployTools.ps1'
if (Test-Path -LiteralPath $taskLocalTools) { . $taskLocalTools }
$taskPython = if ($env:AURORA_DEPLOY_PYTHON) { $env:AURORA_DEPLOY_PYTHON } else { (Get-Command python -ErrorAction Stop).Source }
$taskSkill = Join-Path $env:USERPROFILE '.codeartsdoer/skills/auto-deploy'
if (-not (Test-Path -LiteralPath (Join-Path $taskSkill 'scripts/auto_deploy.py'))) { throw 'Install the auto-deploy skill in CodeArts first.' }
# This command ONLY produces a local preview, without Terraform init/plan/apply.
# Loopback SSH CIDR is a placeholder; replace it with the operator IP before real deployment.
& $taskPython (Join-Path $taskSkill 'scripts/auto_deploy.py') `
    --repo $taskRepo --app-name physical-world --region $Region `
    --flavor-tier small --disk-size 40 --bandwidth $Bandwidth `
    --app-port 8080 --no-http --no-https --ssh-cidr 127.0.0.1/32 `
    --env-file (Join-Path $taskRepo '.env.example') `
    --workdir (Join-Path $taskRepo '.auto-deploy/preview') `
    --plan-only --skip-preflight
if ($LASTEXITCODE -ne 0) { throw "Local plan failed: $LASTEXITCODE" }
Write-Host "Preview: $taskRepo/.auto-deploy/preview/deployment-plan.md"
Write-Host 'No cloud resources were created. Region, cost and credentials still need confirmation.'
