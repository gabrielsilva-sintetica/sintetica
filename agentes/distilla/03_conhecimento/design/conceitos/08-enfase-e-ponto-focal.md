---
id: enfase-e-ponto-focal
titulo: "Ênfase e ponto focal"
familia: grafico
grupo: composicao
pergunta: "onde o olho entra?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.2 Point (focal point); 3.3 Emphasis; 3.3 Hierarchy: Dominance and Emphasis — 2026-10-24"
  - "butterick: maxims (foreground and background); bold or italic — 2026-10-24"
  - "doc 29 (heróis medidos em 20 sites) — 2026-10-24"
  - "web.dev, Web Vitals (publicado 2020-05-04, atualizado 2024-10-31), web.dev/articles/vitals — 2026-10-27"
  - "NN/g, T. Fessenden, Scrolling and Attention (2018-04-15), nngroup.com/articles/scrolling-and-attention — 2026-10-27"
medidas:
  - "CTA primary acima da dobra = 1 | contagem no DOM ou no print | seção Regras de decisão"
  - "imagem do herói sem loading=lazy, com fetchpriority=high, width/height e alt de função | detectar-pilha.js (pagina.heroi) | tópico 18"
  - "teste dos 5 segundos: a maioria aponta o ponto focal pretendido | 5 pessoas e o print | seção Como medir"
topicos: [11, 18, 28, 35, 17, 26]
docs: [25, 27, 29, 33, 30, 32, 35]
repos: [lite-youtube-embed, sharp, web-vitals]
vm: [saadeghi/daisyui, nuxt/ui]
ferramentas: [detectar-pilha.js, capturar-telas.mjs]
toolkits: [geracao-de-imagens, direcao-de-design, pesquisa-na-vm]
conceitos: [hierarquia, contraste, espaco-negativo, escala-e-proporcao, cor, movimento, equilibrio, animacao-e-transicao, acoes-e-affordance, chamada-para-acao, primeira-dobra-e-heroi, velocidade-de-carga]
tensoes: [animacao-e-transicao]
---

# 08 — Ênfase e ponto focal

## Em uma frase
Toda tela precisa de **um** lugar de entrada: o ponto focal. Ênfase é o que o faz ganhar dos outros — e, na web, o
ponto focal costuma ser também o maior elemento da dobra, o LCP.

## Quando importa e quando não usar
- Importa quando a tela não tem entrada clara, quando há vários botões primários, carrossel no herói ou animação
  chamando atenção.
- A ordem do segundo e do terceiro nível é [hierarquia](14-hierarquia.md); aqui é só o primeiro.
- Nota de escopo (frente A, 2026-10-27): a parte de carga do herói (LCP) e o herói como seção passam para os conceitos
  de qualidade (34) e de layout (19) quando eles forem criados (frente B); até lá ficam aqui.

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] Ênfase é fazer **um** elemento chamar o olho antes do resto, posicionado onde o olhar entra
  naturalmente. Ela se sustenta em contraste, repetição e movimento, e ganha ou perde força por tamanho, intensidade,
  cor, complexidade, singularidade, posição e relação com os vizinhos.
- [LIDO 2026-10-24: Butterick, "maxims of page layout"] Divida a página em **primeiro plano** e **fundo**; o fundo não pode
  roubar a cena do primeiro plano.
- [LIDO 2026-10-24: doc 33] daisyUI: `primary` só no elemento mais importante, uma vez; Nuxt UI liga `primary` à ação principal
  e `neutral` às secundárias.

## Regras de decisão
- Ponto focal por tela = 1; CTA `primary` por dobra = 1; os outros em `neutral` (`outline`/`ghost`) (daisyUI e Nuxt UI, doc 33).
- Se o ponto focal é imagem → é provável LCP: sem `loading="lazy"`, com `fetchpriority="high"`, `width`/`height` e
  formato moderno [INFERÊNCIA 2026-10-24 ligada ao tópico 18; Louvre faz o contrário, doc 29].
- Se há carrossel no herói → troque por imagem única ou dê controle ao usuário (Tate: o foco gira sozinho, doc 29).
- Se uma animação chama o olho para algo que não é ação → corte ([18](18-animacao-e-transicao.md)).
- Vídeo de herói: leve (`lite-youtube-embed`), com pôster, sem autoplay com som, pausável.
- O ponto focal que é imagem carrega rápido: LCP ≤ 2,5 s no p75 de celular e desktop (web.dev, Web Vitals).
- O ponto focal e o CTA principal ficam na 1ª tela (NN/g, Fessenden 2018: 57% do olhar na 1ª tela).

## Como vira interface
- **Ponto focal = LCP** [INFERÊNCIA 2026-10-24 ligada a tópico 18]: a imagem ou título do herói. Imagem de herói com
  `fetchpriority="high"`, sem `loading="lazy"`, com `width/height` e formato moderno.
- **Um primário por tela**: botão `solid primary` (um), `outline/ghost neutral` (os outros).
- Vídeo de herói: carregar leve (`lite-youtube-embed`), com pôster, sem autoplay com som, pausável.

## Tokens e componentes
- Botão `solid primary` (um), `outline/ghost neutral` (os outros). Badge "novo" e contador só onde há mudança real.
- Peças do repositório e para quê: herói em camadas ([tópico 11](../../topicos/11-hero-aneis-orbitas-coreografia.md));
  imagens e CLS ([tópico 18](../../topicos/18-imagens-fontes-cls.md)); receita de landing
  ([tópico 28](../../topicos/28-receita-nova-landing-page.md)); hierarquia de ações
  ([tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)); medição de campo do LCP
  (`05_terceiros/repos_ref/web-vitals`); captura da dobra em 1440 e 375 (`04_recursos/ferramentas/capturar-telas.mjs`); imagem do herói gerada
  com espaço para o título (`04_recursos/toolkits/geracao-de-imagens`).

## Piso técnico
- Herói com `alt` que diz a função (ou vazio, se decorativo, com o assunto no `h1`).
- Vídeo sem autoplay com som, com pausa acessível (WCAG 2.2.2).
- Imagem do herói em AVIF/WebP com `srcset`; sem JS para exibir o herói.

## Evidência de mercado
Rodada 7 [MEDIDO 2026-10-24: doc 29]:

| Site | Herói | Leitura |
|---|---|---|
| Louis Vuitton | foto 1440×810, `fetchpriority="high"` | ponto focal tratado como LCP |
| Farm Rio, Osklen | foto com `fetchpriority="high"` | idem (VTEX + deco.cx) |
| **Louvre** | foto 1425×972 com **`loading="lazy"`** e alt vazio | o ponto focal é adiado — anti-padrão |
| MoMA | foto 1425×802 **sem atributo alt** | ponto focal invisível para leitor de tela |
| COS | duas metades com h1 cada | dois pontos focais de propósito (feminino/masculino) |
| Tate | trilho de slides de 6480 px, alt "Artwork" | o foco gira; ninguém controla o que se vê primeiro |
- [LIDO 2026-10-27: NN/g, Harley 2020-09-06] **Synchrony Bank** (anti-exemplo): Submit, Cancel e Add Attachment com a
  mesma cor — sem ponto focal, a ação primária some.

## Como medir
- `detectar-pilha.js` → `pagina.heroi` mostra tamanho, `loading`, `fetchpriority`, `alt` e autoplay do maior
  elemento da dobra.
- Teste dos 5 segundos: mostre o print por 5 s e pergunte o que a pessoa viu primeiro.
- Conte CTAs `primary` acima da dobra.

## Treino
1. Pegue o print do Louvre e reescreva o `<img>` do herói corretamente (sem lazy, com prioridade e alt de função).
2. Numa tela com três botões iguais, escolha o primário e rebaixe os outros. Refaça o teste dos 5 segundos.

## Tensões e erros comuns
- Carrossel no herói: o ponto focal muda sozinho e ninguém lê o segundo slide (Tate).
- Animação chamando atenção para o que não é ação ([18](18-animacao-e-transicao.md)).

## Onde aplicar
- **Landing e loja:** herói único com prioridade de carga e título HTML.
- **Painel ou área logada:** uma ação primária por tela, o resto em `neutral`.
- **App:** a ação principal no alcance do polegar, única em destaque.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [11](../../topicos/11-hero-aneis-orbitas-coreografia.md) · [18](../../topicos/18-imagens-fontes-cls.md) · [28](../../topicos/28-receita-nova-landing-page.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [17](../../topicos/17-performance-carga-codesplitting.md) · [26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md)
- **Docs:** [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [27](../../../02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [32](../../../02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md) · [35](../../../02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [lite-youtube-embed](https://github.com/paulirish/lite-youtube-embed) · [sharp](https://github.com/lovell/sharp) · [web-vitals](https://github.com/GoogleChrome/web-vitals)
- **Estudados na VM:** [saadeghi/daisyui](https://github.com/saadeghi/daisyui) · [nuxt/ui](https://github.com/nuxt/ui)
- **Ferramentas:** [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js) · [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Toolkits:** [geracao-de-imagens](../../../04_recursos/toolkits/geracao-de-imagens) · [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design) · [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Vizinhos:** [Hierarquia](14-hierarquia.md) · [Contraste](07-contraste.md) · [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Cor](02-cor.md) · [Movimento](09-movimento.md) · [Equilíbrio, simetria e assimetria](13-equilibrio.md) · [Animação e transição](18-animacao-e-transicao.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Chamada para ação](56-chamada-para-acao.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md)
- **Em tensão com:** [Animação e transição](18-animacao-e-transicao.md)
- **Quem aponta para cá:** [Cor](02-cor.md) · [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Contraste](07-contraste.md) · [Movimento](09-movimento.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Equilíbrio, simetria e assimetria](13-equilibrio.md) · [Hierarquia](14-hierarquia.md) · [Animação e transição](18-animacao-e-transicao.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Chamada para ação](56-chamada-para-acao.md)
<!-- ligacoes:fim -->
