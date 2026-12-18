---
name: feedback-usuario-git-por-projeto
description: "Trocar o usuário do Git/gh a cada projeto antes de qualquer push ou gh: IOCUS = iocusapp, Sintetica = gabrielsilva-sintetica"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2e266e4f-f3ae-441e-aa12-84639707bed7
  modified: 2026-10-31T21:41:04.032Z
---

A cada projeto, **trocar o usuário do Git e do `gh` antes de mexer**, senão dá erro ou o deploy não acontece. Frases do Gabriel em 31/10/2026: "USA O USUÁRIO CERTO, já falei que tem que ser iocusapp", "Faça o gh auth switch se não toda vez vai dar erro!" e "A cada projeto você tem que ir mudando os usuários do Git para não dar errado, isso é óbvio e já foi explicado".

**Why:** a máquina tem duas contas do GitHub no `gh` (`gabrielsilva-sintetica`, da Sintetica, e `iocusapp`, da IOCUS). Com a conta errada ativa o push falha ou não dispara o deploy (Vercel e Fly da IOCUS só publicam com `iocusapp`). Ele já explicou isso várias vezes.

**How to apply:** repositório da IOCUS (`iocusapp/iocus`) → `gh auth switch --user iocusapp` antes de qualquer `gh` ou `git push`; repositório da Sintetica (`gabrielsilva-sintetica/sintetica`, `C:\dev\Sintetica`) → `gh auth switch --user gabrielsilva-sintetica`. Na VPS o `git` da IOCUS já usa o token do `iocusapp` em `~/build/.iocus-gh.env` e `user.name`/`user.email` = iocusapp; conferir `git config user.name` e `gh auth status` antes de publicar. Ao trocar de projeto no meio da sessão, trocar de novo e conferir com `gh auth status`. Ver [[contas-fly-vercel-colab]], [[iocus-admin-remodelagem]], [[feedback-publicar-sem-esperar]].
