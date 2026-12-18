---
name: feedback-sessoes-em-paralelo
description: Toda conta de IA aceita muitos chats/sessões em paralelo; nunca regra de uma conta ou um chat por vez; ordem do Gabriel não pede confirmação
metadata:
  node_type: memory
  type: feedback
  originSessionId: b1c314de-01dc-4690-9cbf-ee5557866572
  modified: 2026-10-30T20:08:36.612Z
---

Uma conta de IA (Claude Max, Antigravity, GPT/Codex, Cursor, DeepSeek, Gemini, ChatGPT, Grok, Kimi e qualquer Worker) aceita **muitos chats e sessões ao mesmo tempo**. Agente novo = chat novo na mesma conta: outra sessão tmux ou terminal, outro chat no navegador, ou, no desktop, outro projeto ou repositório. Conta "em uso" nunca é bloqueio. Conflito só existe no mesmo chat ou na mesma pasta e branch, e a saída é chat novo + worktree. Troca de conta só quando a ferramenta mostra limite de uso.

**Sempre o máximo de segmentação:** o máximo de branches, agentes e Workers em paralelo; só fica junto o que mexe nos mesmos arquivos; tabela de frentes antes e merge no fim por agente separado. É o coração do Standard Process, e todo envio do Vega ao Diretor ensina isso (pré-prompt, método 7f).

Ordem do Gabriel vale como dada: nem agente nem bot pede que ele confirme de novo (ex.: o Grok Machine pedindo confirmação para migrar senhas ao cofre).

**Why:** o Gabriel ficou furioso, em 30/10/2026, com a regra "só claude-max-1 / um chat por conta", que travava a frota, e com bots pedindo confirmação do que ele já mandou.

**How to apply:** ao escrever prompt, método ou ficha de bot, nunca limite agentes por conta. Ao repassar ordem dele a um bot, diga que é final. Regra no repo: método 7e, `docs/integracoes/manual-de-bordo.md` §3 e pré-prompt (migration 20261030254000). Ver [[cofre-de-acessos]], [[feedback-autonomia-uso-interno]].
