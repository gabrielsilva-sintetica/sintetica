# Gatilhos com honestidade — o que fica, o que vira anti-padrão

> Sobe para: [01-fundamentos/README.md](README.md) · Pasta: [03_conhecimento/copy/README.md](../README.md)
> Conceitos: [57 Prova e confiança](../../design/conceitos/57-prova-e-confianca.md) ·
> [58 Preço e ancoragem](../../design/conceitos/58-preco-e-ancoragem.md) · [60 Coerência de destino](../../design/conceitos/60-coerencia-de-destino.md)
> Fontes: LC p7–12 (o "resumo de todo curso de copy"), LC p26–27, p51–55; T4D passo 5 (urgência e escassez situacionais);
> DES (vários); doc 26 C20; doc 25 §1.4. Ver [FONTES.md](../FONTES.md).

## Sumário
1. Por que este doc existe
2. A tabela de decisão (gatilho → uso honesto → anti-padrão)
3. Medo e desejo
4. Urgência e escassez
5. Reciprocidade e antecipação
6. Inimigo comum e antagonista
7. Avatar e arquétipos
8. Clickbait e iscas
9. Base legal e de acessibilidade
10. Checklist

## 1. Por que este doc existe
As fontes ensinam "gatilhos mentais" e as próprias fontes alertam contra o uso mentiroso. Esta base é para interfaces
de longo prazo: **um sinal falso destrói a confiança** (doc 26 C20). Aqui fica a régua.

## 2. Tabela de decisão
| Gatilho | Uso honesto (pode) | Anti-padrão (não pode) | Fonte |
|---|---|---|---|
| Urgência | prazo real (fim de turma, data de reajuste anunciada, evento) | contador que reinicia; "só hoje" perpétuo | LC p8; T4D passo 5 |
| Escassez | estoque real, vagas limitadas por capacidade de atender | "últimas vagas" em produto digital infinito | LC p8; T4D passo 5 |
| Prova social | número com base e data | número inflado; "milhares" sem base | LC p8; conceito 57 |
| Autoridade | prova e explicação clara | títulos e "carteirada" no começo | LC p9, p23 |
| Reciprocidade | conteúdo útil antes do pedido | presente com armadilha (cadastro escondido) | LC p9; DES nº 26 |
| Antecipação | anunciar data real de lançamento | promessa de revelação que não vem | LC p9; DES nº 9, 11, 12 |
| Medo | mostrar o custo real de não resolver | ameaça, culpa, vergonha (acusar o cliente de ter desistido) | LC p7, p22 |
| Inimigo comum | contrariar um método comum, com argumento | atacar pessoas; polêmica sem razão | LC p10–11 |
| Curiosidade | gancho resolvido na primeira tela | esconder o destino ("tarja", "link oculto") | DES nº 28, 36; T4D passo 3 |
| Ancoragem | comparação real (custo atual da pessoa) | "de R$ 997 por R$ 97" sem nunca ter custado 997 | LC p53–54; conceito 58 |

## 3. Medo e desejo [LIDO 2026-10-27: LC p7]
- O "resumo" dos cursos: decisões são emocionais, regidas por medo (perder) e ganância (ganhar). A apostila reconhece
  que funciona e diz que é o básico que todo mundo já sabe.
- Uso honesto: mostrar o custo concreto do problema (horas, dinheiro, risco) com número verificável, e o ganho
  concreto. Sem exagero, sem humilhar o leitor.

## 4. Urgência e escassez [LIDO 2026-10-27: T4D passo 5; LC p8]
- A fonte T4D separa **urgência situacional** (o mundo cria o prazo: um reajuste, uma estação, uma regra nova) da
  urgência inventada ("primeiros 10 ganham bônus"). A inventada "custa boa vontade" e deve ser rara; a situacional é a
  que convence.
- A LightCopy é taxativa: escassez em produto digital perpétuo trata o público como tolo e derruba a credibilidade.
- **Regra da base:** urgência e escassez só com fato verificável, dito por extenso ("O preço sobe para R$ 59 em
  1/12/2026, como anunciado em…"). Contador só se o prazo é real e igual para todos.

## 5. Reciprocidade e antecipação [LIDO 2026-10-27: LC p9]
- Reciprocidade: dar algo útil cria vontade de retribuir. Na interface: teste grátis real, ferramenta gratuita,
  conteúdo — sem exigir cadastro antes de mostrar o valor.
- Antecipação: o que vem parece mais interessante que o presente. Uso honesto: lista de espera com data, prévia real.

## 6. Inimigo comum e antagonista [LIDO 2026-10-27: LC p10–11]
- Escolher uma crença dominante do mercado e argumentar o contrário (com razão) gera atenção. A fonte cita o caso de
  empresas que desafiaram um modelo estabelecido.
- **Regra:** o "inimigo" é um método ou uma crença, nunca uma pessoa ou um grupo; e o argumento vem junto.
  Transforma-se em CJN (desafiar, justificar, necessidade) — ver [02/estruturas-de-argumento.md](../02-estruturas-e-formulas/estruturas-de-argumento.md).

## 7. Avatar e arquétipos [LIDO 2026-10-27: LC p11–12]
- Estudo de avatar (o que pensa, vê, ouve, fala): útil e simples. Arquétipos: a fonte acha excessivo para pequenos e
  útil para grandes marcas. **Nesta base:** avatar vira o perfil do [conceito 53](../../design/conceitos/53-objecao-e-resposta.md)
  (o que quer, teme, como decide); arquétipo é assunto da família marca (voz e identidade).

## 8. Clickbait e iscas [LIDO 2026-10-27: LC p26–27; T4D passo 3; DES nº 28, 36]
- T4D define clickbait como gancho que não bate com o conteúdo; aceita drama **se o conteúdo entrega** o prometido.
- LC relata uma isca "inofensiva", revelada como brincadeira; não é regra geral [NÃO CONFIRMADO 2026-10-27].
- DES ensina esconder a parte importante da mensagem e dar ao link um nome que não diz o destino: em stories pode
  gerar clique; **em interface é proibido** (conceito 60; WCAG 2.4.4).

## 9. Base legal e de acessibilidade
- Oferta precisa ser clara e verdadeira; preço "de/por" e prazos devem ser reais (Código de Defesa do Consumidor,
  arts. 30, 31 e 37 — publicidade enganosa) [INFERÊNCIA 2026-10-27: leitura geral, sem parecer jurídico; confirme com jurídico].
- Padrões enganosos (pré-marcar adicional pago, esconder cancelamento) estão no doc 25 §1.4 (GoDaddy) e tópico 36.
- Link e botão precisam dizer o propósito (WCAG 2.4.4); contador que muda sozinho precisa poder ser pausado/ignorado
  por leitor de tela (WCAG 2.2.2) [INFERÊNCIA 2026-10-27: aplicada].

## 10. Checklist
- [ ] Todo prazo e todo estoque citados são reais e documentados.
- [ ] Nenhum "de/por" sem histórico de preço.
- [ ] Nenhum link ou botão esconde o destino.
- [ ] Nenhuma frase culpa ou humilha o leitor.
- [ ] O "inimigo" é um método, com argumento.
- [ ] Todo número de prova social tem base e data.
