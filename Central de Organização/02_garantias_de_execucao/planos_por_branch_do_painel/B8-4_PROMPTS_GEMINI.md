# B8-4 — prompts da Gemini (para o Gabriel colar)

> Faixa da Gemini (contrato 11): **4K e animação complexa**. Método do Prompt-Lens (`toolkits/geracao-de-imagens/MODELOS_DE_PROMPT.md`): oito blocos, bloco de marca fixo, negativo em núcleo e cauda, e proporção e tamanho como **parâmetro**, não como texto.

## Como rodar
- **Imagem:** Nano Banana Pro (`gemini-3-pro-image`), no AI Studio ou no app do Gemini.
  - **Proporção** no seletor da ferramenta (a de cada peça abaixo).
  - **Resolução de saída: 4K.**
  - Cole o bloco "Prompt" inteiro e, no campo de negativo (se houver), o "Evitar". Se não houver campo de negativo, o "Evitar" já está no fim do prompt.
- **Confira o arquivo:** o lado maior precisa ter **3840 px**. Se vier menor, a rota não entregou 4K: tente a outra (AI Studio ou app).
- **Onde salvar:** `C:\dev\_painel_assets_originais\vega\4k\` com o nome da peça (ex.: `g1-nucleo-poeira.png`). Ou deixe em Downloads e me avise: eu movo, confiro e escrevo o descritor.
- **Gere 2 variações** de cada peça e fique com a melhor. Portão 3: nada de forma reconhecível, texto, logo ou borda.

**Bloco de marca** (igual em todas; já está dentro de cada prompt): preto puro `#000000`; luz em lilás `#B1AAE4` e violeta `#a855f7`; um acento quente de bronze `#c9a38a`, pouco; brilhos em branco quente `#F4F3F0`. Grão fino de filme, luz volumétrica suave, pretos profundos, sem estourar os brilhos.

---

## G1 — Poeira distante (Visão, camada 1 do parallax) · 16:9 · 4K
**Prompt**
```
Background layer for the far depth plane of a dark web interface hero. A wide field of extremely fine cosmic dust: thousands of tiny soft particles at different focus distances, denser in a loose diagonal band from lower left to upper right, sparse near the edges. The center third stays slightly darker so a bright emblem can sit on top. No objects, no planets, no stars with spikes. Light behaves like dust lit from behind by a faint source off frame: particles glow softly, out of focus ones become round bokeh discs. Palette: pure black #000000 background, particles in lilac #B1AAE4 and violet #a855f7, a few warm bronze #c9a38a specks, rare off-white #F4F3F0 highlights. Fine film grain, deep blacks, no clipped highlights. Quiet, deep, astronomical stillness.
Avoid: CGI, cartoon, plastic texture, over-HDR, over-sharpening, text, letters, numbers, watermark, logo, frame, border, planets, galaxy spiral, star spikes, lens flare streaks, faces, recognizable shapes.
```

## G2 — Névoa lilás média (Visão, camada 2) · 16:9 · 4K
**Prompt**
```
Background layer for the middle depth plane of a dark web interface hero. Soft volumetric lilac haze that drifts in two broad, low-contrast clouds, one from the left edge and one from the lower right, thinning toward the center where a faint vertical column of diffused light rises behind the composition center. No hard edges anywhere; the haze fades to pure black at all four borders. Light behaves like fog lit from below and behind: brightest at the base of the column, falling off smoothly. Palette: pure black #000000, haze in lilac #B1AAE4 and violet #a855f7, a whisper of bronze #c9a38a at the base of the light column, core of the column off-white #F4F3F0 at low intensity. Fine film grain, deep blacks, no banding. Calm, cinematic, weightless.
Avoid: CGI, cartoon, plastic texture, over-HDR, over-sharpening, text, letters, numbers, watermark, logo, frame, border, hard light beams, god rays with sharp edges, faces, recognizable shapes, banding.
```

## G3 — Partículas próximas (Visão, camada 3, nova) · 16:9 · 4K
**Prompt**
```
Foreground layer for the nearest depth plane of a dark web interface hero, meant to be composited with screen blending over other layers. Sparse, larger glowing particles close to the camera: about forty soft out-of-focus light orbs of varied sizes, a handful slightly sharper, scattered mostly along the left and right thirds, almost none in the center third. Everything else is pure black. Light behaves like near particles catching a cool rim light: each orb has a brighter edge and a softer core. Palette: pure black #000000 background, orbs in lilac #B1AAE4 and violet #a855f7, three or four in warm bronze #c9a38a, the sharpest ones off-white #F4F3F0. Fine film grain. Floating, intimate, close.
Avoid: CGI, cartoon, plastic texture, over-HDR, text, letters, numbers, watermark, logo, frame, border, hexagonal bokeh, lens flare streaks, stars with spikes, faces, recognizable shapes, any background color other than black.
```

## G4 — Grade em perspectiva (fila vazia da Garra) · 16:9 · 4K
**Prompt**
```
Background for an empty-queue scene in a dark web interface. A minimal floor grid in one-point perspective: fine light lines on a dark ground plane receding to a vanishing point slightly above the vertical center, line spacing even, lines thin and crisp near the bottom edge and dissolving into darkness toward the horizon. A shallow layer of low ground mist sits on the grid in the middle distance. The upper half is empty black space. Light behaves like a soft glow from beyond the horizon: the far grid lines glow faintly, the near ones are lit from above. Palette: pure black #000000, grid lines off-white #F4F3F0 at low intensity with lilac #B1AAE4 near the horizon, mist in violet #a855f7, a single bronze #c9a38a glint on the horizon line. Soft focus at the left and right edges. Fine film grain. Vast, quiet, waiting.
Avoid: CGI, cartoon, plastic texture, over-HDR, text, letters, numbers, watermark, logo, frame, border, neon synthwave sun, mountains, palm trees, retro 80s look, faces, objects on the grid, warped lines, impossible perspective.
```

## G5 — Explosão de luz (cena de onda) · 16:9 · 4K
**Prompt**
```
Background for a brief celebratory light burst in a dark web interface. A radial bloom of white-hot light at the exact center, expanding into soft volumetric rays that fan out in all directions and fade into black before reaching the edges. A thin luminous shock ring sits at about one third of the frame height around the core. The center must stay readable as a light source, not a shape: no star outline, no spikes. Light behaves like an energy release seen through haze: the core is off-white, the rays carry color, the haze scatters it. Palette: pure black #000000 edges, core off-white #F4F3F0, rays in lilac #B1AAE4 and violet #a855f7, the shock ring tinted bronze #c9a38a on one side. Fine film grain, deep blacks at the corners, no clipped core. Sudden, triumphant, brief.
Avoid: CGI, cartoon, plastic texture, over-HDR, text, letters, numbers, watermark, logo, frame, border, explosion fire, smoke, debris, star shape with spikes, lens flare streaks, faces, recognizable shapes.
```

## G6 — Céu da constelação para o celular (aba Voz) · 9:16 · 4K
O 16:9 da aba Voz é o céu do GPT (T24). Este é o recorte do celular, no mesmo clima.
**Prompt**
```
Vertical background for the mobile version of a dark web page about a star. A deep starfield seen through a clear night: microscopic pinprick stars of varied brightness, denser toward the top third, a soft diffuse nebula veil crossing from the upper left to the middle right, and a darker calm area in the lower half where text will sit. One slightly brighter star sits in the upper third, without spikes. Light behaves like long-exposure astrophotography: nebula glow is faint and smooth, stars are sharp points. Palette: pure black #000000 sky, nebula in lilac #B1AAE4 with violet #a855f7 filaments, a faint bronze #c9a38a dust lane, stars off-white #F4F3F0. Fine grain, deep blacks. Silent, vast, guiding.
Avoid: CGI, cartoon, plastic texture, over-HDR, over-sharpening, text, letters, numbers, watermark, logo, frame, border, planets, moon, earth horizon, galaxy spiral, star spikes, bright blue nebula, lens flare.
```

## G7 — Animatic da abertura (só referência, portão do Gabriel) · 16:9 · Omni ou Veo · 6 s
Vídeo para aprovar o **ritmo** da abertura. A versão final é código: nada de monograma, máscara ou letra no vídeo.
**Prompt**
```
Six-second abstract motion study on a pure black background, camera locked, for the opening of a dark web interface. 0.0–1.0 s: three thin parallel diagonal slashes of white light cut across the frame from upper right to lower left in quick succession, each leaving a short glowing lilac trail. 1.0–2.0 s: a soft flash fills the frame and fades. 2.0–3.5 s: the light gathers to the center and settles as three short parallel horizontal bars of white light, stacked, glowing. 3.5–6.0 s: from a small point of light just above the bars, thin lines of light extend outward to five distant points and connect them, like a constellation drawing itself, while fine lilac dust drifts in the background. Palette: black #000000, light off-white #F4F3F0, trails and dust lilac #B1AAE4 and violet #a855f7, one bronze #c9a38a glint on the final point. Smooth, precise, cinematic, no camera shake.
Avoid: text, letters, numbers, logo, monogram, mask, faces, characters, claws as objects, blood, fire, smoke, explosions, lens flare streaks, cuts to other scenes, camera shake.
```
**Onde salvar:** `C:\dev\_painel_assets_originais\vega\4k\g7-animatic-abertura.mp4`. Fica fora do Git; o link vai no MD.

---
Depois de gerar, me diga quais peças estão na pasta. Eu confiro o tamanho, escrevo os descritores (contrato 11 §3) e deixo pronto para a B8 ligar nas cenas.
