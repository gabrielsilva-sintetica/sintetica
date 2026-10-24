---
id: hierarquia
titulo: "Hierarquia"
familia: composicao
fontes:
  - "bc: 3.3 Hierarchy: Dominance and Emphasis (three typographic levels: title, subtitle, text block)"
  - "butterick: headings (three levels max, two better); hierarchical headings (tiered numbers); point size"
topicos: [16, 20, 35, 28, 29, 32, 31]
docs: [25, 27, 29, 31, 33, 35]
repos: [axe-core-npm, aria-practices, web-interface-guidelines]
vm: [nuxt/ui, chakra-ui/chakra-ui, saadeghi/daisyui]
ferramentas: [detectar-pilha.js, auditoria-botoes-campos.py]
toolkits: [direcao-de-design]
conceitos: [enfase-e-ponto-focal, contraste, escala-e-proporcao, tipografia, gestalt, ritmo-e-repeticao]
---

# 14 — Hierarquia

## Em uma frase
Hierarquia é a ordem de importância tornada visível **e** estrutural: o que se lê primeiro, segundo e terceiro, com
poucos níveis bem distintos — e com a mesma ordem no HTML (h1, h2, landmarks) para quem não vê a tela.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.3] Hierarquia é aplicar ordem de importância por variação de tamanho, cor, posição e tom. Nasce
  de **similaridade** (mesmo nível, mesmo tratamento) e **contraste** (níveis diferentes bem separados). Diferença
  sutil não funciona; níveis demais borram. Estratégia segura: **três níveis** — título (atrai), subtítulo (separa
  tipos de informação: intertítulos, olhos, legendas) e bloco de texto (o conteúdo, legível). Vai do geral ao
  específico, como se lê um jornal. Há linguagens que recusam hierarquia de propósito (punk) — a estrutura deve servir
  ao projeto.
- [LIDO: Butterick, "headings", "hierarchical headings"] Títulos são placas que revelam a estrutura do **argumento**,
  não do documento: no máximo três níveis, dois é melhor. Ênfase de título vem de espaço acima/abaixo e negrito, com
  aumento pequeno de tamanho; nada de caixa-alta em frase, sublinhado ou centralizado. Para numerar, use números em
  camadas (1, 1.1, 1.1.1) em vez de romanos e letras.

## Como vira web
- **Estrutura**: um `h1` por página com o assunto real; `h2/h3` sem pular nível; landmarks (`header`, `nav`, `main`,
  `footer`); link "pular para o conteúdo" que aponta para um alvo que **existe** ([tópico 16](../../topicos/16-acessibilidade-base.md)).
  O mesmo `h1` alimenta título e SEO ([tópico 20](../../topicos/20-seo-metadata-jsonld-sitemap.md)).
- **Visual**: escada de tamanho/peso/cor com 3 níveis de texto; escada de variantes para ações (`solid` > `outline` >
  `ghost` > `link`). Nuxt UI: primária `primary`, secundária `neutral outline/ghost`, destrutiva `error` [LIDO: doc 33].
- Numeração em camadas com `counter-increment` (Butterick).

## Tokens e componentes
- Papéis tipográficos (display, heading, subheading, title, body, label, eyebrow) e variantes de botão — ver
  [05](05-tipografia.md) e [07](07-contraste.md).

## No repositório
- [Tópico 35 — hierarquia de ações](../../topicos/35-ux-acoes-formularios-celular-desktop.md), [tópico 28](../../topicos/28-receita-nova-landing-page.md),
  [checklist do tópico 29](../../topicos/29-checklist-qa-final.md).
- Docs de sites (25, 27, 29) medem h1, landmarks e "pular" em 60 marcas; doc 31 traz vídeos de escrita para landing.

## Observado em sites (rodada 7) [MEDIDO: doc 29]
| Problema | Sites |
|---|---|
| sem `h1` | Prada, Chanel, It's Nice That |
| `h1` vazio | Balenciaga |
| vários `h1` (um por cartão ou rede social) | MASP (6), Serpentine (6), A24 (3 iguais), Tate (2), Hermès (2, um é rótulo de SEO) |
| `h1` que é chamada de ação | Rijksmuseum ("visite… compre seu ingresso") |
| sem landmarks | MASP (0), It's Nice That (sem `main` e `nav`) |
| "pular" que não leva ao conteúdo | Acne (aponta para `#header`) |
| "pular" correto | LV, Balenciaga, Louvre, Rijksmuseum, Serpentine; Hermès com **dois** (conteúdo e navegação de produtos) |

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

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Cada página da área logada com um `h1` que nomeia a tarefa; no máximo três níveis de título; ações em escada de
variantes; "pular" com alvo verificado no CI (o detector serve de teste de fumaça).
