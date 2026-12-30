$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$folder = Join-Path $root "assets\clothing"
$dataJs = Join-Path $folder "gallery-data.js"
$dataJson = Join-Path $folder "gallery.json"

if (!(Test-Path -LiteralPath $folder)) {
  New-Item -ItemType Directory -Force -Path $folder | Out-Null
}

# Load existing manifest to preserve titles/tags when possible
$existing = @{}
if (Test-Path -LiteralPath $dataJson) {
  try {
    $old = Get-Content -LiteralPath $dataJson -Raw | ConvertFrom-Json
    foreach ($item in $old) {
      if ($item.src) { $existing[$item.src] = $item }
    }
  } catch {}
}

$allowed = @(".jpg",".jpeg",".png",".webp",".gif",".avif")
$files = Get-ChildItem -LiteralPath $folder -File | Where-Object {
  ($allowed -contains $_.Extension.ToLower()) -and ($_.Name -notmatch '(?i)^home[-_\s]?page')
} | Sort-Object Name

function Nice-Title($name) {
  $base = [System.IO.Path]::GetFileNameWithoutExtension($name)
  $base = $base -replace '^(tshirt|tee|hoodie|set|pants|cap|jacket|shorts|shirt)-',''
  $base = $base -replace '[-_]+',' '
  $words = $base -split '\s+' | Where-Object { $_ -ne '' } | ForEach-Object {
    if ($_.Length -gt 0) { $_.Substring(0,1).ToUpper() + $_.Substring(1).ToLower() } else { $_ }
  }
  return ($words -join ' ').Trim()
}

function Infer-Category($name) {
  $n = $name.ToLower()
  if ($n -match '^(tshirt|tee|shirt)-' -or $n -match 'tshirt|tee') { return 'tshirt' }
  if ($n -match '^hoodie-' -or $n -match 'hoodie') { return 'hoodie' }
  if ($n -match '^set-' -or $n -match 'set') { return 'set' }
  if ($n -match '^pants-' -or $n -match 'pants|trouser') { return 'pants' }
  if ($n -match '^cap-' -or $n -match 'cap|hat') { return 'cap' }
  if ($n -match '^jacket-' -or $n -match 'jacket') { return 'jacket' }
  if ($n -match '^shorts-' -or $n -match 'shorts') { return 'shorts' }
  return 'clothing'
}

function Default-Tag($category) {
  switch ($category) {
    'tshirt' { return 'Tee' }
    'hoodie' { return 'Hoodie' }
    'set' { return 'Set' }
    'pants' { return 'Pants' }
    'cap' { return 'Cap' }
    'jacket' { return 'Jacket' }
    'shorts' { return 'Shorts' }
    default { return 'New' }
  }
}

$items = @()
foreach ($f in $files) {
  $src = "assets/clothing/" + $f.Name
  $category = Infer-Category $f.Name
  $title = Nice-Title $f.Name
  $tag = Default-Tag $category

  if ($existing.ContainsKey($src)) {
    $prev = $existing[$src]
    if ($prev.title) { $title = [string]$prev.title }
    if ($prev.category) { $category = [string]$prev.category }
    if ($prev.tag) { $tag = [string]$prev.tag }
  } else {
    if ([string]::IsNullOrWhiteSpace($title)) { $title = [System.IO.Path]::GetFileNameWithoutExtension($f.Name) }
  }

  $item = [ordered]@{
    src = $src
    title = $title
    category = $category
    tag = $tag
  }
  if ($existing.ContainsKey($src)) {
    $prev = $existing[$src]
    if ($prev.PSObject.Properties['customSrc'] -and $prev.customSrc) { $item['customSrc'] = [string]$prev.customSrc }
    if ($prev.PSObject.Properties['swatch'] -and $prev.swatch) { $item['swatch'] = [string]$prev.swatch }
    if ($prev.PSObject.Properties['sizes'] -and $prev.sizes) { $item['sizes'] = @($prev.sizes) }
    if ($prev.PSObject.Properties['price'] -and $null -ne $prev.price) { $item['price'] = [string]$prev.price }
    if ($prev.PSObject.Properties['customPrice'] -and $null -ne $prev.customPrice) { $item['customPrice'] = [string]$prev.customPrice }
  }
  $items += $item
}

$json = $items | ConvertTo-Json -Depth 5
if ($items.Count -eq 1) { $json = "[$json]" }
if ($items.Count -eq 0) { $json = "[]" }

$js = "window.GUUF_GALLERY = " + $json + ";" + [Environment]::NewLine
[System.IO.File]::WriteAllText($dataJson, $json + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($dataJs, $js, [System.Text.UTF8Encoding]::new($false))

# --- Waitlist ---
$waitlistFolder = Join-Path $folder "waitlist"
$waitlistJs = Join-Path $waitlistFolder "waitlist-data.js"
$waitlistJson = Join-Path $waitlistFolder "waitlist.json"
if (!(Test-Path -LiteralPath $waitlistFolder)) { New-Item -ItemType Directory -Force -Path $waitlistFolder | Out-Null }
$existingW = @{}
if (Test-Path -LiteralPath $waitlistJson) {
  try { $oldW = Get-Content -LiteralPath $waitlistJson -Raw | ConvertFrom-Json; foreach ($item in $oldW) { if ($item.src) { $existingW[$item.src] = $item } } } catch {}
}
$wfiles = Get-ChildItem -LiteralPath $waitlistFolder -File | Where-Object { $allowed -contains $_.Extension.ToLower() } | Sort-Object Name
$witems = @()
foreach ($f in $wfiles) {
  $src = "assets/clothing/waitlist/" + $f.Name
  $base = [System.IO.Path]::GetFileNameWithoutExtension($f.Name)
  $title = ($base -replace '[-_]+',' ')
  $title = (($title -split '\s+' | Where-Object { $_ -ne '' } | ForEach-Object { $_.Substring(0,1).ToUpper() + $_.Substring(1).ToLower() }) -join ' ').Trim()
  if ($title -notmatch '(?i)guuf') { $title = "GUUF " + $title }
  $tag = "Coming soon"
  if ($existingW.ContainsKey($src)) {
    $prev = $existingW[$src]
    if ($prev.title) { $title = [string]$prev.title }
    if ($prev.tag) { $tag = [string]$prev.tag }
  }
  $witem = [ordered]@{ src = $src; title = $title; tag = $tag }
  if ($existingW.ContainsKey($src)) {
    $prev = $existingW[$src]
    if ($prev.PSObject.Properties['customSrc'] -and $prev.customSrc) { $witem['customSrc'] = [string]$prev.customSrc }
    if ($prev.PSObject.Properties['sizes'] -and $prev.sizes) { $witem['sizes'] = @($prev.sizes) }
    if ($prev.PSObject.Properties['price'] -and $null -ne $prev.price) { $witem['price'] = [string]$prev.price }
    if ($prev.PSObject.Properties['customPrice'] -and $null -ne $prev.customPrice) { $witem['customPrice'] = [string]$prev.customPrice }
  }
  $witems += $witem
}
$wjson = $witems | ConvertTo-Json -Depth 5
if ($witems.Count -eq 1) { $wjson = "[$wjson]" }
if ($witems.Count -eq 0) { $wjson = "[]" }
$wjs = "window.GUUF_WAITLIST = " + $wjson + ";" + [Environment]::NewLine
[System.IO.File]::WriteAllText($waitlistJson, $wjson + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($waitlistJs, $wjs, [System.Text.UTF8Encoding]::new($false))

# --- Velcro ---
$velcroFolder = Join-Path $folder "Velcro"
$velcroJs = Join-Path $velcroFolder "velcro-data.js"
$velcroJson = Join-Path $velcroFolder "velcro.json"
if (Test-Path -LiteralPath $velcroFolder) {
  $existingV = @{}
  if (Test-Path -LiteralPath $velcroJson) {
    try { $oldV = Get-Content -LiteralPath $velcroJson -Raw | ConvertFrom-Json; foreach ($item in $oldV) { if ($item.src) { $existingV[$item.src] = $item } } } catch {}
  }
  $vfiles = Get-ChildItem -LiteralPath $velcroFolder -File | Where-Object { $allowed -contains $_.Extension.ToLower() } | Sort-Object Name
  $vitems = @()
  foreach ($f in $vfiles) {
    $src = "assets/clothing/Velcro/" + $f.Name
    $base = [System.IO.Path]::GetFileNameWithoutExtension($f.Name)
    $color = ($base -replace '[-_]+',' ').Trim()
    $title = if ($color -match '(?i)guuf') { $color } else { "GUUF Velcro " + $color }
    $tag = "Velcro Drop"
    $swatch = ""
    $sizes = @("S","M","L","XL")
    $price = "GHS 120"
    $customPrice = "GHS 140"
    if ($existingV.ContainsKey($src)) {
      $prev = $existingV[$src]
      if ($prev.title) { $title = [string]$prev.title }
      if ($prev.tag) { $tag = [string]$prev.tag }
      if ($prev.PSObject.Properties['swatch'] -and $prev.swatch) { $swatch = [string]$prev.swatch }
      if ($prev.PSObject.Properties['sizes'] -and $prev.sizes) { $sizes = @($prev.sizes) }
      if ($prev.PSObject.Properties['price'] -and $null -ne $prev.price) { $price = [string]$prev.price }
      if ($prev.PSObject.Properties['customPrice'] -and $null -ne $prev.customPrice) { $customPrice = [string]$prev.customPrice }
    }
    $vitem = [ordered]@{
      src = $src
      customSrc = $src
      title = $title
      color = $color
      category = "velcro"
      tag = $tag
      swatch = $swatch
      sizes = $sizes
      price = $price
      customPrice = $customPrice
    }
    $vitems += $vitem
  }
  $vjson = $vitems | ConvertTo-Json -Depth 5
  if ($vitems.Count -eq 1) { $vjson = "[$vjson]" }
  if ($vitems.Count -eq 0) { $vjson = "[]" }
  $vjs = "window.GUUF_VELCRO = " + $vjson + ";" + [Environment]::NewLine
  [System.IO.File]::WriteAllText($velcroJson, $vjson + [Environment]::NewLine, [System.Text.UTF8Encoding]::new($false))
  [System.IO.File]::WriteAllText($velcroJs, $vjs, [System.Text.UTF8Encoding]::new($false))
  Write-Host "Updated Velcro with $($vitems.Count) item(s)."
}

Write-Host "Updated gallery with $($items.Count) item(s)."
Write-Host "Updated waitlist with $($witems.Count) item(s)."
Write-Host "- $dataJson"
Write-Host "- $dataJs"
Write-Host "- $waitlistJson"
Write-Host "- $waitlistJs"
