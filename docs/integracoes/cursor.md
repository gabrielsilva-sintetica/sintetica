# Integração Cursor — Sintetica A2A

> Documento de referência da integração com o **Cursor** para terceirização e delegação automatizada de código básico e estrutural, conforme os contratos `02`, `03`, `04`, `06` e `07 (§5)` da Sintetica.

---

## 1. Visão Geral e Papel na Arquitetura

O Cursor é o **agente de execução de código estrutural e de rotina** no ecossistema Sintetica A2A:
- **Papel:** Implementar endpoints CRUD, classes DTO/modelos, testes unitários de casos de borda, esqueletos de serviços e boilerplate.
- **Objetivo Estratégico:** Poupar cota e tempo de raciocínio de agentes analíticos de camadas superiores (Claude Code Sonnet/Opus, Google Antigravity).
- **Conta e Pool:** O Cursor compartilha a mesma conta X/xAI e pool semanal com o Grok Bot (`a2a/referencia/05`). O consumo é registrado via eventos `cursor_run`.

---

## 1b. Estado real da conta (conferido em 2026-10-29)
1. **Conta e painel.** Gabriel Silva, plano **Super**. O painel do Cursor agora é o mesmo do Grok: `grok.com/dashboard`, com Cloud Agents, API keys, Integrations, Usage e Billing. O Cursor faz parte da conta xAI.
2. **Chave.** `CURSOR_API_KEY`, nome `sintetica-painel-cloud-agents`, tipo **Cursor**, permissões todas, **sem expiração**, criada em API keys. O valor fica em `~/.sintetica/painel-prod.env`, no `.env.grok` (e nos `.env.<slug>` da frota) e nos segredos do Fly (`sintetica-painel`). A mesma tela cria a chave **Grok API** (`xai-…`, inferência dos modelos Grok), que é outra coisa.
3. **O que a chave faz (API v1, `https://api.cursor.com`, `Authorization: Bearer`).** Respondem 200:
   - `GET /v1/me` (dono da chave);
   - `GET /v1/models` (47 modelos: `default`/Auto, `grok-4.7`, `composer-2.5`, `claude-opus-5-5`, `claude-sonnet-5-5`, `gpt-5.6-*`, `gemini-*` e outros);
   - `GET /v1/repositories`;
   - `GET /v1/agents`.

   Respondem 403 com esta chave: a API v0 (`/v0/models`, `/v0/repositories`, que pede chave de serviço) e `/v1/secrets` (que pede chave pessoal ou de conta de serviço, não `grok_`).
4. **Repositórios e GitHub.** A integração do GitHub está ligada nas duas contas (`gabrielsilva-sintetica` e `gabrielsilva-aureacustodia`) e a chave vê 10 repositórios: `sintetica`, `iocus`, `k2con`, `veluna`, `veluna-plataforma`, `zombee-plataforma`, `maquina_de_vendas`, `aprendizado-frontend`, `AureaCustodiaMVP` (nas duas contas). **Não existe chave por repositório:** o Cloud Agent recebe a URL do repositório no `repos[].url` e o acesso vem da integração. Repositório novo entra quando o app do Cursor no GitHub tem acesso a ele.
5. **Como a máquina funciona.** Cada Cloud Agent sobe uma VM temporária do Cursor. Ela clona o repositório na `startingRef`, trabalha numa branch própria (`autoCreatePR` abre PR) e some no fim, como o Colab.
   - Continuar a conversa: `POST /v1/agents/{id}/runs`.
   - Parar: `.../runs/{runId}/cancel`.
   - Acompanhar: `GET /v1/agents/{id}/runs/{runId}` ou o `stream` (SSE).
   - **Environments** (Cloud Agents → Environments → "Create Cloud Environment"): uma configuração reutilizável por repositório, com dependências instaladas e snapshot, para a VM já nascer pronta.
   - **Self-hosted / Personal machines:** os agentes podem rodar numa máquina nossa (`agent worker start` no Cursor CLI). A máquina do Grok poderia ser essa máquina.
6. **Privacidade: resolvido em 2026-10-30.** A conta passou a **"Privacy Mode (no training)"** (OK do Gabriel; INFRA-T1-002). Antes, a tela mostrava "Share Data" e a API respondia "Privacy Mode (Legacy)".
   - Onde fica: `grok.com/dashboard` → menu da conta → Settings → Privacy → Edit. A troca pede para digitar "Privacy Mode".
   - Depois da troca, `POST /v1/agents` responde 201. O `GET /v1/environments` continua respondendo o erro antigo de "Legacy" (defeito do Cursor nesse endpoint; nada a fazer do nosso lado).
7. **Custo.** O plano Super tem uso semanal incluído; depois dele, a conta usa os créditos (US$ 27,32 em 29/10) e, com auto top-up, compra mais.
   - O **limite mensal de uso adicional** está "Not set" (Overview → Edit).
   - Sem limite, Cloud Agents em volume podem cobrar além do plano. Vale o Gabriel definir um teto.
8. **Origin (Early Beta), testado em 2026-10-30.** O Origin é o *git forge* do Cursor: hospeda repositórios, espelha do GitHub, tem PR e revisão no navegador (`cursor.com/codebase`, documentação em `cursor.com/docs/origin`). **Não é um executor de código**: quem trabalha continua sendo o agente (Cloud Agent ou CLI).
   - Ativado pelo bot "Testes da frota", pelo navegador e com o pedido do Gabriel. O codebase name é **`sintetica`**, definitivo durante o beta.
   - `sintetica/sintetica` é espelho do GitHub (o GitHub continua a fonte da verdade).
   - Endereços: `https://origin.cursor.com/sintetica/sintetica.git` e `git@origin.cursor.com:sintetica/sintetica.git`.
   - Login: CLI `origin` com `origin auth login` (navegador) ou token. O `git clone` HTTPS sem credential helper falha ("could not read Username"). Antes da ativação, o `git ls-remote` respondia 403.
   - Clone medido: **Origin 16,1 s contra GitHub 7,8 s** (o Origin foi mais lento).
   - O seletor de repositórios dos Cloud Agents só lista os do GitHub, e Cloud Agent no Origin não pôde ser testado por causa do incidente.
   - **Conclusão (revista com o Gabriel, 2026-10-30): o Origin vira uma frente, a de navegador para tarefas pontuais de repositório.**
     - A página de cada repositório (`cursor.com/codebase/sintetica/<repo>`) tem a barra "Ask Cursor to build, fix, explore": um agente já preso àquele repositório, sem clonar nada nem configurar máquina.
     - **Como abrir o chat (rodada 8, 30/10 à tarde):**
       - o botão "Ask Cursor" e o Ctrl+I saíram da página do repositório;
       - o chat agora sai do **"New Chat" da lateral do Origin**, que abre `cursor.com/agents` com `sintetica/main` já escolhido;
       - antes, pela manhã, o Gabriel tinha achado o botão escondido; se ele voltar, também serve.
     - Serve para limpeza de repositório, pesquisa no código, reorganização de pastas, merge e revisão de PR.
     - Quem opera é o bot de tarefa, pelo navegador logado no Cursor. O agente é registrado na frota com `--tipo cursor_cloud` e `--ref` = link do agente.
     - Não substitui o GitHub como fonte (o repositório no Origin é espelho, e o clone foi mais lento).
     - **Testado na rodada 8:** "Pastas raiz do repositório" (`bc-b092dde3…`) terminou em 35 s e listou as 15 pastas da raiz, sem branch nem PR. É um Cloud Agent, então segue o estado dos Cloud Agents em `status.x.ai`.

## 1c. Testes da frota (2026-10-30): como pôr um agente do Cursor para trabalhar
Tudo disparado por bot de tarefa criado pelo Task Giver (`painel-a2a-testes-frota`), com registro na frota e conferência pelo `git fetch` + worktree da branch do agente. MD: `docs/diario/execucoes/T1-testes-frota-cursor-vms--MD_EXECUCAO.md`.

| Caminho | Como | Resultado |
|---|---|---|
| A. API v1 | `POST /v1/agents` com `CURSOR_API_KEY` | durante o incidente (manhã de 30/10): agente criado, run em `ERROR` em ~15 s. **Rodada 8, sem incidente: funcionou**, "Teste frota rodada 8 API" `FINISHED` em 41 s, branch `cursor/teste-frota-rodada-8-api-1558` conferida, sem PR (`autoCreatePR: false`) |
| B. Navegador | o bot, logado no Cursor, abre `cursor.com/agents` e inicia o agente pela tela | durante o incidente: o mesmo `ERROR`. **Rodada 8: funcionou**, `FINISHED` em 58 s, branch `cursor/teste-frota-rodada8-navegador-a62b` conferida. **Pela tela, o Cloud Agent sempre abre PR para a main** (PR #2 na rodada 8 e PR #3 na rodada 9; a opção "Create PRs" saiu da tela): feche o PR depois de conferir a branch, ou use a API |
| C. CLI local | `env -u CURSOR_AUTH_TOKEN agent -p --force "<tarefa>"` numa worktree da máquina do Grok (CLI `agent 2026.10.22`, instalada pelo Grok Machine) | **funcionou**: branch `cursor/teste-frota-cli`, commit `5e9624c`, push feito pelo próprio agente, ~5 min 37 s; conferido por worktree |

- A falha de A e B pela manhã foi do Cursor: incidente oficial **"Cloud Agent Degradation"** em `status.x.ai`, de 29/10 à noite até a tarde de 30/10. O caminho de disparo não mudava nada. Sem incidente, os três funcionam.
- Regra para a frota:
  - **A (API) é o padrão**: dá id, estado e acompanhamento, e não abre PR sozinho.
  - **C (CLI local)** é o caminho quando `status.x.ai` mostrar incidente nos Cloud Agents: não depende deles. Roda na máquina do Grok, numa worktree por tarefa, e o agente faz push da branch.
  - B (navegador) é a reserva quando a API recusar autenticação (o `/v1/me` e o follow-up chegaram a responder 503 "Service token authorization is unavailable").
- Armadilha da CLI: depois do login do Origin, a máquina tem `CURSOR_AUTH_TOKEN`, que vale só para o Origin (`[permission_denied] This session token is scoped to Origin CLI usage`). Rode o `agent` com `env -u CURSOR_AUTH_TOKEN` para ele usar a `CURSOR_API_KEY`.
- A API v1 não aceita nome de branch: o Cursor cria `cursor/<nome>-<sufixo>`, e o nome vem no `git.branches` do run.
- Em todos, o trabalho volta pelo GitHub: o agente faz push numa branch `cursor/…`, e quem continua faz `git fetch origin` e abre uma worktree dessa branch.

## 2. As Duas Vias de Execução

Conforme as especificações de B5 e a pesquisa técnica na documentação oficial do Cursor, o sistema implementa uma arquitetura dual:

### Via A: Cloud Agents API & CLI Programático (Oficial)
- **Documentação Oficial:**
  - Base URL da API: `https://api.cursor.com/v1/agents`
  - Autenticação: `Authorization: Bearer <CURSOR_API_KEY>` ou Basic Auth (API Key como usuário, senha vazia).
  - Endpoint de criação: `POST /v1/agents` com payload contendo `prompt.text`, `repos` (url e `startingRef`), `autoCreatePR: true` e `workOnCurrentBranch: false`.
  - Acompanhamento: `GET /v1/agents/{id}/runs/{runId}` (estados: `CREATING`, `RUNNING`, `FINISHED`, `FAILED`) ou Server-Sent Events (SSE) em `GET /v1/agents/{id}/runs/{runId}/stream`.
  - CLI Oficial: binário `agent` / `cursor-agent` (`irm 'https://cursor.com/install?win32=true' | iex` ou curl no Linux/WSL), com suporte a modo não-interativo: `agent -p "<prompt>"`.
- **Status da Via A (2026-10-29): CONFIRMADA.** Chave criada e funcionando (seção 1b). Única pendência para disparar Cloud Agents: o modo de privacidade da conta (seção 1b, item 6).

### Via B: Cursor App Operado pelo Grok Bot (Presumida / Padrão Operacional)
- **Funcionamento:** O Cursor Desktop está instalado no computador cloud persistente do Grok Bot. O Grok Bot recebe o comando `delegate_cursor`, valida o packet, gera o prompt formatado em `agentes/cursor/tmp/`, alimenta a sessão do Cursor na worktree da branch isolada, acompanha a cada 5 minutos emitindo eventos `cursor_run`, e valida o aceite no encerramento.
- **Justificativa da Escolha da Via B:** Como o acesso à API programática de Cloud Agents depende da confirmação e provisionamento da chave pelo Gabriel, a Via B é a via padrão imediatamente operacional na infraestrutura existente do Grok Bot.

---

## 3. Variáveis de Ambiente (Env Table)

> Os valores ficam no cofre do painel (`painel.acessos`, `a2a acesso`) e nos `.env`; aqui vão os nomes das variáveis.

| Variável | Obrigatória | Onde Fica | Descrição |
|---|---|---|---|
| `CURSOR_API_KEY` | Opcional (Via A) | Supabase Vault / `connections` | Chave de API para chamadas na Cloud Agents API (`api.cursor.com`) |
| `CURSOR_API_URL` | Opcional (Via A) | `.env` / runtime | URL base da API do Cursor (padrão: `https://api.cursor.com`) |
| `CURSOR_AUTH_TOKEN` | Não usar no agente | máquina do Grok (criada pelo login do Origin) | Token de sessão do Origin; só vale para a CLI `origin`. Rodar o `agent` com `env -u CURSOR_AUTH_TOKEN` |
| `A2A_SUPABASE_URL` | Sim (Eventos) | Ambiente / `~/.a2a/env` | URL do projeto Supabase para ingestão de eventos |
| `A2A_SUPABASE_KEY` | Sim (Eventos) | Ambiente / `~/.a2a/env` | Chave de serviço autenticada do Supabase |

---

## 4. Branch e merge

- O Cursor trabalha em branch própria (`feat/...`, `fix/...` ou a `cursor/...` do Cloud Agent). O código entra na main pelo agente de merge (processo, B1 e B5).
- `touch`, `do_not_touch` e `acceptance` são opcionais: ajudam, nunca travam (decisão do Gabriel, 2026-10-28).

---

## 5. Mapeamento de Eventos e Comandos

```mermaid
sequenceDiagram
    participant Painel as Painel A2A
    participant Supabase as Supabase (RPC)
    participant Grok as Grok Bot / Dispatcher
    participant Cursor as Cursor (Cloud / App)
    participant Verifier as Verificador de Aceite

    Painel->>Supabase: Registra comando delegate_cursor
    Grok->>Supabase: Polling pull_commands
    Supabase-->>Grok: Retorna comando delegate_cursor
    Grok->>Grok: packet2cursor (validação estrita)
    Grok->>Supabase: Evento cursor_run (phase: started)
    Grok->>Cursor: Dispara execução (API ou App)
    loop A cada 5 minutos
        Grok->>Supabase: Evento cursor_run (phase: running)
    end
    Cursor-->>Grok: Código finalizado na branch
    Grok->>Verifier: Executa verificações de acceptance
    alt Aceite Aprovado
        Verifier-->>Grok: Sucesso (100% passou)
        Grok->>Supabase: Evento cursor_run (phase: ended, success)
        Grok->>Supabase: Evento packet_completed (com PR/commit e evidência)
    else Aceite Reprovado
        Verifier-->>Grok: Falha nos testes
        Grok->>Supabase: Evento cursor_run (phase: ended, failed)
        Grok->>Supabase: Evento packet_failed (com erro e logs)
    end
```

---

## 6. O Que Foi Confirmado vs. `[NÃO CONFIRMADO]`

- **Confirmado pela Documentação Oficial:**
  - Existência e endpoints da Cloud Agents API (`POST /v1/agents`, `GET /v1/agents/{id}/runs/{runId}`).
  - Formato do payload JSON (`prompt.text`, `repos[].startingRef`, `autoCreatePR`, `workOnCurrentBranch`).
  - Existência do Cursor CLI oficial (`agent` / `cursor-agent`) com flags para automação não-interativa.
- **`[NÃO CONFIRMADO]`:**
  - Qual o plano contratado exato da conta da Sintetica (Premium, Super ou Ultra) e se a geração de chaves de API para Cloud Agents está ativa no painel do Cursor da empresa.
  - Taxa limite de requisições por minuto (rate limits absolutos) na Cloud Agents API.

---

## 7. Repositório pelo Cloud Cursor e pelo Origin (regra do Gabriel, 31/10/2026)
- **Palavras dele:** "TUDO isso daqui pra frente será através do Cloud Cursor e do Origin, SEMPRE que possível ... Cloud Cursor quando quiser por CLI (que é o mais ideal acima de tudo para os agentes do painel), Origin quando estiver num fluxo natural de navegador." Texto inteiro em `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` e `processo/05` (L8).
- **No painel (Vega, Distilla, Edwin):** `repo_pelo_cursor` e `ver_agente_cursor`. Ordem: agente livre da cursor-2 no worker da VPS (follow-up, pelo plano); sem nenhum livre, Cloud Agent novo pela API (cursor-2 e depois cursor-1). Comparativo em §7b (`services/agente/src/tools/cursor.ts`, no núcleo de ferramentas).
  - modo `ler` (padrão): o Cloud Agent recebe "SOMENTE LEITURA" na frente do pedido, lê na VM do Cursor e devolve só a resposta (`result` do run). A ferramenta espera até 150 s; o que passar disso se lê com `ver_agente_cursor`.
  - modo `alterar`: trabalha numa branch `cursor/…` com commit e push, `autoCreatePR: false`.
  - Medido em 31/10 (cursor-1): "Leitura: pastas de services" `FINISHED` em 16,5 s; pela ferramenta dentro do Fly, 21 s.
  - **Armadilha (31/10):** a VM nasce do snapshot do ambiente do Cursor e pode estar atrás do GitHub (o agente leu a main antiga e disse que o L8 não existia). Por isso a ferramenta começa todo pedido com `git fetch origin <ref> && git checkout --detach FETCH_HEAD` (ler) ou `git reset --hard FETCH_HEAD` (alterar); com isso leu `df1280a7`, a main do momento, em 26 s. Na frota, ponha a mesma linha no começo do pedido.
- **Contas, na ordem:** `cursor-2` (conta do Grok da Sintetica Solutions, 4x, prioritária; `CURSOR_API_KEY_SINTETICA`) e `cursor-1` (SuperGrok do Gabriel, reserva; `CURSOR_API_KEY`). A ferramenta passa sozinha para a próxima quando a anterior não tem chave ou responde 400 (Privacy Mode Legacy), 401, 402, 403, 429 ou 5xx; a resposta traz `conta` e, se houve, `recusas`.
- **Conta cursor-2 (31/10, à noite):** chave `sintetica-painel-cloud-agents-2` criada pelo navegador do app (grok.com/dashboard → API keys → Create API key → tipo Cursor, "Never expires", "All permissions"); `/v1/me` confirma gabrielsilva@sinteticasolutions.com.br. Salva em `~/.sintetica/painel-prod.env` (PC e VPS), segredos do Fly (`Deployed`), cofre `cursor-2` (senha no Vault) e nos `.env` da frota (`agentes/grokbot/.env.grok*`, `~/.sintetica/grok-bots/.env.*`). Fatos medidos: plano Premium; `POST /v1/agents` responde **HTTP 400 `usage_limit_exceeded`** ("prepaid balance is used up"): nessa conta os Cloud Agents cobram do saldo pré-pago, que está em US$ 0; e `GET /v1/repositories` volta vazio (GitHub ainda com "Connect" em Integrations). Enquanto isso, `repo_pelo_cursor` tenta a cursor-2 e passa sozinha para a cursor-1 (o 400 está entre os que trocam de conta).
- **Na frota:** caminho A (API) ou C (CLI `agent`) da seção 1c, em modo leitura para contexto; Origin para fluxo de navegador.
- **Spider:** orientação `repositorio-pelo-cloud-cursor` (lembrete em cada comando, detectores em mensagens e eventos, pergunta diária ao Grok Machine) e checagem `services/spider/checagens/repo-pelo-cursor.mjs` (conta, em 24 h, as voltas do Vega que leram repositório direto e as que foram pelo Cloud Cursor, pela função `painel.repo_pelo_cursor_uso`).

### 7b. Comparativo medido em 31/10 (conta cursor-2, a pedido do Gabriel: "testa todas ... o que fizer sentido CLI, usa, o que fizer sentido navegador com Origin, usa")
| Caminho | Como | Resultado | Serve para |
|---|---|---|---|
| **Worker da VPS + follow-up pela API** (padrão do painel) | worker `agent worker` na VPS como serviço (`cursor-worker-sintetica`, `cursor-worker-aprendizado-frontend`, máquinas `vps-sintetica` e `vps-frontend`, My Machines ligado na conta); agentes criados uma vez na tela e reaproveitados com `POST /v1/agents/{id}/runs` | leitura 7,8 a 26 s; alterar com branch, commit e push em 32 s (`cursor/teste-worker-vps`, `82b78cb`); **pelo plano, sem saldo**; dois em paralelo (sintetica 26 s e front-end 15 s) | Vega, Distilla, Edwin e bots: leitura, contexto, reorganização, commit e push |
| CLI local na VPS (`agent -p --trust`, chave da cursor-2) | numa worktree descartável | leitura em 13 s, pelo plano | scripts da VPS e bots com terminal |
| Navegador (`cursor.com/agents`, o "New Chat" do Origin) com a máquina da VPS | escolher `sintetica · vps-sintetica` | 15 s, pelo plano | quem já está no navegador; criar agentes novos para o worker |
| CLI com `& tarefa` | prefixo de handoff | **não cria Cloud Agent em `-p`**: roda local, 86 s e ~10x mais tokens | não usar em script |
| API criando agente (`POST /v1/agents`), nuvem ou `env: {type: "machine", name}` | | cursor-2: **400 `usage_limit_exceeded`** (a API cobra saldo pré-pago, US$ 0); cursor-1: funciona (créditos dela) | reserva, quando não houver agente livre na VPS |

- O Origin (codebase) está ativo só na cursor-1 (`sintetica`). Na cursor-2 a página pede "Get Started", que cria um nome de codebase definitivo: não ativado sem o Gabriel.
- Mais agentes na VPS = mais leituras em paralelo: abrir `cursor.com/agents#workerId=<id do worker>` (recarregar a página para a máquina vir escolhida), mandar um pedido curto de leitura; o agente fica `IDLE` e a ferramenta passa a usá-lo. Ids dos workers: `journalctl --user -u cursor-worker-<repo>` na VPS.
- Login da CLI na VPS: `agent login` (link aprovado no navegador logado na cursor-2); o worker roda sem `CURSOR_API_KEY` no ambiente (com ela, a validação da conta falha com "liveness 404").

### 7c. CLI (Cloud Agent por código) × Origin (navegador): quem faz o quê (31/10, conferido com as sugestões do Gabriel)
Sugestão do Gabriel: "Cloud Cursor quando quiser por CLI (que é o mais ideal acima de tudo para os agentes do painel), Origin quando estiver num fluxo natural de navegador" e "Origin imagino também ser legal pra isso em fluxos dos Workers". Medido, faz sentido:
| Trabalho | Melhor caminho | Por quê (medido) |
|---|---|---|
| Vega, Distilla e Edwin lendo, buscando, juntando contexto | Cloud Agent por código: `repo_pelo_cursor` (agentes da VPS por follow-up) | 8 a 30 s, só a resposta entra no modelo, paralelo pelos agentes livres, registrado em `painel.cursor_execucoes` |
| Bots (Diretores, Grok Machine, Task Giver) com terminal | CLI `agent -p` numa worktree da máquina, ou follow-up num agente da VPS | 13 s numa leitura; não depende de navegador |
| Reorganização, commit e push numa branch | Cloud Agent da VPS (modo alterar) | 32 s com push conferido no GitHub |
| Ler dados do painel, varrer tabelas, pesquisar na web | Cloud Agent da VPS (roda `a2a` e `psql`) ou da nuvem (web) | 9 a 14 s; nada disso entra no Vega |
| Workers no navegador (Grok, Gemini, ChatGPT) que precisam de um trecho de código ou de um repositório | Origin: página do repositório (`cursor.com/codebase/<codebase>/<repo>`) e o "New Chat" com o repositório escolhido | quem já está no navegador não precisa de terminal; o Origin navega pastas, histórico, PRs |
| Revisar e mesclar PR, olhar histórico, achar arquivo à mão | Origin (Pull Requests, History, Go to file) | tela pronta, sem clonar |
| Criar agentes novos para a VPS | tela (`cursor.com/agents#workerId=…`) | criar agente pela API não usa o plano |
- Codebases do Origin: `sintetica` (cursor-1, com `sintetica/sintetica`) e `gabriel-silva-sintetica1` (cursor-2, com os outros 9 repositórios da conta; o `sintetica` já é espelhado na cursor-1). O nome da cursor-2 saiu automático porque `sintetica` já existia; é definitivo no beta.
- Teste do Origin pela tela (cursor-2): "Teste Origin arquivos md" no `aprendizado-frontend`, 22,7 s; e o follow-up do mesmo agente por código, 15 s.

### 7d. Rodadas de otimização (31/10, à noite) e o que foi medido
- **Medido pelo chat do Vega antes da ordem de parar** (6 turnos, ~US$ 1,64; depois disso nenhum teste abre conversa do Vega, orientações `gerente-nao-chama-o-vega` e `nenhum-agente-usa-o-vega`):
  | Pergunta | Caminho | Tempo | Custo | Voltas |
  |---|---|---|---|---|
  | onde se monta a BASE (Sintetica) | leitura direta (busca, árvore, arquivo) | 14 s | US$ 0,19 | 2 |
  | toolkits do front-end | leitura direta (árvore, busca) | 11 s | US$ 0,16 | 2 |
  | criar arquivo numa branch, commit e push | `repo_pelo_cursor` (VPS, cursor-2) | 103 s (81 s na VPS) | US$ 0,11 | 1 |
  - Preço medido por token (Sonnet, cache de 1 h): leitura do cache ~US$ 0,20 por milhão, gravação ~US$ 4 por milhão, saída ~US$ 10 por milhão. Cada volta relê a BASE inteira: **o custo de uma pergunta é quase só o número de voltas.**
  - Achado: com árvore e busca do GitHub no núcleo, o Vega ainda preferia ler direto (2 voltas). Rodada 3 tirou as duas do núcleo e pôs o índice.
- **Rodada 2, banco:** pooler lotado por `spider_teia` (1,6 s, 89 min de banco no dia) e pela painel-api (20 conexões, 2 presas, no Fly e na VPS). Cache leve (`painel.cache_leve`, 10 a 60 s): teia 20 ms, frota 34 ms. painel-api: 6 conexões, nenhuma presa. O modo transação do pooler (6543) quebra os comandos preparados do sqlx (500 por ~1 min em 31/10, revertido): opcional por `PAINEL_DATABASE_POOL_MODE=transacao`, não usar. Spider: `pool-do-banco`.
- **Rodada 3, índice:** `painel.repo_achar` (sem IA) contra a busca do GitHub, 4 buscas: 313 a 520 ms × 813 a 884 ms; 340 a 2.369 caracteres × 19,6 mil a 56 mil.
- **Rodada 4, BASE:** 419.911 → 281.935 caracteres. Por volta: ~US$ 0,047 → ~US$ 0,032. Uma pergunta de repositório que custava 3 voltas lendo direto (US$ 0,19) passa a 2 voltas (índice + uma delegação) numa BASE menor: **~US$ 0,07 a 0,08 (−58%), estimado** pelo preço medido. A conferência real vem das conversas do Gabriel: `painel.leitura_repo_comparativo` e `painel.cursor_execucoes_resumo` em 7 dias.
- **Tempo:** leitura pelo Cloud Cursor 8 a 30 s (contra 11 a 14 s lendo direto); mais lenta em segundos, mas numa volta só e com a resposta pronta; alterar com push só existe por ele.

### 7e. Rodada 5 (31/10, noite): modelos por tarefa, máquinas da cursor-1 e CLI da frota
- **Orientação `modelos-por-tarefa` do Gabriel:** leitura de dados e de entregas (Cloud Cursor, Origin, Workers) no Haiku; Sonnet para 90% da execução; Opus só no difícil. Aplicado: resposta do Cloud Agent acima de 1.500 caracteres passa pelo Haiku (camada scout) antes do Vega ou do Distilla (`src/tools/condensar.ts`; `ver_agente_cursor` com `inteiro=true` devolve tudo); `ler_conhecimento` do Distilla com `foco` chega resumida pelo Haiku acima de 4.000 caracteres. Medido em 3 dias: o chat em Opus (US$ 29,89) parou em 30/10 17h; hoje o chat é 100% Sonnet. Spider: checagem `modelos-por-tarefa` (`painel.uso_por_modelo`).
- **Máquinas da cursor-1 (silva.gab, Super):** login da CLI na VPS em `/srv/sintetica/cursor-1-home` (não apagar), workers `vps1-sintetica` e `vps1-frontend` (serviços `cursor-worker-1-*`); o Grok Machine ligou `grok-vm-sintetica` e `grok-vm-frontend` com 4 agentes. Medido: 3 leituras em paralelo na cursor-1, 8 a 17 s.
- **Capacidade agora:** 9 agentes de máquina prontos (cursor-2: 3 na VPS; cursor-1: 4 na Grok VM e 1 na VPS) + agentes de nuvem já criados; mais agentes = mais leituras em paralelo.
- **Ordem da ferramenta, sempre com resposta:** agentes das nossas máquinas (cursor-2, depois cursor-1) → agentes de nuvem já criados → espera até 30 s um ficar livre → agente novo pela API → fila da VPS (Claude Code na assinatura, tipo leitura).
- **CLI da frota:** `a2a repo achar`, `a2a cursor ler|alterar|resumo` (`agentes/grokbot/cli/src/comandos-cursor.js`). Teste: `a2a cursor ler` em 24 s pelo `vps-sintetica`.
- Achado: o Grok Machine executou o pedido de worker (4 agentes às 21:25–21:28), mas o comando 205 ficou `done` sem resultado; os comandos 196 e 204 também. Quem pede ao Grok Machine confere o efeito, não só o estado do comando.

| Variável | Onde fica | Para quê |
|---|---|---|
| `CURSOR_API_KEY_SINTETICA` | `~/.sintetica/painel-prod.env`, Fly `sintetica-painel`, cofre `cursor-2` | Cloud Agents pela conta cursor-2 (prioritária) |
| `CURSOR_API_KEY` | `~/.sintetica/painel-prod.env`, Fly, `.env.grok`, cofre `cursor-1` | Cloud Agents pela conta cursor-1 (reserva) |

## 6. CLI `agent` na VPS e motor `cursor` do executor (auditoria de 01/11/2026)

Medido de verdade na VPS (`agent 2026.10.22-27dcf5f`, `~/.local/bin/agent`, **fora do PATH de ssh sem login**: use o caminho completo ou `export PATH=$HOME/.local/bin:$PATH`).

| Caminho | Resultado |
|---|---|
| `agent status` | logado como `gabrielsilva@sinteticasolutions.com.br` (conta **cursor-2**, a mesma da chave `CURSOR_API_KEY_SINTETICA`) |
| `agent --list-models` | 40+ modelos (`auto`, `composer-2.5-fast`, `grok-4.7-*`, `claude-*`, `gpt-5.6-*`) |
| leitura `-p --trust --mode ask` | 6 s (composer-2.5-fast) |
| código `-p --trust --force` | 6 s, editou o arquivo, sem commit |
| `--mode plan` com `-p` | **devolve texto vazio** (o plano vai por ferramenta de plano, que não existe sem tela). Para plano use `--mode ask` pedindo o plano na resposta |
| `--output-format json` | `{result, is_error, session_id, duration_ms, usage:{inputTokens,outputTokens,cacheReadTokens}}` |
| CURSOR_API_KEY_SINTETICA (cursor-2) | CLI e API 200 (/v1/me 0,48 s) |
| CURSOR_API_KEY (cursor-1, conta Gmail `silva.gab.music539`) | API 200, **mas a CLI responde "Weekly usage limit reached", reset em 5 dias** (medido 01/11) |
| chave inválida | a CLI imprime "The provided API key is invalid" e sai com erro |

**Cloud Cursor (API v1, cursor-2):** `/v1/me`, `/v1/models`, `/v1/repositories`, `/v1/agents` = 200. Follow-up (`POST /v1/agents/{id}/runs`) no agente `vps-sintetica` (worker na VPS) terminou em 11 s (15 s com a espera). Os quatro workers (`vps-sintetica`, `vps-frontend`, `vps1-sintetica`, `vps1-frontend`) são serviços systemd de usuário (`cursor-worker-*.service`), sobem sozinhos.

### Motor `cursor` do executor-vps
Antes desta auditoria o executor só tinha `claude` e `agy`; a CLI do Cursor não estava nele. Agora (`services/executor-vps`):
- Tipos de pedido (`ref.tipo`): `cursor-leitura` e `cursor-plano` (modo `ask`), `cursor-codigo` (`--force`, worktree + push da branch). Modelo padrão `composer-2.5-fast` (`EXECUTOR_MODELO_CURSOR_LEITURA` etc. trocam).
- Roda `agent -p --trust --output-format json`; limpa `CURSOR_AUTH_TOKEN` do ambiente (token do Origin faz o agent recusar) e usa a chave da conta no `CURSOR_API_KEY` do processo filho.
- Ordem: **cursor-2 → cursor-1 → Claude Code** (tipo-base `leitura`, `plano` ou `codigo`). Recusa = limite semanal, chave inválida, 401/402/403/429.
- Timeout `EXECUTOR_CURSOR_TIMEOUT_MIN` (20 min). O modelo gravado no pedido fica `composer-2.5-fast (cursor-2)`; sem o sufixo, o pedido caiu para o Claude Code.
- Variáveis no `~/.sintetica/executor-vps.env` da VPS: `CURSOR_API_KEY_SINTETICA`, `CURSOR_API_KEY` (só nomes aqui).

Tarefas reais pela fila (agente `spider`, executor com o motor): leitura 60 s, plano 30 s, código 64 s (branch `teste/cursor-cli-*` com o arquivo certo, apagada depois); uso gravado em `llm_usage` (`vps-claude-code:cursor-*`, custo 0 de API). O agente `spider` carrega a persona e lê o treinamento (2 M tokens de entrada, quase tudo cache): para terceirizar redação/leitura simples, use o agente `edwin` (prompt cru), medido em 3 s no caso de queda.

### Tela Conexões
`cursor` (cursor-1, reserva), `cursor-sintetica` (cursor-2) e `cursor-cli` (a CLI da VPS, checada pelo último pedido `cursor-*` da fila; sem o botão "verificar" o valor vem do último relato). A checagem `cursor-cli` está em `services/painel-api/src/conexoes.rs` (`verificar_cursor_cli`) e vale no Fly depois do deploy.

> **Regra do Gabriel (01/11): o Cursor se usa SEMPRE pela CLI `agent` (motor `cursor` do executor-vps) ou por follow-up em agente já existente. Nunca criar Cloud Agent pela API (`POST /v1/agents`) nem testar por ela.** Gravada em `processo/07_ORIENTACOES_DO_GABRIEL.md` (orientação `cursor-so-pela-cli`).
