# `checagens/` — o Spider aprende por arquivo

Cada incidente resolvido vira uma checagem aqui, sem mexer no núcleo. O Spider carrega todo `*.mjs` desta pasta (ou de `$SPIDER_CHECAGENS_DIR`) na partida e roda a cada ronda. Uma que quebra vira um achado de info e não derruba as outras.

```js
// checagens/exemplo-conta-do-cursor.mjs
export const nome = 'conta-do-cursor';
// ctx: { cfg, rpc, dossie, sondas, maquina }. Devolve [] ou achados: { gravidade: 'aviso'|'alerta'|'info', alvo, detalhe, conserto? }
export async function checar({ dossie }) {
  const a = (dossie?.agentes ?? []).find((x) => x.slug === 'cursor-cloud');
  return a && a.execucoes.limite >= 2 ? [{ gravidade: 'aviso', alvo: a.slug, detalhe: 'Cursor Cloud bateu o limite duas vezes: usar a máquina do Grok' }] : [];
}
```
Depois de acrescentar a checagem, acrescente a linha em `agentes/spider/TREINAMENTO.md` e em `src/playbook.mjs` (R11).
