# ETS2 – Instagram Decal for Truck Dashboard

Gerador de **adesivo do Instagram (`@usuario`) fixo no interior** no Euro Truck Simulator 2: na coluna do Volvo FH5/FH3/FH4 e no painel do dashboard da Scania NTG.
No FH5/Scania, você informa o `.scs` do pack que já tem. No FH3/FH4, não precisa do pack do caminhão: o servidor localiza automaticamente o interior original nas bibliotecas Steam deste computador. Os arquivos são lidos localmente, sem envio para a internet.

> **Status:** o FH5 `24_gt` foi confirmado no jogo; o usuário também confirmou em jogo os mods de teste da Scania NTG, FH3 e FH4. Os outros cinco interiores do FH5 ainda não foram confirmados.

## Como usar

1. Rode `node tools/serve.js` e abra <http://localhost:8080/gerador.html> no Chrome ou Edge (o navegador não lê `trucks/` por `file://`).
2. Escolha o caminhão. Para FH5/Scania, selecione o `.scs` do pack. Para FH3/FH4, o servidor procura o ETS2 automaticamente nas bibliotecas Steam. Digite o usuário e ajuste o visual.
3. Clique em **Gerar mod (.scs)**. Na janela de salvamento, escolha `Documentos\Euro Truck Simulator 2\mod`.
4. No Gerenciador de Mods, ative `Insta_Sticker_Fixo_<caminhao>_<usuario>.scs`. Para FH5/Scania, mantenha o pack original ativo antes dele. Desative versões antigas do adesivo.

O pack de FH5/Scania é lido no navegador. Para FH3/FH4, o servidor local lê de `base_vehicle.scs` apenas os trechos necessários dos interiores originais e os disponibiliza ao navegador pela conexão local. Nada é enviado para a internet. Se a instalação não for localizada automaticamente, inicie o servidor com `ETS2_GAME_DIR` apontando para a pasta do jogo. O mod gerado fica só no seu computador, não é comprado na loja e não ocupa o encaixe das canecas.

Se algo falhar, envie o `game.log.txt` (em `Documentos\Euro Truck Simulator 2`) — ele diz o motivo.

## Como funciona

| Parte | O que faz |
|---|---|
| `gerador.html` | Interface: caminhão, visual e posição do adesivo, botão de gerar. Núcleo embutido (~50 KB). |
| `tools/core_model.js` | Código-fonte da malha, do PMG/PMD e do mod; `tools/build_gerador.js` o emenda no HTML. |
| `tools/build_fixed_interior.ps1` | Alternativa local por PowerShell para montar o mod a partir de um arquivo-base. |
| `trucks/<id>/truck.json` | Por caminhão: fontes `.scs`, parte do interior, região do adesivo e mapa de projeção. Só dados de configuração/medidas; **nenhum arquivo do jogo ou pack** está no repositório. |
| `tools/serve.js` | Servidor local mínimo para abrir o gerador; serve só o gerador e os `truck.json`. |
| `tools/core_pack.js` | Leitura seletiva de HashFS v1/v2: só o índice e os arquivos pedidos, com limites. |
| `tools/extract_truck.js` · `make_fixed.js` | Uso de desenvolvimento: extrai os interiores do pack para `trucks/<id>/` (ignorados pelo Git) · gera o mod pela linha de comando. |
| `tools/pmgread.js` / `pmgwrite.js` | Leitor e escritor de `.pmg` v0x15 / `.pmd` v4. |
| `tools/render.js` | Renderizador de teste da cabine com o adesivo (PNG). |
| `tools/test_mod.js`, `test_pmgwrite.js` | Testes de ponta a ponta (precisam do pack — ver [`docs/ENGINEERING.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/ENGINEERING.md)). |

O adesivo é uma malha curva projetada a partir do olho do motorista para acompanhar a superfície do interior. No FH5, FH3 e FH4, fica na capa da coluna de direção; na Scania NTG, fica no painel do dashboard, perto do velocímetro. O FH3 cobre `cab_ab` e `cab_c`; o FH4 cobre `gt_xl`, `gt` e `slp`. Nos FH3/FH4 são cobertas apenas as cabines europeias listadas; as variantes UK não foram mapeadas.

## Desenvolvimento

```powershell
# regenerar o gerador.html depois de editar tools/core_model.js
node tools/build_gerador.js
node tools/test_hashfs_v2.js "C:\caminho\do\jogo\base_vehicle.scs"

# gerar um arquivo-base para a alternativa PowerShell (PNG 1024x256, usuário, largura mm, deslocamento mm, altura %)
node tools/make_scs.js tools/sticker_b.png dist/Insta_Sticker_ArquivoBase_usuario.scs usuario 140 0 100
```

Os testes do FH5/Scania leem interiores **do pack do Tonho Nunes**, e o teste HashFS v2 lê modelos **do `base_vehicle.scs`**. Nenhum desses arquivos está no repositório. Os passos estão em [`docs/ENGINEERING.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/ENGINEERING.md#como-rodar-os-testes).

## Documentação

Estes documentos ficam no repositório do GitHub (o zip da release traz só este README e o `CREDITS.md`).

| Documento | Assunto |
|---|---|
| [`docs/NEXT-SITE.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/NEXT-SITE.md) | Guia para levar o gerador ao site (Next.js/React): dados, núcleo, interface, segurança e testes de aceitação. |
| [`docs/ENGINEERING.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/ENGINEERING.md) | Arquitetura, fluxo de branches, definição de pronto, versionamento, decisões e dívidas. |
| [`docs/CLEAN_CODE.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/CLEAN_CODE.md) | Regras de código, nomes, erros, testes, commits e checklist de revisão. |
| [`docs/PERFORMANCE.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/PERFORMANCE.md) | Tempos e tamanhos medidos, orçamentos, regras e como medir. |
| [`docs/TESTE-NO-JOGO.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTE-NO-JOGO.md) · [`docs/TESTING-IN-GAME.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/TESTING-IN-GAME.md) | Roteiro de teste no jogo (pt-BR / en): itens, o que enviar se falhar e pistas rápidas. |
| [`SECURITY.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/SECURITY.md) | Modelo de ameaça, controles em vigor, lacunas conhecidas e como reportar. |
| [`CHANGELOG.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/CHANGELOG.md) | Histórico de mudanças (Keep a Changelog, pt-BR/en). |
| [`CREDITS.md`](CREDITS.md) | Créditos e avisos sobre conteúdo de terceiros. |

## Branches e releases

| Branch | Uso |
|---|---|
| `main` | Estável; só recebe promoções da `dev`. |
| `dev` | Integração; todo trabalho parte daqui. |
| `feature/*` · `fix/*` | Trabalho novo · correção, a partir da `dev`. |

Não há branch `release`: as versões saem como **tags** no formato `vX.Y.Z+ets2.A.B` (versão do gerador + versão do ETS2 em que foi testado),
com a *release* correspondente no GitHub. Ainda **não há nenhuma tag ou release publicada**.
Histórico de mudanças em [`CHANGELOG.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/CHANGELOG.md). A promoção `dev → main` (e a tag) é feita por [`scripts/promote-to-main.ps1`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/scripts/promote-to-main.ps1).

## Limitações conhecidas

- O usuário confirmou o patch fixo no jogo; a saída direta do HTML ainda precisa ser confirmada no jogo.
- Só o interior `24_gt` do FH5 (2026 Facelift, cabine média) está confirmado no jogo entre as seis cabines FH5; os outros cinco ainda precisam de teste. O usuário confirmou em jogo os mods de teste da Scania NTG, FH3 e FH4; as variantes específicas FH3/FH4 testadas não foram registradas.
- FH5 com **volante à direita (UK)**: essas cabines usam modelos do jogo base (`vehicle/truck/volvo_fh_2021/interior/uk/gt|gt_xl|slp`), que **não estão no pack**; o adesivo não aparece nelas.
- O mod fixo substitui o interior do caminhão. No FH5/Scania, mantenha o pack correspondente ativo antes do mod.
- FH3/FH4 usam interiores originais do jogo: o servidor localiza `base_vehicle.scs` nas bibliotecas Steam deste computador e lê os modelos EU necessários. Se a instalação não for encontrada, configure `ETS2_GAME_DIR` antes de iniciar `tools/serve.js`. Os interiores UK não estão cobertos.
- Suportados: Volvo FH5 (seis interiores), Volvo FH3 (cabines EU alta/baixa), Volvo FH4 (cabines EU alta/média/baixa) e Scania NTG (normal/super).
- A posição do olho do motorista (câmera) foi estimada; se a real for diferente, o adesivo pode parecer esticado na rampa.
- Um adesivo por vez: gerar outro substitui o anterior.

## Roadmap

- Testar no jogo arquivos gerados com diferentes usuários e opções visuais.
- Versão para o site (gerador online).
- Testar no jogo os cinco interiores restantes do FH5; registrar também os resultados por variante quando forem testadas.

## Créditos e avisos

Veja [`CREDITS.md`](CREDITS.md). Este projeto **não inclui nem redistribui** arquivos dos packs nem do jogo; o logotipo do Instagram é desenhado por formas simples, sem usar arquivos da marca.

**Os packs e os arquivos do jogo não são replicados nem disponibilizados.** Para FH5/Scania, a pessoa informa o pack original; para FH3/FH4, o servidor local lê os modelos da instalação Steam encontrada neste computador. O mod gerado contém cópias alteradas dos modelos usados **por quem o gerou**: é de **uso pessoal** e não deve ser compartilhado nem publicado.
