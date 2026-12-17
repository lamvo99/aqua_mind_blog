Add-Type -AssemblyName System.Drawing
$root = "F:\AquaMind\aqua_mind_blog"
$manifest = Get-Content "$root\reports\alt-manifest\manifest.json" -Raw | ConvertFrom-Json
$thumbDir = "$root\reports\alt-manifest\thumbs"
$sheetDir = "$root\reports\alt-manifest\sheets"
New-Item -ItemType Directory -Force -Path $thumbDir, $sheetDir | Out-Null
$ua = @{ 'User-Agent' = 'Mozilla/5.0' }
foreach ($it in $manifest) {
  $out = Join-Path $thumbDir ("{0}.jpg" -f $it.index)
  if (Test-Path $out) { continue }
  $ref = $it.assetRef -replace '^image-', ''
  $name = $ref -replace '-(\d+x\d+)-(png|jpg|jpeg|webp)$', '-$1.$2'
  $url = "https://cdn.sanity.io/images/zeohjejw/production/${name}?w=520&fm=jpg&q=72"
  try {
    Invoke-WebRequest -Uri $url -OutFile $out -Headers $ua -UseBasicParsing -TimeoutSec 60 | Out-Null
  } catch {
    Write-Output "FAIL $($it.index) $($_.Exception.Message)"
  }
}
Write-Output "downloaded $(Get-ChildItem $thumbDir -Filter *.jpg | Measure-Object | Select-Object -ExpandProperty Count)"
$cols = 3; $rows = 3; $perSheet = 9
$tw = 560; $th = 390; $labelH = 34
$sheetIndex = 0
for ($start = 0; $start -lt $manifest.Count; $start += $perSheet) {
  $sheetIndex++
  $bmp = New-Object System.Drawing.Bitmap ($cols*$tw), ($rows*$th)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::FromArgb(20,20,20))
  $font = New-Object System.Drawing.Font('Arial', 11, [System.Drawing.FontStyle]::Bold)
  $brush = [System.Drawing.Brushes]::White
  for ($k = 0; $k -lt $perSheet; $k++) {
    $idx = $start + $k
    if ($idx -ge $manifest.Count) { break }
    $it = $manifest[$idx]
    $cx = ($k % $cols) * $tw
    $cy = [Math]::Floor($k / $cols) * $th
    $label = "{0} | {1}" -f $it.index, $it.slug
    if ($label.Length -gt 48) { $label = $label.Substring(0,48) }
    $g.DrawString($label, $font, $brush, $cx + 4, $cy + 6)
    $imgPath = Join-Path $thumbDir ("{0}.jpg" -f $it.index)
    if (Test-Path $imgPath) {
      $img = [System.Drawing.Image]::FromFile($imgPath)
      $maxW = $tw - 8; $maxH = $th - $labelH - 8
      $scale = [Math]::Min($maxW / $img.Width, $maxH / $img.Height)
      $w = [int]($img.Width * $scale); $h = [int]($img.Height * $scale)
      $x = $cx + [int](($tw - $w) / 2); $y = $cy + $labelH + [int](($maxH - $h) / 2)
      $g.DrawImage($img, $x, $y, $w, $h)
      $img.Dispose()
    }
  }
  $g.Dispose()
  $bmp.Save((Join-Path $sheetDir ("sheet-{0}.jpg" -f $sheetIndex)), [System.Drawing.Imaging.ImageFormat]::Jpeg)
  $bmp.Dispose()
}
Write-Output "sheets $(Get-ChildItem $sheetDir -Filter *.jpg | Measure-Object | Select-Object -ExpandProperty Count)"
