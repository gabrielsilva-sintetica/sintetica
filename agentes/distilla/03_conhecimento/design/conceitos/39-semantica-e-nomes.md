---
id: semantica-e-nomes
titulo: "Acessibilidade: semântica, estrutura e nomes"
familia: qualidade
grupo: acessibilidade
pergunta: "a árvore de acessibilidade diz o mesmo que a tela: que página é, onde estão as partes, o que cada controle faz?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "WCAG 2.2, 2.5.3 Label in Name, w3.org/WAI/WCAG22/Understanding/label-in-name — 2026-10-28"
  - "WCAG 2.2, 2.5.8 Target Size (Minimum), w3.org/WAI/WCAG22/Understanding/target-size-minimum — 2026-10-28"
  - "Apple HIG, Accessibility (versão JSON), developer.apple.com/design/human-interface-guidelines/accessibility — 2026-10-28"
  - "tópico 16 (acessibilidade base) — 2026-10-01"
  - "tópico 36 passos 9, 13 e 17 (pular, nome único, um h1) — 2026-10-23"
  - "doc 35 §6 (nome acessível único: 'Confirmar: Fechar' ×11) — 2026-10-24"
  - "doc 31 R09, R10, R11 (amostra por template; ferramenta automática acha 30–60%; checagens fáceis do W3C) — 2026-10-24"
  - "doc 29 §0.3 (h1 ausente, vazio ou repetido em 9 de 20 marcas) — 2026-10-24"
  - "medição própria: medir-qualidade-layout.py na VM do Colab (h1, landmarks, lang, alvos < 24 px, viewport) em 14 páginas — 2026-10-28"
medidas:
  - "1 h1 visível ou nomeado por página; níveis sem salto | medir-qualidade-layout.py, axe | tópico 16"
  - "1 main; pular para o conteúdo apontando para id existente | medir-qualidade-layout.py, script de estrutura | tópico 36 passo 13"
  - "0 nomes acessíveis repetidos para destinos diferentes | script de estrutura (doc 35 §6) | doc 35"
  - "nome acessível começa pelo texto visível (100%) | axe, leitura | WCAG 2.5.3"
  - "alvos ≥ 24×24 px ou com espaço equivalente | medir-qualidade-layout.py, DevTools | WCAG 2.5.8"
topicos: [16, 36, 29]
docs: [29, 31, 35, 13, 22]
repos: [aria-practices, axe-core-npm, react-spectrum, base-ui]
vm: []
ferramentas: [medir-qualidade-layout.py, auditoria-botoes-campos.py, detectar-pilha.js]
toolkits: []
starter_kit: [vanilla]
links: [acessibilidade.md]
mcp: [a11y-mcp]
conceitos: [hierarquia, teclado-e-foco, melhoria-progressiva, encontrabilidade]
tensoes: []
---

# 39 — Acessibilidade: semântica, estrutura e nomes

## Em uma frase
A marcação conta a mesma história que o desenho: um título principal, regiões nomeadas, níveis em ordem, e cada
controle com um nome que começa pelo texto que se vê e que não se repete para destinos diferentes.

## Quando importa e quando não usar
- Sempre. Pesa mais em páginas com muitos cartões, tabelas com ação por linha, planos de preço, menus e ícones-botão.
- Sinais: vários `h1` (um por cartão); `h1` vazio; "Saiba mais" ×6; botão de ícone sem nome; `role` redundante;
  `aria-label` diferente do texto visível.
- O que se vê primeiro é [14 — hierarquia](14-hierarquia.md); aqui é se a **estrutura** acompanha. Teclado e foco são o
  [40](40-teclado-e-foco.md).
- ARIA só quando o HTML não resolve: `role` redundante piora (tópico 16).

## O que a evidência diz
- [LIDO 2026-10-28: WCAG 2.5.3, nível A] O nome acessível de um controle com rótulo de texto **contém** o texto visível;
  boa prática: começar por ele ("Buscar" → "Buscar produtos"). Pontuação e caixa não contam.
- [LIDO 2026-10-28: WCAG 2.5.8, AA] Alvo de ponteiro ≥ 24×24 px CSS, ou espaçado de modo que um círculo de 24 px centrado
  nele não toque outro alvo; links dentro de frase são exceção.
- [LIDO 2026-10-28: Apple HIG, Accessibility] Controles no iOS: padrão 44×44 pt, mínimo 28×28 pt; espaço de ≈ 12 pt em
  volta de elemento com borda e ≈ 24 pt sem borda; contraste de texto 4,5:1 até 17 pt e 3:1 a partir de 18 pt ou negrito.
- [LIDO 2026-10-01: tópico 16] Base: `lang`, pular para o conteúdo, landmarks nativos sem `role` redundante, um `h1`, níveis
  sem salto, decoração com `aria-hidden`, imagem informativa com `alt`, SVG informativo com `<title>`/`<desc>`.
- [MEDIDO 2026-10-24: doc 35 §6] Um app real tinha "Confirmar: Fechar" ×11, "CSV" ×4, "Baixar modelo" ×4 com destinos
  diferentes; o axe não acusa; um script de estrutura acusa. Exceção útil: link no `th scope="row"`.
- [LIDO 2026-10-24: doc 31 R09, legenda] Ferramenta automática acha só 30–60% dos problemas (estimativa do palestrante);
  avalie uma amostra de cada template, de cada componente e de cada jornada crítica, incluindo o menu do celular.
- [LIDO 2026-10-24: doc 31 R11, legenda] Checagens fáceis do W3C: título da página, `alt` pela função, cabeçalhos como
  sumário, contraste em todos os tamanhos, zoom 200%, teclado, rótulo sempre visível.
- [MEDIDO 2026-10-24: doc 29 §0.3] 20 marcas de moda e arte: 3 sem `h1`, 1 vazio, 5 com vários (MASP 6, Serpentine 6);
  MASP e It's Nice That sem landmarks; Acne aponta o "pular" para o cabeçalho.

## Regras de decisão
- **1 `h1` por página** (visível, ou nomeando a página quando o logo ocupa o lugar), níveis sem salto (tópico 16; doc 29
  §0.3 conta 9 de 20 marcas erradas).
- **1 `main`; "pular para o conteúdo" leva a um `id` que existe** (tópico 36 passo 13: só 9 de 20 funcionam).
- **0 nomes acessíveis iguais para destinos diferentes**: "Escolher plano Pro", "Excluir pedido 123" (doc 35 §6).
- **Nome acessível começa pelo texto visível** (WCAG 2.5.3); ícone-botão tem nome; decoração tem `aria-hidden`.
- **Alvo ≥ 24×24 px (AA, WCAG 2.5.8)**; em toque, mire 44 px (Apple HIG: 44 pt padrão; tópico 16).
- **`lang` correto e viewport sem `maximum-scale=1` nem `user-scalable=no`** (tópico 16; WCAG 1.4.4).
- **Auditoria = automático + manual por amostra** (cada template, componente e jornada), porque a ferramenta acha
  30–60% (doc 31 R09).

## Como vira interface
```html
<html lang="pt-BR">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header><nav aria-label="Principal">…</nav></header>
<main id="conteudo" tabindex="-1">
  <h1>Planos</h1>
  <section aria-labelledby="p-pro"><h2 id="p-pro">Pro</h2>
    <a href="/assinar?plano=pro">Escolher<span class="sr-only"> plano Pro</span></a></section>
</main>
```

## Tokens e componentes
- Componentes com nome obrigatório: `BotaoIcone` exige `rotulo`; ação por linha exige `objeto` (texto `sr-only`,
  doc 35 §6); `Titulo` recebe o nível por prop, não pelo tamanho.
- Peças: [tópico 16](../../topicos/16-acessibilidade-base.md), [tópico 29](../../topicos/29-checklist-qa-final.md) §B;
  `04_recursos/ferramentas/auditoria-botoes-campos.py` (botões e campos sem nome), `04_recursos/ferramentas/detectar-pilha.js` (`h1`, pular,
  landmarks), `04_recursos/ferramentas/medir-qualidade-layout.py` (em lote, na VM); MCP `a11y-mcp` (axe por URL); referências
  **não clonadas nesta máquina**: [aria-practices](https://github.com/w3c/aria-practices) (padrões de widget),
  [axe-core-npm](https://github.com/dequelabs/axe-core-npm) (axe no Playwright),
  [react-spectrum](https://github.com/adobe/react-spectrum) e [base-ui](https://github.com/mui/base-ui) (primitivos com
  semântica pronta).

## Piso técnico
- HTML nativo antes de ARIA; 0 KB de JS.
- Nome, papel e estado expostos (`aria-expanded`, `aria-current`, `aria-invalid`).
- Sem travar zoom; texto não em imagem.

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM, páginas iniciais]
- **`h1`**: todas as 7 comparáveis têm `h1`; Apple ("Apple") e Airbnb ("Página inicial do Airbnb") usam `h1` visualmente
  oculto (altura 1 px) que nomeia a página; Stripe tem **2** `h1`.
- **`lang`**: GitHub e Airbnb declaram `pt` (conteúdo em português); Shopify `pt-BR`; Apple `en-US`.
- **Pular para o conteúdo como 1º Tab**: GitHub, Linear, Vercel e Shopify sim; Apple e Stripe começam pelo logo; GOV.UK
  começa pelo banner de cookies (que vem antes do "pular", por desenho).
- **Alvos < 24 px na 1ª dobra a 375 px**: Linear 27 de 32 (botões de demonstração de 14 px de altura), GitHub 2,
  GOV.UK 2, Airbnb 1; Apple, Stripe, Vercel e Shopify 0.
- **Viewport**: Vercel declara `maximum-scale=1` (risco para WCAG 1.4.4; o Chrome do celular ignora para o zoom do
  usuário, mas não deveria estar lá).
- [OBSERVADO 2026-10-23: tópico 36 passo 13] Figma "Select plan" ×3, Slack "COMEÇAR" ×4, Webflow "Open Dialog" ×6:
  nomes repetidos.
- [LIDO 2026-10-28: Apple HIG, Accessibility] Apple fixa alvo padrão de 44×44 pt no iOS e mínimo de 28 pt.

## Como medir
1. axe (DevTools ou `a11y-mcp`) em uma amostra: cada template, cada componente, cada jornada.
2. Script de estrutura: `h1`, `main`, pular → `id`, nomes repetidos com destinos diferentes (doc 35 §6).
3. Leitor de tela, 10 minutos: lista de cabeçalhos e de links faz sentido fora de contexto?
4. Alvos: `medir-qualidade-layout.py` (`alvos_menores_24`) ou DevTools; limiar 0 abaixo de 24 px sem espaço.

## Treino
1. Rode o script de estrutura numa página de preços; reescreva os nomes repetidos com o objeto em `sr-only`.
2. Monte a lista de cabeçalhos de uma home com 6 `h1` e reescreva os níveis; entregue antes × depois.
3. Audite 1 template, 1 componente e 1 jornada de um site real; separe o que o axe achou do que só a mão achou.

## Tensões e erros comuns
- Hierarquia visual × estrutural: título grande que não é `h1`, cartões com `h1` (doc 29: Serpentine, MASP).
- `aria-label` que troca o texto visível (falha 2.5.3 e confunde quem usa voz).
- Densidade × alvo ([21](21-densidade.md)): modo compacto com botões de 14 px.

## Onde aplicar
- **Landing:** 1 `h1`, seções com `h2`, CTA repetidos com nome único quando o destino muda.
- **Loja:** "Adicionar <produto> ao carrinho"; filtros em `fieldset` com `legend`.
- **SaaS/painel:** ação por linha com o objeto no nome; `th scope`.
- **App web:** ícones-botão com nome; alvos de 44 px no toque.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [16](../../topicos/16-acessibilidade-base.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [29](../../topicos/29-checklist-qa-final.md)
- **Docs:** [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [35](../../../02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md) · [13](../../../02_estudos/04_repositorios/13_lacunas_repos_a11y_scroll_browsers.md) · [22](../../../02_estudos/04_repositorios/22_mais_repos_e_links_estudados.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [aria-practices](https://github.com/w3c/aria-practices) · [axe-core-npm](https://github.com/dequelabs/axe-core-npm) · [react-spectrum](https://github.com/adobe/react-spectrum) · [base-ui](https://github.com/mui/base-ui)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [acessibilidade.md](../../../04_recursos/links/acessibilidade.md)
- **MCPs:** [a11y-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Hierarquia](14-hierarquia.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Encontrabilidade: SEO técnico e superfície para agentes](43-encontrabilidade.md)
- **Quem aponta para cá:** [Hierarquia](14-hierarquia.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md) · [Encontrabilidade: SEO técnico e superfície para agentes](43-encontrabilidade.md)
<!-- ligacoes:fim -->
