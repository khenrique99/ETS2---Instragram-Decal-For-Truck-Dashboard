# 1.0.0 (ETS2 1.62)

## Português (pt-BR)

Primeira versão estável. **No jogo, só o interior `24_gt` do FH5 foi confirmado.** Os demais interiores do FH5 e o Scania NTG passam nos testes automáticos, mas **ainda não foram testados no jogo** (roteiro em `docs/TESTE-NO-JOGO.md`).

### Compatibilidade
- Euro Truck Simulator 2 **1.62.x**.
- **Volvo FH5** — *Pack Acessórios dos Volvos FH5* (Tonho Nunes): os **seis interiores do pack**, 2026 Facelift (`24_gt` média, `24_gt_xl` alta, `24_slp` baixa) e 2021 (`gt`, `gt_xl`, `slp`), em todas as variantes (robust, dynamic, progressive, fh16).
- **Scania NTG** — *Scania NTG (Tonho Nunes)*, cabines normal e super.
- **Não suportados:** Volvo FH3/FH4 (a cabine fica no jogo base, fora do pack) e FH5 com volante à direita (UK), que usa modelos do jogo base.
- Você precisa **ter o pack do caminhão**: o gerador não o inclui.

### Instalação
1. Clone o repositório, rode `node tools/serve.js` e abra <http://localhost:8080/gerador.html> no Chrome ou Edge.
2. Escolha o caminhão e **selecione o arquivo `.scs` do pack dele** (o gerador confere se é o pack certo). Digite o usuário, ajuste o visual e clique em **Gerar mod (.scs)**.
3. Salve em `Documentos\Euro Truck Simulator 2\mod`.
4. No Gerenciador de Mods, ative o pack do caminhão e, **depois dele**, `Insta_Sticker_Fixo_<caminhao>_<usuario>.scs`.

O pack é lido **só no seu navegador** (apenas os arquivos do interior) e **nada é enviado**. O mod gerado contém uma cópia alterada dos interiores do seu pack e fica só no seu computador. O mod do FH5 tem ≈ 33 MB.

### Arquivos
Esta release **não inclui** o mod pronto nem arquivos dos packs de terceiros: o `.scs` é gerado na hora, no seu computador, a partir do código e das medidas do repositório e do seu pack.

### Novidades
- **FH5: todos os interiores do pack.** Cada um foi medido separadamente e deu o mesmo mapa de projeção do `24_gt` (diferença máxima de 0,02 mm); `truck.json` guarda uma medição só e cada interior indica a sua parte alvo.
- `tools/test_truck.js`: teste estrutural do mod por interior (peças originais idênticas, +1 peça na parte alvo, material novo em todos os looks, adesivo assentado no painel).
- `package_version` do mod: `1.0`.

### Limitações
- Só o `24_gt` do FH5 foi confirmado no jogo; os outros cinco interiores do FH5 e o Scania NTG não foram testados no jogo.
- Posição da câmera do motorista estimada.
- Se o pack do caminhão for atualizado, gere o mod de novo (ele carrega uma cópia dos interiores).

## English

First stable version. **In-game, only the FH5 `24_gt` interior was confirmed.** The other FH5 interiors and the Scania NTG pass the automated tests but have **not been tested in-game** yet (script in `docs/TESTING-IN-GAME.md`).

### Compatibility
- Euro Truck Simulator 2 **1.62.x**.
- **Volvo FH5** — *Pack Acessórios dos Volvos FH5* (Tonho Nunes): **all six interiors in the pack**, 2026 Facelift (`24_gt` mid, `24_gt_xl` high, `24_slp` low) and 2021 (`gt`, `gt_xl`, `slp`), in every variant (robust, dynamic, progressive, fh16).
- **Scania NTG** — *Scania NTG (Tonho Nunes)*, normal and super cabs.
- **Not supported:** Volvo FH3/FH4 (the cab lives in the base game, outside the pack) and right-hand-drive FH5 (UK), which uses base-game models.
- You must **own the truck pack**: the generator does not include it.

### Installation
1. Clone the repository, run `node tools/serve.js` and open <http://localhost:8080/gerador.html> in Chrome or Edge.
2. Pick the truck and **select its pack `.scs` file** (the generator checks it is the right pack). Enter the username, adjust the design and click **Gerar mod (.scs)**.
3. Save it to `Documents\Euro Truck Simulator 2\mod`.
4. In the Mod Manager, enable the truck pack and, **after it**, `Insta_Sticker_Fixo_<truck>_<username>.scs`.

The pack is read **only in your browser** (just the interior files) and **nothing is uploaded**. The generated mod holds a modified copy of your pack's interiors and stays on your computer. The FH5 mod is ≈ 33 MB.

### Files
This release **does not include** a ready-made mod or any third-party pack files: the `.scs` is generated on the fly, on your computer, from the repository's code and measurements and your pack.

### What's new
- **FH5: every interior in the pack.** Each was measured separately and gave the same projection map as `24_gt` (max difference 0.02 mm); `truck.json` holds a single measurement and each interior names its target part.
- `tools/test_truck.js`: per-interior structural test of the mod (original pieces identical, +1 piece in the target part, new material in every look, decal seated on the panel).
- Mod `package_version`: `1.0`.

### Known limitations
- Only the FH5 `24_gt` was confirmed in-game; the other five FH5 interiors and the Scania NTG have not been tested in-game.
- Driver camera position is estimated.
- If the truck pack is updated, generate the mod again (it carries a copy of the interiors).
