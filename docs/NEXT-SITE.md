# Handoff: levar o gerador para o site (Next.js + React)

Documento para quem (pessoa ou agente) vai implementar a página do gerador no site. Leia inteiro antes de começar. O que está aqui foi **verificado no código**; o que ainda é suposição está marcado.

- Repositório: `khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard` (**privado**). Trabalhe a partir da branch **`dev`**; a tag da beta é `v0.3.0-beta+ets2.1.62`.
- Referência de interface e comportamento: [`gerador.html`](../gerador.html) (funciona hoje; é a especificação executável).
- Contexto do projeto e regras de commit: `CLAUDE.md` (só existe na `dev`). Arquitetura geral: [`ENGINEERING.md`](ENGINEERING.md). Segurança: [`../SECURITY.md`](../SECURITY.md).

## 1. O que o site faz

Landing + gerador. O visitante: **escolhe o caminhão → digita o `@usuario` do Instagram → ajusta o visual e a posição do adesivo → clica em Gerar → baixa um `.scs`** e o coloca em `Documentos\Euro Truck Simulator 2\mod` (ativando-o **depois** do pack do caminhão).

Caminhões suportados na beta: **Volvo FH5** (testado no jogo) e **Scania NTG** (cabines normal e super; **NÃO testado no jogo** — o site deve sinalizar como experimental). Volvo FH3/FH4 **não** é suportado (outra feature).

## 2. Decisão de arquitetura (recomendada)

**Gerar o mod no navegador do visitante, site estático.** É o que o `gerador.html` já faz, em ≈ 0,2 s, sem servidor:

- `next.config`: `output: 'export'` (site 100% estático) é viável.
- Nada do visitante é enviado; o site só serve arquivos estáticos.
- Os dados dos caminhões ficam em `public/trucks/` e são lidos com `fetch` do mesmo domínio.

Alternativa (só se precisar esconder o download direto dos interiores): rota `POST /api/generate` no servidor. Não vale muito: o mod entregue **já contém** a cópia alterada do interior. E o `.scs` tem 6–8 MB (confira o limite de resposta da hospedagem; na Vercel funções comuns limitam ≈ 4,5 MB, exigiria streaming).

## 3. Regras inegociáveis

1. **Direitos.** Os interiores (`*.pmg`/`*.pmd`) e as medições (`truck.json`) derivam do pack do **Tonho Nunes**. Só colocar `public/trucks/` no ar **com autorização dele** (ver [`../CREDITS.md`](../CREDITS.md)). Enquanto o repositório do site for privado, tudo bem; antes de publicar, pedir a autorização. Nunca versionar os packs `.scs` inteiros (≈ 1,6 GB): só os arquivos listados na seção 4.
2. **Nada do usuário sai da página.** Sem upload, sem analytics que enviem o `@usuario`, sem recursos externos (fontes, scripts, imagens remotas).
3. **O mod só funciona com o pack do caminhão ativo antes dele.** O site precisa dizer isso, por caminhão.
4. **Não afirmar que o Scania NTG funciona no jogo** até haver teste registrado. Mensagem sugerida: "experimental — ainda não testado no jogo".
5. **Sanitização do `@usuario`** é feita pelo núcleo (`cleanHandle`); exibir sempre via React (texto), nunca `dangerouslySetInnerHTML`.

## 4. Dados que o site precisa (pasta `trucks/`)

```
trucks/
  index.json                      ["volvo_fh5","scania_ntg"]
  volvo_fh5/
    truck.json                    110 KB
    interior.pmg                  5,6 MB   (≈ 24_gt.pmg do pack FH5)
    interior.pmd                  4,7 KB
  scania_ntg/
    truck.json                    142 KB
    model.pmg                     4,2 MB   (cabine normal)
    model.pmd                     17 KB
    model_super.pmg               3,7 MB   (cabine super)
    model_super.pmd               13 KB
```

- `truck.json`, `index.json` e os scripts estão no Git. Os `*.pmg`/`*.pmd` **não** (`.gitignore`): copie da máquina do dono, ou regenere com `node tools/extract_truck.js <pack.scs> trucks/<id>` (o `truck.json` da pasta diz quais arquivos extrair).
- Ids e nomes de arquivo são `^[a-z0-9_-]+$`; **valide antes de montar uma URL** (o `gerador.html` já faz).
- Total ≈ 14 MB. Sirva com cache longo (`immutable`) e nomes com hash, ou invalide ao trocar.

### Esquema do `truck.json`

```jsonc
{
  "id": "scania_ntg",
  "name": "Scania NTG (Tonho Nunes)",      // texto do seletor
  "label": "Scania NTG",                   // vai no nome do mod no jogo
  "part": "basic",                         // parte do interior que recebe a peça do adesivo
  "hookup": "set_dashbrd",                 // locator usado como referência de coordenadas
  "band": { "tTop": 0.0155, "tBottom": -0.03, "sMax": 0.08 },   // área utilizável do adesivo (m, plano do olho)
  "readme": ["...", "Ative este mod depois do pack Scania NTG (Tonho Nunes)."],   // última linha = aviso mostrado ao usuário
  "interiors": [
    { "file": "model",       "pmg": "vehicle/.../interior/model.pmg",            "pmd": "vehicle/.../model.pmd",       "patch": { /* mapa de projeção */ } },
    { "file": "model_super", "pmg": "vehicle/.../interior/super/model_super.pmg", "pmd": "vehicle/.../model_super.pmd", "patch": { /* outro mapa */ } }
  ]
}
```

Cada interior tem o **seu** `patch` (cabines diferentes têm painéis diferentes). `file` = nome local do `.pmg/.pmd`; `pmg`/`pmd` = caminho **dentro do mod** (não é URL). O `band` serve para limitar e desenhar a prévia.

## 5. Núcleo (lógica de geração) — reaproveitar, não reescrever

Fontes: [`tools/core_base.js`](../tools/core_base.js) (DDS/DXT5, mipmaps, ZIP, `cleanHandle`) e [`tools/core_model.js`](../tools/core_model.js) (malha, PMG/PMD, integração ao interior, arquivos do mod). São scripts simples sem DOM.

**Módulo ES pronto:** `node tools/build_core_esm.js web/src/core/core.mjs` junta os dois arquivos e exporta a API abaixo. **Verificado:** gera mods idênticos (mesmo SHA-256) aos da linha de comando. Rode de novo sempre que `core_base.js`/`core_model.js` mudarem; **não edite a saída**.

API usada pela página:

| Função | Uso |
|---|---|
| `cleanHandle(s)` | Remove `@` inicial e tudo fora de `[A-Za-z0-9._]`; máx. 30 caracteres. |
| `stickerLimits(width, band)` | `{ h, xRange, tLo, tHi }` — limites do adesivo na faixa (m). Usado na prévia. |
| `buildTruckModFiles(truck, interiors, rgba, w, h, handle, icon, opts)` | Devolve `[{ name, data }]` (os arquivos do mod). Lança `Error` com mensagem em pt-BR. |
| `makeZip(files)` | `Uint8Array` do `.scs` (ZIP sem compressão). |
| `mipChain(rgba, w, h)` | Níveis de mipmap; `[2]` de 1024×256 dá 256×64. |

Entradas de `buildTruckModFiles`:

- `truck`: o `truck.json` carregado.
- `interiors`: `[{ pmgPath, pmdPath, pmg: Uint8Array, pmd: Uint8Array, patch, band }]` — `pmgPath/pmdPath/patch/band` vêm do `truck.json`; `pmg/pmd` são os bytes buscados.
- `rgba`: `Uint8ClampedArray` 1024×256 RGBA da textura (`ctx.getImageData`), `w=1024`, `h=256`.
- `icon`: `{ rgba, w: 256, h: 64 }` — hoje **não aparece no `.scs` final**, mas a assinatura ainda exige (dívida de limpeza). Pode passar a mesma imagem reduzida para 256×64.
- `opts`: `{ width, xoff, yfrac }` — largura em **metros** (0,08–0,18), deslocamento lateral em metros (−0,06…0,06) e altura `0…1` (0 = embaixo, 1 = no topo).

Garantias já embutidas: recusa `@usuario` vazio; recusa se a parte alvo não estiver visível em todas as variantes; **recusa se o adesivo sair a mais de 0,3 m do volante** (medição trocada).

Nome do arquivo baixado: `Insta_Sticker_Fixo_<id>_<usuario>.scs`.

## 6. Especificação da interface (espelhar o `gerador.html`)

Ordem: **Caminhão** → **Usuário/visual** → **Tamanho/posição + prévia da área** → **Prévia da textura + botões** → **Como usar**.

| Controle | Valores / regra |
|---|---|
| Caminhão | Lista de `index.json` → `truck.name`. Ao trocar: recalcula a largura máxima, a prévia e o aviso (`readme` última linha). |
| Usuário | Texto, máx. 30, `cleanHandle` a cada digitação. Padrão de exemplo: `khenrique99` (trocar por placeholder no site). |
| Fundo | `dark` (etiqueta escura com borda em degradê) · `none` (transparente, só logo e texto). |
| Ícone | `show` · `hide` (só o `@`). |
| Cor do ícone | `grad` (degradê Instagram) · `white` · `same` (igual ao texto) · `custom` (`#e1306c` padrão). Escondida se o ícone estiver oculto. |
| Cor do texto | `white` · `grad` · `custom` (`#ffffff` padrão). |
| Largura | 80…`max` mm, passo 5, padrão 140. **`max = min(180, floor(band.sMax·2000 / 5)·5)`** (FH5 = 180, NTG = 160). Se o valor atual passar do máximo, reduzir. |
| Posição lateral | −60…60 mm, passo 5, padrão 0 (o núcleo limita ao que cabe na faixa; mostrar "(limite)"). |
| Altura | 0…100 %, passo 5, padrão 100 ("no topo"). |

**Textura (canvas 1024×256):** reproduzir a função `draw()` do `gerador.html` (etiqueta arredondada, logo do Instagram desenhado por formas — **não usar arquivos da marca** —, texto em `700 Npx "Segoe UI", Arial, sans-serif`, redução do tamanho para caber, sombra leve). Fontes diferentes mudam só a aparência da textura, não a geração.

**Prévia da área:** o retângulo da faixa (`band`) com o adesivo desenhado na posição calculada por `stickerLimits`; fórmulas em `drawArea()` do `gerador.html`. Rótulo fixo "painel de instrumentos" acima.

**Gerar:** ler o canvas (`willReadFrequently`), carregar os interiores do caminhão (cache em memória), chamar o núcleo, `makeZip`, baixar com `Blob` + `<a download>` (opcional: `showSaveFilePicker` quando existir, com fallback). Desabilitar o botão durante a geração; erros do núcleo vão para a linha de status. Textos de ajuda: copiar de "Como usar" do `gerador.html` (instalar em `Documentos\Euro Truck Simulator 2\mod`; ativar o pack **e depois** o mod).

## 7. Estrutura sugerida no Next

```
web/
  next.config.mjs                 // output: 'export'; headers de CSP (ver seção 8)
  public/trucks/...               // seção 4 (cache longo)
  src/core/core.mjs               // GERADO por tools/build_core_esm.js
  src/lib/trucks.ts               // fetch + validação de ids + cache
  src/lib/sticker.ts              // drawSticker(ctx, settings) — port de draw()
  src/app/page.tsx                // landing
  src/app/gerador/page.tsx
  src/components/{TruckSelect,StickerForm,StickerCanvas,AreaPreview,GenerateButton}.tsx
```

- Estado do formulário em um único `useReducer`; `drawSticker` pura e testável.
- A geração leva ≈ 0,2 s: pode ficar na thread principal; um Web Worker é opcional.
- Carregar interiores só ao gerar (não no carregamento da página) e em paralelo (`Promise.all`).

## 8. Segurança (obrigatório)

- **CSP** restritivo no `next.config` (fecha a lacuna #1 do `SECURITY.md`): `default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'` (ajustar se o Next exigir) e **sem** `connect-src` externo. Next injeta scripts inline; use nonce/hash conforme a doc do Next para manter `script-src` sem `unsafe-inline`, se possível.
- Validar ids de caminhão contra `index.json` e `^[a-z0-9_-]+$`.
- Nenhum dado do usuário em URL, log ou analytics.
- Não expor os `.scs` (não os copie para `public/`).

## 9. Como provar que está certo (testes de aceitação)

Entrada fixa: `tools/sticker_b.png` (1024×256), usuário `teste123`, largura 140 mm, deslocamento 0, altura 100 %. Gerar com o núcleo e comparar o **SHA-256 do `.scs`**:

| Caminhão | SHA-256 esperado |
|---|---|
| `volvo_fh5` | `00d2b300219711a2ddb079dee21a7a7e382f98bd0873682dff4638a3a0cdddbc` |
| `scania_ntg` | `a67a643bfbff3fefd3aa86ae33eb32a1d04a8e68179f03340ddc293694abbc5f` |

(São os valores de `node tools/make_fixed.js trucks/<id> tools/sticker_b.png saida.scs teste123 140 0 100`, com `package_version "0.3"`. Se mudar o formato do mod ou a versão, **recalcule e atualize esta tabela**.) Para decodificar o PNG num teste em Node, use `tools/png.js`.

Invariantes do mod (conferidos para o NTG por script; valem para qualquer caminhão):
- Cada interior ganha **exatamente uma peça** e **um material** a mais; as peças originais ficam idênticas (mesmos vértices, índices e material), só deslocadas quando entram no meio da tabela.
- A parte alvo cresce +1; as demais partes só mudam o índice inicial se vierem depois da inserção.

Smoke no navegador: abrir `/gerador`, escolher cada caminhão, gerar; o arquivo deve ter o tamanho aproximado de **5,97 MB (FH5)** e **8,28 MB (NTG)**, com **7** e **9** arquivos dentro.

## 10. Armadilhas conhecidas

- O gerador **não funciona por `file://`** (o navegador bloqueia o `fetch`); por isso existe `node tools/serve.js` no repositório. No site isso some, mas teste sempre por `http`.
- Dois mods de caminhões diferentes ativos juntos usam o **mesmo caminho de material** (`insta_sticker_wheel`): vale o último. Se isso importar no site, separar o `MOD_DIR` por caminhão em `core_model.js` (muda o formato → atualizar os hashes).
- `core_model.js`/`core_base.js` usam um único escopo de script (nada de `import`); por isso o módulo ES é **gerado por concatenação**. Não tente importar os arquivos soltos.
- Finais de linha: o Windows costuma gerar CRLF; o repositório pede LF (`.gitattributes`). Os `.pmg/.pmd` são binários e não podem ser normalizados.
- `buildModFiles` ainda monta um acessório-base legado (usado só para aproveitar o modelo/material); não confunda com o mod final (`buildTruckModFiles`).

## 11. Decisões que são do dono do projeto (não decidir sozinho)

1. Autorização do Tonho Nunes para publicar medições e interiores (bloqueia o ir ao ar).
2. Domínio, hospedagem e idiomas (pt-BR e en?).
3. Quando o Scania NTG sai de "experimental" (depende de teste no jogo).
4. Suporte ao FH3/FH4 (outra feature).
5. Licença do site (os projetos irmãos usam PolyForm Noncommercial 1.0.0).

## 12. Definição de pronto

- [ ] `node tools/build_core_esm.js` roda e o módulo é usado sem edição manual.
- [ ] Hashes da seção 9 batem para os dois caminhões.
- [ ] Interface cobre todos os controles da seção 6, com limites e mensagens iguais às do `gerador.html`.
- [ ] CSP aplicado; nenhuma chamada a domínio externo (aba Rede do navegador vazia, só o próprio domínio).
- [ ] O aviso "ative o pack do caminhão antes do mod" e o selo "experimental" no NTG aparecem.
- [ ] `trucks/*.pmg|pmd` fora do Git do repositório público; `.scs` de packs em lugar nenhum do site.
- [ ] Testado em Chrome e Edge atualizados.
