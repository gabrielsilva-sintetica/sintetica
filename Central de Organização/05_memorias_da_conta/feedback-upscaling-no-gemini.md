---
name: feedback-upscaling-no-gemini
description: "Toda peça visual gerada (GPT, Grok, Antigravity) passa por upscaling no Gemini do navegador antes de ir para a tela"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 0665d357-766f-43b5-9786-e927d41855cf
  modified: 2026-10-30T19:52:28.957Z
---

Toda peça ou componente visual gerado para o painel passa por **upscaling no Gemini do navegador** (gemini.google.com, conta da Sintetica) antes de virar fonte, imagem parada ou loop. Vale sempre, sem precisar pedir de novo.

**Why:** o Gabriel pediu em 30/10/2026, durante a geração do Estaleiro: "Lembre-se também de realizar o upscaling dos componentes todos que gerar, sempre, usando do Gemini no navegador". Ele quer a maior definição possível em todas as peças. Ver também [[geradores-em-tres-faixas]].

**How to apply:**
- Use sempre o modelo **Pro** do Gemini (no seletor do topo; em 30/10/2026 era o "3.1 Pro").
- No fluxo de `docs/integracoes/pecas-visuais.md`, depois do original do GPT, anexe a imagem no Gemini. O pedido de upscaling vai no **método prompt-lens**, explícito: a resolução de saída (ex.: 2048 ou 4096 px, 1:1), a fidelidade (mesma composição, cores e silhueta) e **exatamente onde melhorar** (quais partes ganham detalhe, nitidez, solda, painéis, bordas), com os negativos.
- Traga o resultado no `naturalWidth` com `salvar_do_navegador.py` e só então rode o `fonte_quadrada.py`.
- Registre o upscaling no descritor da peça.
