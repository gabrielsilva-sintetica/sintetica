---
name: painel-clientes-crm-c2
description: "Frente C2 do painel (Clientes: Carteira + CRM alimentados pelo Vega): concluída e no ar em 2026-10-28; melhorias seguem com o Antigravity"
metadata:
  node_type: memory
  type: project
  originSessionId: 7747044d-ad52-4df9-925d-5fc2938bda36
  modified: 2026-10-28T23:19:10.083Z
---

Seção **Clientes** do painel (Carteira, Cliente, CRM com esteira de 5 etapas, rotinas diárias do Vega lendo Drive e repositórios) **concluída e testada no ar em 2026-10-28**, com o login do Gabriel. Tudo está na main: banco e dados (5 clientes, 7 prospects), backend no Fly, interface na Vercel e Drive das 12 empresas organizado. Fontes no repositório: MD `docs/diario/execucoes/C2-painel-clientes-crm--MD_EXECUCAO.md` (RETOMADA), memória `docs/memorias/2026-10-28--claude-code--clientes-crm.md`, doc `docs/integracoes/clientes-crm.md`.

Próximo: 24 melhorias em `C2f-clientes-melhorias-antigravity--MD_EXECUCAO.md` (branch `feat/clientes-melhorias-antigravity`, para o Antigravity, depois do roteiro conjunto `C2e-prompt-antigravity-junto-com-geradores.md`). A primeira rotina do Vega roda em 2026-10-29 07:30.

**Why:** o Gabriel quer retomar sem perguntar e só aceita "pronto" com tela publicada e conferida.
**How to apply:** vários chats publicam a Vercel. Depois de publicar, levar a main para frente por fast-forward e avisar os irmãos para `git pull`; sem isso, um deploy da main tira telas do ar. Para testar no ar, o Gabriel precisa entrar no navegador do app: o agente nunca digita a senha ([[feedback-entregar-de-verdade]], [[feedback-autonomia-uso-interno]]).
