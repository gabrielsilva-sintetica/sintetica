# Variáveis de ambiente e chaves do painel (tabela viva)

```
Criada em:  2026-10-28 (branch A1, fundação)
Regra:      uma linha por variável. Aqui entram só NOMES, onde vive, quem lê e quando foi trocada. Valor nunca.
            Variável nova entra nesta tabela no mesmo tópico do código que a lê.
            Toda mudança de variável, migration, servidor ou DNS: linha em MUDANCAS_INFRA.md e commit + push na hora.
Fonte:      painel/contratos/08_seguranca_acesso_e_segredos.md, seção 3.
```

## Estados
`planejada` (nome reservado; nenhum código lê ainda) · `ativa` (algum código lê) · `obsoleta` (não apagar a linha; marcar).

## Variáveis do contrato de segurança
Estados atualizados no merge da onda A: `ativa` = algum código já lê (API, agente, BFF, CLI `a2a`); `planejada` = nenhum código lê ainda (deploy, Drive, CLI do Supabase). Quem criar código que lê uma variável muda o estado dela para `ativa` na própria seção (abaixo).

| Nome | Estado | Onde vive | Quem lê | Trocada em |
|---|---|---|---|---|
| `ANTHROPIC_API_KEY` | ativa | `.env.local` (desenvolvimento) · `fly secrets` (produção) | `services/agente` | chave `painel-dev`: trocar até 2026-11-20; `painel-prod` ainda não criada |
| `PAINEL_DATABASE_URL` | ativa | `fly secrets` (conexão direta ou pooler em modo sessão, por causa do `LISTEN`; ver `docs/integracoes/supabase.md`) | `painel-api` | — (banco `sintetica-painel` criado em 2026-10-28) |
| `PAINEL_INTERNAL_KEY` | ativa | `fly secrets` (API e agente, o mesmo valor nos dois) | `painel-api`, `services/agente` | — |
| `PAINEL_SESSION_SECRET` | ativa | `fly secrets` | `painel-api` | — |
| `PAINEL_API_URL` | ativa | env da Vercel (sensível) | rotas do Next.js (BFF) | — |
| `PAINEL_PROXY_KEY` | ativa | env da Vercel (sensível) | rotas do Next.js (BFF) | — |
| `SUPABASE_PROJECT_REF` | planejada | só na máquina de quem faz deploy | Supabase CLI (migrations) | — |
| `SUPABASE_ACCESS_TOKEN` | planejada | só na máquina de quem faz deploy | Supabase CLI (migrations) | — |
| `GOOGLE_DRIVE_CLIENT_ID` | planejada | `fly secrets` | `crates/conector-drive` | — |
| `GOOGLE_DRIVE_CLIENT_SECRET` | planejada | `fly secrets` | `crates/conector-drive` | — |
| `GOOGLE_DRIVE_REFRESH_TOKEN` | planejada | `fly secrets` | `crates/conector-drive` | — |
| `FLY_API_TOKEN` | planejada | cofre de quem faz deploy (e secret do GitHub Actions, se houver CI) | deploy | — |
| `A2A_SUPABASE_URL` | ativa | ambiente do computador do Grok Bot | CLI `a2a` | — |
| `A2A_SUPABASE_KEY` | ativa | ambiente do computador do Grok Bot (chave de serviço do projeto Supabase) | CLI `a2a` | — |
| `A2A_API_URL` | ativa | ambiente de agente **sem** chave de serviço (opcional; porta secundária da API) | CLI `a2a` | — |
| `A2A_AGENT_TOKEN` | ativa | ambiente de agente **sem** chave de serviço (opcional; um por agente) | CLI `a2a` | — |

Notas:
- `PAINEL_INTERNAL_KEY` é trocada nos dois lados (API e agente) juntos, senão o agente perde acesso às rotas internas. `PAINEL_PROXY_KEY` e a chave que a API espera do BFF seguem a mesma regra: trocar junto.
- **Grok Bot (decisão do Gabriel, 2026-10-28):** escreve e lê direto no Supabase com `A2A_SUPABASE_KEY`, por funções (RPC). O papel de serviço só tem permissão de executar essas funções, nenhuma nas tabelas. A chave vive só em variável de ambiente ou em arquivo local com permissão restrita (`~/.a2a/env`), nunca no kit, em MD ou em log; se o computador for comprometido, a chave é trocada no Supabase e a troca registrada. A chave da Anthropic, a do Fly e a da Vercel **não** vão para o Grok.
- `A2A_AGENT_TOKEN` (com `A2A_API_URL`) é a porta secundária, para agentes que não devem guardar a chave de serviço (VM do Colab, agentes em nuvem): um token por agente, escopo mínimo e validade; o valor aparece uma vez, na criação, e só o hash fica no banco.
- Nenhuma variável `NEXT_PUBLIC_*` pode carregar segredo ou URL interna.
- Segredos de integração do painel (Sim Studio, Cursor, Colab, Resend etc.) ficam no Cofre (Vault) do Supabase; `connections.secret_name` guarda só o nome. Não têm linha aqui: o inventário deles é a tabela `connections`.
- Registro das chaves da Anthropic: `a2a/api-claude/REGISTRO_DE_CHAVES.md`.

## Acréscimos por branch
Cada branch escreve **só na própria seção** (assim o merge não conflita). Mesmas colunas da tabela acima, mais "Para que serve". Se a branch ativa uma variável acima, registra aqui "passou a `ativa`".

### A2 — banco (`supabase/`)
Linhas do Supabase vindas da branch A2 (projeto `sintetica-painel`, São Paulo, criado em 2026-10-28). Valores só em `.env.local` de quem faz deploy (fora do Git).

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `SUPABASE_PROJECT_REF` | ativa | `.env.local` de quem faz deploy (identificador do projeto, não é segredo) | Supabase CLI (`link`, `db push`, `db query`, `config push`) | aponta a CLI para o projeto |
| `SUPABASE_DB_PASSWORD` | ativa | `.env.local` de quem faz deploy (senha do banco; a CLI lê este nome) | Supabase CLI (`link`, `db push`) | aplicar migrations |
| `SUPABASE_ACCESS_TOKEN` | planejada | só na máquina de quem faz deploy; hoje a CLI usa o login salvo no cofre do Windows | Supabase CLI | login da CLI em máquina sem cofre |
| `SUPABASE_ANON_KEY` | ativa | `.env.local` da A2 (chave pública `anon`; só o teste usa) | `supabase/tests/rest_remoto.sh` | provar que `anon` não lê o schema `painel` |
| `A2A_SUPABASE_URL` / `A2A_SUPABASE_KEY` | ativas no `.env.local` da A2; **planejadas** no computador do Grok | `.env.local` da A2 e, depois, o ambiente do computador do Grok Bot (a chave é a `service_role` do projeto; o Gabriel copia do painel do Supabase) | CLI `a2a`; `supabase/tests/rest_remoto.sh` | Grok escreve e lê por funções (RPC) |

- A chave de serviço só executa as funções do contrato `01b`; não tem permissão nas tabelas do `painel`. Se o computador do Grok for comprometido: trocar a chave no painel do Supabase, atualizar `A2A_SUPABASE_KEY` e registrar a troca em `a2a/api-claude/REGISTRO_DE_CHAVES.md`.
- O inventário completo (para que serve cada chave, onde obter e trocar) está em `docs/integracoes/supabase.md`, seção "Chaves e segredos". Hoje o Vault está vazio.

### A3 — API (`services/painel-api`, `crates/*`)
Variáveis lidas por `services/painel-api` (`src/config.rs`). As quatro do contrato 08 que ela lê passaram a `ativas` na tabela acima.

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `HOST` | ativa | env do serviço | `painel-api` | endereço de escuta (padrão `0.0.0.0`) |
| `PORT` | ativa | env do serviço | `painel-api` | porta de escuta (padrão 8080) |
| `DATABASE_URL` | ativa (apelido) | env do serviço; só como alternativa a `PAINEL_DATABASE_URL` (usada pelos testes de integração) | `painel-api` | em produção usar `PAINEL_DATABASE_URL` |
| `RUST_LOG` | ativa (opcional) | env do serviço | `painel-api` | nível de log (padrão `painel_api=info,tower_http=info`) |
| `AGENTE_URL` | ativa (opcional) | env do serviço (Fly: endereço interno do serviço do agente) | `painel-api` (chat) | endereço do serviço do agente (`POST {AGENTE_URL}/v1/chat/turn`), sem barra final. Sem ele o envio de mensagem responde 502 e o clique de `approve` não avisa o agente |
| `PAINEL_REPOS_PERMITIDOS` | ativa (opcional) | env do serviço | `painel-api` (`GET /v1/interno/repo-md`) | repositórios `dono/nome`, separados por vírgula, que o agente do chat pode ler (padrão `gabrielsilva-sintetica/sintetica`) |

- **Atenção (registrada no merge):** o código tem valores padrão para `PAINEL_SESSION_SECRET`, `PAINEL_INTERNAL_KEY` e `PAINEL_DATABASE_URL` quando a variável falta. Só serve para desenvolvimento; antes de qualquer deploy (C1) a API precisa **recusar subir** sem elas (ver relatório do merge da onda A).

### A4 — agente do chat (`services/agente`)
Variáveis lidas por `services/agente` (`src/config.ts`; molde em `services/agente/.env.example`). Também lê `ANTHROPIC_API_KEY`, `PAINEL_API_URL` e `PAINEL_INTERNAL_KEY` (tabela acima); o agente **recusa subir** sem elas.

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `AGENTE_PORT` | ativa | env do serviço (padrão 8081) | `services/agente` | porta do servidor de chat |
| `AGENTE_COST_CEILING_USD` | ativa | env do serviço (padrão 1.00) | `services/agente` | teto de custo por conversa, em US$ |
| `AGENTE_MAX_TOOL_ROUNDS` | ativa | env do serviço (padrão 12, máximo 12) | `services/agente` | voltas de ferramenta por mensagem |
| `AGENTE_CACHE_TTL` | ativa | env do serviço (`5m` ou `1h`; padrão `5m`) | `services/agente` | duração do cache de prompt |
| `AGENTE_BASE_FILE` | ativa | env do serviço (padrão `base/BASE.txt`) | `services/agente` | arquivo da BASE cacheável (gerado por `npm run base:build`) |
| `AGENTE_REPOS_PERMITIDOS` | ativa | env do serviço | `services/agente` | repositórios que o agente pode consultar |
| `AGENTE_LOG_LEVEL` | ativa | env do serviço (padrão `info`) | `services/agente` | nível de log |
| `AGENTE_ENV_FILE` | ativa (opcional) | env do shell | `services/agente` (`src/main.ts`) | caminho de um arquivo de ambiente local (desenvolvimento) |

### A5 a B3 — interface (`apps/painel`)
Variáveis lidas pelo BFF de `apps/painel` (só no servidor Next.js; nenhuma é `NEXT_PUBLIC_*`).

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `PAINEL_MOCK` | ativa (só desenvolvimento) | env do servidor Next.js | `apps/painel` | `1` liga o modo de demonstração com dados falsos, sem a API |
| `PAINEL_API_URL` / `PAINEL_PROXY_KEY` | ativas | env da Vercel (sensível) | `apps/painel` (rotas `app/api/**`) | endereço da API e chave enviada no cabeçalho `X-Painel-Proxy-Key` |

### A7, B4, B5 — agentes externos (`agentes/*`)
Variáveis lidas pelo CLI `a2a` (`agentes/grokbot/cli`). `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `A2A_API_URL` e `A2A_AGENT_TOKEN` estão na tabela acima (agora `ativas`).

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `A2A_AGENT_SLUG` | ativa | ambiente do agente ou `~/.a2a/env` (padrão `grok-bot-1`) | CLI `a2a` | identifica o agente que escreve |
| `A2A_CONFIG_DIR` | ativa (opcional) | ambiente do agente (padrão `~/.a2a`) | CLI `a2a` | pasta de configuração local |
| `A2A_OUTBOX_DIR` | ativa (opcional) | ambiente do agente (padrão `~/.a2a/outbox`) | CLI `a2a` | fila local de eventos quando o Supabase está fora |
| `A2A_STATE_PATH` | ativa (opcional) | ambiente do agente (padrão `~/.a2a/state.json`) | CLI `a2a` | estado local do CLI |
| `A2A_REPO_DIR` | ativa (opcional) | ambiente do agente (caminho do repositório; padrão: acha sozinho) | CLI `a2a` (`schema nova-migration`) | onde está `supabase/scripts/nova-migration.mjs` quando o CLI roda fora do repositório. É um caminho, não é segredo |

### B6 — Drive (`crates/conector-drive`)
_(sem acréscimos ainda)_

### C1 — deploy (`infra/`)
_(sem acréscimos ainda)_

## Configurações que não são variáveis
Contas, projetos e apps (nomes, sem credencial): ver `INFRAESTRUTURA.md`, seção 3.
