# Integração — Interface de Chat do Painel (`painel-chat`)

> Branch B1 (`feat/painel-chat-ui`). Contratos de referência: `painel/contratos/06` (rotas e SSE), `07` (camadas, ferramentas, roteamento), `08` (segurança), `04` (packet) e `09` (identidade visual).

## 1. Visão Geral
A tela de chat (`/chat`) é o centro de controle e conversa do painel A2A da Sintetica. Permite ao operador humano interagir diretamente com o agente central (camada **Manager**, modelo `claude-sonnet-5-5` em esforço alto; o Opus 5.5 entra só pelo `consultar_opus` e no Distilla), acompanhar em tempo real as ferramentas e camadas mobilizadas, visualizar o roteamento para agentes especialistas e autorizar formalmente qualquer ação de escrita externa.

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
   - **Indicador de Camada**: Exibe a camada pensando (`scout` = Haiku low-effort, `worker` = Haiku medium-effort, `manager` = Sonnet high; o Opus aparece como `manager` com o modelo `claude-opus-5-5`) e se é uma delegação.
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

## 7. Voz: falar com o Vega e ouvir as respostas (D2, 2026-10-29)
Pedido do Gabriel: conversar com o Vega por voz no Chat e no Vega flutuante. **A API do Claude (Messages) não recebe áudio nem transcreve ou fala** (só texto, imagem e documento), então a voz é toda do navegador, com o Gemini gratuito de reserva. Regra do Gabriel: nada de comprar API ou crédito (a OpenAI está sem crédito; Whisper fora).

- **Microfone** (`components/voz/Voz.tsx` → `BotaoDoMicrofone`, no compositor do Chat e no campo do Vega flutuante): toque liga e o quadrado termina; segurar fala enquanto segura. Enquanto ouve: o Vega fica no estado `ouvindo` (magenta, halo no ritmo da voz), toca o som `ouvir` (e `ouvido` ao fechar), a faixa mostra a onda com o nível real do microfone e o texto aparece no campo.
- **Ao parar**: o texto vai direto ao Vega (padrão) ou fica no campo, pela preferência "Enviar ao parar de falar". O que já estava escrito fica antes do ditado.
- **Caminhos do ouvido** (`lib/use-ditado.ts`):
  1. `SpeechRecognition` pt-BR (Chrome, Edge, Chrome do Android). Texto ao vivo. No Android cada toque vale uma fala (o modo contínuo repete frases lá).
  2. Fora dele (Safari, iPhone, Firefox) ou se ele falhar por rede: `MediaRecorder` grava (até 2 min) e `POST /api/voz/transcrever` (corpo = áudio, `Content-Type: audio/*`) devolve `{ texto, modelo }`. A rota do Next (`lib/bff/transcrever.ts`) chama o Gemini com `GEMINI_API_KEY` (`gemini-flash-lite-latest`, ~2 s; se cheio, `gemini-flash-latest`). Sem chave 503, sem áudio 400, acima de 4 MB 413, falha dos dois modelos 502, sempre no envelope do contrato 06.
- **Ouvir** (`lib/voz.ts` → `falar`, `speechSynthesis`): botão "Ouvir" em cada resposta do Vega (vira "Parar"); botão "Voz" no compositor do Chat e no topo do Vega flutuante liga a leitura de toda resposta ao fim do turno (não lê se o Gabriel interrompeu a resposta ou trocou de conversa). O markdown vira fala limpa (código e links viram aviso curto) e sai em trechos de frase. Abrir o microfone cala o Vega.
- **Preferências** (página do Vega → Preferências → "A voz do Vega", `CartaoDaVoz`): voz pt-BR no `Seletor` (a melhor primeiro: neural masculina do Edge, depois Google), amostra no tom do contrato 10, velocidade, ler as respostas e enviar ao parar. Tudo no `localStorage` do aparelho.
- Testes: `tests/unit/voz.test.tsx` (fala, vozes, ditado no compositor com reconhecimento falso, transcrição com fallback de modelo).

## 8. Anexos e opções da API do Claude (2026-10-30)

Pedido do Gabriel: "no chat do VEGA não consigo enviar anexos, preciso de todas as opções possíveis da API do Claude".

- **Como anexar:** clipe, arrastar para a caixa ou colar (Ctrl+V de print), no Chat e no Vega flutuante. Até 20 arquivos por mensagem, 50 MB cada (limite do Storage no plano gratuito). Mensagem só com anexo vai como "Veja o anexo.".
- **Caminho do arquivo:** o navegador pede `POST /api/chat/anexos` (`{nome, tipo, tamanho}`) → a painel-api devolve `upload_url` (assinada) e `url` (pública) do bucket `anexos-vega` → o navegador sobe direto com PUT e mostra o progresso. A mensagem leva só `attachments: [{url, nome, tipo, tamanho}]`; a painel-api aceita apenas URLs desse bucket, grava cada anexo como bloco `{type:'attachment'}` no `content` e repassa ao agente.
- **O que o Claude recebe** (`services/agente/src/anexos.ts`): imagem jpeg/png/gif/webp → bloco `image` por URL; PDF → `document` por URL com citações; texto e código (md, csv, json, ts, py...) → `document` de texto com citações; qualquer outro (xlsx, docx, pptx, zip, áudio, heic...) → Files API (expira em 7 dias) + `container_upload`, e a execução de código liga sozinha para o Claude abrir com Python.
- **Opções** (rodapé do compositor, lembradas no navegador em `sintetica:vega:opcoes`; o Vega flutuante usa as mesmas): **Web** liga `web_search` e `web_fetch` (variantes de filtragem dinâmica); **Código** liga `code_execution` (com Web junto, as variantes básicas da web, para não haver dois ambientes de código); **esforço** Automático (conversa medium, plano high), Rápido, Normal, Profundo, Muito profundo e Máximo. Corpo: `options: {web?, codigo?, esforco?}`; o padrão não vai no corpo.
- **Conversa reaberta:** a mensagem mostra as imagens e os arquivos (link para abrir); o histórico que vai ao agente leva o anexo como `[anexo nome: url]`.
