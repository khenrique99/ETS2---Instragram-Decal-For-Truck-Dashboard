# Roteiro de teste no jogo (pt-BR)

Marque o resultado de cada item e cole no PR (ou em um comentário). Jogo: ETS2 1.62.x (anote a versão exata), Steam, 64 bits.
Pack do caminhão: *Pack Acessórios dos Volvos FH5* (Tonho Nunes), com a cabine **"2026 Facelift robust"** (interior `24_gt`).

> O usuário confirmou que o patch fixo ficou correto no jogo. A geração direta pelo HTML foi validada no navegador; teste também o SCS gerado. Se o resultado divergir, **o resultado real vale mais** — anote o que viu.

## Preparação

1. Rode `node tools/serve.js`, abra <http://localhost:8080/gerador.html>, escolha o caminhão, selecione o `.scs` do pack dele e digite um usuário.
2. Clique em **Gerar mod (.scs)** e salve `Insta_Sticker_Fixo_<caminhao>_teste123.scs` em `Documentos\Euro Truck Simulator 2\mod`.
3. No Gerenciador de Mods, ative o pack do Tonho Nunes e o mod fixo, nessa ordem. Deixe desativadas as versões antigas `Insta_Sticker_Volante_...`.
4. Inicie o jogo com `-nointro -developer` e carregue o perfil.
5. Tenha à mão `Documentos\Euro Truck Simulator 2\game.log.txt`. Procure por `instafixed`, `24_gt.pmg`, `24_gt.pmd`, `error` e `warning`.
   Anote qualquer linha que cite o mod.

## Itens

| # | O que fazer | Esperado | OK? |
|---|---|---|---|
| 1 | Carregar o perfil com o pack e o patch fixo ativos | O jogo abre sem travar; o `game.log.txt` não tem erro citando o mod | |
| 2 | Olhar o Gerenciador de Mods | `Insta_Sticker_Fixo_teste123.scs` está ativo; o mod antigo está desativado | |
| 3 | Entrar na cabine 2026 Facelift robust, sem comprar nenhum acessório | O adesivo já está **fixo atrás da coluna do volante**, alinhado ao volante | |
| 4 | Ler o adesivo | O `@teste123` lê da esquerda para a direita (não espelhado/invertido); ícone à esquerda | |
| 5 | Comparar com a simulação (`tools/render.js`, vista `driver`) | Posição e tamanho parecidos; anote deslocamentos com um print | |
| 6 | Mover a câmera (olhar de lado, de cima e de perto) | O adesivo acompanha a superfície: sem partes enterradas, flutuação ou *z-fighting* | |
| 7 | Inspecionar o material | Cores corretas, sem reflexo exagerado ou halo escuro | |
| 8 | Comprar/instalar uma caneca ou outro enfeite do painel | O adesivo continua fixo; não ocupa o encaixe do enfeite | |
| 9 | Trocar entre robust, dynamic e progressive do interior 24 | O adesivo aparece na mesma região nas três variantes | |
| 10 | Salvar, recarregar e dirigir | O adesivo permanece e não há queda perceptível de FPS | |
| 11 | Gerar outro mod pelo HTML (outro usuário/tamanho) e substituir o patch fixo | O novo texto/tamanho aparece; ative só um patch fixo por vez | |

## Outras cabines do FH5 e teste adicional da Scania

O mod gerado do FH5 traz seis interiores; só o `24_gt` foi confirmado. Repita os itens 3, 4, 6 e 9 nas outras cabines e anote o resultado. O usuário confirmou o adesivo da Scania NTG no painel do dashboard, perto do velocímetro; registre abaixo os resultados de cada cabine, se ainda não foram testadas individualmente:

| Interior | Cabine para escolher no jogo | Item 3 (fixo e alinhado) | Item 6 (sem flutuar/enterrar) |
|---|---|---|---|
| `24_gt_xl` | 2026 Facelift, **alta** (h3, aero ou 8x4) | | |
| `24_slp` | 2026 Facelift, **baixa** (h1) | | |
| `gt` | FH5 **2021**, média (h2) | | |
| `gt_xl` | FH5 **2021**, alta (h3 ou 8x4) | | |
| `slp` | FH5 **2021**, baixa (h1) | | |
| `model` | Scania NTG, cabine normal | Painel do dashboard perto do velocímetro | |
| `model_super` | Scania NTG, cabine Super | Painel do dashboard perto do velocímetro | |

No `game.log.txt`, procure também por `24_gt_xl.pmg`, `24_slp.pmg`, `gt.pmg`, `gt_xl.pmg` e `slp.pmg`. Nos interiores de 2021 confira as variantes dyn, prog e fh16 (os de 2026 têm também rob).

## Volvo FH3/FH4 (mods de teste confirmados no jogo)

O usuário confirmou que os mods de teste do FH3 e FH4 funcionaram no ETS2 1.62.4.2. As variantes específicas testadas não foram registradas; use a tabela para anotar a cobertura por cabine. Para gerar novamente, inicie `node tools/serve.js`; o servidor procura `base_vehicle.scs` nas bibliotecas Steam deste computador. Não é necessário pack de caminhão nem seleção manual de arquivos. Se não localizar o jogo, configure `ETS2_GAME_DIR` antes de iniciar o servidor.

| Caminhão | Interior | Cabine no jogo | Resultado esperado |
|---|---|---|---|
| FH3 | `cab_ab` | EU, alta | Adesivo fixo na capa da coluna, sem ocupar slot |
| FH3 | `cab_c` | EU, baixa | Adesivo fixo na capa da coluna, sem ocupar slot |
| FH4 | `gt_xl` | EU, alta | Adesivo fixo na capa da coluna, sem ocupar slot |
| FH4 | `gt` | EU, média | Adesivo fixo na capa da coluna, sem ocupar slot |
| FH4 | `slp` | EU, baixa | Adesivo fixo na capa da coluna, sem ocupar slot |

As variantes UK não estão cobertas. Confira posição, orientação do texto, folga contra a superfície e erros no `game.log.txt`; os testes locais não substituem a confirmação no jogo.

## Se algo falhar — o que enviar

Para cada item que não deu certo, anote e envie:

1. **O item** (número) e o que **aconteceu** versus o esperado.
2. **Versão do ETS2** e **versão do pack** do Tonho Nunes; qual **variante de cabine**.
3. O nome do patch fixo usado (ou usuário, tamanho, posição e fundo do gerador).
4. O **`game.log.txt`**, com as linhas que citam o mod (`instafixed`, `24_gt.pmg`, `24_gt.pmd`, `error`).
5. Um **print** da cabine, de frente e de lado.

### Pistas rápidas

| Sintoma | Provável causa | O que tentar |
|---|---|---|
| Adesivo aparece como item de loja | A versão antiga ainda está ativa | Desative-a e deixe ativo somente `Insta_Sticker_Fixo_...scs` |
| Adesivo não aparece | O patch ou os modelos do pack não foram carregados | Procurar `instafixed`, `24_gt.pmg` e `24_gt.pmd` no log |
| Adesivo no lugar errado | Diferença entre a posição medida e a câmera/modelo do jogo | Envie prints frontal e lateral, variante da cabine e `game.log.txt` |
| Adesivo espelhado/invertido | Sentido da textura | Enviar print (é um bug do gerador) |
| Jogo trava ao carregar | Modelo inválido para o jogo | Enviar o `game.log.txt` **inteiro** |

## Sem o jogo

Os testes automáticos e a simulação rodam sem o jogo (precisam do pack — veja [`ENGINEERING.md`](ENGINEERING.md#como-rodar-os-testes)):

```powershell
node tools/test_mod.js <24_gt.pmg> <24_gt.pmd> <a.pmg> <a.pmd> <saida.scs>   # deve terminar em "TUDO OK"
STK_MODEL="<x.pmg>|<x.pmd>" node tools/render.js <pack> <24_gt.pmg> <24_gt.pmd> tools/sticker_b.png saida.png driver --noplate
```

Eles confirmam a consistência do arquivo e a posição calculada, **não** que o jogo aceita o modelo.
