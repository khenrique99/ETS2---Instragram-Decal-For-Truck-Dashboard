# Changelog

Todas as mudanças relevantes do projeto são documentadas aqui.
All notable changes to this project are documented here.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/) e o projeto usa
[Versionamento Semântico](https://semver.org/lang/pt-BR/). Versões anteriores à 1.0.0 podem
mudar sem aviso.

The format follows [Keep a Changelog](https://keepachangelog.com/) and the project uses
[Semantic Versioning](https://semver.org/). Versions before 1.0.0 may change without notice.

Ainda **não há versão publicada**: nada foi testado dentro do jogo. / There is **no published version yet**: nothing has been tested inside the game.

## [Unreleased]

### Adicionado / Added

- **Gerador em HTML (offline)**: digite o `@usuario`, escolha fundo, cores e ícone do Instagram, ajuste tamanho e posição e gere o mod `.scs`. Sem servidor, sem rede e sem dependências.
  / **HTML generator (offline)**: type the `@username`, pick background, colors and Instagram icon, adjust size and position, and generate the `.scs` mod. No server, no network, no dependencies.
- **Modelo 3D do adesivo** (`.pmg`/`.pmd`) escrito por código, sem Blender; o escritor reproduz um modelo real do pack byte a byte (exceto 3 campos de raio de visibilidade).
  / **3D decal model** (`.pmg`/`.pmd`) written by code, without Blender; the writer reproduces a real pack model byte for byte (except 3 visibility-radius fields).
- **Malha projetada a partir do olho do motorista**: o adesivo cobre a rampa e a faixa logo abaixo da tela do painel de instrumentos, assentado na superfície real do painel (folga de 2,5 mm).
  / **Mesh projected from the driver's eye**: the decal covers the ramp and the band just below the instrument cluster screen, seated on the dashboard's real surface (2.5 mm clearance).
- **Acessório na loja de tuning** no encaixe `set_dashbrd`, com ícone. / **Tuning-shop accessory** on the `set_dashbrd` hookup, with an icon.
- Ferramentas de desenvolvimento: leitor/escritor de modelos, localizador de arquivos no HashFS (CityHash64), renderizador de conferência e testes de ponta a ponta.
  / Developer tools: model reader/writer, HashFS file locator (CityHash64), verification renderer and end-to-end tests.
- `scripts/promote-to-main.ps1`: promoção `dev → main` com a tag `vX.Y.Z+ets2.A.B`, sem os arquivos locais da `dev`; resolve sozinho o conflito comum nesses arquivos e aborta em qualquer outro. / `scripts/promote-to-main.ps1`: `dev → main` promotion with the `vX.Y.Z+ets2.A.B` tag, without the `dev`-only local files; it auto-resolves the common conflict on those files and aborts on any other.
- Roteiro de teste no jogo (`docs/TESTE-NO-JOGO.md` e `docs/TESTING-IN-GAME.md`). / In-game test script (`docs/TESTE-NO-JOGO.md` and `docs/TESTING-IN-GAME.md`).
- Documentação: `README.md`, `SECURITY.md`, `CREDITS.md` e `docs/` (engenharia, código limpo, performance). / Documentation: `README.md`, `SECURITY.md`, `CREDITS.md` and `docs/` (engineering, clean code, performance).

### Limitações conhecidas / Known limitations

- **Não testado dentro do jogo.** / **Not tested inside the game.**
- Medido só no interior `24_slp` ("2026 Facelift"). / Measured only on the `24_slp` interior ("2026 Facelift").
- Ocupa o encaixe `set_dashbrd`, o mesmo dos enfeites do painel. / Uses the `set_dashbrd` hookup, the same as the dashboard decorations.
- Posição da câmera do motorista estimada. / Driver camera position is estimated.
