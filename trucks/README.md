# trucks/ — interiores-base dos caminhões (não versionados)

Aqui ficam os arquivos do caminhão que servem de base para gerar o mod. O usuário final **não** envia nem precisa ter o pack:
o gerador lê esta pasta e devolve o `.scs` pronto.

## Onde colocar

```
trucks/
  volvo_fh5/              ← um diretório por caminhão (id = nome da pasta)
    interior.pmg          ← 24_gt.pmg do Pack Acessórios dos Volvos FH5 (Tonho Nunes)
    interior.pmd          ← 24_gt.pmd do mesmo pack
```

Os nomes são fixos: `interior.pmg` e `interior.pmd`. Os `.pmg`/`.pmd` estão no `.gitignore` (arquivos de terceiros; só versionar com autorização do autor — ver [`CREDITS.md`](../CREDITS.md)).

## Como preencher

Com o pack em mãos, extraia só os dois arquivos:

```powershell
node tools/extract_truck.js "C:\caminho\Pack Acessorios dos Volvo_FH5.scs" trucks/volvo_fh5
```

Ou copie à mão: caminho dentro do pack `vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmg` e `.pmd`, salvos como `interior.pmg` e `interior.pmd`.

## Como testar

```powershell
node tools/make_fixed.js trucks/volvo_fh5 tools/sticker_b.png dist/teste.scs usuario 140 0 100
```

Ative o `.scs` gerado depois do pack no Gerenciador de Mods (roteiro: [`docs/TESTE-NO-JOGO.md`](../docs/TESTE-NO-JOGO.md)).

## Novo caminhão

Cada caminhão precisa de: `interior.pmg/pmd`, o mapa de projeção (`patch2.json`, medido com `tools/make_patch2.js`), o nome da peça do painel e os locators
(hoje fixos no código: `part_24`, `set_dashbrd`, `steering_w`). Ao entrar o segundo caminhão, isso vira um `truck.json` dentro da pasta dele.
