param(
  [ValidateSet("", "theme", "recommended", "vault")]
  [string]$Mode = "",
  [string]$VaultPath = "",
  [string]$Branch = "main",
  [switch]$Yes
)

$ErrorActionPreference = "Stop"

$Owner = "Hardik-Sankhla"
$ThemeRepo = "obsidian-kasturi"
$PluginRepo = "kasturi-pdf-studio"
$VaultRepo = "kasturi-workspace-os"

$RawTheme = "https://raw.githubusercontent.com/$Owner/$ThemeRepo/$Branch"
$RawPlugin = "https://raw.githubusercontent.com/$Owner/$PluginRepo/main"
$VaultZipUrl = "https://github.com/$Owner/$VaultRepo/releases/latest/download/kasturi-workspace-os.zip"
$VaultGitUrl = "https://github.com/$Owner/$VaultRepo.git"

Write-Host ""
Write-Host "  ✿ KASTURI 🌸 — Official Obsidian Theme" -ForegroundColor Magenta
Write-Host "    Made with ❤️ & 🌸 by Hardik Sankhla (https://github.com/Hardik-Sankhla)" -ForegroundColor Magenta
Write-Host "    Warm precision for deep reading, dashboards & zero-reload PDF Studio" -ForegroundColor DarkGray
Write-Host ""

if ([string]::IsNullOrWhiteSpace($Mode)) {
  Write-Host "Choose installation mode:" -ForegroundColor White
  Write-Host "  [1] Theme Only           - Installs Kasturi theme (4 flavors + Kasturi Stationery + Bento CSS)"
  Write-Host "  [2] Recommended Setup    - Kasturi Theme + Kasturi PDF Studio + Style Settings preset"
  Write-Host "  [3] Kasturi Workspace OS - Complete pre-wired vault (Dashboards, Kanban, Examples)"
  $choice = Read-Host "Enter choice [1/2/3] (default 2)"
  switch ($choice) {
    "1" { $Mode = "theme" }
    "3" { $Mode = "vault" }
    default { $Mode = "recommended" }
  }
}

function Fetch-Asset {
  param([string]$Url, [string]$Dest)
  $parent = Split-Path -Parent $Dest
  if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
  Invoke-WebRequest -UseBasicParsing -Uri $Url -OutFile $Dest
}

if ($Mode -eq "vault") {
  if ([string]::IsNullOrWhiteSpace($VaultPath)) {
    $defaultDest = Join-Path $HOME "Documents\Kasturi-Workspace-OS"
    $entered = Read-Host "Target folder for Kasturi Workspace OS [$defaultDest]"
    $VaultPath = if ([string]::IsNullOrWhiteSpace($entered)) { $defaultDest } else { $entered }
  }
  if ((Test-Path $VaultPath) -and ((Get-ChildItem -Force $VaultPath | Measure-Object).Count -gt 0) -and (-not $Yes)) {
    $ans = Read-Host "Directory '$VaultPath' is not empty. Continue? [y/N]"
    if ($ans -notin @("y", "Y", "yes", "YES")) { throw "Aborted by user." }
  }
  if (Get-Command git -ErrorAction SilentlyContinue) {
    git clone --depth 1 --branch main $VaultGitUrl $VaultPath
  } else {
    $tmpZip = Join-Path $env:TEMP ("kasturi-vault-" + [guid]::NewGuid().ToString() + ".zip")
    Fetch-Asset -Url $VaultZipUrl -Dest $tmpZip
    New-Item -ItemType Directory -Force -Path $VaultPath | Out-Null
    Expand-Archive -Path $tmpZip -DestinationPath $VaultPath -Force
    Remove-Item $tmpZip -Force
  }
  Write-Host "`n✓ Kasturi Workspace OS ready at: $VaultPath" -ForegroundColor Green
  Write-Host "Next: Open Obsidian -> Open folder as vault -> Trust author and enable plugins." -ForegroundColor Yellow
  return
}

if ([string]::IsNullOrWhiteSpace($VaultPath)) {
  $obsCfg = Join-Path $env:APPDATA "obsidian\obsidian.json"
  $detected = @()
  if (Test-Path $obsCfg) {
    try {
      $cfgObj = Get-Content $obsCfg -Raw | ConvertFrom-Json
      foreach ($prop in $cfgObj.vaults.PSObject.Properties) {
        $vp = $prop.Value.path
        if ($vp -and (Test-Path $vp)) { $detected += $vp }
      }
    } catch {}
  }
  if ($detected.Count -gt 0) {
    Write-Host "`nDetected local Obsidian vaults:" -ForegroundColor White
    for ($i = 0; $i -lt $detected.Count; $i++) {
      Write-Host ("  [{0}] {1}" -f ($i + 1), $detected[$i])
    }
    Write-Host "  [0] Enter custom path"
    $vc = Read-Host ("Select vault number [1-{0}] or 0 (default 1)" -f $detected.Count)
    if ([string]::IsNullOrWhiteSpace($vc)) { $vc = "1" }
    $idx = 0
    if ([int]::TryParse($vc, [ref]$idx) -and $idx -ge 1 -and $idx -le $detected.Count) {
      $VaultPath = $detected[$idx - 1]
    }
  }
  if ([string]::IsNullOrWhiteSpace($VaultPath)) {
    $VaultPath = Read-Host "Enter full path to your Obsidian vault"
  }
}

if (-not (Test-Path $VaultPath)) { throw "Vault directory does not exist: $VaultPath" }

$ObsDir = Join-Path $VaultPath ".obsidian"
$ThemeDir = Join-Path $ObsDir "themes\Kasturi"
New-Item -ItemType Directory -Force -Path $ThemeDir | Out-Null

Write-Host "▸ Installing Kasturi theme..." -ForegroundColor Magenta
Fetch-Asset -Url "$RawTheme/manifest.json" -Dest (Join-Path $ThemeDir "manifest.json")
Fetch-Asset -Url "$RawTheme/theme.css" -Dest (Join-Path $ThemeDir "theme.css")
Write-Host "✓ Installed Kasturi theme." -ForegroundColor Green

$appPath = Join-Path $ObsDir "appearance.json"
$appJson = [pscustomobject]@{}
if (Test-Path $appPath) {
  Copy-Item $appPath "$appPath.kasturi.bak" -Force
  try {
    $parsed = Get-Content $appPath -Raw | ConvertFrom-Json
    if ($parsed) { $appJson = $parsed }
  } catch {
    $appJson = [pscustomobject]@{}
  }
}
if (-not $appJson.PSObject.Properties["theme"]) {
  $appJson | Add-Member -NotePropertyName "theme" -NotePropertyValue "obsidian" -Force
}
$appJson | Add-Member -NotePropertyName "cssTheme" -NotePropertyValue "Kasturi" -Force
$appJson | Add-Member -NotePropertyName "accentColor" -NotePropertyValue "#f5e0dc" -Force

if ($Mode -eq "recommended") {
  $PluginDir = Join-Path $ObsDir "plugins\kasturi-pdf-studio"
  $SnipDir = Join-Path $ObsDir "snippets"
  $StyleCfg = Join-Path $ObsDir "plugins\obsidian-style-settings\data.json"
  New-Item -ItemType Directory -Force -Path $PluginDir, $SnipDir, (Split-Path -Parent $StyleCfg) | Out-Null

  Write-Host "▸ Installing Kasturi PDF Studio plugin..." -ForegroundColor Magenta
  Fetch-Asset -Url "$RawPlugin/manifest.json" -Dest (Join-Path $PluginDir "manifest.json")
  Fetch-Asset -Url "$RawPlugin/main.js" -Dest (Join-Path $PluginDir "main.js")
  Fetch-Asset -Url "$RawPlugin/styles.css" -Dest (Join-Path $PluginDir "styles.css")

  $cpPath = Join-Path $ObsDir "community-plugins.json"
  $cpArr = @()
  if (Test-Path $cpPath) {
    Copy-Item $cpPath "$cpPath.kasturi.bak" -Force
    try { $cpArr = @(Get-Content $cpPath -Raw | ConvertFrom-Json) } catch { $cpArr = @() }
  }
  if ($cpArr -notcontains "kasturi-pdf-studio") { $cpArr += "kasturi-pdf-studio" }
  $cpArr | ConvertTo-Json | Set-Content -Path $cpPath -Encoding UTF8

  foreach ($s in @("kasturi-multi-column.css", "dev-productivity.css", "erp-dashboard.css", "pdf-viewer-fix.css")) {
    $enc = [uri]::EscapeDataString($s)
    Fetch-Asset -Url "$RawTheme/snippets/$enc" -Dest (Join-Path $SnipDir $s)
  }
  if (-not (Test-Path $StyleCfg)) {
    Fetch-Asset -Url "$RawTheme/config/style-settings.json" -Dest $StyleCfg
  }
  $snips = @()
  if ($appJson.PSObject.Properties["enabledCssSnippets"] -and $appJson.enabledCssSnippets) {
    $snips = @($appJson.enabledCssSnippets)
  }
  foreach ($n in @("kasturi-multi-column", "dev-productivity", "erp-dashboard", "pdf-viewer-fix")) {
    if ($snips -notcontains $n) { $snips += $n }
  }
  $appJson | Add-Member -NotePropertyName "enabledCssSnippets" -NotePropertyValue $snips -Force
}

$appJson | ConvertTo-Json -Depth 5 | Set-Content -Path $appPath -Encoding UTF8
Write-Host "`nKasturi setup complete! Next steps:" -ForegroundColor Green
Write-Host "  1. Reload Obsidian (Ctrl/Cmd+P -> Reload app without saving)." -ForegroundColor White
Write-Host "  2. Confirm Settings -> Appearance uses Kasturi (#f5e0dc) and Community plugins -> Kasturi Research & PDF Studio is enabled." -ForegroundColor Gray
Write-Host "  3. Open the calm Right Sidebar (Reading & Notes / Kasturi Studio / Library) or switch flavors anytime in Style Settings." -ForegroundColor Gray
