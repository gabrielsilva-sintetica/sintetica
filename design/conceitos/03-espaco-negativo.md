---
id: espaco-negativo
titulo: "Espaço negativo e figura/fundo"
familia: elemento
fontes:
  - "bc: 3.2 Negative Space (stable, reversible, ambiguous figure/ground)"
  - "butterick: maxims of page layout (don't fear white space); page margins; space between paragraphs"
topicos: [02, 04, 28, 35, 19]
docs: [15, 29, 33, 31]
repos: [smolcss, utopia-core-scss, open-props, modern-css-reset]
ferramentas: []
toolkits: [geracao-de-imagens, direcao-de-design]
conceitos: [elementos-de-forma, enfase-e-ponto-focal, gestalt, grid-e-sistemas]
---

# 03 — Espaço negativo e figura/fundo

## Em uma frase
O vazio é o que dá força ao cheio: sem espaço negativo não há figura, e um ponto focal cercado de coisas do mesmo
peso perde o poder.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.2] Espaço negativo (ou branco) é a área quieta em volta do que está ativo. Três relações:
  **estável** (figura clara sobre fundo, o caso do texto corrido), **reversível** (figura e fundo trocam de papel, como
  em Escher) e **ambígua** (sem ponto de entrada, gera tensão e prende quem gosta de explorar). Em marca, o fundo pode
  carregar sentido (a seta escondida entre letras de um logotipo famoso). Na tela, o vazio também **muda o tempo** da
  leitura: cria pausa antes do que importa.
- [LIDO: Butterick, "maxims of page layout"] Não tenha medo do branco. Trabalhe de dentro para fora: acerte o texto e
  o espaço se resolve; muito layout ruim nasce da vontade de preencher.

## Como vira web
- Espaço é **token**, não número solto: escala de espaçamento (`--space-*`), `gap` em grid/flex, `margin-block` entre
  blocos, `padding-inline` no container. Escala fluida com `clamp()` (Utopia) em [tópico 04](../../topicos/04-layout-container-grid-espacamento.md)
  e `repos_ref/utopia-core-scss`.
- **Espaço reservado na imagem**: ao gerar ou escolher foto de hero, peça o vazio onde vai o título HTML
  (bloco "ESPAÇO" do gabarito em `toolkits/geracao-de-imagens`).
- Ritmo vertical: mais espaço **acima** de um título do que abaixo (o título "pertence" ao que vem depois —
  ver proximidade em [11](11-gestalt.md)).

## Tokens e componentes
- O SmoothUI auditou o próprio espaçamento e achou o problema clássico: a escala existia, mas era usada **uniforme**
  (`py-24` em toda seção), o que achata o ritmo [LIDO: `.ui-craft/tokens.md`, doc 33].
- Componentes com espaço embutido: `Card` (padding interno), `Stack`/`Flex` com `gap` (Chakra), seções de landing.

## No repositório
- [Tópico 02](../../topicos/02-design-tokens.md) (escala de espaço), [tópico 04](../../topicos/04-layout-container-grid-espacamento.md)
  (container e espaçamento), [tópico 28](../../topicos/28-receita-nova-landing-page.md) (receita de landing),
  [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) (densidade na área logada).
- Layouts intrínsecos com pouco CSS: `repos_ref/smolcss`; reset que não zera o respiro do texto: `repos_ref/modern-css-reset`.

## Observado em sites
- **Rijksmuseum** (HTML de 115 KB, 626 nós) e **Pentagram** (fonte única, sem decoração de interface): o vazio e a
  imagem fazem a composição [MEDIDO: doc 29].
- **MoMA**: 62 scripts externos, pixels de anúncio — peso invisível que não aparece como vazio mas pesa como ruído
  [MEDIDO: doc 29].

## Como medir
- Densidade: nós por dobra e elementos interativos por dobra (`document.elementsFromPoint` em grade, ou contagem no
  print). Compare com os sites editoriais da rodada 7.
- Confira se o espaçamento usa a escala: valores de `padding/margin/gap` fora da escala = ruído de ritmo.

## Treino
1. Num print de landing, pinte de cinza tudo que é conteúdo e veja a forma do branco. Ele guia o olho para o CTA?
2. Dobre o espaço acima dos títulos de seção e corte pela metade o de baixo. O agrupamento melhorou?

## Tensões e erros comuns
- Painel de dados: espaço demais esconde informação; ali a regra é **densidade controlada** (a skill `frontend-design`
  aceita "generoso **ou** denso, com intenção") [LIDO: doc 33].
- Espaço "igual para tudo" é falta de hierarquia, não minimalismo.

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Área logada da área logada: densidade controlada nas tabelas; espaço maior antes de cada grupo de ação; no celular, o vazio
em volta do botão primário é o que o torna alvo fácil.
