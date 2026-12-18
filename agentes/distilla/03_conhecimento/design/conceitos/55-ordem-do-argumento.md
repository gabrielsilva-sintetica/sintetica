---
id: ordem-do-argumento
titulo: "Ordem do argumento"
familia: conversao
grupo: argumento
pergunta: "cada seção responde à pergunta que a anterior criou, até a ação parecer a conclusão óbvia?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 31 R04 (primeira dobra e seções que aproximam da ação; página longa não mata, estrutura ruim mata) — 2026-10-24"
  - "doc 26 C12 (página de destino × transição), C14 (auditoria contra a persona) — 2026-10-23"
  - "tópico 28 passo 1 (esqueleto de seções de alta conversão) e tópico 36 passo 8 — 2026-10-24"
  - "03_conhecimento/copy/FONTES.md: LC p18–24 (marketing de premissas: big idea + premissas → conclusão), T4D passos 5, 7, 8 e 21 (PPAS, CJN, HSO, blocos de landing, roteiro de VSL) — 2026-10-27"
  - "stripe.com e linear.app (ordem das seções, texto das páginas) — 2026-10-28"
medidas:
  - "o esqueleto da página segue uma estrutura nomeada (PPAS, HSO, CJN, premissas) e cada seção tem 'pergunta que responde' escrita | mapa de seções no brief | seção Como medir"
  - "≥ 4 de 5 pessoas recontam o argumento na ordem certa depois de rolar a página | teste com 5 pessoas | seção Como medir"
  - "profundidade de rolagem até a seção da ação ≥ 50% das sessões | analytics (PostHog ou equivalente) | conceito 61"
topicos: [28, 36]
docs: [26, 31]
repos: []
vm: []
ferramentas: [capturar-telas.mjs]
toolkits: [direcao-de-design]
starter_kit: [vanilla, nextjs]
links: [ecommerce-conversao.md]
mcp: [@posthog/mcp]
conceitos: [titulo-que-diz-o-trabalho, objecao-e-resposta, texto-escaneavel, chamada-para-acao, prova-e-confianca, estrutura-e-sequencia-de-secoes, benchmarking-e-repertorio]
tensoes: [chamada-para-acao]
---

# 55 — Ordem do argumento

## Em uma frase
Uma página que converte é um argumento em sequência: promessa → por que acreditar → como funciona → para quem →
quanto custa e qual o risco → ação; cada bloco nasce da dúvida que o anterior deixou, e a ação chega como conclusão.

## Quando importa e quando não usar
- Importa ao planejar landing, página de produto, página de preço, e-mail de venda, roteiro de vídeo de vendas,
  onboarding em várias telas.
- Sinais: seções em ordem de organograma ("Sobre nós" primeiro); prova depois do preço; preço antes do valor; a página
  "fala de nós" antes de "falar de você"; cada seção poderia trocar de lugar sem perda.
- Não use estrutura de venda longa em página de transição (home de loja, categoria) nem em tarefa de painel; ali a
  ordem é a da tarefa (família UX).

## O que a evidência diz
- [LIDO 2026-10-24: doc 31 R04, legenda automática] Página longa não mata conversão; estrutura ruim mata. Cada seção precisa aproximar
  da ação (proposta, prova, objeções, casos). Emoção primeiro, lógica depois (problema → agitação → solução).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C12] Página de destino entrega profundidade; página de transição, links com "cheiro". A
  landing de campanha é destino [INFERÊNCIA 2026-10-23: do próprio doc 26].
- [LIDO 2026-10-01: tópico 28 passo 1] Esqueleto típico: herói (promessa + CTA) → prova rápida → problema/solução → como funciona →
  casos → sobre → FAQ → CTA final.
- [LIDO 2026-10-27: LC p18–24] **Marketing de premissas:** uma big idea (afirmação, não promessa) sustentada por premissas
  incontestáveis em sequência coesa; se a pessoa concorda três vezes, o "sim" final fica fácil. O erro mais comum é
  divagar: parágrafo 2 que não amarra com o 1.
- [LIDO 2026-10-27: T4D passo 7] Três estruturas de e-mail que também servem a seções: **PPAS** (problema, promessa — o "o que
  ganho" logo no início —, agitar, solução), **CJN** (desafiar uma crença comum, justificar, mostrar a necessidade),
  **HSO** (gancho, história que muda a crença, oferta) com a lição no fim da história.
- [LIDO 2026-10-27: T4D passos 8 e 21; narração de tela compartilhada [SEM VISUAL 2026-10-28: não confirmado nos quadros]] Blocos recorrentes de landing: título (sobrancelha, título, deck) → vídeo/visual → "o que
  é" → relacionar com o leitor → bullets de recurso + benefício → depoimentos → pilha de valor → urgência → FAQ.
  Roteiro de vídeo: chamar o público + problema → o que a maioria faz e por que falha → crença nova e mecanismo →
  resultados → credibilidade → ação.
- [LIDO 2026-10-27: T4D passo 6] Erro comum: agitar o problema por muito tempo antes do "o que ganho"; o leitor desanima.

## Regras de decisão
- **Escolha a estrutura pela temperatura do público:**
  - frio (não conhece o problema) → PPAS ou HSO: problema reconhecível e história antes da oferta;
  - morno (conhece o problema, compara soluções) → CJN ou premissas: por que o jeito comum falha e o seu não;
  - quente (já quer, decide preço e risco) → oferta, preço, garantia e ação na primeira dobra; argumento depois.
- **"O que ganho" na primeira dobra** sempre; agitação do problema ≤ 1 bloco curto antes da promessa.
- **Prova antes do preço**; preço antes do FAQ; garantia colada no preço e na ação.
- **Cada seção tem escrita a pergunta que responde** ("funciona para alguém como eu?") — se duas respondem a mesma,
  funda; se uma não responde a nada, corte.
- **Premissas incontestáveis** (fatos verificáveis) em sequência; nenhuma promessa no lugar de premissa.
- **Uma ideia por peça** (um e-mail, uma seção, um vídeo curto).
- **Página longa só se cada bloco aproximar da ação**; 7–10 seções numa landing (tópico 28).
- **Ação repetida no topo, no meio (depois da prova) e no fim**, nunca entre todos os blocos.

## Como vira interface
- Brief com a tabela "seção → pergunta → prova → CTA?" antes do layout (conceito [16](16-processo-e-brief.md)).
- `section` com `h2` por bloco; títulos de seção contam o argumento sozinhos (conceito 54).
- Estruturas com exemplos: [`03_conhecimento/copy/02-estruturas-e-formulas/estruturas-de-argumento.md`](../../copy/02-estruturas-e-formulas/estruturas-de-argumento.md)
  e [`03_conhecimento/copy/02-estruturas-e-formulas/anatomia-da-landing.md`](../../copy/02-estruturas-e-formulas/anatomia-da-landing.md);
  premissas: [`03_conhecimento/copy/01-fundamentos/conversa-franca-e-premissas.md`](../../copy/01-fundamentos/conversa-franca-e-premissas.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [lightcopy-2023](../../copy/08-por-fonte/lightcopy-2023.md) · [tyson4d-mega-curso](../../copy/08-por-fonte/tyson4d-mega-curso.md) · [tyson4d-guia-2025](../../copy/08-por-fonte/tyson4d-guia-2025.md).

## Tokens e componentes
- Ritmo de fundos e espaços entre seções vem do layout (família layout, a ligar no merge) e do conceito
  [12](12-ritmo-e-repeticao.md).
- Peças: `04_recursos/starter_kit/vanilla` e `04_recursos/starter_kit/nextjs` (seções de landing prontas para preencher na ordem);
  [tópico 28](../../topicos/28-receita-nova-landing-page.md); `04_recursos/toolkits/direcao-de-design` (brief);
  `04_recursos/ferramentas/capturar-telas.mjs` (benchmarking da ordem de seções de concorrentes).

## Piso técnico
- Ordem do DOM = ordem visual (nada de `order` invertendo o argumento para o leitor de tela).
- Conteúdo inteiro no HTML do servidor; nada essencial dentro de carrossel ou só em vídeo (legenda e transcrição).

## Evidência de mercado
- [OBSERVADO 2026-10-28: stripe.com, texto da página em PT-BR] Ordem: título com o trabalho e o ganho → subtítulo com o
  que é → "Comece já" + "Fale com vendas" → logos → soluções por modelo de negócio → números (moedas, volume anual,
  disponibilidade) → histórias de clientes → desenvolvedores → novidades → chamada final. Prova (logos e números) vem
  antes do "como", e a ação aparece no topo e no fim. [SEM VISUAL 2026-10-28: só texto]
- [OBSERVADO 2026-10-28: linear.app, texto da página] Ordem: título com o trabalho → subtítulo → "Get started" e
  "Contact sales" → logos e depoimentos de clientes conhecidos → 4 seções pelo ciclo de trabalho (entrada, plano, IA,
  entrega) → chamada final com as mesmas ações. [SEM VISUAL 2026-10-28: só texto]
- [LIDO 2026-10-24: doc 31 R02, legenda automática] monday.com: um primário repetido, risco removido ("sem cartão") e prova (logos)
  logo depois do herói, segundo a narração [SEM VISUAL 2026-10-27: não confirmado nos quadros].

## Como medir
1. **Mapa de seções** no brief: cada uma com pergunta, prova e se tem ação. Limiar: nenhuma seção sem pergunta;
   nenhuma pergunta repetida.
2. **Teste de reconto:** 5 pessoas rolam a página e recontam "o que é, por que acreditar, quanto custa, o que fazer".
   Limiar: ≥ 4 de 5 na ordem certa.
3. **Rolagem:** profundidade até a seção da ação (PostHog/analytics; `@posthog/mcp` para consultar). Limiar ≥ 50%.
4. Mudança de ordem só com teste (conceito [61](61-experimentacao.md)).

## Treino
1. Desmonte uma landing pública em blocos e escreva a pergunta de cada um; identifique a estrutura (PPAS, CJN, HSO,
   premissas). Entrega: tabela + 1 bloco fora de lugar e por quê.
2. Escreva o mesmo argumento em PPAS e em CJN para um produto inventado (≤ 250 palavras cada).
3. Escreva uma big idea e 3 premissas verificáveis (com fonte) que levem a ela.

## Tensões e erros comuns
- **Pedir cedo × pedir depois:** CTA no herói serve ao público quente; ao frio, só depois da prova. Por isso a ação
  aparece em 3 pontos ([56](56-chamada-para-acao.md)).
- "Sobre nós" primeiro; agitação longa; duas ideias numa peça; premissa contestável (o leitor discorda e sai);
  estrutura copiada sem o conteúdo que a justifica.

## Onde aplicar
- **Landing:** PPAS ou HSO para frio; oferta no topo para quente.
- **Loja:** na PDP, a ordem é imagem → preço e ação → frete/troca → descrição → avaliações.
- **SaaS/painel:** página de preço: planos → comparação → prova → FAQ.
- **App:** onboarding: valor → um pedido por tela → primeira tarefa feita.
- **E-mail e vídeo:** uma ideia, estrutura nomeada, ação única no fim.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [28](../../topicos/28-receita-nova-landing-page.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Ferramentas:** [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md)
- **MCPs:** [@posthog/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Objeção e resposta](53-objecao-e-resposta.md) · [Texto escaneável e legível](54-texto-escaneavel.md) · [Chamada para ação](56-chamada-para-acao.md) · [Prova e confiança](57-prova-e-confianca.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md)
- **Em tensão com:** [Chamada para ação](56-chamada-para-acao.md)
- **Quem aponta para cá:** [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Objeção e resposta](53-objecao-e-resposta.md) · [Texto escaneável e legível](54-texto-escaneavel.md) · [Chamada para ação](56-chamada-para-acao.md) · [Prova e confiança](57-prova-e-confianca.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md)
<!-- ligacoes:fim -->
