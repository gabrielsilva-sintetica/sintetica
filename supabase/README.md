# `supabase/` — banco do painel A2A (Postgres no Supabase da Sintetica)

Projeto Supabase `sintetica-painel` (ref `kjybgnhplzzqtutsbcdw`, organização Sintetica, região São Paulo). Guarda o schema `painel` (20 tabelas) e as
funções pelas quais o Grok Bot escreve e lê direto no banco. Conexões, comandos e fluxo completo: `docs/integracoes/supabase.md`.

## Arquivos
| Caminho | Papel |
|---|---|
| `config.toml` | configuração da CLI (ambiente local). Expõe o schema `painel` na API para as chamadas por RPC |
| `migrations/` | três migrations: contrato 01 (tabelas, RLS, índices), contrato 01b (funções, avisos, permissões) e um endurecimento aditivo (revoga `service_role` nas tabelas). Ver `migrations/README.md` |
| `seed.sql` | dados iniciais (projetos da Sintetica, agentes, rótulos de conta). Pode rodar de novo sem duplicar |
| `tests/` | `verifica.sql` (prova as garantias), `run_local.sh` (teste local em Docker), `local_roles.sql`, `rest_remoto.sh` (teste pela API REST do remoto), `vault.sql` (Vault). Ver `tests/README.md` |

## Regras
- As duas primeiras migrations são cópia **literal** dos contratos em `painel/contratos/` (`01` e `01b`); a terceira é aditiva. Mudou o contrato, muda por **nova** migration, nunca editando a antiga depois de aplicada no remoto.
- Migration aplicada no remoto sobe com commit e push na hora.
- Nenhum valor de segredo aqui. Senha do banco e chaves ficam em `.env.local` (ignorado pelo Git) ou no cofre.
- `anon` e `authenticated` não têm privilégio nenhum no schema `painel`. `service_role` (a chave do Grok) só executa as funções do contrato 01b e **não tem permissão nas tabelas**.
- Nada de cliente: o seed só tem projetos da Sintetica.

## Conexões
Lido por: `painel-api` (conexão direta ao Postgres, papel dono) e Grok Bot (RPC com a chave de serviço). Criado e testado pela branch A2 (`feat/painel-supabase`).
