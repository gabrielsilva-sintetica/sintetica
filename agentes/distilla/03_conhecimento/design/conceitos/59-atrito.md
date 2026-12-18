---
id: atrito
titulo: "Atrito: pedir pouco"
familia: conversao
grupo: acao
pergunta: "o que estamos pedindo (campos, passos, dados, decisões) é o mínimo para entregar o valor agora?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 25 §1.2 (Baymard: 11,3 campos em média × 8 necessários; cinco cortes), §1.10 (NN/g: tirar o 'lodo' da decisão) — 2026-10-23"
  - "doc 26 C01–C03 (compra sem conta visível, cobrança igual à entrega já marcada, dizer para que serve o dado), C20 (pirâmide de confiança) — 2026-10-23"
  - "tópico 36 passo 6 (pedir pouco, dizer para quê, nunca pôr na URL) — 2026-10-24"
  - "03_conhecimento/copy/FONTES.md: T4D passos 3 e 21 (confusão é o maior inimigo da ação; formulário de aplicação como filtro proposital), DES nº 38 (levantar a mão: pedir um gesto pequeno antes do grande) — 2026-10-27"
  - "Baymard: Checkout Optimization — Minimize Form Fields (2024-06-26), lido na fonte — 2026-10-28"
  - "Stripe Docs: Collect customer phone numbers; Shopify Help: checkout form options — 2026-10-28"
medidas:
  - "campos obrigatórios ≤ o necessário para entregar o valor (checkout ≤ 8; lead ≤ 3) | contagem no formulário | seção Como medir"
  - "todo dado pessoal obrigatório com dica de uso | auditoria-botoes-campos.py + leitura | tópico 36 passo 6"
  - "abandono por campo/etapa antes × depois | analytics por campo (PostHog) | conceito 61"
topicos: [36, 23, 35]
docs: [25, 26]
repos: [cal-diy, formbricks, medusa-dtc-starter, saleor-storefront, payload]
vm: []
ferramentas: [auditoria-botoes-campos.py]
toolkits: []
starter_kit: [nextjs]
links: [formularios-e-seguranca.md, ecommerce-conversao.md]
mcp: [@posthog/mcp]
conceitos: [microcopy-de-acao, mensagens-de-erro-e-sistema, chamada-para-acao, fluxo-e-tarefa, formularios, primeiro-uso, estabilidade-visual, seguranca-e-terceiros, decisao-registrada-e-medicao]
tensoes: []
---

# 59 — Atrito: pedir pouco

## Em uma frase
Cada campo, passo, decisão e dado pedido custa uma parte de quem chegou: peça só o que entrega o valor agora, deixe o
resto para depois, diga para que serve cada dado e trate o caso da maioria como padrão.

## Quando importa e quando não usar
- Importa em cadastro, captura de lead, checkout, onboarding, convite, formulário de contato, pedido de permissão.
- Sinais: conta obrigatória para comprar; telefone sem motivo; "Nome" e "Sobrenome" separados; cobrança repetindo a
  entrega; escolha entre muitas opções em texto corrido; senha pedida antes de mostrar valor.
- O **como** do formulário (componentes, validação, acessibilidade) é da família UX (conceito de formulários, a ligar
  no merge); aqui é **quanto** se pede e **quando**.
- Atrito proposital existe: qualificar lead caro (aplicação antes de uma chamada), confirmar ação destrutiva. É
  decisão escrita, não acidente.

## O que a evidência diz
- [LIDO 2026-10-28: Baymard, "Checkout Optimization: Minimize Form Fields", 2024-06-26 (URL nova em /research-articles/)]
  Confirmado na fonte: média de 11,3 campos em 2024 (11,8 em 2021; 12,7 em 2019); a maioria dos sites precisa de 8;
  17% já abandonaram por complexidade. Os cinco cortes e quantos sites não os fazem: nome em campo único (89%),
  complemento escondido (75%), cupom escondido (35%), cobrança escondida quando igual (24%), conta só na confirmação
  (84%). (O doc 25 §1.2 os marcava como não confirmados; errata no merge.) Cinco
  cortes: um campo "Nome"; "Complemento" atrás de link; "Cupom" escondido; cobrança escondida quando igual; conta
  depois.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C01] Comprar sem conta precisa ser a opção mais visível (palavra "visitante", botão, topo);
  escolha antes do e-mail.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C02] "Igual ao endereço de entrega" já marcado e campos escondidos (tira 30–40% dos campos
  [NÃO CONFIRMADO 2026-10-27]); exceções: presente, B2B, retirada.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C03] 14% nunca dariam telefone; quem é obrigado inventa número; frase curta com o uso ao
  lado, ou opcional, ou sai.
- [LIDO 2026-10-23: doc 25 §1.10] "Sludge": em vez de empurrões, tirar o lodo da decisão (comparação lado a lado, calculadora).
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C20] Pirâmide de confiança: não pedir dado pessoal antes de valor, nem financeiro antes de
  confiança.
- [LIDO 2026-10-27: T4D passo 3] Confusão é o maior inimigo da ação: muitas opções, ninguém clica.
- [LIDO 2026-10-27: T4D passo 21] Formulário de aplicação como filtro **proposital** quando a oferta exige perfil (garantia de
  resultado) — atrito que protege a entrega.
- [LIDO 2026-10-27: DES nº 38] "Levantar a mão": pedir um gesto pequeno ("responda 'quero'") separa quem está pronto, antes do
  pedido grande. Em produto: microcompromisso antes do cadastro completo.

## Regras de decisão
- **Para cada campo: "sem isto, não consigo entregar o valor agora?"** Não → opcional, depois do valor, ou fora.
- **Checkout: ≤ 8 campos no total** e os 5 cortes da Baymard aplicados (doc 25 §1.2, confirmado na fonte: [LIDO 2026-10-28: Baymard
  2024-06-26] — 8 bastam na maioria; média 11,3).
- **Lead: ≤ 3 campos** (nome, contato, 1 qualificador) [INFERÊNCIA 2026-10-28: sem fonte primária; indícios fracos —
  NP Digital 2024 (404 páginas) e Docalytics via Contently apontam queda de conversão a partir de 4–6 campos; um
  número atribuído à HubSpot não teve o original encontrado]. Trate como hipótese a testar (conceito 61).
- **Conta depois:** compra/uso sem conta é o caminho mais visível; criar conta na confirmação.
- **Caso da maioria é o padrão** (já marcado), exceção a um clique.
- **Dado pessoal obrigatório diz para quê** ao lado; dado pessoal nunca vai para a URL.
- **Escolha com 2–4 opções que pedem explicação → cartões de rádio** com "para quem é"; > 4 → `select` ou busca.
- **Pirâmide:** valor → e-mail → dado pessoal → pagamento, nessa ordem; senha e pagamento por último.
- **Atrito proposital só com motivo escrito** (qualificação, segurança, ação irreversível) e com a pessoa sabendo por
  quê ("Respondemos em 1 dia útil se for um bom encaixe").
- **Microcompromisso antes do grande** quando o pedido é alto (escolher objetivo → ver plano → criar conta).

## Como vira interface
- Formulário com o mínimo; "Adicionar complemento" e "Tenho cupom" como `<details>`; cobrança escondida por `:has()`
  da caixa marcada; pré-preenchimento por URL só com dado não pessoal (Cal.diy).
- Microcopy de pedido e de motivo: [`03_conhecimento/copy/06-microcopy-e-interface/microcopy-de-acao-erro-e-sistema.md`](../../copy/06-microcopy-e-interface/microcopy-de-acao-erro-e-sistema.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [engenharia-social](../../copy/08-por-fonte/engenharia-social.md).

## Tokens e componentes
- Componentes `Campo` com `dica` (uso do dado) e marca "(opcional)"; `CartaoDeEscolha` (radio).
- Peças: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 6–7; [tópico 23](../../topicos/23-formularios-e-upload.md);
  [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passos 3–3b; `04_recursos/starter_kit/nextjs/components/ui/ContactForm.tsx`
  (3 campos + honeypot); `04_recursos/ferramentas/auditoria-botoes-campos.py` (campos sensíveis sem `autocomplete`/`inputMode`);
  [cal-diy](https://github.com/calcom/cal.diy) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) (pré-preenchimento editável), [formbricks](https://github.com/formbricks/formbricks) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) (pergunta curta no produto).

## Piso técnico
- `autocomplete` correto em todo campo pessoal; teclado certo (`inputmode`); rótulo visível.
- Funciona sem JS (POST + 303; valores repostos sem URL).
- Opcional dito no rótulo, não só por ausência de asterisco.

## Evidência de mercado
- [LIDO 2026-10-28: Stripe Docs, "Collect customer phone numbers"] A Stripe orienta a só pedir telefone se ele for
  necessário à transação; quando ativado, o campo vira obrigatório — por isso vem desligado.
- [LIDO 2026-10-28: Shopify Help Center, "Editing the checkout form options"] O lojista escolhe nome em campo único
  ("só sobrenome") ou nome e sobrenome; empresa e complemento podem ser "não incluir", "opcional" ou "obrigatório"
  (com aviso de que obrigatório ou ausente pode impedir compras); telefone de entrega vem **opcional** por padrão.
- [LIDO 2026-10-28: Baymard, 2024-06-26] Os 5 cortes acima, com a proporção de sites que não os fazem.
- [OBSERVADO 2026-10-24: doc 25 §5.1, tópico 36 passo 1] Shopify: cadastro em POST nativo; Amazon e Glossier: compra em `<form>`.

## Como medir
1. **Contagem:** campos obrigatórios por formulário. Limiar: lead ≤ 3; checkout ≤ 8; cada extra com motivo escrito.
2. **Motivo do dado:** `auditoria-botoes-campos.py` + leitura. Limiar: 100% dos dados pessoais obrigatórios com dica.
3. **Funil por campo:** abandono e tempo por campo (PostHog; `@posthog/mcp`). O campo com mais abandono é o próximo
   corte.
4. Teste com 5 pessoas: alguém pergunta "por que precisam disso?" — limiar: zero.

## Treino
1. Reduza um formulário público de cadastro ao mínimo; entregue a lista de campos com "fica / opcional / depois / sai"
   e o motivo.
2. Reescreva a etapa de conta de um checkout com "visitante" como opção principal.
3. Desenhe um microcompromisso (1 pergunta) antes de um cadastro de 6 campos.

## Tensões e erros comuns
- **Qualificar × converter:** marketing quer mais campos para qualificar; cada um custa conversão. Decida pelo custo de
  um lead ruim × lead perdido, e escreva a decisão (conceito 64, decisão registrada — a ligar no merge).
- Campo obrigatório "por via das dúvidas"; conta obrigatória; pré-marcar adicional pago; dado pessoal na URL.

## Onde aplicar
- **Landing:** lead com ≤ 3 campos; "o que acontece depois" ao lado.
- **Loja:** compra sem conta em destaque; cobrança igual já marcada; cupom escondido.
- **SaaS/painel:** cadastro com e-mail; resto no primeiro uso.
- **App:** permissões no momento do uso, com porquê.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [23](../../topicos/23-formularios-e-upload.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md)
- **Docs:** [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [cal-diy](https://github.com/calcom/cal.diy) · [formbricks](https://github.com/formbricks/formbricks) · [medusa-dtc-starter](https://github.com/medusajs/dtc-starter) · [saleor-storefront](https://github.com/saleor/storefront) · [payload](https://github.com/payloadcms/payload)
- **Ferramentas:** [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [formularios-e-seguranca.md](../../../04_recursos/links/formularios-e-seguranca.md) · [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md)
- **MCPs:** [@posthog/mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Mensagens de erro e de sistema](52-mensagens-de-erro-e-sistema.md) · [Chamada para ação](56-chamada-para-acao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Formulários](28-formularios.md) · [Primeiro uso](31-primeiro-uso.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
- **Quem aponta para cá:** [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Formulários](28-formularios.md) · [Primeiro uso](31-primeiro-uso.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Microcopy de ação e rótulo](51-microcopy-de-acao.md) · [Mensagens de erro e de sistema](52-mensagens-de-erro-e-sistema.md) · [Chamada para ação](56-chamada-para-acao.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
<!-- ligacoes:fim -->
