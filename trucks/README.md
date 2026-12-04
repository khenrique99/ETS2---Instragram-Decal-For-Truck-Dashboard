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
| `volvo_fh5/` | `Pack Acessorios dos Volvo_FH5.scs` | 2026 Facelift: `24_gt` (média), `24_gt_xl` (alta), `24_slp` (baixa) · 2021: `gt`, `gt_xl`, `slp` | `part_24` (2026) e `part` (2021) |
| `scania_ntg/` | `Scania_NTG_Tonho_Nunes.scs` | `model` (cabine normal) e `model_super` (cabine super) | `basic` (cada cabine tem a sua medição) |
| FH3/FH4 | `Pack Acessorios dos Volvos_FH3_FH4.scs` | — | **Não suportado:** o pack só tem acessórios; a cabine está nos arquivos do jogo. |

## O que é `truck.json`

`id`, `name`, `label`, `packName` (nome do arquivo que o usuário deve informar), `part`, `hookup`, `band` (região do adesivo no plano do olho), `readme` e `interiors[]` com
`file` (nome local para as ferramentas de desenvolvimento), `pmg`/`pmd` (caminho **dentro do pack**; é o que o gerador procura), `part` (parte alvo **deste** interior; sem ele vale a do caminhão) e `patch` (mapa de projeção).
O `patch` pode ficar no nível do caminhão (vale para todos os interiores sem `patch` próprio; é o caso do FH5, onde os 6 interiores deram o mesmo mapa, ≤ 0,02 mm) ou por interior (Scania: cabines diferentes têm painéis diferentes).
O núcleo recusa a geração se o adesivo ficar longe do volante do interior (medição trocada).

## Uso de desenvolvimento (testes e medições)

Os `.pmg/.pmd` extraídos e os packs `.scs` inteiros podem ficar nestas pastas, mas **são ignorados pelo Git** (`trucks/*/*.pmg`, `trucks/*/*.pmd`, `trucks/**/*.scs`): o repositório é público e não pode ter arquivos do pack.

```powershell
node tools/extract_truck.js "C:\caminho\Pack Acessorios dos Volvo_FH5.scs" trucks/volvo_fh5      # gera <file>.pmg/pmd de cada interior (local)
node tools/make_fixed.js trucks/volvo_fh5 tools/sticker_b.png dist/teste.scs usuario 140 0 100   # gera o mod pela linha de comando
```

## Inventário de interiores (`tools/map_original_trucks.js`)

Lista todos os interiores que existem nos saves e nos `.scs` instalados, o `model:` real de cada um e se o projeto já cobre (`coveredBy`) ou se falta medir (`pending`). Só lê; escreve apenas o relatório em `dist/original-truck-interiors.json` (git-ignorado).

```powershell
node tools/map_original_trucks.js                                   # acha sozinho Documentos, jogo (Steam) e trucks/*/*.scs
node tools/map_original_trucks.js --docs "D:\Docs\Euro Truck Simulator 2" --game "D:\Steam\steamapps\common\Euro Truck Simulator 2"
node tools/map_original_trucks.js --pack "C:\caminho\outro_pack.scs" --no-scan   # só o que os saves citam
```

- Também aceita `ETS2_DOCS_DIR` e `ETS2_GAME_DIR`. Lê HashFS v1 (packs do Tonho) e ZIP (mods comuns); o leitor está em `tools/packfs.js`.
- **Estado em 2026-12-04** (packs locais: FH5, Scania NTG, FH3/FH4): os 8 modelos dos interiores do Tonho (FH5 ×6, Scania ×2) saem `coveredBy`; falta o jogo base. `model-not-found` = `volvo_fh16_2009/.../cab_ab`, `cab_c`, `volvo_fh16_2012/.../gt`, `gt_xl`, `slp` (FH3/FH4) e `volvo_fh_2021/interior/uk/{gt,gt_xl,slp}` (FH5 UK): estão no `vehicle.scs` do jogo base.
- **Limitação principal:** os `.scs` do jogo base atual (`def.scs`, `vehicle.scs`…) são **HashFS v2** (tabela de entradas e metadados comprimidos). A ferramenta os detecta e avisa (`supported: false`), mas ainda **não os lê**. Falta escrever o leitor v2 em `tools/packfs.js` (só leitura: tabela de entradas → metadados → dados) e testá-lo com os arquivos reais; nada foi testado com v2 neste repositório.
- Saves em formato binário/criptografado (`ScsC`, `3nK`) são ignorados com aviso; no `config.cfg` use `uset g_save_format "2"` e salve de novo.
- O relatório mostra o `.sii` de cada interior (`definitions`, em ordem de carga; o último vence), o `.pmg/.pmd` (`pmg`, `pmd`) e em quais packs eles estão (`pmgPacks`, `pmdPacks`).

## Novo caminhão

1. Achar o caminho do interior dentro do pack (o HashFS só guarda hashes; os `.sii` do pack citam o `model:` do interior) e a parte visível em todas as variantes.
2. Escrever um `measure.json` (olho/alvo relativos ao volante, peças que recebem o raio, grade), extrair o interior e rodar
   `node tools/make_patch2.js <interior.pmg> <interior.pmd> <saida.json> <measure.json>`.
3. Montar o `truck.json`, acrescentar o id ao `index.json`, conferir a estrutura do mod gerado com `node tools/test_truck.js trucks/<id>` (peças originais idênticas, parte alvo +1, material em todos os looks, adesivo assentado) e testar no jogo.

Medição do FH5 (referência): os de 2026 usam o padrão do `make_patch2.js` (olho `(0,-0.02,0.30)`, peças 0–19 e 49–75); os de 2021 usam `volvo_fh5/measure_2021.json` (peças da parte `part`, sem vidro/`shadowonly`/`decal`). Antes de reaproveitar um mapa em outro interior, **meça e compare**: aqui as peças laterais da capa diferem entre `24_gt`, `24_gt_xl` e `24_slp`, e só a medição mostrou que a área do adesivo não muda.
