---
name: assets-web
description: Use quando a tarefa pedir imagem, ilustração, vetor, textura, imagem de compartilhamento, maquete de tela ou diagrama para um site ou app web. Decide entre gerar raster, escrever SVG ou usar biblioteca, escreve o pedido no formato do kit e entrega o asset pronto (formatos, srcset, alt, registro).
---

# assets-web

## Escolha do caminho
| Pedido | Caminho |
|---|---|
| ícone de interface | biblioteca do projeto (ex.: Lucide); se faltar, SVG escrito à mão, 24×24, traço igual ao do conjunto |
| forma, padrão, gráfico simples | SVG escrito como código |
| ilustração plana | modelo de imagem com estilo chapado → `vetorizar.py` → SVGO |
| foto, hero, textura, OG | modelo de imagem (raster) → AVIF/WebP com `srcset` |
| maquete de direção | modelo de imagem, com captura atual e tokens como referência; é rascunho, não especificação |
| gráfico com dado | código (SVG/Canvas/biblioteca), nunca imagem gerada |

**Faixa do gerador** (quando a peça é gerada; README §0 do kit): 4K ou vídeo complexo → Gemini (Nano Banana
Pro em 4K, Omni ou Veo), conferindo o tamanho do arquivo; peça elaborada e artística → GPT (ChatGPT Images 2.5, pelo navegador); peça simples em série →
Grok (Grok Imagine, imagem ou vídeo, pelo navegador). Navegador: `navegador.md` do kit.

## Formato do pedido
Os oito blocos de `MODELOS_DE_PROMPT.md`: o que é, assunto, composição, cenário, luz pelo comportamento, tratamento
(paleta em hex), registro e evitar. Proporção e tamanho como parâmetro. Texto entre aspas é literal; texto crítico fica no HTML.

## Entrega
`<picture>` com AVIF e WebP, `width`/`height`, `alt` pela função, `loading="lazy"` fora da primeira dobra,
`fetchpriority="high"` só no LCP. Registro no MD da frente: modelo, data, pedido JSON, referências, SynthID.

## Proibido
Logo, marca, pessoa ou produto real de terceiros; prova social inventada; texto legal, preço ou número dentro da imagem.
