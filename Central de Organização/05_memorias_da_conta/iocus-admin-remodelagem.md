---
name: iocus-admin-remodelagem
description: "Remodelagem visual do Admin IOCUS pela frota da VPS — branch feat/admin-remodelagem com preview na Vercel, publicada em produção em 31/10 (PR #239, merge fbdb980)"
metadata:
  node_type: memory
  type: project
  originSessionId: 2e266e4f-f3ae-441e-aa12-84639707bed7
  modified: 2026-10-31T08:37:28.614Z
---

31/10/2026: Admin da IOCUS remodelado pela frota do Claude Code da VPS (kit `agentes/distilla/toolkits/remodelagem-pela-vps/`). Branch `feat/admin-remodelagem` em `iocusapp/iocus`, **mesclada na main pelo PR #239 (merge `fbdb980`), no ar em admin.iocuspark.com.br**; preview Vercel `iocus-admin-alpha-jlye3i7np-iocus.vercel.app`. Admin de produção é Vercel (time `iocus`, projeto `iocus-admin-alpha`, publica a main sozinha), não Fly.

**Why:** Gabriel vai fazer o check-up logado no navegador antes de publicar; pediu MD de toda modificação para voltar versão.
**How to apply:** ajustes do check-up vão na mesma branch (VPS `~/build/iocus-admin/wt-integracao`, credencial `~/build/.iocus-gh.env`); ajustes novos = branch nova a partir da main e PR; voltar = `admin/docs/remodelagem/REGISTRO_DE_MUDANCAS.md`. Retomar pelo MD `docs/diario/execucoes/IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md`. Ver [[frota-do-grok]], [[distilla-subagente-frontend]].

Tarde de 31/10: check-up (16 achados pré-existentes, 10 corrigidos) + Planta dos salões (Salões e Mesas) na branch `feat/admin-planta` (8ab2ba0), preview a4xhjn84p, **publicada em 31/10 pelo PR #240 (merge e827113)**; backend em `fix/backend-checkup` (publica no Fly ao mesclar). Monitor de SSH longo cai: rode push/verificação dentro de tmux na VPS.

01/11/2026: Eventos em 6 páginas, NFC (migration aplicada em produção), check-up 2 e regressão publicados na main (d38959a, Vercel ok); detalhes no MD de execução. Em andamento: chat de backend `fix/backend-checkup2` (totem de Avatar com 500 na captura de slot, exclusão de membro, envelope de erro). Pendente de pessoas: instalador novo do agente NFC (Windows) e conferir no balcão. Publicador em lote por causa do limite de builds da Vercel. Ver [[feedback-usuario-git-por-projeto]], [[feedback-publicar-sem-esperar]].
