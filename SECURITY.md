# Segurança

Política e práticas de segurança do projeto. O gerador é uma **ferramenta local, offline e sem servidor**: não há conta, banco de dados,
backend nem dados pessoais. O risco real está em (1) o que o usuário digita virar conteúdo de arquivos, (2) arquivos de terceiros lidos
pelas ferramentas, (3) segredos/dados pessoais no Git e (4) a futura versão para o site.

## Modelo de ameaça

| Superfície | Quem controla | Risco | Estado |
|---|---|---|---|
| Campo `@usuario` | Qualquer pessoa (e, no site, qualquer visitante) | Injeção em arquivos `.sii`/`readme` do mod; XSS na página | Mitigado (abaixo) |
| Cores, sliders, textos de tamanho | Usuário | Valores fora da faixa que quebrem a geometria | Mitigado (limites no núcleo) |
| Pack `.scs`/`.pmg` lidos pelas ferramentas | Terceiros (arquivos do usuário) | Arquivo malformado que cause leitura fora dos limites ou travamento | Parcial — ver lacunas |
| Repositório Git | Desenvolvedor | Vazamento de segredos, fotos, dados de terceiros | Mitigado por `.gitignore` e revisão |
| Site futuro | Visitantes anônimos | CSP, cabeçalhos, XSS, abuso | **Pendente** |

## Controles em vigor (verificados no código)

1. **Sem rede e sem recursos externos.** O `gerador.html` não tem `fetch`, `XMLHttpRequest`, scripts, fontes ou imagens remotas. Tudo roda no navegador do usuário.
2. **Zero dependências.** Não há `package.json` nem bibliotecas de terceiros em tempo de execução; a superfície de cadeia de suprimentos é nula hoje.
3. **Entrada do `@usuario` sanitizada.** `cleanHandle` remove tudo fora de `[A-Za-z0-9._]` e limita a 30 caracteres. Isso impede aspas, quebras de linha e `@@` que alterariam o `.sii`, e caracteres HTML. A interface usa `textContent` (não `innerHTML`) para mostrar valores.
4. **Nomes de arquivo no ZIP são fixos** (definidos pelo código, nunca vindos do usuário): sem *path traversal*.
5. **O `.scs` contém apenas dados** (texto de definição, materiais, modelo, texturas). Não geramos DLLs, plugins nem scripts.
6. **Limites de geometria no núcleo.** Largura, deslocamento e altura são recortados para a área válida; larguras impossíveis lançam erro em vez de gerar um modelo inválido.
7. **Segredos fora do Git.** `.claude/settings.local.json` é ignorado; o `gh` usa o chaveiro do sistema (nenhum token em arquivos do projeto). A foto pessoal e as imagens renderizadas do interior estão no `.gitignore`.
8. **Repositório privado** até a revisão de direitos (ver abaixo).

## Lacunas conhecidas (a corrigir)

| # | Lacuna | Risco | Correção prevista |
|---|---|---|---|
| 1 | `buildModFiles` **confia** que o chamador já sanitizou o `handle` (a sanitização está na interface e em `make_scs.js`, não dentro da função). **Reproduzido:** chamando a função direto com `x"` + quebra de linha + `}`, as linhas extras entram no `.sii` do acessório. Pela interface isso não acontece (o `cleanHandle` limpa antes). | Um novo chamador (por exemplo, o site) pode esquecer e gravar texto livre no `.sii`. | Sanitizar dentro de `buildModFiles` (defesa em profundidade) e rejeitar vazio. |
| 2 | **Sem CSP** no `gerador.html`. | No site, qualquer injeção futura executaria script livremente. | `<meta http-equiv="Content-Security-Policy">` restritivo (sem rede; só `data:`/`blob:` para imagens) e cabeçalhos no servidor. |
| 3 | Leitores (`pmgread.js`, `getfile.js`) **não limitam tamanhos** nem validam offsets de arquivos malformados. | Travamento ou exceção ao abrir um `.scs`/`.pmg` adulterado. | Validar contagens/offsets contra o tamanho do arquivo; limitar descompressão. Enquanto isso: usar apenas arquivos próprios. |
| 4 | `new Function` em `make_scs.js`/`test_mod.js` para carregar o núcleo do HTML. | Só executa o `gerador.html` **do próprio repositório**, mas é um padrão a evitar. | Extrair o núcleo para um módulo (`core.js`) — ver `ENGINEERING.md`. |
| 5 | Sem verificação de integridade do `.scs` gerado. | Baixa. | Opcional: exibir um hash do arquivo para conferência. |

## Dados de terceiros e direitos

- `tools/patch2.json` deriva de **medidas** do interior do *Pack Acessórios dos Volvos FH5* (Tonho Nunes). Confirmar com o autor antes de tornar o repositório público ou publicar no site.
- Nunca commitar arquivos do pack, do jogo (SCS Software) ou do logotipo do Instagram. O ícone é desenhado por formas simples.
- O projeto é de fãs e não tem vínculo com SCS Software nem com Meta.

## Para a futura versão no site

- Manter a geração **100 % no navegador** (sem enviar o `@usuario` nem imagens a servidor).
- CSP restritivo, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, HTTPS obrigatório.
- Se houver qualquer backend (contador, analytics, download hospedado): sem dados pessoais, rate limit, validação do `handle` no servidor com a mesma regra do `cleanHandle`.
- Sem *cookies* nem *trackers* de terceiros sem aviso e consentimento (LGPD).
- Nome de arquivo do download derivado **apenas** do `handle` sanitizado.

## Boas práticas para quem contribui

- Nunca coloque tokens, e-mails, caminhos pessoais ou fotos no repositório; revise `git status` e `git diff --staged` antes de commitar.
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
