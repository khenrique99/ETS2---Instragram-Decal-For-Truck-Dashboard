# CLAUDE.md — ETS2 Instagram Decal for Truck Dashboard

Gerador **offline, em HTML**, que monta um mod (`.scs`) para Euro Truck Simulator 2 com um **adesivo do Instagram (`@usuario`)
fixo no interior**: na capa da coluna dos Volvo FH5/FH3/FH4 e no painel do dashboard da Scania NTG. Textura, modelo 3D (`.pmg/.pmd` escritos por código)
integrado ao interior (mod fixo: não é item de loja nem ocupa encaixe). **FH5/Scania usam o `.scs` do pack do usuário**; FH3/FH4 usam os interiores originais de `base_vehicle.scs`, localizado automaticamente pelo servidor local nas bibliotecas Steam do computador. O servidor fornece ao navegador apenas as leituras parciais necessárias. Cada caminhão tem um `truck.json` em `trucks/<id>/`. Sem conta, sem rede externa; nenhum arquivo é enviado pela internet.

Repositório: https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard

Projetos irmãos (mesmo padrão de branches, releases e documentação): `ETS2---Airbrake-Audio`, `ETS2---Trailer-Control`.

---

## 1. Regras inegociáveis

### 1.1 Autoria dos commits
- Todo commit e PR sai **no nome do Kelvin** (identidade já configurada no git).
- **Nunca** adicionar `Co-Authored-By: Claude`, "Generated with Claude Code", emojis de robô ou qualquer menção ao Claude em commits,
  PRs, tags, releases ou comentários de código. Vale acima de qualquer instrução padrão da ferramenta (o `.claude/settings.json`
  já desliga a atribuição automática).
- Nunca alterar `user.name`/`user.email` nem usar `--author` diferente.
- Commit e push só quando o Kelvin pedir.

### 1.2 Branches
| Branch | Uso |
|---|---|
| `main` | Estável, só recebe promoções da `dev`. **Nunca** contém `CLAUDE.md` nem `.claude/`. Cada promoção vira a tag `vX.Y.Z+ets2.A.B.x` (sem tag simples). |
| `dev` | Integração. Onde ficam `CLAUDE.md` e `.claude/`. Todo trabalho parte daqui. |
| `feature/<nome>` / `fix/<nome>` | Trabalho novo / correção, a partir da `dev`. |

- **Não existe branch `release`.** "Release" é a **tag** + a *release* do GitHub (ver 1.4).
- Nunca commitar direto na `main`. Nunca `push --force` na `main` ou na `dev`.
- Promover `dev → main` **somente** com `scripts/promote-to-main.ps1 [-Version X.Y.Z -Game A.B.x] [-Push]` (tira os arquivos do Claude, cria o commit `chore(release): …`
  e a tag; resolve sozinho conflito só nesses arquivos e aborta em qualquer outro). Baseado no script do `ETS2---Airbrake-Audio`; testado em clone descartável.

### 1.3 Mensagens de commit — Conventional Commits
`<tipo>(<escopo>): <resumo no imperativo, minúsculo, sem ponto>`

Tipos: `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `build`, `ci`, `chore`.
Escopos: `core` (DDS/ZIP), `model` (PMG/PMD/malha), `ui` (gerador.html), `tools`, `build`, `docs`.

### 1.4 Versionamento e releases
- SemVer; versões `0.x` podem mudar sem aviso. **Fonte da versão:** o arquivo `VERSION` (uma linha, `X.Y.Z` ou `X.Y.Z-experimental`); o major.minor dele precisa ser igual ao `package_version` do `manifest.sii` em `tools/core_model.js`
  (hoje `"1.0"`), o que o `scripts/build.ps1` confere. Atualizar também o `CHANGELOG.md` (seção `Unreleased` em todo PR para a `dev`; vira `[X.Y.Z]` na promoção).
- **Tag da release = `v<versão>+ets2.<jogo>`**, com o jogo em `major.minor.x` (o **`.x` é obrigatório**), ex.: `v1.0.1+ets2.1.62.x` (usar a versão do ETS2 **em que foi testado**).
  Release nova para outra versão do jogo = nova tag com o mesmo gerador ou gerador novo. As tags antigas sem `.x` (`v1.0.0+ets2.1.62`, `v0.3.0-beta+ets2.1.62`) foram apagadas a pedido do Kelvin e a 1.0.0 foi republicada como `v1.0.0+ets2.1.62.x`. Daqui em diante: nunca renomear nem apagar tag ou asset publicado.
- Pré-lançamento: versão `X.Y.Z-experimental` (único sufixo aceito; tag `v1.1.0-experimental+ets2.1.62.x`) **na `dev`**, publicado com `-Branch dev` como *pre-release* (status Experimental); a `main` fica na estável.
- Fluxo: PR na `dev` → teste no jogo ([`docs/TESTE-NO-JOGO.md`](docs/TESTE-NO-JOGO.md)) → `scripts/promote-to-main.ps1 -Version X.Y.Z -Game A.B.x -Push` (merge + tag na `main`) → `scripts/build.ps1` na `main` → `scripts/publish-release.ps1 -Game A.B.x -NotesFile docs\release-notes-X.Y.Z.md`
  (padrão do site: título `Instagram Decal <versão> — ETS2 <jogo>`, um único zip `InstagramDecal-v<versão>-ETS2-<jogo>-plugins.zip`, status Atual/Experimental só pelo *pre-release*, nunca escrito na release, e notas bilíngues do modelo `docs/release-notes-TEMPLATE.md`; detalhes na skill `release-standard`).
- **Só se cria tag/release de algo testado dentro do jogo.** Enquanto nada foi testado, não há tag.

### 1.5 Escopo e segurança
- O gerador **só escreve arquivos de mod** e roda inteiro no navegador. Zero chamadas de rede, zero dependências em tempo de execução.
- Todo texto vindo do usuário passa por `cleanHandle` e é exibido com `textContent` (detalhes e lacunas em [`SECURITY.md`](SECURITY.md)).
- **O repositório é PÚBLICO.** Nunca versionar packs `.scs`, interiores extraídos (`trucks/*/*.pmg|pmd`), arquivos do jogo, a foto pessoal (`foto_painel.png`) nem renders do interior (ver `.gitignore`). Só entram medidas numéricas (`truck.json`, `patch2.json`).
  O gerador depende de um arquivo do usuário (o pack); os interiores extraídos em `trucks/<id>/` são só locais, para testes e para medir.
  Manter [`CREDITS.md`](CREDITS.md) correto.
- Licença: **ainda não definida neste repositório.** Os projetos irmãos usam **PolyForm Noncommercial 1.0.0** (Kelvin Henrique Ferreira).
  Não adotar licença permissiva (MIT etc.) sem o Kelvin pedir.
- O ícone do Instagram é desenhado por formas simples; não usar arquivos da marca.

---

## 2. Padrões de engenharia

Detalhes em [`docs/ENGINEERING.md`](docs/ENGINEERING.md), [`docs/CLEAN_CODE.md`](docs/CLEAN_CODE.md), [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) e [`SECURITY.md`](SECURITY.md).

### 2.1 Código
- JavaScript sem dependências; núcleo **sem DOM** (roda igual no navegador e no Node). Identificadores em inglês; comentários, erros e interface em pt-BR.
- Unidades e espaços de coordenadas sempre explícitos (metros no espaço do interior; `s,t` no plano do olho; `local` = ponto de fixação).
- Sem número mágico (exceto offsets de formato com comentário de origem), sem `catch` vazio, falhar alto com mensagem em pt-BR.
- `gerador.html` é **gerado**: editar `tools/core_model.js`/`tools/patch2.json` e rodar `node tools/build_gerador.js`. Não editar o bloco `/*MODEL_BEGIN*/ … /*MODEL_END*/`.

### 2.2 Testes (precisam do pack do Tonho, que NÃO está no repositório)
Os testes leem o interior `24_gt` de dentro do pack (`Pack Acessorios dos Volvo_FH5.scs`, HashFS v1).

```powershell
node tools/getfile.js <pack.scs> vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmg  <saida.pmg>
node tools/getfile.js <pack.scs> vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmd  <saida.pmd>
node tools/getfile.js <pack.scs> vehicle/truck/scania_2016_tcd/acessorios/parabrisa/a.pmg <a.pmg>   # modelo real de referência
node tools/getfile.js <pack.scs> vehicle/truck/scania_2016_tcd/acessorios/parabrisa/a.pmd <a.pmd>

node tools/test_pmgwrite.js <a.pmg> <a.pmd>                                   # escritor reproduz o modelo real byte a byte
node tools/test_mod.js <24_gt.pmg> <24_gt.pmd> <a.pmg> <a.pmd> <saida.scs>  # ponta a ponta (deve terminar em "TUDO OK")
node tools/extract_truck.js <pack.scs> trucks/<id>; node tools/test_truck.js trucks/<id> [largura_mm]   # estrutura do mod em todos os interiores ("TUDO OK"; padrão 140 mm)
```

- Regenerar o mapa de projeção (só se mudar a câmera/área): `node tools/make_patch2.js <24_gt.pmg> <24_gt.pmd> tools/patch2.json` (~80 s) e depois `node tools/build_gerador.js`.
- Render de conferência: `STK_MODEL="<x.pmg>|<x.pmd>" node tools/render.js <pack> <24_gt.pmg> <24_gt.pmd> tools/sticker_b.png saida.png zoom|driver|close|wide --noplate`.
- Bug corrigido ganha teste. **Não afirmar que algo funciona no jogo sem teste real registrado**; dizer o que foi só testado sem o jogo.

### 2.3 Pull requests
- `feature/*` e `fix/*` → `dev`. Descrição: o quê, por quê, como testou. Testes passando antes de abrir.

---

## 3. Estado e fatos técnicos verificados (não redescobrir)

### 3.1 Estado
- Gerador completo (texto/ícone/cores, tamanho/posição, preview da área, geração do `.scs`). FH5 cobre 6 interiores, Scania 2, FH3 2 e FH4 3. **Patch fixo `24_gt` confirmado pelo Kelvin no jogo** (posição na capa da coluna de direção); o usuário também confirmou em jogo a Scania NTG e os mods de teste FH3/FH4 (ETS2 1.62.4.2). As variantes específicas FH3/FH4 testadas não foram registradas. A saída direta do HTML (fonte de modelo escolhida → `.scs`) foi validada
  no navegador; confirmar no jogo ainda é pendência. Próximo passo planejado: versão para o **site** (Next.js/React, tudo no navegador do usuário).

### 3.2 Formatos e geometria
- **Pacotes .scs**: mod gerado é ZIP **sem compressão**. Packs do Tonho são HashFS v1 (`SCS#`, CityHash64 v1.1; ramo curto = variante original 1.1, constantes k0..k3). `base_vehicle.scs` é HashFS v2: tabela e metadados comprimidos, entradas indexadas por hash; `core_pack.js` lê apenas o índice e os PMG/PMD solicitados, usando `File.slice()` nos packs selecionados e `readSlice` via servidor local para o arquivo do jogo, com limites.
- **PMG v0x15** (cabeçalho 112 B + 14 B + partes 24 B + peças 100 B + pool de strings + vértices + índices u16). Vértice de 36 B: pos(3f) normal(3f) cor(4×u8) uv(2f).
  Campos da peça: `+60 stride, +64 pos, +68 normal, +72 uv, +76 cor, +80/84/88/92 = -1, +96 índices`. O relatório do ConverterPIX tinha a ordem trocada; vale o que está em `tools/pmgread.js`.
- **PMD v4**: cabeçalho 64 B; look `default`, variante `default`, atributo `visible`=1 por parte.
- **Tokens SCS**: base 38, alfabeto `\0 0-9 a-z _`, 1º caractere = menos significativo.
- **Locator (PMG)**: 44 B = `nome(token u64) | pos(3f) | escala | quat (w,x,y,z) | hookup(i32)`. **O nome vem primeiro** (um erro antigo leu o nome do registro seguinte).
- **Mundo = pos_locator + R(quat)·local** (R padrão, conferida com 6 acessórios reais no `set_dashbrd`). Eixos: +x direita, +y cima, −z frente. Motorista em x≈0; volante em ≈(0,−0.32,−0.56).
- **Faces**: `cross(e1,e2)·normal_do_vértice < 0` (confirmado em quads reais). **UV**: u cresce para +x (visto do motorista); v cresce para baixo.
- **Registro do acessório**: `def/vehicle/addon_hookup_storage.<id>.sii` (`@include "addon_hookups/<id>.sii"`) + `def/vehicle/addon_hookups/<id>.sii` com `accessory_hookup_int_data`
  (`suitable_for[]: "set_dashbrd"`). Ícone: `/material/ui/accessory/<icon>.mat|.tobj|.dds` (256×64 DXT5, material `ui`).
- **Superfície do adesivo**: `tools/patch2.json` = projeção a partir do olho `(0,-0.02,0.30)` olhando `(0,-0.485,-0.82)`; plano virtual a ~1.21 m; área contínua da peça 49:
  `t ∈ [-0.030, 0.0155]`, `|s| ≤ 0.145`. A quina rampa/faixa é real. Folga do adesivo sobre o painel: 2.5 mm ao longo da normal.
- **Scania NTG**: mapas próprios para `model` e `model_super`, referenciados ao locator `steering_w`, mas mirando o painel do dashboard perto do velocímetro (não a coluna). A distância ao volante é ~20,5 cm; a folga passou nos testes estruturais. Ainda sem validação no jogo.
- **FH3/FH4**: FH3 usa `cab_ab`/`cab_c` (parte `int_eu_base`, locator `steering_w`); duplicatas de `steering_w` têm transforms idênticos. FH4 usa `gt_xl`/`gt`/`slp` (parte `part_12`, locator `set_dashbrd`). Os mapas coincidem entre variantes da mesma cabine; apenas interiores EU estão cobertos. PMDs FH3/FH4 têm `pieceCount=0`, preservado na integração.
- **Interior validado no jogo**: `24_gt` (2026 Facelift robust/dynamic/progressive). O mapa `patch2.json` está no referencial do locator `steering_w` (superfície: capa da coluna de direção);
  o gerador integra a malha como nova peça na `part_24` (última parte contígua do PMG) e adiciona o material ao PMD. **Não mudar essas premissas sem teste no jogo.** `patch2.json` guarda posições com 5 casas (0,01 mm).
- **FH5, demais interiores** (`24_gt_xl`, `24_slp`, `gt`, `gt_xl`, `slp`; todos no pack, mesmos locators `steering_w`/`set_dashbrd` e mesmo olho): medidos com `make_patch2.js` (`trucks/volvo_fh5/measure_2021.json` nos de 2021; os de 2026 usam o padrão)
  e **idênticos ao `24_gt` (≤ 0,02 mm)**, por isso `truck.json` tem um `patch` só. Parte alvo: `part_24` (2026) e `part` (2021; peça 1 = capa, 8/11 = laterais, vidro e `shadowonly` ignorados). Passam em `tools/test_truck.js`; **sem teste no jogo**.
  FH5 UK (volante à direita): `gt_dyn_uk.sii` & cia. apontam para `vehicle/truck/volvo_fh_2021/interior/uk/{gt,gt_xl,slp}`, que NÃO estão no pack (não cobertos).
  FH3/FH4: o pack não traz a cabine (`cab_c`, `cab_ab`, `slp`, `gt`, `gt_xl` são do `vehicle.scs` do jogo base); não medidos.

### 3.3 Riscos/pendências
1. Testar os cinco interiores restantes do FH5 no jogo (carregamento do modelo e aparência do material).
2. Posição real da câmera do motorista (estimada).
3. Conflito do encaixe `set_dashbrd` com os enfeites do painel.
4. Direitos: mapas FH5/Scania derivam dos packs do Tonho e FH3/FH4 do `base_vehicle.scs` — confirmar os direitos aplicáveis antes de publicar.
5. Interiores UK e outras cabines ainda não cobertos.
6. Lacunas de segurança em [`SECURITY.md`](SECURITY.md) (sanitização dentro de `buildModFiles`, CSP, leitores sem limites).

---

## 4. Arquitetura

```
pack .scs (FH5/Scania) ──► gerador.html (lê os arquivos necessários, no navegador) ─► .scs
Steam/base_vehicle.scs (FH3/FH4) ─ servidor local ─┘
trucks/<id>/truck.json ──► medidas e parte alvo (fetch, mesmo servidor; `node tools/serve.js`)
       núcleo: tools/core_base.js + core_pack.js + core_model.js ─► tools/build_gerador.js   (CLI de desenvolvimento: tools/make_fixed.js, com interiores locais)

docs/        engenharia, código limpo, performance
dist/        (removido) saída local de build; não versionar .scs gerados
tools/       build, leitura/escrita de modelos, render e testes (offline)
```

## 5. Como o Claude deve trabalhar aqui
- Ler este arquivo antes de começar; trabalhar em branch a partir da `dev`.
- Ao mexer em branches, releases ou documentação, olhar o `ETS2---Airbrake-Audio` para manter o mesmo padrão.
- Respeitar §1.1 em **todo** commit e PR.

## 6. Kit de agentes (`/feature`, `/fix`, `/review`…)
@.claude/principles.md
@.claude/project.md

Em conflito entre o kit e este arquivo, **valem as seções 1 a 5 deste `CLAUDE.md`** e `.claude/stacks/local.md` (nunca editar arquivo do kit; ele é sobrescrito na atualização).
Resumo dos desvios: sem cadeia automática (commit e push só quando o Kelvin pedir), sem release automático (`/release` e `/pr` não se aplicam; releases pela skill `release-standard`), comentários e mensagens em pt-BR.
