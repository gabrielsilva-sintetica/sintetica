# Links — sites e apps de grandes marcas estudados

> Massa de links do repositório (ver [README](README.md)). Uma tabela por rodada e tipo; a ficha completa (grade de
> observação, capturas no Drive) está no doc de origem. Grandes varejistas respondem 403 a scripts (proteção contra
> robôs): o status aqui diz se o servidor respondeu, não se a página é boa. Padrões transversais:
> [tópico 36](../topicos/36-padroes-de-grandes-marcas.md).

## Rodada 5 — e-commerce e conversão: sites (doc 25 §3)
| Link | O que é | Doc de origem | Conferido em | Status |
|---|---|---|---|---|
| [Amazon](https://www.amazon.com.br/) | varejo (EUA/BR): carrinho e "Comprar agora" em `<form method="post">`; data de entrega | 25 | 2026-10-24 | 200 |
| [Apple Store](https://www.apple.com/br/store) | tecnologia: cada etapa da compra é uma pergunta + "Precisa de ajuda?" | 25 | 2026-10-24 | 200 |
| [Nike](https://www.nike.com.br/) | esporte: CSP com `unsafe-inline`/`unsafe-eval`; captura bloqueada | 25 | 2026-10-24 | 200 |
| [Zara](https://www.zara.com/br/) | moda (Espanha): pt-PT no site BR; barra de ação fixa a 375 px | 25 | 2026-10-24 | 200 |
| [Mercado Livre](https://www.mercadolivre.com.br/) | marketplace: CSP com nonce + `strict-dynamic`; busca GET; canal de acessibilidade | 25 | 2026-10-24 | 200 |
| [Natura](https://www.natura.com.br/) | beleza (BR): "97% recomendam" com contagem; sem `main` | 25 | 2026-10-24 | 200 |
| [Farfetch](https://www.farfetch.com/br/) | luxo: único `h1` da home é o do aviso de cookies | 25 | 2026-10-24 | 200 |
| [ASOS](https://www.asos.com/) | moda (UK): "Load more" é link `?page=2`; tamanho em `<select>` | 25 | 2026-10-24 | 200 |
| [IKEA](https://www.ikea.com/us/en/) | casa: garantias perto do botão; 82 regras de reduced motion | 25 | 2026-10-24 | 200 |
| [Sephora](https://www.sephora.com/) | beleza: aviso honesto de não entrega no país | 25 | 2026-10-24 | 200 |
| [Allbirds](https://www.allbirds.com/) | calçados: o botão diz o passo que falta ("SELECT A SIZE") | 25 | 2026-10-24 | 200 |
| [Glossier](https://www.glossier.com/) | beleza: preço no botão "Add to bag"; POST nativo; pausa no carrossel | 25 | 2026-10-24 | 200 |
| [Uniqlo](https://www.uniqlo.com/us/en/) | moda (Japão): janela de entrega com datas; variante na URL | 25 | 2026-10-24 | 200 |
| [H&M](https://www2.hm.com/en_gb/index.html) | moda (Suécia): link de seção e botão de menu separados | 25 | 2026-10-24 | 200 |
| [Netshoes](https://www.netshoes.com.br/) | esporte (BR): cupom com "Copiar" e validade; tabela de entrega | 25 | 2026-10-24 | 200 |
| [Renner](https://www.lojasrenner.com.br/) | moda (BR): "Não sei meu CEP"; sem landmarks | 25 | 2026-10-24 | 200 |
| [Patagonia](https://www.patagonia.com/) | outdoor: sala de espera para robôs | 25 | 2026-10-24 | 200 |
| [O Boticário](https://www.boticario.com.br/) | beleza (BR): "Portal do Revendedor" + "Quero Revender" no topo | 25 | 2026-10-24 | 200 |
| [Shopify (vendas)](https://www.shopify.com/br) | SaaS: cadastro com um campo (e-mail), POST | 25 | 2026-10-24 | 200 |
| [Americanas](https://www.americanas.com.br/) | varejo (BR): CEP sem `inputmode`; "pular" para `main` inexistente | 25 | 2026-10-24 | 200 |

## Rodada 5 — e-commerce e conversão: apps e plataformas (doc 25 §4)
| Link | O que é | Doc de origem | Conferido em | Status |
|---|---|---|---|---|
| [Amazon Shopping](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.amazon.mShop.android.shopping) | loja: 4,2 · 1 bi+ downloads | 25 | 2026-10-24 | 200 |
| [Mercado Livre (app)](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.mercadolibre) | loja: cupons com "Aplicar" por cupom | 25 | 2026-10-24 | 200 |
| [Shopee](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.shopee.br) | loja: regra do cupom de frete em texto; web bloqueada | 25 | 2026-10-24 | 200 |
| [iFood](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=br.com.brainweb.ifood) | loja: grade de categorias + endereço no topo | 25 | 2026-10-24 | 200 |
| [Rappi](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.grability.rappi) | loja + web: galeria do BR com lojas do México | 25 | 2026-10-24 | 200 |
| [Airbnb](https://www.airbnb.com.br/) | web: preço total no cartão; nota em texto | 25 | 2026-10-24 | 200 |
| [Booking.com](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.booking) | loja + web: busca de 3 campos | 25 | 2026-10-24 | 200 |
| [Uber](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.ubercab) | loja + web: opções como cartões de escolha única | 25 | 2026-10-24 | 200 |
| [Nubank](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.nu.production) | loja + web: uma vantagem por tela | 25 | 2026-10-24 | 200 |
| [Inter](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=br.com.intermedium) | loja + web: atalhos Pix / Pagar / Cartão | 25 | 2026-10-24 | 200 |
| [PicPay](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.picpay) | loja + web: alternância PF × PJ no topo | 25 | 2026-10-24 | 200 |
| [Nike App](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.nike.omega) | loja: ficha em pt-PT na loja brasileira | 25 | 2026-10-24 | 200 |
| [Zara App](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.inditex.zara) | loja: galeria em espanhol na loja BR | 25 | 2026-10-24 | 200 |
| [Magalu](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.luizalabs.mlapp) | loja: cupom só no app | 25 | 2026-10-24 | 200 |
| [Shopify (admin)](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.shopify.mobile) | loja: edição de produto com estado no topo | 25 | 2026-10-24 | 200 |
| [Stripe Checkout (demo)](https://checkout.stripe.dev/) | demo: moeda adaptativa; cupom como chip | 25 | 2026-10-24 | 200 |
| [Mercado Pago](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.mercadopago.wallet) | loja: saldo com "olho" para esconder | 25 | 2026-10-24 | 200 |
| [Hotmart](https://hotmart.com/pt-br) | web: números de escala no topo | 25 | 2026-10-24 | 200 |
| [Kiwify](https://kiwify.com.br/) | web: "Taxas" é o 1º item do menu; CTA repetido 6 vezes | 25 | 2026-10-24 | 200 |
| [Gumroad](https://gumroad.com/) | web: aviso 1 dia antes da renovação | 25 | 2026-10-24 | 200 |
