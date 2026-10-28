# Integração — Interface de Chat do Painel (`painel-chat`)

> Branch B1 (`feat/painel-chat-ui`). Contratos de referência: `painel/contratos/06` (rotas e SSE), `07` (camadas, ferramentas, roteamento), `08` (segurança), `04` (packet) e `09` (identidade visual).

## 1. Visão Geral
A tela de chat (`/chat`) é o centro de controle e conversa do painel A2A da Sintetica. Permite ao operador humano interagir diretamente com o agente central (camada **Manager**, modelo `claude-opus-5-5`), acompanhar em tempo real as ferramentas e camadas mobilizadas, visualizar o roteamento para agentes especialistas e autorizar formalmente qualquer ação de escrita externa.

## 2. Arquitetura da Interface
A interface do chat é organizada em 3 colunas responsivas:
1. **Lista de Conversas (`ChatThreadList`)**:
   - Navegação entre conversas abertas e criação de novos turnos (`+ Nova Conversa`).
   - Badges de estado (`Ativo`, `Aguardando Confirmação`, `Concluído`) e total de custo consumido em USD.
   - Em dispositivos móveis (≤768px), acessível via menu deslizante.
2. **Coluna Central de Diálogo (`ChatMessageList` & `ChatComposer`)**:
   - Histórico de mensagens do operador e do agente com streaming em tempo real.
   - Renderização estritamente sanitizada via `SafeMarkdown` (rejeita qualquer HTML bruto).
   - Cartões de confirmação humana (`ConfirmationCard`) embutidos no fluxo.
   - Composer com auto-expansão de altura, atalhos de teclado (`Enter` envia, `Shift+Enter` quebra de linha) e botão de cancelamento/parada do stream.
3. **Painel "Trabalho dos Agentes" (`AgentActivityPanel`)**:
   - **Indicador de Camada**: Exibe a camada pensando (`scout` = Haiku low-effort, `worker` = Sonnet medium-effort, `manager` = Opus high/medium) e se é uma delegação.
   - **Grafo de Roteamento Animado**: Diagrama visual SVG ligando o Painel A2A aos 5 nós especialistas (`Grok Bot`, `Claude Code`, `Cursor Cloud`, `Antigravity`, `Colab Runner`). Arestas acendem e pulsam durante o despacho de tarefas.
   - **Linha do Tempo das Ferramentas**: Registra nome da ferramenta, classe (`leitura`, `escrita interna`, `confirma`), argumentos resumidos, duração em milissegundos e resultado.
   - Em telas menores (≤1024px), acessível via botão `Atividade` na barra de topo.

## 3. Protocolo de Eventos SSE Suportados
Conforme o Contrato 06 §3 e `agente.md` §5:
- `layer`: `{layer: 'scout'|'worker'|'manager', model: string, effort: string, delegated?: boolean}`.
- `text_delta`: `{text: string}` (blocos incrementais de texto do Manager).
- `tool_call`: `{tool_use_id: string, name: string, class: 'read'|'internal_write'|'confirm', summary: string}`.
- `tool_result`: `{tool_use_id: string, name: string, ok: boolean, summary: string, flagged?: boolean}`.
- `confirmation_request`: `{action_id: string, tool: string, summary: string, expires_at: string}`. O turno pausa aguardando clique humano.
- `usage`: `{layer, model, input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens, cost_usd, thread_spent_usd, ceiling_usd, warn?: 'near_ceiling'}`.
- `done`: `{stop_reason, turn_cost_usd, thread_spent_usd, tool_rounds}`.
- `error`: `{code, message}` em PT-BR amigável.

## 4. Invariantes e Segurança
1. **Sanitização Estrita (B1-3)**: Nenhum HTML bruto (`<script>`, `<iframe>`, `<img onerror=...>`, etc.) é interpretado pela interface. Todo conteúdo hostil é escapado como texto plano seguro. Links externos têm protocolo validado e utilizam obrigatoriamente `target="_blank"` e `rel="noopener noreferrer"`.
2. **Confirmação Obrigatória para Escritas Externas**: Ferramentas que agem fora do banco do painel (`despachar_packet`, `iniciar_job_colab`, `delegar_cursor`, `cancelar_tarefa`, `trocar_conta`) nunca disparam comandos automaticamente; exibem um `ConfirmationCard` com frase de resumo em PT-BR, custo estimado e contagem regressiva de 30 minutos.
3. **Respeito a `prefers-reduced-motion`**: Todas as animações do grafo de roteamento e pulsos utilizam transições reduzidas quando a preferência do sistema operacional estiver ativa.
4. **Resgate por Cursor e Queda de Conexão**: Suporte a reconexão automática e reenvio de `Last-Event-ID`.

## 5. Gaveta de Prévia do Packet (`PacketPreviewDrawer`)
Quando o agente rascunha ou despacha um packet (`a2a.packet.v1`), o operador pode abrir a gaveta lateral para inspecionar:
- Código do packet (`PKT-...`), projeto, ferramenta destinatária e motivo.
- Listas de arquivos permitidos (`touch`) e proibidos (`do_not_touch`).
- Critérios de aceite (`acceptance`, opcional e só dado: texto livre ou lista; ausente ou vazio vale) com o que houver.
- Atalho para o quadro Kanban correspondente.

## 6. Modos de Execução e Demonstração
A interface dispõe de seletor rápido no cabeçalho:
- **API Real**: Comunica via proxy do Next.js BFF (`/api/chat/threads/[id]/messages`).
- **Modo Demonstração (Replay Roteirizado)**: Permite testar e simular 4 cenários completos sem necessidade de backend ou chaves externas:
  1. *Leitura + Aprovação de Despacho*: Roteamento do Manager para o Cursor Cloud Agent.
  2. *Recusa de Ação*: Cancelamento seguro solicitado pelo operador.
  3. *Queda e Retomada*: Simulação de queda de conexão SSE e reconexão com preservação de estado.
  4. *Teste XSS*: Verificação de neutralização de payloads maliciosos.
