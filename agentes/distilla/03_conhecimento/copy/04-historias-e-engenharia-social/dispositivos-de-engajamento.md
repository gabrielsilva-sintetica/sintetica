# Dispositivos de engajamento — os 38 da fonte, classificados para produto

> Sobe para: [04-historias-e-engenharia-social/README.md](README.md) · Pasta: [03_conhecimento/copy/README.md](../README.md)
> Conceitos: [57 Prova](../../design/conceitos/57-prova-e-confianca.md) · [60 Coerência de destino](../../design/conceitos/60-coerencia-de-destino.md) ·
> [53 Objeção](../../design/conceitos/53-objecao-e-resposta.md) · [59 Atrito](../../design/conceitos/59-atrito.md) ·
> [61 Experimentação](../../design/conceitos/61-experimentacao.md)
> Fonte: DES nº 1–38 (resumo com palavras próprias; nenhum exemplo reproduzido). Ver [FONTES.md](../FONTES.md).

## Sumário
1. O que a fonte é, e a leitura crítica
2. Legenda da classificação
3. Tabela dos 38 (lógica · transfere para · classe)
4. Os que viram padrão de interface (detalhe)
5. Os anti-padrões e por quê
6. Exercícios

## 1. O que a fonte é
- Catálogo de 38 "dispositivos" para stories de rede social, cada um com uma lógica e um exemplo: gerar conversa por
  mensagem direta, antecipar lançamentos, abrir carrinho, vender. O nome "engenharia social" é da fonte. [LIDO 2026-10-27: DES]
- Leitura crítica: são técnicas de **audiência e comunidade** de um criador. Algumas viram padrões honestos de produto
  (pesquisa, avaliação, indicação, demo); outras dependem de esconder informação ou manipular o algoritmo e **não
  entram** em interface. [INFERÊNCIA 2026-10-27]

## 2. Legenda
- **Padrão** — transfere para site/app como prática honesta (com o conceito que a governa).
- **Conteúdo** — útil para marketing de conteúdo/redes; não é interface.
- **Cuidado** — só com regra (verdade, permissão, prazo real).
- **Anti-padrão** — não usar em interface; motivo na seção 5.

## 3. Os 38
| nº | Dispositivo (resumo da lógica) | Transfere para | Classe |
|---|---|---|---|
| 1 | Trazer audiência de outro canal (e-mail, grupo) para um evento | convite com data entre canais | Conteúdo |
| 2 | Desafio curto com promessa de análise por mensagem | "envie sua página e devolvemos um diagnóstico" (isca de lead honesta) | Padrão (53, 59) |
| 3 | Mostrar trecho de conversa privada | depoimento/pergunta real **com permissão** | Cuidado (57) |
| 4 | Pedir que o público aponte o erro de uma peça | conteúdo participativo | Conteúdo |
| 5 | Meta coletiva ("se chegar a N, eu faço X") | — | Conteúdo |
| 6 | História com gancho para uma ação | e-mail HSO; caso de cliente | Padrão (55) |
| 7 | Incentivar clientes a mostrar resultados | coleta de casos e avaliações | Padrão (57) |
| 8 | Piada interna por repetição | voz de marca para comunidade | Conteúdo |
| 9 | Pânico pelo conteúdo: anunciar revelação futura | — | Anti-padrão (se a revelação não vier) |
| 10 | Pedir comprovante de quem já comprou para que outros se sintam de fora | prova social com permissão | Cuidado (FOMO) |
| 11 | Antecipar a abertura de vendas com dia e hora | lista de espera com data real | Padrão (cuidado: prazo real) |
| 12 | "Ative a notificação": anunciar o tema de amanhã | lembrete opt-in com data | Padrão |
| 13 | "Volte e reaja": pedir interação para o algoritmo | — | Conteúdo |
| 14 | Pesquisa com o público ("por que você comprou?") | pesquisa pós-compra curta | Padrão (53, 61) |
| 15 | Pedir que tirem print | — | Conteúdo |
| 16 | Exagerar traços do comunicador | voz de marca (família marca) | Conteúdo |
| 17 | Mostrar falas de clientes sobre o que é exclusivo do produto | prova do mecanismo | Padrão (57) |
| 18 | Exaltar comportamento do cliente ideal | casos que mostram o cliente certo | Padrão (57) |
| 19 | Desabafo: pedir experiências ruins do público com o problema | pesquisa de dores (mapa de objeções) | Padrão (53) |
| 20 | Opinião de quem comprou | avaliação pós-compra | Padrão (57) |
| 21 | Pedir compartilhamento | botão de indicar/compartilhar (sem pressão) | Padrão |
| 22 | Nomes esquisitos/próprios para técnicas | nome de mecanismo (02/roteiro-de-video-de-vendas) | Cuidado (só se o mecanismo existe) |
| 23 | Espetacularizar um acontecimento | — | Conteúdo |
| 24 | "Você sabia": fato curioso | gancho com fato verificável (49, 50) | Padrão |
| 25 | Micro influência: recomendar livros, filmes | — | Conteúdo |
| 26 | Presente para quem engaja | incentivo de indicação/avaliação (com regra clara) | Cuidado (avaliação incentivada deve ser declarada) |
| 27 | Elemento escondido na sequência | — | Conteúdo |
| 28 | Tarja de curiosidade: esconder a parte importante | — | **Anti-padrão** |
| 29 | Psicologia reversa ("não compre se…") | "não é para você se…" (qualificação honesta) | Padrão (53) |
| 30 | Pedir resumo do conteúdo com prêmio | — | Conteúdo |
| 31 | "Ache o erro" | — | Conteúdo |
| 32 | Diário de um dia marcante | história da marca (04/historia-que-vende) | Conteúdo |
| 33 | Deixa para crítica | pesquisa de opinião | Conteúdo |
| 34 | Demonstração curta de um entregável funcionando | demo de 30 s no herói ou na PDP | Padrão (57) |
| 35 | Enquete com curiosidade real, ligada ao que se vende | quiz de recomendação de plano | Padrão (58, 59) |
| 36 | Link oculto com nome chamativo | — | **Anti-padrão** |
| 37 | Pedir indicações ao público | pedir opinião/indicação | Conteúdo |
| 38 | "Levante a mão": triagem de quem está pronto | microcompromisso antes do pedido grande; "fale com especialista" para quem pede | Padrão (59) |

## 4. Os que viram padrão de interface
- **Demo curta (34):** vídeo/animação de 15–30 s mostrando o resultado de um recurso, com legenda e pôster leve; ou
  GIF substituído por vídeo curto. Prova o mecanismo (conceito 57).
- **Opinião de quem comprou (20) + cultura de resultado (7) + identidade do produto (17):** fluxo de avaliação
  pós-compra, página de casos, depoimentos que falam do diferencial. Regras de formato no conceito 57.
- **Pesquisa (14, 19):** uma pergunta no pós-compra ou no cancelamento ("o que quase te fez não comprar?") alimenta o
  mapa de objeções (conceito 53). Clone de estudo: [formbricks](https://github.com/formbricks/formbricks) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina).
- **Levante a mão (38) + enquete com curiosidade (35):** quiz de 2–3 perguntas que recomenda o plano; quem está
  pronto vai direto à compra, quem não está recebe conteúdo. Microcompromisso (conceito 59).
- **"Não é para você se…" (29):** seção de qualificação; aumenta a confiança de quem fica (conceito 53).
- **Antecipação com data real (11, 12):** lista de espera com data; lembrete opt-in.
- **Desafio com análise (2):** isca de lead que entrega algo real (diagnóstico, relatório); pede só o necessário.

## 5. Anti-padrões e por quê
| nº | Por que não em interface |
|---|---|
| 28 Tarja | esconder a informação que decide quebra a coerência (conceito 60) e a confiança (57) |
| 36 Link oculto | link precisa dizer o destino (WCAG 2.4.4); clique por engano gera rejeição e desconfiança |
| 9 Pânico (sem entrega) | promessa sem entrega = clickbait (T4D passo 3) |
| 10 Ansiedade (pressão social) | só com dado real e permissão; senão, manipulação (01/gatilhos-com-honestidade) |
| 26 Presente por engajamento | avaliação paga sem declarar distorce a prova; declare "avaliação incentivada" ou não incentive |

## 6. Exercícios
1. Escolha 5 dispositivos "Padrão" e desenhe a versão de interface (onde fica, texto, métrica). Entrega: fichas.
2. Reescreva um pop-up que usa "tarja de curiosidade" para dizer o que é e o que acontece no clique.
3. Desenhe um quiz de 3 perguntas ("levante a mão") que recomenda um de 3 planos; diga o que acontece em cada saída.
