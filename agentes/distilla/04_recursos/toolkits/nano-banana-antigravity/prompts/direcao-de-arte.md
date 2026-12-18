# Variações de direção de arte (antes do código)

**Para quê:** decidir o rumo visual de uma página (editorial, campanha, coleção) com 3–4 opções lado a lado, como faz
um diretor de arte — escala tipográfica, grade, imagem e espaço (doc 30, M01 Andy Clarke).

**Modelo:** Nano Banana Pro · 2K · `16:9` · até 3 referências de estilo (fotos do cliente, peças anteriores).

```
Art direction exploration for a [tipo de página] of a [setor] brand, shown as a full desktop web page screenshot.
Option [A|B|C|D]: [ideia em uma frase — ex.: "oversized serif headline cropped by the image edge, asymmetric 12-column grid"].
Layout: [grade: colunas, margens, onde fica a imagem], [hierarquia: o que se lê primeiro].
Typography character: [display serif de alto contraste | grotesca condensada | mono], headline set very large.
Imagery: [tipo de imagem, recorte].
Use placeholder Latin text, no real brand names, no logos.

Negative: cluttered UI, stock-photo look, generic SaaS gradients, drop shadows everywhere, text, watermark.
```

**Regra:** a saída é **referência**, nunca entregável. O agente de código recria em HTML/CSS com o DS (grade de
verdade: `subgrid`, container queries, `grid-lanes` onde couber — doc 30 §2.3).
