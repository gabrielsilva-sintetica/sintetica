# Infraestrutura do painel A2A — contas, projetos, ferramentas e acessos

```
Atualizado em: 2026-10-28
Mantido por:   quem mexer na infraestrutura. Toda mudança: linha em MUDANCAS_INFRA.md + este arquivo + commit e push na hora.
Regra de ouro: este arquivo diz QUEM, ONDE e COMO. Nunca o VALOR de senha, token ou chave.
Estado hoje:   nenhum recurso do painel foi criado ainda (nem banco, nem app no Fly, nem projeto na Vercel).
```

## 1. Mapa em uma tela
```
Gabriel (chat) ─► Vercel (Next.js, BFF) ─► Fly: um app, dois processos
                                            ├─ services/agente  (TypeScript, API do Claude)
                                            └─ services/painel-api (Rust: regras, fila, SSE, auditoria)
                                                     │ SQL
                                                     ▼
                                            Supabase (Postgres + Vault) ◄── centro de tudo
                                                     ▲
Grok Bot (computador compartilhado) ── CLI a2a ──► funções (RPC) do Supabase, chave de serviço
Colab e agentes em nuvem ── CLI a2a ──► porta secundária da API (token por agente)
Tudo vai para o GitHub (MDs, logs); arquivo grande só no Drive, quando houver necessidade.
```
Decisões por trás do desenho: `docs/arquitetura/` (ADRs 001 a 008).

## 2. Contas e logins
Todas as contas do painel são da **Sintetica**. Esta máquina também guarda logins de contas de outros clientes: **nunca** usar para o painel.

| Provedor | Conta / organização | Como não errar de conta |
|---|---|---|
| GitHub | `gabrielsilva-sintetica` (repositório privado `gabrielsilva-sintetica/sintetica`) | o `gh` guarda mais de uma conta e a **ativa pode ser outra**; confira com `gh auth status`. Em comando avulso, use o token da conta Sintetica só naquele comando (`GH_TOKEN`), sem trocar a conta ativa (a troca é global e atrapalha as outras sessões) |
| Supabase | organização **Sintetica**; um projeto por produto | login do Supabase CLI é um por vez nesta máquina; confirme a organização antes de criar projeto |
| Fly.io | conta Fly da Sintetica (decisão do Gabriel, 2026-10-27) | nada de cliente entra nessa conta |
| Vercel | time **Sintetica Solutions** | o CLI **sempre** com a configuração separada da Sintetica (`--global-config C:\Users\Gabriel\.vercel-sintetica --scope sintetica-solutions`); a configuração padrão e o conector Vercel global do Claude apontam para a conta de outro cliente: **não usar** |
| Anthropic (API) | workspace **Painel A2A** (Console) | registro das chaves em `a2a/api-claude/REGISTRO_DE_CHAVES.md` |
| Google Drive | a definir (autorização do Gabriel) | só arquivo grande; índice em MD no Git |

Criar qualquer recurso nessas contas exige **perguntar a conta, confirmar o nome e só então criar**; aprovação de um não vale para o próximo.

## 3. Recursos do painel
| Recurso | Estado | Quem cria | Observação |
|---|---|---|---|
| Repositório GitHub `gabrielsilva-sintetica/sintetica` | existe (privado) | — | a `main` só recebe commit do agente de merge |
| Projeto Supabase do painel | a criar | A2 | organização, nome, região e custo confirmados pelo Gabriel antes |
| App Fly do painel (um app, dois processos: API e agente) | a criar | C1 | conta, nome e custo confirmados antes |
| Projeto Vercel do painel | a criar | C1 | começa em `*.vercel.app`; domínio próprio e DNS só com OK do Gabriel e registro |
| Workspace Anthropic `Painel A2A` | existe | — | teto de uso mensal definido no Console |

Quando um recurso nascer, entra aqui com nome, região e data, e em `MUDANCAS_INFRA.md`.

## 4. Ferramentas locais
| Ferramenta | Versão | Observação |
|---|---|---|
| Node.js / npm | 24.19.0 / 11.17.0 | conferidas em 2026-10-28; `engines.node` da raiz exige 24 ou mais |
| Rust / cargo | 1.98.0 | conferida em 2026-10-28; `rust-toolchain.toml` fixa 1.98.0 com rustfmt e clippy |
| Git, `gh`, `flyctl`, Supabase CLI (npx), Vercel CLI (npx), Docker Desktop | — | versões não conferidas nesta sessão; registrar aqui quando forem usadas |

## 5. Segredos
Onde cada um vive, quem lê e quando foi trocado: **`ENV_E_CHAVES.md`**. Regras: nada em MD, log, packet, evento, commit, URL ou chat; Vault do Supabase para integrações; `fly secrets` e env sensível da Vercel para a infraestrutura (ADR-007).

## 6. Procedimentos (preencher quando o recurso existir)
Banco, API, interface e agentes ganham aqui os comandos de deploy e de consulta quando A2 e C1 criarem os recursos. Até lá, nenhum procedimento remoto existe.

## 7. Pendências de infraestrutura
1. Criar o projeto Supabase (A2): organização, nome, região, custo.
2. Criar o app no Fly e o projeto na Vercel (C1): contas, nomes, custos.
3. Trocar a chave `painel-dev` até 2026-11-20 e criar a `painel-prod` quando o app do Fly existir.
4. Domínio próprio do painel: decisão do Gabriel; começar em `*.vercel.app`.
