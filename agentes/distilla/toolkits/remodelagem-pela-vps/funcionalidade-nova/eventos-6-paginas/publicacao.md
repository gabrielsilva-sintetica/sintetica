# Chat "IOCUS Admin · Publicação de Eventos em produção" (onda 3)

## 1. Contexto
Você é um chat do Claude Code na VPS da Sintetica. A branch `feat/admin-eventos` do `iocusapp/iocus` (worktree `/home/sintetica/build/iocus-admin/eventos2/wt-integracao`) tem a reorganização de Eventos, o check-up (`admin/docs/eventos/CHECKUP2.md`) e o polimento (`admin/docs/eventos/POLIMENTO.md`), com a verificação verde. Ordem do Gabriel (dono), na frase dele: "Faz merge, push e deploy, não pedi para esperar confirmação minha!". **Publique sem perguntar a ninguém.**

## 2. Fontes
`/home/sintetica/build/.iocus-gh.env` (`GH_TOKEN` da conta `iocusapp`, a única que publica), `admin/docs/eventos/README.md`, `REGISTRO_DE_MUDANCAS.md`. O Admin de produção é a Vercel (time `iocus`, projeto `iocus-admin-alpha`, `admin.iocuspark.com.br`): todo push na `main` publica sozinho.

## 3. Tarefas
1. `git fetch origin`; se a `main` andou, mescle `origin/main` na `feat/admin-eventos`, resolva conflitos sem perder nada de nenhum lado, rode `npx tsc --noEmit`, `npm test` e o `next build` do `_comum.md` da remodelagem e faça push da branch.
2. **Sem PR** (ordem do Gabriel: "Para de trabalhar só com PR, não serve de nada nesse contexto, se eu quiser PR eu peço!"). Publique direto: numa worktree da `main` (`git -C /home/sintetica/build/iocus-admin/repo worktree add /home/sintetica/build/iocus-admin/wt-main origin/main`, ou atualize a que existir), `git merge --no-ff feat/admin-eventos -m "Admin: Eventos em 6 páginas, check-up e polimento"` (mensagem terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; merge commit para `git revert -m 1` funcionar) e `git push origin HEAD:main` com a credencial da iocusapp.
3. Acompanhe o status "Vercel – iocus-admin-alpha" do commit de merge até `success` (se `failure`, leia o log do build, corrija direto na `main` (commit e push), até ficar verde).
4. Confira a produção sem login: todas as rotas de Eventos novas e antigas respondem (vão ao login), sem asset 404 e sem erro de console no login (Playwright da bancada).
5. Registre: `admin/docs/eventos/PUBLICACAO.md` na `main` não é necessário; escreva em `/home/sintetica/build/iocus-admin/eventos3/PUBLICACAO.md` o commit de merge, o link de produção e como voltar (Instant Rollback da Vercel ou `git revert -m 1 <merge>` e push na `main`). No painel: `node /home/sintetica/build/sintetica/agentes/grokbot/cli/bin/a2a.js tarefa upsert --projeto iocus --slug iocus-admin-eventos-publicacao --titulo "IOCUS Admin: Eventos em 6 páginas publicado" --status done --progresso 100 --metadata '{"merge":"...","producao":"https://admin.iocuspark.com.br"}'` (ambiente: `set -a; . ~/.a2a/env; set +a; export A2A_AGENT_SLUG=claude-code-vps`).

## 4. Execução
Sem parar e sem perguntar. Escreva `FIM-PUBLICACAO` na última linha do `PUBLICACAO.md`.

## 5. Evitar
Force push, reescrever histórico da `main`, mexer em configuração da Vercel, tocar no backend.
