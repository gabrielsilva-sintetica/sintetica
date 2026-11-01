# Mapa das conexões — memória do agente

- **Data:** 2026-11-01 · **Agente:** claude-code (chat "Mapa das conexões") · **Projeto/branch:** `claude/ctl-mapa-conexoes-5d19de`

## 1. Estado em uma tela
- `docs/ambiente/MAPA_DAS_CONEXOES.md` é a fonte única e viva de como falar com cada conexão: desenho (Vercel → painel-api/agente na VPS (Fly reserva) → Supabase; as duas contas da API do Claude; fila `vps_pedidos`, executor-vps e Oficina GPT; Spider; Cursor; frota do Grok), uma seção `### <slug>` por linha de `painel.connections` e seções dos serviços fora da tabela (VPS, fila, Oficina GPT, Spider, máquina viva, Claude Code, Antigravity, Gemini, mídia, WhatsApp, BrasilAPI, apps).
- Carregado na BASE do Vega (camada volátil), na BASE do Distilla, em `agentes/spider/TREINAMENTO.md` (seção 10), em `agentes/distilla/CLAUDE.md`, em `CLAUDE.md`, em `processo/00_INDICE.md`, em `docs/ambiente/README.md` e em `ACESSOS_E_CAMINHOS.md`.
- Comando `a2a conexoes mapa [slug] [--lista]` (local, sem rede; `agentes/grokbot/cli/src/comandos-conexoes.js`). Tela Conexões ganhou o link do mapa.
- Teste `services/agente/test/mapa-das-conexoes.test.ts`: lê as migrations (`insert into painel.connections`) e falha se uma conexão não tiver seção, se faltar campo (Falar, Env, Cofre, Checar, Se cair), se houver valor de segredo ou se o mapa sair da BASE.

## 2. Decisões e o porquê
- Fonte da lista de conexões no teste = migrations, não o banco de produção — roda offline e na CI; conexão criada só pela tela entra no mapa à mão.
- Mapa na camada volátil da BASE: o texto muda mais que as outras camadas e assim não invalida o cache das estáveis.

## 3. O que aprendi
- A tabela `painel.connections` tem 11 slugs: painel-api, anthropic (Distilla), anthropic-vega, supabase, github, google-drive, vercel, fly, cursor, colab, grok-bot.
- Variáveis (só nomes): `ANTHROPIC_API_KEY`, `ANTHROPIC_API_KEY_VEGA`, `ANTHROPIC_API_KEY_SPIDER`, `A2A_SUPABASE_*`, `PAINEL_*`, `CURSOR_API_KEY`, `FLY_API_TOKEN`, `VERCEL_TOKEN`, `GOOGLE_DRIVE_*`.

## 4. Como continuar
1. Conexão nova: migration + seção `### <slug>` no mapa + `npm run cache:atualizar` em `services/agente` + commit da BASE.
2. Mudou host, conta ou variável: edite a seção e rode o teste.

## 5. Pendências e riscos
- Hostname público da painel-api na VPS não está documentado em MD; o mapa remete a `PAINEL_API_URL` da Vercel.
