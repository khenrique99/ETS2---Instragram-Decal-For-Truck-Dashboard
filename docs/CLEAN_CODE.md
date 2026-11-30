# Código limpo

Regras para escrever e revisar código neste projeto. São curtas de propósito: o que não está aqui segue o bom senso e o estilo do arquivo vizinho.

## Estrutura

- **Núcleo sem DOM.** Nada de `document`, `window` ou `canvas` em `core_model.js` nem no `<script id="core">`. Quem precisa de pixels recebe um `Uint8ClampedArray` já pronto.
- **Uma responsabilidade por função.** Se o nome precisa de "e" (`lerEMontar`), são duas funções. Referência de tamanho: até ~40 linhas; acima disso, quebrar ou justificar em comentário.
- **Dados fora do código.** Medidas vêm de `patch2.json` (gerado). Constantes que o código usa ficam no topo do bloco, nomeadas e com unidade (`const lift = 0.0025 // metros`).
- **Dependências: nenhuma em tempo de execução.** Ferramentas de desenvolvimento (linter, formatador) podem existir, mas nada disso vai para o `gerador.html`.
- **Gerado vs. fonte.** Mudou `core_model.js` ou `patch2.json` → rodar `node tools/build_gerador.js`. Não editar o trecho gerado no HTML.

## Nomes e idioma

- **Identificadores em inglês** (`buildStickerMesh`, `patchPoint`), **comentários, mensagens de erro e interface em português (pt-BR)**.
- Nomes dizem o quê, não como: `stickerLimits`, não `calc2`. Abreviações só as de domínio, conhecidas: `pmg`, `pmd`, `uv`, `dds`, `tobj`, `quat`.
- **Unidades e sistemas de coordenadas no nome ou no comentário.** Metros no espaço do interior (+x direita, +y cima, −z frente); `s,t` em metros no plano virtual do olho; `local` = espaço do ponto de fixação. Misturar espaços sem anotar é a causa nº 1 de erro aqui.

## Números mágicos

- Proibido número solto sem explicação. Exceção: offsets de formato binário (`o + 64`, `88`, `0xfffffff0`), que **devem** ter um comentário de origem ("conferido em `a.pmg`") ou virar uma tabela nomeada (dívida registrada em [`ENGINEERING.md`](ENGINEERING.md)).
- Tolerâncias de teste (`0.0005`, `0.0070`) levam o motivo no texto da própria verificação.

## Erros

- **Falhar alto e cedo**, com mensagem útil em pt-BR: `throw new Error('adesivo largo demais para a área')`.
- Nada de `catch {}` vazio. Só capturar onde há ação possível (a interface mostra o erro em `#status`).
- Validar na **fronteira** (entrada do usuário, arquivo lido), não no meio do núcleo. Ver [`SECURITY.md`](../SECURITY.md).

## Estilo

- JavaScript moderno: `const`/`let` (sem `var`), aspas simples, ponto e vírgula, 2 espaços, `===`.
- Linhas novas com até ~140 colunas. Código denso existente não precisa ser reformatado só por estilo — reformatar junto com a mudança funcional, não à parte.
- Preferir funções puras e retornar valores a mutar parâmetros.
- Comentário explica o **porquê** e as convenções de formato ("cross(e1,e2)·normal < 0 — convenção do jogo, conferida em quads reais"), não repete o código.

## Testes

- Todo bug corrigido ganha um teste que falharia antes da correção.
- Teste de formato compara **bytes** contra arquivo real; teste de geometria compara contra a **superfície real**. Não trocar por "parece certo".
- Não relaxar uma tolerância para o teste passar sem entender a causa (a folga de 0,85 mm → 2,5 mm foi decidida depois de medir; ver histórico).

## Git

- **Conventional Commits**: `<tipo>(<escopo>): <resumo no imperativo, minúsculo, sem ponto>`. Tipos: `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `build`, `ci`, `chore`. Escopos: `core`, `model`, `ui`, `tools`, `build`, `docs`. Corpo em pt-BR com o motivo quando não é óbvio.
- Todo commit sai **no nome do Kelvin**, **sem** `Co-Authored-By` nem atribuição automática de ferramentas.
- Um assunto por commit. Mudança gerada (HTML reemendado) vai junto com a fonte que a causou.
- Nada de arquivos do pack/jogo, fotos pessoais ou segredos (veja `.gitignore`). Branches: `feature/*`/`fix/*` → `dev`; nunca commit direto na `main`; nunca `push --force` na `main` ou na `dev`.

## Checklist de revisão

- [ ] Núcleo continua sem DOM e sem rede?
- [ ] Unidades/espaços de coordenadas explícitos nas funções novas?
- [ ] Nenhum número solto sem origem? Nenhum `catch` mudo?
- [ ] Teste novo ou ajustado? `test_pmgwrite.js` e `test_mod.js` passam?
- [ ] `build_gerador.js` rodado se necessário? Docs atualizados?

## Refatorações já identificadas (fazer quando surgir a oportunidade)

1. Extrair o núcleo para um módulo único (`core.js`) usado pelo HTML e pelo Node, eliminando o `new Function` sobre o texto do HTML.
2. Tabelas nomeadas para offsets de PMG/PMD.
3. Separar `tools/` em `tools/build`, `tools/inspect` e `tools/test`.
4. `package.json` com scripts (`build`, `test`) e linter/formatador como dependência de desenvolvimento.
