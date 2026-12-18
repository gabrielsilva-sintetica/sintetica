# Trava da conta nova da API (Vega e Spider) e coluna `conta` — memória do agente

- **Data:** 2026-11-01 · **Agente:** claude-code (chat "ctl-api-nova-trava", aberto pelo controle) · **Branch:** claude/ctl-api-nova-trava-c43fb0 → main
- **Pedido do Gabriel:** toda requisição do Vega e do Spider daqui pra frente vai pela API nova (conta do Fernando); testar o quanto precisar.

## 1. Estado em uma tela
- **Duas contas:** `ANTHROPIC_API_KEY` = Gabriel, só Distilla; `ANTHROPIC_API_KEY_VEGA` = Fernando, Vega inteiro; `ANTHROPIC_API_KEY_SPIDER` = Fernando, revisão diária do Spider direto na API.
- **Trava de boot opcional:** `AGENTE_EXIGE_CONTA_VEGA=1` (agente, `config.ts`) e `SPIDER_EXIGE_CONTA_VEGA=1` (Spider, `config.mjs` + `bin/spider.mjs`). Falham alto sem a chave nova ou com chave igual à da Distilla; no Spider a revisão diária também recusa cair na conversa do Vega. Ligadas em `infra/fly.toml` e `/etc/spider/spider.env`. Desligadas, nada muda.
- **Coluna `painel.llm_usage.conta`** (migration `20261101050000`): `vega | spider | distilla | assinatura`. O agente envia `conta` no `POST usage` (`contaDaCamada`: Distilla = `distilla`; o resto = `vega` se há chave nova, senão `distilla`, que é a conta realmente cobrada). `spider_execucao_registrar` grava `spider` com **custo real** (antes a revisão pela API entrava com custo 0 no `llm_usage`, buraco na reconciliação) e `assinatura` para Claude Code da VPS; um gatilho marca `assinatura` em `vps-*` e `spider-vps:*`. Linhas antigas ficam `sem_conta`.
- **Onde aparece:** tela Créditos ("Em qual conta da API (30 dias)", `creditos_resumo.por_conta`) e `GET usage?group=conta`.
- **Reconciliação com o Console:** `select painel.uso_por_conta('{"desde":"2026-11-01","ate":"2026-11-30","console_nova_usd":X,"console_atual_usd":Y}')` soma por conta (nova = vega + spider; atual = distilla) e devolve a diferença contra o Console. Sem os valores do Console, só soma.
- **Teste vivo:** `node services/agente/scripts/conta-viva.mjs <env…>` faz uma chamada mínima por chave e compara o cabeçalho `anthropic-organization-id` (Vega = Spider ≠ Distilla).

## 2. Testes
- vitest/node:test do agente (fundacao + loop) e do Spider; `supabase/tests/uso_por_conta.sql` (entra no `run_local.sh`); `porta_interna.rs::usage_grava_a_conta_da_api_e_agrega_por_conta`; `creditos.test.ts`. Tudo na VPS (`/srv/sintetica/ctl-conta`, Postgres descartável `painel-pg-ctlconta` na 55442), nada compilado no PC.

## 3. Armadilhas
- `verifica.sql` já falha em 4 itens por funções de outros chats (`_agente_secao`, `_evento_secao*`, `cursor_execucoes`, lista do service_role); não é desta mudança. Como `run_local.sh` para no `verifica.sql`, o `uso_por_conta.sql` foi rodado à parte.
- A API do Claude devolve o cabeçalho `anthropic-organization-id`: é a prova barata de que duas chaves são de contas diferentes.
- Nunca abra o Vega com modelo para testar (referência circular, gasta crédito): o teste vivo bate direto na API com Haiku, 8 tokens.

## 4. Como continuar
Depois de um dia de uso, rodar `uso_por_conta` com os números do Console e conferir a diferença; se vier chamada `distilla` com `purpose = chat`, a trava não está ligada.

## 5. Ligações
[[2026-10-30--claude-code--cache-e-modelos-do-vega]], `docs/ambiente/ENV_E_CHAVES.md`, `docs/integracoes/agente.md`, `services/spider/README.md`.
