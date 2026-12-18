---
id: densidade
titulo: "Densidade de informação"
familia: layout
grupo: composicao
pergunta: "quanto valor esta tela entrega por espaço e por tempo — e para quem ela é densa demais ou de menos?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "M. Ström-Awn, UI Density (ensaio, sem data; mattstromawn.com/writing/ui-density) — 2026-10-28"
  - "IBM Carbon, Data table — usage (tamanhos xs 24, sm 32, md 40, lg 48, xl 64 px), carbondesignsystem.com/components/data-table/usage — 2026-10-28"
  - "AWS Cloudscape, Content density (comfortable padrão; compact para vistas de dados), cloudscape.design/foundation/visual-foundation/content-density — 2026-10-28"
  - "Apple HIG, Accessibility (controle iOS 44×44 pt padrão, mínimo 28; espaço de 12/24 pt) — 2026-10-28"
  - "WCAG 2.2, 2.5.8 Target Size (Minimum) — 2026-10-28"
  - "doc 24 Y17 (Dense by design, Config 2026; texto-base: o ensaio) — 2026-10-23"
  - "tópico 36 passo 14 (painel, alertas, tabela larga) e parâmetros (≤ 3 tamanhos de destaque) — 2026-10-23"
  - "tópico 04 (escala de espaço, medida 65ch) — 2026-10-01"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, alvos interativos na 1ª dobra e alvos < 24 px a 375 px em 14 páginas — 2026-10-28"
medidas:
  - "alvos < 24×24 px sem espaço equivalente = 0, também no modo compacto | medir-qualidade-layout.py, DevTools | WCAG 2.5.8"
  - "um tamanho de linha/controle por vista (ex.: 40 px padrão, 32 compacto, 24 só em grade de dados) | inventário de componentes | Carbon data table"
  - "modo compacto opcional, com o confortável como padrão e escolha da pessoa | revisão do produto | Cloudscape content density"
  - "tarefa principal da vista: tempo e erros antes × depois de mudar a densidade | teste com 5 pessoas, analytics | Ström-Awn"
topicos: [36, 04, 35]
docs: [24]
repos: [carbon, tremor, tanstack-table]
vm: []
ferramentas: [medir-qualidade-layout.py, auditoria-tabelas-largas.py]
toolkits: [direcao-de-design]
starter_kit: [nextjs]
links: [design-systems.md]
mcp: []
conceitos: [gestalt, espaco-negativo, dados-densos, estrutura-e-sequencia-de-secoes, resposta-a-interacao, grade-responsiva, texto-escaneavel, carga-cognitiva-e-decisao, toque-e-modos-de-entrada]
tensoes: [espaco-negativo]
---

# 21 — Densidade de informação

## Em uma frase
Densidade não é apertar coisas: é o valor que a tela entrega dividido pelo espaço e pelo tempo que ocupa; vista de
dados pede mais por tela, página de decisão pede menos, e a pessoa pode escolher — sem nunca descer do alvo mínimo.

## Quando importa e quando não usar
- Importa em painel, tabela, lista de resultados, caixa de entrada, editor, vitrine, e em toda discussão "está vazio
  demais" × "está poluído".
- Sinais: rolagem longa para ver 10 linhas; cartões com 80% de espaço; ou o contrário: botões de 14 px, três tamanhos
  de linha na mesma vista, 12 cores de destaque.
- Não use "denso" como estilo para página de venda: lá a densidade de **valor** cresce com menos coisas
  (Ström-Awn: Google × Yahoo). Tabela e gráfico em si são o [23](23-dados-densos.md).

## O que a evidência diz
- [LIDO 2026-10-28: Ström-Awn, UI Density] Cinco leituras: visual (quanto se vê; intuitiva e enganosa — agrupar os mesmos
  pontos muda a percepção), de informação (razão dados/tinta de Tufte, com limite que depende do público), de design
  (decisões de Gestalt necessárias ÷ total), temporal (quanto se faz por tempo; carga e espera) e de valor. Definição:
  valor ÷ (tempo × espaço). Bloomberg Terminal é denso visual **e** temporalmente; formulário em etapas é menos denso à
  vista e mais em valor.
- [LIDO 2026-10-28: Carbon, Data table] Cinco alturas de linha: xs 24 px (layout muito denso), sm 32 (compacto legível),
  md 40 (padrão), lg 48 (espaçoso), xl 64 (duas linhas de conteúdo). Um só tamanho por layout; cabeçalho, barra de
  ferramentas, ações em lote e paginação acompanham a altura da linha.
- [LIDO 2026-10-28: Cloudscape, Content density] Confortável é o padrão do sistema; compacto reduz o espaço dentro e entre
  componentes, para painéis e listas de recursos; não se aplica a ajuda, alertas e mensagens de validação; a pessoa
  escolhe o modo; compacto não substitui o confortável. A página não dá valores em px.
- [LIDO 2026-10-28: Apple HIG, Accessibility] iOS: controle padrão 44×44 pt, mínimo 28×28; ≈ 12 pt de folga em volta de
  elemento com borda e ≈ 24 pt sem borda.
- [LIDO 2026-10-28: WCAG 2.5.8] Alvo ≥ 24×24 px CSS ou espaçado o equivalente (AA).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y17, texto-base] A palestra do mesmo autor (Config 2026) repete o ensaio; nenhum
  exemplo visual dela é usado aqui.

## Regras de decisão
- **Escolha a densidade pela tarefa**: comparar e agir em muitos itens → compacta; decidir, aprender, comprar →
  confortável (Ström-Awn; Cloudscape).
- **Confortável é o padrão; compacto é escolha da pessoa e vale para a vista inteira** (Cloudscape, content density).
- **Um tamanho de linha/controle por vista**: 40 px padrão, 32 px compacto, 24 px só em grade de dados muito densa,
  64 px quando a linha tem 2 linhas de texto (Carbon, data table).
- **Nenhum alvo < 24×24 px sem espaço equivalente, em qualquer densidade** (WCAG 2.5.8); no toque, mire 44 px (Apple HIG).
- **Ajuda, alerta e erro não ficam compactos** (Cloudscape).
- **≤ 3 tamanhos de destaque por página** (tópico 36): densidade de design é cortar decisões, não acrescentar.
- **Mudou a densidade → meça a tarefa** (tempo e erro antes × depois), não a impressão (Ström-Awn: densidade visual
  engana).

## Como vira interface
```css
:root { --linha: 2.5rem; --espaco-dentro: .5rem; --espaco-entre: 1rem; }          /* confortável (padrão) */
[data-densidade="compacta"] { --linha: 2rem; --espaco-dentro: .25rem; --espaco-entre: .5rem; }
.linha, .controle { min-block-size: max(var(--linha), 24px); }                   /* piso WCAG 2.5.8 */
.alerta, .ajuda, .erro { --espaco-dentro: .5rem; }                                /* não compactam */
```
- Seletor de densidade nas preferências, gravado no perfil e no `localStorage`, com o confortável como padrão.

## Tokens e componentes
- Tokens de densidade num só lugar (altura de linha, espaço dentro, espaço entre), trocados por atributo — o mesmo
  mecanismo do tema.
- Componentes que respeitam a densidade: `Tabela`, `Lista`, `BarraDeFerramentas`, `Paginacao`, `CampoCompacto`.
- Peças: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passo 14, [tópico 04](../../topicos/04-layout-container-grid-espacamento.md),
  [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) (ações no celular × desktop);
  `04_recursos/ferramentas/medir-qualidade-layout.py` (alvos pequenos na dobra), `04_recursos/ferramentas/auditoria-tabelas-largas.py`;
  `04_recursos/toolkits/direcao-de-design` (densidade no brief); referências **não clonadas nesta máquina**:
  [carbon](https://github.com/carbon-design-system/carbon) (tamanhos de tabela), [tremor](https://github.com/tremorlabs/tremor)
  (painéis), [tanstack-table](https://github.com/TanStack/table) (tabela sem estilo, densidade por CSS).

## Piso técnico
- Alvo mínimo e contraste valem no compacto ([39](39-semantica-e-nomes.md)).
- Densidade não pode quebrar o zoom de 200% nem o reflow a 320 px ([41](41-preferencias-do-usuario.md)).
- Mais itens por tela = mais DOM: paginação no servidor ou `content-visibility` ([35](35-resposta-a-interacao.md)).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] Alvos interativos na 1ª dobra a 375 px e quantos têm menos de
24 px em alguma dimensão (o script não desconta a exceção de espaçamento):

| Marca | Alvos na dobra (375) | < 24 px | Leitura |
|---|---|---|---|
| Linear | 32 | 27 | demonstração do produto densa (botões de 14 px de altura) dentro do herói |
| Mercado Livre | 40 | 9 | vitrine densa de atalhos e categorias |
| IBM | 9 | 4 | — |
| GitHub | 9 | 2 | — |
| GOV.UK | 9 | 2 | links do rodapé do banner |
| Airbnb | 49 | 1 | denso e com alvos grandes |
| Stripe | 34 | 0 | — |
| Shopify | 25 | 0 | — |
| Notion | 15 | 0 | — |
| Apple | 10 | 0 | pouco e grande |
| Vercel | 4 | 0 | mínimo |

- Leitura: Airbnb mostra que dá para ser denso (49 alvos) sem descer do piso; Linear e Mercado Livre põem densidade de
  painel numa página pública e pagam em alvos pequenos.
- [LIDO 2026-10-28: Carbon] IBM fixa 5 alturas de linha e o padrão de 40 px.
- [LIDO 2026-10-28: Cloudscape] AWS mantém o confortável como padrão e o compacto como escolha.

## Como medir
1. Inventário de alturas de linha e controles por vista: 1 tamanho por vista (Carbon).
2. `medir-qualidade-layout.py` ou DevTools: alvos < 24 px = 0 (sem espaço equivalente).
3. Teste de tarefa com 5 pessoas nas duas densidades: tempo e erros (Ström-Awn).

## Treino
1. Pegue uma tabela de painel e entregue as versões 40 px e 32 px com os mesmos tokens; meça uma tarefa nas duas.
2. Reduza uma página de venda "poluída" a ≤ 3 tamanhos de destaque; liste as decisões cortadas.
3. Ache os alvos < 24 px de um site denso e resolva só com espaço, sem aumentar a fonte.

## Tensões e erros comuns
- **Densidade × espaço negativo** ([03](03-espaco-negativo.md)): página de marca pede respiro; painel pede dados. A tarefa
  decide.
- Compactar tudo, inclusive mensagens de erro; misturar alturas de linha; medir densidade "pelo olho".

## Onde aplicar
- **Landing:** confortável; densidade de valor (menos, mais claro).
- **Loja:** grade de produtos com densidade escolhível (2 ou 3 por linha no celular).
- **SaaS/painel:** compacto opcional, linha de 32–40 px, alertas confortáveis.
- **App web:** alvos de 44 px no toque, mesmo em listas densas.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [04](../../topicos/04-layout-container-grid-espacamento.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
- **Docs:** [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [carbon](https://github.com/carbon-design-system/carbon) · [tremor](https://github.com/tremorlabs/tremor) · [tanstack-table](https://github.com/TanStack/table)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [auditoria-tabelas-largas.py](../../../04_recursos/ferramentas/auditoria-tabelas-largas.py)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [design-systems.md](../../../04_recursos/links/design-systems.md)
- **Vizinhos:** [Gestalt](11-gestalt.md) · [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Texto escaneável e legível](54-texto-escaneavel.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md)
- **Em tensão com:** [Espaço negativo e figura/fundo](03-espaco-negativo.md)
- **Quem aponta para cá:** [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Gestalt](11-gestalt.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Texto escaneável e legível](54-texto-escaneavel.md)
<!-- ligacoes:fim -->
