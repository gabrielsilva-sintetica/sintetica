# A1 — feat/painel-fundacao — MD de execução

> **Copiado no merge da onda A** (main, `C:\dev\Sintetica`). Os worktrees citados abaixo (`C:\dev\Sintetica-wt\...`) existiram só durante a onda e podem já ter sido removidos; os arquivos que eles citam estão no mesmo caminho relativo no caminho principal. O texto abaixo é o registro original da branch, sem edição de conteúdo.


## RETOMADA
- **Estado:** T1 a T4 concluídos; aceite A1-1 a A1-6 passou (evidência abaixo); auditoria da A1 aprovada e os três ajustes pedidos aplicados. Pronta para o merge da onda A.
- **Próximo ato:** o agente de merge da onda A confere as costuras de workspace e commita a branch (agente local não commita). Nenhuma decisão pendente do Gabriel.
- **Git:** branch `feat/painel-fundacao` no worktree `C:\dev\Sintetica-wt\painel-fundacao`, na ponta `b17c048` (= `origin/main` = `main`, conferida com `fetch` real), com 0 commits à frente e 0 atrás. Nada commitado (agente local); nada tocou migration, variável de ambiente remota, servidor, deploy nem DNS, então não havia push imediato a fazer.
- **Mudança de contrato no meio da execução (registrada):** cortei de `7badfe5`; depois entrou `a105a12` na main (decisão do Gabriel, 2026-10-28: o Grok escreve direto no Supabase por funções; um app Fly só). A sessão "Documentação de projetos Sintetica" me avisou e confirmei pelo `git diff`. Avancei o worktree para `a105a12` (avanço simples, sem commits meus), refiz `sync-schemas` e `gen-types` (schema de evento ganhou o campo de topo opcional `agent`), acrescentei fixtures com `agent`, as variáveis `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` na tabela e reescrevi os ADRs 003, 004 e 008. O contrato `01b` é SQL e não entra em `packages/contracts`. Os schemas da main atualizada têm conteúdo idêntico à cópia do pacote (a única diferença é o fim de linha no checkout da main, CRLF; o `.gitattributes` desta branch fixa LF).
- **Segunda atualização, após a auditoria da A1 (registrada):** a main avançou para `b17c048` (passando por `96e761c`). Mudaram o plano mestre (D3 e D9 decididos), as regras comuns (uso do token da conta Sintetica por comando), o texto da regra 4 do contrato 08 e **o texto da descrição do schema 03 (comando)**. Como o schema 03 mudou, refiz o `sync-schemas` (senão o teste de igualdade quebraria depois do merge) e o `gen-types`. Contratos 02, 04 e 05 não mudaram desde `a105a12`. Cópia do pacote igual à main nos 4 schemas (ignorando fim de linha); testes 109 de 109 de novo.
- **Fetch (resolvido):** o primeiro `git fetch origin` falhou ("repository not found") porque a conta ativa do `gh` é a de outro cliente. Depois fiz o fetch pelo comando indicado nas regras comuns da main (`GH_TOKEN` da conta `gabrielsilva-sintetica` só naquele comando, sem trocar a conta ativa): ok. Para **push** ainda vale o mesmo comando, e a A1 não faz push (agente local, sem commit).

## Aceite
| id | verificação | estado |
|---|---|---|
| A1-1 | `npm install` na raiz do worktree e `npm -w packages/contracts test` passam | **passou** |
| A1-2 | fixture válida para os 17 tipos de evento, os 10 `kind` de comando, packet e continuidade; ao menos 1 inválida por schema | **passou** |
| A1-3 | teste de igualdade `painel/contratos/*.schema.json` × `packages/contracts/schemas/*` passa | **passou** |
| A1-4 | `ENV_E_CHAVES.md` lista todas as variáveis do contrato de segurança §3 e nenhum valor (grep) | **passou** |
| A1-5 | ADRs 001–008 existem e cada um cabe em uma tela | **passou** |
| A1-6 | `grep` de segredos sem achados | **passou** |

### Evidência (rodada em 2026-10-28 sobre a ponta `b17c048`, depois da última mudança de código)
- **A1-1:** `rm -rf node_modules packages/contracts/node_modules && npm install` → "added 25 packages, found 0 vulnerabilities" (o workspace ainda inexistente `services/agente` não quebra); `npm install` repetido depois da atualização → ok. `npm -w packages/contracts test` → `tests 109 · pass 109 · fail 0`, saída 0. `npm -w packages/contracts run typecheck` (tsc --noEmit) → saída 0.
- **A1-2:** `fixtures/valid/`: `event.*.json` = 17 (um por tipo, lista tirada do schema canônico; o `progress` usa o campo `agent`), `command.*.json` = 10 (um por `kind`), mais `command_ack.json`, `packet.json`, `continuity.json`. `fixtures/invalid/`: 40 arquivos (evento 16, comando 9, ack 2, packet 8, continuidade 5). O teste exige que cada inválida falhe com a palavra-chave e o caminho registrados em `fixtures/erros_esperados.json` (motivo certo, não só "falhou").
- **A1-3:** `test/schemas-iguais.test.ts` → mesma lista de arquivos e os 4 schemas idênticos byte a byte à fonte `painel/contratos/`, mais o `$id` de cada um batendo com o que o pacote usa (6 testes, dentro dos 109). Conferido à parte: o conteúdo da cópia é igual ao de `C:\dev\Sintetica\painel\contratos\` (main em `b17c048`), ignorando fim de linha.
- **A1-4:** as 16 variáveis do contrato 08 §3 (extraídas do próprio contrato, já com `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY`) têm linha em `docs/ambiente/ENV_E_CHAVES.md`; busca por `NOME = valor` ou `NOME: valor` nesse arquivo → nenhum achado.
- **A1-5:** `docs/arquitetura/ADR-001…ADR-008` existem, 17 a 19 linhas cada (cabem em uma tela).
- **A1-6:** busca com o padrão do contrato 08 §4 regra 1 (chave da Anthropic, tokens do GitHub, chave AWS, chave privada, chave Google, trecho de JWT) em todos os arquivos novos e modificados da branch (`git ls-files -mo --exclude-standard`, 123 arquivos, inclusive este MD) → 0 achados. (O padrão não é copiado em nenhum arquivo do repositório, para não se auto-detectar.)
- **Manifesto Rust:** `cargo metadata` na raiz reclama de membro ausente (`crates/*`, `services/painel-api`), como esperado. Num diretório de teste com um crate de mentira em cada membro, o mesmo `Cargo.toml` e o `rust-toolchain.toml` carregam sem erro com o rustc 1.98.0.

## Ler / Touch / Do not touch
- **Ler (feito):** `CLAUDE.md`, `painel/branches/_REGRAS_COMUNS.md`, `painel/branches/A1_feat-painel-fundacao.md`, `painel/00_PLANO_MESTRE.md`, contratos 02, 03, 04, 05 e 08, `a2a/02_referencia_stack_k2con_para_o_painel.md`, e (somente leitura) `C:\dev\K2CON\{AGENTS.md, package.json, Cargo.toml, docs\ambiente\INFRAESTRUTURA.md, docs\ambiente\ENVIRONMENT_TABLE.md}`. Uma busca por "ADR" dentro de `painel/` para achar a lista dos ADRs. Depois do `a105a12`: `git diff 7badfe5 a105a12` só nos arquivos da lista acima que mudaram (plano mestre, contratos 02 e 08) e no `README` dos contratos.
- **Touch:** manifestos da raiz (`package.json`, `Cargo.toml`, `rust-toolchain.toml`, `.editorconfig`, `.gitattributes`, `.gitignore`, `README.md`) · `packages/contracts/**` · `docs/README.md`, `docs/ambiente/**`, `docs/arquitetura/**`, `docs/diario/README.md`, `docs/integracoes/README.md` · este MD (exigido pelas regras comuns).
- **Do not touch:** `apps/`, `services/`, `crates/`, `supabase/`, `agentes/`, `infra/`, `painel/`, `a2a/`, `contexto/`, `processo/`, `continuidade/`, qualquer repositório fora deste.

## Tópicos
- **T1** Manifestos de workspace e convenções da raiz — `[x]` (`package.json`, `Cargo.toml`, `rust-toolchain.toml`, `.editorconfig`, `.gitattributes`, `.gitignore`; o `README.md` da raiz sai em T3). `npm install` aceitou o workspace ainda inexistente `services/agente`.
- **T2** `packages/contracts` (sync-schemas, tipos, validadores, fixtures, testes) — `[x]` 109 testes passando, `tsc --noEmit` limpo (refeito depois do `a105a12`).
- **T3** Documentação (ambiente, 8 ADRs, diário, integrações, README da raiz) — `[x]`
- **T4** Teste do pacote e conferência das regras (segredos, MD em toda pasta criada) — `[x]` (toda pasta criada tem README, com as duas exceções explicadas em "Para o Gabriel decidir")

## Decisões e dependências (justificativa de uma linha)
Dependências (versão fixa, publicada em 2026-10-14 ou antes; datas conferidas no registro do npm):
- `ajv` 8.20.0 (2026-04-24): validador JSON Schema 2020-12, padrão do ecossistema.
- `ajv-formats` 3.0.1 (2024-03-30): formatos `date-time` e `uuid` do Ajv; complemento oficial do Ajv e a última versão publicada até 2026-10-14. Sem lançamento desde 2024, mas é a peça padrão do Ajv 8.
- `json-schema-to-typescript` 15.0.4 (2025-01-14, dev): gera os tipos; a 16.0.0 (2026-08-28) existe, mas fiquei na 15, a linha madura, para não adotar mudança de API sem necessidade (só roda na geração, não em produção).
- `typescript` 5.9.3 (2025-09-30, dev): mesma linha do molde (K2CON usa 5.9).
- `@types/node` 24.19.2 (2026-10-09, dev): tipos do Node 24 (19 dias de publicada).
- Testes com o `node --test` nativo do Node 24 (sem Jest/Vitest): zero dependência extra.

Decisões minhas (marcar para confirmação no merge):
- Nome do pacote `@painel/contracts`, exportado **como código TypeScript** (sem build): o Node 24 remove os tipos sozinho e o Next usa `transpilePackages`.
- Os "ADRs 001 a 008" não vêm numerados no plano mestre. Mapeei as decisões D1 a D8 (uma por ADR). D9 (merge por onda), D10 (idioma) e D11 (nomes sem códigos) são regras de processo e ficam fora dos ADRs, citadas no README de `docs/arquitetura/`.
- Estado dos ADRs conforme o plano mestre na `b17c048`: ADR-003 (D3) **decidido** (o agente é o Claude pela API da conta; um app Fly só) e D9 (merge por onda) **decidida pelo Gabriel**; ADR-004 (D4) decidida pelo Gabriel; ADR-008 (D8) ajustado à decisão de D4 (SSE alimentado por `LISTEN/NOTIFY`; polling de 5 a 10 s pela função `painel.pull_commands`). Nenhum ADR está pendente de confirmação.
- Rust: `edition = "2021"` e resolver 2 como no K2CON; `rust-toolchain.toml` fixa 1.98.0 (versão instalada); sem `[workspace.dependencies]`: cada crate declara as suas.
- `.gitattributes` força LF no texto (necessário para o teste byte a byte dos schemas valer em qualquer máquina).
- Fixtures geradas uma vez por script fora do repositório (scratchpad) e conferidas por teste; o repositório guarda só os JSON.

## Para o Gabriel decidir
Nada pendente. Os pontos levantados na primeira rodada foram todos resolvidos (auditoria da A1, 2026-10-28):
1. ~~Conta do `gh`~~ — resolvido: o fetch passou com o comando das regras comuns da main (`GH_TOKEN` da conta `gabrielsilva-sintetica` só naquele comando). A conta ativa do `gh` segue intocada.
2. ~~Mapeamento dos 8 ADRs (D1 a D8 para 001 a 008)~~ — aprovado. ADR-003 e D9 passaram a **decididos** (plano mestre `96e761c`).
2b. ~~Texto do contrato de comando~~ — corrigido na main (`b17c048`); cópia do pacote ressincronizada.
3. ~~`packages/README.md` e ausência de README em `docs/diario/execucoes/`~~ — aprovados.
4. ~~Contrato 08 × prompt sobre leitura de repositórios~~ — regra 4 corrigida na main (`b17c048`); nada do K2CON foi copiado para o painel.
5. ~~Pacote `@painel/contracts` como TypeScript puro, sem build~~ — aprovado.

## Sessões
### Sessão 1 — 2026-10-28 (Claude Code, camada worker)
- **Feito:** worktree; leitura da lista exata; T1 (manifestos da raiz); T2 (pacote de contratos: sync-schemas, geração de tipos, validadores Ajv 2020 + formats, 17 + 10 + 3 fixtures válidas, 40 inválidas com erro esperado, 3 arquivos de teste); T3 (ambiente com as 16 variáveis, infraestrutura, registro de mudanças, 8 ADRs, diário, integrações, README da raiz e de cada pasta); T4 (teste e conferências); atualização para o `a105a12` (ver Retomada).
- **Não feito e por quê:** nada pendente do escopo. O primeiro `git fetch` falhou por conta errada e foi refeito com o token da conta Sintetica por comando (ver Retomada). Não commitei (agente local). Não criei `apps/`, `services/`, `crates/`, `supabase/`, `agentes/`, `infra/` (pertencem a outras branches). `typecheck` e `cargo` na raiz só rodei no fim, como mandam as regras.
- **Teste rodado:** `npm -w packages/contracts test` (109 de 109) e `npm -w packages/contracts run typecheck` (limpo), depois de reinstalar do zero e de novo após o `a105a12` e o `b17c048`; busca de segredos (0 achados); `cargo metadata` com membros de mentira (ok, rodado antes do `a105a12`; o `Cargo.toml` não mudou).
- **O que o agente de merge deve conferir (costura de workspace):** `package-lock.json` e `Cargo.lock` únicos na raiz; `npm install` com `apps/painel`, `packages/ui` e `services/agente` presentes; `cargo metadata` com `crates/*` e `services/painel-api` presentes; `npm run contracts:test` ainda verde; as seções de `ENV_E_CHAVES.md` e `MUDANCAS_INFRA.md` escritas por A2, A3, A4 e C1.
- **Próximo ato:** merge da onda A (agente de merge); depois a onda B.
