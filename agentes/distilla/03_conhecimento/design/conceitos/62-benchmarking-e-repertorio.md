---
id: benchmarking-e-repertorio
titulo: "Benchmarking e repertório"
familia: processo
grupo: pesquisa
pergunta: "com quem estamos nos comparando, medindo o quê, do mesmo jeito em todos?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, T. Neusesser, Competitive Usability Evaluations (2024-01-05), nngroup.com/articles/competitive-usability-evaluations — 2026-10-28"
  - "Baymard Institute, Research methodology (344 sites, 818 diretrizes, nota em escala de 7 pontos), baymard.com/research/methodology — 2026-10-28"
  - "Ehrenberg-Bass Institute, Brands of Distinction (famoso e não único → evitar: convida cópia), marketingscience.info/brands-of-distinction — 2026-10-28"
  - "medição própria: 04_recursos/ferramentas/medir-assinatura-de-marca.py na VM do Colab, 20 páginas de 15 marcas com o mesmo script — 2026-10-28"
  - "METODO_DE_PESQUISA.md §8 (grade de site de grande marca) e 04_recursos/toolkits/pesquisa-na-vm (mesmo script em todos os alvos) — 2026-10-24"
  - "doc 29 §0.2–§0.3 e §1 (20 sites medidos com detectar-pilha.js; galerias como vitrine, não especificação) — 2026-10-24"
  - "doc 32 §4 e §6 (7 de 20 alvos bloqueiam o IP do Colab; números comparáveis pelo mesmo script) — 2026-10-24"
  - "doc 30 M06 (método de tendência da Zalando: reunir, digerir, focar, provocar, contar, iterar), legenda — 2026-10-24"
medidas:
  - "conjunto de comparação com 2–4 concorrentes diretos + ≥ 1 de setor vizinho + ≥ 1 melhor que você | leitura do plano de benchmark | NN/g (Neusesser)"
  - "100% dos alvos medidos pelo mesmo script, nas mesmas larguras (1440 e 375 px), com data | vm_paginas.py ou medir-assinatura-de-marca.py | 04_recursos/toolkits/pesquisa-na-vm"
  - "cada achado do benchmark vira decisão, regra ou descarte registrado (achados soltos = 0) | registro de decisão | conceito 64"
topicos: [36, 33, 30]
docs: [25, 27, 29, 30, 32, 2, 3]
repos: [getlayers-ai-design-vault, getlayers-getlayers-plugin, getlayers-next16-claude-starter]
vm: []
ferramentas: [detectar-pilha.js, capturar-telas.mjs, medir-assinatura-de-marca.py, fichas-google-play.py, clonar-repos-ref.mjs, gerar-manifesto-repos-ref.mjs, gerar-lista-videos.mjs, yt-legendas]
toolkits: [pesquisa-na-vm, estudo-de-videos]
starter_kit: []
links: [grandes-marcas.md, inspiracao-visual.md]
mcp: [chrome-devtools-mcp]
conceitos: [processo-e-brief, historia-e-direcao-estetica, identidade-e-assinatura-visual, pesquisa-e-teste-com-usuarios, decisao-registrada-e-medicao, titulo-que-diz-o-trabalho, ordem-do-argumento]
tensoes: [identidade-e-assinatura-visual]
---

# 62 — Benchmarking e repertório

## Em uma frase
Benchmarking é comparar o seu produto com um conjunto **escolhido** de concorrentes e referências, **medindo todos do
mesmo jeito**, para achar o que fazer melhor — não para copiar; repertório é o acervo organizado e datado dessas
medidas e capturas, que alimenta o brief e as decisões.

## Quando importa e quando não usar
- Importa no começo de um produto ou redesenho, antes de escrever o brief ([16](16-processo-e-brief.md)), ao entrar
  num setor novo, quando o time discute "como fulano faz" sem dado, e ao revisar uma marca.
- Sinais: referências de galeria sem data nem medida; "o concorrente faz assim" como argumento final; comparar sites
  medidos de jeitos diferentes; só olhar quem é pior que você.
- **Não use** como substituto de teste com pessoas ([63](63-pesquisa-e-teste-com-usuarios.md)): o benchmark mostra o
  que existe, não o que funciona para o seu público. E **não** como molde: copiar o elemento famoso do concorrente
  apaga a sua identidade ([44](44-identidade-e-assinatura-visual.md)).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Neusesser 2024-01-05] Avaliação competitiva compara o seu desenho com outros, por revisão de
  especialista ou por teste com usuários. Escopo típico: **2 a 4** concorrentes; em teste, cada pessoa usa **2 ou 3**
  sites (mais que 3 cansa). Escolher concorrentes com conteúdo parecido, boa experiência, ideias novas ou o mesmo
  público, e incluir **alguns melhores que você** e de **setores vizinhos**. Erros: concorrentes demais, só desenhos
  fracos, não randomizar a ordem, decidir por opinião, querer "declarar um vencedor" e **copiar** — o objetivo é
  superar, achando o que eles não fazem.
- [LIDO 2026-10-28: Baymard, Research methodology] O benchmark de comércio da Baymard aplica **818 diretrizes** (vindas
  de teste com usuários) a **344 sites**, com nota por diretriz ponderada pela gravidade e frequência do problema,
  normalizada metade pelo "estado da arte" e metade pela distribuição dos sites, numa escala de **7 pontos**; os
  revisores entram como cliente novo, sem conta, a partir do país do site.
- [LIDO 2026-10-28: Ehrenberg-Bass, Brands of Distinction] Elemento famoso e não único "convida cópia": o benchmark de
  marca procura **lacunas** de distinção, não elementos para imitar.
- [MEDIDO 2026-10-28: medir-assinatura-de-marca.py] 20 páginas de 15 marcas medidas pelo **mesmo script**, nas mesmas
  larguras e no mesmo dia, deram números comparáveis (famílias, cor e raio da ação, tokens) — e acharam deriva até em
  marca madura (Stripe: dois roxos e dois raios; [47](47-consistencia-e-arquitetura-de-marca.md)).
- [MEDIDO 2026-10-24: doc 32 §4, §6] O IP do Colab foi bloqueado por **7 de 20** alvos; o navegador embutido rodou o
  **mesmo** script de auditoria nos bloqueados, para os números continuarem comparáveis. Bloqueio → registrar e trocar
  o alvo, nunca contornar.
- [LIDO 2026-10-24: doc 29 §1] Galerias (Awwwards, Siteinspire, One Page Love) servem de **vitrine**, não de
  especificação: quase nunca falam de movimento reduzido nem de acessibilidade.
- [LIDO 2026-10-24: doc 30 M06, legenda] Zalando, tendência sem hype: reunir (líderes internos, relatórios de
  futuristas, concorrentes) → digerir (ciclo de hype) → focar (impacto × probabilidade) → provocar (2×2 de cenários)
  → contar (storyboard curto) → iterar.

## Regras de decisão
- **Conjunto de comparação**: 2–4 concorrentes diretos + ≥ 1 de setor vizinho + ≥ 1 claramente melhor que você
  [LIDO 2026-10-28: NN/g, Neusesser].
- **Mesmo instrumento para todos**: 100% dos alvos pelo mesmo script, nas mesmas larguras (1440 e 375 px), no mesmo
  período, com data — senão não compare [MEDIDO 2026-10-28: medir-assinatura-de-marca.py; doc 32 §6].
- **Teste competitivo com pessoas**: cada participante usa 2–3 sites, com ordem randomizada [LIDO 2026-10-28: NN/g].
- **Critério escrito antes de olhar**: lista de diretrizes ou perguntas (como as 818 da Baymard, ou a grade do
  METODO §8) e nota por item; sem critério, é passeio [LIDO 2026-10-28: Baymard].
- **Achado → decisão**: cada achado vira regra adotada, regra descartada com motivo ou pergunta para teste
  ([64](64-decisao-registrada-e-medicao.md)); achado solto = 0.
- **Nunca copiar o elemento distintivo** de outra marca (logo, mascote, cor-herói, frase): é "famoso e não único"
  [LIDO 2026-10-28: Ehrenberg-Bass]; copie o **princípio** medido (ex.: "uma cor de ação só").
- **Galeria de inspiração** entra como referência de linguagem ([17](17-historia-e-direcao-estetica.md)), nunca como
  medida (doc 29 §1).
- **Alvo bloqueado** (403, CAPTCHA, desafio) → registrar e trocar; nunca contornar antirrobô (RITUAIS §7).

## Como vira interface
- Uma pasta de benchmark por projeto: `benchmark/AAAA-MM-DD/plano.md` (perguntas, critérios, alvos com motivo),
  `resultados.tsv` (uma linha por alvo e largura, saída do script), capturas no Drive com link, e `achados.md` (achado →
  decisão → conceito).
- As decisões entram no brief ([16](16-processo-e-brief.md)) como princípios ou fora de escopo, citando o achado.

## Tokens e componentes
- Este conceito não vira token: vira **repertório** (tabelas e capturas datadas) que justifica tokens e componentes.
- Peças do repositório e para quê:
  - capturas e auditoria em lote na VM (imagem, vetor, LCP, texto): `04_recursos/toolkits/pesquisa-na-vm` (`vm.sh paginas`, `links`);
  - assinatura e consistência de marca: `04_recursos/ferramentas/medir-assinatura-de-marca.py`;
  - pilha, fontes, herói e sinais de uma página: `04_recursos/ferramentas/detectar-pilha.js`; capturas locais:
    `04_recursos/ferramentas/capturar-telas.mjs`; fichas de apps: `04_recursos/ferramentas/fichas-google-play.py`;
  - vídeos de concorrentes e palestras sem baixar vídeo: `04_recursos/toolkits/estudo-de-videos`;
  - auditoria pelo navegador: `chrome-devtools-mcp` (`04_recursos/mcp/catalogo.md`);
  - repertório já medido: docs 25, 27, 29 e 32 (100+ sites e apps), [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md),
    [tópico 33](../../topicos/33-treinamento-links-referencias-e-metodos.md), [tópico 30](../../topicos/30-mapa-de-evidencias-e-indice.md)
    (índice e confiança), `04_recursos/links/grandes-marcas.md`, `04_recursos/links/inspiracao-visual.md`;
  - acervo de direção de arte estudado: [getlayers-ai-design-vault](https://github.com/textura-agency/ai-design-vault)
    (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina).

## Piso técnico
- Só páginas públicas: sem login, conta, compra, CAPTCHA ou contorno de antirrobô; cookies só essenciais (RITUAIS §7).
- Capturas e mídia de terceiros no Drive, nunca no Git; no Git só números e resumo com palavras próprias.
- O benchmark mede também o piso dos concorrentes (contraste, `h1`, "pular", LCP): copiar algo sem piso é importar
  defeito.

## Evidência de mercado
- [LIDO 2026-10-28: Baymard, Research methodology] Benchmark de 344 sites com 818 diretrizes, nota ponderada e escala de
  7 pontos — o benchmark como **instrumento fixo** aplicado igual a todos.
- [LIDO 2026-10-28: NN/g, Neusesser] Avaliação competitiva com 2–4 concorrentes, incluindo melhores e de setores
  vizinhos, sem copiar.
- [MEDIDO 2026-10-28: medir-assinatura-de-marca.py] Apple, Stripe, Airbnb, Mailchimp, Spotify, Duolingo, Linear, Wise,
  Notion, GOV.UK, IBM, Shopify e Nubank medidos pelo mesmo script na VM, 0 bloqueios nesta lista.
- [MEDIDO 2026-10-24: doc 29 §0.3] 20 sites de moda, arte e cultura (LV, Prada, Hermès, MoMA, Tate, A24…) com o
  `detectar-pilha.js`: pilha, `h1`, herói, movimento e terceiros na mesma grade.

## Como medir
1. **Plano:** o conjunto tem 2–4 diretos, ≥ 1 vizinho e ≥ 1 melhor? O critério foi escrito antes?
2. **Instrumento:** todos os alvos têm linha no `resultados.tsv` pelo mesmo script, com data e as duas larguras?
3. **Uso:** contar achados sem decisão registrada; limiar 0.
4. **Validade:** os achados que viraram mudança foram testados com pessoas ou medidos depois ([63](63-pesquisa-e-teste-com-usuarios.md), [64](64-decisao-registrada-e-medicao.md))?

## Treino
1. Monte o plano de benchmark de uma página de preços: 3 diretos, 1 vizinho, 1 melhor; 8 critérios escritos antes.
2. Meça os 5 com `04_recursos/toolkits/pesquisa-na-vm` e `medir-assinatura-de-marca.py`; entregue a tabela e 3 achados → decisões.
3. Escolha um elemento famoso de um concorrente e escreva por que você **não** vai copiá-lo e qual princípio vai usar.

## Tensões e erros comuns
- **Benchmark × identidade ([44](44-identidade-e-assinatura-visual.md)):** quanto mais se olha o concorrente, mais se
  parece com ele; o benchmark procura lacunas, não moldes.
- **Benchmark × teste:** o que o líder do setor faz não prova que funciona; vira hipótese para [63](63-pesquisa-e-teste-com-usuarios.md).
- Concorrentes demais; só os fracos; instrumentos diferentes por alvo; galeria como especificação; contornar bloqueio.

## Onde aplicar
- **Landing:** 3–4 páginas do mesmo segmento + 1 de outro setor com a melhor clareza de oferta.
- **Loja:** diretrizes da Baymard como critério fixo; checkout e página de produto medidos igual.
- **SaaS/painel:** primeiro uso, vazio e tabelas comparados por tarefa (doc 27).
- **App:** fichas de loja (`fichas-google-play.py`) e páginas públicas; nada de instalar ou criar conta.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [33](../../topicos/33-treinamento-links-referencias-e-metodos.md) · [30](../../topicos/30-mapa-de-evidencias-e-indice.md)
- **Docs:** [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [27](../../../02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [32](../../../02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md) · [02](../../../02_estudos/03_sites-e-marcas/02_webstar_analise.md) · [03](../../../02_estudos/01_sintese-e-comparativos/03_comparativo.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [getlayers-ai-design-vault](https://github.com/textura-agency/ai-design-vault) · [getlayers-getlayers-plugin](https://github.com/textura-agency/getlayers-plugin) · [getlayers-next16-claude-starter](https://github.com/textura-agency/next16-claude-starter)
- **Ferramentas:** [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js) · [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs) · [medir-assinatura-de-marca.py](../../../04_recursos/ferramentas/medir-assinatura-de-marca.py) · [fichas-google-play.py](../../../04_recursos/ferramentas/fichas-google-play.py) · [clonar-repos-ref.mjs](../../../04_recursos/ferramentas/clonar-repos-ref.mjs) · [gerar-manifesto-repos-ref.mjs](../../../04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs) · [gerar-lista-videos.mjs](../../../04_recursos/ferramentas/gerar-lista-videos.mjs) · [yt-legendas](../../../04_recursos/ferramentas/yt-legendas)
- **Toolkits:** [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm) · [estudo-de-videos](../../../04_recursos/toolkits/estudo-de-videos)
- **Links:** [grandes-marcas.md](../../../04_recursos/links/grandes-marcas.md) · [inspiracao-visual.md](../../../04_recursos/links/inspiracao-visual.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Processo de design e brief](16-processo-e-brief.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Ordem do argumento](55-ordem-do-argumento.md)
- **Em tensão com:** [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md)
- **Quem aponta para cá:** [Processo de design e brief](16-processo-e-brief.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Ordem do argumento](55-ordem-do-argumento.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
<!-- ligacoes:fim -->
