<# : GrandTheftMenu PC installer (batch part: starts the PowerShell part below)
@echo off
setlocal
title GrandTheftMenu PC Installer
set "GTM_SELF=%~f0"
set "GTM_ARG=%~1"
powershell -NoLogo -NoProfile -STA -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:GTM_SELF); Invoke-Expression $s"
set "RC=%ERRORLEVEL%"
if not defined GTM_NO_PAUSE pause
exit /b %RC%
#>

# ---------------------------------------------------------------------------
# GrandTheftMenu PC installer
#
# 1. asks for your LarpCity folder
# 2. downloads the compatible ScriptHook VI v0.2.0 runner package from the official
#    repository (github.com/modpapi/scripthook-vi), checks its SHA-256 and
#    installs it into Larp\bin (with the full native table, without the
#    sample plugins)
# 3. downloads GTM_PC.asi and the patched ScriptHook VI core from the latest
#    compatible GrandTheftMenu release, verifies SHA-256 and installs them
#
# Usage: double-click, or  GTM_PC_Installer.bat "D:\Games\Larp"
# ---------------------------------------------------------------------------

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$ShviRepo = 'modpapi/scripthook-vi'
$ShviTag = 'v0.2.0' # The patched host is built from this exact version.
$GtmRepo  = 'APOTHEKKER/GrandTheftMenu'
$Headers  = @{ 'User-Agent' = 'GTM-PC-Installer'; 'Accept' = 'application/vnd.github+json' }
$Samples  = 'trainer.asi', 'trainer.pdb', 'menu_demo.asi', 'menu_demo.pdb', 'hello_engine.asi', 'hello_engine.pdb'

function Say([string]$text, [string]$color = 'Gray') { Write-Host $text -ForegroundColor $color }
$script:stage = 0
function Step([string]$text) {
    $script:stage++
    $filled = [Math]::Min($script:stage * 5, 15)
    Write-Host ''
    for ($i = [Math]::Max(0, $filled - 5); $i -le $filled; $i++) {
        Write-Host ("`r  [" + ('#' * $i) + ('.' * (20 - $i)) + '] ' + $text + '   ') -NoNewline -ForegroundColor Cyan
        Start-Sleep -Milliseconds 20
    }
    Write-Host ''
}
function Fail([string]$text) { Write-Host ''; Write-Host "ERROR: $text" -ForegroundColor Red; exit 1 }

function Get-Json([string]$url) {
    try { return Invoke-RestMethod -Uri $url -Headers $Headers -UseBasicParsing }
    catch { Fail "Could not reach GitHub ($url): $($_.Exception.Message)" }
}

function Save-Asset($asset, [string]$dir) {
    $out = Join-Path $dir $asset.name
    Say "   downloading $($asset.name) ($([math]::Round($asset.size / 1MB, 1)) MB) ..."
    try { Invoke-WebRequest -Uri $asset.browser_download_url -Headers @{ 'User-Agent' = 'GTM-PC-Installer' } -OutFile $out -UseBasicParsing }
    catch { Fail "Download failed: $($asset.name): $($_.Exception.Message)" }
    return $out
}

# SHA-256 and unzip with .NET only (works without the optional PowerShell modules)
function Get-Sha256([string]$file) {
    $sha = [Security.Cryptography.SHA256]::Create()
    $fs = [IO.File]::OpenRead($file)
    try { return (($sha.ComputeHash($fs) | ForEach-Object { $_.ToString('x2') }) -join '') }
    finally { $fs.Dispose(); $sha.Dispose() }
}
function Expand-Zip([string]$zip, [string]$dir) {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::ExtractToDirectory($zip, $dir)
}

# Checks a file against a SHA256SUMS.txt asset of the same release (if the release has one).
function Test-Sum($release, [string]$file, [string]$dir) {
    $sums = $release.assets | Where-Object { $_.name -eq 'SHA256SUMS.txt' } | Select-Object -First 1
    $name = Split-Path $file -Leaf
    if (-not $sums) { Fail 'Release has no SHA256SUMS.txt.' }
    $list = Get-Content -LiteralPath (Save-Asset $sums $dir)
    $line = $list | Where-Object { $_ -match ('[\s\*]' + [regex]::Escape($name) + '\s*$') } | Select-Object -First 1
    if (-not $line) { Fail "$name is not listed in SHA256SUMS.txt." }
    $want = ($line -split '\s+')[0].ToLower()
    $have = Get-Sha256 $file
    if ($want -ne $have) { Fail "Checksum of $name does not match (expected $want, got $have). Nothing was installed from it." }
    Say "   SHA-256 OK" 'Green'
}

Write-Host ''
Write-Host '    ____ _____ __  __   ____   ____' -ForegroundColor Cyan
Write-Host '   / ___|_   _|  \/  | |  _ \ / ___|' -ForegroundColor Cyan
Write-Host '  | |  _  | | | |\/| | | |_) | |' -ForegroundColor Cyan
Write-Host '  | |_| | | | | |  | | |  __/| |___' -ForegroundColor DarkCyan
Write-Host '   \____| |_| |_|  |_| |_|    \____|' -ForegroundColor DarkCyan
Write-Host '  GRAND THEFT MENU  /  PC INSTALLER' -ForegroundColor White
Write-Host '  ---------------------------------------------' -ForegroundColor DarkGray
Write-Host ''
Say 'Story mode only. Stay offline. Use at your own risk.' 'Yellow'

# --- 1. LarpCity folder ------------------------------------------------------
$larp = $env:GTM_ARG
if (-not $larp) {
    Say ''
    Say 'Choose your LarpCity folder:' 'Cyan'
    Say '  [1] Browse for a folder'
    Say '  [2] Enter or drag in a path'
    $choice = Read-Host 'Choice [1/2]'
    if ($choice -eq '1' -or -not $choice) {
        try {
            Add-Type -AssemblyName System.Windows.Forms
            $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
            $dlg.Description = 'Select the LarpCity folder or its bin folder'
            try { if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { $larp = $dlg.SelectedPath } }
            finally { $dlg.Dispose() }
        } catch { Say "Folder dialog unavailable: $($_.Exception.Message)" 'Yellow' }
    }
    if (-not $larp) { $larp = Read-Host 'LarpCity path' }
}
$larp = "$larp".Trim().Trim('"').Trim()
if (-not $larp) { Fail 'No folder given.' }
if (-not (Test-Path -LiteralPath $larp -PathType Container)) { Fail "Folder not found: $larp" }

if (Test-Path -LiteralPath (Join-Path $larp 'bin\larp.exe')) { $bin = Join-Path $larp 'bin' }
elseif (Test-Path -LiteralPath (Join-Path $larp 'larp.exe')) { $bin = $larp }
else { Fail "No larp.exe in '$larp' or '$larp\bin'. Please give the LarpCity folder." }
$bin = (Resolve-Path -LiteralPath $bin).Path
Say "   LarpCity bin folder: $bin" 'Green'

if (Get-Process -Name 'larp' -ErrorAction SilentlyContinue) { Fail 'The game (larp.exe) is running. Close it and start the installer again.' }

$tmp = Join-Path $env:TEMP ('GTM-Installer-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $tmp -Force | Out-Null

try {
    # Resolve and verify every download before modifying the game folder.
    Step 'Checking GrandTheftMenu release'
    $releases = Get-Json "https://api.github.com/repos/$GtmRepo/releases?per_page=50"
    $gtm = $releases | Where-Object { -not $_.draft -and -not $_.prerelease -and ($_.assets | Where-Object { $_.name -eq 'GTM_PC.asi' }) -and ($_.assets | Where-Object { $_.name -eq 'ScriptHookVI-fixed.dll' }) } |
           Sort-Object { [datetime]$_.published_at } -Descending | Select-Object -First 1
    if (-not $gtm) { Fail 'No compatible release with the fixed host was found.' }
    $asi = Save-Asset ($gtm.assets | Where-Object { $_.name -eq 'GTM_PC.asi' } | Select-Object -First 1) $tmp
    Test-Sum $gtm $asi $tmp
    $fixedHost = Save-Asset ($gtm.assets | Where-Object { $_.name -eq 'ScriptHookVI-fixed.dll' } | Select-Object -First 1) $tmp
    Test-Sum $gtm $fixedHost $tmp

    Step 'Downloading compatible ScriptHook VI runner'
    $shvi = Get-Json "https://api.github.com/repos/$ShviRepo/releases/tags/$ShviTag"
    $zipAsset = $shvi.assets | Where-Object { $_.name -like 'scripthook-vi-*-runner.zip' } | Select-Object -First 1
    if (-not $zipAsset) { Fail "Release $($shvi.tag_name) of ScriptHook VI has no runner package." }
    Say "   ScriptHook VI $($shvi.tag_name)" 'Green'
    $zip = Save-Asset $zipAsset $tmp
    Test-Sum $shvi $zip $tmp

    $ex = Join-Path $tmp 'shvi'
    Expand-Zip $zip $ex
    $runner = Join-Path $ex 'runner'
    if (-not (Test-Path -LiteralPath (Join-Path $runner 'xinput1_4.dll'))) { Fail 'The runner package does not have the expected layout (runner\xinput1_4.dll).' }

    # Verify required files before making any changes to the installation.
    $full = Join-Path $ex 'extras\native_table_full.json'
    $table = Get-ChildItem -LiteralPath (Join-Path $runner 'shvi\natives') -Filter '*.json' -File | Select-Object -First 1
    if (-not (Test-Path -LiteralPath $full) -or -not $table) { Fail 'The runner package has no full native table.' }
    Step "Installing into $bin"
    Get-ChildItem -LiteralPath $runner -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($runner.Length + 1)
        if ($rel -eq 'shvi\ScriptHookVI.pdb') { return } # PDB belongs to the unpatched core
        if ($rel -like 'shvi\plugins\*' -and $Samples -contains $_.Name) { return }   # sample plugins: not installed
        $dst = Join-Path $bin $rel
        New-Item -ItemType Directory -Path (Split-Path $dst -Parent) -Force | Out-Null
        Copy-Item -LiteralPath $_.FullName -Destination $dst -Force
        Say "   $rel"
    }

    # full native table over the default one (GrandTheftMenu needs it)
    $natDir = Join-Path $bin 'shvi\natives'
    Copy-Item -LiteralPath $full -Destination (Join-Path $natDir $table.Name) -Force
    Say "   shvi\natives\$($table.Name)  <- full native table" 'Green'

    # sample plugins from an earlier install
    $plugins = Join-Path $bin 'shvi\plugins'
    New-Item -ItemType Directory -Path $plugins -Force | Out-Null
    foreach ($s in $Samples) {
        $p = Join-Path $plugins $s
        if (Test-Path -LiteralPath $p) { Remove-Item -LiteralPath $p -Force; Say "   removed sample plugin $s" }
    }

    # Install the patched core from the matching GTM release.
    Copy-Item -LiteralPath $fixedHost -Destination (Join-Path $bin 'shvi\ScriptHookVI.dll') -Force
    Say '   shvi\ScriptHookVI.dll  <- fixed overlay host' 'Green'

    Copy-Item -LiteralPath $asi -Destination (Join-Path $plugins 'GTM_PC.asi') -Force
    Say "   shvi\plugins\GTM_PC.asi" 'Green'
}
finally {
    Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host ''
Write-Host '  [####################] Installation complete' -ForegroundColor Green
Say "  ScriptHook VI $($shvi.tag_name) and GrandTheftMenu $($gtm.tag_name) are installed in:"
Say "  $bin"
Say ''
Say '  1. Start the game with series-x.cmd (or series-s.cmd).'
Say '  2. Load a story mode save.'
Say '  3. Press F5 to open the menu.'
Say ''
Say '  Run this installer again at any time to update both.'
Say '  Help: https://github.com/APOTHEKKER/GrandTheftMenu/blob/main/docs/PC.md'
Write-Host ''
exit 0
