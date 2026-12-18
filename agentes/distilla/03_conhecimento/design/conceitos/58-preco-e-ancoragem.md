---
id: preco-e-ancoragem
titulo: "Preço e ancoragem"
familia: conversao
grupo: oferta
pergunta: "a pessoa entende quanto paga, pelo quê, comparado a quê, e qual o risco — antes de decidir?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 31 R05 (preço escondido, 'a partir de', faixas com destaque, anual por padrão com desconto escrito, unidade definida, colunas na primeira dobra) — 2026-10-24"
  - "doc 25 §1.5 (Copyhackers: página de preço — título, descrição de plano, oferta, prova, FAQ) — 2026-10-23"
  - "doc 26 C08 (custo total perto da compra), C16 (plano mostrado conforme o status de quem vê) — 2026-10-23"
  - "03_conhecimento/copy/FONTES.md: LC p45–55 (quadro, furadeira, decorado; bônus de valor real; 'custa' × 'custaria'; ancoragem com o ganho da pessoa; garantia; preço transparente), T4D passos 5, 8 e 21 (valor percebido > preço; pilha de valor; proposta única) — 2026-10-27"
  - "Wise, página de preços (wise.com/gb/pricing) — 2026-10-28"
medidas:
  - "preço (ou 'a partir de' com valor) e duração do teste visíveis sem formulário | inspeção da página de preço | seção Como medir"
  - "toda âncora de comparação é real e verificável (preço público de alternativa, custo atual da pessoa) | inventário de âncoras | seção Como medir"
  - "conversão por plano e taxa de escolha do plano destacado, antes × depois | GrowthBook/PostHog ou analytics no servidor | conceito 61"
topicos: [36, 28]
docs: [25, 26, 31]
repos: [growthbook, nextjs-subscription-payments, next-saas-stripe-starter, saas-starter, SaaS-Boilerplate]
vm: []
ferramentas: []
toolkits: []
starter_kit: []
links: [ecommerce-conversao.md]
mcp: [@growthbook/mcp]
conceitos: [especificidade, objecao-e-resposta, prova-e-confianca, experimentacao]
tensoes: [prova-e-confianca]
---

# 58 — Preço e ancoragem

## Em uma frase
O preço é julgado por comparação: a página mostra o valor (o resultado que a pessoa quer) antes do custo, compara com
uma alternativa real que a pessoa conhece, diz o preço sem truque e reduz o risco com garantia por extenso.

## Quando importa e quando não usar
- Importa em página de preço, planos, pilha de oferta de landing, checkout, upsell, renovação e retenção.
- Sinais: "fale com vendas" em tudo num produto de autosserviço; teste grátis sem duração; unidade que ninguém entende;
  "de R$ 997 por R$ 97" sem nunca ter custado 997; bônus que ninguém quer; preço só no fim de um vídeo.
- Venda assistida (contrato grande, B2B complexo) pode esconder preço de propósito — e então a ação principal é
  "agendar demonstração" (doc 31 R05).

## O que a evidência diz
- [LIDO 2026-10-24: doc 31 R05, legenda] Preço escondido irrita quem compara; em autosserviço, "a partir de R$ X" e duração do teste;
  3 faixas crescentes com um destaque ("mais escolhido"); anual por padrão com o desconto em %; unidade definida na
  hora; tabela detalhada em sanfona; colunas na primeira dobra com fonte legível.
- [OBSERVADO 2026-10-23: doc 25 §1.5] Página de preço: título que não seja "Preços", descrição de plano que chama o público,
  oferta clara, prova perto da decisão, FAQ de objeção.
- [TRANSCRIÇÃO OFICIAL 2026-10-23: doc 26 C16] O plano mostrado depende do status de quem vê (entrada, upgrade, retenção).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C08] 55% abandonaram por custo extra alto; custo total perto do botão.
- [LIDO 2026-10-27: LC p45–51] **Quadro, furadeira, decorado:** o quadro é o resultado que a pessoa paga para ter; a furadeira é o
  método (como ela chega lá, e onde está a diferença); o decorado são os desejos paralelos e específicos. Produto que
  traz **eficiência** (mais rápido, menos dor, mais barato) vende mais caro; sem isso, perde para o maior ou o mais
  barato. "O elemento mais poderoso é o produto ser bom."
- [LIDO 2026-10-27: LC p51–55] Oferta = entregáveis + preço + bônus. Bônus só com valor percebido real (algo que alguém já pagou)
  e explicado com benefício e prova; dizer "custa", nunca "custaria" (o condicional é mentira percebida); ancorar com
  o ganho ou a economia da própria pessoa, não com comparações bobas ("menos que um cafezinho"); garantia mais forte
  quanto menos conhecido você é; preço transparente às vezes vence o "497".
- [LIDO 2026-10-27: T4D passos 5 e 8] Ninguém compra pelo que vale; compra quando percebe valor maior que o preço. Pilha de valor
  (cada item com seu valor, total × preço). Comparar e contrastar com alternativas.
- [LIDO 2026-10-27: T4D passo 21] Proposta única de venda (garantia de resultado ou "não paga") reduz risco; exige filtrar quem
  entra.

## Regras de decisão
- **Autosserviço → preço visível** (ou "a partir de R$ X/mês") e duração do teste; "fale com vendas" só no plano
  empresa.
- **3 planos (no máximo 4)** com nomes que dizem para quem; **um destaque** ("mais escolhido") — e só se for verdade
  (doc 31 R05).
- **Unidade nova definida ao lado do número** (tooltip), não no FAQ.
- **Anual por padrão só se o desconto estiver escrito em %** e o mensal a um clique.
- **Âncora real:** compare com algo que a pessoa paga hoje (planilha + horas, concorrente com preço público, custo do
  problema) — com a conta mostrada; nunca "valor de R$ X" inventado.
- **"De R$ X por R$ Y" só se X foi o preço praticado** (registro de quando); senão, mostre só Y.
- **Bônus só com valor percebido real**, explicado como entregável; se é parte óbvia do produto, não é bônus.
- **Garantia por extenso colada no preço** (prazo, condição, como pedir).
- **Custo total antes do último passo** (frete, taxa, imposto); nada aparece só no fim.
- **Plano exibido conforme o status** (não assinante → entrada; assinante → upgrade; saindo → retenção).

## Como vira interface
- Cartões de plano com `<fieldset>`/`radio` (escolha única) ou links reais; alternância anual/mensal como link ou
  `radio` sem JS; tabela de recursos com `<details>` por categoria.
- Como montar oferta e âncora: [`03_conhecimento/copy/05-oferta-e-objecoes/oferta-quadro-furadeira-decorado.md`](../../copy/05-oferta-e-objecoes/oferta-quadro-furadeira-decorado.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [lightcopy-2023](../../copy/08-por-fonte/lightcopy-2023.md) · [tyson4d-mega-curso](../../copy/08-por-fonte/tyson4d-mega-curso.md).

## Tokens e componentes
- Componentes `Plano`, `SeletorPeriodo`, `TabelaRecursos`, `Garantia`; preço formatado por `Intl.NumberFormat`.
- Peças: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 2, 5 e 7 (custo ao lado, garantia,
  escolha única como cartões); [tópico 28](../../topicos/28-receita-nova-landing-page.md); [growthbook](https://github.com/growthbook/growthbook) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) e
  `@growthbook/mcp` (testar destaque, período e texto do botão — conceito 61).

## Piso técnico
- Preço em texto (não imagem), com moeda e período no nome acessível ("R$ 39 por mês").
- Tabela com `th scope`; destaque não depende só de cor; seleção funciona sem JS.
- Proibido pré-marcar adicional pago (doc 25 §1.4, GoDaddy) e esconder renovação.

## Evidência de mercado
- [LIDO 2026-10-28: wise.com/gb/pricing] Taxas listadas logo de cara ("a partir de" um percentual, com a condição de
  cada uma), âncora contra quem esconde a margem no câmbio e link para o documento padronizado de tarifas exigido pelo
  regulador — transparência de preço usada como argumento.
- [OBSERVADO 2026-10-23: doc 25 §5.6] Gumroad avisa antes da renovação; Boticário diz "frete válido só para este produto".

## Como medir
1. **Inspeção da página de preço:** preço/"a partir de", duração do teste, unidade definida, garantia ao lado, custo
   total antes do fim. Limiar: 5 de 5.
2. **Inventário de âncoras:** cada comparação com fonte e data. Limiar: 100% reais.
3. **Teste com 5 pessoas:** "quanto você pagaria por mês e por quê?". Limiar: ≥ 4 de 5 dizem o valor certo e o plano
   para elas.
4. Com tráfego: escolha do plano destacado e conversão por plano antes × depois (GrowthBook/PostHog).

## Treino
1. Escreva quadro, furadeira e decorado de um produto real (3 decorados específicos). Entrega: tabela + título de
   oferta derivado.
2. Refaça a página de preço de uma ferramenta de IA com unidade ambígua: defina a unidade em ≤ 12 palavras e escreva
   a âncora com a conta.
3. Audite uma pilha de valor pública: quais valores são verificáveis? Reescreva sem os inventados.

## Tensões e erros comuns
- **Ancoragem × confiança:** pilha de valor com números inventados e "de/por" falso derrubam a prova
  ([57](57-prova-e-confianca.md)) e podem violar o CDC.
- Comparação boba; bônus de enfeite; preço só no fim do vídeo; desconto "só hoje" perpétuo; plano destacado que não é
  o mais escolhido.

## Onde aplicar
- **Landing:** oferta com quadro primeiro, preço e garantia juntos.
- **Loja:** custo total e frete perto da compra; "de/por" só real.
- **SaaS/painel:** 3 planos, unidade definida, anual com % escrito, upgrade conforme o status.
- **App:** compra no app com plano adequado ao status; aviso antes da cobrança recorrente.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [28](../../topicos/28-receita-nova-landing-page.md)
- **Docs:** [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [growthbook](https://github.com/growthbook/growthbook) · [nextjs-subscription-payments](https://github.com/vercel/nextjs-subscription-payments) · [next-saas-stripe-starter](https://github.com/mickasmt/next-saas-stripe-starter) · [saas-starter](https://github.com/nextjs/saas-starter) · [SaaS-Boilerplate](https://github.com/ixartz/SaaS-Boilerplate)
- **Links:** [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md)
- **MCPs:** [@growthbook/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Especificidade: número, data, custo](50-especificidade.md) · [Objeção e resposta](53-objecao-e-resposta.md) · [Prova e confiança](57-prova-e-confianca.md) · [Experimentação](61-experimentacao.md)
- **Em tensão com:** [Prova e confiança](57-prova-e-confianca.md)
- **Quem aponta para cá:** [Especificidade: número, data, custo](50-especificidade.md) · [Objeção e resposta](53-objecao-e-resposta.md) · [Prova e confiança](57-prova-e-confianca.md) · [Experimentação](61-experimentacao.md)
<!-- ligacoes:fim -->
