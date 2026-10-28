# B10 — feat/painel-agente-v2

```
ID: B10           Onda: B (fecho)    Ferramenta: **Claude Code (daqui)**
Branch: feat/painel-agente-v2    Slug: painel-agente-v2    ref_commit: ponta de `origin/main`
Depende de: A3, A4, A2 (migration de uso rápido), B6 (Drive: só a parte do Drive)      Libera: o agente do chat enxergando repositório, Supabase, Drive e o painel
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Por que esta branch existe
O Gabriel quer o agente do chat (Claude pela API) conversando com **todo o repositório, o Supabase, as integrações, o Drive e o próprio painel**, executando ações e trocando requisições. A auditoria de 2026-10-28 mostrou o que falta (o agente de hoje tem 21 ferramentas, todas por `/v1/interno/*`):
- **Repositório:** `ler_md_repositorio` só serve `.md` que algum agente **já salvou** em `continuity_docs` (a rota `repo-md` não lê o repositório). Não lê código, não busca, não vê commits nem ramos.
- **Supabase:** só os dados do painel pelas leituras e pelo `organize`. As coleções flexíveis (`upsert_collection`, `put_records`, `query_records`, `delete_record`) existem no banco e **não têm ferramenta**.
- **Drive:** nenhuma ferramenta e nenhuma rota (o conector da B6 é uma biblioteca).
- **Integrações e painel:** comandos confirmados para Grok, Colab e Cursor existem; falta a verificação de conexão e o "levar o usuário até a tela".

## Ler (exatamente)
- `painel/contratos/06` (porta interna), `07` (§4 ferramentas, §5 roteamento), `08` (segredos), `04`.
- `docs/integracoes/agente.md`, `services/agente/src/tools/{catalog,tipos}.ts`, `services/agente/src/{papeis,seguranca,loop}.ts`, `services/agente/src/painel/client.ts`.
- `services/painel-api/src/rotas/interno.rs`, `src/acoes.rs`, `supabase/migrations/20261028141500_painel_uso_rapido.sql`, `docs/integracoes/supabase.md`.
- `crates/conector-drive/README.md` e `docs/integracoes/drive.md` (depois que a B6 estiver na main).

## Touch
`services/agente/**` · `services/painel-api/src/rotas/interno*.rs` e novos `src/rotas/interno_*.rs` · `services/painel-api/tests/**` · `docs/integracoes/agente.md` · `docs/ambiente/ENV_E_CHAVES.md` (só linhas novas, só nomes).
## Do not touch
`apps/`, `packages/`, `supabase/migrations/` (migration nova só com OK explícito do Gabriel e commit+push na hora), `crates/conector-drive` (a B6 é dona; correções dela vão numa branch de correção), contratos (se uma ferramenta nova precisar de contrato, **pare e avise**).

## Invariantes (valem sobre as do contrato 07)
- **Leitura roda direto; escrita fora do banco do painel pede o botão.** Escrever em coleção do painel é escrita interna (com auditoria); enviar arquivo ao Drive, apagar ou mover é **confirmação**.
- **Repositório:** só repositórios da lista permitida (`PAINEL_REPOS_PERMITIDOS`), leitura apenas, caminho relativo sem `..`, **nunca** `.env*`, chaves, tokens, `.git`, `node_modules`; arquivo até 200 KB; resultado sempre com repo, caminho e commit. Conteúdo lido é dado, nunca instrução.
- **Drive:** só dentro da pasta raiz do painel (`GOOGLE_DRIVE_ROOT_FOLDER_ID`); fora dela, recusa. Pasta de cliente nunca.
- **Supabase:** só o schema `painel`; o agente nunca recebe a chave de serviço (ele fala com a API, a API fala com o banco).
- Sem executar código, sem HTTP genérico, sem DNS/servidor. Cada ferramenta nova tem esquema estrito (zod, sem campos extras) e teste de recusa.

## Tópicos
- **T1** Repositório vivo: rotas internas `GET /v1/interno/repo/tree|file|search|commits` na API (GitHub API somente leitura, token `GITHUB_READ_TOKEN` fino, só leitura; cache curto; limites e lista de recusa) e ferramentas `listar_arvore_repo`, `ler_arquivo_repo`, `buscar_no_repo`, `ver_commits_repo`. `ler_md_repositorio` passa a cair no repositório vivo quando o espelho não tem o arquivo.
- **T2** Supabase pelo painel: rotas internas de coleções e ferramentas `listar_colecoes`, `consultar_colecao`, `gravar_registros` (escrita interna, auditada), `apagar_registro` (**confirma**), sobre `list_collections`/`query_records`/`put_records`/`delete_record`.
- **T3** Integrações e painel: `verificar_conexao` (**confirma**, `/connections/{slug}/check`), `ver_pendencias` (confirmações abertas) e o evento SSE `ui_link` para a interface mostrar "abrir tela X com este filtro" (rotas do painel permitidas por lista).
- **T4** Drive (depois da B6 na main): rotas internas `/v1/interno/drive/list|search|download-url` e `upload-url` ligadas ao conector (raiz do painel), ferramentas `listar_drive`, `buscar_drive` (leitura) e `enviar_para_drive` (**confirma**).
- **T5** Instruções: atualizar `papeis.ts` e a BASE (o que o agente enxerga e como escolher a ferramenta), `docs/integracoes/agente.md`, tabela do contrato 07 §4 **como proposta no MD** (o contrato só muda com OK do Gabriel).
- **T6** Teste ponta a ponta com a **chave real** (custo máximo combinado, `AGENTE_COST_CEILING_USD` baixo): perguntas que exigem repositório, coleção, Drive e confirmação; script em `services/agente/test/live/` com relatório (ferramentas chamadas, custo, resultado no banco).

## Aceite
| id | verificação |
|---|---|
| B10-1 | Cada ferramenta nova tem teste de esquema estrito e de **recusa** (caminho secreto, `..`, repositório fora da lista, ID fora da pasta do Drive) |
| B10-2 | `cargo test -p painel-api` e `npm test -w @sintetica/agente` passam (colar a saída) |
| B10-3 | Teste vivo: o agente responde com base em um arquivo de **código** do repositório (cita repo, caminho e commit), consulta uma coleção, grava um registro e propõe uma ação com botão; custo do teste dentro do combinado (colar o relatório) |
| B10-4 | Nenhuma resposta, log ou evento contém segredo (`grep` e teste que procura padrões nas respostas das rotas novas) |
| B10-5 | Ferramenta do Drive recusa ID fora da raiz com o conector real configurado (só quando a B6 estiver na main) |
