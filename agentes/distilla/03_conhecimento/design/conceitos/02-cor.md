---
id: cor
titulo: "Cor"
familia: grafico
grupo: elemento
pergunta: "que cor, com que papel, em que espaço de cor?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.2 Colour; 3.3 Colour Contrast (Itten); 4.2 Colour Science (trichromacy, opponency, CIELAB) — 2026-10-24"
  - "butterick: color — 2026-10-24"
  - "doc 33 (daisyUI, Nuxt UI, tweakcn, SmoothUI: papéis e OKLCH medidos na VM) — 2026-10-24"
  - "IBM Carbon, Color tokens (papéis, temas, contraste por token), carbondesignsystem.com/elements/color/tokens — 2026-10-27"
  - "GOV.UK Design System, Colour (funções, não hex; cores funcionais), design-system.service.gov.uk/styles/colour — 2026-10-27"
  - "WCAG 2.2, 1.4.3 Contrast (Minimum), w3.org/WAI/WCAG22/Understanding/contrast-minimum — 2026-10-27"
  - "WCAG 2.2, 1.4.11 Non-text Contrast, w3.org/WAI/WCAG22/Understanding/non-text-contrast — 2026-10-27"
medidas:
  - "contraste de cada par fundo/conteúdo ≥ 4,5:1 texto e ≥ 3:1 UI, em claro e escuro | axe ou DevTools | tópico 16"
  - "cores cruas fora do token = 0 | grep de hex e rgb() nos componentes | seção Como medir"
  - "CTA primary acima da dobra = 1 | contagem no print ou no DOM | conceito 08"
  - "hex copiado em componente = 0 | grep de # seguido de 3–6 hex nos componentes | GOV.UK Colour"
topicos: [02, 21, 16, 34]
docs: [16, 17, 29, 33]
repos: [open-props, style-dictionary, tailwindcss, shadcn-ui, carbon, primer-react, uswds, tremor]
vm: [jnsahaj/tweakcn, saadeghi/daisyui, nuxt/ui, irsyadadl/intentui, educlopez/smoothui, themesberg/flowbite]
ferramentas: [detectar-pilha.js]
toolkits: [direcao-de-design]
conceitos: [contraste, enfase-e-ponto-focal, hierarquia, ritmo-e-repeticao, sistema-de-design, textura-e-padrao, dados-densos, identidade-e-assinatura-visual, preferencias-do-usuario]
tensoes: []
---

# 02 — Cor

## Em uma frase
Cor é um **papel** antes de ser um tom: cada cor da interface precisa responder "para que serve" (marca, ação,
estado, fundo, texto) e funcionar em claro, escuro e sob qualquer tela.

## Quando importa e quando não usar
- Importa ao montar paleta e tema, quando "tudo chama atenção", quando o escuro quebra, ou quando estado (erro,
  sucesso) só se distingue pela cor.
- Não resolve hierarquia sozinha: se a ordem de leitura está errada, comece por [tamanho e peso](14-hierarquia.md).

## O que a evidência diz
- **Dois sistemas** [LIDO 2026-10-24: BCcampus §3.2]: luz soma (RGB, tela) e tinta subtrai (CMYK, papel). As faixas se sobrepõem
  mas não coincidem; paleta boa funciona nos dois e não depende de **uma** cor exata, porque o ambiente do leitor
  (luz, tela, cores vizinhas) sempre interfere.
- **Sete contrastes de Itten** [LIDO 2026-10-24: BCcampus §3.3]: de matiz, claro-escuro, quente-frio, complementar,
  simultâneo, de saturação e **de extensão** (área: pouca cor forte equilibra muita cor neutra).
- **Como o olho lê cor** [LIDO 2026-10-24: BCcampus §4.2]: três tipos de cone (tricromacia) e, depois, pares opostos
  (verde–vermelho, azul–amarelo, escuro–claro). O espaço **CIELAB** nasceu desses pares: L = luminosidade, a e b = os
  eixos opostos. Diferença percebida se mede como distância nesse espaço (ΔE).
- **Cor no texto** [LIDO 2026-10-24: Butterick, "color"]: cor é ênfase; use pouco, prefira tons escuros e saturados o suficiente
  para ler, e nunca cor como único sinal.
- **Bibliotecas de 2026** [MEDIDO 2026-10-24: inventário na VM, doc 33]: daisyUI 4.126 ocorrências de `oklch(`, Intent UI 3.229,
  tweakcn 2.683 — as rampas novas nascem em OKLCH.

## Regras de decisão
- Toda cor nova entra como **papel** (marca, ação, estado, fundo, texto), nunca como valor solto (doc 33: Nuxt UI
  proíbe paleta crua dentro de componente).
- Todo papel de fundo tem par de conteúdo (`x` / `x-foreground`, `primary` / `primary-content`) com ≥ 4,5:1 em
  **todos** os temas (skill de cor da daisyUI, regra 9).
- Uma cor de ação primária por tela; a cor de marca aparece em 3–5 lugares por dobra (contraste de extensão; SmoothUI
  e daisyUI, doc 33).
- Estado (erro, aviso, sucesso) sempre com texto ou ícone além da cor (Butterick; WCAG 1.4.1).
- Rampa em OKLCH variando L; validar em claro e escuro antes de virar token [INFERÊNCIA 2026-10-24 a partir de BCcampus §4.2 + doc 33].
- Valor hexadecimal copiado dentro de componente = 0: use a função ou o token (GOV.UK Colour: não copiar o hex; usar
  `govuk-functional-colour()`).
- A cor de foco serve só para foco (GOV.UK Colour: amarelo de foco reservado a indicar o elemento focado).
- Texto ≥ 4,5:1; texto grande (≥ 24 px, ou ≥ 18,5 px em negrito) e partes de controle ≥ 3:1, sem arredondar (WCAG 1.4.3
  e 1.4.11: 4,499:1 falha).

## Como vira interface
- **OKLCH é o CIELAB da web** [INFERÊNCIA 2026-10-24 a partir de BCcampus §4.2 + doc 33]: `oklch(L C H)` separa luminosidade (L),
  croma (C) e matiz (H) de forma perceptualmente uniforme — mudar L muda a claridade percebida sem mudar o matiz.
- **Papéis semânticos** convergiram entre bibliotecas [LIDO 2026-10-24: doc 33]:
  - daisyUI: `primary/secondary/accent/neutral/base-100..300/info/success/warning/error`, cada um com `*-content`
    (a cor do texto **sobre** ela) — a dupla fundo/conteúdo é o contraste embutido no token.
  - Nuxt UI: 7 cores semânticas; ação principal = `primary`, secundária = `neutral` + `outline/ghost`, destrutiva =
    `error`; nunca paleta crua do Tailwind dentro de componente.
  - shadcn: pares `x` / `x-foreground` em variáveis CSS ([doc 16 §1.3](../../../02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md)).
- **Tema**: `data-theme` no `<html>` ou em qualquer nó (daisyUI aninha temas), `color-scheme`, `light-dark()`;
  regra da daisyUI: com cor semântica, **não use `dark:`** — o tema troca o valor da variável.

## Tokens e componentes
- Camadas: rampa (OKLCH, 11 passos) → semântica (papel) → componente (`Button color="primary"`). O sistema inteiro de
  tokens está em [46 — Sistema de design](46-sistema-de-design.md).
- Ferramentas de tema: tweakcn (editor visual que exporta variáveis e instala por `shadcn add <url do tema>`), Theme
  Studio do SmoothUI, `@plugin "daisyui/theme"`.
- Peças do repositório e para quê: tokens em arquivo (`05_terceiros/repos_ref/style-dictionary`, `05_terceiros/repos_ref/open-props`); papéis de
  cor documentados em design systems públicos (`05_terceiros/repos_ref/carbon`, `05_terceiros/repos_ref/primer-react`, `05_terceiros/repos_ref/uswds`); cor em
  gráfico (`05_terceiros/repos_ref/tremor`); tokens e tema ([tópico 02](../../topicos/02-design-tokens.md),
  [tópico 21](../../topicos/21-tema-claro-escuro-i18n.md), [tópico 34](../../topicos/34-design-system-shadcn-movimento-layers.md)).

## Piso técnico
- Contraste 4,5:1 (texto) e 3:1 (texto grande, bordas e ícones de controle) — WCAG 1.4.3 e 1.4.11
  ([tópico 16](../../topicos/16-acessibilidade-base.md)).
- Tema por variável CSS e `color-scheme`: sem JS obrigatório; o script de tema (se houver) é pequeno, próprio e
  compatível com CSP (sem `inline` não assinado).
- `forced-colors: active`: cores semânticas não podem ser a única pista.

## Evidência de mercado
- A rodada 7 **não mediu cor** nos 20 sites (o detector lê pilha, estrutura e CSS moderno). Os prints de 1440 e 375 px
  estão no Drive (`capturas/r07-*`) — medir a extensão da cor de marca neles é o treino 4 abaixo.
- **SmoothUI** documenta o orçamento da cor de marca (3–5 lugares por dobra) no próprio brief [LIDO 2026-10-24: doc 33].
- [LIDO 2026-10-27: Carbon, Color tokens] **IBM Carbon** organiza a cor por papel (`$background`, `$layer-01`, `$field-01`,
  `$border-subtle-01`, `$text-primary`, `$icon-primary`, `$support-error`, `$focus`, `$interactive`) em 4 temas (White,
  Gray 10, Gray 90, Gray 100); a descrição do token declara o contraste exigido (ex.: 3:1 AA para elemento não textual); tokens
  de componente nunca saem do próprio componente.
- [LIDO 2026-10-27: GOV.UK, Colour] **GOV.UK** usa funções em vez de hex e cores funcionais com papel fixo: texto, link
  (com hover e visitado), borda, foco (amarelo, só para foco), erro, sucesso, marca.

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
- Gradiente roxo sobre branco: a skill `frontend-design` lista como clichê de interface gerada por IA [LIDO 2026-10-24: doc 33].

## Onde aplicar
- **Qualquer produto:** papéis semânticos com par fundo/conteúdo; rampa em OKLCH validada em claro e escuro antes de
  virar token.
- **Painel ou área logada:** uma ação primária por tela; estados (sucesso, aviso, erro) com texto ou ícone.
- **Landing e loja:** cor de marca com orçamento por dobra; o CTA é o lugar mais saturado da tela.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [02](../../topicos/02-design-tokens.md) · [21](../../topicos/21-tema-claro-escuro-i18n.md) · [16](../../topicos/16-acessibilidade-base.md) · [34](../../topicos/34-design-system-shadcn-movimento-layers.md)
- **Docs:** [16](../../../02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md) · [17](../../../02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [open-props](https://github.com/argyleink/open-props) · [style-dictionary](https://github.com/style-dictionary/style-dictionary) · [tailwindcss](https://github.com/tailwindlabs/tailwindcss) · [shadcn-ui](https://github.com/shadcn-ui/ui) · [carbon](https://github.com/carbon-design-system/carbon) · [primer-react](https://github.com/primer/react) · [uswds](https://github.com/uswds/uswds) · [tremor](https://github.com/tremorlabs/tremor)
- **Estudados na VM:** [jnsahaj/tweakcn](https://github.com/jnsahaj/tweakcn) · [saadeghi/daisyui](https://github.com/saadeghi/daisyui) · [nuxt/ui](https://github.com/nuxt/ui) · [irsyadadl/intentui](https://github.com/irsyadadl/intentui) · [educlopez/smoothui](https://github.com/educlopez/smoothui) · [themesberg/flowbite](https://github.com/themesberg/flowbite)
- **Ferramentas:** [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Vizinhos:** [Contraste](07-contraste.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Hierarquia](14-hierarquia.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Textura e padrão](04-textura-e-padrao.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md)
- **Quem aponta para cá:** [Textura e padrão](04-textura-e-padrao.md) · [Contraste](07-contraste.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Hierarquia](14-hierarquia.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md)
<!-- ligacoes:fim -->
