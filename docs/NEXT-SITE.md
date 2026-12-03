# Handoff: levar o gerador para o site (Next.js + React)

Documento para quem (pessoa ou agente) vai implementar a página do gerador no site. Leia inteiro antes de começar. O que está aqui foi **verificado no código**; o que ainda é suposição está marcado.

- Repositório: `khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard` (**público**). Trabalhe a partir da branch **`dev`**.
- Referência de interface e comportamento: [`gerador.html`](../gerador.html) (funciona hoje; é a especificação executável).
- Contexto do projeto e regras de commit: `CLAUDE.md` (só existe na `dev`). Arquitetura geral: [`ENGINEERING.md`](ENGINEERING.md). Segurança: [`../SECURITY.md`](../SECURITY.md).

## 1. O que o site faz

Landing + gerador. O visitante: **escolhe o caminhão → informa o arquivo `.scs` do pack dele → digita o `@usuario` do Instagram → ajusta o visual e a posição do adesivo → clica em Gerar → baixa um `.scs`** e o coloca em `Documentos\Euro Truck Simulator 2\mod` (ativando-o **depois** do pack do caminhão).

Caminhões suportados: **Volvo FH5** (testado no jogo) e **Scania NTG** (cabines normal e super; **NÃO testado no jogo** — o site deve sinalizar como experimental). Volvo FH3/FH4 **não** é suportado (outra feature).

## 2. Decisão de arquitetura (já tomada)

**O visitante fornece o próprio pack; tudo roda no navegador; o site é estático.**

- O site **não hospeda nenhum arquivo do pack** (nem interiores). Só serve código e as medidas (`trucks/index.json` e `trucks/<id>/truck.json`).
- O navegador lê do `.scs` do usuário **apenas** os arquivos de interior necessários (índice + 2 a 4 arquivos de 4–6 MB), com `File.slice`; o pack (400–750 MB) **não** é carregado inteiro e **nada é enviado**.
- O mod gerado contém uma cópia alterada do interior **do pack do próprio usuário** e fica só no computador dele.
- `next.config`: `output: 'export'` (site 100 % estático) é viável. Nenhuma API de servidor é necessária.

## 3. Regras inegociáveis

1. **Nada do pack no repositório nem no site.** Nem `.scs`, nem `*.pmg`/`*.pmd` extraídos (o `.gitignore` bloqueia). O repositório é **público**. Só medidas numéricas (`truck.json`) entram.
2. **Nada do usuário sai da página.** Sem upload, sem analytics que enviem o `@usuario` ou o arquivo, sem recursos externos (fontes, scripts, imagens remotas).
3. **O mod só funciona com o pack do caminhão ativo antes dele.** O site precisa dizer isso, por caminhão.
   O site também deve dizer, de forma visível ao lado do botão Gerar, que o projeto **não replica nem distribui** os packs (é preciso informar o pack original para gerar ou atualizar o mod) e que o arquivo gerado é de **uso pessoal**: contém uma cópia alterada do interior do pack de quem o gerou e **não deve ser compartilhado nem publicado**. Texto de referência: o parágrafo "Uso pessoal" do `gerador.html`.4. **Não afirmar que o Scania NTG funciona no jogo** até haver teste registrado. Mensagem sugerida: "experimental — ainda não testado no jogo".
5. **Sanitização do `@usuario`** é feita pelo núcleo (`cleanHandle`); exibir sempre via React (texto), nunca `dangerouslySetInnerHTML`.
6. **Créditos** ao Tonho Nunes (autor dos packs) visíveis no site (ver [`../CREDITS.md`](../CREDITS.md)).

## 4. Dados que o site precisa (pasta `trucks/`)

```
trucks/
  index.json                 ["volvo_fh5","scania_ntg"]
  volvo_fh5/truck.json       ≈ 110 KB
  scania_ntg/truck.json      ≈ 142 KB
```

Copie `trucks/index.json` e `trucks/<id>/truck.json` para `public/trucks/` (e **só isso**; ignore os `.pmg/.pmd/.scs` que existirem localmente). Ids são `^[a-z0-9_-]+$`; **valide antes de montar uma URL**.

### Esquema do `truck.json`

```jsonc
{
  "id": "scania_ntg",
  "name": "Scania NTG (Tonho Nunes)",      // texto do seletor
  "label": "Scania NTG",                   // vai no nome do mod no jogo
  "packName": "Scania_NTG_Tonho_Nunes.scs",// nome do arquivo que o usuário deve informar (dica na tela)
  "part": "basic",                         // parte do interior que recebe a peça do adesivo
  "hookup": "set_dashbrd",                 // locator usado como referência de coordenadas
  "band": { "tTop": 0.0155, "tBottom": -0.03, "sMax": 0.08 },   // área utilizável do adesivo (m, plano do olho)
  "readme": ["...", "Ative este mod depois do pack Scania NTG (Tonho Nunes)."],
  "interiors": [
    { "file": "model",       "pmg": "vehicle/.../interior/model.pmg",            "pmd": "vehicle/.../model.pmd",       "patch": { /* mapa de projeção */ } },
    { "file": "model_super", "pmg": "vehicle/.../interior/super/model_super.pmg", "pmd": "vehicle/.../model_super.pmd", "patch": { /* outro mapa */ } }
  ]
}
```

- `pmg`/`pmd` = **caminho do arquivo dentro do pack** (é o que o leitor procura) e também o caminho dentro do mod gerado. **Não é URL.**
- `file` só serve às ferramentas de desenvolvimento (extração local); o site ignora.
- Cada interior tem o **seu** `patch` (cabines diferentes têm painéis diferentes). `band` limita e desenha a prévia.

## 5. Núcleo (lógica de geração) — reaproveitar, não reescrever

Fontes: [`tools/core_base.js`](../tools/core_base.js) (DDS/DXT5, mipmaps, ZIP, `cleanHandle`), [`tools/core_pack.js`](../tools/core_pack.js) (leitura do pack do usuário, HashFS v1) e [`tools/core_model.js`](../tools/core_model.js) (malha, PMG/PMD, integração ao interior, arquivos do mod). São scripts simples sem DOM.

**Módulo ES pronto:** `node tools/build_core_esm.js web/src/core/core.mjs` junta os três e exporta a API abaixo. **Verificado:** gera mods **idênticos** (mesmo SHA-256) aos da linha de comando, inclusive lendo direto dos packs. Rode de novo sempre que os três arquivos mudarem; **não edite a saída**.

| Função | Uso |
|---|---|
| `cleanHandle(s)` | Remove `@` inicial e tudo fora de `[A-Za-z0-9._]`; máx. 30 caracteres. |
| `hasHashFsEntry(file, path)` | `true` se o pack contém o caminho. Só consulta o índice (rápido). Lança `Error` pt-BR se o arquivo não for um pack `.scs` válido. |
| `readHashFsEntry(file, path)` | `Uint8Array` do arquivo dentro do pack (descomprime, com limite de tamanho). |
| `stickerLimits(width, band)` | `{ h, xRange, tLo, tHi }` — limites do adesivo na faixa (m). Usado na prévia. |
| `buildTruckModFiles(truck, interiors, rgba, w, h, handle, icon, opts)` | Devolve `[{ name, data }]` (os arquivos do mod). Lança `Error` com mensagem em pt-BR. |
| `makeZip(files)` | `Uint8Array` do `.scs` (ZIP sem compressão). |
| `mipChain(rgba, w, h)` | Níveis de mipmap; `[2]` de 1024×256 dá 256×64. |

`file` é um `File`/`Blob` (o do `<input type="file">`). O leitor usa `file.slice(a, b).arrayBuffer()` e `DecompressionStream('deflate-raw')` (Chrome/Edge atuais; Firefox 113+; Safari 16.4+).

Entradas de `buildTruckModFiles`:

- `truck`: o `truck.json`.
- `interiors`: `[{ pmgPath, pmdPath, pmg: Uint8Array, pmd: Uint8Array, patch, band }]` — `pmgPath/pmdPath/patch/band` vêm do `truck.json`; `pmg/pmd` vêm de `readHashFsEntry(file, pmgPath|pmdPath)`.
- `rgba`: `Uint8ClampedArray` 1024×256 RGBA da textura (`ctx.getImageData`), `w=1024`, `h=256`.
- `icon`: `{ rgba, w: 256, h: 64 }` — **não aparece no `.scs` final**, mas a assinatura ainda exige (dívida de limpeza). Pode ser a mesma imagem reduzida.
- `opts`: `{ width, xoff, yfrac }` — largura em **metros** (0,08–0,18), deslocamento lateral em metros (−0,06…0,06), altura `0…1` (0 = embaixo, 1 = no topo).

Garantias já embutidas: recusa `@usuario` vazio; recusa se a parte alvo não estiver visível em todas as variantes; **recusa se o adesivo sair a mais de 0,3 m do volante** (medição trocada).

Nome do arquivo baixado: `Insta_Sticker_Fixo_<id>_<usuario>.scs`.

## 6. Especificação da interface (espelhar o `gerador.html`)

Ordem: **Caminhão + Pack** → **Usuário/visual** → **Tamanho/posição + prévia da área** → **Prévia da textura + botões** → **Como usar**.

| Controle | Valores / regra |
|---|---|
| Caminhão | Lista de `index.json` → `truck.name`. Ao trocar: recalcula a largura máxima, a prévia e a dica do pack (`packName`). |
| Pack do caminhão (`.scs`) | `<input type="file" accept=".scs">`. Ao escolher: confere com `hasHashFsEntry` se o arquivo tem **todos** os interiores do caminhão selecionado. **Se for o pack de outro caminhão da lista, troca a seleção sozinho** e avisa ("Este arquivo é o pack do X; selecionei esse caminhão"). Se não for de nenhum: "Este arquivo não é o pack do X… confira o arquivo". Arquivo que nem é pack: mensagem do leitor. |
| Usuário | Texto, máx. 30, `cleanHandle` a cada digitação. Usar placeholder no site (o `gerador.html` traz um exemplo). |
| Fundo | `dark` (etiqueta escura com borda em degradê) · `none` (transparente, só logo e texto). |
| Ícone | `show` · `hide` (só o `@`). |
| Cor do ícone | `grad` (degradê Instagram) · `white` · `same` (igual ao texto) · `custom` (`#e1306c` padrão). Escondida se o ícone estiver oculto. |
| Cor do texto | `white` · `grad` · `custom` (`#ffffff` padrão). |
| Largura | 80…`max` mm, passo 5, padrão 140. **`max = min(180, floor(band.sMax·2000 / 5)·5)`** (FH5 = 180, NTG = 160). Se o valor atual passar do máximo, reduzir. |
| Posição lateral | −60…60 mm, passo 5, padrão 0 (o núcleo limita ao que cabe; mostrar "(limite)"). |
| Altura | 0…100 %, passo 5, padrão 100 ("no topo"). |

**Gerar:** sem pack → "Selecione o arquivo .scs do pack do caminhão primeiro."; pack errado → recusar (não gerar). **Fixe o caminhão e as opções no início do clique** (`const entry = current, opts = ...`): se o usuário trocar a seleção durante a geração, os dados não podem se misturar (bug real já corrigido no `gerador.html`). Desabilitar o botão durante a geração; erros do núcleo vão para a linha de status. Salvar com `Blob` + `<a download>` (opcional: `showSaveFilePicker` com fallback).

**Textura (canvas 1024×256):** reproduzir a função `draw()` do `gerador.html` (etiqueta arredondada, logo do Instagram desenhado por formas — **não usar arquivos da marca** —, texto em `700 Npx "Segoe UI", Arial, sans-serif`, redução do tamanho para caber, sombra leve). Fontes diferentes mudam só a aparência da textura.

**Prévia da área:** o retângulo da faixa (`band`) com o adesivo na posição calculada por `stickerLimits`; fórmulas em `drawArea()` do `gerador.html`. Rótulo fixo "painel de instrumentos" acima.

Textos de ajuda ("Como usar", "No jogo", "Atenção"): copiar do `gerador.html`.

## 7. Estrutura sugerida no Next

```
web/
  next.config.mjs                 // output: 'export'; headers de CSP (seção 8)
  public/trucks/index.json, <id>/truck.json     // seção 4 (só isso)
  src/core/core.mjs               // GERADO por tools/build_core_esm.js
  src/lib/trucks.ts               // fetch + validação de ids + cache
  src/lib/sticker.ts              // drawSticker(ctx, settings) — port de draw()
  src/app/page.tsx                // landing
  src/app/gerador/page.tsx
  src/components/{TruckSelect,PackPicker,StickerForm,StickerCanvas,AreaPreview,GenerateButton}.tsx
```

- Estado do formulário em um único `useReducer`; `drawSticker` pura e testável.
- Geração ≈ 0,2–0,3 s (leitura do pack ≈ 70–80 ms): pode ficar na thread principal; um Web Worker é opcional.
- Ler os interiores **só ao gerar** (e a checagem do pack ao escolher o arquivo).

## 8. Segurança (obrigatório)

- **CSP** restritivo no `next.config` (fecha a lacuna #1 do `SECURITY.md`): sem `connect-src` externo; `img-src 'self' data: blob:`. O Next injeta scripts inline; use nonce/hash conforme a doc do Next para manter `script-src` sem `unsafe-inline`, se possível.
- Validar ids de caminhão contra `index.json` e `^[a-z0-9_-]+$`.
- Nenhum dado do usuário em URL, log ou analytics. O arquivo do pack nunca é enviado.
- O leitor já valida o cabeçalho (`SCS#`/CITY), o índice e os offsets e limita a descompressão (64 MB `.pmg`, 4 MB demais); não remova esses limites.

## 9. Como provar que está certo (testes de aceitação)

Entrada fixa: `tools/sticker_b.png` (1024×256), usuário `teste123`, largura 140 mm, deslocamento 0, altura 100 %. Gerar com o núcleo **lendo o interior de um pack real** e comparar o **SHA-256 do `.scs`**:

| Caminhão | Pack de teste | SHA-256 esperado |
|---|---|---|
| `volvo_fh5` | `Pack Acessorios dos Volvo_FH5.scs` | `8a9f12c2ffc655c68113fe38e737582aa6e3693916f601c9af94104d8edcc402` |
| `scania_ntg` | `Scania_NTG_Tonho_Nunes.scs` | `b72b9c74b650dce5711ffd3368bf8cda2e26fe37c121dd3dfad5797d3de91b53` |

(Valores de `node tools/make_fixed.js …` e também de `readHashFsEntry` direto do pack, com `package_version "1.0"`. Se mudar o formato do mod ou a versão, **recalcule e atualize esta tabela**.) Em Node ≥ 20, `await fs.openAsBlob(caminhoDoPack)` dá um `Blob` que serve de `file`; para decodificar o PNG use `tools/png.js`. Os packs não estão no repositório: o dono tem os arquivos.

Casos de pack (comportamento que a interface precisa ter; todos verificados no `gerador.html`):
- Pack FH5 com FH5 selecionado → "reconhecido"; gera 17 arquivos (6 interiores), ≈ 33,16 MB (valor do `make_fixed.js`; não reconferido no navegador).
- Pack NTG com FH5 selecionado → troca para NTG sozinho; gera 9 arquivos, ≈ 8,28 MB.
- Pack FH3/FH4 (ou qualquer outro `.scs`) → recusado ("não é o pack do …").
- Arquivo que não é `.scs` (ex.: PNG) → "Este arquivo não é um pack .scs do jogo."

Invariantes do mod (conferidos para o NTG por script; valem para qualquer caminhão):
- Cada interior ganha **exatamente uma peça** e **um material** a mais; as peças originais ficam idênticas (mesmos vértices, índices e material), só deslocadas quando entram no meio da tabela.
- A parte alvo cresce +1; as demais partes só mudam o índice inicial se vierem depois da inserção.

## 10. Armadilhas conhecidas

- O gerador **não funciona por `file://`** (o navegador bloqueia o `fetch` das medidas); por isso existe `node tools/serve.js`. No site isso some, mas teste sempre por `http`.
- Dois mods de caminhões diferentes ativos juntos usam o **mesmo caminho de material** (`insta_sticker_wheel`): vale o último. Se importar no site, separar o `MOD_DIR` por caminhão em `core_model.js` (muda o formato → atualizar os hashes).
- `core_*.js` usam um único escopo de script (nada de `import`); por isso o módulo ES é **gerado por concatenação**. Não importe os arquivos soltos.
- Não ler o pack inteiro com `arrayBuffer()`: use sempre `slice` (o leitor já faz).
- Finais de linha: o Windows costuma gerar CRLF; o repositório pede LF (`.gitattributes`).
- `buildModFiles` ainda monta um acessório-base legado (usado só para aproveitar o modelo/material); não confunda com o mod final (`buildTruckModFiles`).

## 11. Decisões que são do dono do projeto (não decidir sozinho)

1. Domínio, hospedagem e idiomas (pt-BR e en?).
2. Quando o Scania NTG sai de "experimental" (depende de teste no jogo).
3. Suporte ao FH3/FH4 (outra feature).
4. Licença do site (os projetos irmãos usam PolyForm Noncommercial 1.0.0).
5. Avisar o Tonho Nunes sobre o projeto (cortesia; o site não redistribui o pack dele).

## 12. Definição de pronto

- [ ] `node tools/build_core_esm.js` roda e o módulo é usado sem edição manual.
- [ ] Hashes da seção 9 batem para os dois caminhões, lendo de um pack real.
- [ ] Interface cobre todos os controles da seção 6, incluindo reconhecimento/recusa do pack e a troca automática de caminhão.
- [ ] CSP aplicado; nenhuma chamada a domínio externo (aba Rede só com o próprio domínio; o arquivo do pack não aparece em nenhuma requisição).
- [ ] O aviso "ative o pack do caminhão antes do mod" e o selo "experimental" no NTG aparecem; créditos ao Tonho Nunes visíveis.
- [ ] Nenhum arquivo de pack (`.scs`, `.pmg`, `.pmd`) no repositório nem em `public/`.
- [ ] Testado em Chrome e Edge atualizados.
