# B9 — feat/painel-ligacao-real

```
ID: B9            Onda: B (fecho)    Ferramenta: **Antigravity**
Branch: feat/painel-ligacao-real    Slug: painel-ligacao-real    ref_commit: ponta de `origin/main` depois do merge da onda B
Depende de: B1, B2, B3, B7 (mescladas), A3 (rotas e chat), A4 (agente)      Libera: o painel usando o agente e a API de verdade
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Por que esta branch existe
A auditoria das branches B (2026-10-28) achou que as telas **funcionam como protótipo, mas não estão ligadas ao sistema**:
- **B1 (chat):** o "modo real" só lê eventos de texto; ignora `layer`, `tool_call`, `tool_result`, `confirmation_request`, `usage`, `done` e `error`. Usa conversas fixas de demonstração (nunca cria nem lista conversa na API) e aprovar/recusar só existe no replay. O proxy do BFF (`app/api/[...path]/route.ts`) lê a resposta inteira (`arrayBuffer`), então o chat **não faria streaming**. O corpo que o B1 envia (`{message:{kind:'user_text', text}}`) **não é o que a API espera** (`{text, mode?}`): a API devolveria 422.
- **B2:** `useTasks` (e os hooks irmãos) **mantém dados de teste quando a API falha**, e o operador vê dado falso como se fosse real.
- **B3:** Colab, Continuidade, Conexões e Custos importam `mock-*.ts` direto e **não chamam a API**, que já tem `/colab/jobs`, `/continuity`, `/connections` e `/usage`.
- **"Verificar agora" (Conexões):** a rota `POST /v1/painel/connections/{slug}/check` só marca `status = 'ok'` e atualiza a data, **sem checar nada**. O botão do B3 mostraria um OK falso.
O objetivo é fechar isso. Nenhuma tela nova.

## Ler (exatamente)
- `painel/contratos/06_api_rest_endpoints.md` (inteiro; o chat está na seção "Chat — `POST /v1/painel/chat/threads/{id}/messages`"), `07_*` §7 (eventos SSE do agente), `05_continuidade.schema.json`, `04_task_packet.schema.json`.
- `docs/integracoes/painel-web.md`, `painel-chat.md`, `painel-tarefas.md`, `painel-operacao.md`, `painel-visual.md` (B7: como usar os componentes novos), `docs/integracoes/agente.md` §5.
- `apps/painel/app/api/**`, `apps/painel/lib/**`, `apps/painel/features/**`, `services/painel-api/tests/chat.rs` (como a API responde; **somente leitura**).
- `docs/diario/execucoes/MERGE-onda-B--RELATORIO.md` (se existir) e o relatório de auditoria da onda B que o orquestrador deixa em `docs/diario/execucoes/`.

## Touch
`apps/painel/app/api/**` (BFF) · `apps/painel/app/(painel)/{chat,projetos,tarefas,agentes,execucoes,colab,continuidade,conexoes,custos}/**` · `apps/painel/features/**` · `apps/painel/lib/**` · `apps/painel/tests/**` · `docs/integracoes/painel-ligacao-real.md`.
## Do not touch
`packages/ui` (precisa de componente? peça no MD de execução; só acréscimo compatível, nunca renomear ou remover), `services/`, `crates/`, `supabase/`, `agentes/`, `painel/contratos/`.

## Invariantes
- **Dado falso nunca aparece como real.** Sem API, a tela mostra estado de erro com "Tentar de novo"; vazio é só quando a API respondeu vazio. Dados de demonstração só atrás de uma chave explícita (`NEXT_PUBLIC_PAINEL_DEMO=1` ou `?demo=1` em desenvolvimento), com faixa visível "dados de demonstração" em todas as telas.
- O BFF **repassa SSE sem segurar a resposta**: primeiro byte ao navegador em menos de 1 s depois do primeiro byte da API; cancelamento do navegador cancela a chamada à API; cabeçalhos `Cache-Control: no-store` e `X-Accel-Buffering: no`.
- Nada de segredo no navegador. O cookie de sessão e a `PAINEL_PROXY_KEY` ficam no servidor. Texto de agente e de log continua texto puro.
- Ação que muda algo fora do banco do painel só acontece depois do botão de confirmação **do servidor** (`confirmation_request` → `approve`/`reject`). O arrastar do kanban usa a resposta de `POST /tasks/{id}/move`: se vier confirmação pendente, mostra o cartão; senão, aplica.
- Retomada: queda do stream no meio do turno busca `GET /chat/threads/{id}` e mostra o que já foi gravado, sem duplicar mensagem.

## Tópicos
- **T1** BFF: rota de streaming sem buffer para `text/event-stream` (chat e `/stream`), reaproveitando a cópia de cabeçalhos segura da rota atual; erro de upstream vira o envelope do contrato 06; testes com servidor falso que emite eventos com intervalo.
- **T2** Chat real: cliente SSE completo (todos os eventos do contrato), lista e criação de conversas (`GET/POST /chat/threads`), histórico (`GET /chat/threads/{id}`), `approve`/`reject` reais com o resultado voltando no turno, painel "Trabalho dos agentes" e grafo de roteamento alimentados pelos eventos reais, chip de uso com `usage`/`done`. Modo de demonstração separado e explícito.
- **T3** B2 real: hooks sem fallback silencioso (carregando, erro, vazio e dados), `useLiveStream` atualizando por evento, `move` com confirmação do servidor, reversão em erro.
- **T4** B3 real: Colab (`/colab/jobs`, `/colab/jobs/{id}`), Continuidade (`/continuity`, `/continuity/{id}`, "retomar com outro agente" criando rascunho em `POST /packets`), Conexões (`/connections`, `/connections/{slug}/check` com confirmação; **nunca valor de segredo**), Custos (`/usage?group=layer|model|day`). Páginas sem import de `mock-*`.
- **T5** Faixa e chave de demonstração; `PAINEL_MOCK=1` no BFF passa a marcar a resposta (`X-Painel-Mock: 1`) e a interface mostra a faixa.
- **T6** Testes: Playwright contra a API **real** local (Postgres do Docker + `painel-api` + agente falso que emite os eventos do contrato; receita em `services/painel-api/tests/README.md` e `services/agente/test/support/`), cobrindo: streaming em pedaços, confirmar e recusar, queda e retomada, API fora do ar (erro, não fixture), cada uma das quatro telas de operação com dado da API, arrastar com confirmação.
- **T6b** Verificação de conexão de verdade: trocar o `UPDATE … status = 'ok'` por uma checagem por tipo (HTTP na `base_url` com prazo curto, validade do token por chamada barata, handshake do MCP quando houver) e gravar `status` (`ok`/`degraded`/`down`) e `last_check_result`; sem checagem possível, o estado continua `unknown`. Isso toca `services/painel-api/src/rotas/painel.rs` (rota `verificar_conexao`): **permitido nesta branch só para esse ponto**, com teste de integração.
- **T7** Documento `docs/integracoes/painel-ligacao-real.md`: como rodar a pilha local para ver tudo ligado, variáveis (só nomes) e o que ainda usa demonstração.

## Aceite
| id | verificação |
|---|---|
| B9-1 | Com a API real e um agente falso, o chat mostra texto **em pedaços** (medir: primeiro texto antes do `done`), a camada, as ferramentas e o cartão de confirmação vindos do servidor; aprovar e recusar mudam o estado na API (consulta ao banco/rota) |
| B9-2 | Matar a API no meio: as telas mostram erro com "Tentar de novo", nenhuma mostra dado de demonstração (teste Playwright) |
| B9-3 | `grep` prova que nenhuma página das nove telas importa `mock-*`/`fixtures` fora do ramo de demonstração; faixa de demonstração aparece quando ligado |
| B9-4 | As quatro telas de operação mostram o que está no banco (linhas semeadas) e nenhuma resposta ou tela contém valor de segredo (teste que procura padrões) |
| B9-5 | Queda do stream no meio e retomada sem mensagem duplicada |
| B9-6 | `next build` passa; cada rota ≤ 170 KB gz de JS de primeira carga (saída); axe sem `serious`/`critical` no chat |
| B9-7 | Capturas 375/768/1440 do chat real e de uma tela de operação com dados do banco no MD; `grep` de segredos sem achados |
