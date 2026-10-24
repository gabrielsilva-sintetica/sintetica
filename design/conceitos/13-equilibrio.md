---
id: equilibrio
titulo: "Equilíbrio, simetria e assimetria"
familia: composicao
fontes:
  - "bc: 3.3 Balance; 3.3 Symmetry and Order; 3.4 Axial, Bilateral"
  - "butterick: centered text; grids (grids need not be symmetric)"
topicos: [04, 11, 28, 36]
docs: [15, 29, 30]
repos: [smolcss, astrowind, open-react-template, tailwind-landing-page-template]
ferramentas: [capturar-telas.mjs]
toolkits: [direcao-de-design]
conceitos: [escala-e-proporcao, espaco-negativo, grid-e-sistemas, enfase-e-ponto-focal]
---

# 13 — Equilíbrio, simetria e assimetria

## Em uma frase
Simetria acalma e transmite estabilidade; assimetria cria tensão e interesse. Nenhuma é melhor — a escolha precisa
combinar com o que a página quer fazer sentir.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus §3.3] Temos afinidade inata com o centrado e simétrico; equilíbrio acalma e dá chão à mensagem.
  Quando o conteúdo pede atenção ou energia, a saída é a **assimetria**, que não tem regra fixa: equilibra-se por
  contraponto — forma grande com formas pequenas, cor intensa com neutros.
- [LIDO: BCcampus §3.4] Sistemas **axial** (tudo de um lado e de outro de um eixo; eixo fora do centro dá energia e
  cria vazio dinâmico do outro lado) e **bilateral** (espelhado, clássico e previsível — para não cansar, desloque o
  eixo ou use dois eixos de pesos diferentes).
- [LIDO: Butterick, "grids"] Grade não precisa ser simétrica; costuma ser melhor que não seja.

## Como vira web
- Hero centrado (título, subtítulo, CTA no eixo) = bilateral: estável, comum em SaaS. Hero dividido 60/40 com imagem
  sangrando a borda = axial deslocado: mais editorial.
- `grid-template-columns: 2fr 1fr`, imagem com `margin-inline-end: calc(50% - 50vw)` para sangrar, `object-position`
  para mover o assunto da foto para o lado do vazio.

## Tokens e componentes
- Blocos de landing já trazem as duas famílias (hero centered × split) nos templates estudados:
  `repos_ref/astrowind`, `repos_ref/open-react-template`, `repos_ref/tailwind-landing-page-template` ([doc 15](../../15_templates_landing_estudados.md)).

## No repositório
- [Tópico 04](../../topicos/04-layout-container-grid-espacamento.md), [tópico 11](../../topicos/11-hero-aneis-orbitas-coreografia.md),
  [tópico 28](../../topicos/28-receita-nova-landing-page.md), [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md).

## Observado em sites [MEDIDO: doc 29]
- **COS**: tela dividida em duas metades iguais (feminino/masculino) — simetria bilateral literal.
- **Acne Studios**: herói de meia tela (713×1069) — assimetria com o vazio do outro lado.

## Como medir
- Dobre o print no meio (vertical): o peso visual (área escura, imagem, texto grande) está dos dois lados ou de um só?
  Se de um só, o vazio do outro lado é intencional?

## Treino
1. Monte o mesmo hero bilateral e axial (eixo a 1/3). Qual combina com a vitrine da área logada? E com uma campanha?
2. Equilibre uma foto grande à esquerda só com tipografia pequena e um bloco de cor à direita (contraponto).

## Tensões e erros comuns
- Assimetria sem contraponto parece erro de layout, não escolha.
- Simetria obrigatória no celular: em 375 px quase tudo vira coluna única; o equilíbrio passa a ser vertical (ritmo).

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
área logada: simetria e ordem (estabilidade, confiança em dados financeiros); vitrine pública: axial deslocado no
herói para dar energia sem perder a leitura.
