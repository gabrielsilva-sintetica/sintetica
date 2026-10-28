# Integração — Painel Tarefas e Agentes ao Vivo (Branch B2)

Documentação da integração dos módulos de visualização de tarefas, projetos, agentes e execuções em tempo real.

## 1. Escopo e Arquitetura
A branch `feat/painel-tarefas-ao-vivo` implementa as telas operacionais do centro de comando da Sintetica:
- `/projetos`: Visão consolidada de projetos e demandas com cálculo de progresso agregado e indicadores de saúde.
- `/tarefas`: Quadro Kanban com 6 colunas canônicas, visualização em lista compacta com presets rápidos e linha do tempo de execução por projeto.
- `/agentes`: Monitoramento em tempo real do pulso de atividade dos agentes, batimento cardíaco, veredito de auditoria e widget de rodízio e failover de contas de IA.
- `/execucoes`: Fluxo de eventos em tempo real via Server-Sent Events (SSE), detalhamento de payloads de progresso (`data.progress`) e isolamento de achados de auditoria.

## 2. Invariantes e Segurança
1. **Confirmação Obrigatória em Colunas de Disparo:**
   - Transições de tarefas para colunas que disparam ações operacionais ou execução de agentes (`running`, `canceled`, `failed`) exibem um diálogo de confirmação prévia com reversão otimista em caso de cancelamento.
   - Movimentações entre colunas neutras (`backlog` ↔ `ready`, `review` ↔ `done`) aplicam atualização otimista imediata com sincronização assíncrona.
2. **Sanitização e Integridade de Texto:**
   - Todos os textos, notas e resumos gerados por agentes são renderizados estritamente como texto puro, eliminando riscos de injeção de scripts ou formatações destrutivas.
3. **Privacidade de Credenciais:**
   - Nenhuma chave de API ou credencial secreta é trafegada para o cliente. O widget de rodízio exibe exclusivamente o rótulo (`label`), provedor e estado operacional (`active`, `limit_reached`, `disabled`).
4. **Isolamento de Dados de Clientes:**
   - Todas as fixtures e dados de exemplo referenciam apenas iniciativas internas ou de produtos da Sintetica.

## 3. Conexões de API e Tempo Real
- **BFF Next.js:** As rotas chamam `/api/projects`, `/api/demands`, `/api/tasks`, `/api/agents`, `/api/accounts`, `/api/runs` e `/api/events`.
- **SSE (`useLiveStream`):** O cliente escuta o canal SSE `/api/stream` reconectando automaticamente com backoff exponencial e reagindo imediatamente aos eventos:
  - `progress`: Atualiza o percentual, etapa e veredito do agente e da tarefa em menos de 1 segundo.
  - `account_limit_reached`: Altera instantaneamente o estado da conta correspondente no widget de rodízio, exibindo o horário de liberação.
  - `task` / `run`: Atualiza a distribuição dos cartões no quadro Kanban.
