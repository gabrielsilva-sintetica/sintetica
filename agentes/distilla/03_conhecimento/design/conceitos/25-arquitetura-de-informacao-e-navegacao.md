---
id: arquitetura-de-informacao-e-navegacao
titulo: "Arquitetura de informação e navegação"
familia: ux
grupo: estrutura
pergunta: "a pessoa sabe onde está, o que existe e como chegar lá — sem adivinhar?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, P. Laubheimer, Menu-Design Checklist: 17 UX Guidelines (2024-06-07), nngroup.com/articles/menu-design — 2026-10-28"
  - "NN/g, P. Laubheimer, Breadcrumbs: 11 Design Guidelines (2018-12-23, revisto 2026-09-01), nngroup.com/articles/breadcrumbs — 2026-10-28"
  - "Apple HIG, Tab bars (versão JSON: aba navega, não age; não desabilitar nem esconder abas; ≤ 5 na lista padrão) — 2026-10-28"
  - "IBM Carbon, UI shell left panel (painel lateral com > 5 itens secundários; sem 3º nível), carbondesignsystem.com/components/UI-shell-left-panel/usage — 2026-10-28"
  - "GOV.UK Design System, Service navigation (item atual com aria-current; menu no celular), design-system.service.gov.uk/components/service-navigation — 2026-10-28"
  - "doc 18 V17 (hambúrguer), V21 (sidebar), V23 (IA antes de automatizar) — 2026-10-23"
  - "doc 21 W14 (atraso de 300–500 ms em menu por hover, Baymard) — 2026-10-23"
  - "doc 24 Y19 (Apple: onde estou, o que posso fazer, para onde vou) — 2026-10-23"
  - "doc 28 S12 (iPad: barra lateral × abas) e S20 (navegação vertical) — 2026-10-23"
  - "tópico 06 (cabeçalho, menu móvel, âncoras, aria-current) e tópico 36 passo 13 (menu com semântica) — 2026-10-23"
medidas:
  - "navegação principal ≤ 5 destinos no celular; > 5 itens secundários → navegação lateral | inventário | Apple HIG, Carbon"
  - "item atual marcado com aria-current em 100% das páginas | axe ou DevTools (Accessibility) | GOV.UK Service navigation"
  - "menu por hover com atraso 300–500 ms (ou abrir por clique) | DevTools (Performance) ou leitura do CSS/JS | doc 21 W14"
  - "teste de árvore (tree test): ≥ 80% de sucesso direto por tarefa (meta da equipe) | estudo com 5+ pessoas | seção Como medir"
topicos: [06, 36, 35]
docs: [18, 21, 24, 28]
repos: [govuk-frontend, carbon, aria-practices, docusaurus, starlight]
vm: []
ferramentas: []
toolkits: [direcao-de-design]
starter_kit: [nextjs, vanilla]
links: [ux-pesquisa.md, acessibilidade.md]
mcp: [chrome-devtools-mcp]
conceitos: [carga-cognitiva-e-decisao, fluxo-e-tarefa, busca-e-filtros, acoes-e-affordance, hierarquia, grade-responsiva]
tensoes: []
---

# 25 — Arquitetura de informação e navegação

## Em uma frase
Organizar o que o produto tem em grupos com nomes que a pessoa reconhece, e dar a cada tela as três respostas: onde
estou, o que posso fazer aqui, para onde posso ir.

## Quando importa e quando não usar
- Importa em site com mais de uma seção, app com abas, painel com barra lateral, loja com categorias, documentação.
- Sinais: busca usada para achar páginas fixas; pedidos de suporte "onde fica…"; rótulos internos ("Módulo B"); itens
  repetidos em dois menus; menu escondido atrás de ícone no desktop.
- **Não é** a ordem dentro de uma tarefa (isso é [26](26-fluxo-e-tarefa.md)) nem a busca dentro de uma lista
  ([32](32-busca-e-filtros.md)).
- Página única curta (landing de uma oferta) quase não precisa de IA: âncoras e um CTA bastam.

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Laubheimer 2024-06-07] 17 diretrizes em 4 grupos: navegação **visível** (mostrar aberta em
  telas grandes, lugar esperado, contraste dos links, menu que não cobre a tela inteira no desktop); **onde estou**
  (marcar o item atual, navegação local para conteúdo próximo); **opções claras** (rótulos específicos e familiares,
  fáceis de varrer; níveis em submenus em site grande); **fácil de usar** (links grandes o bastante para tocar, seta
  em submenu, submenu por clique e não por hover, evitar cascata de vários níveis — usar mega menu ou página de
  categoria, menu fixo em página longa) e evitar navegação "criativa".
- [LIDO 2026-10-28: NN/g, Laubheimer 2018, revisto 2026-09-01] Migalhas complementam a navegação; mostram a hierarquia,
  não o histórico; último item = página atual, sem link; não usar em site plano (1–2 níveis); no celular, só o último
  nível ou dois, sem quebrar linha; alvo ≥ 1 cm.
- [LIDO 2026-10-28: Apple HIG, Tab bars] Aba é para navegar, não para agir (ação vai na barra de ferramentas); rótulo
  de uma palavra quando possível; nunca desabilitar nem esconder aba — se a seção está vazia, explicar por quê; barra
  visível ao trocar de seção; lista padrão de 5 ou menos.
- [LIDO 2026-10-28: Carbon, UI shell left panel] Painel lateral quando há mais de 5 itens de navegação secundária ou
  troca frequente; não suporta 3 níveis — abaixo de um submenu, abas na página.
- [LIDO 2026-10-28: GOV.UK, Service navigation] Item atual com classe ativa e `aria-current` no link, mais um `<strong>`
  como reforço; no celular os itens vão para um botão "Menu" (a marcação indica que o botão depende de JS).
- [LIDO 2026-10-23: doc 18 V17] O ícone de três linhas é reconhecido como menu, mas esconder a navegação sempre custa
  (menos descoberta, um clique a mais); com espaço, mostrar aberta.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S20] Navegação vertical serve à arquitetura larga ou que cresce; rótulo de texto
  sempre; não esconder no desktop; menos usados no fim; não duplicar o mesmo menu.
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 28 S12] iPad: barra lateral para hierarquia profunda; item indisponível fica
  desabilitado, não some (menu previsível).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 21 W14] Baymard: menu por hover abre com atraso de 300–500 ms; 60% dos sites não
  fazem; 74% dos sites desktop usam hover.
- [LIDO 2026-10-23: doc 18 V23] Muitos problemas que parecem de busca são de arquitetura: organize antes de automatizar.

## Regras de decisão
- **Desktop com espaço → navegação aberta**, nunca só hambúrguer (NN/g Menu-Design 2024; doc 18 V17).
- **Destinos principais:** ≤ 5 em barra de abas no celular (Apple HIG Tab bars, [LIDO 2026-10-28]); > 5 itens
  secundários ou troca frequente → navegação lateral (Carbon left panel, [LIDO 2026-10-28]).
- **Profundidade:** no máximo 2 níveis no menu; o 3º vira página de categoria ou abas (Carbon; NN/g: evitar cascata).
- **Onde estou:** item atual com `aria-current` e destaque visual em 100% das páginas (GOV.UK Service navigation;
  NN/g Menu-Design).
- **Migalhas** só com ≥ 3 níveis de hierarquia; último item sem link; no celular, só os 1–2 últimos níveis (NN/g
  Breadcrumbs, [LIDO 2026-10-28]).
- **Submenu por clique** em área logada; se for por hover, atraso de 300–500 ms
  ([SEM TRANSCRIÇÃO 2026-10-23: doc 21 W14]; NN/g Menu-Design 2024 recomenda clique).
- **Aba nunca age** e nunca some: seção vazia explica por quê (Apple HIG Tab bars).
- **Rótulo é palavra da pessoa**, começando pela palavra-chave; nada de nome interno (NN/g Menu-Design).
- [INFERÊNCIA 2026-10-28] Tree test com ≥ 80% de sucesso direto é meta desta base, não de fonte lida.

## Como vira interface
- `<nav aria-label="Principal">` com `<ul>`; item atual `aria-current="page"`; no celular `<details>` "Menu" (sem JS)
  ou botão com `aria-expanded` (tópico 06).
- Migalhas: `<nav aria-label="Você está aqui"><ol>…</ol></nav>`, último item em texto com `aria-current="page"`.
- Navegação local: "Nesta página" com âncoras e `scroll-margin-top` (tópico 35 passo 4).
- Barra lateral: `<nav>` com grupos (`<h2>` visível ou `aria-labelledby`), Configurações e Ajuda no fim (doc 18 V21).

## Tokens e componentes
- Componentes: `CabecalhoDoSite`, `NavegacaoLateral`, `Migalhas`, `NavegacaoLocal`, `BarraDeAbas` — todos com
  estado "atual" como variante do sistema, não estilo solto.
- Peças do repositório e para quê: [tópico 06](../../topicos/06-nav-header-menu-mobile.md) (cabeçalho fixo, menu móvel
  acessível, âncora com deslocamento, `aria-current`); [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passo 13
  (menu com `aria-expanded`, "pular para o conteúdo" com alvo); [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
  passo 4 (navegação "Nesta página" no celular); `04_recursos/starter_kit/nextjs` e `04_recursos/starter_kit/vanilla` (cabeçalho pronto);
  [govuk-frontend](https://github.com/alphagov/govuk-frontend), [carbon](https://github.com/carbon-design-system/carbon) e
  [aria-practices](https://github.com/w3c/aria-practices) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonados nesta máquina) —
  referência de marcação de navegação, UI shell e padrão de menu/disclosure.

## Piso técnico
- Navegação funciona sem JS (`<details>` ou links visíveis); "Pular para o conteúdo" aponta para um `id` que existe.
- Foco visível em todo item; ordem de tab segue a ordem visual; Esc fecha o menu aberto.
- Alvo de toque ≥ 24×24 px (WCAG 2.5.8) — ver [33](33-toque-e-modos-de-entrada.md).
- Mesmo menu na mesma ordem em todas as páginas (WCAG 3.2.3).

## Evidência de mercado
- [LIDO 2026-10-28: Apple HIG, Tab bars] **Apple**: aba navega, não age; não desabilitar nem esconder; ≤ 5 na lista
  padrão (iPadOS); "Mais" só em último caso.
- [LIDO 2026-10-28: Carbon, UI shell left panel] **IBM Carbon**: painel lateral a partir de mais de 5 itens
  secundários; sem 3º nível.
- [LIDO 2026-10-28: GOV.UK, Service navigation] **GOV.UK**: item atual com `aria-current` e reforço em negrito; botão
  "Menu" no celular.
- [LIDO 2026-10-28: NN/g, Menu-Design 2024] Casos e regras de menu (clique em vez de hover; nada de cascata).
- [OBSERVADO 2026-10-23: tópico 36, passo 13] **Sites de tecnologia**: só 8 de 20 expõem `aria-expanded` no botão de
  menu; 9 de 20 têm "pular para o conteúdo" funcionando (o Slack aponta para o vazio).

## Como medir
1. **Inventário:** destinos no menu principal (celular) e níveis de profundidade. Limiar: ≤ 5 abas; ≤ 2 níveis.
2. **Onde estou:** axe ou Chrome DevTools (`chrome-devtools-mcp`) — o link atual tem `aria-current`? Limiar: 100%.
3. **Hover:** abra o menu passando o mouse rápido; abre sem querer? Limiar: atraso 300–500 ms ou abertura por clique.
4. **Tree test** (texto, sem layout) com 5+ pessoas e 5 tarefas: sucesso direto por tarefa; < 80% → renomear ou
   reagrupar [INFERÊNCIA 2026-10-28].
5. **Teste de teclado de 1 minuto** (doc 24 Y07): todo item alcançável, foco visível, Esc fecha.

## Treino
1. Liste tudo o que um app faz (Apple, doc 24 Y19), corte o não essencial, renomeie o obscuro e agrupe; entregue a
   árvore com no máximo 5 destinos principais.
2. Converta um menu hambúrguer de desktop em navegação aberta + "Mais"; entregue antes × depois com o inventário.
3. Rode um tree test de 5 tarefas com 3 pessoas num site público; relate a tarefa com pior sucesso e o rótulo culpado.

## Tensões e erros comuns
- **Marca × convenção:** navegação "criativa" custa descoberta (NN/g); a marca vai no visual, não na estrutura.
- Aba que age ("Adicionar" na barra de abas): Apple tirou da barra e pôs na tela onde se usa (doc 24 Y19).
- Esconder item indisponível: o menu fica instável; desabilitar com motivo (doc 28 S12; Apple HIG).
- Menu duplicado (topo e lateral iguais) dobra a varredura (doc 28 S20).

## Onde aplicar
- **Landing:** ≤ 5 âncoras e um CTA no cabeçalho.
- **Loja:** categorias em mega menu por clique ou com atraso; migalhas na página de produto.
- **SaaS/painel:** barra lateral agrupada, item atual marcado, Configurações e Ajuda no fim.
- **App:** barra de abas com ≤ 5 destinos; ação da tela na barra de ferramentas.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [06](../../topicos/06-nav-header-menu-mobile.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [28](../../../02_estudos/05_videos-ux/28_rodada6_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [govuk-frontend](https://github.com/alphagov/govuk-frontend) · [carbon](https://github.com/carbon-design-system/carbon) · [aria-practices](https://github.com/w3c/aria-practices) · [docusaurus](https://github.com/facebook/docusaurus) · [starlight](https://github.com/withastro/starlight)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs) · [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md) · [acessibilidade.md](../../../04_recursos/links/acessibilidade.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Busca e filtros](32-busca-e-filtros.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Hierarquia](14-hierarquia.md) · [Grade responsiva e adaptação](22-grade-responsiva.md)
- **Quem aponta para cá:** [Hierarquia](14-hierarquia.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Busca e filtros](32-busca-e-filtros.md)
<!-- ligacoes:fim -->
