# 0.3.0-beta (ETS2 1.62) — pré-lançamento / pre-release

## Português (pt-BR)

**Pré-lançamento.** O Volvo FH5 foi confirmado no jogo; o **Scania NTG ainda não foi testado no jogo**.

### Compatibilidade
- Euro Truck Simulator 2 **1.62.x**.
- **Volvo FH5** — *Pack Acessórios dos Volvos FH5* (Tonho Nunes), cabine 2026 Facelift (robust/dynamic/progressive, interior `24_gt`).
- **Scania NTG** — *Scania NTG (Tonho Nunes)*, cabines normal e super (**experimental**).
- Volvo FH3/FH4: **não suportado** nesta versão.
- Você precisa **ter o pack do caminhão**: o gerador não o inclui.

### Instalação
1. Clone o repositório, rode `node tools/serve.js` e abra <http://localhost:8080/gerador.html> no Chrome ou Edge.
2. Escolha o caminhão e **selecione o arquivo `.scs` do pack dele** (o gerador confere se é o pack certo). Digite o usuário, ajuste o visual e clique em **Gerar mod (.scs)**.
3. Salve em `Documentos\Euro Truck Simulator 2\mod`.
4. No Gerenciador de Mods, ative o pack do caminhão e, **depois dele**, `Insta_Sticker_Fixo_<caminhao>_<usuario>.scs`.

O pack é lido **só no seu navegador** (apenas os arquivos do interior) e **nada é enviado**. O mod gerado contém uma cópia alterada do interior do seu pack e fica só no seu computador.

### Arquivos
Esta release **não inclui** o mod pronto nem arquivos dos packs de terceiros: o `.scs` é gerado na hora, no seu computador, a partir do código e das medidas do repositório e do seu pack.

### Novidades
- Gerador em HTML: escolha do caminhão e do pack, com reconhecimento do arquivo certo (e troca automática de caminhão se você escolher o pack de outro). `gerador.html` de 284 KB para ≈ 62 KB.
- Mod fixo no interior (não é item de loja nem ocupa `set_dashbrd`).
- Scania NTG (cabines normal e super), com medição própria por cabine.
- Integração do adesivo a uma parte que não é a última do modelo.
- Leitura do pack com validação do cabeçalho e do índice e limite de descompressão.
- Trava de segurança: recusa gerar se a medição não corresponder ao interior.
- Documentação: guia para levar o gerador ao site (`docs/NEXT-SITE.md`).

### Limitações
- Scania NTG sem teste no jogo; posição da câmera do motorista estimada.
- Se o pack do caminhão for atualizado, gere o mod de novo (ele carrega uma cópia do interior).

## English

**Pre-release.** The Volvo FH5 was confirmed in-game; the **Scania NTG has not been tested in-game yet**.

### Compatibility
- Euro Truck Simulator 2 **1.62.x**.
- **Volvo FH5** — *Pack Acessórios dos Volvos FH5* (Tonho Nunes), 2026 Facelift cab (robust/dynamic/progressive, `24_gt` interior).
- **Scania NTG** — *Scania NTG (Tonho Nunes)*, normal and super cabs (**experimental**).
- Volvo FH3/FH4: **not supported** in this version.
- You must **own the truck pack**: the generator does not include it.

### Installation
1. Clone the repository, run `node tools/serve.js` and open <http://localhost:8080/gerador.html> in Chrome or Edge.
2. Pick the truck and **select its pack `.scs` file** (the generator checks it is the right pack). Enter the username, adjust the design and click **Gerar mod (.scs)**.
3. Save it to `Documents\Euro Truck Simulator 2\mod`.
4. In the Mod Manager, enable the truck pack and, **after it**, `Insta_Sticker_Fixo_<truck>_<username>.scs`.

The pack is read **only in your browser** (just the interior files) and **nothing is uploaded**. The generated mod holds a modified copy of your pack's interior and stays on your computer.

### Files
This release **does not include** a ready-made mod or any third-party pack files: the `.scs` is generated on the fly, on your computer, from the repository's code and measurements and your pack.

### What's new
- HTML generator: truck and pack selection, with recognition of the right file (and automatic truck switch if you pick another truck's pack). `gerador.html` from 284 KB to ≈ 62 KB.
- Fixed interior mod (not a shop item, does not use `set_dashbrd`).
- Scania NTG (normal and super cabs), with per-cab measurement.
- Decal integration into a part that is not the last one of the model.
- Pack reading with header and index validation and a decompression limit.
- Safety guard: refuses to generate when the measurement does not match the interior.
- Documentation: guide to bring the generator to the website (`docs/NEXT-SITE.md`).

### Known limitations
- Scania NTG untested in-game; driver camera position is estimated.
- If the truck pack is updated, generate the mod again (it carries a copy of the interior).
