---
name: chaves-de-api-pelo-navegador
description: "Como cadastrar chaves de API (xAI, Cursor) que o Gabriel pede pelo navegador: ele entra e cria, o agente grava no env local e no Fly"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 0665d357-766f-43b5-9786-e927d41855cf
  modified: 2026-10-29T20:09:59.193Z
---

Em 29/10/2026 o Gabriel avisou que vai contratar o xAI (SuperGrok) e pedir para cadastrar a chave de API "pelo navegador do Claude" e salvar no `.env`, para ativar as máquinas do Cursor Cloud.

Combinado: o Gabriel faz o login e cria a chave na página do provedor (o agente não digita senha nem cria conta). Com a chave na tela ou colada no chat, o agente grava em `~/.sintetica/painel-prod.env` (fora do Git), sobe para o Fly com `flyctl secrets set` quando a API precisar dela, e atualiza só o nome da variável em `docs/ambiente/ENV_E_CHAVES.md`. O agente não digita a chave em formulário de site; usa arquivo e CLI.

Atenção: os Cloud Agents do Cursor usam a `CURSOR_API_KEY` (cursor.com → Dashboard → Integrations/API Keys), não a chave da xAI. A `XAI_API_KEY` (console.x.ai) serve à API do Grok, por exemplo o Grok Imagine. A assinatura SuperGrok não inclui crédito de API: o console.x.ai cobra à parte. O Grok precisa da `CURSOR_API_KEY` no `.env.local` da máquina dele para o `delegate_cursor` funcionar ([[painel-usuarios-e-auditoria]]).

**Why:** o PKT-20261028-002 falhou no Cursor por falta da chave no Grok; o Gabriel quer que ligar chave nova seja rápido.
**How to apply:** quando ele pedir, abrir a página de chaves no navegador e deixar que ele entre e crie a chave, depois gravar como acima e testar o caminho de ponta a ponta.
