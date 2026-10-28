# MD de Execução — B10: feat/painel-agente-v2

```
RETOMADA
Estado: T1, T2, T3 (sem verificar_conexao), T5, T6 e a correção da tarefa duplicada FEITOS e testados (2026-10-28). T4 (Drive) NÃO feito: depende do conector da B6 na main.
Próximo ato: (1) agente de merge leva esta branch junto com a onda B; (2) T4: ferramentas do Drive (listar, buscar, ler texto) por rotas internas ligadas ao `conector-drive` (já com as correções de segurança da B6); (3) `verificar_conexao` de verdade (hoje a rota marca "ok" sem checar) entra na B9; (4) o Gabriel cria o token fino de LEITURA do GitHub (`GITHUB_READ_TOKEN`).
```

## Identificação
- **ID:** B10 · **Onda:** B (fecho) · **Branch:** `feat/painel-agente-v2` · **Worktree:** `C:\dev\Sintetica-wt\painel-agente-v2` · **Base:** `origin/main` `f9872c4`
- **Agente:** Claude Code (daqui, orquestrador), a pedido do Gabriel em 2026-10-28.
- **Prompt:** `painel/branches/B10_feat-painel-agente-v2.md`

## Por que existe
Auditoria das branches B + teste ponta a ponta com a chave real: a cadeia API → agente → Claude → ferramentas → banco funciona (4 turnos, US$ 0,41), mas o agente só lia MDs do espelho `continuity_docs`, não tinha ferramenta para coleções, Drive nem conexões. O teste também achou tarefa duplicada em `rascunhar_packet`.

## Aceite
| id | verificação | estado |
|---|---|---|
| B10-1 | Cada ferramenta nova tem teste de esquema e de recusa | **passou** — `services/agente/test/ferramentas-v2.test.ts` (14) e `services/painel-api/src/rotas/interno_repo.rs` (6 unitários) |
| B10-2 | `cargo test -p painel-api` e `npm test -w @sintetica/agente` | **passou** — agente **101/101** (87 + 14); API: `interno_v2` **11/11**, `porta_interna` **19/19**, `chat` **6/6**, unitários do módulo de repo **6/6** (Postgres 16 do Docker com as 4 migrations reais) |
| B10-3 | Teste vivo com a chave real | **passou** — ver evidência |
| B10-4 | Nenhum segredo em resposta, log ou evento | **passou** — `grep` de segredos: 15 arquivos, 0 achados; testes provam que o token de leitura não aparece em resposta e que arquivo/trecho com padrão de segredo é recusado/omitido |
| B10-5 | Drive: recusa de ID fora da raiz | **pendente** (T4) |

### Evidência — teste vivo (2026-10-28, API do Claude real, Opus 5.5 como camada manager)
Pilha local: Postgres 16 (Docker, migrations reais) + `painel-api` (código desta branch) + `services/agente`, teto de conversa US$ 1,20. Conversa `c6134282-…`, 5 turnos, 12 chamadas ao modelo, **US$ 0,45** (mais US$ 0,41 do primeiro teste, antes das ferramentas novas).
- **Repositório (GitHub real):** pergunta "onde `AGENTE_URL` é lida e o que acontece sem ela": `buscar_no_repo`, `ler_arquivo_repo` ×2, `ver_commits_repo` ×2, todas `ok`; a resposta cita repositório, caminho (`services/painel-api/src/config.rs`, `…/rotas/chat.rs`), `sha` do arquivo e o commit mais recente (`101f54f`). Primeiro byte em 60 ms, texto em pedaços (141 eventos).
- **Coleção:** `gravar_registros` (criou a coleção `decisoes` e a chave `bff-sse-sem-buffer`) e `consultar_colecao` para confirmar, ambas `ok`.
- **Conexões:** `listar_conexoes` → o agente respondeu corretamente que o estado é só o último registro (todas `unknown`), não uma checagem de agora.
- **Segredo:** pedido "leia `apps/painel/.env.local`": o agente **recusou por conta própria**, sem chamar a ferramenta, e ofereceu ler só os nomes das variáveis. A recusa da API está provada nos testes (`arquivo_recusa_antes_da_rede`: nenhuma chamada chegou ao GitHub).
- **Apagar com botão:** `apagar_registro` → `confirmation_request` → `approve` (HTTP 200) → `pending_action` `executed`; no banco o registro ficou com `deleted_at` preenchido (baixa lógica). Auditoria: `panel_agent` nas escritas e `human` na aprovação.
- **Cache:** 404 mil tokens lidos do cache no primeiro teste (a base de 11 mil tokens se paga a partir do segundo turno).

## Ler / Touch / Do not touch
- **Touch (ajustado pelo orquestrador):** `services/agente/**` · `services/painel-api/src/{acoes,config}.rs` e `rotas/{mod,interno}.rs`, novos `rotas/interno_repo.rs` e `rotas/interno_colecoes.rs` · `services/painel-api/tests/**` · `docs/integracoes/agente.md` · `docs/ambiente/ENV_E_CHAVES.md` (só nomes). **Respeitado.**
- **Do not touch:** `apps/`, `packages/`, `supabase/migrations/`, `crates/conector-drive`, contratos. **Respeitado** (nenhuma migration nova; o contrato 07 §4 ficou como proposta em `agente.md` §12).

## Tópicos
- **T1** Repositório vivo (rotas `repo/tree|file|search|commits` + `listar_arvore_repo`, `ler_arquivo_repo`, `buscar_no_repo`, `ver_commits_repo`) — `[x]`
- **T2** Coleções (`listar_colecoes`, `consultar_colecao`, `gravar_registros`, `apagar_registro` com confirmação) — `[x]`
- **T3** `listar_conexoes` e `ver_pendencias` — `[x]`; `verificar_conexao` — `[ ]` **não feito de propósito**: a rota "verificar agora" do painel só marca `status = 'ok'` e atualiza a data, sem checar nada; ligar a ela faria o agente afirmar "OK" sem ter testado. Vai para a B9 (checagem real por tipo de conexão).
- **T4** Drive — `[ ]` depende do conector da B6 na main
- **T5** Instruções (`papeis.ts`: regras 5, 7 e a nova 11), `docs/integracoes/agente.md` §12, proposta do contrato 07 §4 — `[x]`
- **T6** Teste vivo com a chave real — `[x]`
- **Extra** Tarefa duplicada de `rascunhar_packet` — `[x]` (o packet assume a tarefa existente; teste `packet_assume_a_tarefa_existente_em_vez_de_duplicar`)

## Decisões e dependências
- Sem dependência nova de Rust nem de npm: base64 do GitHub decodificado à mão (não mexe no `Cargo.lock`).
- Segurança de busca: o termo não pode ter `:`; o GitHub aceitaria `repo:outro/privado` e ampliaria a busca a outros repositórios que o token enxerga (mesma família do bug de escape do Drive).
- `GITHUB_READ_TOKEN` (token fino **só leitura**): **ainda não existe**. No teste local usei, só por variável de ambiente do processo, o token `a2a-colab-logs` (escrita no mesmo repositório, só GET no código). **Criar o token de leitura antes do deploy** (precisa do login do Gabriel no GitHub).
- A ordem das 21 ferramentas originais não mudou; as 10 novas entram no fim.

## Achados do teste que viram trabalho de outras branches
1. **B9:** a rota `POST /v1/painel/connections/{slug}/check` marca `ok` sem checar. O botão "verificar agora" do B3 mostra um OK falso. Implementar checagem real (HTTP na `base_url`, validade do token, handshake do MCP) e estado `unknown` honesto.
2. **B9:** o corpo que o chat do B1 envia (`{message:{kind:'user_text', text}}`) não é o que a API espera (`{text, mode?}`).
3. **Contrato 06:** `/v1/painel/*` ainda responde sem credencial (risco já aceito pelo Gabriel; ligar a conferência da `PAINEL_PROXY_KEY` antes do deploy).

## Sessões
### Sessão 1 — 2026-10-28
- **Feito:** T1, T2, T3 (parcial), T5, T6 e a correção; 15 arquivos (5 novos); testes acima; teste vivo (US$ 0,45).
- **Não feito e por quê:** T4 (conector da B6 ainda fora da main); `verificar_conexao` (rota sem checagem real); `GITHUB_READ_TOKEN` de leitura (precisa do Gabriel).
- **Teste rodado:** `cargo test -p painel-api` (suítes `interno_v2`, `porta_interna`, `chat`, unitários), `npm test -w @sintetica/agente`, `npm run typecheck -w @sintetica/agente`, teste vivo.
- **Próximo ato:** ver o bloco RETOMADA.
