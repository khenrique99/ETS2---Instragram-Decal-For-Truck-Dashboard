# trucks/ — medidas de cada caminhão

Cada pasta tem o `truck.json` de um caminhão (**versionado**: só medidas numéricas) e, localmente, os arquivos de interior extraídos do pack (**não versionados**).
O gerador **não usa** os interiores desta pasta: o usuário informa o `.scs` do próprio pack e o navegador lê os interiores de lá.

```
trucks/
  index.json                 ["volvo_fh5","scania_ntg"]   (lista que o gerador mostra)
  volvo_fh5/truck.json       medidas + parte alvo + nome do pack
  scania_ntg/truck.json
```

## Caminhões suportados

| Pasta | Pack (Tonho Nunes) | Interiores usados | Parte que recebe o adesivo |
|---|---|---|---|
| `volvo_fh5/` | `Pack Acessorios dos Volvo_FH5.scs` | `24_gt` | `part_24` |
| `scania_ntg/` | `Scania_NTG_Tonho_Nunes.scs` | `model` (cabine normal) e `model_super` (cabine super) | `basic` (cada cabine tem a sua medição) |
| FH3/FH4 | `Pack Acessorios dos Volvos_FH3_FH4.scs` | — | **Não suportado:** o pack só tem acessórios; a cabine está nos arquivos do jogo. |

## O que é `truck.json`

`id`, `name`, `label`, `packName` (nome do arquivo que o usuário deve informar), `part`, `hookup`, `band` (região do adesivo no plano do olho), `readme` e `interiors[]` com
`file` (nome local para as ferramentas de desenvolvimento), `pmg`/`pmd` (caminho **dentro do pack**; é o que o gerador procura) e `patch` (mapa de projeção **por interior**: cabines diferentes têm painéis diferentes).
O núcleo recusa a geração se o adesivo ficar longe do volante do interior (medição trocada).

## Uso de desenvolvimento (testes e medições)

Os `.pmg/.pmd` extraídos e os packs `.scs` inteiros podem ficar nestas pastas, mas **são ignorados pelo Git** (`trucks/*/*.pmg`, `trucks/*/*.pmd`, `trucks/**/*.scs`): o repositório é público e não pode ter arquivos do pack.

```powershell
node tools/extract_truck.js "C:\caminho\Pack Acessorios dos Volvo_FH5.scs" trucks/volvo_fh5      # gera interior.pmg/pmd (local)
node tools/make_fixed.js trucks/volvo_fh5 tools/sticker_b.png dist/teste.scs usuario 140 0 100   # gera o mod pela linha de comando
```

## Novo caminhão

1. Achar o caminho do interior dentro do pack (o HashFS só guarda hashes; os `.sii` do pack citam o `model:` do interior) e a parte visível em todas as variantes.
2. Escrever um `measure.json` (olho/alvo relativos ao volante, peças que recebem o raio, grade), extrair o interior e rodar
   `node tools/make_patch2.js <interior.pmg> <interior.pmd> <saida.json> <measure.json>`.
3. Montar o `truck.json`, acrescentar o id ao `index.json`, conferir a estrutura do mod gerado (peças originais idênticas, parte alvo +1) e testar no jogo.
