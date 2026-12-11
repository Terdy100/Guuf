# Watches assets/clothing (and waitlist) and auto-updates gallery data when images are added/removed/renamed.
# Leave this window open while you add images.

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$updater = Join-Path $root "update-gallery.ps1"
$watchPath = Join-Path $root "assets\clothing"

if (!(Test-Path -LiteralPath $watchPath)) { New-Item -ItemType Directory -Force -Path $watchPath | Out-Null }

function Invoke-GalleryUpdate([string]$reason) {
  try {
    & powershell -ExecutionPolicy Bypass -File $script:updaterPath 2>&1 | Out-Null
    Write-Host ("[" + (Get-Date -Format "HH:mm:ss") + "] Gallery updated ($reason).") -ForegroundColor Green
  } catch {
    Write-Host ("[" + (Get-Date -Format "HH:mm:ss") + "] Update failed: " + $_.Exception.Message) -ForegroundColor Red
  }
}

$script:updaterPath = $updater
$script:lastRun = [DateTime]::MinValue

Write-Host "GUUF gallery watcher running" -ForegroundColor Cyan
Write-Host "Watching: $watchPath"
Write-Host "Drop images into assets\clothing or assets\clothing\waitlist."
Write-Host "Leave this window open. Press Ctrl+C to stop."
Write-Host ""

# Initial update
Invoke-GalleryUpdate "startup"

$fsw = New-Object System.IO.FileSystemWatcher
$fsw.Path = $watchPath
$fsw.IncludeSubdirectories = $true
$fsw.EnableRaisingEvents = $true
$fsw.NotifyFilter = [System.IO.NotifyFilters]'FileName, DirectoryName, LastWrite, CreationTime, Size'

$allowed = @(".jpg",".jpeg",".png",".webp",".gif",".avif")

$action = {
  $name = $Event.SourceEventArgs.Name
  if (-not $name) { return }
  $ext = [System.IO.Path]::GetExtension($name).ToLower()
  $allowedExt = @(".jpg",".jpeg",".png",".webp",".gif",".avif")
  if ($allowedExt -notcontains $ext) { return }

  $now = Get-Date
  $last = $global:GUUF_LAST_GALLERY_UPDATE
  if ($last -and (($now - $last).TotalMilliseconds -lt 1200)) { return }
  $global:GUUF_LAST_GALLERY_UPDATE = $now

  Start-Sleep -Milliseconds 700
  $updaterPath = $Event.MessageData
  try {
    & powershell -ExecutionPolicy Bypass -File $updaterPath 2>&1 | Out-Null
    Write-Host ("[" + (Get-Date -Format "HH:mm:ss") + "] Change detected ($name). Gallery updated.") -ForegroundColor Green
  } catch {
    Write-Host ("[" + (Get-Date -Format "HH:mm:ss") + "] Update failed: " + $_.Exception.Message) -ForegroundColor Red
  }
}

$handlers = @()
$handlers += Register-ObjectEvent $fsw Created -Action $action -MessageData $updater
$handlers += Register-ObjectEvent $fsw Deleted -Action $action -MessageData $updater
$handlers += Register-ObjectEvent $fsw Renamed -Action $action -MessageData $updater
$handlers += Register-ObjectEvent $fsw Changed -Action $action -MessageData $updater

try {
  while ($true) { Wait-Event -Timeout 1 | Out-Null }
} finally {
  foreach ($h in $handlers) { try { Unregister-Event -SourceIdentifier $h.Name -ErrorAction SilentlyContinue } catch {} }
  $fsw.EnableRaisingEvents = $false
  $fsw.Dispose()
}
