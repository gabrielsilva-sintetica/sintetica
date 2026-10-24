---
id: textura-e-padrao
titulo: "Textura e padrão"
familia: elemento
fontes:
  - "bc: 3.2 Texture (substrate, pattern)"
topicos: [10, 14, 18]
docs: [29, 32, 33]
repos: [sharp, open-props]
vm: [uiverse-io/galaxy, karthikmudunuri/eldoraui]
ferramentas: []
toolkits: [geracao-de-imagens, sistema-de-ilustracao]
conceitos: [elementos-de-forma, cor, ritmo-e-repeticao, historia-e-direcao-estetica]
---

# 04 — Textura e padrão

## Em uma frase
Textura dá profundidade e clima a uma superfície plana; padrão é repetição com significado. Na web, os dois custam
bytes e atenção — e por isso precisam ser leves e escolhidos.

## O que a apostila diz (palavras próprias) [LIDO: BCcampus §3.2]
- Textura é qualidade visual e tátil. Feita com tipografia, vetor, foto ou o próprio suporte (papel brilhante soa
  preciso e frio; fosco soa orgânico e quente). Pode virar **marca** de uma série.
- Padrão é um caso especial de textura: tudo se reduz a ponto e linha organizados por uma grade. Visto de longe, os
  componentes somem e só o campo fica — o mesmo elemento (um logo, um quadrado) ganha um segundo uso.

## Como vira web
- **Grão e ruído**: SVG `feTurbulence` inline ou PNG pequeno em `background-image` com `mix-blend-mode`; gradiente
  em malha com `radial-gradient` empilhado. A skill `frontend-design` lista grão, ruído e padrão geométrico como
  saída para o "fundo chapado" [LIDO: doc 33].
- **Padrão** em CSS puro (`repeating-linear-gradient`, `conic-gradient`) ou SVG `<pattern>`.
- **Textura gerada** por IA: 2K basta; converter para AVIF leve ou trocar por CSS quando der
  (`toolkits/geracao-de-imagens`, prompt de textura). Imagem pesada de fundo vira LCP ruim
  ([tópico 18](../../topicos/18-imagens-fontes-cls.md)).

## Tokens e componentes
- Backgrounds animados das bibliotecas de efeito (Eldora UI, Magic UI, React Bits: "grid", "dots", "noise",
  "aurora") — conferir peso e `prefers-reduced-motion` antes de usar [MEDIDO: Eldora 0 arquivos com reduced motion,
  doc 33].
- Uiverse: 3.800 arquivos HTML/CSS de botões, cards e padrões feitos pela comunidade (MIT); bom para estudar padrão
  em CSS puro, ruim para copiar sem revisar acessibilidade: em 3.802 arquivos há só 189 `aria-*` e 50 `role=`, e o
  repositório não recebe commit desde 2024-09 [MEDIDO: doc 33].

## No repositório
- [Tópico 10](../../topicos/10-canvas-fundo-reativo.md): fundo de pontos com canvas (textura viva, cara).
- [Tópico 14](../../topicos/14-animacoes-css-marquee-blur-reveal.md): efeitos CSS (blur, skeleton).
- Doc 32 (rodada 8): geradores de padrão e fundo (Haikei, fffuel) [estudo da sessão 5A].
- Imagem para web (AVIF/WebP em várias larguras): `toolkits/geracao-de-imagens/imagem_para_web.sh`, `repos_ref/sharp`.

## Observado em sites
- Na rodada 7, a textura dos sites de moda e arte vem **da fotografia**, não da interface: os heróis medidos são foto
  ou vídeo em tela cheia (LV 1440×810, Osklen 1781×1125, Hermès vídeo 1425×900) [MEDIDO: doc 29].

## Como medir
- Peso do fundo (DevTools → Network → img/css) e se ele é o LCP.
- Contraste do texto no **pior ponto** da textura (não na média).

## Treino
1. Faça o mesmo fundo de três jeitos: PNG de ruído, SVG `feTurbulence` inline, `radial-gradient` em camadas. Compare
   bytes e nitidez em 2x.
2. Crie um padrão com o elemento da marca (um ícone) e veja em que escala ele vira "campo".

## Tensões e erros comuns
- Textura sob texto longo destrói leitura; use em hero curto ou em área sem texto.
- `canvas` animado de fundo em página de produto: custo de CPU e bateria, sem informação.

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
uma área logada: textura só na vitrine pública (hero), nunca no painel; padrão da marca como fundo de estado vazio
(SVG inline, sem JS, compatível com CSP).
