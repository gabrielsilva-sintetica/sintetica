# Variáveis de ambiente e chaves do painel (tabela viva)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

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
| `PAINEL_ROTINAS` | opcional (não definida = ligado) | `fly secrets` ou env local | `painel-api` (agendador das rotinas do Vega; `off` desliga) | — |
| `PAINEL_API_URL` | ativa | env da Vercel (sensível) | rotas do Next.js (BFF) | — |
| `PAINEL_PROXY_KEY` | ativa | env da Vercel (sensível) | rotas do Next.js (BFF) | — |
| `GEMINI_API_KEY` | ativa (camada gratuita, criada pelo Gabriel em 2026-10-29) | `~/.sintetica/painel-prod.env` · env da Vercel (production e preview, criptografada; posta pela API da Vercel em 2026-10-29) | rota `app/api/voz/transcrever` (BFF): transcreve a voz do Gabriel para o Vega onde o navegador não reconhece fala | — (sem compra de crédito: regra do Gabriel, 2026-10-29) |
| `SUPABASE_PROJECT_REF` | planejada | só na máquina de quem faz deploy | Supabase CLI (migrations) | — |
| `SUPABASE_ACCESS_TOKEN` | planejada | só na máquina de quem faz deploy | Supabase CLI (migrations) | — |
| `GOOGLE_DRIVE_CLIENT_ID` | ativa (F3) | `.env.local` (dev) · `fly secrets` | `crates/conector-drive`, `painel-api` (rotas `/v1/interno/drive/*`, verificação de conexão) | — |
| `GOOGLE_DRIVE_CLIENT_SECRET` | ativa (F3) | `.env.local` (dev) · `fly secrets` | `crates/conector-drive`, `painel-api` | — |
| `GOOGLE_DRIVE_REFRESH_TOKEN` | ativa (F3) | `.env.local` (dev) · `fly secrets` | `crates/conector-drive`, `painel-api` | — |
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
- O inventário completo (para que serve cada chave, onde obter e trocar) está em `docs/integracoes/supabase.md`, seção "Chaves e segredos". Em 2026-10-29 o Vault guarda `github_sintetica_recovery_codes` (códigos de recuperação do 2FA do GitHub `gabrielsilva-sintetica`; cópia local em `~/.sintetica/`).

### A3 — API (`services/painel-api`, `crates/*`)
Variáveis lidas por `services/painel-api` (`src/config.rs`). As quatro do contrato 08 que ela lê passaram a `ativas` na tabela acima.

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `HOST` | ativa | env do serviço | `painel-api` | endereço de escuta (padrão `0.0.0.0`) |
| `PORT` | ativa | env do serviço | `painel-api` | porta de escuta (padrão 8080) |
| `DATABASE_URL` | ativa (apelido) | env do serviço; só como alternativa a `PAINEL_DATABASE_URL` (usada pelos testes de integração) | `painel-api` | em produção usar `PAINEL_DATABASE_URL` |
| `RUST_LOG` | ativa (opcional) | env do serviço | `painel-api` | nível de log (padrão `painel_api=info,tower_http=info`) |
| `AGENTE_URL` | ativa (opcional) | env do serviço (Fly: endereço interno do serviço do agente) | `painel-api` (chat) | endereço do serviço do agente (`POST {AGENTE_URL}/v1/chat/turn`), sem barra final. Sem ele o envio de mensagem responde 502 e o clique de `approve` não avisa o agente |
| `PAINEL_REPOS_PERMITIDOS` | ativa (padrão `*`) | env do serviço | `painel-api` (`/v1/interno/repo*`, `repo-md`) | repositórios `dono/nome` que o agente do chat pode ler. **`*` (padrão) = qualquer repositório que o token alcance, sem lista**; uma lista separada por vírgula volta a limitar. Sem filtro de caminho nem de segredo: qualquer arquivo, inclusive `.env`, é lido |
| `GITHUB_READ_TOKEN` | ativa (B10) | `.env.local` (dev) · `fly secrets` (produção) | `painel-api` (`/v1/interno/repo/*`) | token fino do GitHub **somente leitura** (Contents: read) no repositório permitido. Sem ele, o agente responde que a leitura do repositório está indisponível. Nunca é devolvido em resposta nem em erro. Em teste local usei, só por variável de ambiente do processo, o token `a2a-colab-logs` (escrita no mesmo repositório): trocar por um de leitura antes do deploy |
| `GITHUB_API_URL` | ativa (opcional, só testes) | env do processo de teste | `painel-api` (`/v1/interno/repo/*`) | base da API do GitHub (padrão `https://api.github.com`); os testes apontam para um servidor falso |
| `PAINEL_AUTOAPROVAR` | ativa (padrão `*`) | env do serviço (Fly) | `painel-api` (`POST /v1/interno/pending-actions`) | **piloto automático**: ferramentas de confirmação que a API aprova na hora, sem botão (`*` = todas, que é o padrão; `nenhum` volta a exigir o clique; ou nomes separados por vírgula). A auditoria registra o ator `policy` |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | ativa (opcional) | `.env.local` (dev) · `fly secrets` | `crates/conector-drive`, `painel-api` | **pasta padrão** onde criar coisas no Drive (`SINTETICA SOLUTIONS › painel-a2a`). **Não limita o acesso**: o Drive inteiro da conta é acessível (decisão do Gabriel, 2026-10-28). Sem ela, o padrão é a raiz do Meu Drive. Não é segredo |
| `GOOGLE_DRIVE_TOKEN_URL`, `GOOGLE_DRIVE_API_BASE_URL`, `GOOGLE_DRIVE_UPLOAD_BASE_URL` | ativas (opcionais, só testes) | env do processo de teste | `crates/conector-drive`, `painel-api` | trocam os endereços do Google por um servidor falso nos testes |
| `ANTHROPIC_API_URL`, `FLY_API_URL`, `VERCEL_API_URL`, `SUPABASE_URL` (ou `A2A_SUPABASE_URL`) | ativas (opcionais, só testes) | env do processo de teste | `painel-api` (`POST /v1/painel/connections/{slug}/check`) | endereços padrão da verificação de conexão quando a conexão não traz `base_url` HTTP. Padrões: `https://api.anthropic.com`, `https://api.fly.io`, `https://api.vercel.com`; o Supabase não tem padrão |
| `GH_TOKEN`, `GITHUB_TOKEN`, `VERCEL_TOKEN`, `FLY_API_TOKEN`, `A2A_SUPABASE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`, `ANTHROPIC_API_KEY` | ativas (opcionais, lidas só na verificação) | env do serviço (Fly) | `painel-api` (verificação de conexão) | a verificação de uma conexão procura primeiro a variável cujo **nome** está em `connections.secret_name`, depois estes nomes comuns do serviço (GitHub, Vercel, Fly, Supabase, Anthropic). O valor só é usado para provar o token; a mensagem do resultado cita o **nome** da variável. Sem credencial, a conexão fica `unknown` (ou `ok` com aviso se o endereço responde) |
| `CURSOR_API_KEY` | ativa (opcional) | `.env.local` na máquina do Grok · `fly secrets` | `agentes/cursor` (adaptador da API dos Cloud Agents) | chave da API do Cursor. Sem ela o adaptador usa o app do Cursor pelo Grok |
| `CURSOR_API_URL` | ativa (opcional, só testes) | env do processo de teste | `agentes/cursor` | endereço da API do Cursor (os testes apontam para um servidor falso) |
| `GITHUB_TOKEN` | ativa | `~/.config/a2a/colab.env` (WSL de quem dispara) · repassado à VM por arquivo temporário | `agentes/colab` (runner) | token fino do GitHub para o runner empurrar log e checkpoint ao ramo `logs/colab`. O runner não o repassa ao script do job |
| `A2A_COLAB_BIN`, `A2A_COLAB_STATE`, `A2A_PYTHON`, `A2A_HEARTBEAT_SECONDS`, `A2A_PUSH_SECONDS`, `A2A_REPORTER`, `A2A_ENV_FILE` | ativas (opcionais) | ambiente de quem dispara o job | `agentes/colab` | ajustes do wrapper e do runner (caminho da CLI `colab`, intervalos, quem reporta); os testes usam uma CLI falsa |
| `A2A_JOB_NAME`, `A2A_CONTENT_DIR`, `A2A_OUTPUT_DIR`, `A2A_CHECKPOINT_FILE`, `A2A_PROGRESS_FILE` | ativas (internas) | definidas pelo runner dentro da VM | scripts de job e receitas (`agentes/colab`) | pastas e arquivos que o runner entrega ao script do job |
| `AGENTE_RAIZ_REPO`, `AGENTE_LIVE_ENV_FILE` | ativas (opcionais) | ambiente de quem monta a base / roda o teste vivo | `services/agente` | raiz do repositório para `base:build` e arquivo de ambiente do teste vivo |

- **Atenção (registrada no merge):** o código tem valores padrão para `PAINEL_SESSION_SECRET`, `PAINEL_INTERNAL_KEY` e `PAINEL_DATABASE_URL` quando a variável falta. Só serve para desenvolvimento; antes de qualquer deploy (C1) a API precisa **recusar subir** sem elas (ver relatório do merge da onda A).

### A4 — agente do chat (`services/agente`)
Variáveis lidas por `services/agente` (`src/config.ts`; molde em `services/agente/.env.example`). Também lê `ANTHROPIC_API_KEY`, `PAINEL_API_URL` e `PAINEL_INTERNAL_KEY` (tabela acima); o agente **recusa subir** sem elas.

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `AGENTE_PORT` | ativa | env do serviço (padrão 8081) | `services/agente` | porta do servidor de chat |
| `AGENTE_COST_CEILING_USD` | ativa | env do serviço (**padrão 20**) | `services/agente` | teto de custo por conversa, em US$ |
| `AGENTE_GERENCIADO_TETO_USD` | ativa (padrão 1) | env do serviço | `services/agente/src/gerenciado` | orçamento de uma sessão do VEGA/Edwin gerenciado na Claude Platform, em US$ |
| `AGENTE_GERENCIADOS_ESTADO` | opcional | env do serviço | `services/agente/src/gerenciado` | caminho do `estado.json` com os ids dos agentes gerenciados (padrão `agentes/camadas-piloto/estado.json`) |
| `EXECUTOR_AGENTES` | ativa (VPS: `edwin,distilla,spider,atlas`) | `~/.sintetica/executor-vps.env` | `services/executor-vps` | agentes cujos pedidos o executor reivindica; `atlas` desde 02/11 (o Atlas usa as ferramentas da VPS pela fila) |
| `EXECUTOR_COMANDO_MIN` | opcional (padrão 10) | `~/.sintetica/executor-vps.env` | `services/executor-vps` | teto em minutos do tipo `comando` (bash sem IA) |
| `BATIMENTO_ENV` | opcional | timer `batimento-da-vps` | `scripts/vps/batimento-da-vps.sh` | arquivo com `PAINEL_DATABASE_URL` (padrão `~/.sintetica/vps-db-direta.env`) |
| `AGENTE_MAX_TOOL_ROUNDS` | ativa | env do serviço (**padrão 40, máximo 60**) | `services/agente` | voltas de ferramenta por mensagem |
| `AGENTE_CACHE_TTL` | ativa | env do serviço (`5m` ou `1h`; padrão `1h` desde 31/10) | `services/agente` | duração do cache de prompt |
| `AGENTE_BASE_FILE` | ativa | env do serviço (padrão `base/BASE.txt`) | `services/agente` | arquivo da BASE cacheável (gerado por `npm run base:build`) |
| `AGENTE_REPOS_PERMITIDOS` | ativa | env do serviço (**padrão `*`**) | `services/agente` | só escolhe o repositório padrão quando a chamada não diz qual; **não recusa** (quem limita, se houver lista, é a `painel-api` por `PAINEL_REPOS_PERMITIDOS`) |
| `AGENTE_LOG_LEVEL` | ativa | env do serviço (padrão `info`) | `services/agente` | nível de log |
| `AGENTE_ENV_FILE` | ativa (opcional) | env do shell | `services/agente` (`src/main.ts`) | caminho de um arquivo de ambiente local (desenvolvimento) |

### A5 a B3 — interface (`apps/painel`)
Variáveis lidas pelo BFF de `apps/painel` (só no servidor Next.js; nenhuma é `NEXT_PUBLIC_*`).

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `PAINEL_MOCK` | ativa (só desenvolvimento) | env do servidor Next.js | `apps/painel` | `1` liga o modo de demonstração com dados falsos, sem a API; toda resposta do BFF leva `X-Painel-Mock: 1`. Sem `PAINEL_API_URL` e sem esta chave, o BFF responde 503 (não inventa dado) |
| `PAINEL_API_URL` / `PAINEL_PROXY_KEY` | ativas | env da Vercel (sensível) | `apps/painel` (rotas `app/api/**`) | endereço da API e chave enviada no cabeçalho `X-Painel-Proxy-Key` |
| `NEXT_PUBLIC_PAINEL_DEMO` | ativa (só desenvolvimento; é uma chave liga/desliga, não um segredo) | env do build do Next.js | `apps/painel` (`lib/demo.ts`, `app/api/**`) | `1` liga os dados de demonstração e a faixa "dados de demonstração" em todas as telas |
| `NEXT_DIST_DIR` | ativa (opcional) | env do `next dev` | `apps/painel/next.config.ts` | pasta de saída do Next (os testes e2e usam `.next/e2e` para não pisar no `next build`) |
| `PAINEL_API_BIN`, `PAINEL_E2E_PORTA_BASE`, `PAINEL_E2E_SEM_NEXT`, `PAINEL_E2E_REBUILD`, `PAINEL_E2E_CHANNEL` | ativas (opcionais, só testes) | env do shell | `apps/painel/tests/e2e` | binário da API, porta inicial, pular o Next, forçar `cargo build`, navegador instalado (`msedge`/`chrome`). As chaves da pilha de teste são geradas na hora e nunca saem do ambiente dos processos |

### A7, B4, B5 — agentes externos (`agentes/*`)
Variáveis lidas pelo CLI `a2a` (`agentes/grokbot/cli`). `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `A2A_API_URL` e `A2A_AGENT_TOKEN` estão na tabela acima (agora `ativas`).

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `A2A_AGENT_SLUG` | ativa | ambiente do agente ou `~/.a2a/env` (padrão `grok-bot-1`) | CLI `a2a` | identifica o agente que escreve |
| `A2A_CONFIG_DIR` | ativa (opcional) | ambiente do agente (padrão `~/.a2a`) | CLI `a2a` | pasta de configuração local |
| `A2A_FRONTEND_GRAFO` | ativa (opcional, B12) | ambiente de quem importa (padrão `C:\dev\aprendizado_frontend\design\grafo.json`) | `agentes/frontend/importar_mapa_de_design.mjs` | caminho do mapa de design do front-end; não é segredo |
| `A2A_OUTBOX_DIR` | ativa (opcional) | ambiente do agente (padrão `~/.a2a/outbox`) | CLI `a2a` | fila local de eventos quando o Supabase está fora |
| `A2A_STATE_PATH` | ativa (opcional) | ambiente do agente (padrão `~/.a2a/state.json`) | CLI `a2a` | estado local do CLI |
| `A2A_REPO_DIR` | ativa (opcional) | ambiente do agente (caminho do repositório; padrão: acha sozinho) | CLI `a2a` (`schema nova-migration`) | onde está `supabase/scripts/nova-migration.mjs` quando o CLI roda fora do repositório. É um caminho, não é segredo |

### B6 — Drive (`crates/conector-drive`)
As variáveis `GOOGLE_DRIVE_*` estão nas tabelas acima. Desde a F3 (`feat/painel-agente-drive`) a `painel-api` também as lê, para as rotas `/v1/interno/drive/*` e para a verificação de conexão. Sem as três credenciais (`CLIENT_ID`, `CLIENT_SECRET`, `REFRESH_TOKEN`) as rotas do Drive respondem **503** (`service_unavailable`) com os nomes do que falta; nada derruba.

### C1 — deploy (`infra/`)
Valores só em `~/.sintetica/painel-prod.env` (computador do Gabriel) e nos segredos do Fly; cópia legível para o Gabriel em `C:\dev\Sintetica\ACESSOS_E_CHAVES.local.md` (fora do Git).

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `GITHUB_READ_TOKEN` | ativa | `fly secrets` | `painel-api`, terminal do agente (vira `GITHUB_TOKEN`/`GH_TOKEN`) | token OAuth do `gh` da conta gabrielsilva-sintetica: não expira; lê e escreve em `sintetica` e `aprendizado-frontend` |
| `FLY_API_TOKEN` | ativa | `fly secrets` + arquivo local | `flyctl` no terminal do agente; checagem da conexão `fly` | deploy do backend pelo próprio agente |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | ativas | arquivo local (`infra/deploy-web.sh`); o agente só os tem se forem copiados para o Fly | deploy da interface; checagem da conexão `vercel` | publicar a interface na Vercel |
| `PAINEL_LOGIN_USER`, `PAINEL_LOGIN_SENHA` | ativas | arquivo local | testes ponta a ponta | login do painel (usuário `gabriel`) |
| `PAINEL_SENHA` | ativa (só ao criar usuário) | ambiente do comando | `criar-usuario` | define a senha sem terminal interativo |
| `AGENTE_WORKDIR` | opcional (padrão `/work`) | env do serviço | ferramenta `terminal` | pasta persistente do terminal do agente |
| `AGENTE_CACHE_TTL` | ativa (`1h` no Fly) | `infra/fly.toml` | `services/agente` | cache de prompt de 1 hora para a BASE do Vega (cerca de 130 mil tokens) |
| `AGENTE_MAX_TOOL_ROUNDS` / `AGENTE_COST_CEILING_USD` | ativas (40 / 20 no Fly) | `infra/fly.toml` | `services/agente` | voltas de ferramenta por mensagem e teto de custo por conversa |
| `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` | ativas no Fly | `fly secrets` | CLI `a2a` dentro da máquina | o agente conversa com o Supabase pela mesma porta do Grok |

### D1 — frota do Grok e Cursor Cloud (2026-10-29)
| Nome | Onde | Para quê |
|---|---|---|
| `PAINEL_DATABASE_POOL_MODE` | Fly `sintetica-painel` (opcional) | `transacao` põe o pool da painel-api no pooler em modo transação (porta 6543); sem ela, modo sessão com até 6 conexões por instância. Em 31/10 o modo transação deu 500 (comandos preparados do sqlx): não usar até a painel-api trocar os comandos preparados |
| `CURSOR_API_KEY_SINTETICA` | `~/.sintetica/painel-prod.env`; Fly `sintetica-painel` (segredo); cofre `cursor-2` | Cloud Agents do Cursor pela conta do Grok da Sintetica (`cursor-2`, prioritária). `repo_pelo_cursor` usa esta primeiro e cai para `CURSOR_API_KEY` se ela faltar ou recusar |
| `CURSOR_API_KEY` | `~/.sintetica/painel-prod.env`; Fly `sintetica-painel` (segredo); `agentes/grokbot/.env.grok` e `.env.<slug>` da frota (fora do Git) | Cloud Agents do Cursor (API v1) e checagem da conexão `cursor` em Conexões. Chave `sintetica-painel-cloud-agents`, tipo Cursor, sem expiração |
| `CURSOR_AUTH_TOKEN` | máquina do Grok (ambiente do terminal, criada pelo `origin auth login` em 2026-10-30) | Sessão da CLI `origin` (Origin, codebase `sintetica`). Atrapalha o `agent` do Cursor: rodar com `env -u CURSOR_AUTH_TOKEN` |
| `CURSOR_API_URL` | opcional (padrão `https://api.cursor.com`) | base da API do Cursor |
| `GEMINI_API_KEY` | `~/.sintetica/painel-prod.env`; Fly (segredo, staged; `deploy.sh` importa); `.env` do Grok | Gemini API do Google AI Studio, nível gratuito (sem faturamento). Detalhes em `CHAVES_DE_API_POR_SERVICO.md` |
| `GEMINI_RADIO_MODELOS` / `GEMINI_RADIO_VOZ` / `GEMINI_API_URL` | opcionais no Fly (padrões no código: `gemini-3.5-flash-lite,gemini-3.5-flash`, `gemini-2.5-flash-preview-tts`, `https://generativelanguage.googleapis.com`) | rádio da galáxia (`painel-api`, `src/radio.rs`): modelos de texto e voz do nível gratuito; `GEMINI_API_URL` só muda nos testes. Contrato em `docs/integracoes/painel-radio.md` |
| `OPENAI_API_KEY` | `~/.sintetica/painel-prod.env`; Fly (segredo, staged; `deploy.sh` importa); `.env` do Grok | OpenAI API, pré-paga, **sem crédito**: só funciona quando o Gabriel adicionar crédito |
| `A2A_AGENT_SLUG` | `.env.<slug>` de cada Grok Bot | slug próprio de cada bot da frota: `grok-machine`, `grok-task-giver`, `grok-vega-chat`, `grok-vega-retro`; os bots de tarefa recebem o deles do Task Giver |

### B11 — geração de mídia (contrato 11)
Navegador primeiro (decisão do Gabriel, 2026-10-28): as rotas de API saem mais caras e com menos limite que a assinatura, então ficam só documentadas, sem script e sem chave.

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `OPENAI_API_KEY` | planejada (sem uso) | — | ninguém hoje | rota de API do GPT Image (`gpt-image-2.5-sunburst`), se um dia valer a pena |
| `XAI_API_KEY` | planejada (sem uso) | — | ninguém hoje | rota de API do Grok Imagine (`grok-imagine-image`, `grok-imagine-video`), para lote muito grande |
| `GEMINI_API_KEY` | planejada (sem uso no painel) | ambiente de quem roda o kit do front-end | `toolkits/geracao-de-imagens/gerar_imagem.py` | rota de API da Gemini; a rota usada é o Antigravity, sem chave |

### MET — executor da fila da VPS (`services/executor-vps`, 31/10/2026)
Valores em `~/.sintetica/executor-vps.env` da VPS (600, fora do Git). Só nomes aqui.

| Nome | Estado | Onde vive | Quem lê | Para que serve |
|---|---|---|---|---|
| `EXECUTOR_FERRAMENTAS_CODIGO` | ativa; ampliada em 31/10 ~02:40 pelo controle ("Sim, liberar" e "SEMPRE LIBERE" do Gabriel); backup do env anterior em `executor-vps.env.bak-0240` | env do executor na VPS | `executor-vps` (tipo `codigo`, `--allowedTools`) | ferramentas do `claude -p` nos pedidos de código: `Read,Grep,Glob,Edit,Write,Bash` (Bash inteiro desde ~02:50: a lista por binário não casava com `VAR=x bash ...` nem com caminho absoluto). (Em 05:52 UTC foi regravada por engano com a lista por binário e voltou a `Bash` inteiro às ~06:00 UTC, com o sim do Gabriel; o processo no ar nunca mudou.) |
| `PATH` (no env do executor) | ativa, 31/10 ~02:50 | env do executor na VPS | `executor-vps` | inclui `~/.cargo/bin` e `~/.local/bin`, que o serviço do systemd não tinha (`cargo: command not found`) |
| `ANTHROPIC_API_KEY_VEGA` | ativa desde 01/11/2026 | env da VPS (`~/.sintetica/painel-prod.env`) e segredo do Fly | `services/agente` (cliente do Vega: chat e flutuante) | chave da conta **nova** da API (Fernando, workspace Default, chave `painel-vega`, sem expiração); sem ela o Vega usa `ANTHROPIC_API_KEY`. A conta atual (`ANTHROPIC_API_KEY`) fica com a Distilla. Cada conta tem o seu cache de prompt e o seu renovador. Valor no cofre `painel.acessos` (rótulo `anthropic-api-nova-chave-vega`). |
| `ATLAS_MCP_TOKEN` | ativa desde 02/11/2026 | segredo do Fly `sintetica-atlas`, `~/.sintetica/painel-prod.env` na VPS, cofre `atlas-mcp` da Claude Platform | `services/agente/src/atlas` (bearer do `/mcp`) e `agentes/camadas-piloto/setup-mcp.mjs` | bearer do servidor MCP do Atlas. Valor no cofre `painel.acessos` (rótulo `atlas-mcp`). |
| `ATLAS_MCP_URL` | ativa desde 02/11/2026 | `~/.sintetica/painel-prod.env` na VPS | `agentes/camadas-piloto/setup-mcp.mjs` | `https://sintetica-atlas.fly.dev/mcp`; também em `agentes/camadas-piloto/estado.json` (`atlas_mcp_url`). |
| `AGENTE_EXIGE_CONTA_VEGA` | ativa (`1`) desde 01/11/2026 | `[env]` do `infra/fly.toml` | `services/agente` (boot) | trava opcional: sem `ANTHROPIC_API_KEY_VEGA`, ou com ela igual à `ANTHROPIC_API_KEY` (Distilla), o agente não sobe. Sem a variável, o comportamento antigo (conta única) continua. |
| `SPIDER_EXIGE_CONTA_VEGA` | ativa (`1`) desde 01/11/2026 | `/etc/spider/spider.env` na VPS | `services/spider` (boot e revisão diária) | mesma trava: exige `ANTHROPIC_API_KEY_SPIDER` (conta nova), diferente da Distilla, e a revisão diária nunca cai na conversa do Vega. |
| `EXECUTOR_AGY_PERMISSAO` | ativa (`always-proceed`), 31/10 ~02:40, liberada pelo Gabriel | env do executor na VPS | `executor-vps` (tipo `front`, `toolPermission` no `--settings` do agy) | modo de permissão do agy sem tela; vazio = padrão do agy (`request-review`, que nega a escrita do subagente de imagem) |
| `EXECUTOR_AGY_COMANDOS` | ativa (padrão no código) | env do executor ou padrão `git,ls,cat,node,npm,npx,python3` | `executor-vps` (tipo `front`) | binários que o agy roda sem tela (`command(<binário>)` em `permissions.allow`) |

## Configurações que não são variáveis
Contas, projetos e apps (nomes, sem credencial): ver `INFRAESTRUTURA.md`, seção 3.

### C3 — WhatsApp dos sócios (2026-10-30)
| Nome | Onde | Para quê |
|---|---|---|
| `WHATSAPP_INGEST_KEY` | `~/.sintetica/painel-prod.env` (gerada em 2026-10-30); Fly `sintetica-painel` (segredo; `deploy.sh` importa) | chave da ingestão ao vivo `POST /v1/ingest/whatsapp/{periskope,zombee,webhook}` (cabeçalho `x-painel-ingest-key`, `Authorization: Bearer` ou `?key=`). Sem custo. A Periskope em si é paga: contratar é decisão do Gabriel |
| `GEMINI_API_KEY` | (já existia) | também resume as conversas importadas e gera o embedding do resumo na memória (nível gratuito) |
