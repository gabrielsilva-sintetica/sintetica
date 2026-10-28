# Máquina de Vendas

> Camada de inteligência comercial ligada a WhatsApp, CRM e dados públicos — responde "quem abordar agora, por quê, com que contexto e o que já aconteceu". Prova de conceito local com dados fictícios.

## Resumo
- PoC em Next.js que roda inteira com `npm run dev` (sem banco, sem rede, dados `MOCK`).
- Três telas: **Visão geral** (`/`), **Rede** (`/rede`, grafo de relacionamentos e Look Alike) e **Atendimento** (`/atendimento`).
- Ideia-síntese: **"Roxo é a máquina. Branco é uma pessoa."** — nada se move sem deixar rastro (`deal_events` com actor/origin/rule_id).
- Declarada como **"base técnica para os sistemas da Sintetica"**: `docs/PLAYBOOK_DE_ENGENHARIA.md` e `docs/ARQUITETURA_E_SISTEMA.md` existem para reaproveitar a engenharia em outros projetos.
- Não é chatbot, bot, FAQ nem dashboard (vocabulário fechado).

## Status
- Último commit: 2026-09-12 (17 commits), branch `main`; demo publicável na Vercel (`docs/PUBLICAR_NA_VERCEL.md`).
- FEITO: três faixas (A motor/painel, B atendimento, C rede/listas) integradas sem conflito; catálogo de regras; seed determinístico com 19 JSONs; documentação por pasta e por feature.
- PENDENTE ("Da mock para o real", 9 trocas em ordem de dependência): 1 banco Postgres → 2 fila de trabalhos → 3 webhook WhatsApp real → 4 classificação por LLM → 5 envio de mensagem → 6 dados públicos de empresa/rede → 7 autenticação multiusuário → 8 público personalizado em plataformas de anúncio → 9 observabilidade. Escopo travado: nada disso sem decisão explícita.
- Defeitos conhecidos por faixa em `docs/faixas/ESTADO_DAS_FAIXAS.md` (período fixo nos indicadores, anexos não desenhados na thread, sem teto de linhas na exportação etc.).

## Negócio e pessoas
- Produto interno/estratégico da Sintetica; público-alvo: operação comercial (SDR/closer) apoiada por agente.
- Funil: `novo · qualificando · proposta · negociacao · ganho · perdido · transbordo_humano`. Atores: `system · agent · human · rule`.
- Três travas: (1) classificação sugere, função aplica, **pessoa confirma** ganho/perdido; (2) score = soma ponderada de 6 componentes gravados; (3) **procedência por campo** (de onde veio cada dado — base para LGPD).

## Stack e infraestrutura
- Next.js + React + TypeScript (sem `any`), React Query, grafo em SVG e gráficos em CSS próprios; store JSON em memória (`.data/runtime.json`); Vercel; Node ≥ 20.
- Variáveis: `SEED_RANDOM_SEED`, `ENABLE_SIMULATOR` (presente e malformada **aborta o boot**).
- `CLAUDE.md` é **gerado** de `AGENTS.md` por `npm run gen:claude` (hash no cabeçalho detecta drift).

## Estrutura do repositório
- `docs/` (spec `MAQUINA_DE_VENDAS_POC.md` = fonte de verdade, `RULES_CATALOG.json`, `ERROR_CODES.md`, `faixas/`, `features/`, `diario/`), `seed/`, `scripts/`, `src/{app,api,modules,lib,components}`, `visual_id/` (logos roxo/BW/cáqui e animação).

## Como funciona
- Ingestão idempotente (`POST /api/v1/ingest/whatsapp`) → `zombeeAdapter` classifica intenção (palavras-chave hoje; agente depois) → motor de regras move cards → eventos em tempo real.
- Envelope de erro com código registrado; `src/api/` é a única porta para `/api/v1/**`.
- Trabalho em **faixas** paralelas com arquivos congelados (lição registrada: confirmar o commit de partida antes de começar uma faixa).

## Conexões com outros projetos da Sintetica
- **Zombee** (agente que alimentaria `ingest/whatsapp`; a Zombee-Plataforma é o CRM "irmão" mais avançado) · **Finder** (listas/leads e dados públicos de CNPJ para a Rede) · **Veluna** (copy/criativos para campanhas e Look Alike) · **IOCUS** (aprendizado citado no AGENTS.md: env malformada desligando funcionalidade em silêncio) · **Standard Process** (faixas, MD de execução).

## Ativos reutilizáveis
- `PLAYBOOK_DE_ENGENHARIA.md`, convenções de AGENTS.md (invariantes com "custo de violar"), catálogo de regras, modelo de score explicável, procedência por campo, padrão de seed determinístico.

## Riscos, dívidas e pendências
- Tudo mockado; sem auth; sem envio real. A Zombee-Plataforma já implementa CRM com ingestão e Kanban: decidir se a Máquina de Vendas vira camada de inteligência sobre ela ou se as duas convergem.
- Scraping/OSINT real e Look Alike para anúncios exigem base legal (LGPD) antes de sair do PoC.

## Onde ler mais
- `C:\dev\Maquina_de_Vendas\AGENTS.md`, `README.md`, `docs\MAQUINA_DE_VENDAS_POC.md`, `docs\DA_MOCK_PARA_REAL.md`, `docs\PLAYBOOK_DE_ENGENHARIA.md`, `docs\faixas\ESTADO_DAS_FAIXAS.md`
