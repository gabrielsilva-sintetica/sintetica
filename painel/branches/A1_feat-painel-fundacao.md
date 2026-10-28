# A1 — feat/painel-fundacao

```
ID: A1            Onda: A (paralela)            Ferramenta: Claude Code (camada worker/Sonnet)
Branch: feat/painel-fundacao    Slug: painel-fundacao    ref_commit: ponta de `origin/main` no corte (onda A)
Depende de: nada      Libera: todas as costuras de workspace (feito no merge)
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Deixar o monorepo do painel pronto para as demais branches: manifestos de workspace, pacote de contratos (schemas + tipos + validadores + testes), documentação de arquitetura e a tabela viva de variáveis de ambiente (só nomes).

## Ler (exatamente)
- `C:\dev\Sintetica\painel\00_PLANO_MESTRE.md` (estrutura e ADRs a registrar)
- `C:\dev\Sintetica\painel\contratos\02_evento.schema.json`, `03_comando.schema.json`, `04_task_packet.schema.json`, `05_continuidade.schema.json`, `08_seguranca_acesso_e_segredos.md`
- `C:\dev\Sintetica\a2a\02_referencia_stack_k2con_para_o_painel.md`
- Somente leitura, para copiar o jeito: `C:\dev\K2CON\AGENTS.md`, `C:\dev\K2CON\package.json`, `C:\dev\K2CON\Cargo.toml`, `C:\dev\K2CON\docs\ambiente\` (listar e abrir só `INFRAESTRUTURA.md` e a env table)

## Touch
Manifestos da raiz (`package.json` com workspaces `apps/*`, `packages/*`, `services/agente`; `Cargo.toml` workspace com `crates/*` e `services/painel-api`; `rust-toolchain.toml`; `.editorconfig`; `.gitattributes`; acréscimos ao `.gitignore`; `README.md` da raiz) · `packages/contracts/**` · `docs/README.md`, `docs/ambiente/**`, `docs/arquitetura/**`, `docs/diario/README.md`, `docs/integracoes/README.md`.
## Do not touch
`apps/`, `services/`, `crates/`, `supabase/`, `agentes/`, `infra/`, `painel/`, `a2a/`, `contexto/`, `processo/`, `continuidade/`, qualquer repositório fora deste.

## Invariantes
- A fonte canônica dos schemas é `painel/contratos/`; `packages/contracts/schemas/` é cópia conferida por teste (nunca editada à mão).
- Nenhum valor de segredo em lugar nenhum. A env table traz nome, onde vive, quem lê, quando foi trocado.
- Os workspaces listam pastas que outras branches criam; não crie essas pastas.

## Tópicos
- **T1** Manifestos de workspace e arquivos de convenção da raiz (Node 24, Rust 1.98 como no K2CON).
- **T2** `packages/contracts`: script `sync-schemas` (copia de `painel/contratos`), geração de tipos TS a partir dos schemas, validadores (Ajv 2020 + formats) exportados, `fixtures/valid/*` e `fixtures/invalid/*` para evento (um por tipo), comando (um por `kind`), packet e continuidade; testes que provam: válidos passam, inválidos falham pelo motivo certo, a cópia é idêntica à fonte.
- **T3** Documentação: `docs/ambiente/{README,ENV_E_CHAVES,INFRAESTRUTURA,MUDANCAS_INFRA}.md` (tabela completa das variáveis do contrato de segurança), `docs/arquitetura/` com os ADRs 001 a 008 listados no plano mestre (um MD por ADR, formato curto: contexto, decisão, consequências), `docs/diario/README.md`, `docs/integracoes/README.md`, `README.md` da raiz.
- **T4** Teste do pacote e conferência das regras (segredos, MD em toda pasta criada).

## Aceite
| id | verificação |
|---|---|
| A1-1 | `npm install` na raiz do worktree e `npm -w packages/contracts test` passam (comando) |
| A1-2 | Existe fixture válida para os 17 tipos de evento, os 10 `kind` de comando, packet e continuidade; e ao menos 1 inválida por schema (arquivo existe) |
| A1-3 | Teste de igualdade entre `painel/contratos/*.schema.json` e `packages/contracts/schemas/*` passa (comando) |
| A1-4 | `ENV_E_CHAVES.md` lista todas as variáveis do contrato de segurança §3 e nenhum valor (grep) |
| A1-5 | ADRs 001–008 existem e cada um cabe em uma tela (arquivo existe) |
| A1-6 | `grep` de segredos sem achados (comando) |

## Orçamento
Camada worker; sessão curta (cerca de 1 hora). Sem chamadas pagas à API.
