# Performance

Onde o tempo e o espaço são gastos, quanto custa hoje e como medir. Os números abaixo foram **medidos** (Node 26, uma máquina de desenvolvimento,
mediana de execuções repetidas), não estimados. Ainda **não** foram medidos em celular nem no jogo.

## Medidas atuais

### Geração do mod (o que o usuário espera ao clicar em "Gerar")

| Etapa | Mediana | Observação |
|---|---|---|
| Malha do adesivo (247 vértices) | 0,6 ms | Interpolação no mapa de projeção. |
| Escrever PMG | 0,2 ms | |
| Mipmaps 1024×256 | 2,5 ms | |
| DDS DXT5 1024×256 (blocos + mips) | ≈ 20–60 ms | **Maior custo.** Varia com o aquecimento do JIT. |
| DDS DXT5 256×64 (ícone) | 1,2 ms | |
| ZIP sem compressão (≈ 380 KB) | 1,0 ms | |
| **`buildModFiles` completo** | **≈ 22 ms** (pior 27 ms) | Síncrono, na thread da interface. |

Uso de memória no núcleo: ≈ 7 MB de heap.

### Tamanhos

| Item | Tamanho | Observação |
|---|---|---|
| `gerador.html` | ≈ 62 KB | Núcleo (inclui a leitura do pack) e interface. As medidas ficam em `trucks/<id>/truck.json` (≈ 110–140 KB), buscadas ao abrir. |
| `.scs` gerado | ≈ 387 KB | 350 KB é a textura 1024×256 com 11 mipmaps. |
| Modelo (`.pmg`) | ≈ 11,7 KB | 247 vértices, 432 triângulos (largura 14 cm). |

### Custo no jogo (por raciocínio, não medido no jogo)

Uma peça, um material, 432 triângulos, uma textura 1024×256 DXT5 — desprezível frente ao interior (≈ 84 mil triângulos só nas peças usadas).
O vértice de 36 bytes e os índices de 16 bits seguem o formato do jogo; não há custo extra de CPU.

### Ferramentas offline (uma vez, não afetam o usuário)

| Comando | Tempo | Por que |
|---|---|---|
| `make_patch2.js` | ≈ 80 s | 3 872 raios × ≈ 84 mil triângulos, força bruta (sem estrutura de aceleração). Roda só ao mudar a câmera/área. |
| `render.js` (1400×860, supersampling 2×) | ≈ 1 s | Rasterizador em CPU com z-buffer. |
| `test_mod.js` | alguns segundos | Raios dos vértices contra o painel. |

## Orçamentos (metas; revisar quando houver medida no alvo)

| Item | Meta | Situação |
|---|---|---|
| Gerar o mod | ≤ 100 ms no PC, ≤ 300 ms em celular médio (sem travar a UI) | PC ok (≈ 22 ms); **celular não medido** |
| Resposta dos controles (preview da área) | ≤ 16 ms por movimento do slider | Desenho em canvas 640×150: leve; não medido formalmente |
| `gerador.html` | ≤ 250 KB | 144 KB ok |
| `.scs` | ≤ 500 KB | 387 KB ok |
| Modelo do adesivo | ≤ 500 triângulos | 432 (14 cm) e 480 (16 cm) ok; **552 com 18 cm excede** — limitar a largura ou reduzir a resolução da malha |

## Regras

1. **Não bloquear a interface.** Hoje a geração leva ≈ 22 ms e fica na thread principal. Se passar de ≈ 50 ms (por exemplo, textura maior), mover a codificação DXT5 para um `Worker`.
2. **Medir antes de otimizar.** Qualquer "otimização" traz o antes/depois neste formato (mediana de ≥ 10 execuções, mesma máquina).
3. **Textura é o custo dominante** (tempo e bytes). Antes de mexer em geometria, olhar a textura: tamanho, número de mipmaps, DXT5 vs. DXT1 (DXT1 não tem alfa suave; o adesivo precisa de alfa).
4. **Não recomputar o que não mudou.** Hoje o preview de posição só redesenha o canvas pequeno, e a malha só é gerada em "Gerar". Se o preview passar a usar a malha 3D, calcular com *debounce*.
5. **Sem alocações em laço quente.** `encodeDXT5` aloca arrays por bloco: aceitável hoje; ao crescer, reutilizar buffers.
6. **Dados medidos são pequenos de propósito.** O mapa de projeção tem 3 872 pontos × 3 coordenadas com 5 casas; não aumentar a resolução sem motivo (cresce o HTML linearmente).

## Oportunidades (não feitas)

- `make_patch2.js`: grade espacial ou BVH nos triângulos (deve reduzir de ≈ 80 s para poucos segundos).
- `encodeDXT5`: pré-alocar buffers de blocos; evitar `filter`/`map` por bloco.
- Mapa de projeção: guardar como `Float32Array` em base64 (≈ 3× menor que JSON) quando o HTML ficar pesado para o site.
- Textura 1024×256 → 512×128 reduziria o `.scs` para ≈ 100 KB, ao custo de nitidez do texto de perto (decidir olhando no jogo).

## Como medir

Núcleo no Node (mediana de várias execuções; a 1ª é descartada para aquecer o JIT):

```js
// salvar como tools/bench.js (não versionado) e rodar: node tools/bench.js
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../gerador.html', 'utf8');
const m = { exports: {} }; new Function('module', html.match(/<script id="core">([\s\S]*?)<\/script>/)[1])(m);
const C = m.exports, W = 1024, H = 256, rgba = new Uint8ClampedArray(W * H * 4).fill(200);
const icon = { rgba: C.mipChain(rgba, W, H)[2].data, w: 256, h: 64 };
const run = fn => { fn(); const a = []; for (let i = 0; i < 15; i++) { const s = process.hrtime.bigint(); fn(); a.push(Number(process.hrtime.bigint() - s) / 1e6); } return a.sort((x, y) => x - y)[7]; };
console.log('buildModFiles (ms, mediana):', run(() => C.buildModFiles(rgba, W, H, 'usuario', icon, { width: 0.14, xoff: 0, yfrac: 1 })).toFixed(1));
```

No navegador (via `node tools/serve.js`): DevTools → Performance → escolher o caminhão, selecionar o pack e clicar em "Gerar mod (.scs)". Medido com packs reais de 436–743 MB: ≈ 0,2 s (FH5, só o `24_gt`; **não remedido** com os 6 interiores, que geram ≈ 33 MB) e ≈ 0,3 s (NTG) por geração, incluindo a leitura dos interiores (≈ 70–80 ms); o pack não é carregado inteiro. Testes de malha: `node tools/test_mod.js …`.

Regra: registrar a máquina, o navegador/Node e o tamanho da entrada junto com cada número.
