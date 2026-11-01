# Cursor: auditoria e garantia (01/11/2026)

Resumo para o Vega e o próximo agente. Detalhes e números em `docs/integracoes/cursor.md` §6.

- A CLI `agent` da VPS funciona (conta cursor-2, login `gabrielsilva@sinteticasolutions.com.br`): leitura 6 s, código 6 s, `--mode plan` sem tela volta vazio (usar `--mode ask`).
- cursor-1 (Gmail) está no limite semanal da CLI até ~06/11; a API dele ainda responde 200.
- O executor-vps ganhou (na branch, ainda não na main) o motor `cursor` (tipos `cursor-leitura`, `cursor-plano`, `cursor-codigo`), com queda cursor-2 → cursor-1 → Claude Code. Antes não existia.
- Testado pela fila real: 60 s, 30 s e 64 s; queda real para o Claude Code testada com chave inválida (3 s).
- Conexões: linhas `cursor-sintetica` e `cursor-cli` criadas (migration 20261101050000, aplicada em produção). A checagem da CLI está no Rust e só vale no Fly após deploy.
- Para terceirizar texto simples: agente `edwin` (prompt cru) + `ref.tipo = cursor-leitura`; `spider` carrega a persona e gasta 2 M tokens de entrada.
- O executor em produção segue no repositório principal (sem o motor) até o merge desta branch na main; o motor foi testado a partir de um worktree da branch e o `ExecStart` voltou ao normal. Depois do merge: `git pull` em /srv/sintetica/sintetica, reiniciar `executor-vps` e deploy da painel-api no Fly para a checagem `cursor-cli`.
