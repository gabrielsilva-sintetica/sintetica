# Estrutura A2A Veluna Orquestra — Test-Run Operacional

**Data da pesquisa:** 27 de outubro de 2026  
**Foco:** arquitetura Agent-to-Agent (A2A) para desenvolvimento e produção acelerada de clientes.  
**Princípio:** gastar token uma vez na absorção e raciocínio; gastar token de IDE só na execução recortada. Unidade de troca = Task Packet.

Este documento é o material de partida para o test-run. Ele consolida a proposta do usuário, pesquisa atualizada de limites/custos e instruções técnicas operacionais. Tudo está orientado à estrutura conectada. Informações soltas foram omitidas.

## 1. Confirmação da Proposta

Entendi a proposta. São duas camadas:

1. **Uso interno A2A para desenvolvimento** (foco agora): orquestrar agentes (Grok Bot, Cursor Cloud Agents, SIM Studio flows, Claude via MCP/API, Colab VMs) com Fly como painel sempre-on, Drive como armazém de mídias/dados não-fundacionais, Vercel como superfície publicável dos agentes.
2. **Uso futuro para clientes**: Fly rodando execuções de modelos LLM dentro de plataformas de clientes; Vercel expondo interfaces; SIM Studio como agentes estruturados; etc.

HostGator fica de fora do núcleo (só hospedagem/domínio de sites de clientes, conectado à Vercel).

A unidade de troca continua sendo o **Task Packet** (id, project, assignee, branch, ref_commit, touch, do_not_touch, invariants, acceptance, budget_hint, corpo dual). Sem acceptance não se despacha. Veluna Orquestra opera as IAs que editam o ZomBee; ZomBee opera grupo/WhatsApp/Sheets.

## 2. Conceito A2A (Agent-to-Agent)

A2A é a capacidade de um agente (ou fluxo) chamar outro agente/serviço de forma estruturada, com contexto mínimo, invariantes claras e aceitação verificável.

Na prática Veluna:

- **Orquestrador central** (Fly painel + Veluna Control MCP futuro): lista, claim, complete, fail de packets.
- **Agentes especializados**:
  - Grok Bot: computador persistente + browser logado + rotinas.
  - Cursor Cloud Agents / My Machines: worktrees isoladas, scrapes, edições de repo, devolvem commits.
  - SIM Studio: fluxos pré-treinados (Prompt-Lens, Finder, Veluna) com passos fixos, economia de tokens, expostos via MCP/API/webhook.
  - Colab: processamento pesado (GPU, mídia, bancos grandes).
  - Vercel: superfície web dos agentes + webhooks/MCP para ativação.
- **Armazém**: Drive (mídias, datasets esporádicos, índices em MD nos repos).
- **Regras**: uma frente por agente; conferidor primeiro; NF não encontrada = alerta; sem token em artefato; Quero ≠ oferta; etc.

Sucesso: outra IA executa um packet sem perguntar o que é Track n Field, Via Permuta, ZomBee, nem qual variável o Start do SIM Studio usa.

## 3. Componentes — Uso, Como Fazer, Conexões, Performance e Limites

### 3.1 Google Drive — Armazém de arquivos não-temporários de grande volume

**Papel:** mídias para análise/geração, bancos de dados esporádicos, toolkits de execução específica, índices de localização salvos em MDs dos repositórios. APIs/CLIs configuradas nos repos para ler/escrever.

**Como conectar (para agentes):**

- Preferir **rclone** (mais estável para headless e multi-cloud).
  - Setup headless: `rclone authorize "drive"` em máquina com browser → colar token.
  - Ou service account + domain-wide delegation / shared drive.
- Google Drive API oficial: OAuth2 ou service account. Quotas: 1.000.000 unidades/min por projeto, 325.000/min por usuário, 1 TB/dia por projeto (download). Upload: 750 GB/dia por usuário.
- CLI alternativas: gdrive (Go binary) ou MCP connectors remotos (melhor para agentes, retorna chunks).
- Nos repos: scripts curtos (Python/JS) ou rclone sync/mount. Índices em MD: `docs/drive-index.md` com paths, hashes, propósito.

**Performance e regras:**

- Throttle: `--tpslimit 8-10` no rclone. Evitar >2-3 arquivos/s.
- Upload diário 750 GB. Servidor-side copy tem limite mais apertado (~200-300 GB/dia).
- Máximo arquivo: 5 TB upload, 750 GB copy.
- Free: 15 GB total (Drive+Gmail+Photos). Google One: 100 GB ~$1.99/mês, 2 TB ~$9.99/mês, 5 TB ~$19.99/mês.
- Não colocar fundacionais de repo aqui. Não confiar em Drive mount em Colab Enterprise/local runtimes.

**Docs:**
- https://developers.google.com/workspace/drive/api/guides/limits
- https://rclone.org/drive/
- https://knowledge.workspace.google.com/admin/drive/storage-and-upload-limits-for-google-workspace

**Custo mínimo:** $0 (15 GB) ou ~$2/mês (100 GB).

### 3.2 Fly.io — Executor constante + Painel de Controle A2A

**Papel:** sempre-on. Primeira versão do painel de controle A2A: visualização de execuções, chat com Claude/Grok, envio de comandos a agentes, rituais de sessão, eficiência, regras de branch/worktree, status de VMs. Conexões de API/MCP/CLI entre sistemas.

**Como fazer (técnico):**

1. Conta Fly + `flyctl auth login`.
2. App: `fly apps create veluna-orquestra`.
3. Volume: `fly volumes create data --size 10 --region iad`.
4. Dockerfile simples (Node/Python + painel web + workers).
5. `fly.toml` com mounts, services, auto-start/stop se quiser, ou always-on.
6. Deploy: `fly deploy` ou Machines API.
7. Machines API (para orquestração programática):
   - Base: `https://api.machines.dev`
   - Auth: `Authorization: Bearer $(fly tokens deploy)`
   - Endpoints: criar/listar Machines, Volumes, etc.
   - Docs: https://docs.fly.io/machines/api/working-with-machines-api

**Painel A2A (v1):**

- Dashboard (web) com status de agentes (via webhooks, polling de APIs, ou MCP).
- Chat box que chama Claude API e Grok API (xAI).
- Envio de Task Packets (JSON) para SIM Studio, Cursor, Grok Bot (via outbox ou MCP).
- Logs de sessões, eficiência (tokens, tempo, success rate).
- Regras de execução e métodos de worktree salvos em volume ou Drive.

**Performance:**

- Smallest always-on: shared-cpu-1x 256 MB ≈ $2.19/mês (iad).
- Para painel + workers leves: shared-cpu-1x 1-2 GB ≈ $6.70–$12.70/mês.
- Volumes: $0.15/GB/mês (provisionado, mesmo parado).
- Egress: $0.02/GB (NA/EU).
- Sem free tier permanente (trial de 2h ou 7 dias).
- Reservations: 40% off em blocos anuais.

**Docs:**
- https://fly.io/docs/about/pricing
- https://docs.fly.io/machines/api/
- https://docs.fly.io/volumes/overview
- https://fly.io/learn/always-on-agent-hosting-cost/

**Custo mínimo realista para painel:** ~$7–15/mês (Machine + volume pequeno).

### 3.3 Grok Bot (xAI / Cursor) — Computador persistente + logins fixos + execução

**Papel:** conexões fixas de contas em navegador (agentes de browser). Programas instalados (Claude, Antigravity, etc.). Doc padrão de acessos/senhas para reconectar no início da sessão. O próprio Bot escreve código e monta arquivos enquanto os programas rodam. Um computador único por conta, compartilhado por todos os Bots.

**Como usar:**

- Incluído em X Subscription Premium ($30/mês) e acima (Super $100 = 15x, Ultra $200 = 50x). Também em Cursor Premium+ e legado SuperGrok elegível.
- Desktop app (macOS, Windows, Linux, iOS, Android).
- Computador: Firecracker microVM Linux persistente (US). Browser, filesystem (`/workspace`), terminal.
- Todos os Bots da conta compartilham arquivos, cookies, logins.
- Rotinas (schedule/event) continuam com o laptop fechado.
- Pode instalar pacotes, clonar repos, rodar Claude Code/CLI, etc.
- Conexão com outros agentes: via MCP, outbox de arquivos, ou delegação a Cursor Cloud Agents.

**Performance e regras:**

- Uso compartilhado no pool semanal de Grok/Cursor models (Grok 4.x + Composer).
- Super ($100) dá 15x o pool do Plus ($8).
- Não há isolamento forte por Bot (mesmo computador). Tratar secrets com cuidado.
- Bom para sessões longas de browser e rotinas. Para código isolado preferir Cursor Cloud Agents ou My Machines.

**Docs:**
- https://cursor.com/docs/grok-bot
- https://docs.x.ai/grok-bot/overview (ou equivalente)
- https://x.ai/pricing ou https://cursor.com/pricing

**Custo:** embutido no Super ($100/mês) ou Premium ($30/mês).

### 3.4 Cursor Cloud Agents + My Machines — Execuções de scripts, scrapes, worktrees, toolkits

**Papel:** scrapes e pesquisas de alto volume, modificações de repositórios na nuvem, construção de toolkits, edições de frontend, branches de agentes em worktrees isoladas que devolvem commits prontos para merge.

**Como fazer:**

- Cloud Agents: VMs isoladas gerenciadas pelo Cursor (repos clonados, deps, secrets).
- My Machines / Self-Hosted: worker na sua máquina (ou VM) com `agent worker start --name "devbox"`. Loop do agente na nuvem, tools (terminal, files, browser) na sua máquina. Sem portas inbound.
- CLI: `curl https://cursor.com/install -fsS | bash` → `agent login` → `agent worker start`.
- Planos: Premium ($30) já tem Cloud Agents. Super ($100) tem prioridade.

**Performance:**

- Múltiplos agentes em paralelo.
- Uso do pool semanal compartilhado com Grok.
- Third-party models (Claude etc.) no Premium+ saem de crédito prepaid (API list price).

**Docs:**
- https://cursor.com/docs/cloud-agent
- https://cursor.com/docs/cloud-agent/self-hosted-guides/my-machines
- https://cursor.com/pricing

**Custo:** embutido no plano Super/Premium. Cloud Agents cobram extra se ultrapassar (API pricing + spend limit).

### 3.5 Google Colab VMs — Processamento pesado (GPU/mídia/bancos)

**Papel:** mídia para treinamentos, benchmarking de sites/redes, bancos massivos. Conectável a qualquer caminho (Fly, Grok Bot, Cursor, SIM).

**Como conectar:**

- CLI oficial: `uv tool install google-colab-cli` ou `pip install google-colab-cli`.
- Auth: `gcloud auth application-default login` com scopes colaboratory ou OAuth2 do CLI.
- Comandos chave:
  - `colab new -s nome --gpu T4` (ou A100, L4, H100, G4, TPU)
  - `colab exec -s nome -f script.py`
  - `colab run --gpu T4 script.py` (provisiona, roda, libera)
  - `colab sessions`, `colab stop`, `colab console`, `colab ssh`, upload/download.
- No WSL (já validado): funciona. No Windows nativo não (termios).

**Limites (2026):**

- Free: GPU muito limitado (T4/L4 esporádico), sessão máx. 12h, interrompe se idle, sem background confiável.
- Pro / Google AI Pro: compute units. Ex.: ~200 CU/mês no AI Pro ≈ ~30h A100. Pro+ até 24h contínuas.
- Dinâmico: Google não publica cotas fixas. Idle timeout existe.
- CLI permite orquestração por agentes (Antigravity, Claude Code, etc.).

**Docs:**
- https://github.com/googlecolab/google-colab-cli
- https://research.google.com/colaboratory/faq.html
- https://developers.googleblog.com/introducing-the-google-colab-cli/

**Custo:** $0 free limitado; Pro ~$10/mês ou embutido em Google AI Pro (~$20).

### 3.6 SIM Studio — Agentes pré-treinados estruturados (Prompt-Lens, Finder, Veluna)

**Papel:** fluxos completos com passos fixos, economia de uso, foco. Interconectados via API/MCP/webhook. A plataforma Vercel ativa esses fluxos.

**Como conectar:**

- Cloud: https://sim.ai
- Deploy workflow: API (`POST /api/v2/workflows/{id}/execute`), Chat, MCP tool, webhook/schedule.
- MCP server próprio: Settings → MCP Servers → adicionar workflow como tool. URL `https://mcp.sim.ai/mcp` ou self-hosted.
- Clientes: Claude Desktop/Code, Cursor, Codex, etc. (OAuth ou API key).
- CLI: `sim` para gerenciar.
- BYOK: use suas chaves (Claude, Grok, etc.) para pagar só base + 1 crédito ($0.005) por run.
- Créditos: Free 1.000 one-time; Pro $25/usuário/mês (6.000 + 2.000/semana); Max $100 (25.000 + 4.000/semana).

**Performance:**

- Sync timeout: 5 min free, 50 min paid.
- Async: 90 min default (Enterprise até 7 dias).
- Concorrência: 10 free, 50 Pro, 200 Max.
- Ideal para agentes com muitos passos previsíveis (economia vs chat livre).

**Docs:**
- https://docs.sim.ai/
- https://docs.sim.ai/workflows/deployment
- https://docs.sim.ai/workflows/deployment/mcp
- https://www.sim.ai/pricing
- https://docs.sim.ai/mcp/overview

**Custo mínimo:** $0 (créditos one-time) ou $25/mês Pro.

### 3.7 Vercel — Superfície publicável dos agentes

**Papel:** sites/plataformas dos agentes (ex.: Veluna com Prompt-Lens + Finder embutidos). Ativa fluxos SIM via MCP/webhook. Conexões com terceirização de computação.

**Como fazer:**

- Deploy Next.js/React/etc. do repo.
- Hobby (free, non-commercial): 100 GB transfer, 1M requests, 4h Active CPU, 360 GB-hrs memory, 1M invocations, funções até 300s.
- Pro ($20/mês): mais recursos, comercial, $20 crédito de uso.
- Webhooks + MCP clients para chamar SIM Studio.
- Serverless functions para proxies leves de orquestração.

**Docs:**
- https://vercel.com/docs/pricing
- https://vercel.com/docs/plans/hobby

**Custo:** $0 Hobby (limites hard) ou $20/mês Pro.

### 3.8 HostGator (opcional, baixa prioridade)

**Papel atual:** hospedagem + domínio de alguns sites de clientes (conectado à Vercel).

**Limites típicos (shared):**
- Hatchling: 10 GB SSD, ~$3.75–$10.99/mês (promo/renovação).
- Unmetered bandwidth na prática (fair use).
- PHP, cPanel, SSL grátis.
- Não é executor de agentes nem GPU. Serve só para sites estáticos/WordPress de clientes.

**Recomendação:** manter para o que já faz. Não centralizar A2A nele.

## 4. Compêndio de Custos Mínimos (máxima eficiência)

| Serviço          | Plano mínimo útil     | Custo/mês | O que entrega |
|------------------|-----------------------|-----------|---------------|
| Google Drive    | Free / One 100GB     | $0 / ~$2 | 15–100 GB armazém |
| Fly.io          | shared-1x 1GB + vol  | ~$8–15   | Painel always-on |
| Grok Bot + Cursor Super | Super              | $100     | 15x pool + Bot computer + Cloud Agents |
| Colab           | Free / AI Pro        | $0 / ~$20| GPU esporádico / ~30h A100 |
| SIM Studio      | Free / Pro           | $0 / $25 | Créditos + fluxos MCP/API |
| Vercel          | Hobby / Pro          | $0 / $20 | Superfície web |
| HostGator       | Hatchling            | ~$4–11   | Sites clientes |

**Estimativa realista de base (Super + Fly + SIM Pro + Vercel Pro + Drive 100GB):** ~$150–180/mês.  
Com eficiência (BYOK no SIM, Colab free quando possível, Fly pequeno, Drive free): pode ficar mais baixo. Medir no test-run.

## 5. Regras de Execução sem Erros (para agentes)

1. **Task Packet obrigatório** para qualquer mudança de regra de negócio ou legado.
2. **Uma frente por agente.** Não misturar worktrees.
3. **Acceptance claro** antes de despachar.
4. **Sem token/secret em artefato** (MD, log, Drive index).
5. **Drive:** throttle, respeitar 750 GB/dia, índices em MD.
6. **Fly:** always-on só o necessário; volumes provisionados (não usage).
7. **Grok Bot:** um computador compartilhado — cuidado com logins e arquivos.
8. **Colab:** usar CLI no WSL/Linux; liberar sessão com `colab stop`; preferir `colab run` para jobs efêmeros.
9. **SIM:** deploy antes de expor MCP; BYOK quando possível; testar draft antes.
10. **Cursor:** Cloud Agents para isolamento; My Machines para estado local.
11. **Atualizações:** checar pricing/docs mensalmente (Fly, Cursor/xAI, Colab, SIM mudam).
12. **Idempotência:** pipelines devem ser reexecutáveis sem efeito colateral duplicado.
13. **Logs:** centralizar no painel Fly + Drive para auditoria.

## 6. Links de Documentação Essenciais

- Fly: https://fly.io/docs | https://docs.fly.io/machines/api/
- Grok Bot / Cursor: https://cursor.com/docs | https://cursor.com/pricing
- Colab CLI: https://github.com/googlecolab/google-colab-cli
- SIM Studio: https://docs.sim.ai | https://www.sim.ai/pricing
- Vercel: https://vercel.com/docs/pricing
- Google Drive API: https://developers.google.com/drive
- rclone: https://rclone.org/drive/
- xAI pricing: https://x.ai/pricing (ou docs.x.ai)

## 7. Próximos Passos para o Test-Run

1. Subir Machine Fly mínima com painel v0 (status + chat Claude/Grok).
2. Criar 1-2 fluxos SIM (Prompt-Lens simplificado + Finder) e expor via MCP.
3. Configurar rclone no Grok Bot computer e no WSL local.
4. Testar Colab CLI no WSL com um job de mídia pequeno.
5. Rodar um Cloud Agent do Cursor em um repo de teste e devolver worktree.
6. Conectar tudo no painel (webhooks/MCP) e medir tokens, tempo, custo real.
7. Documentar o primeiro Task Packet que atravessa ponta a ponta sem a outra IA pedir contexto.

Este MD é a base. Qualquer fato não verificado aqui vira ação no test-run. Atualizar o documento conforme os números reais aparecerem.
