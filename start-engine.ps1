$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

$codexNode = Join-Path $env:USERPROFILE ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
$node = Get-Command node -ErrorAction SilentlyContinue

if ($node) {
  & $node.Source server.mjs
  exit $LASTEXITCODE
}

if (Test-Path -LiteralPath $codexNode) {
  & $codexNode server.mjs
  exit $LASTEXITCODE
}

Write-Host "Node.js was not found."
Write-Host "Install Node.js from https://nodejs.org, then run this script again."
Read-Host "Press Enter to close"
