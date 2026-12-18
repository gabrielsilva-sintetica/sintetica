---
id: espaco-negativo
titulo: "Espaço negativo e figura/fundo"
familia: grafico
grupo: elemento
pergunta: "o que respira e o que se destaca?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.2 Negative Space (stable, reversible, ambiguous figure/ground) — 2026-10-24"
  - "butterick: maxims of page layout (don't fear white space); page margins; space between paragraphs — 2026-10-24"
  - "Atlassian Design, Spacing (base 8 px; faixas por uso), atlassian.design/foundations/spacing — 2026-10-27"
  - "IBM Carbon, Spacing (escala de tokens 2–160 px), carbondesignsystem.com/elements/spacing/overview — 2026-10-27"
  - "GOV.UK Design System, Spacing (escala 0–9, base 5 px), design-system.service.gov.uk/styles/spacing — 2026-10-27"
  - "WCAG 2.2, 2.5.8 Target Size (Minimum), w3.org/WAI/WCAG22/Understanding/target-size-minimum — 2026-10-27"
medidas:
  - "valores de padding/margin/gap fora da escala de espaço = 0 | grep no CSS ou DevTools | tópico 02"
  - "espaço acima do título de seção > espaço abaixo | DevTools (box model) | seção Regras de decisão"
topicos: [02, 04, 28, 35, 19]
docs: [15, 29, 33, 31]
repos: [smolcss, utopia-core-scss, open-props, modern-css-reset]
ferramentas: []
toolkits: [geracao-de-imagens, direcao-de-design]
conceitos: [elementos-de-forma, enfase-e-ponto-focal, gestalt, grid-e-sistemas, equilibrio, densidade]
tensoes: []
---

# 03 — Espaço negativo e figura/fundo

## Em uma frase
O vazio é o que dá força ao cheio: sem espaço negativo não há figura, e um ponto focal cercado de coisas do mesmo
peso perde o poder.

## Quando importa e quando não usar
- Importa quando a página parece apertada ou "toda igual", quando o CTA se perde, ou quando todas as seções têm o
  mesmo `padding`.
- Em painel de dados, mais vazio não é melhor: lá a regra é densidade controlada (ver Tensões).

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.2] Espaço negativo (ou branco) é a área quieta em volta do que está ativo. Três relações:
  **estável** (figura clara sobre fundo, o caso do texto corrido), **reversível** (figura e fundo trocam de papel, como
  em Escher) e **ambígua** (sem ponto de entrada, gera tensão e prende quem gosta de explorar). Em marca, o fundo pode
  carregar sentido (a seta escondida entre letras de um logotipo famoso). Na tela, o vazio também **muda o tempo** da
  leitura: cria pausa antes do que importa.
- [LIDO 2026-10-24: Butterick, "maxims of page layout"] Não tenha medo do branco. Trabalhe de dentro para fora: acerte o texto e
  o espaço se resolve; muito layout ruim nasce da vontade de preencher.
- [LIDO 2026-10-24: `.ui-craft/tokens.md`, doc 33] O SmoothUI achou o problema clássico: a escala existia, mas era usada
  **uniforme** (`py-24` em toda seção), o que achata o ritmo.

## Regras de decisão
- Todo espaço vem da escala (`--space-*`); valor solto é dívida.
- Espaço acima de um título > espaço abaixo: o título pertence ao que vem depois (proximidade, BCcampus §3.3; ver [11](11-gestalt.md)).
- Se todas as seções têm o mesmo `padding` → varie de propósito (seção-chave respira mais; SmoothUI, doc 33).
- Se a imagem do herói recebe título HTML por cima → escolha ou gere a imagem com o vazio reservado onde vai o texto.
- Se a tela é de dados (tabela, painel) → densidade controlada; espaço maior só entre grupos.
- Todo espaço vem de uma escala de passo fixo: Atlassian base 8 px (2–80 px), Carbon 2–160 px em múltiplos de 2, 4 e 8,
  GOV.UK base 5 px (5–60 px, responsiva acima de 640 px); valor fora da escala = 0.
- Alvo de toque ≥ 24×24 px, ou espaço em volta que caiba um círculo de 24 px sem tocar outro alvo (WCAG 2.5.8, AA).

## Como vira interface
- Espaço é **token**, não número solto: escala de espaçamento (`--space-*`), `gap` em grid/flex, `margin-block` entre
  blocos, `padding-inline` no container. Escala fluida com `clamp()` (Utopia) em [tópico 04](../../topicos/04-layout-container-grid-espacamento.md)
  e `05_terceiros/repos_ref/utopia-core-scss`.
- **Espaço reservado na imagem**: ao gerar ou escolher foto de herói, peça o vazio onde vai o título HTML
  (bloco "ESPAÇO" do gabarito em `04_recursos/toolkits/geracao-de-imagens`).
- Ritmo vertical: mais espaço **acima** de um título do que abaixo.

## Tokens e componentes
- Componentes com espaço embutido: `Card` (padding interno), `Stack`/`Flex` com `gap` (Chakra), seções de landing.
- Peças do repositório e para quê: escala de espaço ([tópico 02](../../topicos/02-design-tokens.md)); container e
  espaçamento ([tópico 04](../../topicos/04-layout-container-grid-espacamento.md)); receita de landing
  ([tópico 28](../../topicos/28-receita-nova-landing-page.md)); densidade na área logada
  ([tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)); layouts intrínsecos com pouco CSS
  (`05_terceiros/repos_ref/smolcss`); reset que não zera o respiro do texto (`05_terceiros/repos_ref/modern-css-reset`).

## Piso técnico
- Espaço é CSS puro: zero JS, zero custo de rede.
- Alvo de toque com folga em volta (≥ 24 px, WCAG 2.5.8): o vazio em volta do botão é parte do alvo.
- Zoom a 200% e 320 px de largura sem sobreposição: espaços em `rem` e `clamp()`, não em `px` fixo.

## Evidência de mercado
- **Rijksmuseum** (HTML de 115 KB, 626 nós) e **Pentagram** (fonte única, sem decoração de interface): o vazio e a
  imagem fazem a composição [MEDIDO 2026-10-24: doc 29].
- **MoMA**: 62 scripts externos, pixels de anúncio — peso invisível que não aparece como vazio mas pesa como ruído
  [MEDIDO 2026-10-24: doc 29].
- [LIDO 2026-10-27: Atlassian, Carbon, GOV.UK — Spacing] Três design systems de grande porte tratam o vazio como escala
  nomeada: **Atlassian** (`space.050` = 4 px … `space.1000` = 80 px; faixa grande para layout), **IBM Carbon**
  (`$spacing-01` = 2 px … `$spacing-13` = 160 px; passos grandes para densidade e foco), **GOV.UK** (unidades 0–9, que
  crescem acima de 640 px).
- [MEDIDO 2026-10-27: medir-espacos-de-formulario.mjs] O GOV.UK aumenta o espaço entre campos de 20 px (375) para 30 px
  (1280) e mantém 5 px rótulo→campo — o vazio cresce entre grupos, não dentro ([11](11-gestalt.md)).

## Como medir
- Densidade: nós por dobra e elementos interativos por dobra (`document.elementsFromPoint` em grade, ou contagem no
  print). Compare com os sites editoriais da rodada 7.
- Confira se o espaçamento usa a escala: valores de `padding/margin/gap` fora da escala = ruído de ritmo.

## Treino
1. Num print de landing, pinte de cinza tudo que é conteúdo e veja a forma do branco. Ele guia o olho para o CTA?
2. Dobre o espaço acima dos títulos de seção e corte pela metade o de baixo. O agrupamento melhorou?

## Tensões e erros comuns
- Painel de dados: espaço demais esconde informação; ali a regra é **densidade controlada** (a skill `frontend-design`
  aceita "generoso **ou** denso, com intenção") [LIDO 2026-10-24: doc 33].
- Espaço "igual para tudo" é falta de hierarquia, não minimalismo.

## Onde aplicar
- **Painel ou área logada:** densidade controlada nas tabelas; espaço maior antes de cada grupo de ação.
- **App e celular:** o vazio em volta do botão primário é o que o torna alvo fácil.
- **Landing e loja:** seções com respiro variável; herói com vazio reservado para o título HTML.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [02](../../topicos/02-design-tokens.md) · [04](../../topicos/04-layout-container-grid-espacamento.md) · [28](../../topicos/28-receita-nova-landing-page.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [19](../../topicos/19-terceiros-consent-analytics.md)
- **Docs:** [15](../../../02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [smolcss](https://github.com/5t3ph/smolcss) · [utopia-core-scss](https://github.com/trys/utopia-core-scss) · [open-props](https://github.com/argyleink/open-props) · [modern-css-reset](https://github.com/Andy-set-studio/modern-css-reset)
- **Toolkits:** [geracao-de-imagens](../../../04_recursos/toolkits/geracao-de-imagens) · [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Vizinhos:** [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Gestalt](11-gestalt.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Equilíbrio, simetria e assimetria](13-equilibrio.md) · [Densidade de informação](21-densidade.md)
- **Quem aponta para cá:** [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Gestalt](11-gestalt.md) · [Equilíbrio, simetria e assimetria](13-equilibrio.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Densidade de informação](21-densidade.md)
<!-- ligacoes:fim -->
