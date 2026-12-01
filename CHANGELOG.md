# Changelog

Todas as mudanças relevantes do projeto são documentadas aqui.
All notable changes to this project are documented here.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/) e o projeto usa
[Versionamento Semântico](https://semver.org/lang/pt-BR/). Versões anteriores à 1.0.0 podem
mudar sem aviso.

The format follows [Keep a Changelog](https://keepachangelog.com/) and the project uses
[Semantic Versioning](https://semver.org/). Versions before 1.0.0 may change without notice.

Pré-lançamento **0.3.0-beta** (ETS2 1.62): o patch fixo do FH5 foi confirmado pelo usuário no jogo; o Scania NTG ainda **não foi testado no jogo**. / Pre-release **0.3.0-beta** (ETS2 1.62): the FH5 fixed patch was confirmed in-game by the user; the Scania NTG has **not been tested in-game** yet.

## [Unreleased]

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
