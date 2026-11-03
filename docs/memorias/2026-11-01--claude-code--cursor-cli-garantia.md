# Cursor: auditoria e garantia (01/11/2026)

Resumo para o Vega e o próximo agente. Detalhes e números em `docs/integracoes/cursor.md` §6.

- A CLI `agent` da VPS funciona (conta cursor-2, login `gabrielsilva@sinteticasolutions.com.br`): leitura 6 s, código 6 s, `--mode plan` sem tela volta vazio (usar `--mode ask`).
- cursor-1 (Gmail) está no limite semanal da CLI até ~06/11; a API dele ainda responde 200.
- O executor-vps ganhou (na branch, ainda não na main) o motor `cursor` (tipos `cursor-leitura`, `cursor-plano`, `cursor-codigo`), com queda cursor-2 → cursor-1 → Claude Code. Antes não existia.
- Testado pela fila real: 60 s, 30 s e 64 s; queda real para o Claude Code testada com chave inválida (3 s).
- Conexões: linhas `cursor-sintetica` e `cursor-cli` criadas (migration 20261101050000, aplicada em produção). A checagem da CLI está no Rust e só vale no Fly após deploy.
- Para terceirizar texto simples: agente `edwin` (prompt cru) + `ref.tipo = cursor-leitura`; `spider` carrega a persona e gasta 2 M tokens de entrada.
- O executor em produção segue no repositório principal (sem o motor) até o merge desta branch na main; o motor foi testado a partir de um worktree da branch e o `ExecStart` voltou ao normal. Depois do merge: `git pull` em /srv/sintetica/sintetica, reiniciar `executor-vps` e deploy da painel-api no Fly para a checagem `cursor-cli`.

## Atualização (02/11): leitura de repositório do Vega pela CLI
- Causa da falha vista no Vega (Cursor "sem acesso ao repositório"): `repo_pelo_cursor` seguia o follow-up em agentes antigos da API do Cursor; ocupados os dois da cursor-2, caía em agentes de nuvem da cursor-1 (snapshot sem o repo, conta sem cota). Dedução, não reproduzida.
- Correção (na main, no Fly e no `painel-agente` da VPS): `repo_pelo_cursor` grava o pedido na fila (`cursor-leitura` ou `cursor-codigo`) e a CLI `agent` roda no clone da VPS; para `sintetica` e `aprendizado-frontend` não usa API nem Cloud Agent.
- Prova (ferramenta real, painel de produção, sem modelo): 3 leituras diferentes em 12 s, 12 s e 9 s, conta cursor-2, com caminhos exatos (`services/executor-vps/src/*`, `supabase/migrations/20261101055000_painel_conexoes_cursor.sql`, `processo/08_...md` e seus títulos).
- A CLI lê o clone da VPS como está (modo ask não faz `git fetch`); o timer `atualizar-repos` mantém o clone.
