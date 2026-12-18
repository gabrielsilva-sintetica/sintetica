# Ícone, ilustração spot, logotipo provisório → SVG

O gerador **não** entrega SVG. Gere um bitmap feito para ser vetorizado e passe pelo `scripts/vetorizar.py`.

**Modelo:** Nano Banana 2.1 · 1K · `1:1`.

```
Single flat icon of [objeto/ideia], solid black shapes on a pure white background, bold uniform stroke weight,
geometric, centered, large margins, no shading, no gradient, no texture, readable at 24px.

Negative: gradient, shadow, 3D, texture, thin hairlines, text, watermark, multiple objects, background pattern.
```

**Depois:** `vetorizar.py` (modo binário) → abrir o SVG, ajustar `viewBox`, trocar cor por `currentColor`, remover nós
soltos, conferir a 16 e 24 px. Ícone com rótulo de texto ao lado (NN/g; doc 28 S20) — o ícone sozinho não explica.
