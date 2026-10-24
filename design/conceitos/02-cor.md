---
id: cor
titulo: "Cor"
familia: elemento
fontes:
  - "bc: 3.2 Colour; 3.3 Colour Contrast (Itten); 4.2 Colour Science (trichromacy, opponency, CIELAB)"
  - "butterick: color"
topicos: [02, 21, 16, 34]
docs: [16, 17, 29, 33]
repos: [open-props, style-dictionary, tailwindcss, shadcn-ui, carbon, primer-react, uswds, tremor]
vm: [jnsahaj/tweakcn, saadeghi/daisyui, nuxt/ui, irsyadadl/intentui, educlopez/smoothui, themesberg/flowbite]
ferramentas: [detectar-pilha.js]
toolkits: [direcao-de-design]
conceitos: [contraste, enfase-e-ponto-focal, hierarquia, ritmo-e-repeticao]
---

# 02 — Cor

## Em uma frase
Cor é um **papel** antes de ser um tom: cada cor da interface precisa responder "para que serve" (marca, ação,
estado, fundo, texto) e funcionar em claro, escuro e sob qualquer tela.

## O que as apostilas dizem (palavras próprias)
- **Dois sistemas** [LIDO: BCcampus §3.2]: luz soma (RGB, tela) e tinta subtrai (CMYK, papel). As faixas se sobrepõem
  mas não coincidem; paleta boa funciona nos dois e não depende de **uma** cor exata, porque o ambiente do leitor
  (luz, tela, cores vizinhas) sempre interfere.
- **Sete contrastes de Itten** [LIDO: BCcampus §3.3]: de matiz, claro-escuro, quente-frio, complementar,
  simultâneo, de saturação e **de extensão** (área: pouca cor forte equilibra muita cor neutra).
- **Como o olho lê cor** [LIDO: BCcampus §4.2]: três tipos de cone (tricromacia) e, depois, pares opostos
  (verde–vermelho, azul–amarelo, escuro–claro). O espaço **CIELAB** nasceu desses pares: L = luminosidade, a e b = os
  eixos opostos. Diferença percebida se mede como distância nesse espaço (ΔE).
- **Cor no texto** [LIDO: Butterick, "color"]: cor é ênfase; use pouco, prefira tons escuros e saturados o suficiente
  para ler, e nunca cor como único sinal.

## Como vira web
- **OKLCH é o CIELAB da web** [INFERÊNCIA a partir de BCcampus §4.2 + doc 33]: `oklch(L C H)` separa luminosidade (L),
  croma (C) e matiz (H) de forma perceptualmente uniforme — mudar L muda a claridade percebida sem mudar o matiz.
  Por isso as bibliotecas novas geram rampas em OKLCH: daisyUI 4.126 ocorrências de `oklch(`, Intent UI 3.229,
  tweakcn 2.683 [MEDIDO: inventário na VM, doc 33].
- **Papéis semânticos** convergiram entre bibliotecas [LIDO: doc 33]:
  - daisyUI: `primary/secondary/accent/neutral/base-100..300/info/success/warning/error`, cada um com `*-content`
    (a cor do texto **sobre** ela) — a dupla fundo/conteúdo é o contraste embutido no token.
  - Nuxt UI: 7 cores semânticas; ação principal = `primary`, secundária = `neutral` + `outline/ghost`, destrutiva =
    `error`; nunca paleta crua do Tailwind dentro de componente.
  - shadcn: pares `x` / `x-foreground` em variáveis CSS ([doc 16 §1.3](../../16_shadcn_reactbits_layers_estudados.md)).
- **Tema**: `data-theme` no `<html>` ou em qualquer nó (daisyUI aninha temas), `color-scheme`, `light-dark()`;
  regra da daisyUI: com cor semântica, **não use `dark:`** — o tema troca o valor da variável.
- **Contraste de extensão** vira regra de orçamento: SmoothUI limita o rosa da marca a 3–5 lugares por dobra
  [LIDO: `.ui-craft/brief.md`, doc 33]; daisyUI manda usar `primary` **uma vez** por página.

## Tokens e componentes
Camadas: rampa (OKLCH, 11 passos) → semântica (papel) → componente (`Button color="primary"`). Ferramentas de tema:
tweakcn (editor visual que exporta variáveis e instala por `shadcn add <url do tema>`), Theme Studio do SmoothUI,
`@plugin "daisyui/theme"`. Tokens em arquivo: `repos_ref/style-dictionary`, `repos_ref/open-props`.

## No repositório
- [Tópico 02 — tokens](../../topicos/02-design-tokens.md) e [tópico 21 — claro/escuro](../../topicos/21-tema-claro-escuro-i18n.md).
- [Tópico 16 — acessibilidade](../../topicos/16-acessibilidade-base.md) (contraste 4,5:1 e 3:1).
- Design systems públicos com papéis de cor documentados: `repos_ref/carbon`, `repos_ref/primer-react`,
  `repos_ref/uswds`; cor em gráfico: `repos_ref/tremor`.
- [Tópico 34](../../topicos/34-design-system-shadcn-movimento-layers.md): tokens do shadcn no DS.

## Observado em sites
- A rodada 7 **não mediu cor** nos 20 sites (o detector lê pilha, estrutura e CSS moderno). Os prints de 1440 e 375 px
  estão no Drive (`capturas/r07-*`) — medir a extensão da cor de marca neles é o treino 4 abaixo.
- **SmoothUI** documenta o orçamento da cor de marca (3–5 lugares por dobra) no próprio brief [LIDO: doc 33].

## Como medir
- Contraste de cada par fundo/conteúdo (claro **e** escuro) com axe ou DevTools; meta 4,5:1 texto, 3:1 UI.
- Conte cores cruas no código: `grep -E "#[0-9a-f]{3,6}|rgb\(" components/` — cor fora do token é dívida.
- Conte usos de `primary` acima da dobra: mais de um CTA primário compete ([08](08-enfase-e-ponto-focal.md)).

## Treino
1. Monte uma rampa de 11 passos em OKLCH variando só L; confira que os passos parecem igualmente espaçados.
2. Pegue a paleta da daisyUI (`base/primary/*-content`) e mapeie para os tokens do seu projeto. Onde falta o
   "conteúdo sobre a cor"?
3. Aplique os 7 contrastes de Itten num mesmo card e diga qual domina.
4. Em 5 prints `r07-*` do Drive, estime a área da cor de marca na dobra (conta-gotas + área aproximada). Quem usa
   contraste de extensão (pouca cor forte, muito neutro)?

## Tensões e erros comuns
- Paleta "democrática" (5 cores com o mesmo peso): ninguém sabe o que é ação. Contraste de extensão resolve.
- `text-gray-800` fixo sobre fundo que troca de tema: some no escuro (regra 8 da skill de cor da daisyUI).
- Gradiente roxo sobre branco: a skill `frontend-design` lista como clichê de interface gerada por IA [LIDO: doc 33].

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Papéis semânticos com par fundo/conteúdo; uma ação primária por tela; estados (sucesso, aviso, erro) sempre com texto
ou ícone além da cor; rampa em OKLCH validada em claro e escuro antes de virar token.
