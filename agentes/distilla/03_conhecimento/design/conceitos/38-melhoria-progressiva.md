---
id: melhoria-progressiva
titulo: "Melhoria progressiva (sem JS obrigatório)"
familia: qualidade
grupo: resiliencia
pergunta: "se o JavaScript falhar, atrasar ou for bloqueado, a pessoa ainda lê e conclui a tarefa?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "GOV.UK Service Manual, Building a resilient frontend using progressive enhancement (atualizado 2024-09-27), gov.uk/service-manual/technology/using-progressive-enhancement — 2026-10-28"
  - "GOV.UK Design System, Cookie banner (versão de servidor sem JS) — 2026-10-28"
  - "web.dev, Rendering on the Web (atualizado 2026-01-05) — 2026-10-28"
  - "tópico 01 §1 (classe js + noscript) e tópico 15 (estado final como padrão) — 2026-10-01"
  - "tópico 36 passos 1 e 13 (ação principal em form; details no menu) — 2026-10-23"
  - "doc 07 §1.4 e doc 09 (opacity:0 no HTML esperando JS) — 2026-10-01"
  - "doc 31 R14 e R15 (select customizável, commandfor, popover: melhoria progressiva de verdade) — 2026-10-24"
  - "doc 13 §1 e §8 (dialog nativo, carrossel com scroll-snap) — 2026-10-01"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, carga a 375 px com JavaScript desligado (texto visível, h1, blocos com opacidade 0) em 14 páginas — 2026-10-28"
medidas:
  - "com JS desligado: h1 visível e ≥ 80% do texto da versão com JS | DevTools (Disable JavaScript) ou medir-qualidade-layout.py | seção Como medir"
  - "0 blocos de conteúdo com opacity:0 sem JS | medir-qualidade-layout.py (sem_js.opacidade_zero) | tópico 01"
  - "100% das ações principais (enviar, comprar, filtrar, navegar) em <form> ou <a href> | grep e leitura | tópico 36 passo 1"
topicos: [01, 15, 36, 23]
docs: [07, 09, 13, 31]
repos: [htmx, govuk-frontend, a11y-dialog, mjml, react-email, serwist]
vm: []
ferramentas: [medir-qualidade-layout.py, exemplo-verificar-menu-details.mjs, exemplo-webkit-gaveta.mjs]
toolkits: []
starter_kit: [vanilla, nextjs]
links: [css-e-layout.md]
mcp: []
conceitos: [fronteira-cliente-servidor, resposta-a-interacao, semantica-e-nomes, encontrabilidade, seguranca-e-terceiros, teclado-e-foco]
tensoes: [animacao-e-transicao]
---

# 38 — Melhoria progressiva (sem JS obrigatório)

## Em uma frase
A página funciona em três camadas — HTML que já lê e conclui a tarefa, CSS que dá forma, JS que acelera e enriquece —
e a falha de uma camada de cima nunca apaga a de baixo.

## Quando importa e quando não usar
- Importa em toda página pública e em todo fluxo que gera valor (comprar, cadastrar, contatar, filtrar, pagar).
- Sinais: tela branca com o JS bloqueado; conteúdo que só aparece depois de uma animação; botão que é `div`; filtro
  que só existe em estado de cliente; menu que não abre sem JS.
- Editor visual, canvas, mapa e jogo dependem de JS por natureza: dê um equivalente (tabela, exportação, contato) em
  vez de fingir que funcionam sem ele (GOV.UK).

## O que a evidência diz
- [LIDO 2026-10-28: GOV.UK Service Manual] Todo serviço do governo segue melhoria progressiva: HTML primeiro, depois CSS,
  depois JS; o serviço inteiro deve ser percorrível só com HTML. JS falha por rede, bloqueador, queda de CDN, firewall,
  operadora, antivírus e sintaxe não suportada — e é pouco tolerante a erro. Sem CSS-em-JS (o visual quebra junto).
  A página não traz estatística de quantos usuários ficam sem JS.
- [LIDO 2026-10-28: GOV.UK, Cookie banner] Há uma versão do banner por formulário de servidor que todos veem porque não
  depende de JS.
- [LIDO 2026-10-28: web.dev, Rendering on the Web] Hidratação faz a página parecer pronta antes de responder.
- [LIDO 2026-10-01: tópico 01 §1; doc 07 §1.4; doc 09] Esconder conteúdo com `opacity:0` no HTML à espera de JS deixa a
  página em branco se o JS falha e põe o LCP na mão do JS; a classe `js` no `<html>` (primeira coisa do `<head>`) e o
  `<noscript>` resolvem.
- [LIDO 2026-10-24: doc 31 R14, R15] `appearance: base-select` cai no `<select>` comum onde não há suporte;
  `commandfor`/`command` abrem `<dialog>` e popover sem JS — melhoria progressiva nativa.
- [OBSERVADO 2026-10-23: tópico 36 passos 1 e 13] Shopify cadastra por POST nativo; Amazon e Glossier compram em
  `<form>`; só 8 de 20 sites de tecnologia expõem `aria-expanded` no menu, e `<details>` resolve sem JS.

## Regras de decisão
- **Toda ação que gera valor é `<form method>` com `action` ou `<a href>`** (100%); o JS intercepta e acelera, mas o envio
  existe sem ele (GOV.UK Service Manual; tópico 36 passo 1).
- **Com JS desligado, ≥ 80% do texto e o `h1` continuam visíveis** [INFERÊNCIA 2026-10-28: o 80% é a margem desta frente
  para cookies e menus de cliente; a regra GOV.UK é "o serviço inteiro"] — o piso medido abaixo é 0 blocos com
  `opacity:0` sem JS (tópico 01).
- **Conteúdo escondido só com a classe `js` no `<html>`** e estado final como padrão em movimento reduzido (tópico 01,
  tópico 15).
- **Antes de escrever JS de comportamento, use o nativo**: `<details>` (menu, sanfona), `<dialog>` + `commandfor`
  (modal), `popover` (balão), `scroll-snap` (carrossel), `<form method="get">` (filtro) (doc 13 §1 e §8; doc 31 R15).
- **Parte que exige JS → componente isolado e equivalente sem JS** (tabela, exportação, contato) (GOV.UK).
- **SPA em página pública: não** (GOV.UK Service Manual).

## Como vira interface
```html
<head><script>document.documentElement.classList.add('js')</script>
  <style>.js .revela{opacity:0} .js .revela.visivel{opacity:1}</style></head>
<details class="menu"><summary>Menu</summary><nav aria-label="Principal">…</nav></details>
<form method="get" action="/busca"><label for="q">Buscar</label><input id="q" name="q"><button>Buscar</button></form>
<button commandfor="d" command="show-modal">Detalhes</button><dialog id="d">…</dialog>
```
- POST → 303 → página de resultado; o JS troca por `fetch` e atualização otimista ([35](35-resposta-a-interacao.md)).

## Tokens e componentes
- Cada componente do sistema documenta "sem JS = ?" (ex.: `Menu` = `<details>`; `Filtro` = formulário GET; `Modal` =
  `<dialog>`; `Carrossel` = lista com `scroll-snap`).
- Peças: [tópico 01](../../topicos/01-stack-e-renderizacao.md) (classe `js`, ilhas),
  [tópico 23](../../topicos/23-formularios-e-upload.md) (formulário nativo), [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md);
  `04_recursos/ferramentas/medir-qualidade-layout.py` (carga sem JS em lote); `04_recursos/starter_kit/vanilla` e `04_recursos/starter_kit/nextjs`;
  referências **não clonadas nesta máquina**: [govuk-frontend](https://github.com/alphagov/govuk-frontend) (componentes
  que funcionam sem JS), [htmx](https://github.com/bigskysoftware/htmx) (atributos sobre HTML real),
  [a11y-dialog](https://github.com/KittyGiraudel/a11y-dialog) (diálogo acessível pequeno).

## Piso técnico
- É o próprio piso do MANIFESTO: sem JS obrigatório onde der.
- Semântica nativa = teclado e leitor de tela de graça ([39](39-semantica-e-nomes.md), [40](40-teclado-e-foco.md)).
- Menos JS inline = CSP estrita mais fácil ([42](42-seguranca-e-terceiros.md)).
- Robôs que não rodam JS também leem ([43](43-encontrabilidade.md)).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] Página inicial a 375 px com JavaScript desligado:

| Marca | Texto visível sem JS | `h1` visível | Blocos com texto e `opacity:0` |
|---|---|---|---|
| Apple | 5.813 caracteres | sim | 0 |
| Stripe | 10.407 | sim | 23 |
| GitHub | 6.461 | sim | 22 |
| Shopify | 5.527 | sim | 9 |
| Linear | 3.522 | sim | 7 |
| Vercel | 587 | sim | 4 |
| GOV.UK | 3.722 | sim | 0 |
| BBC | 11.299 | (sem `h1`) | 0 |
| Mercado Livre | 4.197 | sim | 0 |
| Nubank | 4.108 | sim | 0 |
| Figma | 2.633 | sim | 2 |
| Notion | 1.948 | sim | 1 |
| IBM | 284 | sim | 0 |
| Airbnb (variante servida à VM) | 33 | não | 0 |

- Leitura: Apple e GOV.UK cumprem o piso inteiro (0 bloco escondido); Stripe e GitHub entregam o texto mas deixam
  dezenas de blocos invisíveis esperando animação por JS — exatamente o anti-padrão do tópico 01; Vercel mostra o `h1`
  e pouco mais.
- [LIDO 2026-10-28: GOV.UK Service Manual] Regra de governo: o serviço inteiro só com HTML.
- [OBSERVADO 2026-10-23: tópico 36 passo 1] Shopify, Amazon e Glossier com ações principais em `<form>`.

## Como medir
1. DevTools → Settings → Debugger → "Disable JavaScript"; recarregar a 375 px; conferir `h1`, texto e as 3 ações
   principais (enviar, comprar, navegar).
2. Em lote: `medir-qualidade-layout.py` (`sem_js`: texto visível, `h1`, `opacidade_zero`).
3. `grep -nE 'onClick=|<div[^>]*role="button"' src/` e procurar `<form` sem `action`.

## Treino
1. Desligue o JS num fluxo de cadastro real; liste o que quebra e reescreva o primeiro passo como `<form>` + 303.
2. Converta uma animação de entrada que começa em `opacity:0` para o padrão classe `js` e meça o texto visível sem JS.
3. Troque um modal em React por `<dialog>` + `commandfor` e registre KB e teclado antes × depois.

## Tensões e erros comuns
- **Animação × melhoria progressiva** ([18](18-animacao-e-transicao.md)): revelar ao rolar com estado inicial invisível
  no HTML. O estado final é o padrão.
- Botão `div` com `onClick`; filtro só em estado de cliente sem URL; formulário sem `action`.
- Polyfill pesado para um recurso que tem fallback natural.

## Onde aplicar
- **Landing:** tudo funciona sem JS; JS só para enfeite e medição.
- **Loja:** busca, filtro, carrinho e compra por formulário; JS acelera.
- **SaaS/painel:** filtros por URL, ações em lote por `<form method="post">` (tópico 36 passo 14).
- **App web:** onde não houver equivalente, ofereça exportação ou contato (GOV.UK).

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [01](../../topicos/01-stack-e-renderizacao.md) · [15](../../topicos/15-reduced-motion.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [23](../../topicos/23-formularios-e-upload.md)
- **Docs:** [07](../../../02_estudos/03_sites-e-marcas/07_webstar_codigo_profundo.md) · [09](../../../02_estudos/01_sintese-e-comparativos/09_sintetica_aprofundado.md) · [13](../../../02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [htmx](https://github.com/bigskysoftware/htmx) · [govuk-frontend](https://github.com/alphagov/govuk-frontend) · [a11y-dialog](https://github.com/KittyGiraudel/a11y-dialog) · [mjml](https://github.com/mjmlio/mjml) · [react-email](https://github.com/resend/react-email) · [serwist](https://github.com/serwist/serwist)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [exemplo-verificar-menu-details.mjs](../../../04_recursos/ferramentas/exemplo-verificar-menu-details.mjs) · [exemplo-webkit-gaveta.mjs](../../../04_recursos/ferramentas/exemplo-webkit-gaveta.mjs)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [css-e-layout.md](../../../04_recursos/links/css-e-layout.md)
- **Vizinhos:** [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Acessibilidade: semântica, estrutura e nomes](39-semantica-e-nomes.md) · [Encontrabilidade: SEO técnico e superfície para agentes](43-encontrabilidade.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md)
- **Em tensão com:** [Animação e transição](18-animacao-e-transicao.md)
- **Quem aponta para cá:** [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Acessibilidade: semântica, estrutura e nomes](39-semantica-e-nomes.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Encontrabilidade: SEO técnico e superfície para agentes](43-encontrabilidade.md)
<!-- ligacoes:fim -->
