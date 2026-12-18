**Estado do Git (fechamento do commit da onda B):** branch `main`, um commit único com B1, B2, B3, B4, B5, B6 (com as correções de segurança), B7 e B10, a partir de `3277194`; árvore limpa depois do commit; push feito com a conta `gabrielsilva-sintetica`. A ponta exata está em `git log -1`.

# Merge da onda B — relatório

Feito pelo orquestrador (Claude Code, 2026-10-28) a pedido do Gabriel ("joga tudo na main"). Ordem de entrada: B4 → B5 → B6 → B7 → B1 → B2 → B3 → B10. A **B8** (Vega) segue na própria branch `feat/painel-vega`, em outra sessão, e entra depois; a **B9** (ligação real das telas) é a próxima.

## 1. O que entrou
| Frente | Pasta(s) | Como entrou |
|---|---|---|
| B4 Colab | `agentes/colab/`, `docs/integracoes/colab.md` | cópia (sem `tests/_tmp`); decisão da credencial do GitHub registrada em `colab.md` |
| B5 Cursor | `agentes/cursor/`, `docs/integracoes/cursor.md` | cópia |
| B6 Drive | `crates/conector-drive/`, `docs/integracoes/drive.md` | cópia **já com as correções da auditoria**: lixeira por padrão, pasta raiz protegida, escape da consulta, IDs validados; `Cargo.lock` regenerado pelo Cargo |
| B7 visual | `packages/ui/**` (só acréscimos), shell, login, ativos aplicados, `docs/integracoes/painel-visual.md` | patch (`git apply --3way`) sobre a `main` |
| B1 chat | `apps/painel/app/(painel)/chat/`, `apps/painel/features/chat/` | cópia; `run_chat_qa.cjs` (estava na raiz) foi para `apps/painel/tests/qa/` |
| B2 tarefas | projetos, tarefas, agentes, execuções + `features/` | cópia |
| B3 operação | colab, continuidade, conexões, custos + `features/` | cópia |
| B10 agente v2 | `services/agente/**`, `services/painel-api/**` | patch: 10 ferramentas novas, rotas internas de repositório e coleções, ação `apagar_registro`, **piloto automático**, correção da tarefa duplicada do `rascunhar_packet` |
| Docs | `docs/integracoes/README.md`, `docs/ambiente/ENV_E_CHAVES.md` (só nomes), MDs de execução B1–B7 e B10 em `docs/diario/execucoes/` | somados |

Nenhuma colisão de arquivo entre as branches. O `qa-report.json` da A5 que o B7 sobrescreveu entrou como `qa-report-B7.json` (o da A5 fica intacto).

## 2. Testes (uma rodada, na `main` integrada)
| Teste | Resultado |
|---|---|
| `npm run typecheck` (todos os workspaces) | limpo |
| `next build` de `apps/painel` | 13 rotas, a maior `/chat` com **127 kB** gz (orçamento 170); login 109 kB |
| `cargo test --workspace` (Postgres 16 do Docker com as 4 migrations reais) | tudo verde: `a2a-core` 8, `conector-drive` 2 + 8 + 6 (1 teste real ignorado), `painel-api` unitários 6, `interno_v2` 13, `porta_interna` 19, `chat` 6, `integracao` 8 |
| `npm run contracts:test` | 109/109 |
| `npm test -w @sintetica/agente` | 105/105 |
| `agentes/cursor` | 7/7 |
| CLI `a2a` (`agentes/grokbot/cli`) | 38/38 |
| `agentes/colab` | 5 unitários + 16 validações de schema; job real no Colab (CPU) já provado antes do merge |
| `grep` de segredos nos 290 arquivos do commit (padrão do contrato 08) | 0 achados |

Um teste antigo da A3 (`integracao.rs`) assume o modo com botão; como o piloto automático virou o padrão, o teste agora liga o modo com botão explicitamente.

## 3. Auditoria das branches B e o que foi corrigido
- **B6:** `delete_file` apagava de vez e aceitava a raiz; a busca não escapava a barra invertida (injeção de condição na consulta); IDs sem validação. Corrigido e testado (6 testes novos).
- **B10 (nova):** o agente só lia MDs do espelho do banco; ganhou leitura de código do repositório (GitHub), coleções do Supabase, conexões e pendências; teste vivo com a chave real: US$ 0,45 em 5 turnos.
- **Tarefa duplicada:** `rascunhar_packet` criava uma segunda tarefa; agora assume a existente.
- **Piloto automático:** `PAINEL_AUTOAPROVAR` (padrão `*`): a API aprova na hora as ações com confirmação e o agente segue o turno sem esperar clique; a auditoria registra o ator `policy`.

## 4. O que ficou de fora e por quê
- **B8 (Vega):** em outra sessão; entra quando o Gabriel fechar o polimento.
- **B9:** ainda não feita. As telas funcionam como protótipo, mas **não estão ligadas ao sistema**: o chat do B1 em modo real é um esboço (só lê `text`, usa conversas fixas e manda um corpo que a API rejeitaria) e o proxy do BFF segura a resposta inteira, então não faz streaming; B2 mostra dado de teste quando a API falha; B3 (Colab, Continuidade, Conexões, Custos) importa dados de demonstração. O prompt está em `painel/branches/B9_feat-painel-ligacao-real.md`.
- **Verificar conexão:** a rota do painel só marca `ok` sem checar nada; entra na B9 (T6b).
- **B10 T4 (Drive no agente):** as ferramentas do Drive para o agente (listar, buscar, ler texto) ficam para depois; o conector já está na `main`.
- **B5-5:** delegação real ao Cursor aguarda saber qual interface a conta tem.

## 5. Pendências do Gabriel
1. Colocar `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` na máquina do Grok (o arquivo pronto está em `agentes/grokbot/.env.grok`, ignorado pelo Git) e colar o prompt de ativação (`agentes/grokbot/PROMPT_DE_ATIVACAO_DO_GROK.md`).
2. Renovar o token `a2a-colab-logs` até 2026-11-27 e a chave `painel-dev` da Anthropic até 2026-11-20.
3. Decidir a organização do Fly (`personal` ou uma "sintetica") e fazer o login da Sintetica na Vercel (C1).
4. Roxo oficial (`#a855f7` ou `#B1AAE4`) e orçamento do login (109 kB contra 90).

## 6. Higiene (nada foi apagado; aguarda o OK do Gabriel)
Worktrees removíveis depois do OK: `colab-runner`, `cursor-delegacao`, `painel-drive`, `painel-polimento-visual`, `painel-chat-ui`, `painel-tarefas-ao-vivo`, `painel-telas-operacao`, `painel-agente-v2`. **Ficam:** `main`, `painel-vega` (B8) e `painel-ligacao-real` (B9, em andamento). Sobras do Docker local: container `a2a-e2e-pg` e `painel-api-postgres-test`.

## 7. Próximo ato
B9 (ligar chat e telas à API real, sem dado falso) em cima desta `main`; depois C1 (deploy no Fly e na Vercel).
