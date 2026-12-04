<!--
Modelo do corpo da release. Copie para docs/release-notes-<versao>.md e troque <VERSAO> e <JOGO>.
Regras (conferidas por scripts/publish-release.ps1 e lidas pelo site):
  - Duas secoes: portugues, uma linha "---" e ingles.
  - Em cada secao, um bloco curto com o titulo EXATO "### Mudanças" / "### Changes", de 1 a 3 linhas, cada uma
    com uma mudanca para o jogador (corrigido, adicionado ou removido), sem detalhe tecnico interno.
  - <VERSAO> igual ao arquivo VERSION (experimental: 1.1.0-experimental). <JOGO> = major.minor + ".x" (1.62.x), o ".x" é obrigatório.
  - So afirme "funciona no jogo" para o que foi testado no jogo (CLAUDE.md, secao 1.4); o resto vai em "Limitações".
  - Experimental: manter o aviso abaixo; o script marca como pre-lançamento sozinho (Atual = estável mais nova, o GitHub tira o "Latest" da anterior; não escreva "atual" no corpo).
Apague este comentario antes de publicar.
-->
**🇧🇷 Português** · [🇺🇸 English](#-english)

## Instagram Decal <VERSAO> — ETS2 <JOGO>

Uma frase sobre o que esta versão traz.

<!-- Só em experimental:
> 🧪 **Versão de teste.** Para uso normal, prefira a estável [X.Y.Z](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/releases).
-->

### Mudanças
- Corrige/adiciona/remove ... (uma linha para o jogador)

### Compatibilidade

| | |
|---|---|
| Jogo | Euro Truck Simulator 2 **<JOGO>** (Steam, 64 bits) |
| Caminhões | Volvo FH5 e Scania NTG (packs do Tonho Nunes); você precisa **ter o pack** |
| Navegador | Chrome ou Edge, com o Node instalado para abrir o gerador |

### Instalação

1. Baixe **`InstagramDecal-v<VERSAO>-ETS2-<JOGO>-plugins.zip`** (abaixo, em *Assets*) e extraia numa pasta.
2. Nela, rode `node tools/serve.js` e abra <http://localhost:8080/gerador.html>.
3. Escolha o caminhão e **selecione o arquivo `.scs` do pack dele**. Digite o usuário, ajuste o visual e clique em **Gerar mod (.scs)**.
4. Salve em `Documentos\Euro Truck Simulator 2\mod` e, no Gerenciador de Mods, ative o pack do caminhão e, **depois dele**, o mod gerado.

O pack é lido **só no seu navegador** e nada é enviado.

### Arquivos

| Arquivo | Para quê |
|---|---|
| `InstagramDecal-v<VERSAO>-ETS2-<JOGO>-plugins.zip` | o gerador (`gerador.html`), as medidas dos caminhões, o servidor local e a documentação. **Não** inclui o mod pronto nem arquivos de packs de terceiros: o `.scs` é gerado no seu computador |

### Limitações

- O que ainda não foi testado no jogo (seja específico: interiores, caminhões).

Roteiro de teste no jogo: [docs/TESTE-NO-JOGO.md](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTE-NO-JOGO.md) · Problemas: abra uma [issue](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/issues).

---

## 🇺🇸 English

## Instagram Decal <VERSAO> — ETS2 <JOGO>

One sentence on what this version brings.

### Changes
- Fixes/adds/removes ... (one line for the player)

### Compatibility

| | |
|---|---|
| Game | Euro Truck Simulator 2 **<JOGO>** (Steam, 64-bit) |
| Trucks | Volvo FH5 and Scania NTG (Tonho Nunes packs); you must **own the pack** |
| Browser | Chrome or Edge, with Node installed to open the generator |

### Install

1. Download **`InstagramDecal-v<VERSAO>-ETS2-<JOGO>-plugins.zip`** (below, under *Assets*) and extract it to a folder.
2. In it, run `node tools/serve.js` and open <http://localhost:8080/gerador.html>.
3. Pick the truck and **select the `.scs` file of its pack**. Type the username, adjust the look and click **Gerar mod (.scs)**.
4. Save it to `Documents\Euro Truck Simulator 2\mod` and, in the Mod Manager, enable the truck pack and, **after it**, the generated mod.

The pack is read **only in your browser** and nothing is sent.

### Files

| File | Purpose |
|---|---|
| `InstagramDecal-v<VERSAO>-ETS2-<JOGO>-plugins.zip` | the generator (`gerador.html`), the truck measurements, the local server and the docs. It does **not** include the ready-made mod or third-party pack files: the `.scs` is generated on your computer |

### Limitations

- What has not been tested in game yet (be specific: interiors, trucks).

In-game test script: [docs/TESTING-IN-GAME.md](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTING-IN-GAME.md) · Problems: open an [issue](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/issues).
