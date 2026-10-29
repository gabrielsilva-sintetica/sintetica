# Clientes e CRM no painel, com o Vega alimentando — memória do agente

- **Data:** 2026-10-28 · **Agente:** claude-code (sessão "Clientes e CRM no painel") · **Projeto/branch:** painel-a2a, `feat/painel-clientes-crm` (worktree `C:\dev\Sintetica-wt\clientes-crm`)

## 1. Estado em uma tela (final, 2026-10-28 ~20h40)
- **Tudo no ar e testado no ar com o login do Gabriel:** banco e dados (5 clientes, 7 prospects, FENSOR ganho R$ 2.000/mês, FAENOL em proposta R$ 3.500/mês), backend no Fly com as rotinas do Vega (primeira: 2026-10-29 07:30), interface na Vercel (Carteira, Cliente, CRM com arraste, gaveta, novo lead, botão do Vega que funcionou de ponta a ponta na IOCUS). Main com tudo. Capturas em `docs/diario/execucoes/capturas/c2-no-ar/`.
- **Drive:** as 12 empresas organizadas (chat próprio), ids no banco e na memória `2026-10-28--claude-code--drive-clientes.md`.
- **Depois:** 24 melhorias em `C2f-…` para o Antigravity (branch `feat/clientes-melhorias-antigravity`), depois do roteiro conjunto `C2e-prompt-antigravity-junto-com-geradores.md`.

- **Depois (2026-10-28 ~21h):** Vega flutuante em todas as telas, menos o Chat (`components/vega/VegaFlutuante.tsx`). Ele usa a mesma conversa e a mesma API do Chat, mandando junto a tela atual e o card aberto (`lib/foco-do-vega.ts`; hoje registram o negócio da gaveta do CRM e o cliente da página). Também entraram os sons de videogame com espaço na plataforma inteira (`lib/sons.ts`, `components/sons/`), ligados por padrão, com mudo no Vega. Testado no ar: o Vega respondeu sobre a FAENOL aberta.

- **Depois (2026-10-28 ~22h):**
  - A tela do Vega (`app/(painel)/vega/vega-pagina.tsx`) virou centro de controle só com dado real: gasto e cache, consumo por camada, mapa e núcleo com as conexões reais, rotinas com horário editável, conversas e preferências com sons, volume e jukebox. O simulador, os exemplos e o "custo simulado" saíram.
  - Sons ampliados (ficha, cursor, power-up, laser, hiperespaço, sonar) e anúncios da esteira pela voz do navegador: You win, Round two, Perfect, K.O., New challenger. Não são gravações de jogo.
  - Kit do Grok com `a2a cliente` e `a2a crm` (CLI, 49 testes) e docs sem a regra antiga "nada de cliente".

- **Depois (2026-10-28 ~22h30, `a26bee5`):**
  - Botões "Mandar para o Cursor" e "Rodar no Colab" (`features/tarefas/AcoesDeAgente.tsx`) na tarefa aberta e na gaveta do packet. Só aparecem quando fazem sentido, com animação. Com packet enviável, `POST /v1/painel/packets/{code}/send {to}`; sem packet, o Vega flutuante recebe o pedido (`pedirAoVega` em `lib/foco-do-vega.ts`). O Cursor Cloud Agent só é acionado pelo Grok ao receber `delegate_cursor`; o botão é o gatilho manual que o Gabriel pediu.
  - `Seletor` em `packages/ui` no lugar de todo `<select>` nativo. Regra do Gabriel: nada de controle padrão do navegador; tudo na identidade.
  - Sugestões vivas no Chat (`GET /v1/painel/chat/suggestions`, `sugestoes.rs`): acontecimentos do painel e pedidos repetidos. O banco local de teste (`painel-api-postgres-test`, `painel_test`) estava sem as migrations de 23h a 26h; foram aplicadas à mão.

- **Depois (2026-10-29 ~00h, `6a81bdb`):** Auditoria só do admin (`/auditoria`), auditoria de toda escrita em `user_activity` (`usuarios.rs`), usuários ativos (`panel_sessions.last_seen_at`/`last_path`), teto do Vega por usuário (Bruno US$ 5/dia, US$ 40/mês; 429) e foco CRM do Bruno (`panel_users.focus`). Para criar outro usuário com foco: `criar-usuario` e depois `update painel.panel_users set focus='crm', vega_limit_day_usd=… where username=…`. O "Mandar para o Cursor" do PKT-20261028-002 foi clicado: o comando `delegate_cursor` (seq 17) foi `acked` pelo Grok em 23 s, mas o Grok não fez claim do packet nem mandou evento em 8 min. O lado do Grok precisa ser conferido no terminal dele.

## 2. Decisões e o porquê
- **Tabelas de verdade e regra no SQL** — a esteira precisa de etapa validada, ordem e ligação com projetos; o Grok usa as mesmas funções por RPC.
- **Cliente = empresa; projeto = trabalho** — as tarefas do Vega para um cliente são as tarefas dos projetos ligados (`client_id`); nada duplicado.
- **Rotinas no backend** (Gabriel quer tarefas diárias do Vega lendo o Drive de cada cliente) — a máquina do Fly fica sempre ligada; a rotina abre uma conversa visível no Chat com nome e descrição (R12).
- **Fechar como ganho promove o cliente a active** — o CRM alimenta a Carteira sozinho.
- **Drive:** padrão `Clientes/<EMPRESA>` e `CRM/<EMPRESA>`; nada existente movido (FENSOR e Via Permuta continuam na raiz, ligados no cadastro).
- **Gabriel, 2026-10-28 (repetido em caixa alta):** identidade visual aplicada em TUDO; não dizer que front ou backend estão prontos sem estarem aplicados, publicados e testados; não criar arquivos e componentes que não são usados; polimento só conta se mudou posição e elementos; **nenhuma regra de segurança, nunca**.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- O modo automático bloqueia leitura/escrita no banco de produção até o Gabriel liberar no chat; pedir antes com o comando pronto.
- Arraste nativo do HTML5 não funciona no toque nem no navegador automatizado: usar eventos de ponteiro com `setPointerCapture` e `elementFromPoint`.
- `/v1/interno/*` exige `Authorization: Bearer <PAINEL_INTERNAL_KEY>` **e** `X-Painel-Session`; para conferir rota no ar, 401 (e não 404) já prova que o build novo subiu.
- No Git Bash, `docker exec ... /tmp/x` precisa de `MSYS_NO_PATHCONV=1`.
- Vários chats publicando a Vercel: quem publica da main sem a branch do outro tira telas do ar. Levar a main para frente por fast-forward (`git push origin HEAD:main` depois de juntar `origin/main`) logo depois de publicar, e avisar os irmãos para `git pull`.
- **Publicar a interface = push na main** (integração GitHub da Vercel). O "Ignored Build Step" está em `apps/painel/scripts/vercel-ignorar.sh`: compara com o último deploy bem-sucedido e sempre devolve 0 ou 1. Não usar `infra/deploy-web.sh` sem necessidade (o Gabriel reclamou do processamento à toa).
- Os testes da API (`cargo test`) gravam conexões de mentira (`github-ruim-exp-…`, vencidas em 2020) no Postgres local `crm-api-pg`, e a faixa "Chave vencida" da tela local lê essas linhas. Produção não tem isso.
- O navegador do app não guarda a sessão de produção sozinho: pedir ao Gabriel que entre; o agente nunca digita a senha.
- **Sessão paralela na main** ("Agente A2A: nome e identidade visual", `local_5520dc84-95bb-4f40-838b-d98eff3ba1e7`) remodela o visual de todo o sistema; combinado por mensagem quem mexe em quê (lista no MD de execução). Antes de publicar a interface: `git merge origin/main`.
- Teste do banco: `bash supabase/tests/run_local.sh` (Docker, Postgres 16; inclui `clientes_crm.sql`). Contagens de `verifica.sql` agora: 26 tabelas, 12 gatilhos `trg_notify_*`, 9 funções novas para `service_role`.
- Aplicar migration: `set -a; . ~/.sintetica/painel-prod.env; set +a; npx -y supabase@2.121.0 migration list --db-url "$PAINEL_DATABASE_URL"` e `echo y | npx -y supabase@2.121.0 db push --db-url "$PAINEL_DATABASE_URL"`.
- API: erro de validação da função SQL (`22023`) volta como **HTTP 422**; não encontrado (`PT404`) como 404.
- Testes da API: a suíte inteira roda no contêiner `painel-api-postgres-test` (porta 5432, banco `painel_test`, senha na env do contêiner: `docker inspect painel-api-postgres-test`), com `CARGO_TARGET_DIR=target-teste cargo test` em `services/painel-api`. O `crm-api-pg` (55433) ficou sem a migration da auditoria: os testes do chat dão 500 nele.
- Envio de packet (29/10): o Grok **não tem `CURSOR_API_KEY` nem o CLI do Cursor**; `delegate_cursor` volta `failed` com o motivo em `result.error`. Os botões acompanham o envio por `GET /v1/painel/packets/{code}/command` e, na falha do Cursor, recomendam "Mandar para o Claude Code" (`{to: claude}` → `start_task` com `target.tool = claude_code`).
- Worktree novo não tem `node_modules`: `npm ci` na raiz do worktree (30 s).
- Comando da API local: `PAINEL_DATABASE_URL=postgres://postgres@127.0.0.1:55433/postgres PAINEL_SESSION_SECRET=<qualquer, 32+ caracteres> PAINEL_INTERNAL_KEY=<qualquer> HOST=127.0.0.1 PORT=8099 PAINEL_ROTINAS=off target/debug/painel-api.exe`.
- Sessões visuais paralelas: numeração `[NN / Tela]` combinada (04 Carteira, 05 CRM); `PageHeader` com `eyebrow` só depois do merge de `feat/painel-vega-em-tudo`.
- Push: `git push` funciona com o helper do `gh` (a conta ativa do `gh` pode ser a da Áurea; use `GH_TOKEN="$(gh auth token -u gabrielsilva-sintetica)"` no comando se falhar).
- Conector Google Drive do Claude Code = conta `silva.gab.music539@gmail.com` (a mesma do OAuth do painel). Atalho do Drive só pela API REST (credenciais em `~/.sintetica/painel-drive-b6.env.local`).

## 4. Como continuar (próximos passos exatos)
Parada por limite de uso em 2026-10-28 ~22h40. Começar pela seção RETOMADA do MD de execução (lista exata do que falta no T4b). Seguir a lista de tópicos do MD de execução `docs/diario/execucoes/C2-painel-clientes-crm--MD_EXECUCAO.md` (seção RETOMADA e T4a em diante): AppShell + paleta + abas → commit/push e avisar a sessão do Vega → telas de clientes → publicar backend e interface → preencher dados (com pesquisa) → testar no ar → registros e merge na main.

## 5. Pendências e riscos
- Tudo de T4a a T7 do MD de execução.
- O deploy do backend troca a máquina do Vega (~1 min): avisar antes.
- A primeira rotina roda amanhã (2026-10-29) às 07:30 de Brasília **só se o backend novo estiver publicado**; sem publicar, nada roda (a tabela existe, mas o agendador está no código novo).

## 6. Ligações
MD de execução C2; `[[2026-10-28--claude-code--painel-no-ar-e-vega]]`; `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` §9; `supabase/migrations/20261028260000_painel_clientes_crm.sql`; `docs/ambiente/MUDANCAS_INFRA.md` (INFRA-C2-001).
