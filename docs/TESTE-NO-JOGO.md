# Roteiro de teste no jogo (pt-BR)

Marque o resultado de cada item e cole no PR (ou em um comentário). Jogo: ETS2 1.62.x (anote a versão exata), Steam, 64 bits.
Pack do caminhão: *Pack Acessórios dos Volvos FH5* (Tonho Nunes), com a cabine **"2026 Facelift"** (interior `24_slp`).

> **Este mod nunca foi testado dentro do jogo.** A coluna "Esperado" vem das medidas feitas no modelo do painel e de uma simulação
> (`tools/render.js`), não de uma observação real. Se o resultado for diferente, **o resultado real vale mais** — anote o que viu.

## Preparação

1. Abra [`gerador.html`](../gerador.html), digite um usuário (ex.: `teste123`), deixe tamanho e posição no padrão e clique em **Gerar mod (.scs)**.
   Para um teste sem o gerador, use o exemplo de [`dist/`](../dist/).
2. Copie o `.scs` para `Documentos\Euro Truck Simulator 2\mod`.
3. No jogo, abra o **Gerenciador de mods** do perfil e ative: **primeiro** o pack do Tonho Nunes e **depois** o `Insta Sticker FH5 - @teste123`
   (ordem recomendada; o mod não sobrescreve arquivos do pack, então a ordem pode não importar — se o item não aparecer na loja, **teste a ordem inversa e anote o resultado**).
4. Inicie o jogo com `-nointro -developer` (log mais detalhado) e carregue o perfil.
5. Tenha à mão `Documentos\Euro Truck Simulator 2\game.log.txt`. Procure por `insta_tag`, `instasticker`, `addon_hookup`, `.pmg`, `error` e `warning`.
   Anote qualquer linha que cite o mod.

## Itens

| # | O que fazer | Esperado | OK? |
|---|---|---|---|
| 1 | Carregar o perfil com os dois mods ativos | O jogo abre sem travar; o `game.log.txt` não tem erro citando o mod | |
| 2 | Olhar o gerenciador de mods | Aparece **Insta Sticker FH5 - @teste123**, ativo | |
| 3 | Ir à **loja de tuning** com o Volvo FH5 do pack (cabine 2026 Facelift) e abrir as decorações/enfeites do painel (onde ficam caneca, carteira etc.) | O item **Instagram @teste123** aparece na lista, **com ícone** | |
| 4 | Instalar o item | Instala sem erro e sem travar | |
| 5 | Sair da loja e entrar na cabine (câmera padrão do motorista) | O adesivo aparece na **faixa escura logo abaixo da tela do painel de instrumentos**, centralizado | |
| 6 | Ler o adesivo | O `@teste123` lê da esquerda para a direita (**não espelhado, não de cabeça para baixo**); o ícone do Instagram fica à esquerda | |
| 7 | Comparar com a simulação (`tools/render.js`, vista `driver`) | Posição e tamanho parecidos. Anote se está **mais alto, mais baixo, para o lado, maior ou menor** (com print) | |
| 8 | Mover a câmera com o mouse (olhar de lado, de cima, de perto) | O adesivo **acompanha a superfície**: sem partes enterradas, sem flutuar, sem piscar (*z-fighting*) | |
| 9 | Olhar de perto o material | Cores corretas, sem brilho/reflexo exagerado; nas bordas, sem halo preto (no modo "sem fundo") | |
| 10 | Desinstalar o item na loja | Sai limpo; o jogo continua normal | |
| 11 | Instalar de novo, **salvar** e **recarregar** o jogo | O adesivo continua instalado e na mesma posição | |
| 12 | Testar as outras variantes da cabine 24 do pack (fh16, prog, rob, dyn) | O adesivo aparece na mesma posição em todas | |
| 13 | Instalar também um enfeite do painel (caneca, carteira…) | **Esperado:** não convivem (usam o mesmo encaixe `set_dashbrd`). Anote o que acontece (um substitui o outro? erro?) | |
| 14 | Desempenho: andar e olhar o painel | Sem queda de FPS perceptível | |
| 15 | Gerar **outro** `.scs` com outro usuário e trocar o arquivo na pasta `mod` | O texto novo aparece (um mod por vez: o novo substitui o anterior) | |
| 16 | Gerar com **tamanho 8 cm** e depois **16 cm**, e com altura "embaixo" | O adesivo muda conforme o preview do gerador, sem sair da faixa | |
| 17 | Gerar com **fundo transparente** e texto branco | Lê bem sobre o plástico preto; sem contorno estranho | |
| 18 | Mudar a câmera interna (FOV/posição do banco, se o jogo permitir) | Sem distorção forte; se o adesivo parecer esticado na rampa, anote | |

## Se algo falhar — o que enviar

Para cada item que não deu certo, anote e envie:

1. **O item** (número) e o que **aconteceu** versus o esperado.
2. **Versão do ETS2** e **versão do pack** do Tonho Nunes; qual **variante de cabine**.
3. O **`.scs`** usado (ou usuário, tamanho, posição e fundo escolhidos no gerador).
4. O **`game.log.txt`**, com as linhas que citam o mod (`insta_tag`, `instasticker`, `addon_hookup`, `.pmg`, `error`).
5. Um **print** da cabine, de frente e de lado.

### Pistas rápidas

| Sintoma | Provável causa | O que tentar |
|---|---|---|
| Item não aparece na loja | Ordem de mods ou o jogo não leu o registro do acessório | Conferir se os dois mods estão ativos, testar a ordem inversa; procurar `addon_hookup` no log |
| Item aparece sem ícone | Problema no ícone (`material/ui/accessory/insta_tag.*`) | Anotar e enviar o log |
| Item aparece, mas **nada no painel** | O modelo não carregou (`.pmg`/`.pmd`) ou fica fora da vista | Procurar `.pmg`/`.pmd` e `insta_sticker` no log; enviar print do painel |
| Adesivo no lugar errado | Posição da câmera estimada, outra variante de cabine ou outro interior | Print + variante; ajustar no gerador |
| Adesivo espelhado/invertido | Sentido da textura | Enviar print (é um bug do gerador) |
| Jogo trava ao carregar | Modelo inválido para o jogo | Enviar o `game.log.txt` **inteiro** |

## Sem o jogo

Os testes automáticos e a simulação rodam sem o jogo (precisam do pack — veja [`ENGINEERING.md`](ENGINEERING.md#como-rodar-os-testes)):

```powershell
node tools/test_mod.js <24_slp.pmg> <24_slp.pmd> <a.pmg> <a.pmd> <saida.scs>   # deve terminar em "TUDO OK"
STK_MODEL="<x.pmg>|<x.pmd>" node tools/render.js <pack> <24_slp.pmg> <24_slp.pmd> tools/sticker_b.png saida.png driver --noplate
```

Eles confirmam a consistência do arquivo e a posição calculada, **não** que o jogo aceita o modelo.
