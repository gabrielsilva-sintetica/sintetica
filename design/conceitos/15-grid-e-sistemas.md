---
id: grid-e-sistemas
titulo: "Grid e sistemas de organização"
familia: organizacao
fontes:
  - "bc: 3.4 Organizational Principles (grid, golden section, single/multi-column, hang lines, modular, baseline, axial, modular, bilateral, radial, dilatational, random, transitional); 1.6 International Typographic Style"
  - "butterick: grids; columns; page margins; responsive web design"
topicos: [04, 05, 22, 36]
docs: [10, 17, 29, 33, 30, 35]
repos: [smolcss, cq-demos, masonry, utopia-core-scss, tailwindcss, pico, gui-challenges]
ferramentas: [detectar-pilha.js, auditoria-tabelas-largas.py]
toolkits: []
conceitos: [alinhamento, escala-e-proporcao, equilibrio, ritmo-e-repeticao, espaco-negativo, historia-e-direcao-estetica]
---

# 15 — Grid e sistemas de organização

## Em uma frase
A grade é a ponte entre o conceito e a implementação: decide de antemão posições, larguras e alinhamentos para que o
designer (e o código) possa variar o resto com consistência.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.4] Grade é uma rede de linhas que posiciona e relaciona elementos. Vem do conteúdo (poesia pede
  folga; jornal pede densidade e relação clara texto–imagem). Ativa a superfície inteira e incentiva deixar áreas
  vazias. Tipos: **coluna única**, **multicoluna** (zonas por tipo de conteúdo; mais colunas, mais flexível),
  **linhas de suspensão** (divisões horizontais, regra dos terços), **modular** (células iguais, presa à linha de base),
  **linha de base**. Além da grade, oito sistemas de organização: axial, modular, bilateral, radial, dilatacional
  (anéis), aleatório e transicional (faixas de texto em camadas, pós-moderno). Sistemas são **restrições que libertam**:
  tiram decisões da mesa para o designer cuidar do resto. Combinar dois contrastantes funciona (axial + radial).
- [LIDO: BCcampus §1.6] O Estilo Tipográfico Internacional (suíço) consagrou a grade, a assimetria e a sem serifa como
  linguagem objetiva.
- [LIDO: Butterick, "grids", "responsive web design"] Grade é guia, não panaceia: mais simples = mais consistente; não
  precisa ser simétrica; pode emergir da experimentação. Grade de linha de base faz sentido em multicoluna larga, menos
  em site. No responsivo, a regra que não muda é a largura de linha (45–90 caracteres).

## Como vira web
| Sistema da apostila | CSS |
|---|---|
| coluna única com margens | `max-width` + `margin-inline: auto` + `padding-inline` fluido |
| multicoluna / zonas | `grid-template-columns: repeat(12, 1fr)` ou áreas nomeadas (`grid-template-areas`) |
| grade intrínseca | `repeat(auto-fit, minmax(min(100%, 18rem), 1fr))` (`repos_ref/smolcss`) |
| subgrade (alinhar filhos de cartões) | `grid-template-rows: subgrid` (Baseline "widely") |
| modular dentro do componente | `container queries` (`repos_ref/cq-demos`) |
| alvenaria (masonry) | `grid-lanes` (Baseline "limited", sem implementação estável) ou JS (`repos_ref/masonry`, de 2018) [MEDIDO: doc 29] |
| linha de base | `line-height` + espaçamentos múltiplos de uma unidade; `text-box-trim` quando disponível |
| axial / bilateral | grade de 2 colunas com eixo deslocado; ver [13](13-equilibrio.md) |

## Tokens e componentes
- Container, colunas e `gap` como tokens; layouts prontos (`Grid`, `SimpleGrid`, `Container` no Chakra; `Page*` no
  Nuxt UI com layouts de landing, dashboard, docs, chat e editor nos skills) [LIDO: doc 33].

## No repositório
- [Tópico 04](../../topicos/04-layout-container-grid-espacamento.md), [tópico 05](../../topicos/05-responsividade-breakpoints-container-queries.md),
  [tópico 22](../../topicos/22-organizacao-css.md), [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md).
- Repositórios de CSS de layout: `repos_ref/smolcss`, `repos_ref/cq-demos`, `repos_ref/pico`, `repos_ref/gui-challenges`;
  [doc 10](../../10_repos_design_responsivo_css.md).

## Observado em sites [MEDIDO: doc 29]
- **A24**: 8 `@container` e 29 `:has()` — grade moderna dirigida pelo componente.
- **Pentagram**: grade de portfólio com 186 imagens, carrossel Flickity — grade de agência de design.
- **Tate**: trilho horizontal de 6480 px — sistema de faixa, não de grade.

## Como medir
- DevTools → Grid overlay; conte colunas e confira se os blocos caem nelas.
- `ferramentas/auditoria-tabelas-largas.py` acha tabelas que estouram a grade no celular.

## Treino
1. Recrie a home da Pentagram em 12 colunas com áreas nomeadas e depois com grade intrínseca. Qual quebra melhor em 375 px?
2. Monte uma página com sistema axial + grade (texto no eixo deslocado, imagens na grade).

## Tensões e erros comuns
- Grade de 12 colunas imposta a conteúdo de coluna única (blog, documentação): basta largura de linha.
- Alinhar tudo à grade e achar que o layout está bom (crítica do Butterick ao "960 grid").

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Área logada: grade simples (container + 2–3 zonas), cartões com `subgrid` e `container queries`; tabelas com rolagem
própria no celular em vez de quebrar a grade.
