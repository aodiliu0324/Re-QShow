$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$old = $env:ELECTRON_RUN_AS_NODE
try {
    $env:ELECTRON_RUN_AS_NODE = $null
    $app = Join-Path $root 'dist\Re-QShow\Re-QShow.exe'
    $run = Start-Process -FilePath $app -WorkingDirectory $root -ArgumentList '--qs-check' -PassThru -WindowStyle Hidden
    if (-not $run.WaitForExit(45000)) { throw "Application test timed out" }
    $report = Get-Content -LiteralPath (Join-Path $root 'check\report.txt') -Encoding utf8
    $report
    if ($run.ExitCode -ne 0 -or $report[-1] -ne 'PASS') { throw "Application test failed" }
} finally {
    $env:ELECTRON_RUN_AS_NODE = $old
}
