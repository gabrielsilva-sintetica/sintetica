# Modelos de pedido (JSON) para assets de front-end

> Adaptado da anatomia de prompt do Prompt-Lens (`00_bases/Anatomia_de_prompt.md`): a ordem vai do geral ao particular e
> fecha com o que a peça **não** pode ser. Para web, a anatomia vira oito blocos:
>
> 1. **o que é** (classe do asset + onde entra na página);
> 2. **assunto** e o que ele faz;
> 3. **composição** (onde fica o foco; onde o texto do HTML vai cobrir);
> 4. **cenário e objetos** (inventário, não "cenário bonito");
> 5. **luz pelo comportamento** ("sombra curta e dura, vinda da esquerda"), não pelo equipamento;
> 6. **tratamento** (paleta em hex, textura, grão);
> 7. **registro** (a sensação, ancorada em algo verificável);
> 8. **evitar**.
>
> Tudo o que é dado de cliente fica em `[SLOT]`. Texto entre aspas é literal. Proporção e tamanho vão nos campos
> `proporcao` e `tamanho`, nunca só no texto.

## 0. Duas peças fixas de todo pedido (absorvidas da sessão 7B, que as tirou do Prompt-Lens)

**Bloco de marca.** Duas ou três linhas com paleta (hex), tratamento e sensação da marca, **iguais em toda peça da
série** (o "bloco de realismo fixo" do Prompt-Lens). Gere a **capa primeiro** e use-a como referência de estilo das
demais: o Pro aceita até 3 referências de estilo.

**Negativo em núcleo + cauda.** O núcleo é fixo e nega o "jeito de IA":
`CGI, cartoon, plastic skin, plastic texture, bad anatomy, over-HDR, over-sharpening, text, watermark, logo`.
A cauda nega o modo como **aquele assunto** costuma quebrar:

| Assunto | Cauda |
|---|---|
| pessoas | `extra fingers, distorted hands, merged limbs, asymmetric eyes` |
| arquitetura e interiores | `warped lines, impossible perspective, melted furniture` |
| ícone e ilustração plana | `gradient, shadow, 3D, texture, thin hairlines, multiple objects` |
| textura | `visible seams, repeated tiles, focal object, vignette` |
| maquete de UI | `device frame, perspective, lorem ipsum, invented logos, more than one primary button` |
| texto na imagem | `misspelled words, extra letters, small text, warped glyphs` |

No campo `evitar` do JSON vão núcleo + cauda; o `gerar_imagem.py` junta tudo numa linha "Avoid: …".

## 1. Imagem de destaque (hero) de landing page
```json
{"nome": "hero-[SLOT_PAGINA]", "modelo": "gemini-3-pro-image", "proporcao": "16:9", "tamanho": "4K",
 "prompt": "Wide editorial photograph for the hero section of a [SLOT_SEGMENTO] landing page. [SLOT_ASSUNTO] [SLOT_ACAO], placed in the right third of the frame; the left 45% of the frame is calm, low-detail [SLOT_COR_FUNDO] space where the HTML headline will sit. Setting: [objeto 1], [objeto 2], [objeto 3]. Light: soft window light from the right, long gentle shadows, no hard highlights on the subject. Palette limited to [HEX1], [HEX2] and neutral tones. Natural texture, slight film grain, honest exposure.",
 "evitar": ["text", "letters", "logos", "watermark", "frame or border", "busy background on the left", "extra fingers", "distorted hands"],
 "referencias": []}
```
Por que assim: o texto do hero é HTML (acessível, traduzível, indexável). A imagem **reserva o espaço** dele, e o foco
fica do lado oposto. **Direção de arte de verdade:** gere à parte o recorte do celular (4:5 ou 9:16), com o assunto
reposicionado, e sirva com `<picture><source media="(max-width: 40rem)" …>`; não esprema o 16:9. Meça o contraste do
título no **pior ponto** de cada recorte (4,5:1); se não der, véu sólido ou o texto sai de cima da imagem.

## 1-bis. Variações de direção de arte (antes do código; da sessão 7B)
```json
{"nome": "direcao-[SLOT_PAGINA]-[A|B|C]", "modelo": "gemini-3-pro-image", "proporcao": "16:9", "tamanho": "2K",
 "prompt": "Art direction exploration for a [SLOT_TIPO_DE_PAGINA] of a [SLOT_SETOR] brand, shown as a full desktop web page screenshot. Option [A|B|C]: [ideia em uma frase, ex.: oversized serif headline cropped by the image edge, asymmetric 12-column grid]. Layout: [grade, margens, onde fica a imagem]; hierarchy: [o que se lê primeiro]. Typography character: [display serif de alto contraste | grotesca condensada | mono], headline set very large. Imagery: [tipo de imagem e recorte]. Placeholder Latin text, no real brand names.",
 "referencias": ["ate-3-referencias-de-estilo.png"],
 "evitar": ["cluttered UI", "stock-photo look", "generic SaaS gradients", "drop shadows everywhere", "watermark", "logos"]}
```
Três ou quatro opções lado a lado para decidir o rumo. A saída é **referência**, nunca entregável: o código recria em
HTML/CSS com o design system.

## 2. Ilustração plana para estado vazio, erro ou onboarding (depois, vetorizar)
```json
{"nome": "vazio-[SLOT_TELA]", "modelo": "gemini-nano-banana-2.1", "proporcao": "4:3", "tamanho": "2K",
 "prompt": "Flat vector-style spot illustration for an empty state in a web app: [SLOT_METAFORA, ex.: an open folder with a small paper plane leaving it]. Centered composition, generous empty margin on all sides. Solid fills only, maximum 5 colors: [HEX1], [HEX2], [HEX3], white, and a dark outline color [HEX_TRACO]. Uniform 3px rounded strokes, no gradients, no texture, no shadows, plain white background.",
 "evitar": ["text", "gradients", "3D", "photorealism", "noise", "drop shadow", "background scene"]}
```
Depois: `python -I vetorizar.py vazio.png vazio.svg --cores 6`, SVGO e `<title>`. Se o SVG passar de ~20 KB ou de ~150
caminhos, peça ao agente que **escreva o SVG à mão** a partir da imagem (fica menor e editável).

## 2-bis. Ícone ou logotipo provisório para vetorizar (da sessão 7B)
```json
{"nome": "icone-[SLOT]", "modelo": "gemini-nano-banana-2.1", "proporcao": "1:1", "tamanho": "1K",
 "prompt": "Single flat icon of [SLOT_OBJETO], solid black shapes on a pure white background, bold uniform stroke weight, geometric, centered, large margins, no shading, readable at 24px.",
 "evitar": ["gradient", "shadow", "3D", "texture", "thin hairlines", "text", "watermark", "multiple objects", "background pattern"]}
```
Depois: `vetorizar.py --cores 2`, ajustar o `viewBox`, trocar a cor por `currentColor`, apagar nós soltos e conferir a
16 e 24 px. Ícone de interface vai com rótulo de texto ao lado; sozinho ele não explica.

## 3. Imagem de compartilhamento (Open Graph)
```json
{"nome": "og-[SLOT_PAGINA]", "modelo": "gemini-3-pro-image", "proporcao": "16:9", "tamanho": "2K",
 "prompt": "Social share card background, 1200x630 crop safe: [SLOT_ASSUNTO] on the right half, left half a flat [HEX_FUNDO] area. The only text in the image is the headline \"[SLOT_TITULO_CURTO]\" in a bold geometric sans-serif, dark [HEX_TEXTO], left-aligned in the left half, large, maximum 6 words.",
 "evitar": ["any other text", "small text", "logos", "watermark", "busy pattern behind the headline"]}
```
Título de até 6 palavras. O Nano Banana renderiza texto curto bem; conferir letra por letra no portão 3. Exportar em 1200×630.

## 4. Maquete de tela (para validar direção antes do código)
```json
{"nome": "maquete-[SLOT_TELA]", "modelo": "gemini-3-pro-image", "proporcao": "16:9", "tamanho": "2K",
 "prompt": "High-fidelity UI mockup of a [desktop|mobile] web screen: [SLOT_TIPO_DE_TELA]. Layout: [cabeçalho], [coluna principal com X], [barra lateral com Y]. Design system: [SLOT: fonte, raio 12px, paleta HEX, densidade]. Real-looking content in Brazilian Portuguese for labels: \"[ROTULO1]\", \"[ROTULO2]\", \"[CTA]\". One primary button only. Accessible contrast. Flat screenshot, no device frame, no perspective.",
 "referencias": ["captura-da-tela-atual.png", "tokens-ou-pagina-de-estilo.png"],
 "evitar": ["device frame", "perspective", "lorem ipsum", "more than one primary button", "low contrast gray text", "invented brand logos"]}
```
A maquete é rascunho de direção, não especificação. O código segue o design system real; números e textos vêm do produto.

## 5. Textura ou fundo repetível
```json
{"nome": "textura-[SLOT]", "modelo": "gemini-nano-banana-2.1", "proporcao": "1:1", "tamanho": "2K",
 "prompt": "Seamless tileable background texture: [SLOT_MATERIAL, ex.: warm recycled paper with subtle fibers]. Even lighting, no focal point, very low contrast so text on top keeps WCAG AA. Dominant tone [HEX].",
 "evitar": ["visible seams", "focal point", "vignette", "text", "high contrast spots"]}
```
Conferir a emenda com o mosaico 2×2 antes de usar. Para fundo simples, prefira CSS (gradiente, `mask`, SVG `feTurbulence`).

## 6. Diagrama de explicação (texto curto)
```json
{"nome": "diagrama-[SLOT]", "modelo": "gemini-3-pro-image", "proporcao": "16:9", "tamanho": "2K",
 "prompt": "Clean explanatory diagram on white: [N] boxes connected left to right with arrows: \"[ETAPA1]\" → \"[ETAPA2]\" → \"[ETAPA3]\". Each label maximum 3 words, sans-serif, dark gray on light [HEX] boxes with 12px rounded corners. Generous spacing, no icons, no decoration.",
 "evitar": ["extra labels", "misspelled words", "3D", "clip art", "gradients"]}
```
Se o diagrama for ficar na página, refaça em SVG ou HTML: o texto precisa ser selecionável e lido pelo leitor de tela.

## 7. Edição de uma imagem existente (multi-turn)
```json
{"nome": "hero-[SLOT]-v2", "modelo": "gemini-nano-banana-2.1", "proporcao": "16:9", "tamanho": "4K",
 "prompt": "Edit the attached image: keep the subject, framing, light direction and palette exactly. Only change: [UMA mudança, ex.: move the subject 10% to the right and make the left area flatter]. Do not add or remove any other element.",
 "referencias": ["hero-[SLOT]-v1.png"],
 "evitar": ["new objects", "relighting", "face change", "style change"]}
```
**Uma mudança por vez** (o Prompt-Lens chama isso de *locks*: o que fica fixo vem dito, e a mudança vem isolada).

## 8. GPT e Grok pelo navegador (desde 2026-10-28)
Os modelos acima valem para os três geradores. O campo `modelo` diz quem gera; a faixa está no [README §0](README.md#0-qual-gerador-para-quê).
- **Gemini** (Antigravity): como está acima, com `proporcao` e `tamanho` como parâmetro.
- **GPT** e **Grok** (navegador): o pedido vira um texto só, na ordem dos oito blocos, e **tamanho, proporção, fundo e
  duração vão no fim do texto** ([navegador.md](navegador.md) §4). Guarde o texto compilado no descritor.

### 8-a. Objeto de marca com fundo transparente (GPT)
```json
{"nome": "objeto-[SLOT]", "gerador": "gpt", "modelo": "ChatGPT Images 2.5", "proporcao": "1:1", "fundo": "transparente",
 "prompt": "Isolated 3D object for a section of a [SLOT_SEGMENTO] site: [objeto] made of [material], three-quarter view, centered with 15% empty margin on every side. Soft studio light from the upper left, short soft shadow inside the object only. Palette [HEX1], [HEX2], neutral [HEX3]. Clean, tactile, precise edges.",
 "evitar": ["text", "letters", "logos", "watermark", "ground shadow", "background", "frame", "CGI look", "plastic texture"]}
```
No fim do texto: `One image, aspect ratio 1:1, the largest size available, highest quality. Transparent background (PNG with alpha), isolated subject, no ground shadow.` Confira o alfa (`pix_fmt` com `a`) antes de aceitar.

### 8-b. Série simples em volume (Grok)
```json
{"nome": "serie-[SLOT]-[01..N]", "gerador": "grok", "modelo": "Grok Imagine", "proporcao": "1:1",
 "prompt": "[BLOCO DE MARCA: paleta [HEX1], [HEX2], [HEX3]; tratamento; sensação]. Variation [n] of [N] of a [textura | fundo | spot | partícula]: [o que muda nesta variação]. Same style, scale and light as the others in the series.",
 "evitar": ["text", "letters", "logos", "watermark", "focal object", "visible seams", "vignette"]}
```
O **bloco de marca é idêntico** em toda a série; muda só a frase da variação. Peça as variações numeradas de uma vez, baixe todas e escolha depois. Textura repetível: confira a emenda no mosaico 2×2.

### 8-c. Loop curto de vídeo (Grok; o vídeo complexo é da Gemini)
```json
{"nome": "loop-[SLOT]", "gerador": "grok", "modelo": "Grok Imagine (vídeo)", "proporcao": "16:9", "duracao": "6s",
 "prompt": "[BLOCO DE MARCA]. Slow ambient motion of [névoa | poeira de luz | partículas], no recognizable shapes, camera locked. Seamless loop: first and last frame identical.",
 "referencias": ["imagem-escolhida-para-animar.png"],
 "evitar": ["text", "logos", "camera shake", "cuts", "flicker", "faces"]}
```
Animar uma imagem já aprovada segura melhor a direção do que gerar o vídeo só do texto. Sem áudio no fundo de página
(`-an` no `ffmpeg`).
