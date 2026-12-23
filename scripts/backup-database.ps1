param(
  [string]$DatabasePath = "data/medlearn.db",
  [string]$BackupDirectory = "backups",
  [string]$DatabaseLabel = "medlearn"
)

$ErrorActionPreference = "Stop"

if ($DatabasePath -eq ":memory:" -or [string]::IsNullOrWhiteSpace($DatabasePath)) {
  throw "Refusing to back up an in-memory database."
}

$resolvedDatabase = (Resolve-Path -LiteralPath $DatabasePath -ErrorAction Stop).Path
$resolvedBackupDirectory = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $BackupDirectory))
New-Item -ItemType Directory -Force -Path $resolvedBackupDirectory | Out-Null

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupPath = Join-Path $resolvedBackupDirectory ("{0}-{1}.sqlite3" -f $DatabaseLabel, $timestamp)
$runnerPath = Join-Path $resolvedBackupDirectory ".backup-runner.ts"
$runner = @'
import { DatabaseSync } from "node:sqlite";
const source = Deno.args[0];
const target = Deno.args[1].replaceAll("'", "''");
const db = new DatabaseSync(source, { readOnly: true });
db.exec(`VACUUM INTO '${target}'`);
db.close();
'@
Set-Content -LiteralPath $runnerPath -Value $runner -Encoding UTF8
try {
  deno run -A $runnerPath $resolvedDatabase $backupPath
  if ($LASTEXITCODE -ne 0) { throw "SQLite backup command exited with $LASTEXITCODE" }
} finally {
  Remove-Item -LiteralPath $runnerPath -Force -ErrorAction SilentlyContinue
}

if (-not (Test-Path -LiteralPath $backupPath)) {
  throw "Database backup was not created."
}

$hash = (Get-FileHash -LiteralPath $backupPath -Algorithm SHA256).Hash
"$backupPath"
"SHA256 $hash"
