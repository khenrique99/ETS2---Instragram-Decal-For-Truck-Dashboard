# trucks/ — interiores-base dos caminhões (não versionados)

Aqui ficam os arquivos do caminhão que servem de base para gerar o mod. O usuário final **não** envia nem precisa ter o pack:
o gerador lê esta pasta e devolve o `.scs` pronto.

## Onde colocar

```
trucks/
  volvo_fh5/              ← um diretório por caminhão (id = nome da pasta)
    interior.pmg          ← 24_gt.pmg do Pack Acessórios dos Volvos FH5 (Tonho Nunes)
    interior.pmd          ← 24_gt.pmd do mesmo pack
```

Os nomes são fixos: `interior.pmg` e `interior.pmd`. Os `.pmg`/`.pmd` estão no `.gitignore` (arquivos de terceiros; só versionar com autorização do autor — ver [`CREDITS.md`](../CREDITS.md)).

## Como preencher

Com o pack em mãos, extraia só os dois arquivos:

```powershell
node tools/extract_truck.js "C:\caminho\Pack Acessorios dos Volvo_FH5.scs" trucks/volvo_fh5
```

Ou copie à mão: caminho dentro do pack `vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmg` e `.pmd`, salvos como `interior.pmg` e `interior.pmd`.

## Como testar

```powershell
node tools/make_fixed.js trucks/volvo_fh5 tools/sticker_b.png dist/teste.scs usuario 140 0 100
```

Ative o `.scs` gerado depois do pack no Gerenciador de Mods (roteiro: [`docs/TESTE-NO-JOGO.md`](../docs/TESTE-NO-JOGO.md)).

## Caminhões suportados

| Pasta | Pack (Tonho Nunes) | Interiores usados | Parte que recebe o adesivo |
|---|---|---|---|
| `volvo_fh5/` | Pack Acessórios dos Volvos FH5 | `24_gt` (→ `interior.pmg/pmd`) | `part_24` |
| `scania_ntg/` | Scania NTG | `model` (cabine normal) e `model_super` (cabine super) | `basic` (cada cabine tem a sua medição) |
| `volvo_fh3-fh4/` | Pack Acessórios dos Volvos FH3/FH4 | — | **Não suportado:** o pack só tem acessórios; a cabine está nos arquivos do jogo. |

Os packs `.scs` inteiros podem ficar nessas pastas (ficam fora do Git por `trucks/**/*.scs`).

## Como o gerador usa esta pasta

`trucks/index.json` lista os ids (`["volvo_fh5","scania_ntg"]`); o `gerador.html` busca `index.json`, o `truck.json` e os `.pmg/.pmd` de cada caminhão do mesmo servidor (`node tools/serve.js`). O `serve.js` só entrega essa lista; os packs `.scs` nunca saem dele. Caminhão novo = pasta nova + id no `index.json`.

## Preencher uma pasta (ex.: `scania_ntg`)

```powershell
node tools/extract_truck.js trucks/scania_ntg/Scania_NTG_Tonho_Nunes.scs trucks/scania_ntg   # gera model.pmg/pmd e model_super.pmg/pmd
node tools/make_fixed.js trucks/scania_ntg tools/sticker_b.png dist/ntg.scs usuario 140 0 100
```

`truck.json` (versionado; só medidas numéricas e caminhos): `part`, `hookup`, `band` (região do adesivo no plano do olho), `readme` e `interiors[]` com
`file` (nome local), `pmg`/`pmd` (caminho dentro do pack) e `patch` (mapa de projeção **por interior**: cabines diferentes têm painéis diferentes).
A medição sai de `node tools/make_patch2.js <interior.pmg> <interior.pmd> <saida.json> <measure.json>` (`measure.json`: olho/alvo relativos ao volante, peças que recebem o raio, grade).
O núcleo recusa a geração se o adesivo ficar longe do volante do interior (medição trocada).

## Novo caminhão

1. Achar o caminho do interior no pack (o HashFS só guarda hashes; os `.sii` do pack citam o `model:` do interior) e as peças/parte visíveis em todas as variantes.
2. Escrever `measure.json`, rodar `make_patch2.js` por interior e montar o `truck.json`.
3. Conferir a estrutura (peças originais idênticas, parte alvo +1) e testar no jogo.
