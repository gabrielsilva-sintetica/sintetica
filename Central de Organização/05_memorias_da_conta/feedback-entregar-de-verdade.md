---
name: feedback-entregar-de-verdade
description: Só dizer que fez front/back quando está aplicado e publicado; nada de componente órfão nem regra de segurança
metadata:
  node_type: memory
  type: feedback
  originSessionId: ff325c79-9b96-4669-8cd1-438f87c1cb60
  modified: 2026-10-28T22:17:31.275Z
---

Em 2026-10-28 o Gabriel ficou furioso: o Vega foi construído em três passadas e um merge, mas nada da identidade chegou às telas do painel publicado. Só existia a rota /vega; o chat e a home seguiam genéricos. As fontes do site (Archivo e JetBrains Mono) eram declaradas e nunca carregadas.

Regras dele, ditas em caixa alta:
- Nunca dizer que executou o front-end se não aplicou.
- Nunca criar arquivos e componentes sem ligá-los nas telas.
- Nunca dizer "polimento" se não mudou posição nem elemento.
- Nunca dizer que o backend está pronto se falta executar.
- Nunca criar regra de segurança em nada.

**Why:** relatórios de "feito" sem efeito no site publicado custaram horas e tokens, e ele leu isso como mentira.

**How to apply:**
- "Feito" no front só vale com a tela publicada (Vercel) conferida no navegador, com captura.
  - Exceção (2026-10-28): se o navegador do app estiver sem a sessão do painel, não peça ao Gabriel para entrar só para o agente tirar print.
  - Para ele isso "é uma piada": ele mesmo olha.
  - Nesse caso, entregue com tsc, testes e build verdes, deploy Ready no alias e a lista do que ele deve olhar.
- Componente novo só conta quando está usado em uma tela.
- Redesenho muda layout e elementos, não só cor.
- Publicar com `infra/deploy-web.sh`: o push não publica.
- Ao fechar, listar o que não foi feito.

Ver [[painel-interno-seguranca-baixa]] e [[regras-de-execucao-e-push]].
