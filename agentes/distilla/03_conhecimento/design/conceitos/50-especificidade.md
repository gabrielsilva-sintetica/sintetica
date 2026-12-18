---
id: especificidade
titulo: "Especificidade: número, data, custo"
familia: copy
grupo: mensagem
pergunta: "esta frase diz algo que só nós poderíamos dizer, com número, data ou custo verificável?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "tópico 36 passos 2–5 (valor no botão, data em vez de prazo, prova com base e data, condição por extenso) — 2026-10-24"
  - "doc 26 C08 (frete e condição perto da compra), doc 31 R05 (unidade ambígua, 'a partir de') — 2026-10-24"
  - "doc 25 §5 itens 2, 4, 5, 6 (padrões de 20 grandes marcas) — 2026-10-23"
  - "03_conhecimento/copy/FONTES.md: LC p28–29, p51–55 (detalhe do detalhe, decorado específico), T4D passos 3, 5 e 21 (promessa hiperespecífica, stat shower) — 2026-10-27"
medidas:
  - "toda afirmação de resultado tem número + base + data ou fonte | inventário da página (planilha frase → fonte) | seção Como medir"
  - "zero adjetivos vazios sem número ('rápido', 'fácil', 'melhor', 'muito') nas frases de valor | 03_conhecimento/copy/ferramentas/revisar-copy.mjs | 03_conhecimento/copy/07-checklists-e-revisao"
  - "prazos convertidos em data quando o sistema sabe a data | revisão de telas de entrega, análise, pagamento | tópico 36 passo 3"
topicos: [36, 28]
docs: [25, 26, 31]
repos: []
vm: []
ferramentas: []
toolkits: []
starter_kit: []
links: [ecommerce-conversao.md]
mcp: []
conceitos: [titulo-que-diz-o-trabalho, microcopy-de-acao, prova-e-confianca, preco-e-ancoragem]
tensoes: []
---

# 50 — Especificidade: número, data, custo

## Em uma frase
Frase genérica é invisível e parece promessa de vendedor; frase específica (número com base, data, custo, nome,
detalhe concreto) é crível, comparável e decide.

## Quando importa e quando não usar
- Importa em benefício, prova, prazo, preço, condição (frete, garantia, renovação), botão com valor e em qualquer
  "melhor/mais rápido/fácil".
- Sinais: o texto poderia estar no site do concorrente; há adjetivo onde caberia número; "em até 5 dias úteis" quando
  o sistema sabe a data; "a partir de" sem valor; unidade que ninguém sabe o que é ("20.000 tarefas").
- Não use número que não pode provar, nem precisão falsa ("97,43% mais produtivo"); número sem base vira o problema
  do conceito [57](57-prova-e-confianca.md). Em microcopy de sistema, especificidade é sobre o que aconteceu, não
  sobre venda (conceito [52](52-mensagens-de-erro-e-sistema.md)).

## O que a evidência diz
- [OBSERVADO 2026-10-24: doc 25 §5.2, tópico 36 passo 3] 3 de 20 lojas grandes dão **data** de entrega, não prazo; outras 2
  levam o custo do frete para perto da ação.
- [OBSERVADO 2026-10-23: doc 25 §5.4] 7 de 20 PDPs mostram nota **com contagem**; as melhores somam contexto ("97% recomendam").
- [OBSERVADO 2026-10-23: doc 25 §5.5] Valor no botão (Glossier), objeto e preço no nome acessível (Boticário).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C08] Condição do frete grátis por extenso ao lado da compra, não num asterisco; até 27% não
  veem o frete grátis só num banner.
- [LIDO 2026-10-24: doc 31 R05, legenda] "A partir de R$ X", duração do teste dita, e **unidade definida no ponto da decisão**
  (tooltip ao lado de "tarefas", não FAQ no fim).
- [LIDO 2026-10-27: LC p28–29, p51] O segredo da crônica e do "decorado" é o **detalhe do detalhe**: um benefício abstrato
  (como "liberdade") é genérico; uma cena com lugar e rotina (como "almoçar com os filhos toda terça") é específica. Benefício abstrato pede um exemplo concreto.
- [LIDO 2026-10-27: T4D passos 3 e 5] Promessa atingível e **hiperespecífica** para um público ("2 cm de bíceps em 90 dias"
  fala com quem mede o braço); "vague" é o defeito mais comentado nas revisões do passo 4.
- [LIDO 2026-10-27: T4D passo 21] "Stat shower" vence "claim game": dado com fonte convence; afirmação solta gera dúvida.
- [LIDO 2026-10-27: LC p17, p38] O contrário também vale: a fórmula "como faturar X em Y dias, mesmo que…" é específica **e**
  genérica ao mesmo tempo, porque todo nicho a usa; especificidade de clichê não diferencia.

## Regras de decisão
- **Adjetivo de valor ("rápido", "fácil", "seguro", "barato") → troque por número, comparação ou exemplo** ou corte.
- **Sistema sabe a data → mostre a data** ("chega entre 12 e 14/11", "análise até 30/10"); só use prazo relativo
  quando a data depender de algo que a pessoa ainda não escolheu.
- **Número público diz base e data** ("4,7 de 5 em 1.284 avaliações, out/2026"; "1.200 clínicas em 2026").
- **Preço "a partir de" sempre com valor e unidade**; unidade nova definida ao lado, na hora da decisão (doc 31 R05).
- **Condição por extenso ao lado do benefício** ("frete grátis acima de R$ 200"), nunca asterisco.
- **Benefício abstrato → 1 cena concreta** do público (quem, onde, o quê) — LC "detalhe do detalhe".
- **Não tem prova do número → não use o número**; diga o mecanismo em vez do resultado.
- Arredonde para o que a pessoa compara (R$ 89, não R$ 89,4271); precisão só onde é dinheiro exato.

## Como vira interface
- Botão com objeto e valor: "Adicionar à sacola — R$ 89"; selo de prova com base: `<p>4,7 de 5 · 1.284 avaliações</p>`.
- Datas em `<time datetime="2026-11-12">12/11</time>`; tooltip de unidade com `<details>` ou `popover` acessível.
- Como escrever: [`03_conhecimento/copy/05-oferta-e-objecoes/oferta-quadro-furadeira-decorado.md`](../../copy/05-oferta-e-objecoes/oferta-quadro-furadeira-decorado.md)
  (decorado específico) e [`03_conhecimento/copy/01-fundamentos/crencas-e-prova.md`](../../copy/01-fundamentos/crencas-e-prova.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [lightcopy-2023](../../copy/08-por-fonte/lightcopy-2023.md).

## Tokens e componentes
- Componentes de preço, selo de avaliação e data de entrega recebem os valores do servidor (nada escrito à mão no
  componente). Formatação por `Intl.NumberFormat` / `Intl.DateTimeFormat` no idioma da página.
- Peças do repositório: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 2–5 (padrões de botão, data,
  prova e condição), [tópico 28](../../topicos/28-receita-nova-landing-page.md) passo 0 ("3 provas" no briefing),
  `03_conhecimento/copy/ferramentas/revisar-copy.mjs` (acusa adjetivos vazios e intensificadores).

## Piso técnico
- Número e moeda formatados para o idioma; `<time>` com `datetime` legível por máquina.
- Valor no nome acessível do botão quando o valor decide ("Adicionar à sacola, R$ 89").
- Nada de número só em imagem; tooltip de unidade alcançável por teclado e toque.

## Evidência de mercado
- [OBSERVADO 2026-10-23: doc 25 §3] Amazon, Uniqlo, Netshoes (data); Glossier (preço no botão); IKEA "365 dias" de devolução
  perto da decisão.

## Como medir
1. **Inventário de afirmações:** liste cada frase de valor da página numa planilha com a coluna "fonte/base/data".
   Limiar: 100% das afirmações de resultado com fonte; as sem fonte saem ou viram mecanismo.
2. **Adjetivos vazios:** `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs pagina.md`. Limiar: zero nas frases de valor
   (título, subtítulo, bullets, botão).
3. **Prazos:** percorra telas de entrega, análise e pagamento. Limiar: data sempre que o sistema souber.

## Treino
1. Reescreva 10 bullets genéricos de uma landing pública trocando cada adjetivo por número, comparação ou cena.
   Entrega: tabela antes × depois com a fonte de cada número (ou "cortado: sem fonte").
2. Para um benefício abstrato ("mais tempo com a família"), escreva 3 cenas específicas de público diferentes.
3. Defina a unidade de um plano de SaaS de IA ("créditos", "tarefas") em ≤ 12 palavras, para o tooltip.

## Tensões e erros comuns
- **Específico × verificável:** a fórmula de infoproduto é específica e mentirosa; especificidade sem prova destrói
  confiança ([57](57-prova-e-confianca.md)).
- Precisão falsa, número sem data, "até 70% off" (o "até" anula o número), média que esconde a distribuição
  (doc 26 C09).

## Onde aplicar
- **Landing:** benefícios com número e base; deck com condição concreta.
- **Loja:** data de entrega, frete e condição ao lado do botão; nota com contagem.
- **SaaS/painel:** unidade de cobrança definida no ponto da decisão; limites com número ("3 de 5 usuários").
- **App:** prazos em data; notificação com o fato ("Pedido 4812 sai hoje às 15h").

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [28](../../topicos/28-receita-nova-landing-page.md)
- **Docs:** [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Links:** [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md)
- **Vizinhos:** [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Prova e confiança](57-prova-e-confianca.md) · [Preço e ancoragem](58-preco-e-ancoragem.md)
- **Quem aponta para cá:** [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Prova e confiança](57-prova-e-confianca.md) · [Preço e ancoragem](58-preco-e-ancoragem.md)
<!-- ligacoes:fim -->
