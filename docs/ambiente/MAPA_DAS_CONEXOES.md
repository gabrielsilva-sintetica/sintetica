# Mapa das conexões do painel A2A (fonte única e viva)

```
Criado em:  2026-11-01 (ordem do Gabriel: "nunca pode se perder o processo de como funcionam as conexões e o sistema do painel;
            todos os agentes nunca podem esquecer como falar com cada conexão criada")
Quem lê:    Vega (entra na BASE), Spider, Distilla, Edwin, Grok Bots e todo chat do Claude Code.
Regra:      só NOMES de variáveis e RÓTULOS do cofre; valor de segredo nunca. Valores: cofre `painel.acessos` (`a2a acesso ler <rótulo>`)
            e os `.env` das máquinas. Conexão nova (linha em `painel.connections` ou serviço novo) entra AQUI no mesmo tópico.
Teste:      `services/agente/test/mapa-das-conexoes.test.ts` falha se uma conexão do painel não tiver seção `### <slug>` neste arquivo.
Imprimir:   `a2a conexoes mapa [slug]` (lê este MD; `--lista` mostra só os slugs).
Detalhe:    `INFRAESTRUTURA.md` (contas), `ENV_E_CHAVES.md` (tabela de variáveis), `CHAVES_DE_API_POR_SERVICO.md` (custo), `docs/integracoes/*` (uma por serviço).
```

## 1. Como as peças se ligam

```
Gabriel / Bruno / Fernando (navegador, app Windows, APK)
        │ HTTPS
        ▼
Vercel  (projeto sintetica-painel, time Sintetica Solutions, raiz apps/painel; Next.js, BFF)
        │ PAINEL_API_URL + PAINEL_PROXY_KEY
        ▼
painel-api (Rust)  ◄── VPS Hostinger (Ubuntu 24.04, Traefik com HTTPS; a Vercel aponta para ela desde 30/10)   [Fly sintetica-painel = reserva e rotinas antigas]
   │   │  └─ AGENTE_URL ─► services/agente (TypeScript, API do Claude) = o VEGA (chat, flutuante, rotinas, Edwin)
   │   │                       ├─ conta NOVA da API (ANTHROPIC_API_KEY_VEGA): Vega + revisão do Spider (ANTHROPIC_API_KEY_SPIDER)
   │   │                       └─ conta ATUAL da API (ANTHROPIC_API_KEY): Distilla
   │   └─ SQL (PAINEL_DATABASE_URL, pooler em modo sessão por causa do LISTEN)
   ▼
Supabase (projeto sintetica-painel, ref kjybgnhplzzqtutsbcdw, São Paulo; schema painel, Vault, Storage) ◄── CENTRO DE TUDO
   ▲                         ▲                            ▲
   │ RPC (A2A_SUPABASE_*)    │ fila painel.vps_pedidos    │ porta secundária (A2A_API_URL + A2A_AGENT_TOKEN)
Grok Bots (CLI a2a)      executor-vps (VPS, claude -p      Colab (VM, WSL) e agentes em nuvem
 frota: Machine, Task      assinatura, 3 vagas) ─ tipos       (Wan 2.2, jobs pesados)
 Giver, Vega Chat/Retro,   leitura/plano/codigo/distilla/
 bots de tarefa            front(agy) e agente gpt ─► Oficina GPT (Chrome + CDP, executor-gpt)
        │                    Spider (VPS, 24 h): sondas, ronda, auditor, revisão diária
        └─ Cursor Cloud / Cursor CLI (repositório), Antigravity (agy), Codex, DeepSeek, ChatGPT, Gemini web
GitHub (gabrielsilva-sintetica/sintetica) recebe MDs, logs e código; Drive guarda arquivo pesado e as pastas de clientes.
```

Regra de fluxo (Gabriel): rotina, Spider, Edwin e bot vão à **fila da VPS** (`painel.vps_pedidos`); o Vega só é aberto por pessoa na tela. Redigir, montar, pesquisar, resumir e gerar peça vão para a frota (Task Giver → Diretor → Workers); o Vega decide e delega.

## 2. Como falar com qualquer conexão (receita geral)
1. **Dados do painel:** CLI `a2a` (`agentes/grokbot/cli/bin/a2a.js`; `a2a ajuda`), por RPC no Supabase (`A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`). Sem chave de serviço: porta secundária com `A2A_API_URL` + `A2A_AGENT_TOKEN`.
2. **Login, senha, 2FA, tutorial de qualquer serviço:** `a2a acesso listar` e `a2a acesso ler <rótulo>` (cofre `painel.acessos`, senha no Vault). **Leia antes de pedir ao Gabriel.** Grave o que descobrir com `a2a acesso gravar`.
3. **Checar se está de pé:** tela **Conexões** (`/conexoes`, botão de checagem) = `POST /v1/painel/connections/{slug}/check`; estados `ok`, `degraded`, `down`, `unknown`. Histórico: `painel.saude_checks`; o Spider faz sondas de 60 s.
4. **Reconectar:** o que cada seção abaixo diz em "Se cair". Chave nova vai pelo Grok Machine para todos os bots; nunca no Git.
5. **Nenhuma compra de API, crédito ou plano** (regra do Gabriel); só configurar e explicar.
6. **Conta nova (API, Worker de navegador, VM, assinatura):** seção **Contas** (`/contas`, só sócios): assistente "Adicionar conta"; o Gabriel cola a credencial no formulário (vai ao cofre `painel.acessos`) e o **Atlas** testa, registra em `painel.ai_accounts`, liga a conexão e `contas_ativas` e audita (`adicionar_conta` / `testar_conta`, `services/agente/src/atlas/contas.ts`). Catálogo: `painel.contas_catalogo`. Nunca digite a senha de ninguém; quem cola é o Gabriel.

## 3. Conexões da tabela `painel.connections` (tela Conexões)
Cada `### slug` abaixo é uma linha real da tabela; o teste confere. Campos: **O que é** · **Falar** · **Env** (nomes) · **Cofre** · **Checar** · **Quem usa** · **Se cair**.

### painel-api
- **O que é:** backend Rust (regras, fila, SSE, auditoria, rotas internas); processo irmão do agente. Hoje roda na VPS; o Fly `sintetica-painel` (gru) é a reserva.
- **Falar:** `https://sintetica-painel.fly.dev` (`/healthz`, `/readyz`); rotas `/v1/painel/*` (BFF com `PAINEL_PROXY_KEY`), `/v1/interno/*` (agente, `PAINEL_INTERNAL_KEY`), `/v1/ingest/whatsapp/*`. Contrato: `painel/contratos/06_api_rest_endpoints.md`; `docs/integracoes/painel-api.md`. Código `services/painel-api/`.
- **Env:** `PAINEL_DATABASE_URL`, `PAINEL_INTERNAL_KEY`, `PAINEL_SESSION_SECRET`, `AGENTE_URL`, `PAINEL_ROTINAS`, `PAINEL_SPIDER`, `GITHUB_READ_TOKEN`, `PORT`, `HOST`.
- **Cofre:** `painel-prod` (valores em `~/.sintetica/painel-prod.env`).
- **Checar:** conexão `painel-api` (GET `/readyz`, sem credencial); Spider sonda a cada 60 s.
- **Quem usa:** Vercel (BFF), agente, Spider, executor-vps, Grok Bots.
- **Se cair:** VPS: `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43`, `systemctl --user status painel-api`, reiniciar. Fly: `flyctl status|logs -a sintetica-painel`, `flyctl ssh console -a sintetica-painel`. Deploy do backend: `bash infra/deploy.sh`.

### anthropic
- **O que é:** API do Claude, **conta atual** (workspace Painel A2A): usada pelo **Distilla** (subagente de front-end). Cobrada por token.
- **Falar:** `https://api.anthropic.com/v1/models` (checagem); chamadas pelo SDK em `services/agente`. `docs/integracoes/agente.md`, `distilla.md`.
- **Env:** `ANTHROPIC_API_KEY` (fallback do Vega se `ANTHROPIC_API_KEY_VEGA` faltar).
- **Cofre:** rótulo da conta Anthropic Sintetica (`a2a acesso listar`); registro de chaves em `a2a/api-claude/REGISTRO_DE_CHAVES.md`.
- **Checar:** conexão `anthropic` (`GET /v1/models`).
- **Quem usa:** Distilla (BASE própria `DISTILLA_BASE.txt`).
- **Se cair:** 401/403 = chave recusada: criar chave no Console (Gabriel entra pelo navegador, o agente grava no env e no Fly/VPS). Cache da BASE por conta: `npm run cache:atualizar`.

### anthropic-vega
- **O que é:** API do Claude, **conta nova** (Fernando, workspace Default, chave `painel-vega`; US$ 100/mês): **Vega** (chat, flutuante, rotinas) e a revisão diária do Spider.
- **Falar:** `https://api.anthropic.com/v1/models`; cliente em `services/agente/src`. Prompt da BASE abaixo de 100 mil tokens, modelos por tarefa em `docs/memorias/2026-10-30--claude-code--cache-e-modelos-do-vega.md`. **Nenhum agente abre o Vega com modelo**; só pessoa na tela.
- **Env:** `ANTHROPIC_API_KEY_VEGA`, `ANTHROPIC_API_KEY_SPIDER` (Spider direto na API, sem passar pelo Vega), `AGENTE_CACHE_TTL` (1h), `AGENTE_COST_CEILING_USD`.
- **Cofre:** rótulo da conta Anthropic nova (Fernando).
- **Checar:** conexão `anthropic-vega`; tela Custos (`painel.llm_usage`).
- **Quem usa:** Vega, Edwin (leituras), Spider (revisão diária em `spider_execucoes`); **agentes gerenciados da Claude Platform** no chat (seletor "Quem responde": VEGA gerenciado `agent_015AKJPaYcXSVeANUCPDFxoC`, Edwin gerenciado `agent_019L6wSkvfvH79dvtJ2psdHL`, Distilla gerenciada (seção `distilla-gerenciada`); sessão por conversa com orçamento `AGENTE_GERENCIADO_TETO_USD`, código `services/agente/src/gerenciado/`).
- **Se cair:** trocar `ANTHROPIC_API_KEY_VEGA` na VPS (`~/.sintetica/painel-prod.env`) e no segredo do Fly; reiniciar `painel-agente`.

### claude-api-hermes
- **O que é:** API do Claude, **conta da HermesAI** (muitos créditos), registrada em 03/11/2026 como vaga **aguardando a chave** na seção **Contas** (`/contas`, label `claude-api-hermes`, `painel.ai_accounts`). Nenhum agente roda nela ainda: os agentes novos são uma proposta (`docs/integracoes/agentes-por-conta-de-api.md`), a decisão é do Gabriel.
- **Falar:** `https://api.anthropic.com/v1/models?limit=1` com `x-api-key` (a mesma prova que o Atlas e a checagem usam). Para pôr a chave: `/contas` → Adicionar conta → Claude API, nome `hermes` (ou o botão **Colar chave** no cartão da conta); ela vai ao cofre pela painel-api e **não** passa pelo Atlas, pelo Git nem pela conversa. O Atlas (`adicionar_conta` / `testar_conta`, MCP e `POST /rotinas/contas/adicionar`) lê o cofre, prova e registra.
- **Env:** `ANTHROPIC_API_KEY_HERMES` (só o nome; o valor está no cofre e, depois da decisão dos agentes, nos segredos do Fly e da VPS). `llm_usage.conta = 'hermes'` nas chamadas cobradas nela.
- **Cofre:** rótulo `claude-api-hermes` (serviço "Claude API (Anthropic)", conta HermesAI).
- **Checar:** conexão `claude-api-hermes` (tela Conexões): a painel-api usa a variável do próprio nome e, na falta, a chave do cofre (nunca a `ANTHROPIC_API_KEY` de outra conta); `unknown` enquanto não há chave. Seção **Contas** também mostra o teste do Atlas (botão Testar de novo).
- **Quem usa:** ninguém hoje. Tela Créditos mostra o gasto como "Conta HermesAI" quando houver.
- **Se cair:** chave recusada (401) deixa a conta em `pending_login`: gere outra no Console da HermesAI e cole de novo em `/contas`. Conta no limite vira `limit_reached`.

### atlas
- **O que é:** conexão da tela Conexões para o Atlas (camada 1), o servidor MCP no Fly `sintetica-atlas`: é por ele que o VEGA, o Edwin, o Spider e a Distilla gerenciados leem o painel, o repositório e a fila da VPS. Detalhe do serviço na seção `atlas-mcp` (§4). Desde 03/11/2026.
- **Falar:** `GET https://sintetica-atlas.fly.dev/healthz` (sem credencial) e `POST https://sintetica-atlas.fly.dev/mcp` (`Authorization: Bearer`, JSON-RPC `tools/list` e `tools/call`). Código `services/agente/src/atlas/`; o Atlas é publicado pela sessão `troca-atlas`.
- **Env:** `ATLAS_MCP_URL`, `ATLAS_MCP_TOKEN` em `~/.sintetica/painel-prod.env` (a painel-api da VPS faz a checagem); no Fly, `ATLAS_MCP_TOKEN` é o segredo do servidor.
- **Cofre:** `atlas-mcp` (`painel.acessos`); cofre `atlas-mcp` da Claude Platform (credencial `static_bearer`).
- **Checar:** conexão `atlas` na tela Conexões (`POST /v1/painel/connections/atlas/check`): `/healthz` e `tools/list` com o bearer, tempo de cada um, e confere que `pedir_ao_atlas` e `ver_pedido_na_vps` estão na lista; acima de 2 s por chamada fica `degraded` (a máquina do Fly dorme e acorda no pedido); 401 = `down`.
- **Quem usa:** os agentes gerenciados (conexão `claude-platform`), Spider (`/opt/spider`), Distilla gerenciada.
- **Se cair:** `flyctl status|machine start -a sintetica-atlas`, `flyctl logs -a sintetica-atlas`; 401 = bearer diferente entre o Fly, o cofre da plataforma e `painel.acessos` (trocar nos três); deploy: seção `atlas-mcp`.

### claude-platform
- **O que é:** a Claude Platform dos agentes gerenciados, conta do Fernando (chave `ANTHROPIC_API_KEY_VEGA`): VEGA `agent_015AKJPaYcXSVeANUCPDFxoC`, Edwin `agent_019L6wSkvfvH79dvtJ2psdHL`, Spider `agent_01LtDMmvSrJtzmg1h8JRvCmQ` e Distilla `agent_01V89zGggBXEEjXyki2dmMTb`, mais as skills, as memórias fixas, os ambientes e o cofre da credencial do Atlas. Ids e versões em `agentes/camadas-piloto/estado.json`.
- **Falar:** `https://api.anthropic.com/v1/agents` (cabeçalhos `x-api-key`, `anthropic-version: 2023-06-01`, `anthropic-beta: managed-agents-2026-04-01`), `/v1/vaults/<cofre>/credentials`, `/v1/skills`; scripts `agentes/camadas-piloto/setup*.mjs` (`--atualizar` gera versão nova) e `node scripts/camadas/atualizar-skills.mjs` (skills com MDs do repositório); código do chat `services/agente/src/gerenciado/`. Console no navegador do app, logado como Fernando (nunca sair dessa conta).
- **Env:** `ANTHROPIC_API_KEY_VEGA` (painel-api e agente, `~/.sintetica/painel-prod.env`), `PAINEL_CAMADAS_ESTADO` (caminho do `estado.json`; padrão `/srv/sintetica/sintetica/agentes/camadas-piloto/estado.json`), `AGENTE_GERENCIADO_TETO_USD`.
- **Cofre:** rótulo da conta Anthropic nova (Fernando); credencial do Atlas no cofre `atlas-mcp` da plataforma (`vlt_011Cgf5wDQq1LgvMZ1Gc8zhh`).
- **Checar:** conexão `claude-platform` na tela Conexões: lista os agentes com a chave da conta nova, confere VEGA, Edwin, Spider e Distilla na versão do `estado.json` (faltando ou arquivado = `down`; versão diferente ou skill presa a uma versão em vez de `latest` = `degraded`) e que a credencial do Atlas no cofre está ativa (não arquivada e com a URL do Atlas).
- **Quem usa:** chat do painel (seletor "Quem responde"), Spider gerenciado (`/opt/spider`), Edwin, Distilla.
- **Se cair:** 401/403 = chave da conta do Fernando recusada (trocar `ANTHROPIC_API_KEY_VEGA` na VPS e no Fly e reiniciar `painel-agente`); agente faltando = `node setup*.mjs` da pasta `~/camada2-piloto` na VPS; credencial do Atlas inativa = recriar com `setup-mcp.mjs` e conferir a conexão `atlas`.

### supabase
- **O que é:** banco central (Postgres, schema `painel`, funções RPC, Vault, Storage: buckets `evidencias-agentes`, `logs-agentes`, `artefatos-painel`, `continuidade-agentes`, `anexos-vega`, `galaxia-lod` etc.).
- **Falar:** `https://kjybgnhplzzqtutsbcdw.supabase.co/rest/v1/`; CLI `a2a` (RPC, `a2a bucket ...`, `a2a registro ...`); `psql "$PAINEL_DATABASE_URL"`; migrations `npx supabase@2.121.0 db push --db-url "<pooler>" --include-all` (pasta `supabase/migrations`). `docs/integracoes/supabase.md`, `supabase-guia-de-uso.md`.
- **Env:** `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` (service_role: só executa funções), `PAINEL_DATABASE_URL`, `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_ANON_KEY`.
- **Cofre:** conta Google Sintetica (login do dashboard Supabase); Vault guarda segredos de integração.
- **Checar:** conexão `supabase` (`GET /rest/v1/`); `a2a projeto listar` é o teste rápido de ponta a ponta.
- **Quem usa:** todos.
- **Se cair:** Supabase CLI `projects list`; se a chave foi trocada, atualizar `A2A_SUPABASE_KEY` em `~/.a2a/env`, Fly, VPS e Grok (via Grok Machine) e registrar em `a2a/api-claude/REGISTRO_DE_CHAVES.md`. Exit code 3 da CLI = Supabase fora, escrita vai para a fila local (`a2a fila ver|reenviar`).

### github
- **O que é:** repositório `gabrielsilva-sintetica/sintetica` (monorepo) e `aprendizado-frontend`; leitura de código pelo agente e logs do Colab no ramo `logs/colab`.
- **Falar:** `https://api.github.com/user` (checagem); `git`/`gh` no terminal. **`gh auth switch -u gabrielsilva-sintetica` antes de mexer** (IOCUS = `iocusapp`; Áurea = `gabrielsilva-aureacustodia`).
- **Env:** `GITHUB_READ_TOKEN` (somente leitura, painel-api), `GITHUB_TOKEN`/`GH_TOKEN` (terminal), `PAINEL_REPOS_PERMITIDOS`, `DISTILLA_GITHUB_TOKEN` (escrita; o painel-agente monta o repositório na sessão da Distilla gerenciada e do VEGA com ela no time, seção `distilla-gerenciada`).
- **Cofre:** `github_sintetica_recovery_codes` (Vault; 2FA); rótulo da conta GitHub Sintetica.
- **Checar:** conexão `github` (`GET /user`; grava `expires_at` do token).
- **Quem usa:** agente (`ler_md_repositorio`, `achar_no_repo`), executor-vps, Colab, todos os chats.
- **Se cair:** token expirado (aviso na tela Conexões e na faixa do topo): novo token fino, atualizar env/Fly/VPS.

### google-drive
- **O que é:** Drive da conta Google da Sintetica (escopo `drive`); pasta SINTETICA SOLUTIONS › painel-a2a, pastas de clientes, modelos de proposta, backup noturno da VPS (03:00).
- **Falar:** conector `crates/conector-drive`, rotas `/v1/interno/drive/*`; troca do refresh token em `https://oauth2.googleapis.com/token`; `docs/integracoes/drive.md`.
- **Env:** `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`, `GOOGLE_DRIVE_ROOT_FOLDER_ID`.
- **Cofre:** Google Sintetica; Google Cloud projeto `sintetica-painel-a2a` (OAuth em produção, sem logo).
- **Checar:** conexão `google-drive` (o conector lista a pasta padrão).
- **Quem usa:** agente, Edwin, propostas, backup, `a2a` (Drive por script).
- **Se cair:** refresh token revogado: refazer a autorização no navegador (arquivo `~/.sintetica/painel-drive-b6.env.local`) e atualizar env/Fly/VPS.

### vercel
- **O que é:** hospedagem da interface (Next.js). Time `sintetica-solutions`, projeto `sintetica-painel`, https://sintetica-painel-olive.vercel.app. Máquina Standard fixa, Ignored Build Step só na `main`, teto on-demand US$ 10.
- **Falar:** API `https://api.vercel.com/v2/user`; CLI **sempre** `--global-config C:\Users\Gabriel\.vercel-sintetica --scope sintetica-solutions` (o padrão e o conector global do Claude apontam para outro cliente: não usar). Publicar = push na `main`. `docs/integracoes/painel-web.md`.
- **Env:** `VERCEL_TOKEN` (também `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`), na Vercel: `PAINEL_API_URL`, `PAINEL_PROXY_KEY`, `GEMINI_API_KEY`.
- **Cofre:** Google Sintetica / time Vercel.
- **Checar:** conexão `vercel`; estado e log do deploy pela API com o token do projeto (build com ERRO trava todos os chats e o site fica no deploy antigo).
- **Quem usa:** todos que publicam.
- **Se cair:** ver log do build na API; corrigir e push; custo: `docs/memorias` "Custo de builds na Vercel".

### fly
- **O que é:** Fly.io, app `sintetica-painel` (organização `personal`, região `gru`); backend de reserva e rotinas antigas.
- **Falar:** GraphQL `https://api.fly.io` (checagem `{viewer}`); `flyctl status|logs|ssh console -a sintetica-painel`; `bash infra/deploy.sh`.
- **Env:** `FLY_API_TOKEN`.
- **Cofre:** Google Sintetica / Fly.
- **Checar:** conexão `fly`; Spider (check `fly-token-no-ambiente`).
- **Quem usa:** deploy, Spider.
- **Se cair:** `flyctl auth whoami`; novo token e atualizar `painel-prod.env`.

### cursor
- **O que é:** Cursor Cloud Agents (API v1) e Cursor CLI: código básico repetível por packet; leitura/alteração de repositório pelo Cloud (`a2a cursor ler|alterar`). Conta prioritária `cursor-2` (Sintetica); reserva `cursor-1`. Gasta o plano, não é chave de modelo.
- **Falar:** `https://api.cursor.com` (`/v1/repositories`, `/v1/me`); `a2a cursor ler|alterar --pedido "..."`, `a2a cursor resumo`; `agentes/cursor/`; `docs/integracoes/cursor.md`.
- **Env:** `CURSOR_API_KEY` (a mesma nos Grok Bots; **não** é a `XAI_API_KEY`), `CURSOR_API_KEY_SINTETICA`, `CURSOR_API_URL`, `CURSOR_AUTH_TOKEN`.
- **Cofre:** `cursor-2` / `cursor-1` (`a2a acesso ler`).
- **Checar:** conexão `cursor`; Spider (check `repo-pelo-cursor`).
- **Quem usa:** agente (`delegar_cursor`, `repo_pelo_cursor`), Grok Bots, Spider.
- **Se cair:** Cloud Agent exige Privacy Mode (trocado em 30/10); chave nova pelo navegador em grok.com/dashboard; uso: Overview da conta.

### cursor-sintetica
- **O que é:** conexão `api` da tela Conexões para a conta Cursor da Sintetica (`cursor-2`, a prioritária): confere que a chave da API do Cursor responde. **Regra do Gabriel (01/11): o Cloud Agent do Cursor não se cria nem se testa pela API; o uso é pela CLI.** Esta linha só diz se a chave vale.
- **Falar:** `https://api.cursor.com` (`/v1/me`), só para checar a chave; para trabalhar, use a CLI (conexão `cursor-cli`). `docs/integracoes/cursor.md`.
- **Env:** `CURSOR_API_KEY_SINTETICA` (nomes; valores no cofre e nos `.env`).
- **Cofre:** `cursor-2` (`a2a acesso ler --rotulo cursor-2`).
- **Checar:** botão da conexão na tela Conexões (`POST /v1/painel/connections/cursor-sintetica/check`).
- **Quem usa:** painel-api (checagem), `a2a`.
- **Se cair:** chave nova pelo navegador na conta cursor-2 e gravar no cofre e no `.env`; o uso da conta aparece no Overview do Cursor.

### cursor-cli
- **O que é:** a CLI `agent` do Cursor na VPS (conta `cursor-2`; reserva `cursor-1`, que tem limite semanal). É o caminho de leitura e plano de repositório do método do Gabriel (`processo/08`, `09` e `10`): leitura e plano em `--mode ask`, código com `--force`.
- **Falar:** pela fila da VPS: pedido em `painel.vps_pedidos` com `ref.tipo` = `cursor-leitura`, `cursor-plano` ou `cursor-codigo` (motor `cursor` do `executor-vps`, com queda para Claude Code se a CLI falhar); ferramenta `repo_pelo_cursor` do Vega. Na máquina: `agent -p --mode ask "<pedido>"`.
- **Env:** `CURSOR_API_KEY_SINTETICA` e `CURSOR_API_KEY` no `~/.sintetica/executor-vps.env` da VPS (nomes; valores nos arquivos e no cofre).
- **Cofre:** `cursor-2` e `cursor-1`.
- **Checar:** conexão `cursor-cli` na tela Conexões (lê o resultado do último pedido `cursor-*` da fila e, se metade ou mais dos pedidos das últimas 24 h falhou ou caiu para o Claude Code, fica `degraded`); ou um pedido `cursor-leitura` de teste.
- **Quem usa:** Vega (`repo_pelo_cursor`), Edwin, Distilla, Grok Bots, executor-vps.
- **Se cair:** conferir login da CLI na VPS (conta cursor-2); com limite na cursor-1, usar a cursor-2; a fila cai para Claude Code sozinha. Detalhe: `docs/memorias/2026-11-01--claude-code--cursor-cli-garantia.md`.

### colab
- **O que é:** VM do Colab (WSL do Gabriel + CLI `colab`) para trabalho pesado (Wan 2.2 na T4, jobs de GPU). Log no ramo `logs/colab`.
- **Falar:** `agentes/colab/a2a-colab.sh`, segredos do runner em `~/.config/a2a/colab.env` (WSL); `a2a colab job upsert|listar`; `colab sessions`. `docs/integracoes/colab.md`.
- **Env:** `A2A_COLAB_BIN`, `A2A_JOB_NAME`, `A2A_AGENT_TOKEN`/`A2A_API_URL` (porta secundária).
- **Cofre:** Google Sintetica (login no navegador do Colab).
- **Checar:** não há endereço HTTP: o estado vem dos jobs que o Grok reporta (`colab_jobs`); fica `unknown` sem job.
- **Quem usa:** Grok Bots, geração de vídeo grátis, agente (`ver_jobs_colab`, `iniciar_job_colab`).
- **Se cair:** religar a sessão no WSL (`colab sessions`), `gcloud auth login` se preciso.

### grok-bot
- **O que é:** frota do Grok (computador compartilhado): Grok Machine, Task Giver, VEGA Chat, VEGA Retro e bots de tarefa; operam os terminais e as contas web (DeepSeek, ChatGPT, Gemini, Claude web) como Workers.
- **Falar:** CLI `a2a` (`a2a frota`, `a2a falar --papel machine|task_giver|vega_chat|vega_retro`, `a2a bot registrar`, `a2a conversa`, `a2a avisos`); ferramentas do Vega `ver_frota`, `falar_com_agente`, `pedir_ao_bot_central`. Método: `agentes/grokbot/frota/00_METODO_DA_FROTA.md`; logins: `06_LOGINS_DA_MAQUINA.md`; `docs/integracoes/grokbot.md`.
- **Env:** `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `A2A_AGENT_SLUG`; webhook de cada bot em `~/.sintetica/grok-bots/webhooks/*.env`.
- **Cofre:** `grok-2` (prioritária, Sintetica, 4x de uso), `grok-1` (reserva), `deepseek-1`, `gpt-pessoal`, perfis do Chrome ("Sintetica", "Your Chrome", "Gabriel pessoal"). **Nunca janela anônima; nunca logout.**
- **Checar:** `a2a frota` (batimento dos bots); conexão `grok-bot` na tela Conexões: prova a credencial do Supabase **e** olha, nos bots centrais do grupo ativo (`painel.contas_ativas`), o último ack e os comandos pendentes (`painel.commands`): nenhum bot confirmando há mais de 6 h com comando parado há mais de 30 min = `down`; só alguns parados = `degraded`; o motivo vai na mensagem, junto com o estado do grupo inativo.
- **Quem usa:** Vega, Spider, Task Giver; todo trabalho de redigir/pesquisar/gerar.
- **Estado medido em 02/11 23:00:** sem comando confirmado desde 01/11 03:26; o ouvinte da fila (`grok-machine--ouvinte-da-fila`, `instalado: false`) mandou o último batimento em 01/11 03:43 com "Falha de rede ao conectar ao Supabase (peek_commands)". O webhook `webhook-ciclo-grok-machine` aceita (HTTP 200, run criado), mas nenhum ack chegou em 5 min. Causa (Gabriel, 03/11): a conta grok-1 ficou sem créditos (até 05/11); os bots vão para a conta secundária.
- **Se cair:** `a2a avisos`; acordar por webhook (`a2a ouvinte configurar --bot <slug>`); login só o Gabriel digita (2FA).

**As duas contas em uma linha:** as duas contas da API do Claude são conexões separadas e têm cache separado: Vega na nova, Distilla na atual. Edwin e o Spider auditor usam **Claude Code por assinatura na VPS** (custo 0), não API.

## 4. Serviços e programas de requisição (fora da tabela, mas reais)

### vps
- **O que é:** VPS Hostinger KVM 8 (8 vCPU, 31 GB, sem GPU), `sintetica@187.41.108.43`, Ubuntu 24.04. Hospeda painel-api, painel-agente, executor-vps, executor-gpt, Spider, Oficina GPT, máquina viva, Traefik (HTTPS), timers de eficiência e backup no Drive (03:00). Claude Code e Antigravity (`agy`) logados. Trabalho pesado e build rodam aqui, não no PC.
- **Falar:** `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43`; serviços de usuário (`systemctl --user status|restart <nome>`, `journalctl --user -u <nome>`). Repositório em `/srv/sintetica/sintetica`; `docs/integracoes/custo-da-api-e-vps.md`, `vps-catalogo-de-softwares.md`.
- **Env:** `~/.sintetica/painel-prod.env`, `~/.sintetica/executor-vps.env`.
- **Cofre:** chave SSH em `~/.ssh/sintetica_vps` (do PC do Gabriel); conta Hostinger no cofre.
- **Checar:** Spider (check `servicos-da-vps`), tela `/vps`, `a2a spider ciclo --sem-consertar`; página `/vms` (família VPS) e `painel.agents`: a VPS, cada serviço e cada timer têm uma linha com `metadata.unidade`, e o timer `batimento-da-vps` (2 min, `scripts/vps/`) atualiza o estado pelo systemd (serviço ativo = online, timer com a última execução boa = idle, falha = error).
- **Se cair:** painel Hostinger; serviços sobem no boot (`enable --now`).

### vps-pedidos (fila) e executor-vps
- **O que é:** fila `painel.vps_pedidos` (SKIP LOCKED, retomada por batimento) e `services/executor-vps` (Node, `claude -p` por assinatura, 3 vagas). Roteador por tipo: `leitura` haiku, `plano`/`codigo` sonnet, `distilla` opus, `front` agy/Gemini, `cursor-*` CLI do Cursor, `comando` (bash sem IA: ffmpeg, rclone, docker, psql, scripts); agente `gpt` vai à Oficina. Agentes: `edwin`, `distilla`, `spider`, `gpt` e `atlas` (o Atlas usa as ferramentas da VPS por aqui, 02/11). Cada conclusão grava em `llm_usage` o motor de verdade (`vps-claude-code:<tipo>`, `vps-cursor:<tipo>`, `vps-agy:front`, `vps-comando`, `vps-gpt:<tipo>`, conta assinatura) e o agente que pediu em `tool_names`.
- **Falar:** `POST /v1/interno/vps/pedir` (Bearer `PAINEL_INTERNAL_KEY`), tela `/vps`; ferramentas do agente `invocar_distilla`, `pedir_a_vps`; Edwin e Spider enfileiram aqui. `docs/memorias/fila-vps-e-executor.md`.
- **Env:** `EXECUTOR_AGENTES` (na VPS: `edwin,distilla,spider,atlas`; o executor-gpt usa `gpt`), `EXECUTOR_COMANDO_MIN` (teto do `comando`, padrão 10), `EXECUTOR_FERRAMENTAS_CODIGO`, `EXECUTOR_AGY_PERMISSAO`, `EXECUTOR_AGY_COMANDOS`, `PAINEL_API_URL`, `PAINEL_INTERNAL_KEY`.
- **Checar:** `journalctl --user -u executor-vps`; `select estado,count(*) from painel.vps_pedidos group by 1`.
- **Se cair:** `systemctl --user restart executor-vps executor-gpt`; pedido preso volta pelo batimento.

### atlas-mcp
- **O que é:** o Atlas (camada 1): o agente do painel (`services/agente`, mesmo laço, BASE e ferramentas do Vega), sempre Claude Haiku 5.5 em esforço alto, na conta do Fernando, servido por MCP no Fly `sintetica-atlas` (org `personal`, `gru`, máquina que dorme sem uso e acorda no pedido). Fala com a painel-api da VPS pela porta interna e abre uma conversa "Atlas: …" por pedido (`painel.conversa_de_teste` no Supabase). Usado pelo VEGA e pelo Edwin gerenciados (Claude Platform, conta do Fernando). Desde 02/11/2026.
- **Falar:** `POST https://sintetica-atlas.fly.dev/mcp` (Streamable HTTP, `Authorization: Bearer`), ferramentas `pedir_ao_atlas` e `ver_pedido_na_vps`; `GET /healthz` sem credencial. Código: `services/agente/src/atlas/`; contrato e testes: `agentes/camadas-piloto/README.md`. Deploy da raiz: `flyctl deploy --config infra/atlas/fly.toml --dockerfile infra/atlas/Dockerfile --remote-only --ha=false`.
- **Env:** no Fly: `ATLAS_MCP_TOKEN`, `ANTHROPIC_API_KEY_VEGA`, `ANTHROPIC_API_KEY` (Distilla), `PAINEL_API_URL` (`https://srv2113244.hstgr.cloud`, painel-api da VPS), `PAINEL_INTERNAL_KEY`, `PAINEL_DATABASE_URL` (pooler; `psql` do terminal), `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `GEMINI_API_KEY`, `CURSOR_API_KEY_SINTETICA`, `CURSOR_API_KEY`, `GITHUB_READ_TOKEN`; `[env]` em `infra/atlas/fly.toml`. Na VPS: `ATLAS_MCP_URL`, `ATLAS_MCP_TOKEN` em `~/.sintetica/painel-prod.env`.
- **Cofre:** `atlas-mcp` (`painel.acessos`); na Claude Platform, cofre `atlas-mcp` (`vlt_011Cgf5wDQq1LgvMZ1Gc8zhh`, credencial `static_bearer` ligada à URL).
- **Checar:** `curl https://sintetica-atlas.fly.dev/healthz`; `flyctl logs -a sintetica-atlas` (linha `pedir_ao_atlas` com custo e passos de cada pedido).
- **Retorno do grupo antigo (05/11):** a rotina de 5 min do Atlas (`retorno-do-grupo.ts`) atualiza os bots da conta que renovou (grok-1) com o programa e o fluxo novos, pede os webhooks ao Grok Machine e grava notificação URGENTE (`/notificacoes`) se sobrar passo manual; ensaio sem enviar: `POST /rotinas/retorno?seco=1&forcar=1&conta=grok-1` (bearer do MCP). Contrato: `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md` §4.
- **Se cair:** `flyctl status|machine start -a sintetica-atlas`; 401 = bearer diferente entre Fly e cofre da plataforma (trocar nos dois e em `painel.acessos`); erro ao abrir a conversa = conferir `A2A_SUPABASE_*`.

### distilla-gerenciada
- **O que é:** a Distilla como agente gerenciado da Claude Platform (conta do Fernando, desde 03/11/2026): Claude Sonnet 5.5 esforço alto, com o repositório `gabrielsilva-sintetica/sintetica` montado na sessão em `/workspace/sintetica` (git e push pelo proxy da plataforma), terminal e arquivos na sessão, web desligada, o Atlas por MCP para dado vivo, fila da VPS e Workers. No time do VEGA gerenciado (roster do multiagent). Build, testes, publicação e conferência na VPS por `scripts/distilla/` (fila, agente atlas, tipo comando).
- **Falar:** chat do painel, seletor "Quem responde" → Distilla gerenciada; ou pelo VEGA gerenciado (`send_to_agent`). Ids em `agentes/camadas-piloto/estado.json` (`distilla`, `distilla_versao`, `memoria_distilla`, `ambiente_front`); criação e versões novas: `node setup-distilla.mjs [--atualizar]` em `~/camada2-piloto` na VPS. Contrato e testes: `agentes/camadas-piloto/README.md`.
- **Env:** `ANTHROPIC_API_KEY_VEGA`, `DISTILLA_GITHUB_TOKEN` (em `~/.sintetica/painel-prod.env` da VPS; sem ele a sessão nasce sem o repositório e o log mostra `sessao_sem_repositorio`), `AGENTE_GERENCIADO_TETO_USD`, `ATLAS_MCP_URL`.
- **Cofre:** `distilla-github` (`painel.acessos`, o token do GitHub); credencial do Atlas no cofre `atlas-mcp` da plataforma.
- **Checar:** conversa de teste com a Distilla gerenciada no chat ("qual a primeira linha do CLAUDE.md do repositório montado?"); `journalctl --user -u painel-agente | grep sessao_gerenciada`; `painel.llm_usage` com `purpose = distilla-gerenciada`.
- **Quem usa:** pessoas no chat do painel e o VEGA gerenciado.
- **Se cair:** 401/403 no clone ou no push = token do GitHub expirado ou sem escrita: novo token, trocar em `~/.sintetica/painel-prod.env` e em `painel.acessos`, reiniciar `painel-agente`; 400 de host bloqueado = ambiente `camadas-front` sem `allow_mcp_servers`.

### oficina-gpt
- **O que é:** ChatGPT web num Chrome persistente da VPS (tela `:99`, CDP `127.0.0.1:9223`), tipos documento, edição, código, imagem (resolução original). Conta `gpt-pessoal` (Plus).
- **Falar:** pedido na fila com `agente: gpt` e `ref.tipo`; saída em `~/.sintetica/oficina-gpt/saidas/<id>/`; `services/oficina-gpt/bin/gpt.mjs estado`. `docs/integracoes/oficina-gpt.md`.
- **Env:** `OFICINA_GPT_CDP`, `OFICINA_GPT_PASTA`, `EXECUTOR_OFICINA_GPT_BIN`, `EXECUTOR_GPT_TIMEOUT_MIN`.
- **Cofre:** `gpt-pessoal` / `google-pessoal`.
- **Se cair:** `gpt-tela`, `gpt-chrome`, `gpt-vnc` (noVNC 127.0.0.1:6080 por túnel SSH para relogar); seletores por `aria-label` em pt-BR.

### spider
- **O que é:** auditor e capacidade 24 h na VPS (`/opt/spider`; `services/spider`): sondas 60 s, ronda 5 min, auditor 30 min, mapa `/spider`. Desde 03/11 acorda o **Spider gerenciado** (Claude Platform, conta do Fernando, Sonnet 5.5 baixo, conselheiro Opus): ronda dele a cada 240 min, achado novo da ronda de código e revisão diária 07:15, numa sessão por dia; ele lê e conserta pelo Atlas (MCP). Não é subagente de ninguém.
- **Falar:** `a2a spider casos|ciclo|rituais`; `services/spider/bin/spider.mjs`; checagens em `services/spider/checagens/`; `agentes/spider/TREINAMENTO.md`. Fly roda com `PAINEL_SPIDER=off`.
- **Env:** `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `PAINEL_INTERNAL_KEY`, `PAINEL_API_URL`, `PAINEL_DATABASE_URL`, `ANTHROPIC_API_KEY_SPIDER` (a mesma chave da conta do Fernando), `SPIDER_AUDITOR_MIN`, `SPIDER_GERENCIADO`, `SPIDER_GERENCIADO_ESTADO`, `SPIDER_GERENCIADO_MIN`, `SPIDER_GERENCIADO_ACHADO_MIN`, `SPIDER_GERENCIADO_TURNO_S`, `SPIDER_GERENCIADO_TETO_CENTAVOS`.
- **Checar:** `journalctl -u spider | grep "spider gerenciado"`; execuções em `painel.spider_execucoes` (tipo `gerenciado`), custo em `llm_usage` (conta `vega`, purpose `spider-gerenciado:*`); turno manual: `node /opt/spider/bin/spider.mjs gerenciado ronda`.
- **Se cair:** `sudo systemctl restart spider` (serviço do sistema, não do usuário); casos abertos em `painel.spider_casos`.

### maquina-viva
- **O que é:** ciclo de 20 min na VPS que cria as peças da galáxia (planetas, estações, terrenos) conforme aparecem projetos; usa a fila (Distilla) e a Oficina GPT. `services/maquina-viva/README.md`, `docs/integracoes/maquina-viva.md`.
- **Env:** `MAQUINA_BRIEF`, `MAQUINA_SECOES_RPC`, `MAQUINA_VARREDURA_CMD`, `MAQUINA_FAMILIAS`, `MAQUINA_REFAZER_ABAIXO_DE`.

### claude-code (assinatura)
- **O que é:** Claude Code por assinatura Max: chats do Gabriel (rodízio `claude-max-1`, `claude-max-2`, ...) e `claude -p` do executor na VPS. Sem chave de API.
- **Falar:** `claude`, `claude /status`, `a2a contas`, `a2a conta estado <label> <active|limit_reached|disabled>`, `a2a lotacao`.
- **Se cair:** limite de 5 h/semanal: trocar de conta (`claude /login`) e marcar `a2a conta estado`.

### antigravity
- **O que é:** Antigravity (`agy`), Gemini: front-end (tipo `front` da fila), gerador de imagem (cota diária; passou do limite, imagem vai pela Oficina GPT). Conta Google Sintetica.
- **Falar:** `agy --version`; fila com `tipo: front`.

### gemini
- **O que é:** Gemini API (AI Studio, nível gratuito; sem compra): transcrição de voz do Vega (`app/api/voz/transcrever`), rádio, upscaling pelo Gemini do navegador.
- **Env:** `GEMINI_API_KEY`, `GEMINI_RADIO_MODELOS`. **Checar:** `curl -s -H "x-goog-api-key: $GEMINI_API_KEY" https://generativelanguage.googleapis.com/v1beta/models`.

### catalogo-workers-e-vms
- **O que é:** catálogo (pesquisa de 03/11/2026) dos Workers e VMs gratuitos que ainda não estavam no painel (Kimi, Qwen, Z.ai, Dola, Le Chat, Perplexity, Copilot, Meta AI, NotebookLM, DeepWiki, Jina, Groq, OpenRouter, Cloudflare Workers AI, NVIDIA NIM, Kaggle, Lightning, Modal, Codespaces, Hugging Face). Cada um tem ficha em `painel.manual_de_bordo` e 2 a 3 vagas de conta em `painel.ai_accounts` (estado `pending_login`, sem credencial). Pesquisa, rodízio entre máquinas e passo a passo: `docs/integracoes/catalogo-workers-e-vms.md`.
- **Falar:** chat de navegador = Worker (`a2a worker upsert`); API = HTTP com chave do cofre (rótulo = label da vaga). Rastro de cada conta: `painel.conta_rastro_gravar` e `painel.contas_rastro_listar` (RPC, só `service_role`; recusa chave com cara de senha).
- **Cofre:** o rótulo de cada conta é o label da vaga (`kimi-1`, `kaggle-2`...); senha só no cofre. **Estado:** nenhuma conta criada ainda; nada foi chamado.
- **Checar:** `a2a manual` (fichas) e `painel.contas_rastro_listar('{}')` (etapa de cada conta). **Se cair:** o limite real está na tela de uso da própria conta; anote em `limite_visto`.

### openai-e-xai
- **O que é:** `OPENAI_API_KEY` (organização Personal, **sem crédito**: chamada de modelo falha) e `XAI_API_KEY` (não criada; a frota usa o Grok pelo app). Codex CLI usa o login do ChatGPT (`env -u OPENAI_API_KEY codex ...`).

### apis-de-midia
- **O que é:** fal (`FAL_KEY`), Runway (`RUNWAY_API_SECRET`), Higgsfield (API só Soul) e Recraft (`RECRAFT_API_TOKEN`); preços de 30/10/2026 em `docs/integracoes/apis-de-midia-compilado.md`, `recraft.md`, `geracao-de-midia.md`. Sem compra automática.

### whatsapp
- **O que é:** WhatsApp dos sócios no comercial: ingestão Periskope/Zombee em `POST https://sintetica-painel.fly.dev/v1/ingest/whatsapp/periskope`, importação, métricas. `docs/integracoes/painel-whatsapp.md`.
- **Env:** `WHATSAPP_INGEST_KEY`.

### brasilapi
- **O que é:** CNPJ → Receita por código (`https://brasilapi.com.br/api/cnpj/v1/<cnpj>`), sem chave, dentro de Clientes e CRM; espaçar consultas (429). `docs/integracoes/brasilapi.md`.

### apps (Windows e Android)
- **O que é:** programa Windows (Electron, `apps/desktop`; build pela VPS com `spider construir-app`) e APK (`apps/android`; timer da VPS). `docs/integracoes/app-desktop-e-mobile.md`, `app-android.md`.

## 5. Onde cada agente lembra disto
| Agente | Onde carrega o mapa |
|---|---|
| Vega | BASE (`services/agente/base/BASE.txt`, camada volátil; `npm run cache:atualizar`) |
| Distilla | `DISTILLA_BASE.txt` e `agentes/distilla/CLAUDE.md` (ponteiro) |
| Spider | `agentes/spider/TREINAMENTO.md` |
| Edwin, Grok Bots | leem o mapa pelo repositório (`a2a conexoes mapa`) |
| Chats do Claude Code | `CLAUDE.md` (ponteiro) e `processo/00_INDICE.md` |
