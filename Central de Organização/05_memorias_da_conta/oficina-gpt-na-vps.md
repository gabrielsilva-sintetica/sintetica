---
name: oficina-gpt-na-vps
description: "Oficina GPT homologada em 31/10 — ChatGPT web em Chrome persistente na VPS, agente gpt da fila (imagem, documento, edição, código), executor próprio"
metadata:
  node_type: memory
  type: project
  originSessionId: 7f3f4902-8119-483a-884c-65c1fd9e89ff
  modified: 2026-10-31T05:59:37.373Z
---

Oficina GPT homologada em 31/10/2026: os quatro tipos rodaram por pedido real (`agente: "gpt"`, `ref.tipo`), com a saída em `~/.sintetica/oficina-gpt/saidas/<id>/` na VPS e a imagem na resolução original. Código em `services/oficina-gpt`; retomar pelo `docs/diario/execucoes/GPT-oficina-vps--MD_EXECUCAO.md`. Executor próprio `executor-gpt` com três vagas (uma aba por pedido, geram juntas, ~50 s por peça; mais vazão = subir EXECUTOR_PARALELO na unit).

**Why:** a VPS é Linux, e o app de desktop do ChatGPT não existe para Linux; o Gabriel quer o trabalho pesado fora do PC dele ([[feedback-compilar-fora-do-pc]]).
**How to apply:** pedidos de imagem da frota vão pela fila com agente gpt. Se a sessão cair, o Gabriel entra de novo pela tela (túnel 6080). Migration em produção é barrada pelo classificador desta conta: a sessão de controle aplica. Se a página do ChatGPT mudar, sonde pelo CDP. Mesmo método do [[imagens-do-gpt-sem-download]].
