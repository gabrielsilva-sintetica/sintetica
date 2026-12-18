---
id: hierarquia
titulo: "Hierarquia"
familia: grafico
grupo: composicao
pergunta: "o que se lê primeiro, segundo, terceiro?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Hierarchy: Dominance and Emphasis (three typographic levels: title, subtitle, text block) — 2026-10-24"
  - "butterick: headings (three levels max, two better); hierarchical headings (tiered numbers); point size — 2026-10-24"
  - "docs 25, 27, 29 (h1, landmarks e link de pular medidos em 60 marcas) — 2026-10-24"
  - "NN/g, K. Gordon, 5 Principles of Visual Design in UX (2020-03-01), nngroup.com/articles/principles-visual-design — 2026-10-27"
  - "NN/g, K. Pernice, F-Shaped Pattern (2017-11-12), nngroup.com/articles/f-shaped-pattern-reading-web-content — 2026-10-27"
medidas:
  - "um h1 por página com o assunto, h2/h3 sem pular nível | detectar-pilha.js (pagina.h1) ou axe | tópico 16"
  - "landmarks header, nav, main, footer presentes; link de pular com alvo que existe | detectar-pilha.js (pagina.landmarks, pagina.pular) | tópico 16"
  - "níveis visuais de texto ≤ 3 | teste do borrão e numeração 1-2-3 no print | seção Como medir"
topicos: [16, 20, 35, 28, 29, 32, 31]
docs: [25, 27, 29, 31, 33, 35]
repos: [axe-core-npm, aria-practices, web-interface-guidelines]
vm: [nuxt/ui, chakra-ui/chakra-ui, saadeghi/daisyui]
ferramentas: [detectar-pilha.js, auditoria-botoes-campos.py]
toolkits: [direcao-de-design]
conceitos: [enfase-e-ponto-focal, contraste, escala-e-proporcao, tipografia, gestalt, ritmo-e-repeticao, cor, processo-e-brief, acoes-e-affordance, arquitetura-de-informacao-e-navegacao, carga-cognitiva-e-decisao, dados-densos, encontrabilidade, estrutura-e-sequencia-de-secoes, primeira-dobra-e-heroi, semantica-e-nomes, texto-escaneavel, titulo-que-diz-o-trabalho]
tensoes: []
---

# 14 — Hierarquia

## Em uma frase
Hierarquia é a ordem de importância tornada visível **e** estrutural: o que se lê primeiro, segundo e terceiro, com
poucos níveis bem distintos — e com a mesma ordem no HTML (h1, h2, landmarks) para quem não vê a tela.

## Quando importa e quando não usar
- Importa em toda página: árvore de títulos, níveis de texto, escada de ações.
- Só o primeiro nível (a entrada) é [ênfase e ponto focal](08-enfase-e-ponto-focal.md).
- Nota de escopo (frente A, 2026-10-27): a escada de ações passa para o conceito de UX "Ações e affordance" (27) quando
  ele for criado (frente C); até lá fica aqui.

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] Hierarquia é aplicar ordem de importância por variação de tamanho, cor, posição e tom. Nasce
  de **similaridade** (mesmo nível, mesmo tratamento) e **contraste** (níveis diferentes bem separados). Diferença
  sutil não funciona; níveis demais borram. Estratégia segura: **três níveis** — título (atrai), subtítulo (separa
  tipos de informação: intertítulos, olhos, legendas) e bloco de texto (o conteúdo, legível). Vai do geral ao
  específico, como se lê um jornal. Há linguagens que recusam hierarquia de propósito (punk) — a estrutura deve servir
  ao projeto.
- [LIDO 2026-10-24: Butterick, "headings", "hierarchical headings"] Títulos são placas que revelam a estrutura do **argumento**,
  não do documento: no máximo três níveis, dois é melhor. Ênfase de título vem de espaço acima/abaixo e negrito, com
  aumento pequeno de tamanho; nada de caixa-alta em frase, sublinhado ou centralizado. Para numerar, use números em
  camadas (1, 1.1, 1.1.1) em vez de romanos e letras.

## Regras de decisão
- `h1` por página = 1, com o assunto real (nem vazio, nem logo, nem chamada de ação); `h2/h3` sem pular nível (doc 29: 3 de 20 sites sem `h1`, 5 com vários).
- Níveis visuais de texto ≤ 3; 2 é melhor (Butterick, "headings"; BCcampus §3.3).
- Rede social, cartão e rodapé não são títulos de página (MASP e Serpentine erram, doc 29).
- Ações em escada de variantes: `solid` > `outline` > `ghost` > `link`; primária `primary`, secundária `neutral`,
  destrutiva `error` (Nuxt UI, doc 33).
- Link "pular para o conteúdo" aponta para um alvo que existe (Acne aponta para `#header`, doc 29).
- Títulos e subtítulos dão o assunto nas 2 primeiras palavras (NN/g, Pernice 2017-11-12).

## Como vira interface
- **Estrutura**: um `h1` por página com o assunto real; `h2/h3` sem pular nível; landmarks (`header`, `nav`, `main`,
  `footer`); link "pular para o conteúdo" que aponta para um alvo que **existe** ([tópico 16](../../topicos/16-acessibilidade-base.md)).
  O mesmo `h1` alimenta título e SEO ([tópico 20](../../topicos/20-seo-metadata-jsonld-sitemap.md)).
- **Visual**: escada de tamanho/peso/cor com 3 níveis de texto; escada de variantes para ações (`solid` > `outline` >
  `ghost` > `link`). Nuxt UI: primária `primary`, secundária `neutral outline/ghost`, destrutiva `error` [LIDO 2026-10-24: doc 33].
- Numeração em camadas com `counter-increment` (Butterick).

## Tokens e componentes
- Papéis tipográficos (display, heading, subheading, title, body, label, eyebrow) e variantes de botão — ver
  [05](05-tipografia.md) e [07](07-contraste.md).
- Peças do repositório e para quê: hierarquia de ações ([tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md));
  receita de landing ([tópico 28](../../topicos/28-receita-nova-landing-page.md)); checklist final
  ([tópico 29](../../topicos/29-checklist-qa-final.md)); medidor automático (`05_terceiros/repos_ref/axe-core-npm`); padrões ARIA
  (`05_terceiros/repos_ref/aria-practices`); botões sem estado e nomes (`04_recursos/ferramentas/auditoria-botoes-campos.py`); vídeos de escrita
  para landing (doc 31; só apontador, sem regra apoiada em exemplo visual; [SEM VISUAL 2026-10-28: não confirmado]).

## Piso técnico
- Árvore de títulos e landmarks corretas (WCAG 1.3.1, 2.4.1, 2.4.6).
- A hierarquia vem do HTML, não de JS; sem JS a página conta a mesma história.
- Ordem visual = ordem do DOM.

## Evidência de mercado
Rodada 7 [MEDIDO 2026-10-24: doc 29]:

| Problema | Sites |
|---|---|
| sem `h1` | Prada, Chanel, It's Nice That |
| `h1` vazio | Balenciaga |
| vários `h1` (um por cartão ou rede social) | MASP (6), Serpentine (6), A24 (3 iguais), Tate (2), Hermès (2, um é rótulo de SEO) |
| `h1` que é chamada de ação | Rijksmuseum ("visite… compre seu ingresso") |
| sem landmarks | MASP (0), It's Nice That (sem `main` e `nav`) |
| "pular" que não leva ao conteúdo | Acne (aponta para `#header`) |
| "pular" correto | LV, Balenciaga, Louvre, Rijksmuseum, Serpentine; Hermès com **dois** (conteúdo e navegação de produtos) |
- [LIDO 2026-10-27: NN/g, Gordon 2020-03-01] A NN/g recomenda 2–3 tamanhos de fonte para a hierarquia — mesma ordem de
  grandeza do "três níveis, dois é melhor" do Butterick.

## Como medir
- `detectar-pilha.js` → `pagina.h1`, `pagina.landmarks`, `pagina.pular` (com ✓/✗ do alvo).
- Painel "Accessibility" do DevTools ou extensão de headings: a árvore de títulos conta a história da página sozinha?
- Teste visual: borrar o print e numerar 1-2-3 o que aparece.

## Treino
1. Reescreva a árvore de títulos do MASP com um `h1` e redes sociais fora dos títulos.
2. Pegue um texto com 5 níveis de título e reduza a 2–3 reorganizando o argumento.

## Tensões e erros comuns
- Hierarquia visual certa com estrutura errada (vários `h1` estilizados): leitor de tela e buscador leem outra página.
- `h1` vazio ou só com o logo: a página não diz de que trata.

## Onde aplicar
- **Painel ou área logada:** cada página com um `h1` que nomeia a tarefa; ações em escada de variantes; "pular" com
  alvo verificado no CI (o detector serve de teste de fumaça).
- **Landing e loja:** `h1` com o que se oferece (não a chamada); três níveis de texto.
- **App:** título de tela = tarefa; no máximo dois níveis.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [16](../../topicos/16-acessibilidade-base.md) · [20](../../topicos/20-seo-metadata-jsonld-sitemap.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [28](../../topicos/28-receita-nova-landing-page.md) · [29](../../topicos/29-checklist-qa-final.md) · [32](../../topicos/32-simulador-taxas-e-inspecao-numismatica.md) · [31](../../topicos/31-padroes-ux-plataformas-colecionaveis-e-trading.md)
- **Docs:** [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [27](../../../02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [35](../../../02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [axe-core-npm](https://github.com/dequelabs/axe-core-npm) · [aria-practices](https://github.com/w3c/aria-practices) · [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Estudados na VM:** [nuxt/ui](https://github.com/nuxt/ui) · [chakra-ui/chakra-ui](https://github.com/chakra-ui/chakra-ui) · [saadeghi/daisyui](https://github.com/saadeghi/daisyui)
- **Ferramentas:** [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js) · [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Vizinhos:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Contraste](07-contraste.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Tipografia](05-tipografia.md) · [Gestalt](11-gestalt.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Cor](02-cor.md) · [Processo de design e brief](16-processo-e-brief.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Encontrabilidade: SEO técnico e superfície para agentes](43-encontrabilidade.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Acessibilidade: semântica, estrutura e nomes](39-semantica-e-nomes.md) · [Texto escaneável e legível](54-texto-escaneavel.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md)
- **Quem aponta para cá:** [Cor](02-cor.md) · [Tipografia](05-tipografia.md) · [Contraste](07-contraste.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Gestalt](11-gestalt.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Processo de design e brief](16-processo-e-brief.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Acessibilidade: semântica, estrutura e nomes](39-semantica-e-nomes.md) · [Encontrabilidade: SEO técnico e superfície para agentes](43-encontrabilidade.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Texto escaneável e legível](54-texto-escaneavel.md)
<!-- ligacoes:fim -->
