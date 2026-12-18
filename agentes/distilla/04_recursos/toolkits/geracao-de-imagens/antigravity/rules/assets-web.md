# Regra do workspace: imagens e vetores neste projeto

(Copie esta pasta `antigravity/` para a raiz do projeto como `.agents/`. Versões antigas do Antigravity leem `.agent/`.)

- Gere imagem com o modelo de imagem **só** para: hero, ilustração de seção, estado vazio, textura, Open Graph,
  maquete de direção e diagrama de rascunho. Nunca para logo, ícone de interface, foto de "cliente", preço ou texto corrido.
- **Escolha a faixa do gerador** (README §0 do kit): Gemini (Nano Banana Pro) para 4K e vídeo complexo,
  sempre pedindo 4K e conferindo o tamanho do arquivo; GPT para
  peça elaborada e artística; Grok para peça simples em série. No Antigravity, a Gemini é nativa; GPT e Grok vão pelo
  navegador logado pelo humano, seguindo `navegador.md` do kit.
- Antes de gerar, escreva o pedido JSON no formato de `MODELOS_DE_PROMPT.md` do kit (oito blocos, `[SLOT]` para dado de
  cliente, aspas = texto literal). Proporção e tamanho vão como parâmetro.
- O texto importante da página fica no HTML, nunca dentro da imagem. A imagem reserva o espaço dele.
- Ícone e forma simples: escreva o SVG como código (com `<title>`), não gere raster.
- Ilustração plana gerada: vetorize (`vetorizar.py`), passe no SVGO e confira o contraste.
- Entregue sempre: AVIF/WebP em várias larguras, `width`/`height`, `alt` com a função da imagem, `fetchpriority="high"`
  só na imagem do LCP, e uma linha no MD da frente com modelo, data, pedido e "SynthID".
- Mostre a maquete ou a imagem e espere o OK antes de escrever o código que depende dela.
- Nunca use marca, pessoa ou produto real de terceiros; nunca invente prova social.
