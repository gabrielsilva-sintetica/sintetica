# Módulo de Execuções e Eventos (`features/execucoes`)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Visualização do fluxo ao vivo de eventos do sistema A2A, detalhamento rico de payloads de progresso (`data.progress`) e destaque dos achados de auditoria sentinela (T4 da branch B2).

## Arquivos
- `types.ts` — Definições de eventos (`PainelEvent`), severidades, tipos e dados estruturados de progresso (`ProgressData`).
- `fixtures.ts` — Conjunto de eventos e execuções seguras com relatórios de progresso e auditoria.
- `useRunsAndEvents.ts` — Hook com SSE contínuo (`useLiveStream`), filtros múltiplos e seleção de evento ativo.
- `LiveEventStream.tsx` — Feed vertical de eventos ao vivo com indicadores de severidade e destaque a incidentes.
- `ProgressDetailCard.tsx` — Exibição detalhada de etapas, itens feitos/próximos, arquivos tocados, testes e auditoria.
- `AuditFindingsList.tsx` — Painel focado em achados de auditoria, destacando apontamentos de atenção e falhas.
- `ExecutionManager.tsx` — Orquestrador que integra filtros, fluxo ao vivo e detalhes em tempo real.
- `index.ts` — Ponto de exportação do módulo.

## Invariantes
- Todo texto gerado por agentes é renderizado estritamente como texto puro, prevenindo injeções.
- As fixtures não contêm dados ou nomes de clientes.
