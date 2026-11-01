---
name: conta-claude-max-4-fernando
description: claude-max-4 = conta Claude MAX pessoal do Fernando, quarta opção de Claude Code; onde está registrada
metadata:
  type: project
---

Registrada em 01/11/2026 como `claude-max-4` (migrations 20261101050000 e 20261101050100, aplicadas na produção e em `schema_migrations`): `painel.ai_accounts` (claude, failover_order 4), cofre `painel.acessos` (login `fervaletrader@gmail.com`, senha no Vault, nunca no Git), manual de bordo do Claude Code, BASE do Vega, `06_LOGINS_DA_MAQUINA.md`, rodízio, fixtures e mock da CLI.

**Why:** ordem do Gabriel: conta do Fernando como quarto Claude-max; quando o Fernando pedir "minha conta" de Claude Code, o agente tem de reconhecer essa.

**How to apply:** ler `a2a acesso ler --rotulo claude-max-4`; config `CLAUDE_CONFIG_DIR=$HOME/.claude-max-4`. O login no claude.ai (e-mail e senha, possível verificação por código) e o `claude /login` nessa pasta na VPS e na Grok Machine ficam com a pessoa; o agente não digita senha de login. A API dele (`ANTHROPIC_API_KEY_VEGA`) é outra coisa. Ver [[conexao-anthropic-vega]].
