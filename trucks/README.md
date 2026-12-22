# trucks/ — medidas de cada caminhão

Cada pasta tem o `truck.json` de um caminhão (**versionado**: configuração e medidas numéricas) e, localmente, os arquivos de interior extraídos do pack ou do jogo (**não versionados**).
O gerador lê os modelos selecionados direto dos `.scs` informados pelo usuário. FH3/FH4 também validam as definições no pack do Tonho.

```
trucks/
  index.json                 lista que o gerador mostra
  volvo_fh5/truck.json       medidas + parte alvo + nome do pack
  scania_ntg/truck.json
  volvo_fh3/truck.json       medidas + modelos do base_vehicle.scs
  volvo_fh4/truck.json
```

## Caminhões suportados

| Pasta | Pack (Tonho Nunes) | Interiores usados | Parte que recebe o adesivo |
|---|---|---|---|
| `volvo_fh5/` | `Pack Acessorios dos Volvo_FH5.scs` | 2026 Facelift: `24_gt` (média), `24_gt_xl` (alta), `24_slp` (baixa) · 2021: `gt`, `gt_xl`, `slp` | `part_24` (2026) e `part` (2021) |
| `scania_ntg/` | `Scania_NTG_Tonho_Nunes.scs` | `model` (cabine normal) e `model_super` (cabine super) | `basic` (painel do dashboard, perto do velocímetro; não na coluna) |
| `volvo_fh3/` | `Pack Acessorios dos Volvos_FH3_FH4.scs` + `base_vehicle.scs` | `cab_ab` (alta) e `cab_c` (baixa), variantes EU | `int_eu_base` |
| `volvo_fh4/` | `Pack Acessorios dos Volvos_FH3_FH4.scs` + `base_vehicle.scs` | `gt_xl` (alta), `gt` (média) e `slp` (baixa), variantes EU | `part_12` |

## O que é `truck.json`

`id`, `name`, `label`, `packName`, `modelSource` (se os modelos vêm do pack ou do `base_vehicle.scs`), `packFiles` (definições a validar no pack), `part`, `hookup`, `band`, `readme` e `interiors[]` com
`file` (nome local para as ferramentas de desenvolvimento), `pmg`/`pmd` (caminhos na fonte de modelos indicada), `part` (parte alvo deste interior) e `patch` (mapa de projeção).
O `patch` pode ficar no nível do caminhão (vale para todos os interiores sem `patch` próprio; é o caso do FH5, onde os 6 interiores deram o mesmo mapa, ≤ 0,02 mm) ou por interior (Scania: cabines diferentes têm painéis diferentes).
O núcleo recusa a geração se o adesivo ficar longe do volante do interior (medição trocada).

## Uso de desenvolvimento (testes e medições)

Os `.pmg/.pmd` extraídos e os packs `.scs` inteiros podem ficar nestas pastas, mas **são ignorados pelo Git** (`trucks/*/*.pmg`, `trucks/*/*.pmd`, `trucks/**/*.scs`): o repositório é público e não pode ter arquivos do pack nem do jogo. Os arquivos de medida `measure_*.json` são somente configurações numéricas usadas para refazer os mapas.

```powershell
node tools/extract_truck.js "C:\caminho\Pack Acessorios dos Volvo_FH5.scs" trucks/volvo_fh5      # gera <file>.pmg/pmd de cada interior (local)
node tools/make_fixed.js trucks/volvo_fh5 tools/sticker_b.png dist/teste.scs usuario 140 0 100   # gera o mod pela linha de comando
node tools/test_hashfs_v2.js "C:\caminho\do\jogo\base_vehicle.scs"                                # valida a leitura v2 dos modelos FH3/FH4
```

## Inventário de interiores (`tools/map_original_trucks.js`)

Lista todos os interiores que existem nos saves e nos `.scs` instalados, o `model:` real de cada um e se o projeto já cobre (`coveredBy`) ou se falta medir (`pending`). Só lê; escreve apenas o relatório em `dist/original-truck-interiors.json` (git-ignorado).

```powershell
node tools/map_original_trucks.js                                   # acha sozinho Documentos, jogo (Steam) e trucks/*/*.scs
node tools/map_original_trucks.js --docs "D:\Docs\Euro Truck Simulator 2" --game "D:\Steam\steamapps\common\Euro Truck Simulator 2"
node tools/map_original_trucks.js --pack "C:\caminho\outro_pack.scs" --no-scan   # só o que os saves citam
```

- Também aceita `ETS2_DOCS_DIR` e `ETS2_GAME_DIR`. O inventário CLI lê HashFS v1 e ZIP (`tools/packfs.js`); o leitor HashFS v2 do gerador está em `tools/core_pack.js`.
- **Estado em 2026-12-04** (packs locais: FH5, Scania NTG, FH3/FH4): os 8 modelos dos interiores do Tonho (FH5 ×6, Scania ×2) saem `coveredBy`. `model-not-found` no inventário dos packs = modelos FH3/FH4 e FH5 UK, que não estão nesses packs. FH3/FH4 foram confirmados no `base_vehicle.scs` e são lidos pelo gerador; FH5 UK continua sem cobertura.
- O gerador lê HashFS v2 seletivamente (índice, metadados e modelos pedidos) para o `base_vehicle.scs`; o inventário CLI `tools/packfs.js` ainda não suporta v2.
- Saves em formato binário/criptografado (`ScsC`, `3nK`) são ignorados com aviso; no `config.cfg` use `uset g_save_format "2"` e salve de novo.
- O relatório mostra o `.sii` de cada interior (`definitions`, em ordem de carga; o último vence), o `.pmg/.pmd` (`pmg`, `pmd`) e em quais packs eles estão (`pmgPacks`, `pmdPacks`).

## Novo caminhão

1. Achar o caminho do interior na fonte correta (pack ou jogo), as definições `.sii` do pack e a parte visível nas variantes cobertas.
2. Escrever um `measure.json` (olho/alvo relativos ao volante, peças que recebem o raio, grade), extrair o interior e rodar
   `node tools/make_patch2.js <interior.pmg> <interior.pmd> <saida.json> <measure.json>`.
3. Montar o `truck.json`, acrescentar o id ao `index.json`, conferir a estrutura do mod gerado com `node tools/test_truck.js trucks/<id>` (peças originais idênticas, parte alvo +1, material em todos os looks, adesivo assentado) e testar no jogo.

Medição do FH5 (referência): os de 2026 usam o padrão do `make_patch2.js` (olho `(0,-0.02,0.30)`, peças 0–19 e 49–75); os de 2021 usam `volvo_fh5/measure_2021.json` (peças da parte `part`, sem vidro/`shadowonly`/`decal`). FH3 e FH4 têm configurações `measure_*.json` por modelo; seus mapas coincidem entre as variantes da mesma cabine. Antes de reaproveitar um mapa em outro interior, **meça e compare**.
