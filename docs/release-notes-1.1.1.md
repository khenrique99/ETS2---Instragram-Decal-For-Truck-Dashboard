**🇧🇷 Português** · [🇺🇸 English](#-english)

## Instagram Decal 1.1.1 — ETS2 1.62.x

Esta versão facilita a geração do adesivo nos Volvo FH3 e FH4 usando os interiores originais do jogo.

### Mudanças
- Localiza automaticamente os interiores originais do FH3/FH4 nas bibliotecas Steam; não é necessário selecionar pasta, arquivo do jogo nem pack do caminhão.

### Compatibilidade

| | |
|---|---|
| Jogo | Euro Truck Simulator 2 **1.62.x** (Steam, 64 bits) |
| Caminhões | Volvo FH5 e Scania NTG (packs do Tonho Nunes); Volvo FH3/FH4 (interiores originais do jogo) |
| Navegador | Chrome ou Edge, com Node instalado para abrir o gerador |

### Instalação

1. Baixe **`InstagramDecal-v1.1.1-ETS2-1.62.x-plugins.zip`** (abaixo, em *Assets*) e extraia numa pasta.
2. Nela, rode `node tools/serve.js` e abra <http://localhost:8080/gerador.html>.
3. Escolha o caminhão. Para FH5/Scania, selecione o `.scs` do pack; para FH3/FH4, o servidor localiza o jogo automaticamente. Digite o usuário, ajuste o visual e clique em **Gerar mod (.scs)**.
4. Salve em `Documentos\Euro Truck Simulator 2\mod`. Para FH5/Scania, ative o pack original antes do mod gerado.

### Arquivos

| Arquivo | Para quê |
|---|---|
| `InstagramDecal-v1.1.1-ETS2-1.62.x-plugins.zip` | Gerador, medidas dos caminhões, servidor local e README; não inclui packs nem o mod `.scs` pronto |

### Limitações

- Os cinco interiores adicionais do FH5 ainda não foram confirmados no jogo; as variantes específicas FH3/FH4 testadas pelo usuário não foram registradas.
- As variantes UK do FH3/FH4 não estão cobertas; a posição da câmera do motorista é estimada.

Roteiro de teste no jogo: [docs/TESTE-NO-JOGO.md](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTE-NO-JOGO.md) · Problemas: abra uma [issue](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/issues).

---

## 🇺🇸 English

## Instagram Decal 1.1.1 — ETS2 1.62.x

This version makes decal generation easier for the Volvo FH3 and FH4 by using the game's original interiors.

### Changes
- Automatically finds original FH3/FH4 interiors in Steam libraries; no folder, game-file, or truck-pack selection is required.

### Compatibility

| | |
|---|---|
| Game | Euro Truck Simulator 2 **1.62.x** (Steam, 64-bit) |
| Trucks | Volvo FH5 and Scania NTG (Tonho Nunes packs); Volvo FH3/FH4 (original game interiors) |
| Browser | Chrome or Edge, with Node installed to run the local generator |

### Install

1. Download **`InstagramDecal-v1.1.1-ETS2-1.62.x-plugins.zip`** (below, under *Assets*) and extract it to a folder.
2. In it, run `node tools/serve.js` and open <http://localhost:8080/gerador.html>.
3. Pick the truck. For FH5/Scania, select its accessory-pack `.scs`; for FH3/FH4, the local server finds the game automatically. Enter the username, adjust the look and click **Gerar mod (.scs)**.
4. Save to `Documents\Euro Truck Simulator 2\mod`. For FH5/Scania, enable the original pack before the generated mod.

### Files

| File | Purpose |
|---|---|
| `InstagramDecal-v1.1.1-ETS2-1.62.x-plugins.zip` | Generator, truck measurements, local server and README; no packs or ready-made `.scs` mod included |

### Limitations

- The five additional FH5 interiors have not been confirmed in-game; the specific FH3/FH4 variants tested by the user were not recorded.
- UK FH3/FH4 variants are not covered; the driver's camera position is estimated.

In-game test guide: [docs/TESTING-IN-GAME.md](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTING-IN-GAME.md) · Issues: open an [issue](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/issues).
