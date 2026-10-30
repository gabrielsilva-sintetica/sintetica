# Infraestrutura do painel A2A — contas, projetos, ferramentas e acessos

```
Atualizado em: 2026-10-28
Mantido por:   quem mexer na infraestrutura. Toda mudança: linha em MUDANCAS_INFRA.md + este arquivo + commit e push na hora.
Regra de ouro: este arquivo diz QUEM, ONDE e COMO. Os valores de senha, token e chave ficam no cofre do painel (`painel.acessos`, `a2a acesso`) e nos `.env`.
Estado hoje:   painel no ar (2026-10-28): banco no Supabase, backend no Fly, interface na Vercel.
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
| Recurso | Estado | Detalhe |
|---|---|---|
| Repositório GitHub `gabrielsilva-sintetica/sintetica` | existe (privado) | monorepo do painel; front-end em `gabrielsilva-sintetica/aprendizado-frontend` |
| Projeto Supabase `sintetica-painel` | no ar | ref `kjybgnhplzzqtutsbcdw`, São Paulo; schema `painel` (22 tabelas, 39 funções); buckets `evidencias-agentes`, `logs-agentes`, `artefatos-painel`, `continuidade-agentes`; 10 conexões cadastradas |
| App Fly `sintetica-painel` | no ar | organização `personal`, região `gru`, uma máquina `shared-cpu-1x` 512 MB sempre ligada com a API (porta 8080) e o agente (8081); volume `painel_work` (1 GB) em `/work`; https://sintetica-painel.fly.dev |
| Projeto Vercel `sintetica-painel` | no ar | time `sintetica-solutions`, raiz `apps/painel`; https://sintetica-painel-olive.vercel.app; domínio próprio só com OK do Gabriel |
| Workspace Anthropic `Painel A2A` | existe | chave `painel-dev` em uso (a chave não expira) |
| Rotinas do Vega | no ar desde o deploy de 2026-10-28 (C2) | agendador `services/painel-api/src/rotinas.rs` dentro da API no Fly, uma volta por minuto, horários de Brasília; tabela `painel.vega_routines`: `clientes-diario` (07:30 todo dia) e `crm-semanal` (segunda 08:00). Cada execução abre uma conversa no Chat. `PAINEL_ROTINAS=off` desliga só o agendador |
| Google Drive | ligado | conta `silva.gab.music539@gmail.com`, projeto Google Cloud `sintetica-painel-a2a`, escopo `drive` |

Quando um recurso nascer, entra aqui com nome, região e data, e em `MUDANCAS_INFRA.md`.

## 4. Ferramentas locais
| Ferramenta | Versão | Observação |
|---|---|---|
| Node.js / npm | 24.19.0 / 11.17.0 | conferidas em 2026-10-28; `engines.node` da raiz exige 24 ou mais |
| Rust / cargo | 1.98.0 | conferida em 2026-10-28; `rust-toolchain.toml` fixa 1.98.0 com rustfmt e clippy |
| Git, `gh`, `flyctl`, Supabase CLI (npx), Vercel CLI (npx), Docker Desktop | — | versões não conferidas nesta sessão; registrar aqui quando forem usadas |

## 5. Segredos
Onde cada um vive, quem lê e quando foi trocado: **`ENV_E_CHAVES.md`**. Regras: nada em MD, log, packet, evento, commit, URL ou chat; Vault do Supabase para integrações; `fly secrets` e env sensível da Vercel para a infraestrutura (ADR-007).

## 6. Procedimentos
- **Backend (API + agente):** `bash infra/deploy.sh` (lê `~/.sintetica/painel-prod.env`; cria volume, importa segredos, faz o deploy remoto no Fly). Logs: `flyctl logs -a sintetica-painel`. Entrar: `flyctl ssh console -a sintetica-painel`.
- **Interface:** `bash infra/deploy-web.sh` (token da Vercel do mesmo arquivo; variáveis `PAINEL_API_URL` e `PAINEL_PROXY_KEY` do projeto).
- **Banco:** `npx supabase@2.121.0 db push --db-url "<pooler>" --include-all` (migrations em `supabase/migrations`).
- **Criar ou trocar a senha do painel:** `flyctl ssh console -a sintetica-painel -C "env PAINEL_SENHA=... criar-usuario gabriel"`.
- **Todos os valores (chaves, tokens, logins):** MD privado `C:\dev\Sintetica\ACESSOS_E_CHAVES.local.md`, fora do Git, gerado por `python infra/gerar-acessos.py`.
- **Alerta de validade das chaves:** tela Conexões e faixa no topo do painel (campo `expires_at` de cada conexão).

## 7. Pendências de infraestrutura
1. Domínio próprio do painel: decisão do Gabriel; hoje em `*.vercel.app`.
2. Conexão `colab` fica `unknown` na tela (é CLI local, sem endereço para checar).
