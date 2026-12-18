---
id: textura-e-padrao
titulo: "Textura e padrão"
familia: grafico
grupo: elemento
pergunta: "que superfície dá clima sem pesar?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.2 Texture (substrate, pattern) — 2026-10-24"
  - "doc 33 (Eldora, Uiverse, skill frontend-design medidos na VM) — 2026-10-24"
  - "WCAG 2.2: 1.4.3 (via tópico 16) — 2026-10-01"
  - "web.dev, Web Vitals (publicado 2020-05-04, atualizado 2024-10-31), web.dev/articles/vitals — 2026-10-27"
medidas:
  - "fundo com textura não é o LCP e pesa pouco | DevTools Network (img/css) ou lighthouse | tópico 18"
  - "contraste do texto no pior ponto da textura ≥ 4,5:1 | conta-gotas + DevTools | conceito 07"
topicos: [10, 14, 18]
docs: [29, 32, 33]
repos: [sharp, open-props]
vm: [uiverse-io/galaxy, karthikmudunuri/eldoraui]
ferramentas: []
toolkits: [geracao-de-imagens, sistema-de-ilustracao]
conceitos: [elementos-de-forma, cor, ritmo-e-repeticao, historia-e-direcao-estetica, imagem-ilustracao-e-iconografia]
tensoes: []
---

# 04 — Textura e padrão

## Em uma frase
Textura dá profundidade e clima a uma superfície plana; padrão é repetição com significado. Na web, os dois custam
bytes e atenção — e por isso precisam ser leves e escolhidos.

## Quando importa e quando não usar
- Importa quando o fundo está "chapado" e a direção estética pede clima (editorial, arte e ofício), ou ao criar um
  padrão de marca.
- Não use sob texto longo nem em painel de dados.

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.2] Textura é qualidade visual e tátil. Feita com tipografia, vetor, foto ou o próprio suporte
  (papel brilhante soa preciso e frio; fosco soa orgânico e quente). Pode virar **marca** de uma série.
- [LIDO 2026-10-24: BCcampus §3.2] Padrão é um caso especial de textura: tudo se reduz a ponto e linha organizados por uma grade.
  Visto de longe, os componentes somem e só o campo fica — o mesmo elemento (um logo, um quadrado) ganha um segundo uso.
- [LIDO 2026-10-24: doc 33] A skill `frontend-design` lista grão, ruído e padrão geométrico como saída para o "fundo chapado".

## Regras de decisão
- Prefira, nesta ordem: CSS (`gradient`) → SVG inline (`feTurbulence`, `<pattern>`) → imagem pequena (AVIF/WebP).
- Se a textura fica sob texto → contraste no **pior** ponto ≥ 4,5:1 (WCAG 1.4.3, via tópico 16); se falhar, mova a textura para fora do texto.
- Se o fundo é animado (bibliotecas de efeito) → só com movimento reduzido tratado e custo medido; Eldora UI tem 0
  arquivos com reduced motion [MEDIDO 2026-10-24: doc 33].
- Textura gerada por IA: 2K basta, convertida para AVIF leve; se o fundo virar o LCP, troque por CSS.
- Fundo com textura nunca atrasa o maior elemento: LCP ≤ 2,5 s no p75 de celular e desktop (web.dev, Web Vitals).

## Como vira interface
- **Grão e ruído**: SVG `feTurbulence` inline ou PNG pequeno em `background-image` com `mix-blend-mode`; gradiente
  em malha com `radial-gradient` empilhado.
- **Padrão** em CSS puro (`repeating-linear-gradient`, `conic-gradient`) ou SVG `<pattern>`.
- **Textura gerada** por IA: `04_recursos/toolkits/geracao-de-imagens`, prompt de textura. Imagem pesada de fundo vira LCP ruim
  ([tópico 18](../../topicos/18-imagens-fontes-cls.md)).

## Tokens e componentes
- Backgrounds animados das bibliotecas de efeito (Eldora UI, Magic UI, React Bits: "grid", "dots", "noise",
  "aurora") — conferir peso e `prefers-reduced-motion` antes de usar.
- Uiverse: 3.800 arquivos HTML/CSS de botões, cards e padrões feitos pela comunidade (MIT); bom para estudar padrão
  em CSS puro, ruim para copiar sem revisar acessibilidade: em 3.802 arquivos há só 189 `aria-*` e 50 `role=`, e o
  repositório não recebe commit desde 2024-09 [MEDIDO 2026-10-24: doc 33].
- Peças do repositório e para quê: fundo de pontos com canvas, textura viva e cara
  ([tópico 10](../../topicos/10-canvas-fundo-reativo.md)); efeitos CSS de blur e skeleton
  ([tópico 14](../../topicos/14-animacoes-css-marquee-blur-reveal.md)); geradores de padrão e fundo (Haikei, fffuel;
  doc 32); imagem para web em várias larguras (`04_recursos/toolkits/geracao-de-imagens/imagem_para_web.sh`, `05_terceiros/repos_ref/sharp`).

## Piso técnico
- CSS e SVG inline não pedem JS; SVG inline é compatível com CSP estrita (sem `style` externo não declarado).
- Imagem de textura com `width`/`height` ou `aspect-ratio` (sem CLS) e fora do caminho crítico.
- Fundo animado: pausa com `prefers-reduced-motion`.

## Evidência de mercado
- Na rodada 7, a textura dos sites de moda e arte vem **da fotografia**, não da interface: os heróis medidos são foto
  ou vídeo em tela cheia (LV 1440×810, Osklen 1781×1125, Hermès vídeo 1425×900) [MEDIDO 2026-10-24: doc 29].
- [LIDO 2026-10-27: NN/g, Harley 2020-07-12] **Better Homes & Gardens** (anti-exemplo citado pela NN/g): blocos de cor
  de largura total parecem o fim da página — superfície que interrompe a leitura.

## Como medir
- Peso do fundo (DevTools → Network → img/css) e se ele é o LCP.
- Contraste do texto no **pior ponto** da textura (não na média).

## Treino
1. Faça o mesmo fundo de três jeitos: PNG de ruído, SVG `feTurbulence` inline, `radial-gradient` em camadas. Compare
   bytes e nitidez em 2x.
2. Crie um padrão com o elemento da marca (um ícone) e veja em que escala ele vira "campo".

## Tensões e erros comuns
- Textura sob texto longo destrói leitura; use em herói curto ou em área sem texto.
- `canvas` animado de fundo em página de produto: custo de CPU e bateria, sem informação.

## Onde aplicar
- **Landing e loja:** textura só no herói ou em faixas curtas, em CSS ou SVG.
- **Painel ou área logada:** nenhuma textura no painel; padrão da marca só como fundo de estado vazio (SVG inline).
- **App:** textura na tela de abertura ou no vazio, nunca sob listas.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [10](../../topicos/10-canvas-fundo-reativo.md) · [14](../../topicos/14-animacoes-css-marquee-blur-reveal.md) · [18](../../topicos/18-imagens-fontes-cls.md)
- **Docs:** [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [32](../../../02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [sharp](https://github.com/lovell/sharp) · [open-props](https://github.com/argyleink/open-props)
- **Estudados na VM:** [uiverse-io/galaxy](https://github.com/uiverse-io/galaxy) · [karthikmudunuri/eldoraui](https://github.com/karthikmudunuri/eldoraui)
- **Toolkits:** [geracao-de-imagens](../../../04_recursos/toolkits/geracao-de-imagens) · [sistema-de-ilustracao](../../../04_recursos/toolkits/sistema-de-ilustracao)
- **Vizinhos:** [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Cor](02-cor.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md)
- **Quem aponta para cá:** [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Cor](02-cor.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md)
<!-- ligacoes:fim -->
