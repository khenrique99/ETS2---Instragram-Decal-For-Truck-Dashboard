**🇧🇷 Português** · [🇺🇸 English](#-english)

## Instagram Decal 1.1.0 — ETS2 1.62.x

Esta versão adiciona suporte aos Volvo FH3/FH4 e atualiza o adesivo da Scania NTG; o usuário confirmou os mods de teste no jogo.

### Mudanças
- Adiciona suporte às cabines europeias FH3/FH4 usando os arquivos do jogo informados pelo usuário.
- Leva o adesivo da Scania NTG ao painel e permite reduzir sua largura até 2 cm.

### Compatibilidade

| | |
|---|---|
| Jogo | Euro Truck Simulator 2 **1.62.x** (Steam, 64 bits) |
| Caminhões | Volvo FH5 e Scania NTG (packs do Tonho Nunes); FH3/FH4 também precisam do pack e do `base_vehicle.scs` |
| Navegador | Chrome ou Edge, com Node instalado para abrir o gerador |

### Instalação

1. Baixe **`InstagramDecal-v1.1.0-ETS2-1.62.x-plugins.zip`** (abaixo, em *Assets*) e extraia numa pasta.
2. Nela, rode `node tools/serve.js` e abra <http://localhost:8080/gerador.html>.
3. Escolha o caminhão e selecione o `.scs` do pack. Para FH3/FH4, selecione também o `base_vehicle.scs` da mesma instalação do jogo. Digite o usuário, ajuste o visual e clique em **Gerar mod (.scs)**.
4. Salve em `Documentos\Euro Truck Simulator 2\mod` e ative o pack antes do mod gerado.

Os arquivos selecionados são lidos só no navegador e nada é enviado.

### Arquivos

| Arquivo | Para quê |
|---|---|
| `InstagramDecal-v1.1.0-ETS2-1.62.x-plugins.zip` | Gerador, medidas dos caminhões, servidor local e README; não inclui packs nem o mod `.scs` pronto |

### Limitações

- Os cinco interiores adicionais do FH5 ainda não foram confirmados no jogo; as variantes específicas FH3/FH4 testadas pelo usuário não foram registradas.
- As variantes UK do FH3/FH4 não estão cobertas; a posição da câmera do motorista é estimada.

Roteiro de teste no jogo: [docs/TESTE-NO-JOGO.md](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTE-NO-JOGO.md) · Problemas: abra uma [issue](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/issues).

---

## 🇺🇸 English

## Instagram Decal 1.1.0 — ETS2 1.62.x

This version adds Volvo FH3/FH4 support and updates the Scania NTG decal; the user confirmed the test mods in-game.

### Changes
- Adds support for European FH3/FH4 cabs using game files selected by the user.
- Moves the Scania NTG decal to the dashboard and allows reducing its width to 2 cm.

### Compatibility

| | |
|---|---|
| Game | Euro Truck Simulator 2 **1.62.x** (Steam, 64-bit) |
| Trucks | Volvo FH5 and Scania NTG (Tonho Nunes packs); FH3/FH4 also require the pack and `base_vehicle.scs` |
| Browser | Chrome or Edge, with Node installed to run the local generator |

### Install

1. Download **`InstagramDecal-v1.1.0-ETS2-1.62.x-plugins.zip`** (below, under *Assets*) and extract it to a folder.
2. In it, run `node tools/serve.js` and open <http://localhost:8080/gerador.html>.
3. Pick the truck and select its accessory-pack `.scs`. For FH3/FH4, also select `base_vehicle.scs` from the same game installation. Enter the username, adjust the look and click **Gerar mod (.scs)**.
4. Save to `Documents\Euro Truck Simulator 2\mod` and enable the accessory pack before the generated mod.

Selected files are read only in the browser; nothing is uploaded.

### Files

| File | Purpose |
|---|---|
| `InstagramDecal-v1.1.0-ETS2-1.62.x-plugins.zip` | Generator, truck measurements, local server and README; no packs or ready-made `.scs` mod included |

### Limitations

- The five additional FH5 interiors have not been confirmed in-game; the specific FH3/FH4 variants tested by the user were not recorded.
- UK FH3/FH4 variants are not covered; the driver's camera position is estimated.

In-game test guide: [docs/TESTING-IN-GAME.md](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTING-IN-GAME.md) · Issues: open an [issue](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/issues).
