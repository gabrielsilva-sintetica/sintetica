# Anatomia da landing — blocos, títulos e o que cada um responde

> Sobe para: [02-estruturas-e-formulas/README.md](README.md) · Pasta: [03_conhecimento/copy/README.md](../README.md)
> Conceitos: [49 Título](../../design/conceitos/49-titulo-que-diz-o-trabalho.md) · [55 Ordem](../../design/conceitos/55-ordem-do-argumento.md) ·
> [56 CTA](../../design/conceitos/56-chamada-para-acao.md) · [57 Prova](../../design/conceitos/57-prova-e-confianca.md) ·
> [58 Preço](../../design/conceitos/58-preco-e-ancoragem.md) · [54 Escaneável](../../design/conceitos/54-texto-escaneavel.md)
> Fontes: T4D passos 8 e 23; LC p38–43; doc 31 R02–R05; doc 26 C12; tópicos 28 e 36. Ver [FONTES.md](../FONTES.md).
> Construção técnica (HTML, tokens, desempenho): [tópico 28](../../topicos/28-receita-nova-landing-page.md).

## Sumário
1. Três tipos de página e o objetivo de cada uma
2. As três perguntas da chegada
3. Anatomia do título: sobrancelha, título, deck
4. Os blocos, em ordem, com a pergunta de cada um
5. "Scroll stoppers"
6. Bullets: recurso + benefício
7. Pilha de valor (com cuidado)
8. FAQ para quem rola até o fim
9. Página de venda de quem já é cliente (o caso "apresentar, não vender")
10. Montar a página (sem código e com código)
11. Checklist da landing

## 1. Três tipos [LIDO 2026-10-27: T4D passo 8]
| Tipo | Objetivo | Tamanho | Nota |
|---|---|---|---|
| Captura ("opt-in") | trocar um material/benefício por contato | curta | campos mínimos (conceito 59) |
| Vídeo de vendas + blocos | o vídeo vende; os blocos repetem para quem não assiste | longa | vídeo com legenda e transcrição; nada essencial só no vídeo |
| Carta de vendas em texto + blocos | o texto vende | longa | ritmo e títulos de seção (conceito 54) |
Página de **destino**: um objetivo, sem menu; a home é página de **transição** (doc 26 C12; tópico 36 passo 8).

## 2. As três perguntas da chegada [LIDO 2026-10-27: T4D passo 8]
1. Para quem é isto? 2. Por que continuar lendo? 3. O que faço a seguir?
A primeira dobra responde as três. (Convergente com doc 31 R04: benefício, o que é, prova, botão, o que tira o medo.)

## 3. Sobrancelha, título, deck [LIDO 2026-10-27: T4D passo 8]
- **Sobrancelha** (acima do título, menor): chama o público ou soma à promessa. Ex.: "Para clínicas com 2 a 20
  profissionais".
- **Título**: a promessa principal, específica.
- **Deck** (abaixo, uma linha): aumenta a facilidade percebida ou tira o risco ("mesmo sem experiência", "em 14 dias",
  "sem cartão").
- **Regra desta base para página de produto:** o título diz o trabalho; curiosidade e visão vão para sobrancelha ou
  subtítulo (conceito 49).

## 4. Os blocos, em ordem [LIDO 2026-10-27: T4D passo 8; tópico 28 passo 1; doc 31 R04]
> A lista de blocos do T4D vem da **narração** de um vídeo com tela compartilhada; a aparência das páginas mostradas
> não foi vista [SEM VISUAL 2026-10-28: não confirmado nos quadros]. A ordem abaixo se apoia também no tópico 28 e no doc 31 R04.
| # | Bloco | Pergunta que responde | Nota |
|---|---|---|---|
| 1 | Herói: sobrancelha, título, deck, visual, ação, linha de segurança | é para mim? o que ganho? o que faço? | 1ª dobra a 375 px |
| 2 | Prova rápida (2 provas) | por que acreditar? | número com base + depoimento verificável |
| 3 | "O que é" / mecanismo | o que torna isto diferente? | responde "e daí?"; ver [roteiro-de-video-de-vendas.md](roteiro-de-video-de-vendas.md) §mecanismo |
| 4 | Relacionar com o leitor ("é para você se…") | isto entende a minha situação? | lista de situações reais |
| 5 | Como funciona (3 passos) | é difícil? | passos curtos, com o que a pessoa faz |
| 6 | Bullets recurso + benefício | o que eu recebo, exatamente? | ver §6 |
| 7 | Casos e depoimentos | funcionou para alguém como eu? | título com o resultado, não "Depoimentos" |
| 8 | Quem está por trás ("conheça…") | quem responde por isto? | curto; prova de competência, não elogio |
| 9 | Oferta: preço, pilha de valor, garantia | quanto e qual o risco? | conceito 58 |
| 10 | Urgência (só se real) | por que agora? | situacional (01/gatilhos) |
| 11 | FAQ | e se…? | objeções restantes, em `details` |
| 12 | Ação final | — | a mesma ação do herói |
Não é obrigatório ter todos: cada bloco existe se responde uma pergunta real do público (conceito 55).

## 5. "Scroll stoppers" [LIDO 2026-10-27: T4D passo 8]
- Quem chega rola; não presuma leitura. Frases curtas, em destaque (a fonte as descreve centralizadas e em negrito
  [SEM VISUAL 2026-10-28: não confirmado nos quadros]), que fazem
  quem rola parar ("Conheça o X", "O problema não é o tempo").
- Na marcação: são os `h2` das seções; lidos em sequência, contam o argumento (teste do esqueleto, conceito 54).

## 6. Bullets: recurso + benefício [LIDO 2026-10-27: T4D passo 8]
- Formato: **o que é** → **o que isso faz por você**. Ex. novo: "**Conciliação automática** — o extrato bate com as
  vendas sozinho, e o fechamento do mês leva 10 minutos."
- 3–7 bullets por bloco; cada um começa pela palavra que importa; benefício específico (conceito 50).
- Bullets de "curiosidade + benefício" para bônus e módulos: nome que intriga + o ganho. [LIDO 2026-10-27: LC p53]

## 7. Pilha de valor (com cuidado) [LIDO 2026-10-27: T4D passo 8; LC p51–54]
- Lista do que a pessoa recebe, cada item com seu valor, total × preço. A fonte a usa em quase toda página.
- **Regra desta base:** só valores verificáveis (preço praticado do item vendido avulso, custo real da alternativa);
  nada de "valor de R$ 2.000" inventado — quebra confiança e pode ser publicidade enganosa (conceito 58).

## 8. FAQ para quem rola até o fim [LIDO 2026-10-27: T4D passo 8]
- Muita gente desce direto ao fim para "só os fatos": o FAQ é para ela. Perguntas na voz do público, respostas curtas,
  em `<details>` (conceito 53).

## 9. "Apresentar, não vender" (público quente) [LIDO 2026-10-27: LC p38–42]
> Lido só o texto do PDF; as capturas de página da apostila não foram vistas [SEM VISUAL 2026-10-28: não confirmado nos quadros]. Não generalize a parte visual.
- Caso de uma página para quem já é cliente: a primeira frase diz a ação de forma direta ("agende a apresentação"),
  sem promessa inflada; avisa que é caro (gera curiosidade em vez de afastar); usa imagem estranha e humor para
  prender; prova por foto de grupo em vez de "veja os depoimentos"; descrições que fogem do jargão do mercado.
- Lição transferível: com público quente, **franqueza e clareza** vencem promessa; estranheza visual pode prender, se
  não atrapalhar a leitura. [INFERÊNCIA 2026-10-27: o efeito não foi medido na fonte]

## 10. Montar a página [LIDO 2026-10-27: T4D passo 23] [SEM VISUAL 2026-10-28: não confirmado nos quadros]
- Fluxo da fonte (construtor sem código): achar um modelo que funcione e copiar a **estrutura**, criar elementos
  gráficos simples, preencher os blocos, dar contraste e seções, testar cada botão.
- Fonte recomenda fundo com textura/gradiente sob camada escura para legibilidade [opinião estética]; nesta base, o
  piso é contraste AA e LCP ≤ 2,5 s (tópicos 26 e 28) — imagem de fundo pesada só se couber no orçamento.
- Com código: [tópico 28](../../topicos/28-receita-nova-landing-page.md) e `04_recursos/starter_kit/`.

## 11. Checklist da landing
- [ ] 1ª dobra responde: para quem, por que ler, o que fazer (a 375 px).
- [ ] Título diz o trabalho; deck tira um medo concreto.
- [ ] 2 provas logo após o herói, verificáveis.
- [ ] Cada bloco com pergunta escrita; nenhum repetido.
- [ ] Títulos de seção contam a história sozinhos.
- [ ] Bullets com recurso + benefício específico.
- [ ] Preço, garantia e ação juntos; pilha de valor só com valores reais.
- [ ] FAQ em `details`, na voz do público.
- [ ] Mesma ação no topo, meio e fim; sem menu de navegação.
- [ ] Nada essencial só em vídeo ou carrossel.
