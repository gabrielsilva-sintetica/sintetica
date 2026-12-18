# Objeto 3D de marca ("clay", estilo ilustração 3D de produto) — Nano Banana Pro

> Observado em 2026-10-24 (doc 32): Wise e vários apps de IA usam objetos 3D suaves, de material fosco, como ícone
> grande ou destaque de seção. Aqui o pedido gera **um objeto isolado** num fundo sólido, para recorte
> (`04_recursos/toolkits/geracao-de-imagens/recortar_fundo.sh`) e exportação AVIF/WebP. Não é foto de produto real.

**Parâmetros:** `gemini-3-pro-image`; `aspect_ratio` `1:1`; `image_size` `2K` (o recorte e o AVIF reduzem depois).

```
A single 3D illustration of [SLOT: objeto simbólico, ex. "a coin with a small upward arrow"], soft clay-like matte
material, rounded edges, [SLOT: cor principal #hex] with [SLOT: cor de assinatura #hex] details, soft studio light from
the top left, one soft contact shadow directly below, three-quarter view, centered, occupying 60% of the frame.
Background: perfectly flat solid [SLOT: cor de recorte, ex. #00FF00] with no gradient, no floor line, no reflections.
No text, no letters, no logos, no people.
```

**Avoid:** `text, logo, photorealistic, glossy plastic, metal reflections, busy background, multiple objects`.

**Na página:** imagem decorativa (`alt=""`) quando o título ao lado diz a mesma coisa; `width`/`height` declarados;
fora da primeira dobra com `loading="lazy"`. Em série (3–6 objetos de uma seção), use a 1.ª aprovada como referência
de estilo e repita a luz, o material e o enquadramento **enumerados**.
