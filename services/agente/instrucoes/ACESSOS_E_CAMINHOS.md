# Acessos e caminhos (onde está cada coisa e como chegar nela)

> **Mapa das conexões:** o texto completo de como falar com cada serviço (env, cofre, checagem, se cair) está em `docs/ambiente/MAPA_DAS_CONEXOES.md` (na BASE). Este arquivo é o atalho.

> Aqui só **nomes**: os valores estão no ambiente da máquina onde você roda (`printenv NOME`). A cópia com os valores para o Gabriel fica no computador dele, fora do Git. Pelo terminal você pode usar qualquer um deles direto.

## 1. Variáveis de ambiente que você tem (no Fly)
| Nome | Para que serve | Como usar |
|---|---|---|
| `ANTHROPIC_API_KEY` | API do Claude (a sua própria) | já usada pelo serviço; `curl https://api.anthropic.com/v1/models -H "x-api-key: $ANTHROPIC_API_KEY" -H "anthropic-version: 2023-06-01"` |
| `PAINEL_DATABASE_URL` | Postgres do Supabase (pooler em modo sessão, SSL) | `psql "$PAINEL_DATABASE_URL" -c "select count(*) from painel.tasks"` |
| `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` | Supabase por funções RPC (mesma porta do Grok) | CLI `a2a` (ver seção 3) ou `curl "$A2A_SUPABASE_URL/rest/v1/rpc/<funcao>"` com `apikey` e `Authorization: Bearer` |
| `GITHUB_READ_TOKEN` (também `GITHUB_TOKEN`/`GH_TOKEN` no terminal) | GitHub da conta gabrielsilva-sintetica: ler e escrever em `sintetica` e `aprendizado-frontend` (não expira) | `git` já autenticado; API: `curl -H "Authorization: Bearer $GITHUB_TOKEN" https://api.github.com/repos/gabrielsilva-sintetica/sintetica` |
| `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`, `GOOGLE_DRIVE_ROOT_FOLDER_ID` | Google Drive (escopo total `drive`) | ferramentas do Drive; troca do refresh token por access token em `https://oauth2.googleapis.com/token` |
| `FLY_API_TOKEN` | deploy do backend (`flyctl`) | `flyctl deploy ...`, `flyctl logs -a sintetica-painel`, `flyctl status -a sintetica-painel` |
| `PAINEL_INTERNAL_KEY`, `PAINEL_SESSION_SECRET`, `PAINEL_PROXY_KEY` | chaves internas entre interface, API e você | você não precisa mexer; a interface usa a `PAINEL_PROXY_KEY` |
| `PAINEL_LOGIN_USER`, `PAINEL_LOGIN_SENHA` | login do painel (usuário `gabriel`) | para testar a interface em produção |
| `AGENTE_*` | seus limites e cache (`AGENTE_COST_CEILING_USD`, `AGENTE_CACHE_TTL`, ...) | tabela em `docs/ambiente/ENV_E_CHAVES.md` |
| `GEMINI_API_KEY` | Gemini API (Google AI Studio), nível gratuito: texto, imagem (`gemini-2.5-flash-image`), áudio | `curl -s -H "x-goog-api-key: $GEMINI_API_KEY" https://generativelanguage.googleapis.com/v1beta/models`; o que cada chave custa está em `docs/ambiente/CHAVES_DE_API_POR_SERVICO.md` (nunca compre crédito) |
| `CURSOR_API_KEY` | Cloud Agents do Cursor (API v1, `https://api.cursor.com`); a mesma chave está com os Grok Bots | consultar: `curl -s -H "Authorization: Bearer $CURSOR_API_KEY" https://api.cursor.com/v1/repositories`; disparar é com o bot da tarefa (método em `FROTA_DO_GROK.md`, seção 8; detalhes em `docs/integracoes/cursor.md`, seção 1b) |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | publicar a interface na Vercel | só existem se o Gabriel já criou o token; se faltar, diga isso |

## 2. Endereços e identificadores
- Painel (backend): `https://sintetica-painel.fly.dev` (`/healthz`, `/readyz`); app Fly `sintetica-painel`, região `gru`, organização `personal`.
- Interface: projeto Vercel `sintetica-painel`, time `sintetica-solutions` (ids em `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`).
- Supabase: projeto `sintetica-painel`, ref `kjybgnhplzzqtutsbcdw`, `https://kjybgnhplzzqtutsbcdw.supabase.co`.
- GitHub: `gabrielsilva-sintetica/sintetica` (monorepo do painel) e `gabrielsilva-sintetica/aprendizado-frontend` (front-end). Outros repositórios da conta existem (clientes e produtos): o painel é só da Sintetica, então para o painel use esses dois.
- Drive: pasta SINTETICA SOLUTIONS › painel-a2a (id em `GOOGLE_DRIVE_ROOT_FOLDER_ID`); a conta Google tem o Drive inteiro acessível pelo escopo.

## 3. O que o terminal tem
`git`, `node 24` e `npm`, `curl`, `jq`, `python3`, `rg` (ripgrep), `psql`, `flyctl`, e a CLI **`a2a`** (a mesma do Grok): `a2a projeto|demanda|tarefa listar|upsert`, `a2a colecao criar|listar`, `a2a registro gravar|consultar|apagar`, `a2a bucket criar|listar|enviar|baixar`, `a2a evento`, `a2a comandos`, `a2a ack`, `a2a packet ver|reivindicar|concluir|falhar`, `a2a continuidade enviar`. `/work` é a pasta persistente (clones de repositórios, arquivos de trabalho). Cada chamada do terminal é um shell novo: arquivos ficam, variáveis não.

## 4. Caminhos no computador do Gabriel (para comandos a agentes e ao Grok)
- Repositório do painel: `C:\dev\Sintetica`; worktrees das branches: `C:\dev\Sintetica-wt\<slug>`; front-end: `C:\dev\aprendizado_frontend`.
- WSL (Ubuntu): CLI `colab` autenticada; segredos do runner em `~/.config/a2a/colab.env`; runner em `agentes/colab/a2a-colab.sh`.
- Vercel (perfil da Sintetica): `C:\Users\Gabriel\.vercel-sintetica`. Valores de todas as chaves: `C:\dev\Sintetica\ACESSOS_E_CHAVES.local.md`.

## 5. Como chegar em cada integração
| Integração | Caminho |
|---|---|
| Supabase (dados) | ferramentas de coleção e de painel; `a2a`; `psql` |
| Supabase (arquivos) | `a2a bucket ...` |
| Repositório e front-end | ferramentas de repositório (ler); `git` no terminal (clonar, editar, empurrar) |
| Drive | ferramentas do Drive; `curl` na API do Drive com o token trocado |
| Outros agentes | Frota do Grok: `ver_frota`, `falar_com_agente`, `pedir_ao_bot_central` (Grok Machine, Task Giver, VEGA Chat, VEGA Retro), `ver_conversa_com_agente`, `avisar_painel` (método em `FROTA_DO_GROK.md`); ainda valem `despachar_packet`, `delegar_cursor`, `iniciar_job_colab`, `enviar_comando_agente`; Colab: `ver_jobs_colab` |
| Painel e infra | Fly: `flyctl`; Vercel: `vercel` com token; banco: `supabase db push` |
| Custos e conexões | ferramentas de uso e de conexões; tela Conexões (checagem e validade das chaves) |
