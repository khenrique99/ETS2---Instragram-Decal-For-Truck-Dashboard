**🇧🇷 Português** · [🇺🇸 English](#-english)

## Instagram Decal 1.0.0 — ETS2 1.62.x

Primeira versão estável: um adesivo do Instagram (`@usuario`) fixo na coluna do volante, gerado no seu computador a partir do pack do caminhão que você já tem.

### Mudanças
- Adesivo do Instagram com texto, ícone, cores, tamanho e posição ajustáveis, fixo na coluna do volante do Volvo FH5 e do Scania NTG.
- Volvo FH5: cobre os seis interiores do pack (2026 Facelift e 2021); no jogo, só o `24_gt` foi confirmado.

### Compatibilidade

| | |
|---|---|
| Jogo | Euro Truck Simulator 2 **1.62.x** (Steam, 64 bits) |
| Caminhões | Volvo FH5 e Scania NTG (packs do Tonho Nunes); você precisa **ter o pack** |
| Navegador | Chrome ou Edge, com o Node instalado para abrir o gerador |

Não suportados: Volvo FH3/FH4 (a cabine fica no jogo base, fora do pack) e FH5 com volante à direita (UK).

### Instalação

1. Baixe **`InstagramDecal-v1.0.0-ETS2-1.62.x-plugins.zip`** (abaixo, em *Assets*) e extraia numa pasta.
2. Nela, rode `node tools/serve.js` e abra <http://localhost:8080/gerador.html>.
3. Escolha o caminhão e **selecione o arquivo `.scs` do pack dele**. Digite o usuário, ajuste o visual e clique em **Gerar mod (.scs)**.
4. Salve em `Documentos\Euro Truck Simulator 2\mod` e, no Gerenciador de Mods, ative o pack do caminhão e, **depois dele**, o mod gerado.

O pack é lido **só no seu navegador** e nada é enviado. Se o pack do caminhão for atualizado, gere o mod de novo.

### Arquivos

| Arquivo | Para quê |
|---|---|
| `InstagramDecal-v1.0.0-ETS2-1.62.x-plugins.zip` | o gerador (`gerador.html`), as medidas dos caminhões, o servidor local e a documentação. **Não** inclui o mod pronto nem arquivos de packs de terceiros: o `.scs` é gerado no seu computador |

### Limitações

- Só o interior `24_gt` do FH5 foi confirmado no jogo. Os outros cinco interiores do FH5 e o Scania NTG passam nos testes automáticos, mas **ainda não foram testados no jogo**.
- A posição da câmera do motorista é estimada.

Roteiro de teste no jogo: [docs/TESTE-NO-JOGO.md](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTE-NO-JOGO.md) · Problemas: abra uma [issue](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/issues).

---

## 🇺🇸 English

## Instagram Decal 1.0.0 — ETS2 1.62.x

First stable version: an Instagram (`@username`) decal fixed on the steering column, generated on your computer from the truck pack you already own.

### Changes
- Instagram decal with adjustable text, icon, colors, size and position, fixed on the steering column of the Volvo FH5 and the Scania NTG.
- Volvo FH5: covers all six interiors in the pack (2026 Facelift and 2021); in-game, only `24_gt` was confirmed.

### Compatibility

| | |
|---|---|
| Game | Euro Truck Simulator 2 **1.62.x** (Steam, 64-bit) |
| Trucks | Volvo FH5 and Scania NTG (Tonho Nunes packs); you must **own the pack** |
| Browser | Chrome or Edge, with Node installed to open the generator |

Not supported: Volvo FH3/FH4 (the cab lives in the base game, outside the pack) and right-hand-drive FH5 (UK).

### Install

1. Download **`InstagramDecal-v1.0.0-ETS2-1.62.x-plugins.zip`** (below, under *Assets*) and extract it to a folder.
2. In it, run `node tools/serve.js` and open <http://localhost:8080/gerador.html>.
3. Pick the truck and **select the `.scs` file of its pack**. Type the username, adjust the look and click **Gerar mod (.scs)**.
4. Save it to `Documents\Euro Truck Simulator 2\mod` and, in the Mod Manager, enable the truck pack and, **after it**, the generated mod.

The pack is read **only in your browser** and nothing is sent. If the truck pack is updated, generate the mod again.

### Files

| File | Purpose |
|---|---|
| `InstagramDecal-v1.0.0-ETS2-1.62.x-plugins.zip` | the generator (`gerador.html`), the truck measurements, the local server and the docs. It does **not** include the ready-made mod or third-party pack files: the `.scs` is generated on your computer |

### Limitations

- Only the FH5 `24_gt` interior was confirmed in-game. The other five FH5 interiors and the Scania NTG pass the automated tests but have **not been tested in-game** yet.
- Driver camera position is estimated.

In-game test script: [docs/TESTING-IN-GAME.md](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTING-IN-GAME.md) · Problems: open an [issue](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/issues).
