# ETS2 – Instagram Decal for Truck Dashboard

Gerador de **adesivo do Instagram (`@usuario`) fixo na coluna do volante** no Euro Truck Simulator 2 (Volvo FH5 e Scania NTG).
Você informa o arquivo `.scs` do pack do caminhão que **já tem**, ajusta o adesivo e gera o mod. O gerador não inclui nem envia nenhum arquivo do pack.

> **Status:** o patch fixo do Volvo FH5 foi confirmado no jogo. A geração direta pelo HTML foi testada no navegador para FH5 e Scania NTG. **O Scania NTG (cabines normal e super) ainda não foi testado no jogo.**

## Como usar

1. Rode `node tools/serve.js` e abra <http://localhost:8080/gerador.html> no Chrome ou Edge (o navegador não lê `trucks/` por `file://`).
2. Escolha o caminhão e selecione o arquivo `.scs` do pack dele (o gerador reconhece o pack e confere se é o do caminhão escolhido). Digite o usuário e ajuste o visual.
3. Clique em **Gerar mod (.scs)**. Na janela de salvamento, escolha `Documentos\Euro Truck Simulator 2\mod`.
4. No Gerenciador de Mods, ative o pack do caminhão e, depois, `Insta_Sticker_Fixo_<caminhao>_<usuario>.scs`. Desative versões antigas do adesivo.

O pack é lido **só no seu navegador** (apenas os arquivos do interior) e nada é enviado. O mod gerado contém uma cópia alterada do interior do seu pack e fica só no seu computador: não é comprado na loja e não ocupa o encaixe das canecas.

Se algo falhar, envie o `game.log.txt` (em `Documentos\Euro Truck Simulator 2`) — ele diz o motivo.

## Como funciona

| Parte | O que faz |
|---|---|
| `gerador.html` | Interface: caminhão, visual e posição do adesivo, botão de gerar. Núcleo embutido (~50 KB). |
| `tools/core_model.js` | Código-fonte da malha, do PMG/PMD e do mod; `tools/build_gerador.js` o emenda no HTML. |
| `tools/build_fixed_interior.ps1` | Alternativa local por PowerShell para montar o mod a partir de um arquivo-base. |
| `trucks/<id>/truck.json` | Por caminhão: nome do pack, parte do interior, região do adesivo e mapa de projeção (um por interior). Só medidas numéricas; **nenhum arquivo do pack** está no repositório. |
| `tools/serve.js` | Servidor local mínimo para abrir o gerador; serve só o gerador e os `truck.json`. |
| `tools/core_pack.js` | Leitura do pack do usuário (HashFS v1): só o índice e os arquivos pedidos, com limites. |
| `tools/extract_truck.js` · `make_fixed.js` | Uso de desenvolvimento: extrai os interiores do pack para `trucks/<id>/` (ignorados pelo Git) · gera o mod pela linha de comando. |
| `tools/pmgread.js` / `pmgwrite.js` | Leitor e escritor de `.pmg` v0x15 / `.pmd` v4. |
| `tools/render.js` | Renderizador de teste da cabine com o adesivo (PNG). |
| `tools/test_mod.js`, `test_pmgwrite.js` | Testes de ponta a ponta (precisam do pack — ver [`docs/ENGINEERING.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/ENGINEERING.md)). |

O adesivo é uma malha curva projetada a partir do olho do motorista para a capa da coluna de direção. O mapa foi medido
no interior `24_gt` do FH5 (2026 Facelift robust, dynamic e progressive) e conferido nos outros cinco interiores do pack do FH5: `24_gt_xl`, `24_slp`, `gt`, `gt_xl` e `slp` (mesma superfície, diferença máxima de 0,02 mm).

## Desenvolvimento

```powershell
# regenerar o gerador.html depois de editar tools/core_model.js
node tools/build_gerador.js

# gerar um arquivo-base para a alternativa PowerShell (PNG 1024x256, usuário, largura mm, deslocamento mm, altura %)
node tools/make_scs.js tools/sticker_b.png dist/Insta_Sticker_ArquivoBase_usuario.scs usuario 140 0 100
```

Os testes e a renderização leem o interior do FH5 **de dentro do pack do Tonho Nunes**, que **não** faz parte deste
repositório. Os passos estão em [`docs/ENGINEERING.md`](https://github.com/khenrique99/ETS2---Instragram-Decal-For-Truck-Dashboard/blob/main/docs/ENGINEERING.md#como-rodar-os-testes).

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
- Só o interior `24_gt` do FH5 (2026 Facelift, cabine média) foi confirmado no jogo. Os outros cinco interiores do FH5 (cabines alta e baixa 2026 e os três de 2021) foram medidos e passam nos testes estruturais, mas **ainda não foram testados no jogo**.
- FH5 com **volante à direita (UK)**: essas cabines usam modelos do jogo base (`vehicle/truck/volvo_fh_2021/interior/uk/gt|gt_xl|slp`), que **não estão no pack**; o adesivo não aparece nelas.
- O mod fixo substitui o interior do caminhão: funciona só com o pack do caminhão correspondente ativo antes dele.
- Suportados: Volvo FH5 (seis interiores: 2026 Facelift e 2021, cabines baixa, média e alta) e Scania NTG (cabines normal e super). Volvo FH3/FH4 ficam para outra etapa (o pack não traz a cabine).
- A posição do olho do motorista (câmera) foi estimada; se a real for diferente, o adesivo pode parecer esticado na rampa.
- Um adesivo por vez: gerar outro substitui o anterior.

## Roadmap

- Testar no jogo arquivos gerados com diferentes usuários e opções visuais.
- Versão para o site (gerador online).
- Volvo FH3/FH4: exige os arquivos de cabine do jogo; avaliar acessório de loja (sem copiar a cabine).

## Créditos e avisos

Veja [`CREDITS.md`](CREDITS.md). Este projeto **não inclui nem redistribui** arquivos do *Pack Acessórios dos Volvos FH5*
nem do jogo; o logotipo do Instagram é desenhado por formas simples, sem usar arquivos da marca.

**Os packs não são replicados nem disponibilizados.** Para gerar ou atualizar o mod do adesivo, a pessoa precisa informar o pack original do caminhão, que ela já tem (obtido do autor). Sem ele não há como gerar nada, então o projeto não entrega os packs a quem não os possui e não substitui a compra ou a obtenção legítima deles. O mod gerado contém uma cópia alterada do interior do pack **de quem o gerou**: é de **uso pessoal** e não deve ser compartilhado nem publicado.
