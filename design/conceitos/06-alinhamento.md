---
id: alinhamento
titulo: "Alinhamento"
familia: grafico
grupo: composicao
pergunta: "o que se relaciona com o quê?"
estado: rascunho
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Alignment (horizontal: flush left/right, centred, justified; vertical: baseline) — 2026-10-24"
  - "butterick: centered text; justified text; hyphenation; tabs and tab stops; grids — 2026-10-24"
  - "tópico 36 passos 7 e 14 (rodadas 5 e 6) — 2026-10-23"
  - "Apple HIG, Layout (versão JSON), developer.apple.com/design/human-interface-guidelines/layout — 2026-10-27"
medidas:
  - "bordas esquerdas distintas por seção (menos = mais ordem) | DevTools Grid overlay | seção Como medir"
  - "colunas numéricas alinhadas à direita com tabular-nums | auditoria-tabelas-largas.py + inspeção | conceito 15"
topicos: [04, 05, 22, 35, 32, 36]
docs: [17, 33, 35]
repos: [smolcss, cq-demos, capsize, tanstack-table, tailwindcss]
ferramentas: [auditoria-tabelas-largas.py]
toolkits: []
conceitos: [grid-e-sistemas, gestalt, elementos-de-forma, ritmo-e-repeticao, dados-densos, grade-responsiva]
tensoes: []
---

# 06 — Alinhamento

## Em uma frase
Alinhar é declarar parentesco: o que compartilha uma borda (ou um eixo) parece relacionado, e cada borda nova que
não se alinha a nada é um ruído.

## Quando importa e quando não usar
- Importa em cartões vizinhos com alturas diferentes, formulários, tabelas de valores e no texto de landing
  centralizado demais.
- Quando a estrutura da página inteira está em jogo, comece pela [grade](15-grid-e-sistemas.md).

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] Alinhar é pôr em linha topo, base, lados ou centro de textos e grupos. Na horizontal: à
  esquerda (margem direita irregular), à direita, centralizado e justificado. Na vertical, o alinhamento de texto é
  pela **linha de base**. Em geral, quem dita o alinhamento é a grade.
- [LIDO 2026-10-24: Butterick] Centralizar é para pouco texto (convite, título curto); texto justificado **exige** hifenização,
  senão abre rios de espaço; tabelas e números alinham por tabulação ou à direita/no decimal.

## Regras de decisão
- Texto corrido → `text-align: start`; centralizar só título curto ou convite (Butterick).
- Justificar só com `hyphens: auto` e `lang` correto; no celular, não justifique.
- Números em coluna → à direita, `tabular-nums`.
- Cartões vizinhos com partes equivalentes (título, preço, botão) → `subgrid` para alinhar as partes.
- Formulário → bordas de início de rótulos e campos = 1 (rótulo acima do campo, alinhado à esquerda: tópico 35).

## Como vira interface
- Grade e subgrid alinham filhos de cartões diferentes à mesma linha (título com título, preço com preço):
  `grid-template-rows: subgrid` (Baseline "widely") [MEDIDO 2026-10-24: webstatus.dev, doc 29].
- `text-align: start` (respeita idioma), `hyphens: auto` com `lang` correto se for justificar.
- Números: `text-align: end` + `font-variant-numeric: tabular-nums` em colunas de valores.
- Ícone + texto: `align-items: center` engana com fontes de métricas diferentes; `text-box: trim-both cap alphabetic`
  (quando disponível) ou `capsize` alinham pelo desenho da letra.

## Tokens e componentes
- Layouts primitivos (Stack, Cluster, Sidebar, Switcher) resolvem alinhamento por composição — `repos_ref/smolcss`.
- Tabelas de dados: colunas numéricas à direita (shadcn Data Table, `repos_ref/tanstack-table`).
- Peças do repositório e para quê: container e grade ([tópico 04](../../topicos/04-layout-container-grid-espacamento.md));
  container queries mantêm o alinhamento interno do cartão em qualquer largura
  ([tópico 05](../../topicos/05-responsividade-breakpoints-container-queries.md), `repos_ref/cq-demos`); auditoria de
  tabela larga e de alinhamento de colunas (`ferramentas/auditoria-tabelas-largas.py`); rótulo acima do campo
  ([tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)).

## Piso técnico
- `text-align: start` e propriedades lógicas (`margin-inline`) respeitam idiomas da direita para a esquerda.
- Alinhamento é CSS puro; `subgrid` e `@container` sem JS.
- Ordem visual = ordem do DOM (não reordene com `order` o que o leitor de tela lê).

## Evidência de mercado
- **A24**: 8 regras `@container` e 29 `:has()` — o alinhamento interno dos cartões não depende da largura da tela
  [MEDIDO 2026-10-24: doc 29].
- [OBSERVADO 2026-10-23: tópico 36, passo 14; doc 28 S06] [SEM VISUAL 2026-10-28: não confirmado] **Painéis de SaaS**: no celular, cabeçalho e 1ª coluna fixos
  (`position: sticky`) mantêm cada valor alinhado ao rótulo da linha durante a rolagem.
- [OBSERVADO 2026-10-23: tópico 36, passo 7] **Uber, Booking, Apple**: cartões de opção com nome, público e conteúdo na
  mesma ordem e na mesma borda — o alinhamento deixa comparar.
- [LIDO 2026-10-27: Apple HIG, Layout] **Apple**: alinhar para facilitar o escaneamento; itens alinhados parecem
  relacionados e o recuo indica subordinação; guias de layout limitam a largura do texto para leitura.
- **Lacuna:** nenhuma fonte lida dá limiar numérico de alinhamento (ex.: número máximo de bordas por seção); o conceito
  fica `rascunho` até medir bordas de início em sites de marca (DevTools, overlay de grade).
- **Tentativa de 2026-10-28 (frente G):** não houve fonte nova nem medição. Sem sessão de VM aberta e com os scripts do kit
  escritos para WSL/Windows, a contagem de bordas esquerdas em marcas de topo não foi rodada; segue `rascunho`. Próximo passo:
  `medir-qualidade-layout.py` na VM em ~10 marcas, registrando bordas esquerdas distintas por seção (mediana) para propor o limiar.

## Como medir
- Sobreponha uma grade (DevTools → Grid overlay) e conte bordas esquerdas distintas por seção. Menos bordas = mais
  ordem.
- Em formulário, todas as caixas de campo começam na mesma borda?

## Treino
1. Num cartão de produto, alinhe título, preço e botão de três cartões vizinhos com `subgrid`. Antes e depois.
2. Pegue uma tabela de valores e alinhe os números à direita com `tabular-nums`. Compare a leitura de colunas.

## Tensões e erros comuns
- Centralizar tudo em landing (título, parágrafo, lista): o olho perde a borda de retorno da linha.
- Justificar sem hifenização no celular: rios brancos enormes.

## Onde aplicar
- **Painel ou área logada:** tabelas com valores à direita e `tabular-nums`; formulários com uma só borda de início.
- **Loja:** cartões de produto alinhados por `subgrid`.
- **Landing:** texto à esquerda; centro só no título curto.

<!-- ligacoes:inicio (gerado por ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [04](../../topicos/04-layout-container-grid-espacamento.md) · [05](../../topicos/05-responsividade-breakpoints-container-queries.md) · [22](../../topicos/22-organizacao-css.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [32](../../topicos/32-simulador-taxas-e-inspecao-numismatica.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [17](../../17_sites_e_repos_similares_estudados.md) · [33](../../33_bibliotecas_componentes_cli_mcp.md) · [35](../../35_licoes_aplicacao_rodadas_5_6.md)
- **Clones (`repos_ref/`, fora do Git):** [smolcss](https://github.com/5t3ph/smolcss) · [cq-demos](https://github.com/ResponsiveImagesCG/cq-demos) · [capsize](https://github.com/seek-oss/capsize) · [tanstack-table](https://github.com/TanStack/table) · [tailwindcss](https://github.com/tailwindlabs/tailwindcss)
- **Ferramentas:** [auditoria-tabelas-largas.py](../../ferramentas/auditoria-tabelas-largas.py)
- **Vizinhos:** [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Gestalt](11-gestalt.md) · [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Grade responsiva e adaptação](22-grade-responsiva.md)
- **Quem aponta para cá:** [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Gestalt](11-gestalt.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Grid e sistemas de organização](15-grid-e-sistemas.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md)
<!-- ligacoes:fim -->
