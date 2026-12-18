---
name: galaxia-viva-cinco-frentes
description: "Galáxia viva (31/10): cinco chats — motor LOD, projetos dos planetas, agentes em ação, fábrica 4K, máquina viva na VPS; plano GVI"
metadata:
  node_type: memory
  type: project
  originSessionId: f0a33879-931f-4719-84d1-db42f44d7eff
  modified: 2026-10-31T19:30:36.524Z
---

Pedido do Gabriel em 31/10/2026: zoom total sem perder definição, projetos reais dentro de cada planeta (Parcerias da K2CON; Admin, WebApp e Site do IOCUS), agentes agindo de verdade (Distilla pintando o IOCUS e indo embora no fim), narrativa por camada e uma máquina viva na VPS que gera as peças de projeto novo. Ele também pediu que tudo seja avisado no Supabase.

Plano mestre: `docs/diario/execucoes/GVI-galaxia-viva--MD_EXECUCAO.md` (9c0002f). As frentes são cinco chats, cada uma em seu worktree:
- motor-lod `local_0af2c921`: publica primeiro o contrato `docs/integracoes/niveis-de-detalhe.md`.
- projetos-dos-planetas `local_916f22c0`.
- agentes-em-acao `local_d2c765c7`.
- fabrica-de-pecas `local_1b049ad9`.
- maquina-viva `local_9e8cd630`.
- spiders-na-galaxia `local_3b7132a0` (frente 6, pedida em 31/10): aranhas reais saem da estação do Spider por fio de teia até o corpo que auditam; fonte única com o mapa da /spider.

Todas estão registradas na frota pelo arquivo `scripts/frota/sessoes-galaxia-viva.json` com `registrar_sessoes.py`. Para atualizar um item, subir `versao` e trocar o `resumo`.

**Why:** o Gabriel quer qualidade de videogame e a galáxia se criando sozinha. Pediu para "gerar os chats necessários e mandar para a VPS executar, com calma, até resolver".
**How to apply:** retomar pelo MD GVI, pela seção Estado. O chat de controle é o da galáxia-polimento. Ligado a [[galaxia-polimento-nivel-spider]] e [[frota-do-grok]].
