<#
.SYNOPSIS
  Promove a branch dev para a main SEM levar os arquivos do Claude.

.DESCRIPTION
  CLAUDE.md e a pasta .claude/ existem somente na dev. Este script faz o merge
  dev -> main, remove esses arquivos do resultado e cria o commit de merge.
  Com -Version cria a tag v<versao>+ets2.<jogo> (padrao de releases do Kelvin, skill release-standard; jogo = major.minor.x;
  sem tag simples vX.Y.Z). Experimental (X.Y.Z-experimental) nao passa pela main: sai da dev com scripts/publish-release.ps1 -Branch dev.

  Diferencas em relacao ao script do Airbrake Audio:
   - se so houver conflito nos arquivos do Claude (modify/delete, comum quando o CLAUDE.md mudou na dev),
     resolve sozinho removendo-os; qualquer outro conflito aborta o merge e deixa tudo como estava;
   - valida o formato de -Version e -Game;
   - se nao houver nada novo na dev, avisa e nao cria commit vazio.

.EXAMPLE
  ./scripts/promote-to-main.ps1                                  # so promove (sem tag)
  ./scripts/promote-to-main.ps1 -Version 1.0.1 -Game 1.62.x        # promove e cria a tag v1.0.1+ets2.1.62.x
  ./scripts/promote-to-main.ps1 -Version 1.0.1 -Game 1.62.x -Push # tambem envia main e a tag
#>
param(
    [string]$Version,
    [string]$Game,
    [switch]$Push
)

$ErrorActionPreference = 'Stop'
if ($Version -and -not $Game) { throw 'Informe -Game (versao do jogo, ex.: 1.62.x) junto com -Version.' }
if ($Game -and -not $Version) { throw 'Informe -Version junto com -Game.' }
if ($Version -and $Version -notmatch '^\d+\.\d+\.\d+$') { throw "Versao invalida: '$Version' (use X.Y.Z sem sufixo; experimental nao passa pela main)." }
if ($Game -and $Game -notmatch '^\d+\.\d+\.x$') { throw "Versao do jogo invalida: '$Game' (use major.minor.x, ex.: 1.62.x)." }
$ClaudePaths = @('CLAUDE.md', '.claude')

function Invoke-Git {
    git @args
    if ($LASTEXITCODE -ne 0) { throw "git $($args -join ' ') falhou" }
}

function Test-ClaudePath([string]$path) {
    foreach ($c in $ClaudePaths) { if ($path -eq $c -or $path -like "$c/*") { return $true } }
    return $false
}

if (git status --porcelain) { throw 'Working tree com alteracoes. Commit ou stash antes.' }

Invoke-Git fetch origin
Invoke-Git checkout main
Invoke-Git pull --ff-only origin main

$tagName = if ($Version) { "v$Version+ets2.$Game" }
if ($tagName -and (git tag --list $tagName)) { Invoke-Git checkout dev; throw "A tag $tagName ja existe." }

git merge --no-ff --no-commit origin/dev
$mergeCode = $LASTEXITCODE
$merging = [bool](git rev-parse -q --verify MERGE_HEAD)

if ($mergeCode -ne 0) {
    # So aceita conflitos em arquivos do Claude (existem apenas na dev): resolve removendo-os.
    $unmerged = @(git diff --name-only --diff-filter=U)
    $others = @($unmerged | Where-Object { -not (Test-ClaudePath $_) })
    if ($unmerged.Count -eq 0 -or $others.Count -gt 0) {
        git merge --abort
        git checkout dev
        Write-Warning ("Conflitos fora dos arquivos do Claude: " + ($others -join ', ') + ". Merge abortado; resolva na dev e tente de novo.")
        exit 1
    }
    Write-Host ("Conflito so em arquivos do Claude (" + ($unmerged -join ', ') + "): resolvido removendo-os da main.")
}

if (-not $merging) {
    Write-Host 'A main ja contem tudo da dev (nada para promover).'
    if ($Version) { Invoke-Git tag -a $tagName -m $tagName; Write-Host "Tag $tagName criada no commit atual da main." }
} else {
    foreach ($p in $ClaudePaths) {
        git rm -r -q --cached --ignore-unmatch -- $p 2>$null
        if (Test-Path $p) { Remove-Item -Recurse -Force $p }
    }
    $msg = if ($Version) { "chore(release): $tagName" } else { 'chore: merge dev into main' }
    $msg += "`n`nCo-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
    Invoke-Git commit -m $msg
    if ($Version) { Invoke-Git tag -a $tagName -m $tagName }
}

if ($Push) {
    Invoke-Git push origin main
    if ($Version) { Invoke-Git push origin $tagName }
}

Invoke-Git checkout dev
Write-Host 'main atualizada (sem arquivos do Claude). Voltou para a dev.'
if ($Version -and -not $Push) { Write-Host "Tag $tagName criada localmente. Envie com: git push origin main $tagName" }
