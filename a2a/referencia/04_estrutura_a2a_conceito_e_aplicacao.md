# 04 — Estrutura A2A: Conceito e Aplicação nos Projetos

**Data:** 27 de outubro de 2026

## O que é A2A

A2A (Agent-to-Agent) é o padrão de comunicação e delegação entre agentes especializados sem que cada um precise reaprender o contexto completo do domínio.

No nosso ambiente operacional (Máquina de Softwares / Veluna Orquestra / projetos SJV etc.):

- **Veluna Orquestra** opera as IAs que editam os sistemas.
- **ZomBee** opera o runtime de WhatsApp/Sheets.
- Outros agentes (Claude Code, Grok Bot, Antigravity, Cursor) são braços de execução com frentes e branches isoladas.

O princípio central: **gastar token uma vez na absorção e no raciocínio, e gastar token de IDE só na execução recortada**.

## Unidade de troca: Task Packet

Todo trabalho que cruza agentes ou toca regra de negócio / legado deve ser um **Task Packet** com:

- `id` (ex.: MV-20260905-01)
- `project`
- `assignee` (agente alvo)
- `branch`
- `ref_commit`
- `touch` / `do_not_touch`
- `invariants` (regras de domínio que não podem ser quebradas)
- `acceptance` (critérios verificáveis — sem isso não despacha)
- `budget_hint`
- corpo dual (contexto compacto + instruções precisas)

Famílias de arquivo:
- **Modelo / Exemplo (Áurea)**: calibram formato. Não são execução.
- **Arquivo sem sufixo**: execução.

## Como se aplica nos projetos atuais

### Máquina de Softwares
- Ciclo F0–F3d (e fases posteriores F4–F15).
- Packet atravessa antes de construir MCP próprio.
- Fase 1: sem server próprio. Fase 2: STDIO. Fase 3: HTTP + Custom Connector.
- MCP alvo: Veluna Control MCP (`orquestra://…`, list/claim/complete/fail).

### Máquina de Vendas
- Superfície de 3 telas. Criativos e scraper fora do PoC.
- Primeiro packet: MV-20260905-01 para Claude Code (feat/poc-tres-telas).

### São José Viagens (SJV)
- Skills: `sjv-concepcao` → `sjv-planejamento` → `sjv-producao`.
- Prompt-Lens 3.0 / 4.0 para consistência de personagem e frames.
- Agentes geram prompts e frames; humano aprova; Higgsfield executa a geração.

### Padrão Operacional Diário
- GIT ANALYSIS: seis passagens de leitura → cinco artefatos em `docs/diario` sem alterar código de produto.
- CONTEXT FEEDING: pesquisa compactada (detalhada + pragmática).
- WORKFLOW ENHANCEMENT: JSON Sim Studio/n8n + skill de sintaxe.
- PROJECT MANAGEMENT: Task Packets, Dispatch Log, heartbeat.

## Regras de domínio (invariants) que o packet carrega

Quando o packet for sobre eles:
- Conferidor primeiro.
- Chat TF = `<start.input>`.
- Function.result / Sheets.values / Periskope event_type.
- NF não encontrada = alerta.
- Quero ≠ oferta.
- 1 BRL = 1 VP.
- Comissão 8%+5%.
- F360 máx. 31 dias.
- Sem token em artefato.
- Uma frente por agente.

## Benefício prático

Outra IA executa o packet sem perguntar:
- O que é Track n Field?
- O que é Via Permuta?
- O que é ZomBee?
- Qual variável o Start do Sim Studio usa?

Tudo já está no packet ou no repositório.

## Aplicação no roteamento de compute

O packet pode incluir:
- “Execute o job pesado via `colab run` no runtime Colab autenticado.”
- “Não use o computador local do Bot para GPU.”
- Acceptance: “output commitado na branch X com hash Y”.

Isso mantém a orquestração no agente e o processamento no lugar mais eficiente (Colab, Cloud Agent, etc.).
