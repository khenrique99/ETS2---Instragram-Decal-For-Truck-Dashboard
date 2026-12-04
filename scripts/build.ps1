<#
.SYNOPSIS
    Regenera o gerador.html e monta o zip da release em dist\ (um unico zip, no padrao de releases do site).
.DESCRIPTION
    Precisa do Node no PATH. Nao roda os testes: eles dependem do pack do Tonho Nunes, que nao esta no repositorio
    (CLAUDE.md, secao 2.2); rode-os antes de publicar.
    Uso:  powershell -ExecutionPolicy Bypass -File scripts\build.ps1 [-GameTag ETS2-1.62.x]
    GameTag vai no nome do arquivo: a versao do jogo em que a release foi testada (major.minor + ".x").
    Zip: InstagramDecal-v<versao>-<GameTag>-plugins.zip, com a versao lida de VERSION (X.Y.Z ou X.Y.Z-experimental).
    O zip leva so o que o gerador usa: gerador.html, trucks\index.json, trucks\<id>\truck.json, tools\serve.js,
    README.md e CREDITS.md. Nunca packs, interiores extraidos nem arquivos do jogo.
#>
param([string]$GameTag = 'ETS2-1.62.x')

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node nao encontrado no PATH.' }

# Versao: VERSION (uma linha) e a fonte; o package_version do mod (tools/core_model.js) precisa ter o mesmo major.minor.
$version = (Get-Content (Join-Path $root 'VERSION') -Raw).Trim()
if ($version -notmatch '^(\d+)\.(\d+)\.\d+(-experimental)?$') { throw "VERSION fora do padrao X.Y.Z ou X.Y.Z-experimental: '$version'" }
$majorMinor = "$($Matches[1]).$($Matches[2])"
if ($GameTag -notmatch '^ETS2-\d+\.\d+\.x$') { throw "GameTag fora do padrao (esperado ETS2-<major>.<minor>.x, ex.: ETS2-1.62.x): $GameTag" }

$core = Get-Content (Join-Path $root 'tools\core_model.js') -Raw
$pkgVersions = [regex]::Matches($core, 'package_version:\s*"([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
if (-not $pkgVersions) { throw 'package_version nao encontrado em tools\core_model.js.' }
foreach ($v in $pkgVersions) {
    if ($v -ne $majorMinor) { throw "package_version '$v' (tools\core_model.js) difere do major.minor de VERSION ($majorMinor)." }
}

node tools\build_gerador.js | Out-Host
if ($LASTEXITCODE) { throw 'Falha ao gerar o gerador.html' }

$files = @('gerador.html', 'trucks\index.json', 'tools\serve.js', 'README.md', 'CREDITS.md')
$files += Get-ChildItem (Join-Path $root 'trucks') -Directory | ForEach-Object {
    $truck = Join-Path $_.FullName 'truck.json'
    if (Test-Path $truck) { "trucks\$($_.Name)\truck.json" }
}
foreach ($f in $files) { if (-not (Test-Path (Join-Path $root $f))) { throw "Arquivo da release nao encontrado: $f" } }

# dist\ e local e ignorado pelo Git (guarda backups e mods de teste): remove so os .zip antigos, para sobrar um unico.
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
Get-ChildItem $dist -Filter *.zip | Remove-Item -Force

# Entradas com "/" (o Compress-Archive do PowerShell 5.1 grava "\" e quebra em outros sistemas).
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$zipPath = Join-Path $dist "InstagramDecal-v$version-$GameTag-plugins.zip"
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, 'Create')
try {
    foreach ($f in $files) {
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, (Join-Path $root $f), ($f -replace '\\', '/'), 'Optimal')
    }
} finally { $zip.Dispose() }

Write-Host "Release em $dist :"
Get-ChildItem $dist -Filter *.zip | ForEach-Object { Write-Host ("  {0,-52} {1,10:N0} bytes" -f $_.Name, $_.Length) }
