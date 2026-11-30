# ETS2 – Instagram Decal for Truck Dashboard

Gerador de **adesivo do Instagram (`@usuario`) para o painel do Volvo FH5** no Euro Truck Simulator 2.
Você digita o usuário, ajusta tamanho e posição, e o gerador monta o mod (`.scs`) já com o modelo 3D,
o acessório da loja de tuning e o ícone — tudo no navegador, sem instalar nada.

> **Status: não testado dentro do jogo.** O modelo foi validado contra arquivos reais do pack e a posição foi
> medida na geometria do painel, mas só o jogo confirma. Veja [Limitações conhecidas](#limitações-conhecidas).

## Como usar

1. Abra [`gerador.html`](gerador.html) no navegador (funciona offline).
2. Digite o usuário (sem o `@`), escolha fundo, cores e ícone, e ajuste tamanho/posição.
3. Clique em **Gerar mod (.scs)**.
4. Copie o `.scs` para `Documentos\Euro Truck Simulator 2\mod` e ative-o **depois** do pack
   *Pack Acessórios dos Volvos FH5* (Tonho Nunes), que é o mod do caminhão.
5. No jogo: loja de tuning → decoração interior do painel.

Um exemplo já gerado está em [`dist/`](dist/).

Se algo falhar, envie o `game.log.txt` (em `Documentos\Euro Truck Simulator 2`) — ele diz o motivo.

## Como funciona

| Parte | O que faz |
|---|---|
| `gerador.html` | Interface + núcleo (DDS DXT5, ZIP, escritor de `.pmg/.pmd`, malha do adesivo). Autocontido. |
| `tools/core_model.js` | Código-fonte do modelo/acessório; `tools/build_gerador.js` o emenda no HTML. |
| `tools/patch2.json` | Mapa de projeção do olho do motorista sobre o painel (medido) + ponto de fixação `set_dashbrd`. |
| `tools/pmgread.js` / `pmgwrite.js` | Leitor e escritor de `.pmg` v0x15 / `.pmd` v4. |
| `tools/render.js` | Renderizador de teste da cabine com o adesivo (PNG). |
| `tools/test_mod.js`, `test_pmgwrite.js` | Testes de ponta a ponta (precisam do pack — ver [`docs/ENGINEERING.md`](docs/ENGINEERING.md)). |

O adesivo é uma malha curva projetada a partir do olho do motorista: parece reto de onde se senta e acompanha a quina
entre o piso e a frente da faixa sob a tela do painel de instrumentos.

## Desenvolvimento

```powershell
# regenerar o gerador.html depois de editar tools/core_model.js ou tools/patch2.json
node tools/build_gerador.js

# gerar um .scs pela linha de comando (PNG 1024x256, usuário, largura mm, deslocamento mm, altura %)
node tools/make_scs.js tools/sticker_b.png dist/Insta_Sticker_usuario.scs usuario 140 0 100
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
com a *release* correspondente no GitHub. Ainda **não há nenhuma tag**, porque nada foi testado dentro do jogo.
Histórico de mudanças em [`CHANGELOG.md`](CHANGELOG.md). A promoção `dev → main` (e a tag) é feita por [`scripts/promote-to-main.ps1`](scripts/promote-to-main.ps1).

## Limitações conhecidas

- **Não testado no jogo** (única verificação que falta).
- Medido no interior `24_slp` (o "2026 Facelift"). Outro modelo de interior muda a posição.
- Ocupa o encaixe `set_dashbrd` (o mesmo dos enfeites do painel, como caneca e carteira).
- A posição do olho do motorista (câmera) foi estimada; se a real for diferente, o adesivo pode parecer esticado na rampa.
- Um adesivo por vez: gerar outro substitui o anterior.

## Roadmap

- Confirmar no jogo e ajustar a posição com base em testes reais.
- Versão para o site (gerador online).
- Suporte a outros interiores do FH5.

## Créditos e avisos

Veja [`CREDITS.md`](CREDITS.md). Este projeto **não inclui nem redistribui** arquivos do *Pack Acessórios dos Volvos FH5*
nem do jogo; o logotipo do Instagram é desenhado por formas simples, sem usar arquivos da marca.
