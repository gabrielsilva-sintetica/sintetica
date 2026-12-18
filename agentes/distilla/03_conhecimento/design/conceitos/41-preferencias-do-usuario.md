---
id: preferencias-do-usuario
titulo: "Preferências do usuário: movimento, tema, contraste, tamanho e idioma"
familia: qualidade
grupo: acessibilidade
pergunta: "a interface obedece ao que a pessoa já configurou no aparelho?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "MDN, prefers-reduced-motion (última modificação 2026-06-10), developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion — 2026-10-28"
  - "WCAG 2.2, 2.3.3 Animation from Interactions (AAA), w3.org/WAI/WCAG22/Understanding/animation-from-interactions — 2026-10-28"
  - "WCAG 2.2, 1.4.10 Reflow (AA), w3.org/WAI/WCAG22/Understanding/reflow — 2026-10-28"
  - "Apple HIG, Accessibility (Reduce Motion, Increase Contrast, Dynamic Type 200%) e Layout (Dynamic Type) — 2026-10-28"
  - "tópico 15 (reduced-motion em camadas) e tópico 21 (tema claro/escuro e i18n) — 2026-10-01"
  - "doc 14 §5 (tema sem flash: next-themes, script antes da pintura) — 2026-10-01"
  - "doc 29 §0.3 e tópico 36 passo 17 (Rijksmuseum 42 regras de movimento reduzido; LV 0) — 2026-10-24"
  - "doc 25 (IKEA 82 regras prefers-reduced-motion) via tópico 36 — 2026-10-23"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, regras prefers-reduced-motion, prefers-color-scheme, prefers-contrast e forced-colors nas folhas legíveis de 14 páginas — 2026-10-28"
medidas:
  - "com prefers-reduced-motion: reduce, 0 animações de deslocamento, escala, paralaxe ou laço rodando | DevTools Rendering + document.getAnimations() | tópico 15"
  - "a 320 px de largura (ou 400% de zoom), 0 rolagem horizontal fora de tabela, mapa ou diagrama | medir-qualidade-layout.py, DevTools | WCAG 1.4.10"
  - "texto a 200% sem corte nem sobreposição | zoom do navegador | Apple HIG e tópico 16"
  - "tema escuro sem flash do claro na carga | gravação de tela, DevTools | doc 14 §5"
topicos: [15, 21, 16, 05]
docs: [14, 29, 13]
repos: [next-themes, lenis, motion]
vm: []
ferramentas: [medir-qualidade-layout.py, detectar-pilha.js]
toolkits: []
starter_kit: [vanilla, nextjs]
links: [acessibilidade.md]
mcp: [chrome-devtools-mcp]
conceitos: [animacao-e-transicao, movimento, cor, contraste, teclado-e-foco, grade-responsiva]
tensoes: [animacao-e-transicao]
---

# 41 — Preferências do usuário: movimento, tema, contraste, tamanho e idioma

## Em uma frase
Quem pediu menos movimento, tema escuro, mais contraste, letra maior ou outro idioma no aparelho já disse o que precisa;
a interface lê essas preferências por CSS e obedece sem pedir de novo.

## Quando importa e quando não usar
- Importa em toda interface com animação, cor de marca forte, texto longo, layout fixo ou público em mais de um idioma.
- Sinais: paralaxe que roda com "reduzir movimento" ligado; flash branco antes do tema escuro; texto cortado ao
  aumentar a fonte; rolagem horizontal a 320 px; página em pt-PT para quem está no Brasil.
- Preferência do aparelho é o padrão; um controle na página pode sobrepor (tema), mas nunca ignorar.

## O que a evidência diz
- [LIDO 2026-10-28: MDN, prefers-reduced-motion] Baseline amplamente disponível desde janeiro de 2020. Ligado no Windows,
  macOS, iOS, Android ("Remover animações"), GNOME e KDE. Recomenda trocar escala, panorâmica e paralaxe por
  esmaecimento e manter só movimento essencial; existe a dica de cliente `Sec-CH-Prefers-Reduced-Motion` para o servidor.
- [LIDO 2026-10-28: WCAG 2.3.3, AAA] Animação disparada por interação pode ser desligada, salvo se essencial; técnica C39
  (`prefers-reduced-motion`). Animação que começa sozinha é do 2.2.2 (pausar, parar, ocultar).
- [LIDO 2026-10-28: WCAG 1.4.10, AA] Sem perda e sem rolagem em duas direções a 320 px CSS de largura (= 1280 px a 400%)
  ou 256 px de altura; exceções: tabelas de dados, mapas, diagramas, vídeo, barras de ferramentas de edição.
- [LIDO 2026-10-28: Apple HIG, Accessibility e Layout] Texto ampliável até ≥ 200%; com Reduce Motion, apertar molas,
  trocar deslocamentos em x/y/z por esmaecimento, evitar profundidade e desfoque animados; com Increase Contrast,
  oferecer esquema de cor de maior contraste; com Dynamic Type, empilhar o que estava lado a lado.
- [LIDO 2026-10-01: tópico 15] Reduzir em camadas (CSS global, componente, JS com `matchMedia` + `change`, bibliotecas,
  canvas e vídeo); manter opacidade e cor curtas (≤ 150–200 ms); estado final como padrão.
- [LIDO 2026-10-01: doc 14 §5] Tema sem flash: script mínimo antes da pintura lendo a escolha salva ou
  `prefers-color-scheme` (next-themes; versão sem biblioteca no AstroWind).
- [MEDIDO 2026-10-24: doc 29 §0.3] Rijksmuseum 42 regras de movimento reduzido; Louis Vuitton 8 animações por rolagem e 0
  regras; [OBSERVADO 2026-10-23: tópico 36] IKEA 82 regras.

## Regras de decisão
- **Com `prefers-reduced-motion: reduce`, 0 animações de deslocamento, escala, paralaxe, desfoque ou laço**; mantenha
  esmaecimento ≤ 200 ms e mudança de cor (tópico 15; MDN; Apple HIG).
- **Toda animação que começa sozinha e dura > 5 s tem botão de pausa** (WCAG 2.2.2; tópico 16).
- **A 320 px CSS (ou 400%), 0 rolagem horizontal** fora de tabela, mapa, diagrama ou barra de edição (WCAG 1.4.10).
- **Texto a 200% sem corte**: alturas em `min-height`, nunca `height` fixa em caixa de texto; linhas lado a lado
  empilham (Apple HIG, Layout; tópico 16).
- **Tema: segue `prefers-color-scheme` por padrão, escolha salva sobrepõe, script de < 1 KB antes da pintura e
  `<meta name="color-scheme">`** (doc 14 §5).
- **`prefers-contrast: more` e `forced-colors: active`**: bordas e foco continuam visíveis; nada de informação só por
  `background-image` ou sombra (WCAG 1.4.11 em [07](07-contraste.md)).
- **Idioma: URL por idioma + `hreflang` recíproco + `lang` no `<html>`**; nunca idioma só em `localStorage` (tópico 20,
  tópico 21).

## Como vira interface
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important;
    transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
:root { color-scheme: light dark; }
@media (prefers-color-scheme: dark) { :root { --fundo: #0b0b0c; --texto: #f2f2f2; } }
@media (forced-colors: active) { .botao { border: 1px solid ButtonText; } }
```
- JS: `matchMedia('(prefers-reduced-motion: reduce)')` com `change`; bibliotecas (Lenis, Motion) não iniciam em reduce.

## Tokens e componentes
- Tokens de movimento com par reduzido (`--dur-entrada` e `--dur-entrada-reduzida`); tokens de cor em dois temas e um
  de alto contraste; tamanhos em `rem`.
- Peças: [tópico 15](../../topicos/15-reduced-motion.md), [tópico 21](../../topicos/21-tema-claro-escuro-i18n.md),
  [tópico 05](../../topicos/05-responsividade-breakpoints-container-queries.md) (reflow);
  `04_recursos/ferramentas/medir-qualidade-layout.py` (conta regras de preferência e rolagem horizontal em lote),
  `04_recursos/ferramentas/detectar-pilha.js` (regras de movimento reduzido); `chrome-devtools-mcp` (emular preferências);
  referências **não clonadas nesta máquina**: [next-themes](https://github.com/pacocoursey/next-themes) (tema sem flash),
  [lenis](https://github.com/darkroomengineering/lenis) e [motion](https://github.com/motiondivision/motion) (respeitar
  reduce na biblioteca).

## Piso técnico
- Tudo em CSS; o JS só reforça (bibliotecas e canvas).
- Conteúdo visível sem animação (estado final padrão, [38](38-melhoria-progressiva.md)).
- Script de tema inline precisa de nonce ou hash na CSP estrita ([42](42-seguranca-e-terceiros.md)).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] Regras nas folhas de estilo legíveis da página inicial (folhas de
outra origem não são legíveis pelo script):

| Marca | `prefers-reduced-motion` | `prefers-color-scheme` | `forced-colors` | `@container` |
|---|---|---|---|---|
| GitHub | 280 | 254 | 216 | 83 |
| Linear | 46 | 1 | 0 | 7 |
| Vercel | 28 | 0 (tema por classe; `color-scheme: dark light`) | 3 | 106 |
| Shopify | 16 | 0 | 0 | 2 |
| GOV.UK | 14 | 0 | 53 | 7 |
| Airbnb | 11 | 1 | 1 | 45 |
| IBM | 71 | 0 | 22 (+ 79 `prefers-contrast`) | 2 |
| Mercado Livre | 21 | 0 | 0 | 0 |
| Notion | 19 | 0 | 0 | 45 |
| Figma | 4 | 0 | 0 | 0 |
| Nubank | 3 | 0 | 0 | 0 |
| BBC | **0** | 0 | 0 | 0 |
| Apple | **0** | 0 | 0 | 0 |
| Stripe | não legível (5 folhas de outra origem) | — | — | — |

- Leitura: GitHub trata as quatro preferências em escala de design system (Primer); GOV.UK prioriza `forced-colors`
  (modo de alto contraste do Windows); a Apple não tem nenhuma regra `prefers-reduced-motion` no CSS da home medida
  (pode tratar em JS — não verificado), nem a BBC. A IBM (Carbon) é a única com dezenas de regras `prefers-contrast`.
  Nenhuma das 13 comparáveis rolou na horizontal a 375 px.
- [LIDO 2026-10-28: Apple HIG, Accessibility] A Apple orienta reduzir movimento e oferecer contraste maior nos apps.
- [MEDIDO 2026-10-24: doc 29 §0.3] Rijksmuseum 42 regras, LV 0 (anti-exemplo com 8 animações por rolagem).

## Como medir
1. DevTools → Rendering → emular `prefers-reduced-motion: reduce`, `prefers-color-scheme: dark`, `prefers-contrast: more`,
   `forced-colors: active`; recarregar e olhar.
2. `document.getAnimations().filter(a => a.playState === 'running')` em reduce: só transições curtas.
3. Largura 320 px e zoom 200%/400%: rolagem horizontal = 0 (`scrollWidth > clientWidth`).
4. Gravação da carga com tema escuro salvo: nenhum quadro claro.

## Treino
1. Pegue uma landing com paralaxe e entregue a versão reduce: lista do que sai, do que vira esmaecimento e prova com
   `getAnimations()`.
2. Faça o tema escuro sem flash com script < 1 KB e nonce; grave a carga.
3. Teste uma página a 320 px e 200% de texto; corrija as caixas de altura fixa.

## Tensões e erros comuns
- **Animação de marca × reduce** ([18](18-animacao-e-transicao.md)): a assinatura animada precisa de versão estática
  igualmente de marca.
- Só a regra global: canvas, vídeo e Lenis continuam rodando (tópico 15).
- Emular viewport não emula a preferência; `useReducedMotion` lido uma vez só.

## Onde aplicar
- **Landing:** reduce em camadas; tema seguindo o sistema.
- **Loja:** carrossel sem autoplay em reduce; imagens de produto que funcionam nos dois temas.
- **SaaS/painel:** tema escuro e alto contraste como cidadãos de primeira classe; densidade que aguenta 200%.
- **App web:** idioma por URL e `lang`; preferência salva sincronizada com o sistema.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [15](../../topicos/15-reduced-motion.md) · [21](../../topicos/21-tema-claro-escuro-i18n.md) · [16](../../topicos/16-acessibilidade-base.md) · [05](../../topicos/05-responsividade-breakpoints-container-queries.md)
- **Docs:** [14](../../../02_estudos/04_repositorios/14_lacunas_repos_seguranca_seo_tooling.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [13](../../../02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [next-themes](https://github.com/pacocoursey/next-themes) · [lenis](https://github.com/darkroomengineering/lenis) · [motion](https://github.com/motiondivision/motion)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [acessibilidade.md](../../../04_recursos/links/acessibilidade.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Animação e transição](18-animacao-e-transicao.md) · [Movimento](09-movimento.md) · [Cor](02-cor.md) · [Contraste](07-contraste.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md) · [Grade responsiva e adaptação](22-grade-responsiva.md)
- **Em tensão com:** [Animação e transição](18-animacao-e-transicao.md)
- **Quem aponta para cá:** [Cor](02-cor.md) · [Contraste](07-contraste.md) · [Movimento](09-movimento.md) · [Animação e transição](18-animacao-e-transicao.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md)
<!-- ligacoes:fim -->
