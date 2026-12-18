---
id: equilibrio
titulo: "Equilíbrio, simetria e assimetria"
familia: grafico
grupo: composicao
pergunta: "estável ou tenso, de propósito?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Balance; 3.3 Symmetry and Order; 3.4 Axial, Bilateral — 2026-10-24"
  - "butterick: centered text; grids (grids need not be symmetric) — 2026-10-24"
  - "NN/g, K. Gordon, 5 Principles of Visual Design in UX (2020-03-01), nngroup.com/articles/principles-visual-design — 2026-10-27"
  - "medição própria na VM do Colab (vm_medir.py, modo heroi) em Stripe, Apple e Airbnb — 2026-10-28"
medidas:
  - "teste da dobra do print: o peso de um só lado tem contraponto do outro | print 1440 e 375 | seção Como medir"
  - "centro do h1 e da maior mídia da 1ª tela, em % da largura: bilateral perto de 50%, axial em lados opostos | vm_medir.py modo heroi | seção Como medir"
topicos: [04, 11, 28, 36]
docs: [15, 29, 30]
repos: [smolcss, astrowind, open-react-template, tailwind-landing-page-template]
ferramentas: [capturar-telas.mjs]
toolkits: [direcao-de-design, pesquisa-na-vm]
conceitos: [escala-e-proporcao, espaco-negativo, grid-e-sistemas, enfase-e-ponto-focal, historia-e-direcao-estetica]
tensoes: []
---

# 13 — Equilíbrio, simetria e assimetria

## Em uma frase
Simetria acalma e transmite estabilidade; assimetria cria tensão e interesse. Nenhuma é melhor — a escolha precisa
combinar com o que a página quer fazer sentir.

## Quando importa e quando não usar
- Importa ao compor herói, ao escolher entre layout centrado e dividido, e quando a página "pende" para um lado sem
  motivo.
- No celular (375 px) quase tudo vira coluna única: o equilíbrio passa a ser vertical ([ritmo](12-ritmo-e-repeticao.md)).

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] Temos afinidade inata com o centrado e simétrico; equilíbrio acalma e dá chão à mensagem.
  Quando o conteúdo pede atenção ou energia, a saída é a **assimetria**, que não tem regra fixa: equilibra-se por
  contraponto — forma grande com formas pequenas, cor intensa com neutros.
- [LIDO 2026-10-24: BCcampus §3.4] Sistemas **axial** (tudo de um lado e de outro de um eixo; eixo fora do centro dá energia e
  cria vazio dinâmico do outro lado) e **bilateral** (espelhado, clássico e previsível — para não cansar, desloque o
  eixo ou use dois eixos de pesos diferentes).
- [LIDO 2026-10-24: Butterick, "grids"] Grade não precisa ser simétrica; costuma ser melhor que não seja.

## Regras de decisão
- Conteúdo que pede confiança e estabilidade (dados, dinheiro, prazos) → simetria e ordem.
- Conteúdo que pede energia (campanha, editorial) → assimetria com contraponto declarado (forma grande × pequenas;
  cor intensa × neutros).
- Assimetria sem contraponto → parece erro; acrescente o contraponto ou volte ao eixo.
- Herói bilateral que cansa → desloque o eixo para 1/3 da largura (linhas de suspensão e regra dos terços, BCcampus §3.4) em vez de trocar de layout.

## Como vira interface
- Herói centrado (título, subtítulo, CTA no eixo) = bilateral: estável, comum em SaaS. Herói dividido 60/40 com imagem
  sangrando a borda = axial deslocado: mais editorial.
- `grid-template-columns: 2fr 1fr`, imagem com `margin-inline-end: calc(50% - 50vw)` para sangrar, `object-position`
  para mover o assunto da foto para o lado do vazio.

## Tokens e componentes
- Blocos de landing já trazem as duas famílias (herói centrado × dividido) nos templates estudados:
  `05_terceiros/repos_ref/astrowind`, `05_terceiros/repos_ref/open-react-template`, `05_terceiros/repos_ref/tailwind-landing-page-template` ([doc 15](../../../02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md)).
- Peças do repositório e para quê: grade e container ([tópico 04](../../topicos/04-layout-container-grid-espacamento.md));
  herói em camadas ([tópico 11](../../topicos/11-hero-aneis-orbitas-coreografia.md)); receita de landing
  ([tópico 28](../../topicos/28-receita-nova-landing-page.md)); heróis das grandes marcas
  ([tópico 36](../../topicos/36-padroes-de-grandes-marcas.md)); captura em 1440 e 375 para o teste
  (`04_recursos/ferramentas/capturar-telas.mjs`).

## Piso técnico
- Layout em CSS Grid, sem JS; a ordem do DOM segue a leitura, não o lado visual.
- Imagem que sangra a borda sem rolagem horizontal (testar em 320 px).

## Evidência de mercado
[MEDIDO 2026-10-24: doc 29]
- **COS**: tela dividida em duas metades iguais (feminino/masculino) — simetria bilateral literal.
- **Acne Studios**: herói de meia tela (713×1069) — assimetria com o vazio do outro lado.
- [LIDO 2026-10-27: NN/g, Gordon 2020-03-01] A NN/g distingue equilíbrio simétrico (quieto, estático), assimétrico
  (dinâmico) e radial (puxa o olho ao centro); o peso se distribui em volta de um eixo, não precisa espelhar.

[MEDIDO 2026-10-28: VM do Colab, vm_medir.py, modo `heroi`, 1440×900 e 375×812] Posição do `h1`, da maior mídia e do
1º CTA na 1ª tela das páginas iniciais:
- **Stripe** (1440): eixo deslocado. `h1` alinhado ao início, com a borda esquerda em 208 px (14% da largura); CTA "Get
  started" na mesma borda (centro em 20%); a maior mídia (`picture`) tem o centro em 72% da largura. Texto e ação de um
  lado, imagem do outro: contraponto, como o axial do BCcampus §3.4. A 375 px vira coluna única, com tudo centrado (50%).
- **Apple** (1440 e 375): bilateral. A maior mídia é uma imagem centrada em 50% que sangra além das bordas (3008 px de
  largura a 1440); nenhum `h1` visível na 1ª tela.
- **Airbnb** (1440 e 375): inconclusivo para equilíbrio. A 1ª tela é um buscador, sem mídia grande nem `h1` visível.

## Como medir
- Dobre o print no meio (vertical): o peso visual (área escura, imagem, texto grande) está dos dois lados ou de um só?
  Se de um só, o vazio do outro lado é intencional?
- Por DOM: `04_recursos/toolkits/pesquisa-na-vm/vm_medir.py`, modo `heroi` — centro do `h1`, da maior mídia e do CTA em % da largura.
  `h1` e CTA perto de 50% com mídia centrada = bilateral; `h1` e CTA de um lado e mídia do outro = axial.

## Treino
1. Monte o mesmo herói bilateral e axial (eixo a 1/3). Qual combina com um painel? E com uma campanha?
2. Equilibre uma foto grande à esquerda só com tipografia pequena e um bloco de cor à direita (contraponto).

## Tensões e erros comuns
- Assimetria sem contraponto parece erro de layout, não escolha.
- Simetria obrigatória no celular: em 375 px quase tudo vira coluna única; o equilíbrio passa a ser vertical (ritmo).

## Onde aplicar
- **Painel ou área logada:** simetria e ordem (estabilidade, confiança em dados).
- **Landing e loja:** axial deslocado no herói para dar energia sem perder a leitura.
- **App:** coluna única com equilíbrio vertical entre conteúdo e ação fixa.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [04](../../topicos/04-layout-container-grid-espacamento.md) · [11](../../topicos/11-hero-aneis-orbitas-coreografia.md) · [28](../../topicos/28-receita-nova-landing-page.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [15](../../../02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [smolcss](https://github.com/5t3ph/smolcss) · [astrowind](https://github.com/onwidget/astrowind) · [open-react-template](https://github.com/cruip/open-react-template) · [tailwind-landing-page-template](https://github.com/cruip/tailwind-landing-page-template)
- **Ferramentas:** [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design) · [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Vizinhos:** [Escala e proporção](10-escala-e-proporcao.md) · [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [História e direção estética](17-historia-e-direcao-estetica.md)
- **Quem aponta para cá:** [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Escala e proporção](10-escala-e-proporcao.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [História e direção estética](17-historia-e-direcao-estetica.md)
<!-- ligacoes:fim -->
