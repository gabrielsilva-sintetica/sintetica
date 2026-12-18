---
name: feedback-publicar-sem-esperar
description: "Gabriel não quer deploy segurado: merge, push e deploy direto ao terminar e conferir, sem pedir OK (vale para clientes como IOCUS)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 2e266e4f-f3ae-441e-aa12-84639707bed7
  modified: 2026-10-31T19:47:18.988Z
---

Quando um trabalho termina verde (testes, build, conferência), **publicar direto**: merge na main, push e deploy, sem pedir confirmação. Frase do Gabriel em 31/10/2026: "E de fato faz a porra da publicação, já falei pra não ficar segurando deploy porra! Faz merge, push e deploy, não pedi para esperar confirmação minha!"

**Why:** ele já tinha dito isso (ver [[feedback-sempre-liberar]], [[feedback-publicar-pelo-push]]) e eu segurei de novo a publicação do Admin da IOCUS esperando "Publicar". Esperar o OK dele trava a frota e irrita.

**Sem PR**: também em 31/10, "Para de trabalhar só com PR, não serve de nada nesse contexto, se eu quiser PR eu peço!". Publicar = `git merge --no-ff` da branch na `main` e `git push origin main` (merge commit para poder reverter), nunca abrir PR sem ele pedir.

**How to apply:** em frota da VPS, o último passo do orquestrador é um chat de publicação (merge direto na main e push com o usuário do cliente, acompanha o deploy, confere produção) — ver [[iocus-admin-remodelagem]]. Avisar depois o que foi publicado e como voltar; nunca perguntar antes. Vale também para clientes (IOCUS). Senha continua sendo só ele quem digita.
