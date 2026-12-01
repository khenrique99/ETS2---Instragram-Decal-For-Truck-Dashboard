# Engenharia

Como o projeto é organizado, como decidimos o que está "pronto" e como uma mudança vai da `dev` até uma release (tag).
Complementa o [`README.md`](../README.md) (uso).

## Princípios

1. **Verdade de campo antes de suposição.** Todo formato binário (PMG, PMD, tobj, DDS) foi conferido contra arquivos reais do pack,
   e a geometria foi medida no modelo, não estimada. Ao tocar em qualquer um deles, a mudança só entra se o teste contra o arquivo real continuar passando.
2. **Núcleo puro, interface fina.** A lógica (geometria, escritores, ZIP) não depende de DOM e roda igual no navegador e no Node; é isso que permite testar.
3. **Autocontido e offline.** O `gerador.html` não faz chamadas de rede e não tem dependências. Isso é um requisito, não um acaso (ver [`SECURITY.md`](../SECURITY.md)).
4. **Gerado ≠ fonte.** O núcleo no HTML é gerado; a fonte é `tools/core_model.js` + `tools/patch2.json`. Nunca editar o bloco entre `/*MODEL_BEGIN*/` e `/*MODEL_END*/` à mão.
5. **Dizer o que não foi verificado.** O que só o jogo confirma é registrado como risco, não como fato.

## Arquitetura

```
tools/core_model.js ─┐
tools/patch2.json ───┼─► tools/build_gerador.js ─► gerador.html ─► pack FH5 selecionado
núcleo (DDS, ZIP) ───┘                                             └─► mod fixo .scs
```

| Camada | Arquivos | Regra |
|---|---|---|
| Núcleo (sem DOM) | `core_model.js`, trecho `<script id="core">` do HTML | Imagem, malha, leitura HashFS e integração PMG/PMD. |
| Interface | `<script>` final do `gerador.html` | Lê controles e pack local, chama o núcleo e salva o SCS final. |
| Ferramentas de desenvolvimento | `tools/*.js` | Podem usar `fs` e ler o pack; **não** vão para o navegador. |
| Montagem alternativa | `tools/build_fixed_interior.ps1` | Fluxo por PowerShell; o painel HTML faz a integração final diretamente. |
| Dados medidos | `tools/patch2.json` | Pontos no referencial `steering_w` e transformação `set_dashbrd`; gerado por `make_patch2.js`, não editar à mão. |

## Fluxo de branches e releases

Mesmo padrão dos projetos irmãos (`ETS2---Airbrake-Audio`, `ETS2---Trailer-Control`). **Não existe branch `release`**: a release é uma **tag** (e a *release* do GitHub).

| Branch | Uso | Regras |
|---|---|---|
| `main` | Estável; só recebe promoções da `dev`. | Sem arquivos de contexto/configuração locais (só existem na `dev`). Nunca commit direto, nunca `push --force`. |
| `dev` | Integração; onde ficam os arquivos de contexto/configuração locais. | Todo trabalho parte daqui. Nunca `push --force`. |
| `feature/<nome>` · `fix/<nome>` | Trabalho novo · correção. | Saem da `dev` e voltam por PR para a `dev`. |

**Release = tag `v<versão do gerador>+ets2.<versão do jogo>`** (ex.: `v0.3.0+ets2.1.62`), criada na `main` após a promoção `dev → main`.
Betas levam sufixo (`v0.3.0-beta+ets2.1.62`), ficam na `dev` e saem como *pre-release* no GitHub.

```
feature/x ─► dev ──(promoção sem arquivos locais)──► main ──► tag vX.Y.Z+ets2.A.B ──► release do GitHub
```

Só se promove e se cria tag de algo **testado dentro do jogo** (roteiro: [`TESTE-NO-JOGO.md`](TESTE-NO-JOGO.md)). Enquanto nada foi testado, `main` fica parada e não há tag.

**Promoção:** `./scripts/promote-to-main.ps1 -Version X.Y.Z -Game A.B` (com `-Push` para enviar `main` e a tag). O script faz o merge `dev → main`, descarta os arquivos locais que só existem na `dev`, cria o commit `chore(release): vX.Y.Z+ets2.A.B` e a tag anotada; se houver conflito em qualquer outro arquivo, aborta e deixa tudo como estava. Sem `-Version`, só promove (sem tag).

## Definição de pronto

Uma mudança está pronta quando:

- [ ] `node tools/build_gerador.js` foi rodado se `core_model.js`, `patch2.json` ou o núcleo mudaram.
- [ ] `node tools/test_pmgwrite.js` e `node tools/test_mod.js` terminam sem falhas (comandos em [Como rodar os testes](#como-rodar-os-testes)).
- [ ] O HTML abre sem erros, lê o pack selecionado e **Gerar mod fixo** produz um SCS com `24_gt.pmg/.pmd` integrado e sem definição de acessório.
- [ ] Se a geometria ou a posição mudou: render de conferência (`tools/render.js`) revisado visualmente.
- [ ] Docs atualizados (`README.md` se mudou o uso; `docs/` se mudou um fato técnico).
- [ ] Sem arquivos de terceiros, fotos pessoais ou segredos no commit (`git status` revisado).

## Versionamento

- O arquivo-base usa `package_version` `0.3`; o mod fixo final usa `0.1` em `buildFixedModFiles`. Atualizar ambos quando o formato correspondente mudar.
- [`CHANGELOG.md`](../CHANGELOG.md) (Keep a Changelog, pt-BR/en): toda mudança entra em `Unreleased` no PR para a `dev`; na promoção vira `[X.Y.Z]`.
- Notas da release em pt-BR e inglês (compatibilidade com a versão do ETS2 e do pack, instalação, arquivos, novidades), em `docs/release-notes-X.Y.Z.md`.
- Dívida: hoje a versão está escrita no meio do texto do manifesto; extrair para uma constante única.

## Testes: o que existe e o que falta

| Nível | Existe | Cobre |
|---|---|---|
| Fidelidade de formato | `test_pmgwrite.js` | Escritor reproduz `a.pmg`/`a.pmd` reais byte a byte (exceto 3 campos de raio de visibilidade). |
| Ponta a ponta | `test_mod.js` | Arquivo-base: modelo relido, vértices sobre a superfície real, convenção de faces/UV, variações dos controles, `.scs` válido. |
| Geração no navegador | Gerador HTML + pack FH5 selecionado | Modelo do pack com a malha incorporada em `part_24`, PMD atualizado e sem definição de acessório. |
| Visual | `render.js` | Conferência humana da posição e da aparência. |
| **No jogo (manual)** | Usuário confirmou | Patch fixo atrás da coluna; a saída direta do HTML ainda precisa ser testada no jogo. |
| **No jogo (automático)** | **não existe** | O jogo e a câmera real não são automatizados pelos testes locais. |

Todo bug corrigido ganha um teste que o reproduz. Os testes dependem do pack (não está no repositório): rodam na máquina do desenvolvedor.

## Como rodar os testes

Os testes leem o interior `24_gt` (2026 Facelift robust/dynamic/progressive) de **dentro do pack do Tonho Nunes** (`Pack Acessorios dos Volvo_FH5.scs`, formato HashFS v1), que **não** está no repositório.

```powershell
# 1) extrair os arquivos de teste do pack pelo caminho
node tools/getfile.js <pack.scs> vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmg  <24_gt.pmg>
node tools/getfile.js <pack.scs> vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmd  <24_gt.pmd>
node tools/getfile.js <pack.scs> vehicle/truck/scania_2016_tcd/acessorios/parabrisa/a.pmg <a.pmg>   # modelo real de referência
node tools/getfile.js <pack.scs> vehicle/truck/scania_2016_tcd/acessorios/parabrisa/a.pmd <a.pmd>

# 2) testes
node tools/test_pmgwrite.js <a.pmg> <a.pmd>                                   # o escritor reproduz o modelo real byte a byte
node tools/test_mod.js <24_gt.pmg> <24_gt.pmd> <a.pmg> <a.pmd> <saida.scs>  # ponta a ponta; deve terminar em "TUDO OK"
```

- Regenerar o mapa de projeção (só se mudar a câmera ou a área): `node tools/make_patch2.js <24_gt.pmg> <24_gt.pmd> tools/patch2.json` (≈ 80 s) e depois `node tools/build_gerador.js`.
- Render de conferência: `STK_MODEL="<x.pmg>|<x.pmd>" node tools/render.js <pack> <24_gt.pmg> <24_gt.pmd> tools/sticker_b.png saida.png zoom|driver|close|wide --noplate`.
- **Não afirmar que algo funciona no jogo sem teste real registrado**; dizer o que foi testado só sem o jogo.

## Decisões de arquitetura (resumo)

- **Tudo em um HTML autocontido** — facilita testar e levar ao site sem backend; custo: arquivo grande (≈144 KB) e núcleo duplicado no HTML por build.
- **Escrever `.pmg/.pmd` por código** — dispensa Blender e o conversor do jogo, permitindo ajustar a posição por controles; custo: formato não oficial, validado só por engenharia reversa.
- **Projeção a partir do olho do motorista** — o adesivo parece reto de onde se senta e acompanha a capa da coluna de direção; custo: depende da posição estimada da câmera.
- **Patch fixo do interior `24_gt`** — integra a malha ao modelo compartilhado pelo pack; não cria item de tuning nem ocupa o encaixe `set_dashbrd`.

## Dívidas conhecidas

1. Carregar o núcleo nos testes/`make_scs.js` via `new Function` sobre o texto do HTML → extrair para um módulo `core.js` reutilizável pelo HTML e pelo Node.
2. Sem `package.json`, linter nem formatador; sem CI.
3. Valores de formato (offsets) ainda inline em `writePMG`/`pmgread.js` → tabelas nomeadas.
4. A posição do patch fixo foi confirmada pelo usuário no interior `24_gt`; a saída direta do HTML ainda aguarda teste no jogo.
5. Pasta `tools/` mistura ferramentas de geração (`make_*`) e de verificação (`test_*`, `render.js`).

## Relato de teste no jogo (modelo)

Ao testar, registre (issue ou comentário no PR): versão do jogo; versão do pack; variante da cabine; nome do patch fixo; se o adesivo aparece sem compra e sua posição (com print); trecho relevante do `game.log.txt`.
