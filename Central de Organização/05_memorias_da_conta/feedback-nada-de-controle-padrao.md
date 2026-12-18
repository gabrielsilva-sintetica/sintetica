---
name: feedback-nada-de-controle-padrao
description: "No painel, nenhum controle padrão do navegador (select nativo azul etc.); tudo na identidade visual, sempre"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 0665d357-766f-43b5-9786-e927d41855cf
  modified: 2026-10-29T01:25:04.728Z
---

O Gabriel não aceita controle padrão do navegador no painel: o `<select>` nativo, com a lista branca e a faixa azul, foi recusado (pediu "nada desse seletor padrão azul claro"). Usar o `Seletor` de `packages/ui`, que já substituiu os 15 selects em 2026-10-28. Vale também para date, time, checkbox e qualquer outro controle nativo que apareça.

**Why:** a identidade visual vale em tudo; um controle do sistema quebra a tela.
**How to apply:** ao criar formulário ou filtro, nunca usar `<select>` cru; procurar por controles nativos ao revisar telas. Ver [[aplicar-tudo-no-front]] e [[feedback-entregar-de-verdade]].
