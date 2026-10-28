# Integração Cursor — Sintetica A2A

> Documento de referência da integração com o **Cursor** para terceirização e delegação automatizada de código básico e estrutural, conforme os contratos `02`, `03`, `04`, `06` e `07 (§5)` da Sintetica.

---

## 1. Visão Geral e Papel na Arquitetura

O Cursor é o **agente de execução de código estrutural e de rotina** no ecossistema Sintetica A2A:
- **Papel:** Implementar endpoints CRUD, classes DTO/modelos, testes unitários de casos de borda, esqueletos de serviços e boilerplate.
- **Objetivo Estratégico:** Poupar cota e tempo de raciocínio de agentes analíticos de camadas superiores (Claude Code Sonnet/Opus, Google Antigravity).
- **Conta e Pool:** O Cursor compartilha a mesma conta X/xAI e pool semanal com o Grok Bot (`a2a/referencia/05`). O consumo é registrado via eventos `cursor_run`.

---

## 2. As Duas Vias de Execução

Conforme as especificações de B5 e a pesquisa técnica na documentação oficial do Cursor, o sistema implementa uma arquitetura dual:

### Via A: Cloud Agents API & CLI Programático (Oficial)
- **Documentação Oficial:**
  - Base URL da API: `https://api.cursor.com/v1/agents`
  - Autenticação: `Authorization: Bearer <CURSOR_API_KEY>` ou Basic Auth (API Key como usuário, senha vazia).
  - Endpoint de criação: `POST /v1/agents` com payload contendo `prompt.text`, `repos` (url e `startingRef`), `autoCreatePR: true` e `workOnCurrentBranch: false`.
  - Acompanhamento: `GET /v1/agents/{id}/runs/{runId}` (estados: `CREATING`, `RUNNING`, `FINISHED`, `FAILED`) ou Server-Sent Events (SSE) em `GET /v1/agents/{id}/runs/{runId}/stream`.
  - CLI Oficial: binário `agent` / `cursor-agent` (`irm 'https://cursor.com/install?win32=true' | iex` ou curl no Linux/WSL), com suporte a modo não-interativo: `agent -p "<prompt>"`.
- **Status da Via A:** `[NÃO CONFIRMADO]` se a assinatura atual da conta da Sintetica possui geração de API Key habilitada no painel web do Cursor (geralmente liberada em planos pagos/Business ou com add-on de Cloud Agents). O código do adaptador (`adapter-cloud-api.js`) já está 100% implementado e testado.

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
