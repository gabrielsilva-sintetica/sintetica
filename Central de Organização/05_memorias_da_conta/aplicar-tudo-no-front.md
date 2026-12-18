---
name: aplicar-tudo-no-front
description: Gabriel exige que todo componente/visual criado seja aplicado nas telas reais e conferido; nunca declarar pronto o que não foi aplicado
metadata:
  node_type: memory
  type: feedback
  originSessionId: 06791b65-603a-4d7c-a2ac-20f4e5912bae
  modified: 2026-10-28T21:28:03.842Z
---

Todo componente, ativo ou estilo criado precisa estar **aplicado numa tela real** do painel antes de qualquer fechamento.

Regras do Gabriel (2026-10-28):
- Não criar componentes e deixá-los só numa vitrine ou página de demonstração.
- Não chamar de polimento o que não mudou posição nem elementos.
- Não dizer que o front-end ou o backend está pronto quando falta execução.
- Não criar regra de segurança nenhuma.
- A identidade visual vale em TODAS as telas.

**Why:** a B8 criou o Vega, o kit e os ativos do A6, e tudo ficou confinado à `/vega` e à `/_kit`. O merge foi relatado como verde, mas o painel publicado continuou com a cara antiga. O Gabriel ficou furioso e repetiu a regra várias vezes.

**How to apply:**
- Antes de fechar, rodar `grep` em cada arquivo ou componente novo para provar o uso numa tela.
- Abrir cada tela no navegador e mandar a captura.
- Relatar só o que foi conferido, e dizer o que falta.
- Vale também para prompts de branch: o aceite precisa exigir "aplicado na tela X", não "componente existe".

Ver [[vega-em-tudo-em-andamento]], [[painel-interno-seguranca-baixa]] e [[feedback-nao-reabrir-decisoes]].
