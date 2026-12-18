---
name: feedback-promptlens-sempre
description: Todo prompt de imagem/vídeo para gerador sai no método Prompt-Lens (mini de 8 blocos em linha única); nunca prompt solto — o Gabriel explode com isso
metadata:
  node_type: memory
  type: feedback
  originSessionId: 71b21911-7ed8-40a9-a544-cd18c8d01d02
  modified: 2026-10-31T03:25:03.442Z
---

Em 31/10, no polimento da galáxia, o Gabriel gritou: "USE A METODOLOGIA PROMPTLENS PARA OS PROMPTS SEMPRE". Eu tinha mandado ao Gemini um pedido solto (lista de requisitos sem os blocos).

**Why:** o método é a marca de qualidade das peças da frota (mesma família visual, nada de adjetivo vazio). Reincidente: já tinha cobrado em 28/10 (peças de clientes).
**How to apply:** prompt em linha única, em inglês: `Create an image.` + frase de direção + `SUBJECT:` + `COMPOSITION:` (enquadramento em %, fundo preto puro #000000) + `LIGHT:` + `TREATMENT:` (hex da paleta Vega: #030305 #7C3AED #C084FC #E9D5FF #5eead4; material) + `REGISTER:` ("premium photoreal sci-fi space concept art, same family as the fleet's stations and planets") + `AVOID:` específico + `1:1, highest resolution.` Descritor em `assets-src/<frente>/<peca>.json` (modelo: `assets-src/spider/estacao-spider.json`) com o prompt, o gerador e o tratamento. Se a primeira saída destoar (ficou pintada/ilustração), ajuste TREATMENT/REGISTER e AVOID e gere de novo, nunca remende com prompt solto. Ver [[geradores-em-tres-faixas]] e [[imagens-do-gpt-sem-download]].
