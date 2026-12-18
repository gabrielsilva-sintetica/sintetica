---
id: grid-e-sistemas
titulo: "Grid e sistemas de organização"
familia: grafico
grupo: organizacao
pergunta: "qual estrutura sustenta a página?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.4 Organizational Principles (grid, golden section, single/multi-column, hang lines, modular, baseline, axial, modular, bilateral, radial, dilatational, random, transitional); 1.6 International Typographic Style — 2026-10-24"
  - "butterick: grids; columns; page margins; responsive web design — 2026-10-24"
  - "Apple HIG, Layout (versão JSON), developer.apple.com/design/human-interface-guidelines/layout — 2026-10-27"
  - "GOV.UK Design System, Spacing (escala 0–9, base 5 px), design-system.service.gov.uk/styles/spacing — 2026-10-27"
medidas:
  - "blocos caem nas colunas da grade | DevTools Grid overlay | seção Como medir"
  - "nenhuma tabela ou bloco estoura a grade em 375 px (sem rolagem horizontal da página) | auditoria-tabelas-largas.py + DevTools | tópico 05"
topicos: [04, 05, 22, 36]
docs: [10, 17, 29, 33, 30, 35]
repos: [smolcss, cq-demos, masonry, utopia-core-scss, tailwindcss, pico, gui-challenges]
ferramentas: [detectar-pilha.js, auditoria-tabelas-largas.py]
toolkits: []
conceitos: [alinhamento, escala-e-proporcao, equilibrio, ritmo-e-repeticao, espaco-negativo, historia-e-direcao-estetica, tipografia, grade-responsiva]
tensoes: []
---

# 15 — Grid e sistemas de organização

## Em uma frase
A grade é a ponte entre o conceito e a implementação: decide de antemão posições, larguras e alinhamentos para que o
designer (e o código) possa variar o resto com consistência.

## Quando importa e quando não usar
- Importa ao estruturar páginas e componentes, em portfólios e lojas com muitos cartões, e quando o layout "quebra"
  entre larguras.
- Conteúdo de coluna única (blog, documentação) não precisa de 12 colunas: basta largura de linha.
- Nota de escopo (frente A, 2026-10-27): o comportamento responsivo (pontos de quebra, adaptação) passa para o conceito
  de layout "Grade responsiva e adaptação" (22) quando ele for criado (frente B); aqui fica a grade como sistema.

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.4] Grade é uma rede de linhas que posiciona e relaciona elementos. Vem do conteúdo (poesia pede
  folga; jornal pede densidade e relação clara texto–imagem). Ativa a superfície inteira e incentiva deixar áreas
  vazias. Tipos: **coluna única**, **multicoluna** (zonas por tipo de conteúdo; mais colunas, mais flexível),
  **linhas de suspensão** (divisões horizontais, regra dos terços), **modular** (células iguais, presa à linha de base),
  **linha de base**. Além da grade, oito sistemas de organização: axial, modular, bilateral, radial, dilatacional
  (anéis), aleatório e transicional (faixas de texto em camadas, pós-moderno). Sistemas são **restrições que libertam**:
  tiram decisões da mesa para o designer cuidar do resto. Combinar dois contrastantes funciona (axial + radial).
- [LIDO 2026-10-24: BCcampus §1.6] O Estilo Tipográfico Internacional (suíço) consagrou a grade, a assimetria e a sem serifa como
  linguagem objetiva.
- [LIDO 2026-10-24: Butterick, "grids", "responsive web design"] Grade é guia, não panaceia: mais simples = mais consistente; não
  precisa ser simétrica; pode emergir da experimentação. Grade de linha de base faz sentido em multicoluna larga, menos
  em site. No responsivo, a regra que não muda é a largura de linha (45–90 caracteres).

## Regras de decisão
- A grade vem do conteúdo: texto corrido → coluna única com largura de linha; dados e cartões → multicoluna ou grade
  intrínseca.
- Prefira grade intrínseca (`auto-fit` + `minmax`) a pontos de quebra fixos quando os itens são iguais.
- Cartões com partes equivalentes → `subgrid`; componente que muda pelo espaço que tem → `@container`.
- Alvenaria (masonry) só com fallback: `grid-lanes` ainda é "limited" [MEDIDO 2026-10-24: doc 29].
- Grade simples é melhor que grade perfeita (Butterick).
- Em qualquer largura de tela, o bloco de texto corrido fica entre 45 e 90 caracteres por linha: é a regra que não muda
  no responsivo (Butterick, "responsive web design").

## Como vira interface
| Sistema da apostila | CSS |
|---|---|
| coluna única com margens | `max-width` + `margin-inline: auto` + `padding-inline` fluido |
| multicoluna / zonas | `grid-template-columns: repeat(12, 1fr)` ou áreas nomeadas (`grid-template-areas`) |
| grade intrínseca | `repeat(auto-fit, minmax(min(100%, 18rem), 1fr))` (`05_terceiros/repos_ref/smolcss`) |
| subgrade (alinhar filhos de cartões) | `grid-template-rows: subgrid` (Baseline "widely") |
| modular dentro do componente | `container queries` (`05_terceiros/repos_ref/cq-demos`) |
| alvenaria (masonry) | `grid-lanes` (Baseline "limited", sem implementação estável) ou JS (`05_terceiros/repos_ref/masonry`, de 2018) [MEDIDO 2026-10-24: doc 29] |
| linha de base | `line-height` + espaçamentos múltiplos de uma unidade; `text-box-trim` quando disponível |
| axial / bilateral | grade de 2 colunas com eixo deslocado; ver [13](13-equilibrio.md) |

## Tokens e componentes
- Container, colunas e `gap` como tokens; layouts prontos (`Grid`, `SimpleGrid`, `Container` no Chakra; `Page*` no
  Nuxt UI com layouts de landing, dashboard, docs, chat e editor nos skills) [LIDO 2026-10-24: doc 33].
- Peças do repositório e para quê: container e grade ([tópico 04](../../topicos/04-layout-container-grid-espacamento.md));
  container queries ([tópico 05](../../topicos/05-responsividade-breakpoints-container-queries.md)); organização de CSS
  ([tópico 22](../../topicos/22-organizacao-css.md)); grades das grandes marcas
  ([tópico 36](../../topicos/36-padroes-de-grandes-marcas.md)); CSS de layout (`05_terceiros/repos_ref/smolcss`, `05_terceiros/repos_ref/cq-demos`,
  `05_terceiros/repos_ref/pico`, `05_terceiros/repos_ref/gui-challenges`; [doc 10](../../../02_estudos/04_repositorios/10_repos_design_responsivo_css.md)); tabelas que
  estouram a grade (`04_recursos/ferramentas/auditoria-tabelas-largas.py`).

## Piso técnico
- Grade em CSS (sem JS); alvenaria por JS só como melhoria.
- Reflow em 320 px sem rolagem horizontal da página (WCAG 1.4.10); tabela larga com rolagem própria e rótulo.
- Ordem do DOM = ordem de leitura, mesmo com `grid-template-areas`.

## Evidência de mercado
[MEDIDO 2026-10-24: doc 29]
- **A24**: 8 `@container` e 29 `:has()` — grade moderna dirigida pelo componente.
- **Pentagram**: grade de portfólio com 186 imagens, carrossel Flickity — grade de agência de design.
- **Tate**: trilho horizontal de 6480 px — sistema de faixa, não de grade.
- [LIDO 2026-10-27: Apple HIG, Layout] **Apple**: guias de layout predefinidos aplicam margens padrão e limitam a largura
  do texto; no tvOS, conteúdo principal recuado 60 pt do topo e da base e 80 pt dos lados, colunas com 40 pt entre si.
- [LIDO 2026-10-27: GOV.UK, Spacing] **GOV.UK**: a grade troca de escala de espaço acima de 640 px (ex.: 20 → 30 px) —
  um único ponto de quebra para o ritmo.

## Como medir
- DevTools → Grid overlay; conte colunas e confira se os blocos caem nelas.
- `04_recursos/ferramentas/auditoria-tabelas-largas.py` acha tabelas que estouram a grade no celular.

## Treino
1. Recrie a home da Pentagram em 12 colunas com áreas nomeadas e depois com grade intrínseca. Qual quebra melhor em 375 px?
2. Monte uma página com sistema axial + grade (texto no eixo deslocado, imagens na grade).

## Tensões e erros comuns
- Grade de 12 colunas imposta a conteúdo de coluna única (blog, documentação): basta largura de linha.
- Alinhar tudo à grade e achar que o layout está bom (crítica do Butterick ao "960 grid").

## Onde aplicar
- **Painel ou área logada:** grade simples (container + 2–3 zonas), cartões com `subgrid` e `container queries`;
  tabelas com rolagem própria no celular.
- **Loja:** grade intrínseca de produtos.
- **Conteúdo longo:** coluna única com largura de linha.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [04](../../topicos/04-layout-container-grid-espacamento.md) · [05](../../topicos/05-responsividade-breakpoints-container-queries.md) · [22](../../topicos/22-organizacao-css.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [10](../../../02_estudos/04_repositorios/10_repos_design_responsivo_css.md) · [17](../../../02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [35](../../../02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [smolcss](https://github.com/5t3ph/smolcss) · [cq-demos](https://github.com/ResponsiveImagesCG/cq-demos) · [masonry](https://github.com/desandro/masonry) · [utopia-core-scss](https://github.com/trys/utopia-core-scss) · [tailwindcss](https://github.com/tailwindlabs/tailwindcss) · [pico](https://github.com/picocss/pico) · [gui-challenges](https://github.com/argyleink/gui-challenges)
- **Ferramentas:** [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js) · [auditoria-tabelas-largas.py](../../../04_recursos/ferramentas/auditoria-tabelas-largas.py)
- **Vizinhos:** [Alinhamento](06-alinhamento.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Equilíbrio, simetria e assimetria](13-equilibrio.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Tipografia](05-tipografia.md) · [Grade responsiva e adaptação](22-grade-responsiva.md)
- **Quem aponta para cá:** [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Tipografia](05-tipografia.md) · [Alinhamento](06-alinhamento.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Equilíbrio, simetria e assimetria](13-equilibrio.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Grade responsiva e adaptação](22-grade-responsiva.md)
<!-- ligacoes:fim -->
