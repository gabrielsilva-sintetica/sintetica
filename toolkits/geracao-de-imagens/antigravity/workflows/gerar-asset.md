---
description: Gera um asset visual (hero, ilustração, OG, maquete, textura) com o modelo de imagem, revisa nos 4 portões e entrega pronto para o front-end
---

# /gerar-asset

1. **Decidir (portão 1).** Pergunte ou descubra: qual asset, onde entra na página, proporção e tamanho, que texto fica no
   HTML por cima, paleta (hex) e referências (captura atual, tokens). Sem isso, não gere.
2. **Escrever o pedido JSON** a partir do modelo do tipo em `MODELOS_DE_PROMPT.md`. Mostre o JSON.
3. **Conferir (portão 2):** nenhum adjetivo de qualidade sem âncora; paleta em hex; bloco `evitar` preenchido; nada de dado
   de cliente fora de `[SLOT]` no modelo guardado.
4. **Gerar** com o modelo de imagem (Nano Banana Pro se disponível). Gere 2 ou 3 variações quando a direção estiver aberta.
5. **Olhar (portão 3):** texto letra por letra, foco onde o HTML não cobre, mãos, rostos e objetos sem deformação. Se falhar
   na composição, gere de novo; se falhar no detalhe, edite com **uma** mudança por vez.
6. **Entregar (portão 4):** exportar AVIF/WebP nas larguras do layout; escrever o `<picture>`/`<img>` com `srcset`, `sizes`,
   `width`, `height`, `alt` e a prioridade certa; vetorizar se for ilustração plana; registrar modelo, data, pedido e
   SynthID no MD da frente. A imagem original em 4K não vai para o Git.
7. Mostre o resultado e espere o OK antes de seguir para o código que depende do asset.
