# 0.3.0-beta (ETS2 1.62) — pré-lançamento / pre-release

## Português (pt-BR)

**Pré-lançamento.** O Volvo FH5 foi confirmado no jogo; o **Scania NTG ainda não foi testado no jogo**.

### Compatibilidade
- Euro Truck Simulator 2 **1.62.x**.
- **Volvo FH5** — *Pack Acessórios dos Volvos FH5* (Tonho Nunes), cabine 2026 Facelift (robust/dynamic/progressive, interior `24_gt`).
- **Scania NTG** — *Scania NTG (Tonho Nunes)*, cabines normal e super (**experimental**).
- Volvo FH3/FH4: **não suportado** nesta versão.

### Instalação
1. Rode `node tools/serve.js` na pasta do projeto e abra <http://localhost:8080/gerador.html> no Chrome ou Edge.
2. Escolha o caminhão, digite o usuário, ajuste o visual e clique em **Gerar mod (.scs)**.
3. Salve em `Documentos\Euro Truck Simulator 2\mod`.
4. No Gerenciador de Mods, ative o pack do caminhão e, **depois dele**, `Insta_Sticker_Fixo_<caminhao>_<usuario>.scs`.

### Arquivos
Esta release **não inclui** o mod pronto nem arquivos dos packs de terceiros: o `.scs` é gerado na hora a partir do código e dos dados do repositório.

### Novidades
- Gerador em HTML: escolha do caminhão, sem enviar o pack. O `gerador.html` caiu de 284 KB para ≈ 53 KB.
- Mod fixo no interior (não é item de loja nem ocupa `set_dashbrd`).
- Scania NTG (cabines normal e super), com medição própria por cabine.
- Integração do adesivo a uma parte que não é a última do modelo.
- Trava de segurança: recusa gerar se a medição não corresponder ao interior.
- `tools/serve.js`, `tools/extract_truck.js`, `tools/make_fixed.js`, `tools/build_core_esm.js`.
- Documentação: guia para levar o gerador ao site (`docs/NEXT-SITE.md`).

### Limitações
- Scania NTG sem teste no jogo; posição da câmera do motorista estimada.
- Direitos: as medições derivam do pack do Tonho Nunes; confirmar com o autor antes de publicar.

## English

**Pre-release.** The Volvo FH5 was confirmed in-game; the **Scania NTG has not been tested in-game yet**.

### Compatibility
- Euro Truck Simulator 2 **1.62.x**.
- **Volvo FH5** — *Pack Acessórios dos Volvos FH5* (Tonho Nunes), 2026 Facelift cab (robust/dynamic/progressive, `24_gt` interior).
- **Scania NTG** — *Scania NTG (Tonho Nunes)*, normal and super cabs (**experimental**).
- Volvo FH3/FH4: **not supported** in this version.

### Installation
1. Run `node tools/serve.js` in the project folder and open <http://localhost:8080/gerador.html> in Chrome or Edge.
2. Pick the truck, enter the username, adjust the design and click **Gerar mod (.scs)**.
3. Save it to `Documents\Euro Truck Simulator 2\mod`.
4. In the Mod Manager, enable the truck pack and, **after it**, `Insta_Sticker_Fixo_<truck>_<username>.scs`.

### Files
This release **does not include** a ready-made mod or any third-party pack files: the `.scs` is generated on the fly from the repository's code and data.

### What's new
- HTML generator: truck selection, no pack upload. `gerador.html` went from 284 KB to ≈ 53 KB.
- Fixed interior mod (not a shop item, does not use `set_dashbrd`).
- Scania NTG (normal and super cabs), with per-cab measurement.
- Decal integration into a part that is not the last one of the model.
- Safety guard: refuses to generate when the measurement does not match the interior.
- `tools/serve.js`, `tools/extract_truck.js`, `tools/make_fixed.js`, `tools/build_core_esm.js`.
- Documentation: guide to bring the generator to the website (`docs/NEXT-SITE.md`).

### Known limitations
- Scania NTG untested in-game; driver camera position is estimated.
- Rights: the measurements derive from Tonho Nunes' pack; confirm with the author before publishing.
