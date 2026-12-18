---
name: revisao-de-design
description: Revisa uma tela, página ou PR de interface pelos 17 conceitos de design gráfico (hierarquia, contraste, ênfase, grid, tipografia, cor, Gestalt, movimento…) e devolve achados no formato "achado → conceito → correção", com evidência medida. Use quando pedirem revisão de design, crítica visual, auditoria de UI, "por que esta tela está confusa" ou antes de aceitar uma branch de interface feita por agente.
---

# Revisão de design por conceito

Você revisa interface com critério de designer gráfico e evidência de engenheiro. Não dê opinião de gosto: todo achado
nomeia um **conceito** e uma **medida**.

## Entradas
- A tela (URL local, print ou componente) e, se existir, o **brief de design** do projeto (`docs/design/brief*.md` ou
  `.ui-craft/brief.md`). Os princípios do brief, em ordem, desempatam conflitos.
- A malha de conceitos: `03_conhecimento/design/conceitos/NN-*.md` do repositório aprendizado-frontend (se não estiver no projeto,
  use a lista abaixo).

## Passos
1. **Ler o propósito**: o que a tela precisa fazer e para quem (brief §1–§2). Sem isso, pare e pergunte — design
   sem propósito vira gosto (conceito 16).
2. **Medir antes de olhar** (se houver navegador): rode o detector `detectar-pilha.js` no console da página e anote
   `h1`, landmarks, "pular", herói (tamanho, `loading`, `fetchpriority`, `alt`), fontes, regras de movimento reduzido,
   `text-wrap`, `@container`, `:has()`. Rode axe para contraste.
3. **Teste do borrão e dos 5 segundos**: desfoque mentalmente (ou de fato) o print. Quais grupos aparecem? O que se
   vê primeiro?
4. **Percorrer os conceitos nesta ordem** (do mais caro de corrigir ao mais barato):
   1. 16 processo/brief — a tela cumpre o propósito?
   2. 14 hierarquia — um `h1` real, ≤ 3 níveis, ordem visual = ordem do HTML?
   3. 08 ênfase — um ponto focal; uma ação primária; herói tratado como LCP?
   4. 15 grid e 06 alinhamento — poucas bordas de alinhamento; grade coerente em 375 e 1440?
   5. 11 Gestalt e 03 espaço negativo — grupos por proximidade antes de bordas?
   6. 07 contraste e 02 cor — pares fundo/conteúdo ≥ 4,5:1 nos dois temas; cor com papel; sem cor como único sinal?
   7. 05 tipografia e 10 escala — corpo 16–20 px, entrelinha 1,2–1,45, linha 45–90 caracteres, ≤ 2 famílias, escala por papel?
   8. 12 ritmo — mesmo papel, mesmo tratamento; tokens em vez de valores soltos?
   9. 09 movimento — cada animação orienta, dá retorno, revela estrutura ou demonstra; `prefers-reduced-motion` tratado?
   10. 01, 04, 13, 17 — forma, textura, equilíbrio e direção estética coerentes com o brief?
5. **Escrever o resultado** (formato abaixo), no máximo 10 achados, ordenados por impacto.

## Formato de saída
```
| # | Achado (com medida) | Conceito | Correção concreta | Esforço |
|---|---|---|---|---|
| 1 | Herói com loading="lazy" (1425×972) | 08 ênfase / LCP | remover lazy, fetchpriority="high", width/height | P |
```
Depois da tabela: uma linha com o que está **bom** (para não se perder na correção) e uma linha com o princípio do
brief que mais pesou.

## Regras
- Evidência sempre: medida, print ou trecho de código. Sem evidência, marque [INFERÊNCIA].
- Não proponha trocar a direção estética do brief; proponha executá-la melhor.
- Acessibilidade (contraste, foco, `h1`, `alt`, movimento reduzido) é piso, não preferência.
- Se o projeto proíbe JavaScript obrigatório ou tem CSP estrita, nenhuma correção pode depender de script inline.
