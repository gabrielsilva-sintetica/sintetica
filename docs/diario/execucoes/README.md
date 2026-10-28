# docs/diario/execucoes/

Um MD de execução por branch (`<ID>-<slug>--MD_EXECUCAO.md`) e um relatório por merge de onda (`MERGE-onda-<X>--RELATORIO.md`). Cada MD de execução traz: retomada, aceite com evidência, Ler / Touch / Do not touch, tópicos e sessões. Sem segredo.

Os MDs da onda A foram copiados para cá no merge, com os caminhos já corrigidos para o caminho principal (`C:\dev\Sintetica`).

## Arquivos
| Arquivo | O que é |
|---|---|
| `A1-painel-fundacao--MD_EXECUCAO.md` | Fundação do monorepo, pacote de contratos, ADRs e docs de ambiente |
| `A2-painel-supabase--MD_EXECUCAO.md` | Banco do painel no Supabase (migrations, testes, projeto criado) |
| `A3-painel-api-rust--MD_EXECUCAO.md` | API em Rust (`crates/a2a-core`, `services/painel-api`) |
| `A4-painel-agente-chat--MD_EXECUCAO.md` | Agente do chat (API do Claude), `services/agente` |
| `A5-painel-ui-base--MD_EXECUCAO.md` | Sistema de design, login e centro de comando (`packages/ui`, `apps/painel`) |
| `A6-painel-identidade-4k--MD_EXECUCAO.md` | Ativos visuais (`apps/painel/public/painel/`, `assets-src/painel/`) |
| `A7-grokbot-kit--MD_EXECUCAO.md` | Kit do Grok Bot e CLI `a2a` (`agentes/grokbot`) |
| `P1-painel-api-porta-interna--MD_EXECUCAO.md` | Correção pós-merge: porta interna da API conforme o contrato 06, mapeamento ferramenta → comando e repasse do chat |
| `P2-supabase-uso-rapido--MD_EXECUCAO.md` | Correção pós-merge: formato RPC do CLI, coleções e funções de organização, CLI de dados, buckets e guias dos agentes |
| `MERGE-onda-A--RELATORIO.md` | Relatório do merge da onda A (costuras, testes, pendências, próximo ato) |
| `capturas/` | Capturas de tela da A5 (375, 768 e 1440 px) |
| `qa-report.json` | Resultado do QA da A5 (axe, viewports, SSE, orçamento de bundle) |

## Conexões
Regras de execução e fechamento: `processo/` e `painel/branches/_REGRAS_COMUNS.md`. Índice geral do diário: `../README.md`.
