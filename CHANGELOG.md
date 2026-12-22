# Changelog

Todas as mudanças relevantes do projeto são documentadas aqui.
All notable changes to this project are documented here.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/) e o projeto usa
[Versionamento Semântico](https://semver.org/lang/pt-BR/). Versões anteriores à 1.0.0 podem
mudar sem aviso.

The format follows [Keep a Changelog](https://keepachangelog.com/) and the project uses
[Semantic Versioning](https://semver.org/). Versions before 1.0.0 may change without notice.

Versão atual **1.1.1** (ETS2 1.62.x). O usuário confirmou em jogo a geração com localização automática do interior; a Scania NTG e os mods de teste FH3/FH4 também foram confirmados. As variantes específicas FH3/FH4 testadas não foram registradas. Dos seis interiores do FH5, só `24_gt` foi confirmado. / Current version **1.1.1** (ETS2 1.62.x). The user confirmed in-game generation with automatic interior discovery; the Scania NTG and FH3/FH4 test mods were also confirmed. The specific FH3/FH4 variants tested were not recorded. Of the six FH5 interiors, only `24_gt` has been confirmed.

## [Unreleased]

## [1.1.1] - 2026-12-22 (ETS2 1.62.x)

### Alterado / Changed

- FH3/FH4: o servidor localiza automaticamente `base_vehicle.scs` nas bibliotecas Steam e lê os trechos dos interiores originais, sem exigir pack nem seleção manual de arquivos.
  / FH3/FH4: the local server automatically locates `base_vehicle.scs` in Steam libraries and reads only the original interior slices, with no accessory pack or manual file selection.

## [1.1.0] - 2026-12-21 (ETS2 1.62.x)

### Adicionado / Added

- Volvo FH3/FH4 no gerador offline: duas cabines EU no FH3 e três no FH4. O usuário seleciona o pack de acessórios do Tonho e, adicionalmente, o `base_vehicle.scs`; o navegador lê somente os modelos necessários via HashFS v2. **O usuário confirmou os mods de teste no jogo.**
  / Volvo FH3/FH4 added to the offline generator: two EU interiors for FH3 and three for FH4. The user selects Tonho's accessory pack plus `base_vehicle.scs`; the browser reads only the required models through HashFS v2. **The user confirmed the test mods in-game.**

### Alterado / Changed

- Scania NTG: reposicionado o adesivo da coluna para o painel do dashboard, perto do velocímetro, nos interiores normal e Super; o tamanho mínimo configurável passou a 2 cm. **Confirmado pelo usuário no jogo.** / Scania NTG: moved the decal from the steering column to the dashboard panel near the speedometer in both normal and Super interiors; the configurable minimum size is now 2 cm. **Confirmed by the user in-game.**

## [1.0.0] - 2026-12-03 (ETS2 1.62.x)

### Adicionado / Added

- **Volvo FH5: todos os interiores do pack** (`24_gt_xl`, `24_slp`, `gt`, `gt_xl`, `slp`, além do `24_gt`). Cada um foi medido separadamente e deu o mesmo mapa de projeção do `24_gt` (diferença máxima de 0,02 mm), então `truck.json` guarda uma medição só (`patch`) e cada interior indica a sua parte alvo (`part_24` nos de 2026, `part` nos de 2021). O mod gerado passa a trazer 6 interiores (≈ 33 MB). **Só o `24_gt` foi confirmado no jogo; os outros cinco ainda não foram testados no jogo.**
  / **Volvo FH5: every interior in the pack** (`24_gt_xl`, `24_slp`, `gt`, `gt_xl`, `slp`, plus `24_gt`). Each was measured separately and gave the same projection map as `24_gt` (max difference 0.02 mm), so `truck.json` holds a single measurement (`patch`) and each interior names its target part (`part_24` for 2026, `part` for 2021). The generated mod now carries 6 interiors (≈ 33 MB). **Only `24_gt` was confirmed in-game; the other five have not been tested in-game yet.**
- `tools/test_truck.js`: teste estrutural do mod por interior (peças originais idênticas, +1 peça na parte alvo, material novo em todos os looks do PMD, adesivo assentado no painel). / `tools/test_truck.js`: per-interior structural test of the mod (original pieces identical, +1 piece in the target part, new material in every PMD look, decal seated on the panel).
- `tools/map_original_trucks.js`: inventário dos interiores dos saves e dos packs `.scs` (lê o `model:` do `.sii`, lista os packs que têm o `.pmg/.pmd` e marca o que o projeto já cobre ou falta medir). Novo leitor `tools/packfs.js` (HashFS v1 e ZIP; HashFS v2 só é detectado). Acha as pastas sozinho ou por `--docs/--game/--mods/--pack`. / Interior inventory of saves and `.scs` packs (reads the `.sii` `model:`, lists the packs holding the `.pmg/.pmd`, flags what the project covers or still needs measuring). New reader `tools/packfs.js` (HashFS v1 and ZIP; HashFS v2 is only detected). Finds folders on its own or via `--docs/--game/--mods/--pack`.

### Alterado / Changed

- `package_version` do mod fixo: `1.0`. / Fixed mod `package_version`: `1.0`.
- `truck.json` aceita `part` por interior (`it.part || truck.part`) e `patch` no nível do caminhão; `tools/test_mod.js` e `tools/make_scs.js` leem `TRUCK.patch`. / `truck.json` accepts a per-interior `part` and a truck-level `patch`; `tools/test_mod.js` and `tools/make_scs.js` read `TRUCK.patch`.

### Padronizado / Standardized

- **Padrão de release do site** (skill `release-standard`): tag `v<versão>+ets2.<jogo>` com o jogo em `major.minor.x`, título `Instagram Decal <versão> — ETS2 <jogo>`, um único `InstagramDecal-v<versão>-ETS2-<jogo>-plugins.zip` (gerador, medidas e servidor local; sem packs), status Atual/Experimental e notas bilíngues (modelo em `docs/release-notes-TEMPLATE.md`). Novos: `VERSION` (fonte da versão), `scripts/build.ps1` e `scripts/publish-release.ps1`; `scripts/promote-to-main.ps1` agora exige `-Game` no formato `A.B.x`. As releases e tags antigas (sem `.x`) foram apagadas e a 1.0.0 foi republicada no padrão (`v1.0.0+ets2.1.62.x`). / Site release standard (`release-standard` skill): tag `v<version>+ets2.<game>` with the game as `major.minor.x`, one generator zip, Current/Experimental status and bilingual notes. The old releases and tags (without `.x`) were deleted and 1.0.0 was republished in the standard (`v1.0.0+ets2.1.62.x`).

### Limitações conhecidas / Known limitations

- **Só o `24_gt` do FH5 foi confirmado no jogo.** Os outros cinco interiores do FH5 e o Scania NTG (cabines normal e super) **não foram testados no jogo**; o roteiro está em `docs/TESTE-NO-JOGO.md`. / **Only the FH5 `24_gt` was confirmed in-game.** The other five FH5 interiors and the Scania NTG (normal and super cabs) have **not been tested in-game**; the script is in `docs/TESTING-IN-GAME.md`.
- FH5 com volante à direita (UK): usa modelos do jogo base fora do pack; o adesivo não aparece. / FH5 right-hand drive (UK): uses base-game models that are not in the pack; the decal does not appear.
- Volvo FH3/FH4 não suportado (cabine no jogo base). / Volvo FH3/FH4 unsupported (cab lives in the base game).
- Posição da câmera do motorista estimada. / Driver camera position is estimated.

## [0.3.0-beta] - 2026-12-01 (pré-lançamento / pre-release, ETS2 1.62)

### Adicionado / Added

- **Gerador em HTML**: escolha o caminhão, informe o `.scs` do pack dele, digite o `@usuario`, ajuste o visual e gere o mod fixo `.scs`. O pack é lido só no navegador (apenas os interiores) e nada é enviado; o repositório não contém arquivos de pack.
  / **HTML generator**: pick the truck, supply its pack `.scs`, enter the `@username`, adjust the design and generate the fixed `.scs` mod. The pack is read in the browser only (just the interiors) and nothing is uploaded; the repository holds no pack files.
- **Modelo 3D do adesivo** (`.pmg`/`.pmd`) escrito por código, sem Blender; o escritor reproduz um modelo real do pack byte a byte (exceto 3 campos de raio de visibilidade).
  / **3D decal model** (`.pmg`/`.pmd`) written by code, without Blender; the writer reproduces a real pack model byte for byte (except 3 visibility-radius fields).
- **Malha projetada a partir do olho do motorista**: o adesivo acompanha a superfície real da capa da coluna de direção (folga de 2,5 mm).
  / **Mesh projected from the driver's eye**: the decal follows the real surface of the steering-column cover (2.5 mm clearance).
- **Mod fixo no interior `24_gt`**: integra a malha do adesivo à parte comum do painel; não é comprado na loja nem ocupa `set_dashbrd`.
  / **Fixed `24_gt` interior mod**: merges the decal mesh into the shared dashboard part; it is not purchased in the shop and does not use `set_dashbrd`.
- **Scania NTG (cabines normal e super)**: `trucks/scania_ntg/truck.json` com medição própria por interior; o adesivo entra na parte `basic` (peça inserida no meio da tabela de peças). **Ainda não testado no jogo.**
  / **Scania NTG (normal and super cabs)**: `trucks/scania_ntg/truck.json` with per-interior measurement; the decal goes into the `basic` part (piece inserted mid-table). **Not yet tested in-game.**
- Leitura do pack do usuário (`tools/core_pack.js`): valida cabeçalho `SCS#`/CITY e o índice, lê só os interiores, descompressão limitada; reconhece qual pack é e recusa o arquivo errado. / User pack reading (`tools/core_pack.js`): validates the `SCS#`/CITY header and index, reads only the interiors, bounded decompression; detects which pack it is and rejects the wrong file.
- `patch2.json` com 5 casas decimais (227 KB → 109 KB). / `patch2.json` at 5 decimals (227 KB → 109 KB).
- `gerador.html` de 284 KB para ≈ 62 KB: as medidas saem do HTML e vêm de `trucks/<id>/truck.json`. / `gerador.html` from 284 KB to ≈ 62 KB: measurements moved to `trucks/<id>/truck.json`.
- `tools/core_base.js` (DDS, ZIP, `cleanHandle`) separado do `gerador.html`: o núcleo passa a ter duas fontes (`core_base.js` + `core_model.js`), montadas por `build_gerador.js`. / `tools/core_base.js` (DDS, ZIP, `cleanHandle`) split out of `gerador.html`: the core now has two sources (`core_base.js` + `core_model.js`) assembled by `build_gerador.js`.
- `tools/build_core_esm.js` (núcleo como módulo ES para o site) e `docs/NEXT-SITE.md` (guia para o site em Next.js). / `tools/build_core_esm.js` (core as an ES module for the website) and `docs/NEXT-SITE.md` (Next.js website guide).
- `package_version` do mod fixo: `0.3`. / Fixed mod `package_version`: `0.3`.
- Ferramentas de desenvolvimento: leitor/escritor de modelos, localizador de arquivos no HashFS (CityHash64), renderizador de conferência e testes de ponta a ponta.
  / Developer tools: model reader/writer, HashFS file locator (CityHash64), verification renderer and end-to-end tests.
- `scripts/promote-to-main.ps1`: promoção `dev → main` com a tag `vX.Y.Z+ets2.A.B`, sem os arquivos locais da `dev`; resolve sozinho o conflito comum nesses arquivos e aborta em qualquer outro. / `scripts/promote-to-main.ps1`: `dev → main` promotion with the `vX.Y.Z+ets2.A.B` tag, without the `dev`-only local files; it auto-resolves the common conflict on those files and aborts on any other.
- Roteiro de teste no jogo (`docs/TESTE-NO-JOGO.md` e `docs/TESTING-IN-GAME.md`). / In-game test script (`docs/TESTE-NO-JOGO.md` and `docs/TESTING-IN-GAME.md`).
- Documentação: `README.md`, `SECURITY.md`, `CREDITS.md` e `docs/` (engenharia, código limpo, performance). / Documentation: `README.md`, `SECURITY.md`, `CREDITS.md` and `docs/` (engineering, clean code, performance).

### Limitações conhecidas / Known limitations

- **O SCS gerado diretamente pelo HTML ainda precisa ser confirmado no jogo.** O patch fixo anterior foi confirmado pelo usuário.
  / **The SCS generated directly by the HTML still needs in-game confirmation.** The previous fixed patch was confirmed by the user.
- **Scania NTG não testado no jogo** (cabines normal e super). / **Scania NTG not tested in-game** (normal and super cabs).
- Volvo FH3/FH4 não suportado: o pack só traz acessórios; a cabine está nos arquivos do jogo. / Volvo FH3/FH4 unsupported: the pack only ships accessories; the cab lives in the game files.
- Posição da câmera do motorista estimada. / Driver camera position is estimated.
