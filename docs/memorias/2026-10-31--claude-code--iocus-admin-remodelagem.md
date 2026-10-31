# IOCUS Admin: remodelagem visual pela frota da VPS (31/10/2026)

Pedido do Gabriel: Admin da IOCUS Park em alto nível de front-end, brandbook da IOCUS, família do WebApp e do site, liberdade para remodelar, **nenhuma função pode parar**, execução sem parar, MD de toda modificação para voltar versão; depois do check-up dele, resultado para o Spider e a Distilla.

- **Feito:** branch `feat/admin-remodelagem` no GitHub `iocusapp/iocus` (ponta `8372b95`, 66 commits, 224 arquivos), mesclada pelo PR #239. Preview da Vercel (time `iocus`, projeto `iocus-admin-alpha`): `https://iocus-admin-alpha-jlye3i7np-iocus.vercel.app` (pede login da Vercel do time). Produção (`admin.iocuspark.com.br`) intocada.
- **Prova de função:** bancada local na VPS (Supabase + backend Rust com semente, Playwright): 50/50 rotas, 64/64 passos de fluxo, 0 achados novos; 5 rolagens laterais pré-existentes em 375 sumiram. `tsc` limpo, 498/498 testes (eram 458), lint sem erro novo, `next build` ok.
- **Reversão:** `admin/docs/remodelagem/REGISTRO_DE_MUDANCAS.md` (partida `62a314e`; voltar tudo = `git revert -m 1 <merge>` ou Instant Rollback da Vercel; por área; por commit). Porta de entrada: `admin/docs/remodelagem/README.md`.
- **Publicado em 31/10:** PR iocusapp/iocus#239 mesclado na `main` (merge `fbdb980`), produção da Vercel no ar e conferida. Voltar: `git revert -m 1 fbdb980` ou Instant Rollback.
- **Onde roda o Admin:** Vercel, não Fly (`admin/fly.toml` é legado; o app do Fly não responde).
- **Na VPS:** `~/build/iocus-admin/` (repo, worktrees, briefs, logs, bancada, `REGISTRO_ORQUESTRADOR.md`); credencial `~/build/.iocus-gh.env` (token da conta iocusapp, 600) mantida para os ajustes do check-up.
- **Método salvo:** kit `agentes/distilla/toolkits/remodelagem-pela-vps/` (orquestrador + briefs), linha em `agentes/distilla/memorias/APLICACOES.md`, receita em `agentes/spider/TREINAMENTO.md` §7.x "Frota de chats do Claude Code na VPS".
- MD de execução: `docs/diario/execucoes/IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md`.
