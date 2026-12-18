---
name: painel-plano-de-construcao
description: "Plano de construção do painel A2A em ondas (A/B/C e avulsas B11–B12), contratos canônicos 01–11 em painel/contratos e decisões D1–D14"
metadata:
  node_type: memory
  type: project
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-30T02:28:51.366Z
---

Em 2026-10-28 o Gabriel descreveu o painel e pediu a construção em branches com um prompt por branch. Tudo vive em `C:\dev\Sintetica\painel\` (plano mestre `00_PLANO_MESTRE.md`, `contratos/01–09`, `branches/` com A1–A7, B1–B6, C1 e o prompt do agente de merge). Não commitado ainda (plano de branch não se commita antes de executar).

Fluxo definido por ele: interface Next.js na Vercel; backend Rust sempre ligado no Fly; Supabase = banco principal (chaves no Vault); Grok Bot observa e opera os terminais (Claude Code, Antigravity, GPT, Cursor), manda eventos a cada 5 min, ouve comandos, audita, salva continuidade e faz rodízio de contas no limite; Cursor Cloud Agents recebem o código básico; Colab recebe o peso e registra tudo no GitHub; Drive só para arquivo grande; chat do painel usa a API do Claude (camadas Haiku/Sonnet/Opus).

Direção desde 2026-10-28 (D13/D14, contrato 11): o painel vira uma máquina de software pelo Vega. A geração de mídia tem três faixas: Gemini para 4K e animação complexa, GPT para peça artística, Grok para volume simples. O repositório de front-end fica ligado agora (B12) e é absorvido depois, com o subagente de front-end **Distilla** (nome dado em 2026-10-29; fusão ainda não feita, ver [[distilla-subagente-frontend]]).

Decisões (todas fechadas): o agente do painel é o Claude pela API da conta, com o laço rodando no Fly (D3); o Grok escreve e lê direto no Supabase com a chave de serviço, por funções RPC do contrato 01b (D4, decisão dele); merge por onda (D9). Um app Fly só. Pendências dele: ver `painel/00_PLANO_MESTRE.md` §9.

**Why:** prioridade nº 1 é o painel funcionando como estrutura A2A e transformado em agente.
**How to apply:** ao retomar, ler `painel/README.md` e o MD de execução da branch; os contratos são canônicos (branch que precisa divergir para e avisa). Painel é só da Sintetica: ver [[nao-misturar-clientes-no-painel]]; regras de branch em [[efficiency-e-branches]]; API do Claude em [[sintetica-contexto-mapa]].
