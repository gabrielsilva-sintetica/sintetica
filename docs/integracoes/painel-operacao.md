# Integração — Telas de Operação do Painel A2A (B3)

Documentação de integração das quatro telas operacionais da Sintetica: **Colab**, **Continuidade**, **Conexões** e **Custos**.

---

## 1. Visão Geral e Papel
As telas de operação fornecem controle fino e visibilidade sobre as instâncias de computação, a persistência de contexto multi-agêntico, a saúde das ferramentas e o consumo financeiro da infraestrutura de IA.

Elas operam dentro da casca Next.js (`apps/painel`) sob proteção de sessão autenticada (`/(painel)/*`) e consomem a API Rust (`painel-api`) ou dados estruturados do Supabase (`painel.*`) via BFF.

---

## 2. Telas e Contratos de Dados

### 2.1. Google Colab (`/colab`)
- **Tabela / Recurso:** `painel.colab_jobs` (Contrato 01) e rotas `/v1/painel/colab/jobs` (Contrato 06).
- **Entidades e Campos:**
  - `session_name`: Identificador único da sessão/notebook remoto.
  - `runtime`: Tipo de acelerador (`cpu`, `gpu-t4`, `gpu-a100`).
  - `state`: Ciclo de vida (`queued`, `running`, `succeeded`, `failed`, `canceled`).
  - `cu_used`: Compute Units consumidas na sessão (com monitoramento do orçamento mensal).
  - `repo_log_path`: Caminho no Git para o log da execução em formato Markdown.
  - `artifacts`: Array de objetos com identificadores e URLs seguras para o Google Drive (`drive_url`).
- **Segurança:** Nunca trafega binários de modelos ou artefatos pesados na API; apenas metadados e referências externas autorizadas.

### 2.2. Continuidade (`/continuidade`)
- **Tabela / Recurso:** `painel.continuity_docs` (Contrato 01, 05) e rotas `/v1/painel/continuity`.
- **JSON Schemas:**
  - `a2a.continuity.v1` (`painel/contratos/05_continuidade.schema.json`): Espelho estruturado de MDs de sessão, execução e rituais.
  - `a2a.packet.v1` (`painel/contratos/04_task_packet.schema.json`): Unidade de despacho para agentes externos.
- **Funcionalidades:**
  - Busca textual e filtro por projeto (`project_slug`).
  - Visualização estruturada com seções: *Resumo*, *Próximo Ato Imediato*, *Concluído*, *Em Andamento*, *Não Feito (com motivo)*, *Riscos*, *Decisões*, *Arquivos-chave* e *Estado do Git*.
  - Comparador visual de diff entre versões consecutivas do documento.
  - Botão **"Retomar com outro agente"**: Invoca o gerador `createPacketFromContinuityDoc` e produz um Task Packet estritamente válido contra `a2a.packet.v1`, permitindo migração imediata de ferramentas (`claude_code`, `antigravity`, `gpt`, `cursor_cloud`, `colab`).

### 2.3. Conexões e MCPs (`/conexoes`)
- **Tabela / Recurso:** `painel.connections` (Contrato 01) e rotas `/v1/painel/connections`.
- **Categorias Suportadas:**
  - `api`: Provedores LLM e serviços (Anthropic Claude, Supabase, GitHub).
  - `mcp`: Servidores Model Context Protocol (Chrome DevTools, Local Filesystem).
  - `cli`: Motores de linha de comando (Grok Bot CLI, Colab Runner Bridge).
  - `webhook`: Endpoints de automação e implantação contínua (Fly.io).
- **Invariante de Segredos (Contrato 08 §1):**
  - **NUNCA exibir valores de segredos**. A interface exibe apenas o nome da variável no Vault (`secret_name`, ex.: `ANTHROPIC_API_KEY`) e o indicativo de presença no cofre (`has_vault_secret: true/false`).
- **Probe Manual:**
  - Ação "Verificar agora" com diálogo de confirmação em duas etapas (UX do tópico 35 de aprendizado frontend) para prevenir execuções acidentais.
  - Gravação do histórico de latência e código de status de resposta.

### 2.4. Custos e Telemetria de Cache (`/custos`)
- **Tabela / Recurso:** `painel.llm_usage` (Contrato 01) e rotas `/v1/painel/usage`.
- **Métricas Apuradas:**
  - Divisão por Camada Arquitetural: `scout` (Haiku), `worker` (Sonnet), `manager` (Opus).
  - Detalhamento por modelo de linguagem e contagem de requisições.
  - Telemetria de Cache Prompt: `cache_read_tokens` vs `input_tokens` e estimativa de economia em R$.
  - Tetos de Proteção: Gasto acumulado no mês vs limite mensal do workspace; consumo do dia vs teto seguro de conversa.
  - **Barra de vida do custo (configurável pelo Gabriel):** cartão no topo da tela com as três barras do Vega (`VegaLifeBar`). Ele liga ou desliga a barra, define o limite em US$ (por dia ou para o período mostrado) e a partir de quando ela aparece (sempre, 50%, 80% ou 100% do limite). O gasto é o total real do período (`/v1/painel/usage`). A preferência fica neste navegador (`features/custos/barra-de-vida.ts`); com o armazenamento bloqueado, a tela usa o padrão (desligada).
- **Acessibilidade Dataviz (WCAG AA):**
  - Gráfico em SVG customizado com tokens dark-mode da Sintetica (sem dependências volumosas de terceiros, preservando o orçamento de bundle ≤ 170 KB gz).
  - **Alternativa completa em tabela (`<table>`)**: Todas as métricas do gráfico estão simultaneamente acessíveis em formato tabular estruturado com cabeçalhos semânticos (`<th>`, `scope="col"`), legenda de leitores de tela (`<caption>`) e navegação por teclado.

---

## 3. Segurança e Auditoria
1. **Zero vazamento:** Nenhuma das telas operacionais expõe tokens, chaves de API ou segredos.
2. **Sanitização:** Logs do Colab e Markdown bruto são renderizados em caixas de texto com fontes monoespaçadas sem permitir injeção de HTML bruto (`dangerouslySetInnerHTML`).
3. **Isolamento de cliente:** Nenhum dado proprietário ou identificador de clientes externos da Sintetica está presente em fixtures ou dados mock.
