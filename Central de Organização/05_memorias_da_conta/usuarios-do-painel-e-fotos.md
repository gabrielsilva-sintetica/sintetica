---
name: usuarios-do-painel-e-fotos
description: "Usuários do painel (gabriel admin, Bruno Sabino operador com foco CRM e teto do Vega, Fernando operador sem limites), como criar usuário e onde fica a foto (coluna avatar)"
metadata:
  node_type: memory
  type: project
  originSessionId: a7313128-fb6c-4720-8c85-b6511f8df27a
  modified: 2026-11-01T18:22:29.359Z
---

Criado em 01/11/2026. Usuários em `painel.panel_users`: **gabriel** (admin: único com a tela Auditoria), **Bruno Sabino** (operator, foco `crm`, teto do Vega US$5/dia e US$20/mês), **Fernando** (operator, sem foco e sem teto: usa a plataforma toda; e-mail do sócio Fervaletrader@gmail.com, que o painel não guarda). Senha do Fernando no cofre `painel.acessos`, rótulo `painel-a2a-fernando`.

**Como criar:** na VPS, `PAINEL_SENHA=<senha> /srv/sintetica/sintetica/target/release/criar-usuario "<nome>"` com `~/.sintetica/vps-db-direta.env` carregado; depois `update painel.panel_users set role/focus/vega_limit_*`. Senha aleatória gerada na própria VPS (`openssl rand`).

**Foto:** coluna `panel_users.avatar` (data URL WebP de 256 px, migration 20261101010000), devolvida por `GET /v1/painel/me` e mostrada no rodapé do `AppShell` (`userAvatar`). Fica no banco, e não em arquivo público, para só chegar a quem está logado. Fotos entregues pelo Gabriel no chat, na ordem: Fernando, Gabriel, Bruno.

**Why:** pedido do Gabriel (01/11) para dar ao segundo sócio acesso quase completo. **How to apply:** novo sócio ou usuário segue este caminho; ver [[painel-usuarios-e-auditoria]] e [[cofre-de-acessos]].
