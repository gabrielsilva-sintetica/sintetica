# Links — sites e apps de grandes marcas estudados

> Massa de links do repositório (ver [README](README.md)). Uma tabela por rodada e tipo; a ficha completa (grade de
> observação, capturas no Drive) está no doc de origem. Grandes varejistas respondem 403 a scripts (proteção contra
> robôs): o status aqui diz se o servidor respondeu, não se a página é boa. Padrões transversais:
> [tópico 36](../../03_conhecimento/topicos/36-padroes-de-grandes-marcas.md).

## Rodada 5 — e-commerce e conversão: sites (doc 25 §3)
| Link | O que é | Doc de origem | Conferido em | Status |
|---|---|---|---|---|
| [Amazon](https://www.amazon.com.br/) | varejo (EUA/BR): carrinho e "Comprar agora" em `<form method="post">`; data de entrega | 25 | 2026-10-24 | 202 |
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

## Rodada 6 — tecnologia e SaaS: sites (doc 27 §3)
| Link | O que é | Doc de origem | Conferido em | Status |
|---|---|---|---|---|
| [Apple (BR)](https://www.apple.com/br/) | hardware: par Saiba mais/Comprar por produto; menu sem aria-expanded | 27 | 2026-10-24 | 200 |
| [Google Store](https://store.google.com/us/) | hardware: sem loja BR (seletor com 38 bandeiras sem alt) | 27 | 2026-10-24 | 200 |
| [Microsoft (BR)](https://www.microsoft.com/pt-br) | software: cookies Aceitar/Rejeitar/Gerenciar de mesmo peso | 27 | 2026-10-24 | 200 |
| [Samsung (BR)](https://www.samsung.com/br/) | hardware: "Skip to content" em inglês; 0 reduced motion | 27 | 2026-10-24 | 200 |
| [Datadog](https://www.datadoghq.com/) | observabilidade: mockup de painel denso no herói | 27 | 2026-10-24 | 200 |
| [Netlify](https://www.netlify.com/) | nuvem: "Rejeitar Todos" primeiro no banner de cookies | 27 | 2026-10-24 | 200 |
| [RD Station](https://www.rdstation.com/) | marketing/CRM (BR): h1 diferente do título visível | 27 | 2026-10-24 | 200 |
| [Notion](https://www.notion.com/) | produtividade: preço com 17 <details> | 27 | 2026-10-24 | 200 |
| [Figma](https://www.figma.com/) | design: "Select plan" 3× com o mesmo nome | 27 | 2026-10-24 | 200 |
| [Framer](https://www.framer.com/) | sites: 12 campos sem rótulo; corpo 12 px no celular | 27 | 2026-10-24 | 200 |
| [Webflow](https://webflow.com/) | sites: menu é DIV; 6× "Open Dialog" | 27 | 2026-10-24 | 200 |
| [GitHub](https://github.com/) | dev: cadastro = 1 campo em form GET; 48 regras reduced motion | 27 | 2026-10-24 | 200 |
| [Atlassian](https://www.atlassian.com/) | colaboração: "Rejeitar todos" nos cookies | 27 | 2026-10-24 | 200 |
| [Slack (BR)](https://slack.com/intl/pt-br/) | comunicação: "pular" quebrado; botão "Pausar animação" | 27 | 2026-10-24 | 200 |
| [Dropbox](https://www.dropbox.com/) | arquivos: um CTA; "ou compre agora" como secundário em texto | 27 | 2026-10-24 | 200 |
| [Airtable](https://www.airtable.com/) | dados: campo de prompt de IA no herói; 191 regras reduced motion | 27 | 2026-10-24 | 200 |
| [Superhuman](https://superhuman.com/) | e-mail: sem h1 | 27 | 2026-10-24 | 200 |
| [Raycast](https://www.raycast.com/) | produtividade: nenhum landmark | 27 | 2026-10-24 | 200 |
| [Anthropic](https://www.anthropic.com/) | IA: h1 = parágrafo da missão; 102 regras reduced motion | 27 | 2026-10-24 | 200 |
| [Cloudflare (BR)](https://www.cloudflare.com/pt-br/) | nuvem: telefone de vendas no topo | 27 | 2026-10-24 | 200 |

## Rodada 6 — tecnologia e SaaS: apps e plataformas (doc 27 §4)
| Link | O que é | Doc de origem | Conferido em | Status |
|---|---|---|---|---|
| [Notion (app)](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=notion.id) | loja: 4,8 · 10 mi+; `/` blocos, atalhos Markdown | 27 | 2026-10-24 | 200 |
| [Figma (app)](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.figma.mirror) | loja: 4,4 · 5 mi+; painel de atalhos destaca os já usados | 27 | 2026-10-24 | 200 |
| [Linear (app)](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=app.linear) | loja: 4,9; declara não coletar dado nenhum | 27 | 2026-10-24 | 200 |
| [Slack (app)](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.Slack) | loja: 4,9 · 50 mi+; notificações por canal e agenda | 27 | 2026-10-24 | 200 |
| [Discord](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.discord) | loja: 4,5 · 500 mi+ | 27 | 2026-10-24 | 200 |
| [Zoom Workplace](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=us.zoom.videomeetings) | loja: 4,4 · 1 bi+; não compartilha dados | 27 | 2026-10-24 | 200 |
| [Google Docs](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.google.android.apps.docs.editors.docs) | loja: 4,9 · 1 bi+ | 27 | 2026-10-24 | 200 |
| [Gmail](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.google.android.gm) | loja: 4,4 · 10 bi+; "Cancelar envio" 5–30 s | 27 | 2026-10-24 | 200 |
| [Microsoft Teams](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.microsoft.teams) | loja: 4,8 · 500 mi+ | 27 | 2026-10-24 | 200 |
| [Trello](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.trello) | loja: 4,5 · 10 mi+ | 27 | 2026-10-24 | 200 |
| [Asana](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.asana.app) | loja: 4,5 · 5 mi+ | 27 | 2026-10-24 | 200 |
| [Miro](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.realtimeboard) | loja: 4,7 · 5 mi+ | 27 | 2026-10-24 | 200 |
| [Canva](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.canva.editor) | loja: 4,9 · 500 mi+ | 27 | 2026-10-24 | 200 |
| [VS Code — Command Palette](https://code.visualstudio.com/docs/getstarted/userinterface) | doc: Ctrl+Shift+P; `?` lista comandos | 27 | 2026-10-24 | 200 |
| [Raycast — Action Panel](https://manual.raycast.com/action-panel) | doc: atalho escrito à direita de cada ação | 27 | 2026-10-24 | 200 |
| [1Password](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.onepassword.android) | loja: 4,9 · 1 mi+ | 27 | 2026-10-24 | 200 |
| [Todoist](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.todoist) | loja: 4,9 · 10 mi+; Quick Add em linguagem natural | 27 | 2026-10-24 | 200 |
| [Calendly](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.calendly.app) | loja: 4,9 · 1 mi+ | 27 | 2026-10-24 | 200 |
| [Jira Cloud](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.atlassian.android.jira.core) | loja: 4,7; atalhos podem ser desligados | 27 | 2026-10-24 | 200 |
| [HubSpot](https://play.google.com/store/apps/details?hl=pt_BR&gl=BR&id=com.hubspot.android) | loja: 4,5 · 1 mi+ | 27 | 2026-10-24 | 200 |

## Rodada 7 — moda, arte e cultura: sites (doc 29 §0.3)
| Link | O que é | Doc de origem | Conferido em | Status |
|---|---|---|---|---|
| [Gucci](https://www.gucci.com/) | luxo: sem loja no Brasil; cookies com "Continuar sem aceitar" | 29 | 2026-10-24 | 200 |
| [Louis Vuitton](https://br.louisvuitton.com/) | luxo: Nuxt + AEM; herói com fetchpriority; fallback de fonte ajustado; 0 reduced motion | 29 | 2026-10-24 | 403 |
| [Prada](https://www.prada.com/br/pt.html) | luxo: AEM Edge Delivery + Vue; sem h1; View Transitions e scroll-driven | 29 | 2026-10-24 | 200 |
| [Hermès](https://www.hermes.com/br/pt/) | luxo: Angular 21 + web components; dois "pular"; estado no nome acessível | 29 | 2026-10-24 | 200 |
| [Chanel](https://www.chanel.com/br/) | luxo: Next.js; sem h1; fallback "arial-adjusted" | 29 | 2026-10-24 | 200 |
| [Balenciaga](https://www.balenciaga.com/pt-br) | luxo: SFCC + Livestory; h1 vazio; Akamai Bot Manager | 29 | 2026-10-24 | 200 |
| [Farm Rio](https://www.farmrio.com.br/) | moda BR: VTEX + deco.cx; 37 regras de reduced motion; 46 scripts | 29 | 2026-10-24 | 200 |
| [COS](https://www.cos.com/) | moda: Next.js + Storyblok; tela dividida com dois h1; alt descritivo | 29 | 2026-10-24 | 200 |
| [Acne Studios](https://www.acnestudios.com/) | moda: SFCC; "pular" aponta para o cabeçalho; herói de meia tela | 29 | 2026-10-24 | 200 |
| [Osklen](https://www.osklen.com.br/) | moda BR: VTEX + deco.cx; herói com fetchpriority | 29 | 2026-10-24 | 200 |
| [MoMA](https://www.moma.org/) | museu: Sanity + Swiper; herói sem alt; 62 scripts | 29 | 2026-10-24 | 200 |
| [Tate](https://www.tate.org.uk/) | museu: Craft + Slick; Queue-it; trilho de slides de 6480 px | 29 | 2026-10-24 | 200 |
| [Rijksmuseum](https://www.rijksmuseum.nl/) | museu: página enxuta (115 KB); 42 regras de reduced motion | 29 | 2026-10-24 | 200 |
| [The Met](https://www.metmuseum.org/) | museu: Next.js + Sanity + IIIF; só GTM de terceiro | 29 | 2026-10-24 | 429 |
| [Louvre](https://www.louvre.fr/) | museu: Next.js + Drupal headless; herói com loading=lazy | 29 | 2026-10-24 | 200 |
| [MASP](https://masp.org.br/) | museu BR: Webflow; 6 h1 e 0 landmarks | 29 | 2026-10-24 | 200 (→ masp.com.br) |
| [Pentagram](https://www.pentagram.com/) | design: grade de portfólio, GSAP + Flickity, uma fonte | 29 | 2026-10-24 | 200 |
| [A24](https://a24films.com/) | cinema: Next.js + Shopify; @container, :has(), text-wrap; só OneTrust | 29 | 2026-10-24 | 200 |
| [Serpentine](https://www.serpentinegalleries.org/) | galeria: Vue + Algolia; um h1 por cartão | 29 | 2026-10-24 | 200 |
| [It’s Nice That](https://www.itsnicethat.com/) | editorial de design: sem h1, sem main/nav | 29 | 2026-10-24 | 200 |

## Rodada 7 — moda, arte e cultura: apps e plataformas (doc 29 §0.4)
| Link | O que é | Doc de origem | Conferido em | Status |
|---|---|---|---|---|
| [Instagram](https://play.google.com/store/apps/details?id=com.instagram.android) | social: 5 bi+ instalações, 4,49 | 29 | 2026-10-24 | 200 |
| [Pinterest](https://play.google.com/store/apps/details?id=com.pinterest) | inspiração visual: 1 bi+, 4,53 | 29 | 2026-10-24 | 200 |
| [Behance](https://play.google.com/store/apps/details?id=com.behance.behance) | portfólio criativo (Adobe): 4,83, sem anúncio | 29 | 2026-10-24 | 200 |
| [VSCO](https://play.google.com/store/apps/details?id=com.vsco.cam) | edição de foto e vídeo: 100 mi+, 4,44 | 29 | 2026-10-24 | 200 |
| [Lightroom](https://play.google.com/store/apps/details?id=com.adobe.lrmobile) | edição de foto (Adobe): 100 mi+, 4,67 | 29 | 2026-10-24 | 200 |
| [Spotify](https://play.google.com/store/apps/details?id=com.spotify.music) | música: 1 bi+, 4,55 | 29 | 2026-10-24 | 200 |
| [Apple Music](https://play.google.com/store/apps/details?id=com.apple.android.music) | música: 100 mi+, 4,17 | 29 | 2026-10-24 | 200 |
| [SoundCloud](https://play.google.com/store/apps/details?id=com.soundcloud.android) | áudio: 100 mi+, 4,79 | 29 | 2026-10-24 | 200 |
| [Letterboxd](https://play.google.com/store/apps/details?id=com.letterboxd.letterboxd) | cinema social: 10 mi+, 3,76 | 29 | 2026-10-24 | 200 |
| [Tumblr](https://play.google.com/store/apps/details?id=com.tumblr) | social e arte: 100 mi+, 4,66 | 29 | 2026-10-24 | 200 |
| [TikTok](https://play.google.com/store/apps/details?id=com.zhiliaoapp.musically) | vídeo curto: 1 bi+, 4,38 | 29 | 2026-10-24 | 200 |
| [Artsy](https://play.google.com/store/apps/details?id=net.artsy.app) | mercado de arte: 4,80, sem anúncio | 29 | 2026-10-24 | 200 |
| [Google Arts & Culture](https://play.google.com/store/apps/details?id=com.google.android.apps.cultural) | acervos de museus: 10 mi+, 4,05 | 29 | 2026-10-24 | 200 |
| [Adobe Express](https://play.google.com/store/apps/details?id=com.adobe.spark.post) | criação rápida (Adobe): 100 mi+, 4,61 | 29 | 2026-10-24 | 200 |
| [Cosmos](https://play.google.com/store/apps/details?id=so.cosmos.www) | inspiração visual: 1 mi+, 4,79 | 29 | 2026-10-24 | 200 |
| [Are.na](https://www.are.na/) | pesquisa visual em canais (app na.are.sander; ficha não coletada) | 29 | 2026-10-24 | 200 |
| [Dribbble](https://dribbble.com/) | vitrine de design: sem app oficial no Android (a loja mostra cópias) | 29 | 2026-10-24 | 202 |
| [Procreate](https://procreate.com/) | ilustração: só iPad (a loja Android mostra cópias) | 29 | 2026-10-24 | 200 |
| [Vogue Runway](https://www.vogue.com/fashion-shows) | desfiles: não aparece na loja brasileira | 29 | 2026-10-24 | 200 |
| [Unsplash](https://unsplash.com/) | banco de fotos: sem app oficial no Android | 29 | 2026-10-24 | 401 |
