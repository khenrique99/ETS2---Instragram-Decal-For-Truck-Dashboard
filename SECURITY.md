# Segurança

Política e práticas de segurança do projeto. O gerador é uma **ferramenta local, offline e sem servidor**: não há conta, banco de dados,
backend nem dados pessoais. O risco real está em (1) o que o usuário digita virar conteúdo de arquivos, (2) arquivos de terceiros lidos
pelas ferramentas, (3) segredos/dados pessoais no Git e (4) a futura versão para o site.

## Modelo de ameaça

| Superfície | Quem controla | Risco | Estado |
|---|---|---|---|
| Campo `@usuario` | Qualquer pessoa (e, no site, qualquer visitante) | Injeção em arquivos `.sii`/`readme` do mod; XSS na página | Mitigado (abaixo) |
| Cores, sliders, textos de tamanho | Usuário | Valores fora da faixa que quebrem a geometria | Mitigado (limites no núcleo) |
| `.scs` escolhido pelo usuário (lido no navegador) | Usuário | Arquivo malformado que cause leitura fora dos limites ou travamento | HashFS v1/v2; cabeçalho, índices, metadados e offsets validados; leitura parcial; saída descomprimida limitada (64 MB para `.pmg`, 4 MB para o resto; índice v2 limitado a 64 MB) |
| `trucks/index.json` e `truck.json` servidos ao navegador | Mantenedor | Arquivo adulterado no servidor; id de caminhão forjado na URL | Ids validados (`/^[a-z0-9_-]+$/`); `serve.js` serve só uma lista permitida |
| `.scs`/`.pmg` lidos pelas ferramentas CLI | Usuário/terceiros | Arquivo malformado que cause leitura fora dos limites ou travamento | Parcial — ver lacunas |
| Repositório Git | Desenvolvedor | Vazamento de segredos, fotos, dados de terceiros | Mitigado por `.gitignore` e revisão |
| Site futuro | Visitantes anônimos | CSP, cabeçalhos, XSS, abuso | **Pendente** |

## Controles em vigor (verificados no código)

1. **Sem recursos externos e nada do usuário sai do computador.** O `gerador.html` só faz `fetch` do mesmo servidor (`trucks/index.json`, `trucks/<id>/truck.json` e intervalos de `base_vehicle.scs`); sem scripts, fontes ou imagens remotas. Os packs de FH5/Scania são processados no navegador. Em FH3/FH4, o servidor Node localiza o jogo nas bibliotecas Steam e envia ao navegador, pela conexão local, apenas os trechos necessários. Nenhum arquivo é enviado pela internet.
2. **Zero dependências.** Não há `package.json` nem bibliotecas de terceiros em tempo de execução; a superfície de cadeia de suprimentos é nula hoje.
3. **Entrada do `@usuario` sanitizada.** `cleanHandle` remove tudo fora de `[A-Za-z0-9._]` e limita a 30 caracteres. Isso impede aspas, quebras de linha e `@@` que alterariam o `.sii`, e caracteres HTML. A interface usa `textContent` (não `innerHTML`) para mostrar valores.
4. **Nomes de arquivo no ZIP são fixos** (definidos pelo código, nunca vindos do usuário): sem *path traversal*.
5. **O `.scs` contém apenas dados** (texto de definição, materiais, modelo, texturas). Não geramos DLLs, plugins nem scripts.
6. **Limites de geometria no núcleo.** Largura, deslocamento e altura são recortados para a área válida; larguras impossíveis lançam erro em vez de gerar um modelo inválido.
7. **Segredos fora do Git.** `.claude/settings.local.json` é ignorado; o `gh` usa o chaveiro do sistema (nenhum token em arquivos do projeto). A foto pessoal e as imagens renderizadas do interior estão no `.gitignore`.
8. **Repositório público sem arquivos de terceiros.** O usuário informa o próprio pack; o `.gitignore` bloqueia `*.scs` e os interiores extraídos (`trucks/*/*.pmg|pmd`). Só medidas numéricas são versionadas (ver `CREDITS.md`).

## Lacunas conhecidas (a corrigir)

| # | Lacuna | Risco | Correção prevista |
|---|---|---|---|
| 1 | **Sem CSP** no `gerador.html`. | No site, qualquer injeção futura executaria script livremente. | `<meta http-equiv="Content-Security-Policy">` restritivo (sem rede; só `data:`/`blob:` para imagens) e cabeçalhos no servidor. |
| 2 | Leitores CLI (`pmgread.js`, `getfile.js`) não limitam tamanhos nem validam todos os offsets de arquivos malformados. | Travamento ou exceção ao abrir um `.scs`/`.pmg` adulterado. | Aplicar limites e validação também aos leitores CLI; por enquanto, usar somente arquivos conhecidos. O leitor no navegador já limita a descompressão do interior. |
| 3 | `new Function` em `make_scs.js`/`test_mod.js` para carregar o núcleo do HTML. | Só executa o `gerador.html` **do próprio repositório**, mas é um padrão a evitar. | Extrair o núcleo para um módulo (`core.js`) — ver `ENGINEERING.md`. |
| 4 | Sem verificação de integridade do `.scs` gerado. | Baixa. | Opcional: exibir um hash do arquivo para conferência. |

## Dados de terceiros e direitos

- Os mapas numéricos de `trucks/<id>/truck.json` derivam de medições dos interiores do pack do Tonho Nunes (FH5/Scania) e do `base_vehicle.scs` da SCS (FH3/FH4). Não há modelos ou texturas desses arquivos no repositório. Confirmar os direitos aplicáveis antes de publicar a mudança.
- Nunca commitar packs `.scs`, interiores extraídos (`trucks/*/*.pmg|pmd`), arquivos do jogo (SCS Software) ou o logotipo do Instagram. **O repositório é público.** O ícone é desenhado por formas simples.
- O projeto é de fãs e não tem vínculo com SCS Software nem com Meta.

## Para a futura versão no site

- Manter a geração **100 % no navegador** (sem enviar o `@usuario` nem imagens a servidor).
- CSP restritivo, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, HTTPS obrigatório.
- Se houver qualquer backend (contador, analytics, download hospedado): sem dados pessoais, rate limit, validação do `handle` no servidor com a mesma regra do `cleanHandle`.
- Sem *cookies* nem *trackers* de terceiros sem aviso e consentimento (LGPD).
- Nome de arquivo do download derivado **apenas** do `handle` sanitizado.

## Boas práticas para quem contribui

- Nunca coloque tokens, e-mails, caminhos pessoais, packs ou fotos no repositório; revise `git status` e `git diff --staged` antes de commitar.
- Não adicione dependências sem necessidade; se precisar de uma ferramenta de desenvolvimento, fixe a versão e rode `npm audit`.
- Qualquer texto vindo de usuário que entre em arquivo do mod ou na página passa pela mesma sanitização e por `textContent`.
- Não abra, em ferramentas deste repositório, arquivos `.scs`/`.pmg` de origem desconhecida.

## Como reportar uma vulnerabilidade

Use **GitHub → Security → Report a vulnerability** (aviso privado) neste repositório, ou abra uma conversa privada com o mantenedor.
Evite descrever a falha em *issues* públicas. Informe: o que acontece, como reproduzir e o impacto.
Como o projeto está em fase de teste, não há prazo formal de resposta; vulnerabilidades que afetem o site terão prioridade.

## Checklist de segurança por mudança

- [ ] Algum texto novo vindo do usuário entra em arquivo do mod, HTML ou nome de arquivo? Passa por sanitização e `textContent`?
- [ ] Alguma chamada de rede, recurso externo ou dependência nova? (Não deveria haver.)
- [ ] Algum arquivo de terceiros, foto ou segredo no `git status`?
- [ ] Os limites de entrada (largura, deslocamento, altura) continuam recortados no núcleo?
- [ ] O `fetch` continua só no mesmo servidor (ids validados) e o pack escolhido é lido somente localmente, com descompressão limitada?
