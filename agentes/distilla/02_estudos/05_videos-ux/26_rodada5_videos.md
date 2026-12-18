# 26 — Rodada 5: vídeos de conversão, e-commerce e landing pages

> Estudo de 2026-10-23. É a quarta rodada de vídeos, depois dos docs [18](18_videos_ux_estudados.md) (30),
> [21](21_mais_videos_ux_estudados.md) (20) e [24](24_mais_videos_ux_estudados_r3.md) (21). Nenhum dos 71 vídeos de
> `04_recursos/links/videos-ux.md` se repete, conferido por ID (grep nos `.md` da base, fora de `05_terceiros/repos_ref/`).
>
> Foco da rodada 5 (`PLANO_DE_RODADAS.md`): checkout sem atrito, página de produto (PDP), landing page que converte,
> copywriting de CTA e de erro, prova social, formulário curto × longo, preço e planos, testes A/B na prática, mobile
> commerce, confiança e segurança percebida.
>
> **Método.** As legendas do YouTube **continuam bloqueadas** nesta rede: o único pedido (`youtube-transcript-api` 1.2.4)
> voltou `IpBlocked` e não insisti. Segui o plano B do METODO §7: metadados, descrição e capítulos via `yt-dlp`
> 2026.8.19 (fixado com ≥ 2 semanas; a 2026.10.21 tinha 2 dias), mais a **transcrição oficial** ou o **texto-base
> oficial** do mesmo autor ou instituição. Tudo baixado ficou no scratchpad, lido com `python -I`, e foi apagado no fim.
>
> Marcas:
> - **[TRANSCRIÇÃO OFICIAL]**: lida inteira (developer.apple.com);
> - **[SEM TRANSCRIÇÃO: texto-base]**: artigo, post ou página oficial do mesmo autor ou instituição, mais capítulos e descrição;
> - **[SEM TRANSCRIÇÃO: descrição]**: só a descrição detalhada e os capítulos, sem texto-base público acessível;
> - **[LIDO]**: lido no código ou na doc; **[NÃO CONFIRMADO]**: dito na fonte e não verificado; **[INFERÊNCIA]**: conclusão minha.

| | |
|---|---|
| Vídeos | **20**: 19 de 2025–2026; 1 de 2024-12 (C04, cartão de crédito), mantido por ser o único sobre erro de pagamento com texto-base claro |
| Fontes | 2 transcrições oficiais (Apple) · 14 com texto-base oficial · 4 só com a descrição detalhada |
| Canais | Baymard 12 · NN/g 3 · Apple Developer 2 · Android Developers (Google I/O 2026) 1 · CXL (Andy Crestodina) 1 · Boagworld (Paul Boag) 1 |
| Produto real | Estudo de caso num produto real (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3). |

---

## 0. Resumo em uma tabela

| Nº | Vídeo | Canal / quem fala | Publicado | Duração | Tema | Fonte |
|---|---|---|---|---|---|---|
| C01 | The Right Way to Design Guest Checkout for Mobile and Desktop | Baymard Institute | 2025-02-04 | 4:18 | checkout sem conta | texto-base Baymard |
| C02 | Billing Address Entry: How to Fix a Common Checkout Pain Point | Baymard Institute | 2025-01-30 | 4:11 | formulário curto | texto-base Baymard |
| C03 | Why Users Abandon Checkouts Over Personal Data Requests and How to Fix It | Baymard Institute | 2025-01-27 | 3:12 | dado pessoal, confiança | texto-base Baymard |
| C04 | How to instantly catch credit card errors during checkout | Baymard Institute | 2024-12-16 | 2:53 | erro de pagamento | texto-base Baymard |
| C05 | 15 UX Best Practices for Creating User-Friendly E-Commerce Product Pages | Baymard (Christian Holst) | 2025-01-13 | 12:31 | PDP | texto-base Baymard |
| C06 | Use Both "Bullet Lists" and "Blocks of Text" for Product Descriptions | Baymard Institute | 2026-01-21 | 4:20 | PDP, texto | descrição |
| C07 | Can Users Actually See Your Products? The Case for Better Product Images | Baymard Institute | 2025-03-21 | 2:53 | PDP, imagem | texto-base Baymard |
| C08 | Place "Free Shipping" Information In or Near the "Buy" Section | Baymard Institute | 2025-09-16 | 3:05 | PDP, custo total | texto-base Baymard |
| C09 | Provide a Ratings Distribution Chart at the Top of the Review Section | Baymard Institute | 2026-01-05 | 3:07 | prova social | texto-base Baymard |
| C10 | Implement Ratings Distribution Chart "Stars" as Filters | Baymard Institute | 2026-01-26 | 2:30 | prova social | texto-base Baymard |
| C11 | Respond to Negative User Reviews | Baymard Institute | 2026-01-12 | 4:14 | prova social | texto-base Baymard |
| C12 | Destination Pages vs. Transition Pages | NNgroup (Huei-Hsin Wang) | 2025-01-22 | 4:33 | landing page | descrição |
| C13 | 5 Design Principles in Context: Stripe | NNgroup | 2026-10-19 | 4:25 | landing page, hierarquia | texto-base NN/g |
| C14 | Fix Landing Page Conversion Gaps with AI | CXL (Andy Crestodina) | 2025-03-04 | 11:12 | landing page, IA | descrição |
| C15 | A/B Testing: A Complete Guide (prévia de curso) | NNgroup (Deborah O'Malley) | 2026-07-29 | 4:17 | testes A/B | página oficial do curso |
| C16 | WWDC25: What's new in StoreKit and In-App Purchase | Apple Developer | 2025-06-09 | 20:09 | planos e ofertas | **transcrição oficial** |
| C17 | WWDC25: What's new in Apple Pay | Apple Developer | 2025-06-09 | 20:58 | pagamento no celular | **transcrição oficial** |
| C18 | The latest from Google Pay and Google Wallet (Google I/O 2026) | Android Developers | 2026-05-21 | 18:44 | pagamento no celular | post oficial do Google |
| C19 | Always Have Direct Links to "Return Policy" and "Shipping Info" in the Footer | Baymard Institute | 2025-06-24 | 3:21 | confiança | texto-base Baymard |
| C20 | Why Your UX Needs a Trust Audit (Boagworld) | Boagworld (Paul Boag) | 2025-08-19 | 58:51 | confiança | descrição (notas do episódio) |

---

## 1. Fichas por vídeo

### 1.1 Checkout sem atrito e formulário curto

#### C01 — The Right Way to Design Guest Checkout for Mobile and Desktop
Baymard Institute · 2025-02-04 · 4:18 · <https://www.youtube.com/watch?v=8ZsOd5VVz4g> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/make-guest-checkout-prominent, Edward Scott, 2023-01-17)

1. Comprar sem conta é o que evita boa parte dos abandonos. Segundo a descrição, 25% dos compradores dos EUA largaram um carrinho no último trimestre por causa de conta obrigatória [NÃO CONFIRMADO].
2. Ter a opção não basta: 47% dos sites que oferecem "comprar como visitante" não a deixam como a opção mais visível. Quem não a vê age como se ela não existisse.
3. **Rótulo explícito.** As pessoas procuram a palavra "visitante" ("Guest"). Rótulos como "Continuar com seu e-mail" ou "Finalizar agora" obrigam a parar e pensar.
4. **Botão, não link.** O olho vai primeiro para campos abertos e botões fortes. Um link de texto pequeno some.
5. **No topo,** acima de "Entrar" e "Criar conta". No celular, se a opção ficar abaixo do teclado aberto ou fora da primeira tela, muita gente não rola e desiste.
6. **Escolha antes do e-mail.** Pedir o e-mail primeiro e só depois revelar "visitante ou entrar" assustou parte dos participantes, que acharam que estavam criando uma conta.
7. A etapa de conta deve ter só duas saídas: visitante e entrar. Criar conta fica para a confirmação do pedido.

Citação: "it's as bad as if it wasn't offered at all" (Baymard)

#### C02 — Billing Address Entry: How to Fix a Common Checkout Pain Point
Baymard Institute · 2025-01-30 · 4:11 · <https://www.youtube.com/watch?v=azRnpRNjDpM> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/set-billing-equal-to-shipping, Edward Scott, 2023-01-10)

1. Na maioria das lojas B2C, o endereço de cobrança é o mesmo da entrega. Pedir de novo é trabalho repetido.
2. Duas falhas: não haver a opção "igual ao de entrega" e haver a opção, mas desmarcada.
3. **Padrão certo:** caixa "Igual ao endereço de entrega" já marcada e os campos de cobrança **escondidos**. Isso tira de 30% a 40% dos campos do checkout, segundo a busca de apoio [NÃO CONFIRMADO].
4. Copiar o endereço para campos visíveis não resolve: o formulário parece longo e quem precisa mudar tem de apagar campo por campo.
5. Mostre um resumo do endereço já digitado ao lado da caixa, para a pessoa conferir sem voltar.
6. **Exceções:** lojas de presente, B2B e retirada na loja, onde a maioria tem endereços diferentes.
7. No celular o problema pesa mais: digitar é difícil e a visão geral é menor. Na base da Baymard, 16% dos sites móveis têm falha grave nisso.

#### C03 — Why Users Abandon Checkouts Over Personal Data Requests and How to Fix It
Baymard Institute · 2025-01-27 · 3:12 · <https://www.youtube.com/watch?v=VIv0ttaekHA> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/explain-phone-number-field, atualizado em 2025-07-29)

1. Pedir dado que parece desnecessário quebra a confiança. O telefone é o caso clássico: as pessoas esperam falar por e-mail e temem ligações de venda.
2. No estudo quantitativo (1.026 compradores), 14% dizem que **nunca** dariam o telefone a uma loja; 27% resistem a dar a data de nascimento.
3. Quando o campo é obrigatório e sem motivo, parte das pessoas inventa um número. Isso estraga o dado e pode causar erro de validação do cartão difícil de resolver.
4. **Correção:** uma frase curta, ao lado do campo, dizendo para que serve: "Para validar o pagamento", "Caso precisemos falar sobre o pedido". Explicação longa vai num tooltip, com área de toque generosa.
5. Se não for indispensável, deixe o campo **opcional** e diga isso. Ou tire o campo.
6. Ainda assim, 39% dos sites da base pedem telefone sem explicar.
7. A mesma regra vale para qualquer dado pessoal: data de nascimento, gênero, documento.

#### C04 — How to instantly catch credit card errors during checkout
Baymard Institute · 2024-12-16 · 2:53 · <https://www.youtube.com/watch?v=08WY7y678LI> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/credit-card-form-ux-llbean, 2020-06-30; a descrição remete à coleção de checkout)

1. Os 3 a 5 campos do cartão são os mais propensos a erro do checkout, e quem erra ali se recupera menos que em qualquer outro campo.
2. **Validação de Luhn:** uma conta local (módulo 10) que diz se o número é plausível, sem consultar o banco. Avisa o erro de digitação na hora. 53% dos sites não fazem.
3. Sem ela, a pessoa recebe "pagamento recusado", acha que o cartão foi bloqueado ou é fraude, e vai embora por causa de um dígito trocado.
4. **Espaços automáticos** em grupos de 4 (AMEX em 4-6-5) facilitam conferir o número. 51% não fazem.
5. **Segurança percebida:** a área do cartão deve **parecer** mais protegida que o resto (borda, fundo, selo perto), mesmo que tecnicamente tudo esteja cifrado. A preocupação aparece só na hora do cartão, não no endereço.
6. Ícones de bandeira enganam: 61% tentaram clicar neles. Detecte a bandeira pelo número e deixe os ícones discretos, à direita do campo.
7. Campos na mesma ordem do cartão físico.

Citação: "by far the most complex and error-prone input during checkout" (Baymard)

### 1.2 Página de produto (PDP)

#### C05 — 15 UX Best Practices for Creating User-Friendly E-Commerce Product Pages
Baymard Institute (Christian Holst) · 2025-01-13 · 12:31 · <https://www.youtube.com/watch?v=vv74GmBXxHE> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/current-state-ecommerce-product-page-ux, atualizado em 2026-03-18)
- Capítulos: abas horizontais · imagens em escala · seção de compra · custo do frete · ficha técnica · avaliações.

1. Quase todo mundo passa pela PDP antes de decidir. Só 48% dos sites desktop e 38% dos móveis têm PDP "decente" ou melhor.
2. O abandono costuma vir da soma de problemas médios, não de um grave.
3. **Abas horizontais** são o pior layout de PDP (capítulo do vídeo). O conteúdo fica escondido e é pulado [NÃO CONFIRMADO: só no vídeo e na descrição].
4. **Imagem em escala** (produto ao lado de uma mão ou objeto conhecido) e **com modelo humano** para o que se veste. 42% tentam deduzir o tamanho pelas fotos.
5. **Tamanho em botões,** não em lista suspensa: a lista esconde o que não está disponível. 57% erram.
6. **Custo total perto do botão de compra** (frete mais barato ou estimativa). Sem isso, a surpresa vem no checkout.
7. **Preço por unidade** quando o mesmo produto vem em quantidades diferentes.
8. **Política de devolução** com link ou resumo na própria PDP: 60% procuram ali.
9. "Salvar" e lista de desejos funcionando **sem conta**.
10. **Avaliações:** responder às negativas e permitir navegar por todas as fotos enviadas por clientes.

#### C06 — Use Both "Bullet Lists" and "Blocks of Text" for Product Descriptions
Baymard Institute · 2026-01-21 · 4:20 · <https://www.youtube.com/watch?v=Fa8HB3mXotA> · **[SEM TRANSCRIÇÃO: descrição]** (diretriz #843, paga; nenhum artigo aberto encontrado)

1. A descrição é decisiva, mas o formato desequilibrado afasta: só tópicos fica técnico demais; só parágrafos fica denso demais.
2. **Só tópicos:** a pessoa encontra termos sem contexto e fica sem saber por que aquilo importa.
3. **Só texto:** detalhes vitais se perdem no meio do bloco e são pulados.
4. **Os dois juntos** atendem quem escaneia fatos e quem lê para entender.
5. Três detalhes de implementação, segundo a descrição: separação visual entre os dois, redundância de informação e posição na tela [NÃO CONFIRMADO: o conteúdo de cada um só está no vídeo].
6. Exemplos testados: Crutchfield, Patagonia, B&H e Ulta.

#### C07 — Can Users Actually See Your Products? The Case for Better Product Images
Baymard Institute · 2025-03-21 · 2:53 · <https://www.youtube.com/watch?v=vSmoZm4fK_g> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/ensure-sufficient-image-resolution-and-zoom, 2020-04-02)

1. A primeira ação de 56% das pessoas numa PDP é explorar as imagens.
2. Imagem de baixa qualidade é quase pior que nenhuma: a miniatura promete, a ampliação decepciona. A decepção passa do produto para a loja inteira.
3. 25% dos sites têm imagens insuficientes para avaliar o produto (14% por resolução, 11% por zoom).
4. Zoom é convenção: 93% dos sites desktop têm. O problema é o zoom que não chega ao detalhe (o FPS de um protetor solar, a textura de um tecido).
5. **No celular:** use a imagem leve na página, mas busque a versão de alta resolução **quando a pessoa começar a ampliar**.
6. Imagens com **destaques de recurso** (material, etiqueta, detalhe) ajudam.
7. Se o catálogo for grande demais, priorize os mais vendidos e meça o retorno com teste A/B.

#### C08 — Place "Free Shipping" Information In or Near the "Buy" Section
Baymard Institute · 2025-09-16 · 3:05 · <https://www.youtube.com/watch?v=_q50nVix2Po> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/avoid-banners-only-free-shipping, 2017; vídeo com dados de 2025)

1. 64% pensam no frete já na PDP, e 55% abandonaram pedidos no último trimestre por custos extras altos demais.
2. **Cegueira de banner:** até 27% não veem o frete grátis quando ele está só num banner ou no topo do site. No celular, a chance de não ver é 4 vezes maior, segundo a descrição.
3. **Repita a informação perto da seção de compra,** a área do "Adicionar ao carrinho". Isso também diz que **este** produto se qualifica.
4. **Perto, não dentro:** a seção de compra já tende a ficar inchada (garantia estendida, upgrade, lista de desejos).
5. Condições ("acima de R$ 200") escritas por extenso ao lado, não num asterisco ou "ver detalhes" que ninguém lê.
6. Nada de frete grátis anunciado e frete cobrado depois. Atualize a mensagem conforme o carrinho.

### 1.3 Prova social

#### C09 — Provide a Ratings Distribution Chart at the Top of the Review Section
Baymard Institute · 2026-01-05 · 3:07 · <https://www.youtube.com/watch?v=eggmFPqECis> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/user-ratings-distribution-summary, atualizado em 2025)

1. 95% das pessoas usam avaliações para conhecer o produto. A informação quantitativa pesa tanto quanto o texto.
2. Sem um gráfico de distribuição, a primeira página de avaliações decide a impressão. Só elogios fazem suspeitar de avaliações falsas; algumas negativas no topo afundam um produto bom.
3. "4,5 estrelas em 242 avaliações" **não substitui** a distribuição: a mesma média esconde formas muito diferentes.
4. **Gráfico de barras,** não só texto, no topo da seção. 43% dos 60 maiores sites não têm.
5. **Poucas avaliações:** com 5 ou menos, esconda o gráfico, porque ele dá peso estatístico ao que não tem.
6. Muitos procuram as negativas para "achar a sujeira" do produto.

Citação: "the ratings distribution UI was the most utilized feature of the reviews section" (Baymard)

#### C10 — Implement Ratings Distribution Chart "Stars" as Filters
Baymard Institute · 2026-01-26 · 2:30 · <https://www.youtube.com/watch?v=bNyE9z0jf_Y> · **[SEM TRANSCRIÇÃO: texto-base]** (mesmo artigo do C09, seção "5 crucial design details")

1. Quase todos esperam que as barras do gráfico sejam clicáveis: 90% de quem queria avaliações de uma nota tentou clicar nas barras.
2. Cerca de metade procura ativamente as avaliações de 1 estrela; o filtro é a ferramenta principal para isso.
3. Filtro escondido num menu à parte gera atrito. Num site testado, com o filtro recolhido, só 11% filtraram.
4. **Filtro exclusivo,** como botão de opção: ninguém combinou notas nos testes, e desmarcar uma para ver outra irritou.
5. **No celular:** barras com área de toque e espaço suficientes para evitar toque errado.
6. Deixe claro que a barra é clicável (destaque no hover e no foco).

#### C11 — Respond to Negative User Reviews
Baymard Institute · 2026-01-12 · 4:14 · <https://www.youtube.com/watch?v=ElqcjYbh1G8> · **[SEM TRANSCRIÇÃO: texto-base]** (seção 9 do artigo do C05 e artigo do C09)

1. 53% procuram avaliações negativas antes de comprar. 87% dos sites não respondem a nenhuma (Baymard, 2019-08-06, [LIDO 2026-10-28]; a descrição do vídeo dizia 52% e 89%).
2. Negativa sem resposta faz duvidar do produto e, em loja de marca única, do atendimento inteiro.
3. **Apagar ou esconder** avaliação ruim parece censura e faz mais estrago que a própria avaliação.
4. Uma resposta cuidadosa **aumenta** a confiança: "eles se importam".
5. **Como responder:** repita o problema com as palavras da pessoa, diga o que foi feito ou o que muda no produto e ofereça um caminho de suporte.
6. A resposta da loja precisa ser visualmente distinta (recuo, fundo) para ser notada.

### 1.4 Landing page

#### C12 — Destination Pages vs. Transition Pages
NNgroup (Huei-Hsin Wang) · 2025-01-22 · 4:33 · <https://www.youtube.com/watch?v=1Ukumi8K458> · **[SEM TRANSCRIÇÃO: descrição]** (a página do vídeo em nngroup.com/videos tem só o resumo; nenhum artigo próprio)
- Capítulos: página de destino · página de transição · diferenças · desenho por tipo · exemplo · conclusão.

1. **Página de destino** entrega a informação que a pessoa veio buscar, com conteúdo detalhado (a PDP, o artigo, a página de preço).
2. **Página de transição** leva até os destinos, com navegação e resumos curtos (home, categoria, hub).
3. Cada tipo pede um desenho diferente: o destino prioriza profundidade; a transição, o cheiro de informação dos links.
4. A prioridade do conteúdo vem do objetivo da pessoa naquela página.
5. [INFERÊNCIA] Uma landing page de campanha é um destino: quem chega por um anúncio ou link não quer navegar, quer a resposta e a ação. Menu e links que levam para fora competem com a conversão.

#### C13 — 5 Design Principles in Context: Stripe
NNgroup · 2026-10-19 · 4:25 · <https://www.youtube.com/watch?v=qooOXNmdCH4> · **[SEM TRANSCRIÇÃO: texto-base]** (nngroup.com/articles/principles-visual-design, revisado em 2026-09-01)

1. O vídeo percorre o site do Stripe Connect aplicando escala, hierarquia visual, equilíbrio, contraste e Gestalt. O que é dito sobre o Stripe em si só está no vídeo [NÃO CONFIRMADO].
2. **Escala:** o mais importante é maior. Use poucos tamanhos (até 3) para criar variedade e ordem.
3. **Hierarquia:** guie o olho na ordem de importância, com 2 a 3 tamanhos de fonte, cor forte só no que importa e espaço.
4. **Equilíbrio:** peso visual distribuído em torno de um eixo. Simetria acalma; assimetria dá energia.
5. **Contraste:** diferença visível entre o que tem função diferente. Cuidado ao baixar o contraste de texto para "rebaixar" algo: isso derruba a leitura.
6. **Gestalt, proximidade:** o rótulo perto do seu campo. Espaço mal distribuído confunde a qual campo um rótulo pertence.
7. Esses princípios aumentam a usabilidade, a emoção positiva (efeito estética-usabilidade) e a confiança na marca.

Citação: "A visually pleasing design generally uses no more than 3 different sizes." (NN/g)

#### C14 — Fix Landing Page Conversion Gaps with AI
CXL (Andy Crestodina, Orbit Media) · 2025-03-04 · 11:12 · <https://www.youtube.com/watch?v=NDJN8A5E75g> · **[SEM TRANSCRIÇÃO: descrição]** (orbitmedia.com e marketingprofs.com responderam 403; a busca de apoio só achou resumos de terceiros)
- Capítulos: não use IA para eficiência · defina o ICP · auditoria da página com IA · ache as lacunas com IA.

1. Usar IA só para ganhar minutos é perder o ponto. O valor está em achar **onde** a página perde conversão.
2. **Primeiro, o perfil de cliente ideal (ICP):** quem é, o que quer, o que teme, como decide.
3. **Auditoria da página contra esse perfil:** a página responde às perguntas dessa pessoa, trata as objeções e traz provas?
4. **Lacunas:** o que falta (resposta, objeção, evidência) e o que está vago (subtítulos genéricos, "nossa tecnologia").
5. O momento crítico é quando o visitante vira lead (ou não). É ali que a análise rende mais.
6. Segundo resumos de terceiros, o autor estima a persona gerada por IA em "80% certa" e manda corrigir com o que a equipe sabe; e diz que a IA serve para ideias, não para escrever o texto final [NÃO CONFIRMADO].

### 1.5 Testes A/B na prática

#### C15 — A/B Testing: A Complete Guide (prévia de curso)
NNgroup (Deborah O'Malley, GuessTheTest) · 2026-07-29 · 4:17 · <https://www.youtube.com/watch?v=AJDAUaq0j_k> · **[SEM TRANSCRIÇÃO: texto-base]** (página oficial do curso, nngroup.com/contents/self-paced-courses/ab-testing-a-complete-guide: ementa, objetivos e público)

1. Muita equipe roda teste A/B, pouca roda teste confiável. Os vilões: hipótese vaga, amostra errada, espiar o resultado antes da hora e ler o resultado errado.
2. **Quando não usar A/B:** pouco tráfego, mais de duas variáveis ao mesmo tempo, público mal definido, sem resultado mensurável, pesquisa de longo prazo, ou ainda em protótipo. A pergunta "por quê?" pede outro método.
3. **Onde achar ideias:** analytics, mapas de calor e pesquisa qualitativa. Os métodos de priorização PIE, ICE e RICE são tratados como problemáticos.
4. **Hipótese:** o que muda, para quem e qual resultado se espera, com um KPI definido antes.
5. **Amostra e duração** calculadas antes, e **não espiar:** parar quando "parece ganhar" infla falsos positivos.
6. **Três resultados possíveis:** ganhou, perdeu ou inconclusivo. Cada um tem o que fazer; "perder" também ensina.
7. Desconfie de resultado bom demais (lei de Twyman, maldição do vencedor) e confira o **SRM** (divisão de tráfego diferente da planejada).
8. O curso indica o método para equipes com **10 mil ou mais usuários por mês**.

### 1.6 Preço e planos

#### C16 — WWDC25: What's new in StoreKit and In-App Purchase
Apple Developer · 2025-06-09 · 20:09 · <https://www.youtube.com/watch?v=LtWMxxL4nsw> · **[TRANSCRIÇÃO OFICIAL]** (developer.apple.com/videos/play/wwdc2025/241, 3.342 palavras)
- Capítulos: introdução · novos recursos · pedidos de compra assinados · merchandising de assinaturas.

1. A maior parte da sessão é API (novos campos de transação, assinatura JWS). O que interessa à UX é a **apresentação dos planos**.
2. **Mostre o plano certo para quem está vendo.** A nova `SubscriptionOfferView` escolhe o plano pela relação com o plano atual: upgrade (um nível acima), downgrade, crossgrade (mesmo nível, melhor valor), atual ou todos.
3. **Quem não assina** vê o plano de entrada; **quem já assina** vê o nível acima. A decisão parte do status da pessoa, lido antes de desenhar a tela.
4. **Retenção:** quem desligou a renovação pode ver um plano mais barato antes de o ciclo acabar; quem está para expirar, um desconto.
5. **Recuperação:** se a assinatura expirou porque a pessoa não aceitou um aumento de preço, é o momento de uma oferta de retorno.
6. Por padrão, a vista do plano atual não tem ação, a não ser que haja oferta disponível: nada de botão sem propósito.
7. Códigos de oferta agora valem para compras avulsas, além de assinaturas.

#### C17 — WWDC25: What's new in Apple Pay
Apple Developer · 2025-06-09 · 20:58 · <https://www.youtube.com/watch?v=PrqyX42sgno> · **[TRANSCRIÇÃO OFICIAL]** (developer.apple.com/videos/play/wwdc2025/201, 3.798 palavras)
- Capítulos: experiência de pagamento · rastreio de pedidos · FinanceKit.

1. **Botão dinâmico:** o botão do Apple Pay pode mostrar a arte do cartão padrão da pessoa. Ver o próprio cartão antes de tocar reduz a dúvida sobre "com o quê vou pagar" [INFERÊNCIA].
2. **Diga antes o que é aceito.** Informar o código de categoria do comerciante e as bandeiras aceitas permite que o sistema marque o cartão que não serve **antes** do pagamento falhar.
3. **Privacidade:** o app não acessa a arte nem os dados do cartão.
4. **Pagamentos pré-autorizados** (assinaturas, recorrências) ganham uma tela única na Carteira, com aviso antes da próxima cobrança.
5. **Identidade verificada:** logo, nome e descrição do comerciante registrados e conferidos pela Apple. A pessoa reconhece quem cobra; o nome cru da rede de cartão não diz nada.
6. **Rastreio automático de pedidos** a partir do e-mail. Para funcionar: nome da loja no corpo, **número do pedido em todo e-mail** e código de rastreio para ligar os e-mails da transportadora.
7. Teste o próprio fluxo com um e-mail de teste e confira o que aparece.

Citação: "card art and card details are inaccessible to apps that use Apple Pay" (Apple)

#### C18 — The latest from Google Pay and Google Wallet (Google I/O 2026)
Android Developers (Edson Yanaga, Kushagra Patel, Gokmen Goksel) · 2026-05-21 · 18:44 · <https://www.youtube.com/watch?v=prVc7FamKsU> · **[SEM TRANSCRIÇÃO: texto-base]** (developers.googleblog.com/en/the-latest-updates-to-google-pay, Dominik Mengelt e Kushagra Patel, 2026-05-27)
- Capítulos: protocolo de comércio universal · servidor MCP · checkout expresso no Android · ciclo de vida da transação · custo do pagamento · autenticação entre aparelhos · identidade na Wallet.

1. **Comércio por agentes:** o backend do Google Pay passa a valer para o Universal Commerce Protocol (UCP), em que um agente de IA compra pela pessoa.
2. **Servidor MCP do Google Pay e Wallet** (prévia pública) para agentes que ajudam na integração.
3. **Checkout expresso:** os callbacks de pagamento e de mudança de dados chegam ao Android. O botão do Google Pay pode subir para a PDP ou o carrinho, com frete e total atualizados dentro da própria folha de pagamento.
4. **Tipo de cartão** (crédito, débito, pré-pago) vem na resposta e permite desconto ou sobretaxa já na confirmação.
5. **Recorrência sem susto:** aviso quando a credencial muda, para pedir a atualização **antes** da próxima cobrança.
6. **Autenticação entre aparelhos:** no desktop, a confirmação vai para o celular (notificação ou QR) e é aprovada com biometria ou PIN, no lugar de SMS e redirecionamentos.
7. Identidade digital na Wallet ampliada e recibos digitais.

Citação: "a true 1-click Express checkout experience" (Google)

### 1.7 Confiança e segurança percebida

#### C19 — Always Have Direct Links to "Return Policy" and "Shipping Info" in the Footer
Baymard Institute · 2025-06-24 · 3:21 · <https://www.youtube.com/watch?v=B6LxFDAEwQk> · **[SEM TRANSCRIÇÃO: texto-base]** (baymard.com/blog/footer-needs-return-shipping-links, 2019, atualizado em 2025)

1. Devolução e frete estão entre os maiores motivos de abandono: 13% largaram carrinhos só por causa da política de devolução.
2. Um subgrupo vai **direto ao rodapé** procurar essas informações, em todos os testes desde 2012, no desktop e no celular.
3. Ter a informação na PDP (57% têm) não basta para esse grupo. E um link "Ajuda" ou "FAQ" no rodapé obriga a mais uma busca.
4. 20% dos sites não têm links diretos no rodapé.
5. **Palavras que as pessoas procuram:** "Devolução" e "Frete". Nada de "Não gostou? Mande de volta". Houve quem usasse o "localizar na página" do navegador.
6. Distinga "Política de devolução" (ler) de "Devolver um item" (agir).

#### C20 — Why Your UX Needs a Trust Audit (Boagworld)
Boagworld (Paul Boag) · 2025-08-19 · 58:51 · <https://www.youtube.com/watch?v=xYVap36QS2M> · **[SEM TRANSCRIÇÃO: descrição]** (a descrição traz as notas completas do episódio; complemento lido: nngroup.com/articles/commitment-levels, indicado no episódio)

1. Confiança deixou de ser automática. Golpes, vazamentos e conteúdo gerado por IA deixaram as pessoas desconfiadas, até de marcas grandes.
2. **Detalhes pequenos acendem o alerta:** página de pagamento sem a marca de costume, texto estranho, fluxo torto.
3. "Só restam 3" parece manipulação quando a confiança ainda não existe.
4. **Fale como gente:** "você" e "nós", não "o cliente" e "a empresa". Sem jargão de marketing. Fotos que mostrem pessoas como quem usa.
5. **Auditoria de confiança:** procure os pontos de quebra. Traga o jurídico cedo, para o texto legal não estragar o tom no fim. Pergunte no teste: "você se sentiria à vontade para dar seus dados aqui?".
6. **Prova social autêntica:** depoimento com fonte, avaliação de terceiros, vídeo simples sem produção.
7. **Suporte humano visível** é um dos sinais mais fortes.
8. **Pirâmide de confiança da NN/g** (o texto indicado): relevância, preferência, dado pessoal, dado sensível ou financeiro, relação contínua. Não peça um nível antes de ganhar os de baixo.

Citação: "Prioritize clarity over cleverness." (Boagworld)

---

## 2. Síntese por tema

### 2.1 Checkout sem atrito e formulário curto
- **O caminho sem conta é o mais visível:** palavra "visitante", botão e topo da etapa (C01). Isso continua o doc 18 V05 (sem botão "Aplicar").
- **Não peça o que já sabe:** cobrança igual à entrega, já marcada e com os campos escondidos (C02). [INFERÊNCIA] A regra geral é tratar o caso da maioria como padrão e deixar a exceção a um clique.
- **Todo dado pessoal diz para que serve,** ao lado do campo, ou fica opcional, ou sai (C03).
- **Formulário curto não é só contar campos:** campos escondidos, padrões certos e menos dúvida contam mais (C01, C02, C03).

### 2.2 Erro e segurança no pagamento
- **Pegue o erro de digitação antes do envio** (Luhn, espaços automáticos), porque o erro do processador parece recusa e faz desistir (C04). Isso confirma o doc 24 Y09 (mensagem pela sub-regra).
- **Segurança precisa ser vista** onde o dado sensível é pedido: borda, fundo e selo junto dos campos (C04).
- **Diga antes o que é aceito,** para o pagamento não falhar depois (C17).

### 2.3 Página de produto e custo total
- **Imagem que responde:** em escala, com modelo, zoom de verdade e alta resolução só quando ampliar (C05, C07).
- **Texto em dois formatos:** tópicos para escanear e parágrafo para entender (C06). Isso confirma o doc 24 Y03 (texto longo com resumo).
- **Custo total e devolução perto do botão de compra,** com a condição por extenso e sem contradição depois (C05, C08, C19).

### 2.4 Prova social
- **Distribuição antes da média,** clicável como filtro exclusivo, escondida quando há poucas avaliações (C09, C10).
- **Negativa respondida vale mais que negativa escondida** (C11, C20).
- **Prova autêntica e com fonte** (C20). [INFERÊNCIA] Inventar ou selecionar só elogios produz o efeito contrário, o da avaliação "falsa" (C09).

### 2.5 Landing page
- **A landing de campanha é uma página de destino:** responde e leva à ação, sem desviar para navegação (C12).
- **Hierarquia com poucos tamanhos,** contraste só onde há função diferente e rótulos perto dos campos (C13).
- **Audite a página contra a persona:** perguntas sem resposta, objeções sem tratamento e afirmações sem prova (C14). É uma tarefa natural para o agente de otimização da base.

### 2.6 Testes A/B
- **A/B só com tráfego, hipótese e KPI antes, amostra calculada e sem espiar** (C15).
- **Pouco tráfego pede outro método:** pesquisa qualitativa, teste de usabilidade, comparação antes × depois com cautela (C15) [INFERÊNCIA].

### 2.7 Preço, planos e pagamento no celular
- **O plano mostrado depende do status de quem vê:** entrada para quem não assina, upgrade para quem assina, retenção para quem vai sair (C16).
- **Pagamento em um toque na PDP ou no carrinho,** com frete e total atualizados na folha (C18); cartão da pessoa visível no botão (C17).
- **Recorrência transparente:** aviso antes da cobrança e tela única das recorrências (C17, C18).
- **Confirmação no aparelho de confiança** no lugar de SMS (C18). Isso continua o doc 24 Y14 (passkeys).

### 2.8 Confiança
- **Confiança se constrói em degraus** (pirâmide da NN/g, C20): não pedir dado pessoal antes de mostrar valor, nem dado financeiro antes de ganhar confiança com o pessoal.
- **Quem cobra precisa ser reconhecível:** nome e logo verificados (C17), a mesma marca do início ao fim do pagamento (C20).
- **Informação de devolução e frete onde as pessoas procuram:** PDP, perto do botão e rodapé, com as palavras delas (C05, C19).
- **Suporte humano visível e linguagem de gente** (C20).

---

## 3. Checklist (complementa os docs 18 §3, 21 §4 e 24 §3)

**Checkout e formulário curto**
- [ ] O caminho sem conta é um botão, no topo, com a palavra "visitante" (ou equivalente claro) (C01).
- [ ] Nenhum dado que o sistema já tem é pedido de novo; o caso da maioria vem marcado e os campos dele escondidos (C02).
- [ ] Todo campo de dado pessoal obrigatório tem uma frase "para que serve" ao lado; o que não é indispensável diz "(opcional)" ou sai (C03).
- [ ] Criar conta fica para depois da ação principal (C01).

**Erro e pagamento**
- [ ] Números com dígito verificador são conferidos localmente antes do envio, como melhoria (C04).
- [ ] Números longos aparecem agrupados enquanto se digita (C04).
- [ ] A área de dado sensível é visualmente encapsulada, com a explicação de segurança junto (C04).
- [ ] As condições de aceite (bandeiras, tipos) aparecem antes do envio (C17).

**PDP e custo**
- [ ] Imagens em escala, com zoom real e alta resolução ao ampliar (C05, C07).
- [ ] Descrição com tópicos e parágrafo (C06).
- [ ] Custo total, frete grátis e devolução perto do botão de compra, com condição por extenso (C05, C08).

**Prova social**
- [ ] Distribuição em barras no topo das avaliações, clicável, filtro exclusivo, escondida com 5 ou menos (C09, C10).
- [ ] Toda avaliação negativa relevante tem resposta visível e distinta (C11).
- [ ] Depoimento tem nome, fonte ou link; nada inventado (C20).

**Landing page e testes**
- [ ] A landing de campanha não tem saídas que competem com a ação principal (C12).
- [ ] No máximo 3 tamanhos de destaque; contraste de texto nunca reduzido para "rebaixar" (C13).
- [ ] Antes de publicar, a página passa pela auditoria de lacunas contra a persona (C14).
- [ ] Teste A/B só com hipótese, KPI, amostra e duração escritos antes; resultado sem SRM (C15).

**Confiança**
- [ ] Links "Devolução" e "Frete" (ou equivalentes do negócio) no rodapé, com essas palavras (C19).
- [ ] A marca e o remetente são os mesmos do início ao fim, inclusive no pagamento e nos e-mails (C17, C20).
- [ ] Nenhum pedido de dado pessoal antes de a página mostrar o que oferece (C20).

---

## 4. Lições gerais para páginas de conversão e cadastros (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico. Abria com o
> inventário do que o produto já tinha, o backlog e uma leitura do código dele (rotas, linhas de arquivo, campos). O
> MANIFESTO §3 proíbe estudo "para um cliente". Ficam as recomendações com os vídeos-fonte (C01–C20), escritas para
> qualquer produto que converta em três lugares: uma página de destino com formulário curto, um cadastro em etapas e
> páginas de campanha. Antes/depois no MD de execução da frente F.

### (a) Ferramentas e rotinas

1. **Taxa de conversão por link e por página de campanha** (C15, C14). Na gestão do link de cada parceiro, mostrar ao lado dos cliques a coluna **"Leads ÷ cliques"** e, quando houver, "Vendas ÷ leads", por origem (link ou QR). É conta sobre dados que a API costuma já ter. Vira o KPI de qualquer mudança nas páginas de conversão.
2. **Política de experimento antes do primeiro A/B** (C15), um parágrafo no sistema de design. Por link individual o tráfego é baixo [INFERÊNCIA: não medido], então:
   - **A/B só no agregado** (todas as páginas de destino juntas ou uma página de produto com tráfego), usando um sistema de flags (doc 23 (b)6) para dividir;
   - hipótese, KPI, amostra e duração **escritos no MD antes** de ligar; sem espiar; conferir SRM no fim;
   - abaixo do tráfego mínimo, nada de A/B: teste de usabilidade com 5 pessoas e comparação antes × depois marcada como tal.
3. **Auditoria de lacunas de páginas de campanha com IA, contra a persona** (C14), como tarefa do agente de otimização antes de publicar: um prompt com o perfil do cliente do produto, as perguntas que ele faz, as objeções e as provas que a empresa pode mostrar. Saída: lista de lacunas e de frases vagas. A IA não escreve o texto final; a persona é revisada por quem vende [INFERÊNCIA].
4. **Auditoria de confiança das páginas de conversão** (C20), numa sessão manual: em cada passo, a pergunta "você daria seus dados aqui?", com o nível da pirâmide que a página pede e o que ela já mostrou antes.

### (b) Componentes e padrões

1. **Página de destino que converte** (C12, C03, C05, C20). Sem JS e sem mudar a API:
   - acima do formulário, **3 a 5 tópicos** do que o produto resolve e uma frase curta de contexto (C06), em vez de só o nome do produto;
   - ao lado do campo de WhatsApp, **para que serve**: por exemplo, "Um especialista responde sua dúvida por aqui." Se não houver uso indevido, dizer isso também (texto a confirmar com quem opera o canal) [NÃO CONFIRMADO];
   - **quando** o contato vem ("em até 1 dia útil", se for verdade) no formulário e na página de obrigado;
   - **sem saídas** além de Privacidade e Segurança.

   Mostrar a marca do parceiro (logo, foto) nessa página é uma decisão de marca; o argumento a favor: o parceiro é o rosto que a pessoa conhece (C17, C20).
2. **Tirar nome e telefone da URL no erro do formulário** (C03, C20). Um envio recusado que volta com `?nome=…&telefone=…` deixa o dado no histórico, nos logs e no `Referer`. Trocar por um cookie *flash* curto (HttpOnly, SameSite=Lax, alguns minutos) ou por uma Server Action que devolve os valores. É privacidade e confiança, não só estética, e vale **antes** de qualquer refatoração de erro por campo, porque é página pública.
3. **Senha só depois da confirmação do e-mail no cadastro público** (C01, C20). A etapa de senha e repetição sai do formulário público. O link de confirmação leva a "Defina sua senha". O formulário cai de 5 para 4 etapas, e ninguém cria senha para um cadastro que ainda pode ser recusado. Depende da rota de confirmação no servidor [NÃO CONFIRMADO: fluxo do servidor depende de cada produto].
4. **Tipo de parceria (ou de plano) com comparação** (C16, C13). Trocar o `<select>` sem explicação por opções de rádio (nativas, sem JS), cada uma com uma linha "para quem é" e "o que inclui". Se vier do link de um tipo (`?tipo=`), marcar esse tipo e manter os outros visíveis. O mesmo princípio do StoreKit: mostrar primeiro o plano certo para quem chega.
5. **Não pedir o que o sistema já sabe** (C02):
   - **pessoa física** no cadastro: "Nome do responsável" vira opcional, com "(se for outra pessoa)"; vazio, o servidor copia o nome;
   - **dados de recebimento**: se o beneficiário tem de ser o próprio titular da conta, mostrar nome e documento já cadastrados como resumo e pedir só banco, agência, conta e Pix [INFERÊNCIA: a regra de negócio precisa ser conferida em cada produto].
6. **Bloco de dado sensível encapsulado** (C04): o formulário de recebimento ganha borda e fundo próprios, ícone de cadeado (decorativo, `aria-hidden`) e a nota de segurança dentro do bloco. A sensação de segurança aparece onde o dado é pedido.
7. **Conferência local do dígito verificador de CPF e CNPJ** (C04), como melhoria no script, no `blur`, com a mesma mensagem que o servidor daria. Complementa o catálogo do doc 24 (b)2 (servidor) e precisa já aceitar letras no CNPJ alfanumérico.
8. **E-mails da indicação sempre com o código** (C17): todo e-mail sobre uma indicação, venda ou comissão leva o código (o mesmo da tela) e o link para ela. Prepara o rastreio por código e completa o doc 24 (b)1, que tratou só do assunto.

### (c) Regras para um sistema de design

1. **Dado pessoal diz para que serve** (C03): todo campo obrigatório de dado pessoal (telefone, WhatsApp, documento, data de nascimento) tem uma `ajuda` com o uso. Se o uso não justificar, o campo é opcional ou sai. Complementa o "(opcional)".
2. **O caso da maioria é o padrão** (C02): se um dado costuma repetir outro, a opção "igual a…" vem marcada e os campos ficam escondidos. Sem JS, o servidor preenche e a tela mostra um resumo com "Alterar".
3. **Pirâmide de confiança nas telas públicas** (C20): nenhuma página pede dado pessoal antes de dizer o que oferece; nenhuma pede dado financeiro antes da conta confirmada. Na revisão, cada formulário público declara o nível que pede.
4. **Nada de dado pessoal na URL** (C03, C20): nem em redirect de erro, nem em link de e-mail. Valores repostos vêm por cookie *flash* ou estado do servidor. Vale para toda rota pública e logada.
5. **Prova social só autêntica** (C09, C11, C20): depoimento com nome e permissão, número com fonte e data, nada de "só restam 3" ou contador inventado. Se um dia houver avaliações, a distribuição vem antes da média, clicável, e some com 5 ou menos.
6. **Página de campanha é página de destino** (C12, C13): uma ação principal, sem menu de navegação, no máximo 3 tamanhos de destaque, rótulo perto do campo. Complementa a regra "um primário por tela".
7. **Texto de produto em dois formatos** (C06): tópicos para escanear e parágrafo para entender, nas páginas de campanha e em material de apoio.
8. **Informação de confiança onde as pessoas procuram** (C19): rodapé público com "Privacidade", "Segurança" e o canal oficial, com essas palavras. Se houver regra de cancelamento ou devolução, ela entra no rodapé e perto do botão.
9. **Experimento tem ficha** (C15): hipótese, KPI, amostra, duração e resultado (ganhou, perdeu, inconclusivo) no MD da frente, com SRM conferido. Sem ficha, a mudança não é vendida como "teste".
10. **Plano e tipo mostrados pelo contexto** (C16): quando houver escolha entre modalidades, a primeira opção é a que serve a quem chega, e a diferença entre elas está escrita.

### As 5 recomendações mais fortes
1. **(b)2 + (c)4 Tirar nome e telefone da URL do formulário público:** dado pessoal em página pública e correção pequena.
2. **(b)1 + (c)1 Página de destino que responde, com "para que serve" no WhatsApp e quando vem o contato:** texto e marcação, sem API.
3. **(a)1 Taxa de conversão por link:** os dados costumam existir e é a base para medir qualquer outra coisa.
4. **(b)3 Senha depois da confirmação do e-mail:** formulário público mais curto e menos pedido antes da hora.
5. **(b)5 + (c)2 Não pedir o que o sistema já sabe:** pessoa física e dados de recebimento.

**Ordem sugerida:**
1. (b)2 e (c)4, que são privacidade.
2. (b)1, (c)1 e (c)3, que são texto.
3. (a)1 e (a)2 juntos, para começar a medir antes de mudar mais.
4. (b)5 e (b)6 na próxima revisão do cadastro.
5. (b)3 e (b)4 numa frente de servidor com o cadastro público.
6. O resto quando houver necessidade (avaliações, A/B de campanha, pagamento).

Conceitos que generalizam estas lições: [59 — atrito](../../03_conhecimento/design/conceitos/59-atrito.md), [57 — prova e confiança](../../03_conhecimento/design/conceitos/57-prova-e-confianca.md), [60 — coerência de destino](../../03_conhecimento/design/conceitos/60-coerencia-de-destino.md), [61 — experimentação](../../03_conhecimento/design/conceitos/61-experimentacao.md), [28 — formulários](../../03_conhecimento/design/conceitos/28-formularios.md), [58 — preço e ancoragem](../../03_conhecimento/design/conceitos/58-preco-e-ancoragem.md).

---
## 5. Limites
- **Transcrições do YouTube:** continuaram bloqueadas (`IpBlocked` no único pedido). Só a Apple publica transcrição oficial (C16, C17). Os outros 18 vídeos foram estudados pelo texto-base do mesmo autor ou instituição (14) ou só pela descrição detalhada (4: C06, C12, C14, C20). O que só foi dito no vídeo não foi visto [NÃO CONFIRMADO].
- **Texto-base antigo:** os artigos da Baymard de C01–C04, C07, C08, C09 e C19 são de 2017 a 2023, com dados atualizados em parte (2024–2026). Os vídeos são de 2024-12 a 2026-01 e, pela descrição, resumem esses artigos.
- **Texto-base bloqueado:** orbitmedia.com e marketingprofs.com responderam 403 ao `curl` (C14); o artigo da Baymard sobre descrição de produto (C06) é pago; a NN/g não tem artigo próprio de C12.
- **C13:** o texto-base é o artigo geral de princípios visuais; o que o vídeo diz do Stripe Connect não foi visto.
- **C15:** o texto-base é a ementa do curso; o conteúdo das aulas é pago.
- **Temas pedidos e cobertos de leve:**
  - **copywriting de CTA:** só o rótulo "visitante" (C01) e o "para que serve" (C03); o doc 18 V13 e o doc 24 Y04 já cobriram a fórmula do CTA;
  - **preço e planos:** só o lado de apresentação de planos da Apple (C16); não achei vídeo de 2025–2026 sobre página de preço com texto-base (os do Boagworld sobre preço são de 2020);
  - **mobile commerce:** espalhado em C01, C02, C07, C08, C10, C17 e C18; nenhum vídeo só sobre isso.
- **Fora de propósito:** vídeos de agência e de "dicas de Shopify" sem pesquisa por trás; palestras da Baymard de 2014–2020 (CXL, VWO, Segmentify) por serem antigas.
- **Produto real:** nada foi alterado nem testado. Os achados [LIDO] vêm de leitura e grep do código dele (identidade omitida). O tráfego dos links de indicação não foi medido.

## 6. Fontes (acessadas em 2026-10-23)
- **Vídeos:** os 20 da §0, com link, canal, data de publicação, duração, descrição e capítulos (via `yt-dlp` 2026.8.19, `--write-info-json`).
- **Transcrições oficiais:** developer.apple.com/videos/play/wwdc2025/201 e /241.
- **Textos-base:**
  - baymard.com/blog: `make-guest-checkout-prominent`, `set-billing-equal-to-shipping`, `explain-phone-number-field`, `credit-card-form-ux-llbean`, `current-state-ecommerce-product-page-ux`, `ensure-sufficient-image-resolution-and-zoom`, `avoid-banners-only-free-shipping`, `user-ratings-distribution-summary`, `footer-needs-return-shipping-links`;
  - nngroup.com: `/articles/principles-visual-design/`, `/articles/commitment-levels/`, `/contents/self-paced-courses/ab-testing-a-complete-guide/`, `/videos/destination-pages-vs-transition-pages/` (só resumo), `/articles/web-ux-study-guide/`;
  - developers.googleblog.com/en/the-latest-updates-to-google-pay/.
- **Busca de apoio (resumos de terceiros, marcados [NÃO CONFIRMADO] quando usados):** WebSearch sobre Andy Crestodina (marketingprofs.com, convinceandconvert.com) e sobre a Baymard (frete, Luhn, distribuição).
- **Produto real, só leitura:** documento de sistema de design, registros de melhorias, páginas de captação, cadastro e gestão de links, e o endpoint de envio (caminhos omitidos, MANIFESTO §3).
- **Para não repetir:** docs 22 §6, 23 §6 e 24 §4; `04_recursos/links/videos-ux.md` (71 IDs).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Processo de design e brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Fluxo e tarefa](../../03_conhecimento/design/conceitos/26-fluxo-e-tarefa.md) — UX design
- [Formulários (como pedir: campo, rótulo, ordem, validação)](../../03_conhecimento/design/conceitos/28-formularios.md) — UX design
- [Erro e recuperação (prevenir, mostrar, corrigir, desfazer)](../../03_conhecimento/design/conceitos/30-erro-e-recuperacao.md) — UX design
- [Especificidade: número, data, custo](../../03_conhecimento/design/conceitos/50-especificidade.md) — Copywriting aplicado
- [Microcopy de ação e rótulo](../../03_conhecimento/design/conceitos/51-microcopy-de-acao.md) — Copywriting aplicado
- [Mensagens de erro e de sistema](../../03_conhecimento/design/conceitos/52-mensagens-de-erro-e-sistema.md) — Copywriting aplicado
- [Objeção e resposta](../../03_conhecimento/design/conceitos/53-objecao-e-resposta.md) — Copywriting aplicado
- [Texto escaneável e legível](../../03_conhecimento/design/conceitos/54-texto-escaneavel.md) — Copywriting aplicado
- [Ordem do argumento](../../03_conhecimento/design/conceitos/55-ordem-do-argumento.md) — Conversão e posicionamento
- [Prova e confiança](../../03_conhecimento/design/conceitos/57-prova-e-confianca.md) — Conversão e posicionamento
- [Preço e ancoragem](../../03_conhecimento/design/conceitos/58-preco-e-ancoragem.md) — Conversão e posicionamento
- [Atrito: pedir pouco](../../03_conhecimento/design/conceitos/59-atrito.md) — Conversão e posicionamento
- [Coerência de destino (anúncio → página)](../../03_conhecimento/design/conceitos/60-coerencia-de-destino.md) — Conversão e posicionamento
- [Experimentação (A/B)](../../03_conhecimento/design/conceitos/61-experimentacao.md) — Conversão e posicionamento
- [Decisão registrada e medição (os pares do treino)](../../03_conhecimento/design/conceitos/64-decisao-registrada-e-medicao.md) — Processo (transversal)
<!-- indice:fim -->
