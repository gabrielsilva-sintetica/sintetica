# A2 — feat/painel-supabase

```
ID: A2            Onda: A (paralela)            Ferramenta: Claude Code (worker/Sonnet)
Branch: feat/painel-supabase    Slug: painel-supabase    ref_commit: ponta de `origin/main` no corte (onda A)
Depende de: nada      Libera: banco real para A3, A7, C1
Natureza: INFRA VIVA — migration e variável de ambiente sobem com commit e push na hora.
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Criar o banco do painel no Supabase da Sintetica, com o schema v1 do contrato aplicado, dados iniciais, Vault pronto e testes que provam as garantias (idempotência, RLS, constraints).

## Pendências do Gabriel (pergunte ANTES de criar qualquer coisa)
1. Conta e organização: confirmar **organização Sintetica** do Supabase (já usada pela K2CON).
2. **Nome do projeto** (sugestão: `sintetica-painel`), região (sugestão: São Paulo) e custo do plano (confirmar que não gera cobrança nova inesperada).
3. A senha do banco é gerada por você e guardada **só** em `.env.local` ou no cofre; ela não passa pelo chat.

## Ler (exatamente)
- `C:\dev\Sintetica\painel\contratos\01_schema_supabase_v1.sql`, `08_seguranca_acesso_e_segredos.md`
- `C:\dev\Sintetica\a2a\02_referencia_stack_k2con_para_o_painel.md` (seção Supabase)
- Somente leitura: `C:\dev\K2CON\supabase\` (listar; abrir o README e o `config.toml`) e `C:\dev\K2CON\docs\ambiente\INFRAESTRUTURA.md` (como a CLI foi usada, inclusive o truque de consulta remota por causa de IPv6)

## Touch
`supabase/**` · `docs/integracoes/supabase.md` · acrescentar linhas (só nomes) em `docs/ambiente/ENV_E_CHAVES.md` e `MUDANCAS_INFRA.md`.
## Do not touch
Qualquer coisa fora disso; o projeto Supabase da K2CON e qualquer banco de cliente (nem leitura de dados).

## Invariantes
- `0001` é o contrato 01 **literal** (se precisar mudar, pare e avise).
- O schema `painel` **não** pode ser exposto pela API REST/GraphQL do Supabase (fica fora de "exposed schemas"); RLS ligada e sem policy.
- Nenhum valor de segredo em arquivo. Valores de segredos de integração vão para o Vault.
- Seed só com projetos **da Sintetica** (`painel-a2a`, `veluna`, `aprendizado-frontend`, `sintetica-site`), agentes e rótulos de conta marcados `[CONFIRMAR]`. Nada de cliente.

## Tópicos
- **T1** `supabase/config.toml`, `migrations/<timestamp>_painel_schema.sql` (contrato 01), `seed.sql` idempotente (`on conflict do nothing`): agentes (`grok-bot-1`, `claude-code-a`, `claude-code-b`, `antigravity-1`, `gpt-1`, `cursor-cloud`, `colab-vm`, `painel-agente`) e contas (`claude-max-1`, `claude-max-2`, `antigravity-1`, `antigravity-2`, `gpt-plus-1`, `cursor-1`, `grok-1`, `colab-1` — só rótulo e estado).
- **T2** Teste local primeiro, em Postgres 16 no Docker: aplicar, reaplicar o seed, rodar `supabase/tests/verifica.sql` (idempotência de `events.idempotency_key`, constraints de status, RLS ligada nas 20 tabelas, papel `anon` sem acesso).
- **T3** Pedir as confirmações acima; criar o projeto e vincular (`supabase link`), aplicar a migration no remoto, rodar `verifica.sql` no remoto.
- **T4** Vault: habilitar, documentar o fluxo de criar/ler segredo por SQL **sem valores nos arquivos**; criar a função `painel.get_connection_secret(slug)` somente se o contrato precisar (senão, só documentar).
- **T5** `docs/integracoes/supabase.md` (projeto, região, como aplicar migration, como rodar o teste, como o `painel-api` se conecta: pooler em modo sessão), env table (`SUPABASE_PROJECT_REF`, `PAINEL_DATABASE_URL`, `SUPABASE_ACCESS_TOKEN`) e `MUDANCAS_INFRA.md`.
- **T6** Commit e **push** da branch (migration e env table são infra viva); informe o hash.

## Aceite
| id | verificação |
|---|---|
| A2-1 | No remoto: `select count(*) from pg_tables where schemaname='painel' and rowsecurity` = 20 (resultado colado) |
| A2-2 | Requisição REST com a chave `anon` às tabelas de `painel` não retorna dados (HTTP 404/401 ou vazio); resultado colado |
| A2-3 | Inserir 2 eventos com a mesma `idempotency_key` falha no segundo (resultado colado) |
| A2-4 | `verifica.sql` passa local e remoto (saída colada) |
| A2-5 | `git status` limpo, branch enviada ao GitHub (hash informado) e `grep` de segredos sem achados |

## Orçamento
Camada worker. Atenção ao custo do Supabase (confirmar antes de criar). Push: usar `GH_TOKEN` da conta `gabrielsilva-sintetica` por comando, sem trocar a conta ativa do `gh`.
