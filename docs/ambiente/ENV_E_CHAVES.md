# Variáveis de ambiente e chaves do painel (tabela viva) — linhas do Supabase (branch A2)

```
Regra:  uma linha por variável. Só NOMES, onde vive, quem lê e quando foi trocada. Valor nunca.
Nota de merge: esta versão nasceu na branch A2 só com as variáveis do Supabase. A branch A1 (fundação) cria a tabela completa
        (contrato 08, seção 3): no merge, mantenha a versão da A1 e acrescente/atualize estas linhas.
Estados: planejada (nome reservado; nenhum código lê ainda) · ativa (algum código ou comando lê) · obsoleta (não apagar a linha).
```

## Supabase (A2)
| Nome | Estado | Onde vive | Quem lê | Trocada em |
|---|---|---|---|---|
| `SUPABASE_PROJECT_REF` | ativa | `.env.local` de quem faz deploy (identificador do projeto `sintetica-painel`, não é segredo) | Supabase CLI (`link`, `db push`, `db query`, `config push`) | — (projeto criado em 2026-10-28) |
| `SUPABASE_DB_PASSWORD` | ativa | `.env.local` de quem faz deploy (senha do banco; a CLI lê este nome) | Supabase CLI (`link`, `db push`) | 2026-10-28 (gerada na criação do projeto) |
| `SUPABASE_ACCESS_TOKEN` | planejada | só na máquina de quem faz deploy; hoje a CLI usa o login salvo no cofre do Windows | Supabase CLI | — |
| `PAINEL_DATABASE_URL` | planejada | `fly secrets` (conexão direta ou pooler em modo sessão, por causa do `LISTEN`; ver `docs/integracoes/supabase.md`) | `painel-api` | — |
| `A2A_SUPABASE_URL` | ativa (no `.env.local` da A2); **planejada** no computador do Grok | `.env.local` da A2 e, depois, o ambiente do computador do Grok Bot (a URL não é segredo) | CLI `a2a`; `supabase/tests/rest_remoto.sh` | — |
| `A2A_SUPABASE_KEY` | ativa (no `.env.local` da A2); **planejada** no computador do Grok | `.env.local` da A2 e, depois, o ambiente do computador do Grok Bot (chave `service_role` do projeto; o Gabriel copia do painel do Supabase) | CLI `a2a`; `supabase/tests/rest_remoto.sh` | — (chave do projeto, criada em 2026-10-28) |
| `SUPABASE_ANON_KEY` | ativa | `.env.local` da A2 (chave pública `anon`; só o teste usa) | `supabase/tests/rest_remoto.sh` | — |

Notas:
- A chave de serviço só executa as funções do contrato `01b`; não tem permissão nas tabelas do `painel`. Se o computador do Grok for comprometido, trocar a chave no painel do Supabase, atualizar `A2A_SUPABASE_KEY` e registrar a troca em `a2a/api-claude/REGISTRO_DE_CHAVES.md`.
- Segredos de integração (Sim Studio, Cursor, Colab, Resend etc.) ficam no Supabase Vault; o banco guarda só o nome (`connections.secret_name`). Fluxo em `docs/integracoes/supabase.md`. Hoje o Vault está vazio.
- O inventário completo (para que serve cada chave, onde obter e trocar) está em `docs/integracoes/supabase.md`, seção "Chaves e segredos".
