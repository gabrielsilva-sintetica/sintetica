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
6. **Pendência que só o Gabriel resolve:** a conta está em **"Privacy Mode (Legacy)"**, e a API recusa Cloud Agents nesse modo (`/v1/environments` e criação de agente respondem 400, "Cloud agent is not supported in Privacy Mode (Legacy)").
   - Onde trocar: `grok.com/dashboard` → menu da conta → Settings → Privacy → Edit → **"Privacy Mode"**, ou o app do Cursor → Settings → General → Privacy Mode.
   - "Privacy Mode" mantém retenção zero e funciona com Cloud Agents; "Share Data" também funciona, mas deixa treinar com o código.
7. **Custo.** O plano Super tem uso semanal incluído; depois dele, a conta usa os créditos (US$ 27,32 em 29/10) e, com auto top-up, compra mais.
   - O **limite mensal de uso adicional** está "Not set" (Overview → Edit).
   - Sem limite, Cloud Agents em volume podem cobrar além do plano. Vale o Gabriel definir um teto.
8. **Codebase / Origin (Early Beta).** `cursor.com/codebase` mostra os repositórios no **Origin**, o "GitHub do Cursor": hospedagem git própria (`origin.cursor.com`).
   - Repositório espelhado do GitHub continua com o GitHub como fonte da verdade. Repositório criado no Origin tem o Origin como fonte.
   - Promete clones mais rápidos para os Cloud Agents, automações e revisão de PR no navegador do Cursor. Não há número publicado.
   - Exige o modo de privacidade novo e um nome de "codebase" (o namespace dos endereços), que **não pode ser trocado durante o beta**.
   - Para a frota, não é necessário: o GitHub já serve os Cloud Agents.
   - Pode valer depois, para repositórios grandes (clone lento) ou para PRs revisadas dentro do Cursor. Se o Gabriel quiser, o nome sugerido é `sintetica`.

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

> **Regra viva de segurança:** Apenas nomes de variáveis, nunca valores ou chaves reais.

| Variável | Obrigatória | Onde Fica | Descrição |
|---|---|---|---|
| `CURSOR_API_KEY` | Opcional (Via A) | Supabase Vault / `connections` | Chave de API para chamadas na Cloud Agents API (`api.cursor.com`) |
| `CURSOR_API_URL` | Opcional (Via A) | `.env` / runtime | URL base da API do Cursor (padrão: `https://api.cursor.com`) |
| `A2A_SUPABASE_URL` | Sim (Eventos) | Ambiente / `~/.a2a/env` | URL do projeto Supabase para ingestão de eventos |
| `A2A_SUPABASE_KEY` | Sim (Eventos) | Ambiente / `~/.a2a/env` | Chave de serviço autenticada do Supabase |

---

## 4. Invariantes de Segurança e Isolamento

1. **Nunca Commitar na Branch Main:**
   O Cursor trabalha estritamente em branch de trabalho dedicada (`feat/...`, `fix/...`) ou em branch isolada criada pelo Cloud Agent (`cursor/...`). O código resultante **só entra na main pelo agente de merge**.
2. **Proibição de Segredos:**
   Nunca passe segredos, chaves de API, credenciais ou tokens no prompt de delegação. O validador do packet recusa qualquer packet com indícios de segredos.
3. **Escopo Estrito de Arquivos:**
   O Cursor deve respeitar fielmente a lista `touch`. A raiz do repositório, documentação central (`processo/`) e contratos (`painel/contratos/`) são estritamente proibidos (`do_not_touch`).
4. **Aceite Mecânico Obrigatório:**
   Nenhum Task Packet é marcado como `packet_completed` sem que 100% das checagens automatizadas de `acceptance` (`command`, `file_exists`, `grep`) passem com retorno de sucesso (código 0).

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
