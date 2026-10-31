# Níveis de detalhe da galáxia: o contrato da pirâmide

> Frente 1 da galáxia viva (chat `motor-lod`, 31/10/2026). Plano mestre: `docs/diario/execucoes/GVI-galaxia-viva--MD_EXECUCAO.md`. Estudo e execução: `docs/diario/execucoes/GVI-motor-lod--MD_EXECUCAO.md`. Código do motor: `apps/painel/features/agentes/frota/lod/`. Cortador: `scripts/pecas/piramide.py`.
>
> Quem usa: a fábrica de peças (frente 4) gera e corta no formato abaixo; a máquina viva (frente 5) publica e grava o manifesto; os projetos dos planetas (frente 2) e os agentes em ação (frente 3) dão nome aos corpos novos. A galáxia lê tudo sem deploy.

## 1. A ideia em uma frase
Cada corpo da galáxia (planeta, superfície, estação, nave, sede, especialista, worker, pedra do cinturão, seção de projeto) é uma **pirâmide de ladrilhos quadrados** (quadtree, como os mapas e as texturas virtuais dos jogos): o nível 0 é o corpo inteiro num ladrilho só e cada nível seguinte dobra o lado. A tela pede só os ladrilhos do nível que a distância exige e só os que estão na tela, o centro primeiro. Faltou nível, o motor estica o pai enquanto o filho chega e, se o corpo não tem nível mais fundo, a câmera para antes de borrar.

## 2. Corpo
Um corpo tem uma **chave de corpo**: `<grupo>/<slug>`, só minúsculas, números e hífen.

| Grupo | O que é | Exemplo | Quem desenha na galáxia |
|---|---|---|---|
| `pecas` | uma peça do catálogo (`components/pecas/catalogo.ts`), pelo `id` dela | `pecas/estacao`, `pecas/nave`, `pecas/worker`, `pecas/sede-sintetica`, `pecas/estacao-aprendizado-frontend` | `PecaNoSvg` (toda peça parada do catálogo passa pelo motor) |
| `superficies` | a superfície de um planeta, pela textura (`texturaDoPlaneta`: a chave do projeto ou `1`, `2`) | `superficies/k2con`, `superficies/1` | `SuperficieDoPlaneta` |
| `secoes` | estação de um projeto ou seção dentro de um planeta (frente 2) | `secoes/k2con--sistema-de-parcerias`, `secoes/iocus--admin` | o componente da frente 2/3, com `CorpoEmNiveis` |
| `asteroides` | pedra do cinturão | `asteroides/3` | `CinturaoDeAsteroides` |
| `aranhas` | aranha do Spider na galáxia, uma por programa (frente 6) | `aranhas/aranha-<programa>` | `AranhasDaGalaxia.tsx` (`PecaNoSvg` com `corpoProprio`) |

O slug de `secoes` é `<projeto>--<seção>` (dois hífens), com os slugs de `painel.project_sections` (frente 2). **Corpo próprio sem deploy**: planeta ou estação de projeto que não tem peça no catálogo procura `pecas/planeta-<projeto>` (ou `pecas/estacao-<projeto>`) no índice; se achar, a pirâmide cobre a peça genérica desde o nível 0 (`PecaNoSvg` com `corpoProprio`, `CorpoEmNiveis` com `desdeZero`).

## 3. A pirâmide
- **Ladrilho**: quadrado de **512 px**, WebP com alfa (qualidade 82; `-alpha_q 90`). Sem sobra nas bordas: o motor sobrepõe meio pixel de tela para fechar a fresta.
- **Nível `z`**: o corpo inteiro tem `512 × 2^z` px de lado e `2^z × 2^z` ladrilhos. Nível 0 = 512 px (1 ladrilho); 1 = 1024; 2 = 2048; **3 = 4096 (o "pedaço 4K")**; 4 = 8192; 5 = 16384; 6 = 32768 (teto do contrato).
- **Quadrado sempre**: a imagem que não é quadrada é centrada num quadrado transparente antes de cortar.
- **Nome do arquivo**: `<corpo>/<versao>/<z>/<x>-<y>.webp`, com `x` da esquerda para a direita e `y` de cima para baixo, contando de 0. Ex.: `superficies/k2con/2026-10-31a/3/5-2.webp`.
- **Versão** (`AAAA-MM-DD` + letra): pasta nova a cada recorte. Nunca se sobrescreve um ladrilho publicado; o manifesto aponta para a versão nova e o cache do navegador vale para sempre (`Cache-Control: max-age=31536000, immutable`).
- **Esparsa**: um nível não precisa estar inteiro. Do nível 3 em diante, normalmente só existem os ramos onde há o que ver (o continente com o projeto, o hangar da estação). O manifesto diz quais.
- **Pedaço 4K da fábrica** (enxerto): uma imagem de 4096 px que cobre **um nó** `(z, x, y)` vira os ladrilhos de `z+1`, `z+2` e `z+3` daquele nó. Para manter a coesão ao aproximar, a fábrica parte da imagem do nó (o pai ampliado, img2img ou upscaling guiado), nunca de um prompt solto: o que se vê de longe é o que se encontra de perto.

## 4. Onde fica
- **Bucket público do Supabase Storage `galaxia-lod`** (projeto do painel). URL de leitura: `https://kjybgnhplzzqtutsbcdw.supabase.co/storage/v1/object/public/galaxia-lod/<caminho>`. A galáxia lê daí sem deploy; o endereço pode ser trocado por `NEXT_PUBLIC_GALAXIA_LOD_URL`.
- Envio: `python scripts/pecas/piramide.py publicar <pasta-cortada>` (usa `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` de `~/.sintetica/painel-prod.env`; no servidor, o mesmo env).
- Originais (a imagem inteira antes do corte, os pedaços 4K) ficam **fora do Git**: `C:/dev/_painel_assets_originais/galaxia/lod/<corpo>/` no PC e `~/pecas/galaxia/lod/<corpo>/` na VPS.

## 5. O manifesto
Um JSON por corpo, em `<corpo>/manifesto.json` no bucket (sem versão no caminho: ele é a única coisa que muda), mais o índice.

```json
{
  "corpo": "superficies/k2con",
  "versao": "2026-10-31a",
  "ladrilho": 512,
  "zMax": 5,
  "niveis": { "0": "inteiro", "1": "inteiro", "2": "inteiro", "3": "inteiro", "4": ["9-4", "9-5", "10-4"], "5": ["18-8", "18-9"] },
  "alfa": false,
  "conteudo": [0, 0, 1, 1],
  "porque": "Continentes com o núcleo da K2CON e os quatro tipos de parceiro (assets-src/galaxia/superficies.json)",
  "origem": { "gerador": "gemini", "ampliador": "real-esrgan-x4plus", "pedacos4k": [[1, 1, 0]], "por": "fabrica-de-pecas" },
  "atualizado": "2026-10-31T23:10:00-03:00"
}
```
| Campo | Regra |
|---|---|
| `corpo`, `versao` | iguais ao caminho dos ladrilhos |
| `ladrilho` | 512 (fixo nesta versão do contrato) |
| `zMax` | o nível mais fundo que existe em algum ramo |
| `niveis` | por nível: `"inteiro"` ou a lista `"x-y"` dos ladrilhos que existem. Todo nível de 0 até o primeiro esparso é `"inteiro"`. Um ladrilho só existe se o pai dele existe |
| `alfa` | se a peça tem transparência (as peças do catálogo têm; as superfícies não) |
| `conteudo` | onde está o desenho no quadrado (fração `x0, y0, x1, y1`), para a peça que foi centrada num quadrado |
| `porque`, `origem` | de onde veio (prompt, gerador, ampliador, quais nós ganharam pedaço 4K e quem fez) |

**Índice** `indice.json` na raiz do bucket: `{ "contrato": 1, "corpos": { "<corpo>": "<versao>", ... }, "atualizado": "..." }`. A galáxia lê o índice ao abrir (sem cache longo) e só pede o manifesto do corpo que vai aparecer. Quem publica (o `piramide.py publicar`, a máquina viva) **lê, acrescenta e grava** o índice no fim; o manifesto vai antes do índice e os ladrilhos antes do manifesto, então ninguém lê um manifesto que aponta para ladrilho que ainda não subiu.

Corpo sem manifesto: a galáxia desenha a peça como hoje (a imagem do catálogo, `mini/` de longe).

## 6. Limiares (o que o motor faz com o tamanho na tela)
`lado` = o lado do corpo na tela, em **pixels do aparelho** (unidades do SVG × px por unidade × `devicePixelRatio` até 2).

| Situação | O que aparece |
|---|---|
| `lado` < 218 px | a mini do catálogo (256 px), como hoje |
| corpo com manifesto | o nível `z = ⌈log2(lado / 512) − 0,2⌉`, entre 0 e `zMax`: troca de nível quando o nível de cima ficaria esticado mais de 15%. Subindo, o nível novo só entra quando os ladrilhos visíveis dele chegaram (o pai fica embaixo); descendo, troca na hora |
| ladrilho que falta (esparso ou ainda carregando) | o ancestral mais próximo que existe, recortado e esticado no lugar dele |
| `lado` > `512 × 2^zMax × 1,5` | o corpo **esgotou**: se ele está no centro da tela, a câmera não aproxima mais (o limite de zoom é o do corpo mais raso entre os que cruzam o meio da tela). É ali que entra o portal (seção, estação: `docs/integracoes/universo.md`) ou o pedido de pedaço 4K à fábrica |
| superfícies | depois do `zMax`, a camada de relevo e o close-up em ladrilho (`perto/`) de `SuperficieDoPlaneta` continuam como detalhe procedural até o zoom máximo; elas não contam para o limite |

**Prioridade**: a fila de pedidos ordena pela distância do centro do ladrilho ao centro da tela (o meio primeiro), depois pelo nível (raso antes de fundo). Até 6 pedidos ao mesmo tempo. Pedido de ladrilho que saiu da tela antes de começar é cancelado.

**Memória**: os ladrilhos decodificados ficam num LRU com orçamento de **192 MB** (96 MB em tela de toque), contando `512 × 512 × 4` bytes por ladrilho; o que sai do orçamento é descartado, o mais antigo primeiro, nunca um que está na tela. **Disco**: cada ladrilho baixado vai para o Cache API do navegador (`galaxia-lod-v1`); a segunda visita lê do disco.

## 7. Como um corpo novo entra
1. **Nome**: escolher a chave pelo §2 (a frente 2 diz o slug da seção).
2. **Imagem**: gerar no método PromptLens, com alfa se for peça solta, o maior lado possível (2048 px ou mais), upscaling (Gemini do navegador ou Real-ESRGAN na VPS). Original fora do Git (§4).
3. **Cortar**: `python scripts/pecas/piramide.py cortar <imagem> --corpo <grupo/slug> [--porque "..."] [--saida <pasta>]` → pasta com os níveis e o `manifesto.json`. Pedaço 4K de um nó: `python scripts/pecas/piramide.py enxertar <imagem-4k> --corpo <grupo/slug> --no z/x/y --pasta <pasta>`.
4. **Publicar**: `python scripts/pecas/piramide.py publicar <pasta>` (ladrilhos, depois o manifesto, depois o índice).
5. **Desenhar**: corpo de `pecas/` não precisa de código (entrou no catálogo, o motor acha; `pecas/planeta-<projeto>` e `pecas/estacao-<projeto>` valem mesmo fora do catálogo, lidos do índice ao abrir a página). Corpo novo de `secoes/` usa `<CorpoEmNiveis corpo="secoes/..." x y largura />` (em `features/agentes/frota/lod/`), que cai num desenho próprio enquanto o manifesto não existe (com `desdeZero` a pirâmide cobre o desenho desde o nível 0).
6. **Registrar**: o pedido e a execução na frota (`scripts/frota/registrar_sessoes.py`) e, se veio da fila, o fim do `painel.vps_pedidos`.

## 8. O que não vem de dado (dito, não escondido)
- 512 px, os 15% de esticamento, a tolerância de 1,5 no esgotamento, os 192/96 MB e os 6 pedidos ao mesmo tempo são medidas de desenho e de aparelho, ajustáveis em `lod/piramide.ts` e `lod/cache.ts`.
