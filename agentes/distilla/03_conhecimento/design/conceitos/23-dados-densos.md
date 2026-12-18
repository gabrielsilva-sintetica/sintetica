---
id: dados-densos
titulo: "Dados densos: tabelas, gráficos e painéis"
familia: layout
grupo: dados
pergunta: "a pessoa acha, compara e age sobre os dados sem se perder na linha, na coluna ou na cor?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, P. Laubheimer, Data Tables: Four Major User Tasks (2022-04-03), nngroup.com/articles/data-tables — 2026-10-28"
  - "NN/g, P. Laubheimer, Dashboards: Making Charts and Graphs Easier to Understand (2017-06-18), nngroup.com/articles/dashboards-preattentive — 2026-10-28"
  - "IBM Carbon, Data table — usage, carbondesignsystem.com/components/data-table/usage — 2026-10-28"
  - "GOV.UK Design System, Table, design-system.service.gov.uk/components/table — 2026-10-28"
  - "AWS Cloudscape, Content density (compacto para painéis e listas) — 2026-10-28"
  - "WCAG 2.2, 1.4.10 Reflow (tabela de dados como exceção, só ela) — 2026-10-28"
  - "doc 28 S04–S07 (NN/g: painéis, fadiga de alerta, tabela no celular, comparação; texto-base) — 2026-10-23"
  - "doc 24 Y18 (Chartability, Frank Elavsky; texto-base) — 2026-10-23"
  - "tópico 36 passo 14 (painel, alertas, tabela larga, ações em lote sem JS) — 2026-10-23"
  - "doc 35 §5 (1ª coluna sticky com fundo opaco, sem JS) e doc 17 P3–P4 (contrato de URL das tabelas; Tremor) — 2026-10-24"
medidas:
  - "tabela maior que a tela: cabeçalho fixo; com rolagem lateral, 1ª coluna fixa | DevTools (position: sticky), auditoria-tabelas-largas.py | NN/g data tables"
  - "números alinhados à direita; caption ou título em 100% das tabelas | axe, leitura | GOV.UK table"
  - "1 altura de linha por tabela (24/32/40/48/64 px) e barra de ferramentas na mesma altura | inventário | Carbon data table"
  - "gráficos de painel em barra, linha ou dispersão; 0 pizza, rosca, medidor ou 3D (salvo disparidade enorme) | revisão | NN/g dashboards"
  - "todo gráfico com tabela equivalente e título que diz a conclusão | revisão, leitor de tela | doc 24 Y18"
topicos: [36, 35, 25]
docs: [28, 24, 35, 17, 20]
repos: [tanstack-table, tremor, observable-plot, visx, carbon, grafana, moj-frontend, react-admin, refine, supabase]
vm: []
ferramentas: [auditoria-tabelas-largas.py]
toolkits: []
starter_kit: [nextjs]
links: [design-systems.md, componentes.md]
mcp: []
conceitos: [densidade, grade-responsiva, alinhamento, cor, contraste, hierarquia, texto-escaneavel, estados-e-retorno, busca-e-filtros]
tensoes: []
---

# 23 — Dados densos: tabelas, gráficos e painéis

## Em uma frase
Tabela serve para achar, comparar, ver e agir sobre registros; gráfico de painel serve para ler de relance — por isso a
tabela segura o cabeçalho e a primeira coluna, alinha números e tem uma altura de linha só, e o gráfico usa
comprimento e posição, com a cor apenas como reforço e uma tabela por trás.

## Quando importa e quando não usar
- Importa em painel, relatório, lista administrativa, extrato, comparação de planos ou produtos, monitoramento.
- Sinais: rolagem lateral sem saber que há mais colunas; perder a linha ao rolar; números centralizados; pizza com 9
  fatias; alerta vermelho em tudo; gráfico sem tabela; "carregando…" que vira "sem registros".
- Não use tabela para fazer layout (GOV.UK). Tabela de comparação só com poucas opções (doc 28 S07). Quanto cabe por
  tela é o [21 — densidade](21-densidade.md).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Laubheimer 2022-04-03] Quatro tarefas: achar registros por critério, comparar, ver/editar uma
  linha, agir sobre um ou vários. Diretrizes: congelar cabeçalho e coluna de cabeçalho quando a tabela passa da tela;
  borda, listras ou realce ao passar para não perder a linha; 1ª coluna = identificador legível; colunas relacionadas
  juntas; filtros fáceis de achar e com estado visível; ordenar, esconder e reordenar colunas. Rolagem lateral é
  "tediosa": aproxime o que se compara.
- [LIDO 2026-10-28: NN/g, Laubheimer 2017-06-18] Painel = informação crítica de relance, numa tela. Comprimento e posição
  2D são lidos com precisão; área e ângulo não. Use barras (ordenadas), linhas, dispersão e "bullet" linear; evite
  pizza e rosca (salvo disparidade enorme), treemap, medidor circular e 3D. Cor para categoria, não para magnitude, e
  como reforço: até 4,5% da população tem daltonismo (≈ 8% dos homens).
- [LIDO 2026-10-28: Carbon, Data table] Alturas 24 / 32 / 40 (padrão) / 48 / 64 px; um tamanho por layout; cabeçalho,
  barra de ferramentas (até 5 ações), barra de ações em lote e paginação na mesma altura; ordenação com seta só na
  coluna ordenada; listras opcionais para varrer a linha.
- [LIDO 2026-10-28: GOV.UK, Table] `caption` como título; números alinhados à direita (`--numeric`); no celular, reduzir
  dados ou dividir em várias tabelas antes de encolher o texto; a página não fala de rolagem lateral.
- [LIDO 2026-10-28: Cloudscape] Densidade compacta pensada para painéis e listas de recursos, como escolha da pessoa.
- [LIDO 2026-10-28: WCAG 1.4.10] Tabela de dados pode rolar nos dois eixos; título, busca e paginação dela não.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S06, texto-base NN/g Schade 2017] No celular: cabeçalho fixo, 1ª coluna fixa,
  coluna cortada na borda como sinal de rolagem (pontinhos passam despercebidos), filtrar ou escolher colunas antes.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S07, texto-base NN/g 2024] Comparação para até ≈ 5 opções com vários atributos;
  itens nas colunas; "mostrar só diferenças"; no celular, 2 por vez.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S05] Alertas sem prioridade ensinam a ignorar: destaque é recurso escasso.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y18, texto-base Chartability] Contraste baixo é a falha crítica mais comum em
  gráficos (88% das auditorias, segundo o autor); falta de tabela é falha crítica; título diz a conclusão.
- [MEDIDO 2026-10-24: doc 35 §5] 1ª coluna `position: sticky` com fundo opaco e `group-hover` acompanhando a linha, sem JS.
- Nenhuma regra deste conceito depende de exemplo visual de vídeo: os docs 24 e 28 resumem **textos-base**; os quadros
  dos vídeos não foram vistos [SEM VISUAL 2026-10-28: não confirmado — não usados como regra].

## Regras de decisão
- **Tabela maior que a tela → cabeçalho fixo; com rolagem lateral → 1ª coluna fixa** (NN/g, data tables 2022).
- **Números alinhados à direita; `caption` em 100% das tabelas** (GOV.UK, table).
- **Uma altura de linha por tabela — 40 px padrão, 32 compacta, 24 só em grade muito densa, 64 para 2 linhas**; barra
  de ferramentas com ≤ 5 ações, na mesma altura (Carbon, data table).
- **Gráfico de painel: barra (ordenada), linha, dispersão ou bullet; 0 pizza/rosca/medidor/3D** salvo disparidade
  enorme (NN/g, dashboards 2017).
- **Cor só como reforço de categoria**, nunca o único código; contraste de barra/linha ≥ 3:1 contra o fundo (NN/g,
  dashboards; WCAG 1.4.11).
- **Todo gráfico tem tabela equivalente e título que diz a conclusão** (doc 24 Y18, Chartability).
- **Comparação lado a lado com ≤ 5 opções; no celular, 2 por vez** (doc 28 S07, texto-base NN/g).
- **1 destaque crítico por tela**; alertas classificados (crítico / pede ação / informativo) (tópico 36 passo 14; doc 28 S05).
- **Filtro, ordenação e página na URL** (`?q=&ordem=&pagina=`), servidor faz o trabalho; ações em lote por
  `<form method="post">` com caixas de seleção (doc 17 P3; tópico 36 passo 14).
- **Carregando ≠ vazio ≠ erro**: nunca "sem registros" durante a carga (tópico 36 passo 12).

## Como vira interface
```html
<div class="tabela-rola" role="region" aria-labelledby="cap" tabindex="0">
  <table><caption id="cap">Pedidos de outubro (128)</caption>
    <thead><tr><th scope="col">Pedido</th><th scope="col" class="num" aria-sort="descending">Valor</th></tr></thead>
    <tbody><tr><th scope="row"><a href="/pedidos/123">#123</a></th><td class="num">R$ 1.240,00</td></tr></tbody>
  </table></div>
```
```css
.tabela-rola { overflow-x: auto; }
thead th { position: sticky; top: 0; background: var(--fundo); }
tbody th, thead th:first-child { position: sticky; inset-inline-start: 0; background: var(--fundo); }
td, th { block-size: var(--linha, 2.5rem); } .num { text-align: end; font-variant-numeric: tabular-nums; }
```

## Tokens e componentes
- Tokens: `--linha` (24/32/40/48/64), `--cor-categoria-1…n` (≤ 6, testadas para daltonismo), `--cor-critico` (uso único).
- Componentes: `Tabela` (sticky, `caption`, ordenação com `aria-sort`, densidade), `BarraDeFerramentas`, `AcoesEmLote`,
  `Paginacao`, `GraficoBarra`/`GraficoLinha` com `TabelaEquivalente`, `Alerta` com nível.
- Peças: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 12 e 14, [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
  (ações no celular), [tópico 25](../../topicos/25-diagramas-svg-e-mockups.md) (SVG acessível);
  `04_recursos/ferramentas/auditoria-tabelas-largas.py` (tabelas largas sem rolagem própria ou sem `sticky`); `04_recursos/starter_kit/nextjs`;
  referências **não clonadas nesta máquina**: [tanstack-table](https://github.com/TanStack/table) (lógica sem estilo),
  [tremor](https://github.com/tremorlabs/tremor) (painéis), [observable-plot](https://github.com/observablehq/plot) e
  [visx](https://github.com/airbnb/visx) (gráficos), [carbon](https://github.com/carbon-design-system/carbon) (tabela de
  referência), [grafana](https://github.com/grafana/grafana) (painel operacional).

## Piso técnico
- `th scope`, `caption`, `aria-sort`; região rolável com nome e foco por teclado ([40](40-teclado-e-foco.md)).
- Gráfico SVG com `role="img"` + título/descrição, ou tabela visível ao lado.
- Filtro e lote sem JS obrigatório ([38](38-melhoria-progressiva.md)); paginação no servidor ([35](35-resposta-a-interacao.md)).

## Evidência de mercado
- [LIDO 2026-10-28: IBM Carbon] A IBM publica 5 alturas de linha, toolbar de até 5 ações e barra de lote na altura da
  linha — e o CSS da ibm.com usa a grade do Carbon (medição do [22](22-grade-responsiva.md)).
- [LIDO 2026-10-28: GOV.UK] Governo do Reino Unido: `caption` e números à direita; dividir antes de encolher.
- [LIDO 2026-10-28: AWS Cloudscape] Densidade compacta como opção do usuário, voltada a painéis e listas.
- [LIDO 2026-10-28: NN/g, 2017 e 2022] As tarefas de tabela e a escolha de gráfico por atributo pré-atentivo.
- [OBSERVADO 2026-10-23: tópico 36 passos 12 e 14] Grafana e Cloudscape: no vazio, o primário some do cabeçalho e
  aparece no vazio com o mesmo rótulo; alertas por nível.
- [MEDIDO 2026-10-28: medir-qualidade-layout.py] Nenhuma das 14 páginas iniciais medidas tem `<table>` visível — tabela
  densa mora dentro do produto, atrás de login; a evidência de mercado aqui é a dos design systems publicados (lacuna:
  medir tabelas públicas, como extratos e comparações de planos, numa rodada própria).

## Como medir
1. `python3 -I 04_recursos/ferramentas/auditoria-tabelas-largas.py` (ou DevTools a 375 px): tabela com rolagem própria, cabeçalho e
   1ª coluna `sticky`.
2. Revisão: `caption`, números à direita, 1 altura de linha, toolbar ≤ 5 ações.
3. Gráficos: tipo permitido, tabela equivalente, contraste ≥ 3:1 das marcas, título-conclusão.
4. Tarefa com 5 pessoas: achar 1 registro e comparar 2 (tempo e erros).

## Treino
1. Reescreva uma tabela de 9 colunas para 375 px: escolha colunas, fixe a 1ª, corte a última na borda; entregue a captura.
2. Troque uma pizza de 7 fatias por barras ordenadas e escreva o título-conclusão.
3. Faça ações em lote numa tabela só com `<form method="post">` e caixas de seleção.

## Tensões e erros comuns
- Densidade × alvo ([21](21-densidade.md)): linha de 24 px com botões de ação abaixo do mínimo.
- Cor como único código; alerta crítico em tudo; zebra + bordas + realce ao mesmo tempo.
- Tabela renderizada no cliente com 5.000 linhas (INP); filtros só em estado de cliente, sem URL.

## Onde aplicar
- **Landing:** comparação de planos com ≤ 5 colunas; no celular, 2 por vez.
- **Loja:** tabela de medidas e especificações com `caption` e números à direita.
- **SaaS/painel:** tabela com sticky, densidade escolhível, lote por formulário; painel com barras e linhas.
- **App web:** listas com filtros na URL; gráficos com tabela ao lado.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [25](../../topicos/25-diagramas-svg-e-mockups.md)
- **Docs:** [28](../../../02_estudos/05_videos-ux/28_rodada6_videos.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [35](../../../02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md) · [17](../../../02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) · [20](../../../02_estudos/03_sites-e-marcas/20_mais_sites_e_repos_estudados.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [tanstack-table](https://github.com/TanStack/table) · [tremor](https://github.com/tremorlabs/tremor) · [observable-plot](https://github.com/observablehq/plot) · [visx](https://github.com/airbnb/visx) · [carbon](https://github.com/carbon-design-system/carbon) · [grafana](https://github.com/grafana/grafana) · [moj-frontend](https://github.com/ministryofjustice/moj-frontend) · [react-admin](https://github.com/marmelab/react-admin) · [refine](https://github.com/refinedev/refine) · [supabase](https://github.com/supabase/supabase)
- **Ferramentas:** [auditoria-tabelas-largas.py](../../../04_recursos/ferramentas/auditoria-tabelas-largas.py)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [design-systems.md](../../../04_recursos/links/design-systems.md) · [componentes.md](../../../04_recursos/links/componentes.md)
- **Vizinhos:** [Densidade de informação](21-densidade.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Alinhamento](06-alinhamento.md) · [Cor](02-cor.md) · [Contraste](07-contraste.md) · [Hierarquia](14-hierarquia.md) · [Texto escaneável e legível](54-texto-escaneavel.md) · [Estados e retorno](29-estados-e-retorno.md) · [Busca e filtros](32-busca-e-filtros.md)
- **Quem aponta para cá:** [Cor](02-cor.md) · [Alinhamento](06-alinhamento.md) · [Contraste](07-contraste.md) · [Hierarquia](14-hierarquia.md) · [Densidade de informação](21-densidade.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Estados e retorno](29-estados-e-retorno.md) · [Busca e filtros](32-busca-e-filtros.md) · [Texto escaneável e legível](54-texto-escaneavel.md)
<!-- ligacoes:fim -->
