# Serviço `painel-api`

API REST e streaming SSE do painel A2A da Sintetica em Rust (axum + sqlx).

## Arquivos e Conexões
- `src/main.rs` — Ponto de entrada do servidor HTTP/SSE na porta configurada.
- `src/bin/criar_usuario.rs` — CLI para criar o primeiro usuário do painel com senha argon2id no terminal.
- `src/lib.rs` — Reexportações, montagem de rotas e inicialização de contexto.
- `src/config.rs` — Carregamento estrito de configurações via variáveis de ambiente (contrato 08).
- `src/db.rs` — Pool de conexões PostgreSQL parametrizadas (sqlx) e rotina de healthcheck.
- `src/erro.rs` — Envelope canônico de erro do contrato 06 (`AppError` -> JSON com `code`, `message`, `request_id`).
- `src/auth/` — Autenticação de usuário (argon2id, cookie HttpOnly, rate limiting), tokens de agente (hash sha256 + escopos) e chave interna.
- `src/drive.rs` — Google Drive para o agente (F3): listar, buscar, ler texto, salvar texto, criar pasta, em cima de `crates/conector-drive`; mapeia erro do conector para o envelope; sem credencial, 503.
- `src/conexoes.rs` — Verificação de verdade de uma conexão (B9 T6b): token (GitHub, Supabase, Anthropic, Vercel, Fly), Drive pelo conector, GET na `base_url`; grava `ok`/`degraded`/`down`/`unknown` com o resultado.
- `src/acoes.rs` — Ferramentas `confirm` do agente do chat: argumentos, mapeamento ferramenta → comando (validado no schema do contrato 03) e o clique `approve`/`reject` (contrato 06).
- `src/audit.rs` — Gravação estruturada em `painel.audit_log`.
- `src/stream.rs` — Listener de notificações PostgreSQL (`LISTEN painel_changes`), broadcast e SSE com `Last-Event-ID`.
- `src/rotinas.rs` — Agendador das rotinas do Vega (C2): uma volta por minuto lê `painel.vega_routines`, abre uma conversa no Chat com nome e descrição da rotina e manda o pedido ao Vega; `rodar_agora` atende o botão da tela. `PAINEL_ROTINAS=off` desliga só o agendador.
- `src/receita.rs` — Receita Federal por código (BrasilAPI, grátis): ao gravar cliente com `cnpj` e a cada 10 minutos (até 20 clientes, só quem passou de 7 dias) guarda o resumo em `clients.metadata.receita` e preenche `legal_name` e `city` vazios; não troca o CNPJ. Ver `docs/integracoes/brasilapi.md`
- `src/sensor.rs` — Sensor do Drive (MET): antes da rotina com `sensor = 'drive'` (`clientes-diario`), lista de graça a pasta de cada cliente (raiz e subpastas de primeiro nível) e grava o índice em `painel.drive_arquivos` (`painel.drive_indexar`); `rotinas.rs` consulta `painel.rotina_precheck` e só abre a conversa se houver o que fazer (piso de 3 dias). Erro no sensor: a rotina roda do jeito antigo
- `src/spider.rs` — Spider (MET): agendador de 15 min que roda `painel.spider_ciclo` (consertos por código, casos, histórico) e abre UMA conversa "Spider: ..." do Vega (Sonnet, esforço médio, mesma BASE) para os casos que repetiram; `PAINEL_SPIDER=off` desliga. Rotas `/v1/painel/spider/*`: `teia`, `saude`, `casos`, `relatorio`, `consertar`, `ciclo`, `rituais`, `lotacao`, `despachar`
- `src/rotas/clientes.rs` — Clientes, CRM e rotinas (C2): `/v1/painel/clients`, `/clients/{slug}`, `/clients/{slug}/activities`, `/clients/{slug}/vega`, `/activities/{id}`, `/crm`, `/crm/deals`, `/crm/deals/{id}`, `/crm/deals/{id}/move`, `/crm/deals/{id}/vega`, `/routines`, `/routines/{slug}`, `/routines/{slug}/run`; e para o Vega `/v1/interno/clients`, `/clients/{slug}`, `/clients/activities`, `/crm`, `/crm/deals`, `/routines`. Erro de validação da função SQL vira 422; não encontrado, 404. As listas de clientes e do CRM (tela e Vega) aceitam `?city=` e `?tool=` (C2h).
- `src/rotas/edwin.rs` — Edwin: `/v1/painel/edwin` (lista, cria), `/edwin/{id}` (ver, PATCH), `/edwin/{id}/partes` e `/partes/ok` (gravação em partes no Storage), `/edwin/{id}/enviar` (ao Diretor), `/edwin/{id}/planejar`, `/edwin/{id}/executar`, `/edwin/blocos/{id}`; para o Vega `/v1/interno/edwin/{id}`, `/edwin/blocos`, `/edwin/etapa`. `acordar` roda a cada minuto no agendador das rotinas. Ver `docs/integracoes/edwin.md`.
- `src/rotas/propostas.rs` — área Proposta do CRM (C4): `/v1/painel/crm/deals/{id}/proposal` (GET, PATCH com `kind`, `fields`, `add_input`, `remove_input`) e `…/proposal/generate` (abre a conversa do Vega com os documentos anexados; se o turno acabar sem entrega, a versão vira erro); para o Vega `/v1/interno/crm/proposals/{id}` (versão com o contexto), `…/document` (`docx_base64` até 1,4 MB → .docx e Google Doc na subpasta "02" do cliente, versão pronta e atividade `proposal`) e `…/fail`. Funções SQL da migration `20261030261000`.
- `src/rotas/central.rs` — Central de Comando (2026-10-30): `GET /v1/painel/central?days=1..30` e `/v1/interno/central` repassam `painel.central_resumo` (camadas da frota, latência por Diretor, fila de comandos, custo e cache do Vega, rotinas, cotas, tarefas recorrentes e a série das últimas 24 h; embute `saude_varredura` e `spider_teia` quando existem no banco). Quem alimenta a série e os pulsos: `a2a central` (RPC `central_amostrar`, `central_pulso`). Teste: `tests/central.rs`.
- `src/rotas/whatsapp.rs` — WhatsApp dos sócios (C3): `/v1/painel/whatsapp/import` (fora do limite de 2 MB: até 60 MB), `/whatsapp/chats`, `/whatsapp/chats/{id}` (GET, PATCH, DELETE), `/whatsapp/chats/{id}/summary`, `/whatsapp/search`, `/whatsapp/metrics`, `/whatsapp/accounts`; para o Vega `/v1/interno/whatsapp/chats`, `/chats/{id}`, `/search`, `/metrics`, `/commercial`; ingestão ao vivo `/v1/ingest/whatsapp/{periskope|zombee|webhook}` (chave `WHATSAPP_INGEST_KEY` ou a interna). Parser, resumo e provedores em `src/whatsapp/`. Contrato: `docs/integracoes/painel-whatsapp.md`.
- `src/rotas/` — Rotas divididas por portas: saúde, interface (`/v1/painel/*`), agentes secundários (`/v1/agent/*`, `/v1/ingest/*`), interno (`/v1/interno/*`, `interno.rs`) e o clique do chat (`chat.rs`).
- `tests/` — testes de integração e o teste de costura com o agente (ver `tests/README.md`).
- `src/openapi.rs` — Especificação OpenAPI gerada via `utoipa`.
- `docker-compose.test.yml` — Ambiente PostgreSQL 16 local de testes com esquemas 01 e 01b aplicados (versão A3; os testes atuais usam as migrations reais de `supabase/migrations/`, ver `tests/README.md`).

## Invariantes
- Acesso ao banco exclusivamente parametrizado.
- Segredos nunca são logados nem retornados por endpoints.
- Agentes externos primários (Grok) acessam o Supabase diretamente via RPC (01b); a API escuta via SSE.
- Porta secundária da API delega para as mesmas funções SQL do contrato 01b.
- Todos os erros usam o envelope canônico do contrato 06 em PT-BR.
