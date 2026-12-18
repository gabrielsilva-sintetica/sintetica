---
id: titulo-que-diz-o-trabalho
titulo: "Título que diz o trabalho"
familia: copy
grupo: mensagem
pergunta: "em 5 segundos, quem chega sabe o que isto faz, para quem e o que fazer agora?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 31 R02, R03, R04 e §2.1 (teardowns de landing e primeira dobra) — 2026-10-24"
  - "doc 30 M28 (4 erros da página inicial) — 2026-10-24"
  - "doc 24 Y01 (comece pelo porquê) — 2026-10-23"
  - "03_conhecimento/copy/FONTES.md: LC p38–45 (início forte e fraco), T4D passos 3 e 8 (atenção, título com sobrancelha e deck) — 2026-10-27"
medidas:
  - "teste dos 5 segundos: ≥ 4 de 5 pessoas dizem o que o produto faz e para quem | teste com 5 pessoas sobre captura da primeira dobra (capturar-telas.mjs) | seção Como medir"
  - "uma frase igual no h1, title, meta description, JSON-LD e llms.txt | view-source + grep | seção Como medir"
  - "primeira frase de e-mail ou bloco com ≤ 14 palavras; assunto de e-mail ≤ 40 caracteres | 03_conhecimento/copy/ferramentas/revisar-copy.mjs | 03_conhecimento/copy/03-titulos-e-ganchos"
topicos: [28, 36, 20]
docs: [24, 30, 31]
repos: [web-interface-guidelines]
vm: []
ferramentas: [capturar-telas.mjs]
toolkits: []
starter_kit: [vanilla, nextjs]
links: [ecommerce-conversao.md]
mcp: [chrome-devtools-mcp]
conceitos: [especificidade, ordem-do-argumento, coerencia-de-destino, chamada-para-acao, hierarquia, primeira-dobra-e-heroi, benchmarking-e-repertorio]
tensoes: []
---

# 49 — Título que diz o trabalho

## Em uma frase
O título é a primeira promessa da página: diz o trabalho que o produto faz (não a visão da empresa), para quem, e a
imagem logo abaixo confirma; o resto da página só é lido se essa frase convencer.

## Quando importa e quando não usar
- Importa em todo `h1` de landing, home de produto, página de preço, assunto de e-mail, título de seção que precisa
  funcionar sozinho (quem escaneia lê só os títulos) e na primeira frase de qualquer peça.
- Sinais de que o problema é este: alguém lê o título e pergunta "mas o que vocês fazem?"; o título serviria para
  qualquer concorrente; a imagem do produto explica mais do que o texto; o celular troca o título e perde o produto.
- Não manda em página de transição (home de loja, categoria): ali o "cheiro" dos links pesa mais que um título
  (doc 26 C12). Não manda em título de conteúdo editorial, onde a curiosidade pode liderar (ver Tensões).
- A ordem do resto da página é o conceito [55](55-ordem-do-argumento.md); o tom é o conceito de voz e tom (família
  marca, a ligar no merge).

## O que a evidência diz
- [LIDO 2026-10-24: doc 31 R02, R03, legenda automática] Dois teardowns de SaaS: o título vende a visão ("pessoas e agentes",
  "feito para pensar") e não diz para que o produto serve; a imagem explica melhor [SEM VISUAL 2026-10-27: não confirmado nos quadros]; título da página, meta description,
  `llms.txt` e JSON-LD dão **quatro descrições diferentes**. Correção sem redesenho: o título lidera com o trabalho.
- [LIDO 2026-10-24: doc 31 R04, legenda automática] Fórmula da primeira dobra: título com o benefício sem jargão, subtítulo com o que
  é e o diferencial, prova, botão com verbo de benefício e o que tira o medo. Ganhos citados sem método
  [NÃO CONFIRMADO 2026-10-27].
- [LIDO 2026-10-24: doc 30 M28] Falta de ponto focal e falso fundo enterram o título e a ação (princípio dito na legenda
  e no artigo da NN/g; os exemplos de tela do vídeo [SEM VISUAL 2026-10-27: não confirmado nos quadros]).
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 24 Y01] Comece pelo porquê: o benefício na frente da frase, onde é visto.
- [LIDO 2026-10-27: LC p44–45, ver `03_conhecimento/copy/FONTES.md`] Indícios de início fraco: técnico, imperativo, promessa, pretensão visível.
  Indícios de início forte: curiosidade, argumento incontestável, cara de conversa. (Prática de anúncio e e-mail, sem
  medida.)
- [LIDO 2026-10-27: T4D passo 8] O título de landing tem três camadas: **sobrancelha** (chama o público), **título** (promessa
  principal) e **deck** (aumenta a facilidade percebida ou tira o risco). Responde: para quem é, por que ler, o que
  fazer a seguir.
- [LIDO 2026-10-27: T4D passo 3] Atenção = menos esforço para consumir + mais intriga; promessa sem cara de spam, intriga sem
  confusão, emoção sem clickbait.

## Regras de decisão
- **Página de destino (landing, produto, preço) → o título diz o trabalho** em ≤ 12 palavras: verbo + objeto + para
  quem ou resultado ("Emita notas fiscais em 30 segundos", não "O futuro da gestão"). Origem: doc 31 R02–R04.
- **Visão, IA, "plataforma" no título → vão para o subtítulo** como motivo para trocar; o título fica com o trabalho.
- **Se o título só fizer sentido com a imagem → reescreva** até ele se sustentar sozinho (teste: leia sem imagem).
- **Uma frase-âncora igual** em `h1`, `<title>`, meta description, JSON-LD (`description`) e `llms.txt`; variações
  só de tamanho, nunca de sentido (doc 31 R02, R03).
- **Sobrancelha só se chamar um público real** ("Para clínicas com 2 a 20 profissionais"); se servir a todos, corte.
- **Deck sempre tira um medo concreto** (sem cartão, cancela quando quiser, prazo, garantia) — nunca repete o título.
- **Título curioso ("gancho") só em canal de atenção** (assunto de e-mail, anúncio, post, artigo) e só se o corpo
  entrega o prometido na primeira tela; em página de produto, curiosidade vai no subtítulo ou na seção 2.
- **Celular mantém o mesmo título** (doc 31 R02: o título muda no celular como teste); se trocar, é teste A/B declarado
  (conceito 61). A imagem do produto que some no celular (R03) é exemplo visual [SEM VISUAL 2026-10-27: não confirmado nos quadros]; não generalize.
- **Títulos de seção dizem o benefício sozinhos** ("Sem planilha: o estoque baixa a cada venda"), nunca rótulo
  vazio ("Recursos", "O que nos torna únicos") — doc 31 R04.

## Como vira interface
- Um `h1` por página com a frase-âncora; subtítulo em `<p>` logo depois; sobrancelha em `<p>` antes do `h1` (não em
  `h2`, para não quebrar a hierarquia de títulos).
- Primeira dobra a 375 px: título, subtítulo, ação principal e o que tira o medo visíveis sem rolar.
- Exemplos e o passo a passo para escrever: [`03_conhecimento/copy/03-titulos-e-ganchos/primeira-frase-e-titulo.md`](../../copy/03-titulos-e-ganchos/primeira-frase-e-titulo.md);
  anatomia sobrancelha–título–deck: [`03_conhecimento/copy/02-estruturas-e-formulas/anatomia-da-landing.md`](../../copy/02-estruturas-e-formulas/anatomia-da-landing.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [lightcopy-2023](../../copy/08-por-fonte/lightcopy-2023.md) · [tyson4d-mega-curso](../../copy/08-por-fonte/tyson4d-mega-curso.md).

## Tokens e componentes
- Tipografia de display e a escala de títulos vêm do [conceito 05](05-tipografia.md) e do sistema de design; o
  título é o ponto focal ([08](08-enfase-e-ponto-focal.md)).
- Peças do repositório e para quê:
  - `04_recursos/starter_kit/vanilla` e `04_recursos/starter_kit/nextjs`: herói com `h1` em texto (LCP sem esperar JS);
  - `04_recursos/ferramentas/capturar-telas.mjs`: captura da primeira dobra a 1440 e 375 para o teste dos 5 segundos;
  - [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina): regras de texto de interface (títulos, rótulos);
  - [tópico 28](../../topicos/28-receita-nova-landing-page.md) passo 0–1 (briefing com CTA único e esqueleto de
    seções) e [tópico 20](../../topicos/20-seo-metadata-jsonld-sitemap.md) (title, description, JSON-LD);
  - `03_conhecimento/copy/ferramentas/revisar-copy.mjs`: conta palavras da primeira frase e caracteres do assunto.

## Piso técnico
- Título em HTML do servidor (nada de título montado por JS); LCP do herói em texto ou imagem sem `lazy`.
- Um `h1`; hierarquia de títulos sem saltos; idioma da página declarado (`lang`).
- Título não depende de vídeo em autoplay nem de animação para aparecer (doc 31 R02: LCP de ~8 s com vídeo).

## Evidência de mercado
- [LIDO 2026-10-24: doc 31 R02, R03, legenda automática] monday.com e ClickUp: título de visão, imagem que explica, quatro
  descrições diferentes nos metadados, LCP de 8 s e 13 s no celular.
- [OBSERVADO 2026-10-24: tópico 36 passo 8] Landing de campanha que funciona: um objetivo, uma ação, perguntas respondidas antes
  do botão.

## Como medir
1. **Teste dos 5 segundos:** capture a primeira dobra (`node 04_recursos/ferramentas/capturar-telas.mjs`), mostre por 5 s a 5
   pessoas do público, pergunte "o que isso faz? para quem? o que você clicaria?". Limiar: ≥ 4 de 5 acertam o trabalho.
2. **Frase-âncora:** `view-source` → compare `h1`, `<title>`, `meta[name=description]`, JSON-LD `description` e
   `/llms.txt`. Limiar: mesmo sentido nas 5 (diferença só de tamanho).
3. **Peças curtas:** `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs texto.md` → primeira frase ≤ 14 palavras, assunto ≤ 40
   caracteres.
4. Em produção, com tráfego: taxa de rejeição da landing e cliques na ação principal antes × depois (conceito 61).

## Treino
1. Pegue 5 landings de SaaS e reescreva o `h1` de cada uma em ≤ 12 palavras dizendo o trabalho. Entrega: tabela antes ×
   depois + resultado do teste dos 5 segundos com 3 pessoas.
2. Escreva sobrancelha, título e deck para um produto inventado; troque o deck três vezes, cada vez tirando um medo
   diferente. Entrega: 3 versões e qual medo cada uma tira.
3. Audite a frase-âncora de um site público (5 lugares). Entrega: as 5 frases e a frase única proposta.

## Tensões e erros comuns
- **Curiosidade × clareza:** a LightCopy e o Tyson ensinam ganchos curiosos para anúncio e e-mail; em página de
  produto, a pessoa já clicou e quer a resposta. Curiosidade no canal, clareza no destino (ver
  [60](60-coerencia-de-destino.md)).
- Título "criativo" que serve a qualquer empresa; trocar o título no celular; título que só a imagem explica.
- Prometer número ("+300% de vendas") no título sem prova logo abaixo: vira cara de spam (ver
  [50](50-especificidade.md) e [57](57-prova-e-confianca.md)).

## Onde aplicar
- **Landing e campanha:** título = trabalho + resultado; deck tira o medo.
- **Loja:** nome do produto claro; o benefício vem no subtítulo e na seção de compra.
- **SaaS/painel:** título de tela diz a tarefa ("Notas a emitir"), não o módulo ("Fiscal").
- **App:** título curto da tela; primeira tela de uso diz o próximo passo.
- **E-mail:** assunto ≤ 40 caracteres, coerente com o corpo.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [28](../../topicos/28-receita-nova-landing-page.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [20](../../topicos/20-seo-metadata-jsonld-sitemap.md)
- **Docs:** [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Ferramentas:** [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Especificidade: número, data, custo](50-especificidade.md) · [Ordem do argumento](55-ordem-do-argumento.md) · [Coerência de destino](60-coerencia-de-destino.md) · [Chamada para ação](56-chamada-para-acao.md) · [Hierarquia](14-hierarquia.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md)
- **Quem aponta para cá:** [Hierarquia](14-hierarquia.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Especificidade: número, data, custo](50-especificidade.md) · [Ordem do argumento](55-ordem-do-argumento.md) · [Chamada para ação](56-chamada-para-acao.md) · [Coerência de destino](60-coerencia-de-destino.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md)
<!-- ligacoes:fim -->
