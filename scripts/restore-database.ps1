param(
  [Parameter(Mandatory = $true)][string]$BackupPath,
  [string]$DatabasePath = "data/medlearn.db",
  [switch]$Force
)

$ErrorActionPreference = "Stop"

if ($DatabasePath -eq ":memory:" -or [string]::IsNullOrWhiteSpace($DatabasePath)) {
  throw "Refusing to restore into an in-memory database."
}

$resolvedBackup = (Resolve-Path -LiteralPath $BackupPath -ErrorAction Stop).Path
$resolvedDatabase = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $DatabasePath))

if (-not $Force) {
  $answer = Read-Host "Stop MedLearn, and replace $resolvedDatabase with $resolvedBackup? Type RESTORE to continue"
  if ($answer -ne "RESTORE") {
    throw "Restore cancelled."
  }
}

New-Item -ItemType Directory -Force -Path ([System.IO.Path]::GetDirectoryName($resolvedDatabase)) | Out-Null
Copy-Item -LiteralPath $resolvedBackup -Destination $resolvedDatabase -Force

foreach ($sidecar in @("$resolvedDatabase-wal", "$resolvedDatabase-shm")) {
  if (Test-Path -LiteralPath $sidecar) {
    Remove-Item -LiteralPath $sidecar -Force
  }
}

"Restored $resolvedBackup to $resolvedDatabase"
