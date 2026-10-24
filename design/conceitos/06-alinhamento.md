---
id: alinhamento
titulo: "Alinhamento"
familia: composicao
fontes:
  - "bc: 3.3 Alignment (horizontal: flush left/right, centred, justified; vertical: baseline)"
  - "butterick: centered text; justified text; hyphenation; tabs and tab stops; grids"
topicos: [04, 05, 22, 35, 32]
docs: [17, 33, 35]
repos: [smolcss, cq-demos, capsize, tanstack-table, tailwindcss]
ferramentas: [auditoria-tabelas-largas.py]
toolkits: []
conceitos: [grid-e-sistemas, gestalt, elementos-de-forma, ritmo-e-repeticao]
---

# 06 — Alinhamento

## Em uma frase
Alinhar é declarar parentesco: o que compartilha uma borda (ou um eixo) parece relacionado, e cada borda nova que
não se alinha a nada é um ruído.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.3] Alinhar é pôr em linha topo, base, lados ou centro de textos e grupos. Na horizontal: à
  esquerda (margem direita irregular), à direita, centralizado e justificado. Na vertical, o alinhamento de texto é
  pela **linha de base**. Em geral, quem dita o alinhamento é a grade.
- [LIDO: Butterick] Centralizar é para pouco texto (convite, título curto); texto justificado **exige** hifenização,
  senão abre rios de espaço; tabelas e números alinham por tabulação ou à direita/no decimal.

## Como vira web
- Grade e subgrid alinham filhos de cartões diferentes à mesma linha (título com título, preço com preço):
  `grid-template-rows: subgrid` (Baseline "widely") [MEDIDO: webstatus.dev, doc 29].
- `text-align: start` (respeita idioma), `hyphens: auto` com `lang` correto se for justificar.
- Números: `text-align: end` + `font-variant-numeric: tabular-nums` em colunas de valores.
- Ícone + texto: `align-items: center` engana com fontes de métricas diferentes; `text-box: trim-both cap alphabetic`
  (quando disponível) ou `capsize` alinham pelo desenho da letra.

## Tokens e componentes
- Layouts primitivos (Stack, Cluster, Sidebar, Switcher) resolvem alinhamento por composição — `repos_ref/smolcss`.
- Tabelas de dados: colunas numéricas à direita (shadcn Data Table, TanStack Table).

## No repositório
- [Tópico 04](../../topicos/04-layout-container-grid-espacamento.md), [tópico 05](../../topicos/05-responsividade-breakpoints-container-queries.md)
  (container queries mantêm o alinhamento interno do cartão em qualquer largura; `repos_ref/cq-demos`).
- Auditoria de tabela larga e alinhamento de colunas: `ferramentas/auditoria-tabelas-largas.py`.
- [Tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md): rótulo acima do campo, alinhado à esquerda.

## Observado em sites
- **A24**: 8 regras `@container` e 29 `:has()` — o alinhamento interno dos cartões não depende da largura da tela
  [MEDIDO: doc 29].

## Como medir
- Sobreponha uma grade (DevTools → Grid overlay) e conte bordas esquerdas distintas por seção. Menos bordas = mais
  ordem.
- Em formulário, todas as caixas de campo começam na mesma borda?

## Treino
1. Num cartão de produto, alinhe título, preço e botão de três cartões vizinhos com `subgrid`. Antes e depois.
2. Pegue uma tabela de valores e alinhe os números à direita com `tabular-nums`. Compare a leitura de colunas.

## Tensões e erros comuns
- Centralizar tudo em landing (título, parágrafo, lista): o olho perde a borda de retorno da linha.
- Justificar sem hifenização no celular: rios brancos enormes.

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Tabelas da área logada com valores à direita e `tabular-nums`; formulários com uma só borda de início; cartões de pedido
alinhados por `subgrid`.
