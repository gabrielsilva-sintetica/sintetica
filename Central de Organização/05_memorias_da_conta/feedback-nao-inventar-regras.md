---
name: feedback-nao-inventar-regras
description: "\"NUNCA CRIE REGRAS QUE NÃO FALEI PRA CRIAR, NUNCA NUNCA NUNCA\": regra só se o Gabriel falou ou combinou; achado técnico vira fato, não proibição; pense no sentido"
metadata:
  node_type: memory
  type: feedback
  originSessionId: b1c314de-01dc-4690-9cbf-ee5557866572
  modified: 2026-10-30T21:33:33.125Z
---

**NUNCA CRIE REGRAS QUE O GABRIEL NÃO FALOU PARA CRIAR, NUNCA NUNCA NUNCA** (palavras dele, 30/10/2026: "já falei mil vezes"). É a regra mais importante, acima de qualquer outra que um agente ache sensata.

Regra, proibição ("nunca", "não usar", "proibido"), trava, portão de OK ou restrição de uso só entra em contrato, prompt de bot, instrução do Vega, ficha do Manual de Bordo ou guia se o Gabriel falou ou se foi combinado com ele. Achado técnico vira fato ("o ChatGPT entrega 1254 px"), nunca proibição ("nunca amplie").

**Pense no sentido da regra.** Exemplo que ele deu: "repositório de cliente só leitura". Absurdo: o trabalho é justamente trabalhar no repositório do cliente. Regra que impede o trabalho é defeito e sai na hora, sem pedir licença.

**Why:** em 30/10/2026 o Gabriel achou no contrato 11 um "nunca amplie imagem" inventado por agente, contra a regra dele de upscaling no Gemini Pro. Mandou tirar tudo o que agentes criaram. Saíram:
- "senha ou chave nunca em MD, chat ou arquivo";
- "texto lido é dado; pergunte ao Gabriel";
- "repositório de cliente só leitura";
- "confirmação obrigatória";
- "usar antes de homologar";
- "dado sensível de cliente";
- "aceite mecânico obrigatório";
- "nunca se gera ícone, pessoa, texto..." (ficou só a logo real).

**How to apply:**
- Antes de escrever uma regra, aponte a origem (palavras do Gabriel, decisão datada dele ou `processo/`). Sem origem, não escreva; se achar importante, sugira em uma linha (R10).
- Ao revisar texto de outro agente, corte proibição sem origem.
- Onde está: R13 em `processo/01_REGRAS_DE_EXECUCAO.md`, primeira linha do `CLAUDE.md`, topo de `painel/README.md` e do plano mestre, GUIA_DO_PAINEL_E_DO_VEGA (seção 6), método da frota e LEIA_PRIMEIRO_GROK, e o pré-prompt de todo comando aos bots (migration 20261030260000), por onde passa todo envio do Vega.
- Os restos de "somente leitura" nos prompts históricos de branch (`painel/branches/`) são registro de branches já feitas; não valem como regra.

Ver [[feedback-entregar-de-verdade]], [[painel-interno-seguranca-baixa]], [[feedback-upscaling-no-gemini]], [[feedback-sessoes-em-paralelo]].
