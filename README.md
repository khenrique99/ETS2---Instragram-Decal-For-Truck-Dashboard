# ETS2 – Instagram Decal for Truck Dashboard

Gerador de **adesivo do Instagram (`@usuario`) fixo na coluna do volante do Volvo FH5** no Euro Truck Simulator 2.
O painel lê localmente o pack FH5 selecionado e gera diretamente o mod fixo final.

> **Status:** o usuário confirmou no jogo que o mod fixo ficou na posição desejada. A geração direta pelo HTML também foi testada com o pack local no navegador; confira novamente no jogo após gerar outras opções.

## Como usar

1. Abra [`gerador.html`](gerador.html) no Chrome ou Edge.
2. Digite o usuário, ajuste o visual e selecione o arquivo local *Pack Acessorios dos Volvo_FH5.scs*.
3. Clique em **Gerar mod fixo (.scs)**. Na janela de salvamento, escolha `Documentos\Euro Truck Simulator 2\mod`.
4. No Gerenciador de Mods, ative o pack e `Insta_Sticker_Fixo_<usuario>.scs`, nessa ordem. Desative versões antigas `Insta_Sticker_Volante_...`.

O pack é processado localmente no navegador e não é enviado. O mod final integra o adesivo ao interior: não é comprado na loja e não ocupa o encaixe das canecas.

Se algo falhar, envie o `game.log.txt` (em `Documentos\Euro Truck Simulator 2`) — ele diz o motivo.

## Como funciona

| Parte | O que faz |
|---|---|
| `gerador.html` | Interface offline que gera o mod fixo a partir do pack selecionado pelo usuário. |
| `tools/core_model.js` | Código-fonte da malha, leitura HashFS e integração PMG/PMD; `tools/build_gerador.js` o emenda no HTML. |
| `tools/build_fixed_interior.ps1` | Alternativa local por PowerShell para montar o mod a partir de um arquivo-base. |
| `tools/patch2.json` | Mapa de projeção no referencial do volante (`steering_w`) + transformação do slot `set_dashbrd`. |
| `tools/pmgread.js` / `pmgwrite.js` | Leitor e escritor de `.pmg` v0x15 / `.pmd` v4. |
| `tools/render.js` | Renderizador de teste da cabine com o adesivo (PNG). |
| `tools/test_mod.js`, `test_pmgwrite.js` | Testes de ponta a ponta (precisam do pack — ver [`docs/ENGINEERING.md`](docs/ENGINEERING.md)). |

O adesivo é uma malha curva projetada a partir do olho do motorista para a capa da coluna de direção. O mapa foi medido
no interior `24_gt` do FH5, usado pelas variantes 2026 Facelift robust, dynamic e progressive.

## Desenvolvimento

```powershell
# regenerar o gerador.html depois de editar tools/core_model.js ou tools/patch2.json
node tools/build_gerador.js

# gerar um arquivo-base para a alternativa PowerShell (PNG 1024x256, usuário, largura mm, deslocamento mm, altura %)
node tools/make_scs.js tools/sticker_b.png dist/Insta_Sticker_ArquivoBase_usuario.scs usuario 140 0 100
```

Os testes e a renderização leem o interior do FH5 **de dentro do pack do Tonho Nunes**, que **não** faz parte deste
repositório. Os passos estão em [`docs/ENGINEERING.md`](docs/ENGINEERING.md#como-rodar-os-testes).

## Documentação

| Documento | Assunto |
|---|---|
| [`docs/ENGINEERING.md`](docs/ENGINEERING.md) | Arquitetura, fluxo de branches, definição de pronto, versionamento, decisões e dívidas. |
| [`docs/CLEAN_CODE.md`](docs/CLEAN_CODE.md) | Regras de código, nomes, erros, testes, commits e checklist de revisão. |
| [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) | Tempos e tamanhos medidos, orçamentos, regras e como medir. |
| [`docs/TESTE-NO-JOGO.md`](docs/TESTE-NO-JOGO.md) · [`docs/TESTING-IN-GAME.md`](docs/TESTING-IN-GAME.md) | Roteiro de teste no jogo (pt-BR / en): itens, o que enviar se falhar e pistas rápidas. |
| [`SECURITY.md`](SECURITY.md) | Modelo de ameaça, controles em vigor, lacunas conhecidas e como reportar. |
| [`CHANGELOG.md`](CHANGELOG.md) | Histórico de mudanças (Keep a Changelog, pt-BR/en). |
| [`CREDITS.md`](CREDITS.md) | Créditos e avisos sobre conteúdo de terceiros. |

## Branches e releases

| Branch | Uso |
|---|---|
| `main` | Estável; só recebe promoções da `dev`. |
| `dev` | Integração; todo trabalho parte daqui. |
| `feature/*` · `fix/*` | Trabalho novo · correção, a partir da `dev`. |

Não há branch `release`: as versões saem como **tags** no formato `vX.Y.Z+ets2.A.B` (versão do gerador + versão do ETS2 em que foi testado),
com a *release* correspondente no GitHub. Ainda **não há nenhuma tag ou release publicada**.
Histórico de mudanças em [`CHANGELOG.md`](CHANGELOG.md). A promoção `dev → main` (e a tag) é feita por [`scripts/promote-to-main.ps1`](scripts/promote-to-main.ps1).

## Limitações conhecidas

- O usuário confirmou o patch fixo no jogo; a saída direta do HTML ainda precisa ser confirmada no jogo.
- Medido no interior `24_gt` (2026 Facelift robust/dynamic/progressive). Outros interiores mudam a posição.
- O mod fixo altera o interior `24_gt`; funciona apenas com o pack FH5 que fornece esse modelo.
- O gerador suporta o interior `24_gt` do pack FH5; outros packs/interiores não são compatíveis.
- A posição do olho do motorista (câmera) foi estimada; se a real for diferente, o adesivo pode parecer esticado na rampa.
- Um adesivo por vez: gerar outro substitui o anterior.

## Roadmap

- Testar no jogo arquivos gerados com diferentes usuários e opções visuais.
- Versão para o site (gerador online).
- Suporte a outros interiores do FH5.
- Suporte a caminhões de outros mods (por exemplo, Scania): selecionar o mod, identificar o interior e calibrar a posição para cada cabine; avaliar um único `.scs` com patches separados para Volvo e Scania.

## Créditos e avisos

Veja [`CREDITS.md`](CREDITS.md). Este projeto **não inclui nem redistribui** arquivos do *Pack Acessórios dos Volvos FH5*
nem do jogo; o logotipo do Instagram é desenhado por formas simples, sem usar arquivos da marca.
