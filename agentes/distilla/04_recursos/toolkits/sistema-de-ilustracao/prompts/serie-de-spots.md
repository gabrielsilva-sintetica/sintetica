# Série de ilustrações "spot" (estado vazio, erro, sucesso, onboarding) — Nano Banana Pro

> Uma série se mantém pelo **invariante enumerado** (Prompt-Lens, `Ficha_de_elenco.md` B7.3) e pela **referência de
> estilo**: a 1.ª peça aprovada (ou a folha de mascote) vai como referência nas seguintes; só o `[SLOT: cena]` muda.

**Parâmetros:** `gemini-3-pro-image`; `aspect_ratio` `4:3` (ou `1:1` para cartão); `image_size` `2K`; referências:
a folha de mascote (personagem) + a 1.ª spot aprovada (estilo), no máximo 3 de estilo.

```
Spot illustration for a web app [SLOT: estado: empty state | error | success | onboarding step N].
Scene: [SLOT: cena em uma frase, ex. "the mascot holding an empty folder, looking curious"].
Use the attached character sheet for the character and the attached spot illustration for the style.
Keep identical across the series: palette swatches [#hex, #hex, #hex, #hex], outline thickness, flat fills with one
darker flat tone for shadow, light from the top left, the signature color on the [SLOT: objeto fixo], plain
[SLOT: #hex] background, generous empty margin around the subject (at least 20% on each side).
Composition: subject centered, small, readable at 160 px wide. No text, no letters, no numbers, no UI elements.
```

**Avoid:** `text, letters, interface, buttons, gradient, photo, 3D, busy background, cropped character`.

**Saída para a web:**
- vetorizar se a peça for chapada (`04_recursos/toolkits/geracao-de-imagens/vetorizar.py`) e conferir com `auditar_svg.py`;
- senão `imagem_para_web.sh` (AVIF/WebP 1×/2×, com `width`/`height`);
- a mensagem do estado ("Nenhuma indicação com esses filtros") fica **no HTML**, ao lado da imagem. A imagem é
  `alt=""` quando só decora.
