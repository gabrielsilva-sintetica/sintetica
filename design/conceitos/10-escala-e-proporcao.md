---
id: escala-e-proporcao
titulo: "Escala e proporção"
familia: composicao
fontes:
  - "bc: 3.3 Scale; 3.4 golden section"
  - "butterick: point size (smallest visible increment); headings; grids (ratios don't guarantee layout)"
topicos: [03, 04, 05, 18]
docs: [15, 29, 33]
repos: [utopia-core-scss, open-props, capsize]
vm: [educlopez/smoothui]
ferramentas: []
toolkits: [direcao-de-design]
conceitos: [hierarquia, contraste, tipografia, grid-e-sistemas, enfase-e-ponto-focal]
---

# 10 — Escala e proporção

## Em uma frase
Variar o tamanho dá vida à composição e diz o que importa; a **distância** entre os tamanhos diz o tom — saltos
grandes são dramáticos, saltos pequenos são sóbrios.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.3] Sem variedade de tamanho, a composição fica chapada. Distorcer a escala de propósito engaja (o
  leitor quer saber por quê). Diferenças grandes servem a conteúdo energético; pequenas, a conteúdo institucional.
  A seção áurea (1 : 1,618) é uma das proporções usadas para montar grades e enquadrar o ponto focal (§3.4).
- [LIDO: Butterick, "point size", "headings", "grids"] Para ênfase, comece pelo **menor aumento visível**; títulos
  enormes na web são herança do estilo padrão do navegador. Razões matemáticas ajudam a montar grade, mas não
  garantem layout — o olho decide.

## Como vira web
- Escala tipográfica e de espaço **fluida** com piso e teto: `clamp(min, preferido, max)` gerado pela fórmula Utopia
  ([tópico 03](../../topicos/03-tipografia-fluida.md), `repos_ref/utopia-core-scss`).
- Proporção de mídia: `aspect-ratio` para reservar espaço (evita CLS) e para direção de arte por breakpoint
  (`<picture>` com recortes diferentes) — [tópico 18](../../topicos/18-imagens-fontes-cls.md).
- Escala por contexto: `container queries` deixam o mesmo componente mudar de escala pelo espaço que tem
  ([tópico 05](../../topicos/05-responsividade-breakpoints-container-queries.md)).

## Tokens e componentes
- Escala nomeada por papel (display-xl 60 → eyebrow 12–13 no SmoothUI) em vez de "xs…9xl" sem significado
  [LIDO: doc 33]. Raio também é escala por elemento (6/8/10/14 px).

## No repositório
- [Tópicos 03, 04, 05, 18](../../topicos/03-tipografia-fluida.md); tokens de tamanho prontos: `repos_ref/open-props`.

## Observado em sites [MEDIDO: doc 29]
- Sites de moda e arte usam **herói de tela cheia** (LV 1440×810, Osklen 1781×1125, Louvre 1425×972): escala máxima
  para a imagem, tipografia pequena e contida por cima — contraste de escala imagem × texto.
- **Acne**: herói de meia tela (713×1069), assimétrico — escala com tensão ([13](13-equilibrio.md)).

## Como medir
- Razão entre o maior e o menor texto da dobra; conte quantos tamanhos distintos aparecem (mais de 6–8 = escala sem
  sistema).
- Zoom a 200% e largura de 320 px: a escala fluida respeita piso?

## Treino
1. Monte a mesma seção com razão de escala 1,2 e 1,5. Qual combina com conteúdo institucional? E com uma campanha?
2. Reduza um título de 48 para 36 px e aumente o espaço acima dele. A hierarquia piorou ou só ficou mais calma?

## Tensões e erros comuns
- `vw` puro sem piso: texto minúsculo no celular e gigante em tela larga.
- Escala modular seguida às cegas (crítica do Butterick) versus escala nenhuma (caos): escala como ponto de partida.

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Área logada: saltos pequenos (conteúdo institucional e de dados); vitrine pública: um único salto grande no herói.
