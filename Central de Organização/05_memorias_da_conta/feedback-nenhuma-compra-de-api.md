---
name: feedback-nenhuma-compra-de-api
description: "Nunca comprar crédito, plano ou recarga de API nem ligar faturamento; só deixar configurado e explicar o que cada chave cobra"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 0665d357-766f-43b5-9786-e927d41855cf
  modified: 2026-10-29T23:20:48.694Z
---

Em 2026-10-29 o Gabriel disse: "Eu não quero que você faça nenhum tipo de compra, de API, nada do tipo. Só deixa tudo configurado, caso aquele faturamento depois." Ele também quer saber exatamente, de cada serviço, o que é só conexão e o que cobra por requisição.

**Why:** ele decide os gastos. Chave criada sem crédito não custa nada e fica pronta para quando ele faturar.

**How to apply:**
- Crie e grave chaves (env privado, Fly, Grok) quando ele pedir, mas nunca adicione crédito, forma de pagamento, auto top-up nem faturamento.
- Diga sempre o tipo de cada chave:
  - modelo, cobrada por requisição;
  - gasta o plano;
  - só acesso.
- Referência: `docs/ambiente/CHAVES_DE_API_POR_SERVICO.md`.
- Ligação: [[chaves-de-api-pelo-navegador]].
