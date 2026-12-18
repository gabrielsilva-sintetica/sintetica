---
name: whatsapp-comercial-c3
description: WhatsApp dos sócios no painel (C3), no ar em 30/10/2026: importação por cliente/projeto, ingestão Periskope/Zombee pronta, métricas, Vega por voz
metadata:
  type: project
---

Backend no ar em 2026-10-30 (main 8e55f50; migration `20261030220000_painel_whatsapp.sql`). Contrato `docs/integracoes/painel-whatsapp.md`; memória completa em `docs/memorias/2026-10-30--claude-code--whatsapp-comercial.md`. Front: sessão `comercial-front`.

**Why:** o Gabriel quer absorver o WhatsApp dele e do Bruno como contexto do comercial e conversar por voz com o Vega sobre as interações.
**How to apply:** ligar Periskope (paga, decisão dele) ou agentes do Zombee = só configurar o webhook com a `WHATSAPP_INGEST_KEY` (já no env privado e no Fly); conferir o primeiro evento real em `painel.whatsapp_events`. Deploy: nunca com o env carregado no shell (`FLY_API_TOKEN` dá unauthorized). Ver [[painel-clientes-crm-c2]], [[feedback-nenhuma-compra-de-api]].
