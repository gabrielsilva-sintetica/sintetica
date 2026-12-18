---
name: contas-pelo-atlas-e-hermesai
description: Seção /contas do painel, assistente Adicionar conta executado pelo Atlas (adicionar_conta/testar_conta), conta de API da HermesAI aguardando a chave; proposta de agentes novos pendente de decisão (03/11/2026)
metadata:
  type: project
---

Ordem do Gabriel em 03/11/2026: facilitar adicionar contas com uma seção própria que use o Atlas, e adicionar a conta de API da HermesAI (muitos créditos) com agentes NOVOS nela, nunca cópias.

Feito e no ar: tela `/contas` (só sócios, mesmo acesso dos Créditos), assistente em 4 passos, Atlas executa por código (`services/agente/src/atlas/contas.ts`; ferramentas MCP `adicionar_conta`, `testar_conta`; HTTP `/rotinas/contas/adicionar`), catálogo em `painel.contas_catalogo`, conta `claude-api-hermes` (variável `ANTHROPIC_API_KEY_HERMES`, `llm_usage.conta = 'hermes'`) como vaga `pending_login`. A chave vai do formulário direto ao cofre pela painel-api; o Atlas só lê para provar. Memória detalhada do repo: `docs/memorias/2026-11-03--contas-pelo-atlas-e-hermesai.md`.

**Why:** o Gabriel quer um lugar só, que não obrigue ele a achar onde cada coisa se grava, e nunca colar credencial em chat.
**How to apply:** conta nova = `/contas`; quem cola a chave é o Gabriel. Falta: ele colar a chave da HermesAI, decidir a proposta de 5 agentes (Revisor, Juiz, Triagem, Arquiteto, Cofre-fiscal opcional em `docs/integracoes/agentes-por-conta-de-api.md`) e só então parametrizar `agentes/camadas-piloto/setup-*.mjs` por conta e passar a chave ao Fly e à VPS. Relacionado: [[cofre-de-acessos]], [[duas-contas-de-api]], [[camadas-vega-atlas-piloto]].
