# Módulo de Agentes e Contas (`features/agentes`)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Monitoramento dos agentes conectados, batimento cardíaco, pulso de execução, veredito do sentinela e widget de rodízio de contas de IA (T3 da branch B2).

## Arquivos
- `types.ts` — Definições de agentes (`Agent`), contas (`AiAccount`), vereditos de auditoria e provedores.
- `fixtures.ts` — Conjunto inicial dos agentes da Sintetica (Claude Code A/B, Antigravity, Grok Bot, Cursor, Colab).
- `useAgents.ts` — Hook com sincronização via BFF (`/api/agents`, `/api/accounts`) e SSE (`useLiveStream`), com reação imediata a `progress` e `account_limit_reached`.
- `AgentCard.tsx` — Cartão com pulso de status, etapa atual, barra de progresso, conta em uso e veredito de auditoria.
- `AccountRotationWidget.tsx` — Widget com ordem de failover, limite atingido e previsão de reativação das contas.
- `AgentDetailModal.tsx` — Visão detalhada de capacidades e notas da auditoria.
- `AgentManager.tsx` — Painel consolidado de gestão dos agentes.
- `frota/` — **frota do Grok (D1)**: visão por projeto e galáxia dos Grok Bots e do que cada um opera; clique abre o Vega focado no agente (ver `frota/README.md`). O `AgentManager` abre em "Por projeto" e lembra a última aba.
- `index.ts` — Ponto de exportação do módulo.

## Invariantes
- Nenhum dado secreto de credencial ou chave de API é exposto; apenas rótulos (`label`) e estado operacional.

**Estado vivo (03/11/2026):** o cartão do agente ganha o selo do que foi reorganizado (gerenciado, Atlas, conta do Grok) com porquê, último log e link para a conexão; `/agentes?agente=<slug>` abre o detalhe daquele agente (links das aranhas e dos cartões da galáxia).
