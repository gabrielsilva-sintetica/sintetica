---
id: chamada-para-acao
titulo: "Chamada para ação"
familia: conversao
grupo: acao
pergunta: "existe uma só ação principal, visível, que diz o ganho e o próximo passo, e funciona sem JS?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 31 R02–R04 (um primário repetido; verbo de benefício; o que tira o medo ao lado) — 2026-10-24"
  - "doc 25 §1.4 (Growth.Design: CTA demais e repetido), §5.1 e §5.5 (form nativo; botão que diz o que acontece) — 2026-10-23"
  - "doc 30 M28 (sem ponto focal o CTA some) — 2026-10-24"
  - "tópico 36 passos 1, 2 e 8; tópico 28 (CTA primário repetido 3x) — 2026-10-24"
  - "03_conhecimento/copy/FONTES.md: T4D passos 3 e 7 (uma CTA por peça; laço problema–solução; CTA dupla), LC p44 (CTA com o 'decorado', não com a 'furadeira') — 2026-10-27"
  - "stripe.com, linear.app, notion.com/pricing, shopify.com (texto) — 2026-10-28"
medidas:
  - "1 ação principal por tela/peça; repetida ≤ 3 vezes numa página longa | auditoria-botoes-campos.py + leitura | seção Como medir"
  - "ação principal visível sem rolar a 375 px e funcionando com JS desligado | capturar-telas.mjs + navegador sem JS | seção Como medir"
  - "taxa de clique na ação principal ÷ visitas, antes × depois | analytics no servidor ou PostHog | conceito 61"
topicos: [36, 28, 35]
docs: [25, 30, 31]
repos: [hydrogen, dawn]
vm: []
ferramentas: [auditoria-botoes-campos.py, capturar-telas.mjs]
toolkits: []
starter_kit: [vanilla, nextjs]
links: [ecommerce-conversao.md]
mcp: [chrome-devtools-mcp]
conceitos: [titulo-que-diz-o-trabalho, microcopy-de-acao, ordem-do-argumento, atrito, enfase-e-ponto-focal, primeira-dobra-e-heroi, acoes-e-affordance, identidade-e-assinatura-visual]
tensoes: [ordem-do-argumento]
---

# 56 — Chamada para ação

## Em uma frase
Cada tela e cada peça têm uma ação principal: ela é o ponto focal, diz o ganho e o próximo passo, vem com o que tira o
medo ao lado e funciona como `<form>`/link real, sem depender de JS.

## Quando importa e quando não usar
- Importa em herói, fim de seção de prova, fim de página, e-mail, pop-up de saída, estado vazio, fim de onboarding.
- Sinais: três botões com o mesmo peso; "Saiba mais" como ação principal; CTA repetido em todo bloco; e-mail com
  quatro links diferentes; botão que só funciona com JS; a ação some no celular.
- O **texto** do botão segue o conceito [51](51-microcopy-de-acao.md); a **quantidade de campos** depois do clique é o
  [59](59-atrito.md). Aqui é a decisão de qual ação, onde, quantas vezes e com que argumento ao lado.

## O que a evidência diz
- [LIDO 2026-10-24: doc 31 R02, R03, legenda automática] Um primário, repetido na barra (cor e posição: [SEM VISUAL 2026-10-27: não confirmado nos quadros]); "sem cartão" ao lado; segunda via
  ("pedir demonstração") para quem quer conversar.
- [LIDO 2026-10-24: doc 31 R04, legenda automática] Botão com verbo de benefício e, logo abaixo, o que tira medo, incerteza e dúvida;
  poucas opções (escolha demais paralisa).
- [LIDO 2026-10-23: doc 25 §1.4] CTA demais e repetido é "delegação indevida": filtrar é trabalho do designer, não do visitante.
- [OBSERVADO 2026-10-23: doc 25 §5.1] Ações principais de lojas grandes são `<form>` que funciona sem JS (Amazon, Glossier, IKEA…);
  Hydrogen e Dawn respondem com 303 para a origem.
- [LIDO 2026-10-24: doc 30 M28] Tudo com a mesma escala enterra o CTA; teste de olhar com olhos semicerrados.
- [LIDO 2026-10-01: tópico 28] CTA primário repetido 3x (herói, meio, final); [tópico 36 passo 8] contraexemplo de CTA repetido
  seis vezes.
- [LIDO 2026-10-27: T4D passo 3] Confusão é o maior inimigo da ação: **uma** chamada no fim de cada peça, simples e específica;
  ela é a isca do próximo passo, alimentada pelo **laço problema–solução** (resolver um problema abre o próximo, que o
  clique resolve).
- [LIDO 2026-10-27: T4D passos 4 e 7] "CTA dupla": a mesma ação pedida duas vezes (no meio e no P.S.) — não duas ações.
- [LIDO 2026-10-27: LC p44] A chamada lembra o resultado desejado ("o quadro e o decorado"), não o trabalho, o pagamento e o
  curso ("a furadeira").

## Regras de decisão
- **Uma ação principal por tela ou peça**; a secundária (se existir) é visualmente secundária e serve a outro estágio
  (ex.: "Ver preços" ao lado de "Começar grátis").
- **Página longa → a mesma ação no herói, depois da prova e no fim** (≤ 3); nunca entre todos os blocos (tópico 28;
  doc 25 §1.4).
- **Rótulo = resultado desejado**, no idioma do benefício ("Começar a emitir notas"), não o trabalho ("Cadastrar-se").
- **Ao lado do botão, uma linha que tira o maior medo** (sem cartão, cancela quando quiser, resposta em 1 dia útil).
- **Visível sem rolar a 375 px** no herói; em PDP no celular, barra de ação fixa só se não cobrir foco nem conteúdo.
- **Funciona sem JS:** `<form method="post" action>` ou `<a href>` real; depois do POST, 303 para a origem.
- **E-mail: uma ação**, repetida no P.S. se for longo; a peça inteira prepara esse clique (laço problema–solução).
- **Público quente → ação no topo; frio → ação depois da prova** (conceito 55); ambos têm a ação no herói, mas o frio
  é conduzido por "Ver como funciona" (âncora) como secundária.

## Como vira interface
- `<form method="post" action="/assinar"><button>Começar teste de 14 dias</button></form>` + `<p>Sem cartão. Cancela
  quando quiser.</p>`; contraste e tamanho de ponto focal (conceito [08](08-enfase-e-ponto-focal.md)).
- Modelos de chamada e de laço problema–solução: [`03_conhecimento/copy/02-estruturas-e-formulas/estruturas-de-argumento.md`](../../copy/02-estruturas-e-formulas/estruturas-de-argumento.md)
  e [`03_conhecimento/copy/02-estruturas-e-formulas/sequencias-de-email.md`](../../copy/02-estruturas-e-formulas/sequencias-de-email.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [lightcopy-2023](../../copy/08-por-fonte/lightcopy-2023.md) · [tyson4d-mega-curso](../../copy/08-por-fonte/tyson4d-mega-curso.md).

## Tokens e componentes
- Variantes de botão `primario`/`secundario`/`terciario` com contraste distinto; só uma `primario` por região.
- Peças: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 1–2 (form sem JS, PRG, botão que diz o que
  acontece); [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passo 1 (hierarquia de ações);
  [hydrogen](https://github.com/Shopify/hydrogen) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) e [dawn](https://github.com/Shopify/dawn) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) (form de carrinho com 303); `04_recursos/ferramentas/auditoria-botoes-campos.py` (mais de
  um primário por tela); `04_recursos/starter_kit/*` (herói com 2 CTAs).

## Piso técnico
- Botão é `<button>` (ação) ou `<a>` (navegação), nunca `div`; alvo ≥ 44 px; foco visível.
- Sem JS obrigatório; barra fixa com `padding-bottom` reservado e `scroll-padding-bottom`.
- Contraste AA do rótulo; texto de apoio ligado por `aria-describedby` quando é condição.

## Evidência de mercado
- [LIDO 2026-10-28: stripe.com (PT-BR), linear.app, notion.com/pricing] Padrão comum de duas ações com pesos
  diferentes: Stripe "Comece já" + "Fale com a equipe de vendas"; Linear "Get started" + "Contact sales", repetidas na
  chamada final; Notion "Get started" nos planos pagos e "Contact Sales" só no Enterprise. Visual dos botões não
  conferido [SEM VISUAL 2026-10-28: só texto].
- [LIDO 2026-10-28: shopify.com] Contraexemplo parcial: a ação principal "Start for free" não tem, no texto lido, linha
  de risco ao lado (sem cartão, duração do teste); o título é de visão, não de trabalho (ver conceito 49).
- [OBSERVADO 2026-10-23: doc 25 §5.7] 4 de 20 PDPs com barra de ação fixa no rodapé do celular; outras 3 usam o rodapé para
  empurrar o app (desvia da ação).

## Como medir
1. **Contagem:** `python -I 04_recursos/ferramentas/auditoria-botoes-campos.py <app>` e leitura da landing. Limiar: 1 primário por
   tela; ≤ 3 repetições da mesma ação na página; e-mail com 1 destino.
2. **Visibilidade:** `node 04_recursos/ferramentas/capturar-telas.mjs` a 375 px. Limiar: ação e linha de segurança na primeira dobra.
3. **Sem JS:** desligue JS e conclua a ação. Limiar: funciona e volta com 303.
4. **Olhos semicerrados** (doc 30 M28): o primeiro elemento que aparece é a ação ou o título.
5. Taxa de clique ÷ visitas antes × depois (conceito 61).

## Treino
1. Num e-mail com 4 links, escolha a ação única e reescreva o fechamento com laço problema–solução. Entrega: antes ×
   depois.
2. Escreva 5 rótulos de CTA para o mesmo produto: 2 de "furadeira" e 3 de "quadro"; teste com 5 pessoas qual dá mais
   vontade de clicar.
3. Converta um CTA feito com `onClick` num `<form>` com PRG no `04_recursos/starter_kit/nextjs`.

## Tensões e erros comuns
- **Repetir × focar:** repetição demais vira ruído (doc 25 §1.4); de menos, a ação some na página longa.
- Duas ações primárias; "Saiba mais" como principal; botão fantasma no herói; CTA que pede o trabalho ("Preencha o
  formulário") em vez do ganho; pop-up que interrompe antes de qualquer valor.

## Onde aplicar
- **Landing:** uma ação, 3 pontos, linha de segurança.
- **Loja:** "Adicionar à sacola" com preço; barra fixa no celular sem cobrir foco.
- **SaaS/painel:** primário por tela é a tarefa principal; vazio com uma ação.
- **App:** botão principal no alcance do polegar; um por tela.
- **E-mail:** um destino; P.S. repete a mesma ação.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [28](../../topicos/28-receita-nova-landing-page.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
- **Docs:** [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [hydrogen](https://github.com/Shopify/hydrogen) · [dawn](https://github.com/Shopify/dawn)
- **Ferramentas:** [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py) · [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Ordem do argumento](55-ordem-do-argumento.md) · [Atrito: pedir pouco](59-atrito.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md)
- **Em tensão com:** [Ordem do argumento](55-ordem-do-argumento.md)
- **Quem aponta para cá:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Ações e affordance](27-acoes-e-affordance.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Ordem do argumento](55-ordem-do-argumento.md) · [Atrito: pedir pouco](59-atrito.md)
<!-- ligacoes:fim -->
