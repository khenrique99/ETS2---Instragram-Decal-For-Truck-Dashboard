param([string]$Handle = 'khenrique99', [string]$Out = 'sticker.png', [string]$Dark = '0', [string]$Icon = '1')
Add-Type -AssemblyName System.Drawing
$W = 1024; $H = 256
$bmp = New-Object System.Drawing.Bitmap $W, $H, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'; $g.Clear([System.Drawing.Color]::Transparent)

function New-IgBrush($x0, $y0, $x1, $y1) {
  $b = New-Object System.Drawing.Drawing2D.LinearGradientBrush ([System.Drawing.PointF]::new($x0, $y0)), ([System.Drawing.PointF]::new($x1, $y1)), ([System.Drawing.Color]::Orange), ([System.Drawing.Color]::Purple)
  $cb = New-Object System.Drawing.Drawing2D.ColorBlend 5
  $cb.Colors = @([System.Drawing.ColorTranslator]::FromHtml('#feda75'), [System.Drawing.ColorTranslator]::FromHtml('#fa7e1e'), [System.Drawing.ColorTranslator]::FromHtml('#d62976'), [System.Drawing.ColorTranslator]::FromHtml('#962fbf'), [System.Drawing.ColorTranslator]::FromHtml('#4f5bd5'))
  $cb.Positions = @(0.0, 0.25, 0.5, 0.75, 1.0)
  $b.InterpolationColors = $cb
  return $b
}
function New-RoundRect($x, $y, $w, $h, $r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = 2 * $r
  $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure(); return $p
}

if ($Dark -eq '1') {
  $bg = New-RoundRect 6 6 ($W - 12) ($H - 12) 40
  $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(235, 12, 12, 14))), $bg)
  $pen0 = New-Object System.Drawing.Pen (New-IgBrush 0 $H $W 0), 4
  $g.DrawPath($pen0, $bg)
}
$tx = 44
if ($Icon -eq '1') {
  $s = 168; $lx = 44; $ly = ($H - $s) / 2
  $br = New-IgBrush $lx ($ly + $s) ($lx + $s) $ly
  $pen = New-Object System.Drawing.Pen $br, 16
  $g.DrawPath($pen, (New-RoundRect $lx $ly $s $s 48))
  $g.DrawEllipse($pen, ($lx + $s / 2 - 40), ($ly + $s / 2 - 40), 80, 80)
  $g.FillEllipse($br, ($lx + $s * 0.78 - 10), ($ly + $s * 0.22 - 10), 20, 20)
  $tx = $lx + $s + 40
}
$text = '@' + $Handle; $maxW = $W - $tx - 40
$size = 120
do {
  $font = New-Object System.Drawing.Font 'Segoe UI', $size, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
  $sz = $g.MeasureString($text, $font)
  if ($sz.Width -gt $maxW) { $size -= 4 }
} while ($sz.Width -gt $maxW -and $size -gt 12)
$y = ($H - $sz.Height) / 2
$g.DrawString($text, $font, [System.Drawing.Brushes]::White, [single]$tx, [single]$y)
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output "ok $Out"
