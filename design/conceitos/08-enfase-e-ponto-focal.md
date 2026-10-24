---
id: enfase-e-ponto-focal
titulo: "Ênfase e ponto focal"
familia: composicao
fontes:
  - "bc: 3.2 Point (focal point); 3.3 Emphasis; 3.3 Hierarchy: Dominance and Emphasis"
  - "butterick: maxims (foreground and background); bold or italic"
topicos: [11, 18, 28, 35, 17, 26]
docs: [25, 27, 29, 33, 30, 32, 35]
repos: [lite-youtube-embed, sharp, web-vitals]
vm: [saadeghi/daisyui, nuxt/ui]
ferramentas: [detectar-pilha.js, capturar-telas.mjs]
toolkits: [geracao-de-imagens, direcao-de-design, pesquisa-na-vm]
conceitos: [hierarquia, contraste, espaco-negativo, escala-e-proporcao, cor]
---

# 08 — Ênfase e ponto focal

## Em uma frase
Toda tela precisa de **um** lugar de entrada: o ponto focal. Ênfase é o que o faz ganhar dos outros — e, na web, o
ponto focal costuma ser também o maior elemento da dobra, o LCP.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.3] Ênfase é fazer **um** elemento chamar o olho antes do resto, posicionado onde o olhar entra
  naturalmente. Ela se sustenta em contraste, repetição e movimento, e ganha ou perde força por tamanho, intensidade,
  cor, complexidade, singularidade, posição e relação com os vizinhos.
- [LIDO: Butterick, "maxims of page layout"] Divida a página em **primeiro plano** e **fundo**; o fundo não pode
  roubar a cena do primeiro plano.

## Como vira web
- **Ponto focal = LCP** [INFERÊNCIA ligada a tópico 18]: a imagem ou título do herói. Imagem de herói com
  `fetchpriority="high"`, sem `loading="lazy"`, com `width/height` e formato moderno.
- **Um primário por tela**: daisyUI diz para usar `primary` só no elemento mais importante, uma vez; Nuxt UI liga
  `primary` à ação principal e `neutral` às secundárias [LIDO: doc 33].
- Vídeo de herói: carregar leve (`lite-youtube-embed`), com pôster, sem autoplay com som, pausável.

## Tokens e componentes
- Botão `solid primary` (um), `outline/ghost neutral` (os outros). Badge "novo" e contador só onde há mudança real.

## No repositório
- [Tópico 11 — hero em camadas](../../topicos/11-hero-aneis-orbitas-coreografia.md), [tópico 18 — imagens e CLS](../../topicos/18-imagens-fontes-cls.md),
  [tópico 28 — receita de landing](../../topicos/28-receita-nova-landing-page.md), [tópico 35 — hierarquia de ações](../../topicos/35-ux-acoes-formularios-celular-desktop.md).
- Medição de campo do LCP: `repos_ref/web-vitals`. Captura da dobra em 1440 e 375: `ferramentas/capturar-telas.mjs`.

## Observado em sites (rodada 7) [MEDIDO: doc 29]
| Site | Herói | Leitura |
|---|---|---|
| Louis Vuitton | foto 1440×810, `fetchpriority="high"` | ponto focal tratado como LCP |
| Farm Rio, Osklen | foto com `fetchpriority="high"` | idem (VTEX + deco.cx) |
| **Louvre** | foto 1425×972 com **`loading="lazy"`** e alt vazio | o ponto focal é adiado — anti-padrão |
| MoMA | foto 1425×802 **sem atributo alt** | ponto focal invisível para leitor de tela |
| COS | duas metades com h1 cada | dois pontos focais de propósito (feminino/masculino) |
| Tate | trilho de slides de 6480 px, alt "Artwork" | o foco gira; ninguém controla o que se vê primeiro |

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
- Animação chamando atenção para o que não é ação.

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Vitrine pública: herói único com prioridade de carga e título HTML; área logada: uma ação primária por tela, o
resto em `neutral`.
