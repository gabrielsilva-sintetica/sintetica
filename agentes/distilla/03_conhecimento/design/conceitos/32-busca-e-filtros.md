---
id: busca-e-filtros
titulo: "Busca e filtros"
familia: ux
grupo: estrutura
pergunta: "a pessoa acha o item que procura, entende o que está filtrado e sai de um resultado vazio?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "Baymard, K. Reeves, Display 'Applied Filters' in an Overview (2020-10-06, atualizado 2026-05-13; 28% não fazem) — 2026-10-28"
  - "Baymard, S. Sousa, 5 Proven Strategies for Improving 'No Results' Pages (2019-02-04, atualizado 2025-02-18; ~50% sem saída) — 2026-10-28"
  - "Cloudscape (AWS), Filter patterns (filtro de texto, seleção por coleção, filtro por propriedade; operadores com ≥ 2 filtros), cloudscape.design/patterns/general/filter-patterns — 2026-10-28"
  - "Cloudscape (AWS), Empty states (zero resultados: 'Nenhum resultado' + 'Limpar filtro') — 2026-10-28"
  - "doc 24 Y11 (sem resultados), Y12 (lógica E entre tipos, OU dentro do tipo), Y13 (escopo no autocompletar) — 2026-10-23"
  - "doc 21 W11 (filtro aplicado invisível) e W13 (visão de filtros aplicados no celular) — 2026-10-23"
  - "doc 18 V09 (combobox acima de ~15 opções), V22 (tabela: filtrar, ordenar, indicador do filtro, visão mantida ao voltar), V29 (busca como form GET) — 2026-10-23"
  - "tópico 35 passos 2 e 4b (filtros na URL, gaveta no celular, chips removíveis sem JS) — 2026-10-23"
medidas:
  - "filtros aplicados visíveis acima da lista, cada um removível, com 'Limpar tudo' | inventário | Baymard 2026-05-13"
  - "100% dos zero resultados com ≥ 1 caminho (limpar filtros, busca alternativa, categorias, ajuda) | teste com consulta absurda | Baymard 2025-02-18"
  - "filtro e busca na URL (GET): compartilhável e o voltar restaura | teste manual | tópico 35 passo 2"
  - "lógica E entre tipos e OU dentro do tipo | teste com 2 cores + 1 material | doc 24 Y12"
topicos: [35, 36]
docs: [18, 21, 24]
repos: [nuqs, pagefind, tanstack-table]
vm: []
ferramentas: [auditoria-tabelas-largas.py, exemplo-verificar-gaveta-de-filtros.mjs]
toolkits: []
starter_kit: [nextjs]
links: [ecommerce-conversao.md, ux-pesquisa.md]
mcp: []
conceitos: [arquitetura-de-informacao-e-navegacao, estados-e-retorno, carga-cognitiva-e-decisao, dados-densos]
tensoes: []
---

# 32 — Busca e filtros

## Em uma frase
Buscar e filtrar é estreitar uma coleção sem perder o rumo: o filtro aplicado fica à vista e se desfaz um a um, a
lógica faz o que a pessoa espera, o estado vive na URL e o "nenhum resultado" sempre oferece saída.

## Quando importa e quando não usar
- Importa em catálogo de loja, lista de painel, tabela de dados, documentação, qualquer coleção que passe de uma tela.
- Sinais: "o site não tem" quando tinha (filtro esquecido); filtro que zera a lista sem explicar; "Filtros (3)" sem dizer
  quais; voltar do produto e perder os filtros; busca só com JS; página de sem resultados sem saída.
- **Não use** filtros numa lista curta que cabe na tela; ordenar ou agrupar resolve. Se a pessoa não acha páginas fixas,
  o problema é de [arquitetura](25-arquitetura-de-informacao-e-navegacao.md), não de busca (doc 18 V23).

## O que a evidência diz
- [LIDO 2026-10-28: Baymard, Reeves 2020, atualizado 2026-05-13] 28% dos sites não mostram visão dos filtros aplicados
  (72% dos desktop mostram). No desktop, acima da lista; no celular, faixa horizontal (mostrar metade do último item
  cortado, borda esmaecida e a contagem "4 filtros") ou 1–2 linhas empilhadas com "Ver todos"; cada filtro removível
  sozinho; "Limpar tudo" ao lado; só a contagem ("Filtro (3)") foi mal nos testes; tipo do filtro quando o valor é
  ambíguo.
- [LIDO 2026-10-28: Baymard, Sousa 2019, atualizado 2025-02-18] Cerca de 50% dos sites têm "nenhum resultado" sem saída.
  Cinco estratégias: categorias relacionadas, buscas alternativas, recomendações pelo histórico, telefone/chat/ajuda,
  populares. Dicas de busca sozinhas não bastam.
- [LIDO 2026-10-28: Cloudscape, Filter patterns] Filtro de texto quando a pessoa sabe o termo; seleção por coleção para
  1–2 propriedades (operador E fixo); filtro por propriedade para recurso complexo com muitas propriedades (E, OU, NÃO);
  mostrar operadores só com ≥ 2 filtros.
- [LIDO 2026-10-28: Cloudscape, Empty states] Zero resultados: título "Nenhum resultado", descrição do filtro, ação
  "Limpar filtro".
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y12] Baymard: E entre tipos (cor E material), OU dentro do tipo (vermelho OU verde).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y13] Baymard: escopo sugerido no autocompletar com estilo próprio; seletor de
  escopo nunca pré-selecionado (causou abandono).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 21 W11, W13] NN/g e Baymard: filtro aplicado sem indicação faz a pessoa não perceber
  que a lista encolheu; no celular, os filtros empilhados não podem empurrar a lista para fora da tela.
- [LIDO 2026-10-23: doc 18 V22] Tabela vira ferramenta com filtrar, ordenar, buscar e escolher colunas; indicador
  visível do filtro; a visão se mantém ao voltar.
- [LIDO 2026-10-23: doc 18 V29] A busca pode ser `<form action="/resultados">` sem JS (o exemplo do YouTube pedia ~1,7 MB
  de JS para o mesmo).
- [LIDO 2026-10-23: doc 18 V09] NN/g: lista de opções acima de ~15 → combobox com digitação.

## Regras de decisão
- **Filtros aplicados:** visão acima da lista com cada filtro removível e "Limpar tudo", nunca só a contagem
  ([LIDO 2026-10-28: Baymard 2026-05-13] — 28% não fazem).
- **Celular:** faixa horizontal mostrando ≥ metade do item cortado e a contagem, ou ≤ 2 linhas + "Ver todos"
  ([LIDO 2026-10-28: Baymard 2026-05-13]); a lista aparece na 1ª tela (tópico 35 passo 3c).
- **Zero resultados:** ≥ 1 saída concreta (limpar filtros, busca alternativa, categorias, ajuda); dica de ortografia não
  conta ([LIDO 2026-10-28: Baymard 2025-02-18]; Cloudscape Empty states).
- **Lógica:** E entre tipos, OU dentro do tipo ([SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y12]).
- **Tipo de filtro** pela complexidade: texto; seleção para 1–2 propriedades; filtro por propriedade com muitas;
  operadores só com ≥ 2 filtros (Cloudscape Filter patterns, [LIDO 2026-10-28]).
- **Estado na URL** (GET): 100% dos filtros, ordenação e página; voltar restaura (tópico 35 passo 2; doc 18 V22).
- **Lista de valores > 15** → combobox com digitação (doc 18 V09, NN/g).
- **Contagem de resultados** junto da lista, sempre (Cloudscape; tópico 35 passo 2).
- **Escopo** nunca pré-selecionado (doc 24 Y13).

## Como vira interface
- Busca: `<search><form action="/busca" method="get" role="search"><label>…<input type="search" name="q">`.
- Filtros: `<form method="get">` com `fieldset` por tipo; no celular dentro de `<details>` "Filtros (N)" que abre com
  filtro aplicado (tópico 35 passo 2).
- Chips: cada um é `<a href>` para a URL atual menos aquele parâmetro, com texto oculto "remover este filtro"; "Limpar
  tudo" = `href="?"` (tópico 35 passos 2 e 4b).
- Zero resultados: `<h2>Nenhum resultado para "…"</h2>`, lista de filtros ativos com remover, alternativas e categorias.

## Tokens e componentes
- Componentes: `CampoDeBusca`, `PainelDeFiltros`, `ChipsDeFiltrosAplicados`, `ContadorDeResultados`,
  `ZeroResultados`, `Combobox`.
- Peças do repositório e para quê: [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passos 2, 3c e
  4b (filtros sem JS, gaveta, chips gerados dos campos); [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos
  12 e 14 (zero resultados com "Limpar filtros"; tabela no celular); `04_recursos/ferramentas/auditoria-tabelas-largas.py` (grep por
  tabelas com 7+ colunas, candidatas a coluna secundária no celular; escrito para um projeto, adapte as regex); `04_recursos/starter_kit/nextjs` (`searchParams` no servidor);
  [nuqs](https://github.com/47ng/nuqs) (estado na URL), [pagefind](https://github.com/Pagefind/pagefind) (busca estática
  sem servidor) e [tanstack-table](https://github.com/TanStack/table) (filtro e ordenação de tabela) — no
  `05_terceiros/repos_ref/MANIFESTO.md`; não clonados nesta máquina.

## Piso técnico
- Busca e filtros funcionam sem JS (GET); JS só aplica sem recarregar.
- Mudança de resultado anunciada (`role="status"`: "23 resultados") — WCAG 4.1.3.
- Chips e "Limpar" com alvo ≥ 24×24 px (WCAG 2.5.8) e nome acessível que diz o filtro.
- Busca com `<label>` (visível ou `aria-label`); `type="search"`, `enterkeyhint="search"`.

## Evidência de mercado
- [LIDO 2026-10-28: Baymard 2026-05-13] **GAP** (filtros aplicados com "x" e "Limpar tudo"), **Bed Bath & Beyond**
  (remover tocando no filtro), **Northern Tool** ("Limpar tudo") — exemplos citados pela Baymard; 28% do benchmark sem
  visão de filtros.
- [LIDO 2026-10-28: Cloudscape, Filter patterns] **AWS Cloudscape**: três padrões de filtro escolhidos pela complexidade
  do recurso.
- [LIDO 2026-10-28: Baymard 2025-02-18] **Benchmark de e-commerce**: ~50% com "nenhum resultado" sem saída.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y12] Convenção E/OU documentada também por Shopify e WooCommerce
  [INFERÊNCIA 2026-10-23: não conferido nas docs delas].

## Como medir
1. Aplique 3 filtros: estão visíveis acima da lista, removíveis um a um, com "Limpar tudo"? (celular e desktop).
2. Busque "xyzxyz" e combine filtros impossíveis: há saída concreta? Limiar: ≥ 1.
3. Copie a URL filtrada numa aba nova e use o voltar do produto: o estado volta? Limiar: sim.
4. Teste de lógica: 2 cores + 1 material — a lista amplia nas cores e estreita no material.
5. Sem JS: a busca e os filtros funcionam?

## Treino
1. Construa filtros GET com chips removíveis sem JS (receita do tópico 35) e prove com JS desligado.
2. Escreva a página de zero resultados de uma loja com as 5 estratégias da Baymard.
3. Audite 3 lojas grandes no celular: visão de filtros aplicados (sim/não), contagem, "Limpar tudo"; entregue a tabela
   datada.

## Tensões e erros comuns
- **Filtros visíveis × lista na 1ª tela:** no celular, chips empilhados empurram a lista (Baymard; doc 21 W13).
- **Aplicar ao vivo × botão "Aplicar":** ao vivo exige JS e resposta rápida; sem JS, o botão é necessário — então o chip
  aplicado precisa aparecer depois.
- Escopo pré-selecionado; operadores mostrados com um filtro só.
- Busca que vira chat ou some atrás de um ícone (doc 28 S15).

## Onde aplicar
- **Landing:** em geral não precisa; documentação longa pede busca.
- **Loja:** filtros aplicados à vista, zero resultados com alternativas, URL compartilhável.
- **SaaS/painel:** filtro por propriedade em tabela grande; visão salva; contagem sempre.
- **App:** busca com recentes; filtros em folha de baixo com resumo do que está aplicado.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [nuqs](https://github.com/47ng/nuqs) · [pagefind](https://github.com/Pagefind/pagefind) · [tanstack-table](https://github.com/TanStack/table)
- **Ferramentas:** [auditoria-tabelas-largas.py](../../../04_recursos/ferramentas/auditoria-tabelas-largas.py) · [exemplo-verificar-gaveta-de-filtros.mjs](../../../04_recursos/ferramentas/exemplo-verificar-gaveta-de-filtros.mjs)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md) · [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md)
- **Vizinhos:** [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Estados e retorno](29-estados-e-retorno.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md)
- **Quem aponta para cá:** [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Arquitetura de informação e navegação](25-arquitetura-de-informacao-e-navegacao.md) · [Estados e retorno](29-estados-e-retorno.md)
<!-- ligacoes:fim -->
