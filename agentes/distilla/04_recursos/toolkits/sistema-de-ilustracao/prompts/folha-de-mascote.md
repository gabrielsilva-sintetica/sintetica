# Folha de mascote (model sheet) — Nano Banana Pro

> Adaptado da `Ficha_de_elenco.md` do Prompt-Lens: o gerador acerta o formato que **existe em quantidade no mundo**.
> Para personagem ilustrado, esse formato é a *model sheet / turnaround* de animação: o mesmo personagem de frente, de
> costas e de perfil, num fundo neutro, sem cena. Gere **uma vez**, aprove, e use a folha como referência de tudo.

**Parâmetros da ferramenta (não no texto):** modelo `gemini-3-pro-image`, `aspect_ratio` `21:9`, `image_size` `2K`.

```
Character model sheet for an original brand mascot, five panels in one row, equal width:
FRONT | THREE-QUARTER | SIDE PROFILE | BACK | EXPRESSION ROW (happy, thinking, surprised).
The character: [SLOT: espécie ou forma, ex. "a round friendly owl"], [SLOT: proporção, ex. "head as big as the body"],
[SLOT: traço distintivo, ex. "one feather tuft on top"].
Style: flat vector illustration, solid fills, [SLOT: traço, ex. "uniform 4 px dark outline, rounded ends"],
no gradients, no texture, no shadows except one flat darker tone under the chin.
Palette, as swatches only: body [SLOT: #hex], belly [SLOT: #hex], outline [SLOT: #hex], signature color [SLOT: #hex].
Background: plain [SLOT: #hex] identical in all five panels, no scene, no props, no text, no labels.
Maintain the exact same proportions, outline thickness, eye shape, feather tuft and the PLACEMENT of the signature
color (on the [SLOT: onde, ex. "scarf"]) across every panel.
```

**Avoid (cauda curta, só o que este pedido costuma errar):** `text, letters, logo, watermark, realistic fur, 3D render,
gradient background, extra limbs, different outfit between panels`.

**Conferir antes de aprovar:** as 5 vistas têm a mesma silhueta e a mesma posição da cor de assinatura? Nenhuma
letra apareceu? Se um painel derivar, **edite só aquele painel** (edição em turno) em vez de gerar tudo de novo.

**Direitos:** o personagem é original. Não citar nem enviar como referência mascote de outra marca (Duo, Freddie…).
