# Módulo de Tarefas e Kanban (`features/tarefas`)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Implementação do sistema de tarefas do Painel A2A (T2 da branch B2).

## Arquivos
- `types.ts` — Definições de tarefas, pacotes (`TaskPacket`), critérios de aceite e modos de visualização.
- `fixtures.ts` — Exemplos para a demonstração (só entram pela chave).
- `api.ts` — Busca (`tasks`, `runs`, `agents`, `packets`), mapeamento, eventos ao vivo e `POST tasks/{id}/move` com leitura da confirmação do servidor.
- `demonstracao.ts` — Ramo de demonstração (fixtures só com `emDemonstracao()`).
- `useTasks.ts` — Hook com carregando/erro/dados, mover com reversão em erro, cartão de confirmação vindo do servidor e sincronização ao vivo.
- `KanbanCard.tsx` — Cartão acessível com arrasto e navegação completa por teclado (ArrowLeft/ArrowRight/Enter/Space).
- `KanbanBoard.tsx` — Quadro com 6 colunas canônicas e diálogo de confirmação obrigatória para ações críticas.
- `TaskDenseList.tsx` — Visualização em tabela compacta com presets rápidos.
- `TaskTimeline.tsx` — Visualização cronológica agrupada por projeto.
- `TaskDetailModal.tsx` — Exibição detalhada com checklist de critérios de aceite e pacote de tarefa anexado.
- `TaskManager.tsx` — Orquestrador com filtros, busca e alternância de modos de exibição.
- `index.ts` — Ponto de exportação do módulo.

## Invariantes
- Quem decide se um movimento precisa de confirmação é o servidor (resposta de `POST tasks/{id}/move`); a tela não adivinha por coluna.
- Erro do servidor reverte o cartão e mostra a mensagem. Sem API a tela mostra erro, nunca tarefas de exemplo.
