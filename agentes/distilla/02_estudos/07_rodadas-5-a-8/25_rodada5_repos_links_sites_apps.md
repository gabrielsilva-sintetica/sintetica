# 25 — Rodada 5: Conversão, e-commerce e landing pages (repositórios, links, sites e apps)

> Estudo de 2026-10-23, sessão de pesquisa 5A. Foco: página de produto (PDP), carrinho e checkout, landing page, prova
> social, copy de conversão e formulários curtos — sempre perguntando o que disso funciona **sem JS obrigatório e com CSP
> estrita** (o alvo de aplicação é um portal de parceiros: página de captação por link, cadastro "Seja parceiro", landing pages geridas).
>
> Não repete os docs 10–24: nenhum dos 10 repositórios, links, sites ou apps foi estudado antes (NN/g e Baymard já estavam
> na base só como home e artigos de busca/CEP; aqui entram artigos novos). O vídeo da rodada fica no doc 26.
>
> Partes: **10 repositórios** clonados raso/sparse em `05_terceiros/repos_ref/` e medidos por grep; **10 links**; **20 sites de grandes
> marcas** vistos no navegador embutido a 1440 px e 375 px (home + até 2 páginas públicas), com capturas no Drive;
> **20 apps/plataformas** vistos sem instalar nada (web pública, galeria do Google Play, demo oficial); **2 MCPs** com
> aperto de mão.
>
> Marcas: **[LIDO]** código/doc oficial; **[MEDIDO]** contado ou rodado por mim nesta data; **[OBSERVADO]** visto na
> interface em 2026-10-23 (largura indicada; "d" = 1440 px, "375" = celular); **[NÃO CONFIRMADO]** dito na fonte, não
> verificado; **[INFERÊNCIA]** conclusão minha. Origem de app: **web** (site público), **loja** (galeria e ficha do Google
> Play, pt-BR/BR), **demo** (demo oficial).

| Clone | Commit | Data | Licença | Versão / canal |
|---|---|---|---|---|
| `05_terceiros/repos_ref/vercel-shop` (sparse: `app`, `components`, `lib`, `agent`, `.agents`) | `f4c2d46` | 2026-10-14 | MIT | template `2026.10.0` (sucessor do `vercel/commerce`, arquivado) |
| `05_terceiros/repos_ref/medusa-dtc-starter` (sparse: `apps/storefront`) | `204130a` | 2026-10-22 | MIT | `@dtc/storefront` 1.0.3 (sucessor do `nextjs-starter-medusa`, arquivado) |
| `05_terceiros/repos_ref/saleor-storefront` (sparse: `src`, `docs`, `skills`) | `a6e357a` | 2026-10-20 | **FSL-1.1-ALv2** | "Paper" 0.1.0 (template) |
| `05_terceiros/repos_ref/hydrogen` (sparse: `packages/hydrogen/src`, `templates/react-router`) | `9b81fff` | 2026-10-23 | MIT | `@shopify/hydrogen` 2026.10.2 (≥ 2 semanas: 2026.10.0, de 2026-10-09) |
| `05_terceiros/repos_ref/dawn` (sparse: `sections`, `snippets`, `assets`, `layout`, `templates`, `locales`) | `0522253` | 2026-10-22 | **licença própria da Shopify (só temas Shopify)** | tema de referência |
| `05_terceiros/repos_ref/payload` (sparse: `templates/ecommerce`, `packages/plugin-{ecommerce,form-builder,mcp}`) | `aebbf75` | 2026-10-23 | MIT | main 4.0.0-beta.4; npm `latest` 3.92.0 (≥ 2 semanas: 3.90.2) |
| `05_terceiros/repos_ref/formbricks` (sparse: `packages/{surveys,survey-ui,js-core}`) | `f77455c` | 2026-10-23 | AGPLv3 no geral; **MIT** nas pastas clonadas | `@formbricks/js` 5.1.0 (2026-09-21) |
| `05_terceiros/repos_ref/growthbook` (sparse: `packages/sdk-js`, `packages/sdk-react`) | `7c856b5` | 2026-10-23 | MIT (fora das pastas `enterprise`) | `@growthbook/growthbook` 1.8.0 (2026-09-29) |
| `05_terceiros/repos_ref/posthog-js` (sparse: `packages/browser/src`, `packages/next`, `packages/mcp`) | `670189f` | 2026-10-23 | Apache-2.0 | `posthog-js` 1.438.21 publicada hoje; ≥ 2 semanas: 1.438.6 |
| `05_terceiros/repos_ref/cal-diy` (sparse: `packages/features/{bookings,form-builder}`) | `0f19cc4` | 2026-10-19 | MIT | `calcom/cal.com` agora redireciona para `calcom/cal.diy` |

## 0. Resumo

### 0.1 Repositórios (10)
| # | Item | Para quê | Sem JS / CSP [MEDIDO] | Para um produto com área logada |
|---|---|---|---|---|
| 2.1 | Vercel Shop | loja Shopify em Next 16 com agente e "superfície para máquinas" | 57/268 arquivos `'use client'`; 4 `style=`; carrinho por formulário POST | `/llms.txt` e Markdown por página |
| 2.2 | Hydrogen (SDK) | carrinho, busca e checkout Shopify agnósticos de framework | formulário de carrinho com `method="post"` + **303 para a página de origem** | padrão PRG confirmado |
| 2.3 | Medusa DTC starter | vitrine Next + checkout em etapas na URL | 60 `'use client'`; rótulo flutuante **sem `id` no campo** | anti-padrão a evitar |
| 2.4 | Saleor "Paper" | vitrine Next + checkout e página de pedido por link assinado | 175/661 `'use client'`; FSL | regra do "link mostra o resumo, dado pessoal só depois de reconhecer" |
| 2.5 | Dawn | tema Shopify "HTML primeiro" | 0 `'use client'`; carrinho e compra por `<form>`; 54 `style=` (variáveis CSS) | só padrão (licença restrita) |
| 2.6 | Payload (ecommerce, form builder, MCP) | CMS com loja, construtor de formulários e MCP embutido | form builder **sem `autocomplete`**; largura de campo vira `style` | não adotar o form builder como está |
| 2.7 | Formbricks (surveys) | pesquisa no produto (NPS, CSAT) | Preact; `<style>` com **nonce de CSP** | pesquisa curta pós-ação, se um dia houver |
| 2.8 | GrowthBook (SDK) | testes A/B e flags | avaliação no servidor possível; editor visual muda o DOM no cliente | A/B no servidor com Flags SDK (doc 23) |
| 2.9 | PostHog (browser) | analytics de produto, replay, pesquisas | 102 `style=` (widgets); `cookieless_mode` | só se a métrica pelo servidor não bastar |
| 2.10 | Cal.diy (booker, form builder) | agendamento com formulário curto | pré-preenchimento pela URL; framer-motion com `useReducedMotion` | pré-preencher pela query string |

### 0.2 Links (10)
| # | Link | O que leva | Atualização | `llms.txt` |
|---|---|---|---|---|
| 1.1 | GoodUI.org | 673 testes A/B com amostra e **poder estatístico** | teste mais novo 2026-10-13 | 404 |
| 1.2 | Baymard — "Checkout Optimization: Minimize Form Fields" | 11,3 campos em média × 8 necessários | 2024-06-26; URL migrou de `/blog/` para `/research-articles/` | **200 (90 KB)** |
| 1.3 | CXL — "AI for CRO research" | o que automatizar com IA na pesquisa de conversão | 2026-08-20 | 403 (Cloudflare) |
| 1.4 | Growth.Design | estudos de caso de psicologia aplicada | ativo | **200 (13 KB), com seção para agentes e `/markdown`** |
| 1.5 | Copyhackers — página de preços SaaS | 5 áreas esquecidas da página de preços | 2025-03 | 404 |
| 1.6 | Really Good Emails | 12 mil e-mails por categoria (carrinho abandonado, pós-compra…) | diário | **200 (1,7 KB)** |
| 1.7 | Landingfolio | galeria por seção + **MCP remoto com token** | © 2026 | 404 |
| 1.8 | Lapa Ninja | 7,3 mil landing pages por setor | ativo | 403 |
| 1.9 | Unbounce Conversion Benchmark Report | mediana 6,6% em 41 mil páginas | dados de 2024 | 404 |
| 1.10 | NN/g — "Clean the Sludge from Decision-Making Workflows" | tirar atrito de decisão em vez de empurrar | 2024-07-26 | 404 |

### 0.3 Sites de grandes marcas (20) — [OBSERVADO] 2026-10-23
| # | Site | País / setor | Páginas | Captura no Drive | Destaque |
|---|---|---|---|---|---|
| 3.1 | Amazon | EUA / BR, varejo | home, PDP | [d](https://drive.google.com/file/d/1RQDMdjdb21JOpCnA6GF-KGtPNt0a8xaI/view) · [375](https://drive.google.com/file/d/1WPHWEbxnku7_x3_UJsGyptTxhND_Wjr3/view) | carrinho e "Comprar agora" são `<form method="post">` |
| 3.2 | Apple Store | EUA / BR, tecnologia | store, compra iPhone | [d](https://drive.google.com/file/d/1WaVoH36mlXFkjmxNLt92CdhcopQ0_Rhx/view) · [375](https://drive.google.com/file/d/1_R1heJ3mBSvMgJSetE-OjoZrJEMapj7K/view) | cada etapa é uma pergunta + "Precisa de ajuda?" |
| 3.3 | Nike | EUA / BR, esporte | home | bloqueada (403) | CSP com `'unsafe-inline' 'unsafe-eval'` |
| 3.4 | Zara | Espanha / BR, moda | home, lista, PDP | bloqueada (403) | pt-PT no site BR ("Saltar…") |
| 3.5 | Mercado Livre | Argentina / BR, marketplace | home | bloqueada (403) | CSP com nonce + `strict-dynamic`; busca GET |
| 3.6 | Natura | Brasil, beleza | home, lista, PDP | [d](https://drive.google.com/file/d/1WdMf1kTNO1HjxYbSgR-sK3LwbHFzSktA/view) · [375](https://drive.google.com/file/d/1-ekF9ldAAPcZnkxAgdGYTGGAkQ8uxZpB/view) | "97% recomendam" + "economize R$" |
| 3.7 | Farfetch | Reino Unido / BR, luxo | home, lista | bloqueada (403) | único `h1` da home é o do aviso de cookies |
| 3.8 | ASOS | Reino Unido, moda | lista, PDP | bloqueada (403) | "Load more" é link `?page=2`; tamanho em `<select>` |
| 3.9 | IKEA | Suécia / EUA, casa | home, lista, PDP | [d](https://drive.google.com/file/d/105lr1TGXtYBKBD6OkImbRji-5gK2DN6o/view) · [375](https://drive.google.com/file/d/11rTzbXY49UtcsevN1BEiHzG1u5mGNhIA/view) | garantias perto do botão; 82 regras de reduced motion |
| 3.10 | Sephora | França / EUA, beleza | home | bloqueada (403) | aviso honesto "não entregamos no seu país" |
| 3.11 | Allbirds | EUA, calçados | home, PDP | [d](https://drive.google.com/file/d/1lJr8JBby-7nSkaOEMICl9QLcmgWr7aCw/view) · [375](https://drive.google.com/file/d/1spp-2P07w0GnkO6POquJfRwFyTrUXE7D/view) | botão diz o passo que falta ("SELECT A SIZE") |
| 3.12 | Glossier | EUA, beleza | home, 404, PDP | [d](https://drive.google.com/file/d/1BjxuQxV2KJVb9G7uSawxG_LC7xt9AGhv/view) · [375](https://drive.google.com/file/d/1IFdxQJ2zz_FE7r1_EaYMYAG91VBsqfp6/view) | "Add to bag" com o preço no botão; POST nativo |
| 3.13 | Uniqlo | Japão / EUA, moda | home, lista, PDP | bloqueada (403) | janela de entrega com datas; variante na URL |
| 3.14 | H&M | Suécia / Reino Unido, moda | home, PDP | bloqueada (403) | link "WOMEN" + botão "WOMEN MENU" separados |
| 3.15 | Netshoes | Brasil, esporte | home, PDP | bloqueada (403) | cupom com "Copiar" e validade; tabela de entrega |
| 3.16 | Renner | Brasil, moda | home, lista, PDP | [d](https://drive.google.com/file/d/1FzTODbSBqI7nRIxK1b5_HY2lYgmBtF8p/view) · [375](https://drive.google.com/file/d/1poS_2dlaPauA2Ihpkm4qKnNGxhxTkQsq/view) | "Não sei meu CEP"; nenhum `main`/`nav`/`footer` |
| 3.17 | Patagonia | EUA, outdoor | home | bloqueada (sala de espera) | sala de espera com `action` apontando para `file:///Users/…` |
| 3.18 | O Boticário | Brasil, beleza | home, PDP | bloqueada (403) | "Portal do Revendedor" + "Quero Revender" no topo |
| 3.19 | Shopify (página de vendas) | Canadá / BR, SaaS | home, preços | [d](https://drive.google.com/file/d/1_3r7ksWjB9xRWm92CLjpg8gvnKnQdZDF/view) · [375](https://drive.google.com/file/d/1cgRcnbeCvfhMkqLj2m4twU-pItXq7Z2f/view) | cadastro com **um campo** (e-mail), POST |
| 3.20 | Americanas (substitui Magalu) | Brasil, varejo | home, lista | não capturada (entrou depois do lote) | campo de CEP sem `inputmode`; widget de acessibilidade sobreposto |

### 0.4 Apps e plataformas (20)
| # | App | Origem | Nota / avaliações / downloads (loja) [OBSERVADO] | Destaque |
|---|---|---|---|---|
| 4.1 | Amazon Shopping | loja | 4,2 · 4,74 mi · 1 bi+ | galeria fraca (tela de abertura como captura) |
| 4.2 | Mercado Livre | loja | 4,9 · 27,9 mi · 500 mi+ | tela de cupons com "Aplicar" por cupom |
| 4.3 | Shopee | loja; web bloqueada (verificação de tráfego) | 4,8 · 7,71 mi · 100 mi+ | regra do cupom de frete explicada em texto |
| 4.4 | iFood | loja | 4,7 · 13,5 mi · 100 mi+ | grade de categorias + endereço no topo |
| 4.5 | Rappi | loja + web ([d](https://drive.google.com/file/d/1LevIw-KcLj7WmebqWJ72Y-EkOgdS-rK6/view) · [375](https://drive.google.com/file/d/1dYfcD919qCbNv6_9VLwk9xMJLyI7AWYN/view)) | 4,0 · 2,38 mi · 100 mi+ | galeria do Brasil com lojas do México |
| 4.6 | Airbnb | web ([d](https://drive.google.com/file/d/110ZiYBi0PZKlqY66ssUZ3nHLtmE93je0/view) · [375](https://drive.google.com/file/d/1rynReB-dag5bEOV_Rh1-m7jzbYc_Nr1U/view)) | — | **preço total** no cartão; nota em texto |
| 4.7 | Booking.com | loja + web ([d](https://drive.google.com/file/d/1L0QwcSxnWayVS_j5PRoN0POwPFjSfUCK/view) · [375](https://drive.google.com/file/d/1cgRSekTzkqigXxqVyCwgrjoG-QZ86381/view)) | 4,9 · 6,49 mi · 500 mi+ | busca de 3 campos; modal de login na 1ª visita (375) |
| 4.8 | Uber | loja + web ([d](https://drive.google.com/file/d/1KKNgsP9qqG_MPgQvJ-mCmr0THmA9eUbh/view) · [375](https://drive.google.com/file/d/1-aPPsqMP_3xuGU-5m5-MdUOJR5uFeWWe/view)) | 4,9 · 20,2 mi · 1 bi+ | opções como cartões de escolha única |
| 4.9 | Nubank | loja + web ([d](https://drive.google.com/file/d/1BQKLgQU_knzoqdOSSHafcyGUCwmwoj9a/view) · [375](https://drive.google.com/file/d/14NpvU014uCUk9gAo8DBfnJMnlsqCd0DO/view)) | 4,8 · 5,95 mi · 100 mi+ | uma vantagem por tela |
| 4.10 | Inter | loja + web ([d](https://drive.google.com/file/d/1LUwE1s9nxZaTDY_UNYIskpxc0iEu3pSw/view) · [375](https://drive.google.com/file/d/1N10Q1nRBiBHRS5LDf_-8-J9zyKvjLDzS/view)) | 4,8 · 5,02 mi · 100 mi+ | atalhos Pix / Pagar / Cartão |
| 4.11 | PicPay | loja + web ([d](https://drive.google.com/file/d/1Tcpy1E_a29t7kfsjBNjMgHYgvrOsWKXI/view) · [375](https://drive.google.com/file/d/16TSQ6f6MQrE-G5rOVVzzlAy4njwOA-Y5/view)) | 4,6 · 2,71 mi · 100 mi+ | alternância PF × PJ no topo |
| 4.12 | Nike App | loja | 4,4 · 1,08 mi · 100 mi+ | ficha em pt-PT na loja brasileira |
| 4.13 | Zara App | loja | 4,9 · 870 mil · 50 mi+ | galeria em espanhol na loja brasileira |
| 4.14 | Magalu | loja (web bloqueada) | 4,8 · 1,7 mi · 100 mi+ | cupom só no app ("APP20") |
| 4.15 | Shopify (admin, app) | loja | 4,5 · 74,2 mil · 10 mi+ | edição de produto com estado no topo |
| 4.16 | Stripe Checkout | demo ([d](https://drive.google.com/file/d/1NEyLeQ8GptDkrWenyCfJK5Jx6BauM1m0/view) · [375](https://drive.google.com/file/d/1N4SYNWEO0b9mIlak5kfH7nNnTml0U3HO/view)) | — | moeda adaptativa; cupom como chip |
| 4.17 | Mercado Pago | loja | 4,9 · 15 mi · 100 mi+ | saldo com "olho" para esconder |
| 4.18 | Hotmart | web ([d](https://drive.google.com/file/d/1RevdMFpAbnYquZqP53mXHMD8p3zcHT43/view) · [375](https://drive.google.com/file/d/1po6OV6M4HPbjRlcJQ4t-bUKWXuB5liqE/view)) | — | números de escala no topo |
| 4.19 | Kiwify | web ([d](https://drive.google.com/file/d/1aOgkWmwgikRsp-9tvcefOP2l0Nslq-QH/view) · [375](https://drive.google.com/file/d/1FSAgtsSSF7aT10EMhNijmQ3AjLCiu19p/view)) | — | "Taxas" é o 1º item do menu |
| 4.20 | Gumroad | web ([d](https://drive.google.com/file/d/1jPPMKNr7TrzWOvexGGshv25jW9YWUDE5/view) · [375](https://drive.google.com/file/d/1TQAWXboVGVWqqrnAy0F59zAYrT9Ds2t8/view)) | — | "avisamos 1 dia antes da renovação" |

### 0.5 MCPs — aperto de mão [MEDIDO]
| Servidor (versão fixada, data) | Licença | Resposta | Ferramentas | Observação |
|---|---|---|---|---|
| `@shopify/dev-mcp@1.16.0` (2026-09-25) | ISC | `shopify-dev-mcp 1.16.0` | 5: `feedback`, `learn_shopify_api`, `search_docs_chunks`, `validate`, `validate_theme` | rodado com `OPT_OUT_INSTRUMENTATION=true` (desliga a telemetria) |
| `@growthbook/mcp@2.2.0` (2026-10-06) | MIT | `GrowthBook MCP Thin 2.2.0` | 4: `growthbook_api_read`, `growthbook_api_write`, `growthbook_list_skills`, `growthbook_read_skill` | subiu com `GB_API_KEY`/`GB_EMAIL` fictícios; a 2.x é "fina" (leitura e escrita genéricas) |
| Landingfolio MCP (remoto, HTTP) | — | **não testado** | 10 anunciadas | exige conta e token; a resposta de exemplo traz `next_steps` dirigidos ao agente (superfície de instrução embutida) |
| `@stripe/mcp` | MIT | **não testado** | — | última versão 0.3.3 de 2026-03; pede chave de API real |
| `@posthog/mcp` 0.23.0 | MIT | não se aplica | — | **não é servidor MCP**: é o SDK de analytics para quem escreve servidores MCP |

---

## 1. Links

### 1.1 GoodUI.org
- **O que é:** base de testes A/B publicados (673 até o teste #673, de 2026-10-13), agrupados por tela (home/landing,
  produto, lista, checkout, cadastro) e por etiqueta (formulário, título, preço, pop-up, prova social…) [OBSERVADO].
- **O que ensina de graça:** cada teste mostra **tamanho da amostra e poder estatístico a 5% de MDE** (efeito mínimo
  detectável); o resultado em si aparece como "X.X%" para quem não assina [OBSERVADO]. Ex.: o teste do relógio de
  contagem regressiva no checkout teve 27 mil visitas e 99,9% de poder; o de "entrega no dia seguinte" teve 34 mil e
  só 57,1%.
- **Leva para o projeto:** antes de citar "teste X aumentou Y%", olhe o poder. Teste com pouco tráfego (como o Portal)
  não detecta efeito pequeno: decidir por pesquisa e heurística, não por A/B [INFERÊNCIA].

### 1.2 Baymard — "Checkout Optimization: Minimize Form Fields" (2024-06-26)
- A URL `baymard.com/blog/checkout-flow-average-form-fields` agora redireciona para `/research-articles/…` [MEDIDO].
- **Números [LIDO 2026-10-28, URL `/research-articles/checkout-flow-average-form-fields`]:** checkout médio com 11,3 campos; 8 bastam; 17% já abandonaram por complexidade.
- **Cinco cortes:** um campo "Nome" só (89% dos sites não fazem; 42% digitaram o nome inteiro em "Primeiro nome");
  esconder "Complemento" atrás de um link; esconder "Cupom"; esconder endereço de cobrança quando é igual; deixar a
  criação de conta para depois.
- **Leva:** o "Nome do responsável" do "Seja parceiro" já é campo único; "Nome fantasia" e "Atividade" opcionais podem ir
  para depois do cadastro [INFERÊNCIA].

### 1.3 CXL — "AI for CRO research: what to automate (and what not to)" (2026-08-20)
- Um agente fez a **revisão heurística** de 5 jornadas em ~30 min. Foi o método escolhido porque é o de menor evidência
  (uma ou duas pessoas, viés individual); entrevistas sintéticas ficaram fora.
- **Alerta:** a IA devolve notas exatas ("42%") que **parecem medição e são opinião**; ela checa urgência e prova social,
  mas não sabe se importam para aquele visitante.
- **Leva para o agente de otimização:** IA acelera triagem e geração de hipóteses; decisão continua com dado e pessoa.
  Uma frase do texto resume: "you're simply automating bad work faster" (CXL).

### 1.4 Growth.Design (estudos de caso)
- `llms.txt` de 13 KB com seção "For AI assistants and agents": permite ler e resumir, pede atribuição e oferece
  `/markdown` em cada estudo [MEDIDO]. Registrado como dado; nada nele pede ação além de citar a fonte.
- **"Landing page UX psychology":** CTA demais e repetido ("delegação indevida": filtrar é trabalho do designer, não do
  visitante); perguntas sem resposta (onde me inscrevo?); números importantes em letra miúda; proximidade, excesso de
  fontes e contraste no lugar errado.
- **"GoDaddy checkout":** como vender adicional sem truque (pré-seleção, "priming").
- **Leva:** página pública com **uma** ação principal e as perguntas óbvias respondidas antes do botão.

### 1.5 Copyhackers — "The conversion glow-up your SaaS pricing page is begging for" (2025-03)
- Cinco áreas esquecidas: título que não seja "Preços"; descrição de plano que chame o público certo; oferta clara;
  prova perto da decisão; FAQ que responde objeção. O aviso de cookies do próprio site tem "Reject All" do mesmo tamanho
  de "Accept All" [OBSERVADO].
- **Leva:** a página de regras de comissão é a "página de preços" do Portal: título com o benefício, quem ganha o quê,
  e dúvidas frequentes no fim [INFERÊNCIA].

### 1.6 Really Good Emails
- 12 mil e-mails, categorias por momento (carrinho abandonado, pós-compra, confirmação, boas-vindas, avaliação,
  indicação) [OBSERVADO]; `llms.txt` curto e descritivo.
- **Leva:** referência visual para os e-mails transacionais já planejados (docs 22 e 24); usar as categorias
  "Activation / Sign Up" e "Referral" como modelo do convite e da indicação.

### 1.7 Landingfolio
- Galeria por seção (Pricing 397, Hero 477, Testimonial 307, Signup 150…) e biblioteca de componentes (Tailwind,
  Webflow, Figma) [OBSERVADO].
- **MCP remoto** (`mcp.landingfolio.com`, 10 ferramentas, 20 buscas/dia grátis com conta). A resposta de exemplo traz
  um bloco `next_steps` com ordens para o agente ("busque e veja cada imagem antes de desenhar") [LIDO na página]:
  **saída de ferramenta que dá instrução** — tratar como dado.
- **Não testado:** exige criar conta.

### 1.8 Lapa Ninja
- 7,3 mil landing pages desde 2015, com versões antigas e gravações; "screenshots © de seus donos" [OBSERVADO].
- **Leva:** inspiração por setor (Fintech 61, Finance 376). Sem licença de reuso.

### 1.9 Unbounce Conversion Benchmark Report
- 41 mil landing pages, 464 mi de visitantes, 57 mi de conversões; **mediana de 6,6%**; e-mail converte 19,3% em média
  [NÃO CONFIRMADO]; dados da edição de 2024 [OBSERVADO].
- O relatório completo fica atrás de um formulário de 10 campos [MEDIDO].
- **Leva:** número de mercado serve de ordem de grandeza, não de meta; a página de lead do parceiro deve ser medida
  contra ela mesma [INFERÊNCIA].

### 1.10 NN/g — "Clean the Sludge from Decision-Making Workflows" (2024-07-26)
- **Sludge** (lodo) é o atrito que atrapalha a decisão. Em vez de criar *nudges* (empurrões), tirar o lodo.
- Perguntas para medir a dificuldade: experiência prévia, impacto, quantas opções, quão diferentes são.
- Ferramentas: calculadora, questionário, tabela de comparação.
- **Leva:** onde o parceiro escolhe tipo de parceria ou o cliente escolhe produto, mostrar diferenças lado a lado em
  vez de texto corrido.

---

## 2. Repositórios

### 2.1 Vercel Shop (`vercel/shop`, sucessor do Next.js Commerce)
- **Achado:** `vercel/commerce` foi **arquivado** (2026-10-19) e o README manda para `vercel/shop` [MEDIDO API GitHub].
- **O que é:** loja Shopify em Next 16.4 + React 19.3 + Tailwind 4.3 + Base UI 1.9 (shadcn), com "Shop Agent" (Eve)
  opcional [LIDO `package.json`, README].
- **Superfície para máquinas:** `/llms.txt`, representação **Markdown** de produto/coleção/busca (`app/md/`, reescrita
  no `proxy.ts`), Schema.org e sitemap. Ideia direta para conteúdo público [LIDO].
- **Formulários:** opções de variante são **links** (`option-picker.tsx`); o carrinho usa o `formProps` do Hydrogen,
  que dá `method="post"` e `action` ao `<form>` (§2.2) [LIDO].
- **Medido:** 57 de 268 arquivos com `'use client'`; 4 `style=`; 2 `prefers-reduced-motion`; 122 `aria-*` [MEDIDO].
- **Use:** como referência de `llms.txt`/Markdown por página. **Não use:** o agente de compras num portal B2B.

### 2.2 Hydrogen — SDK (`Shopify/hydrogen`)
- Virou **SDK agnóstico** (React, Vue) com skills para agentes sincronizadas por `npx @shopify/hydrogen skills sync`
  (gravadas em `.claude/skills` e `.agents/skills`, com hash e versão) [LIDO README].
- **Carrinho sem JS:** o servidor responde JSON a pedido JSON e **303 para a página de origem** a envio de formulário
  [LIDO `core/cart/server-handlers.ts`]. O cliente intercepta o `submit` só como melhoria.
- **WebMCP:** carrega o script de ferramentas da loja **só se** o navegador expõe `navigator.modelContext`
  [LIDO `shopify-scripts/webmcp.ts`].
- **Use:** como prova de que PRG (POST → 303) é o padrão das grandes lojas sem JS.

### 2.3 Medusa DTC starter (`medusajs/dtc-starter`)
- `nextjs-starter-medusa` foi **arquivado** em 2026-04; o README aponta para o `dtc-starter` [MEDIDO].
- **Checkout:** uma página com etapas na URL (`?step=address|delivery|payment|review`); endereço com `autocomplete`
  completo (`given-name`, `address-line1`, `postal-code`…) [LIDO].
- **Anti-padrão medido:** o `Input` usa rótulo flutuante com `htmlFor={name}`, mas no endereço de entrega **nenhum
  campo recebe `id`** (0 de 61 usos no arquivo) → rótulo não ligado ao campo; e `focus:outline-none focus:ring-0`
  [MEDIDO grep]. O botão de mostrar senha é só ícone.
- **Não use** o componente de campo como está.

### 2.4 Saleor "Paper" (`saleor/storefront`)
- **Licença: FSL-1.1-ALv2** (vira Apache depois de 2 anos); a API do GitHub mostra "NOASSERTION" e o `package.json`
  diz "SEE LICENSE IN LICENSE" [MEDIDO]. Armadilha clássica (METODO §5).
- **Checkout** com etapas na URL (`?step=contact|shipping|payment`), resumo do pedido em todo passo, visitante como
  caminho padrão e conta como "upgrade" depois [LIDO README e `skills/…/checkout-design-principles.md`].
- **Página do pedido por link** (`checkout-guest-order.md`): o link mostra **o resumo** (itens, total, situação);
  endereço, e-mail e rastreio só depois de reconhecer a pessoa (cookie curto, token assinado de 14 dias, e-mail que
  confere, ou login). "Pedido não existe" e "e-mail errado" têm a mesma resposta [LIDO].
- 21 regras de skill para agentes (`skills/saleor-paper-storefront/rules`) com números de mercado [NÃO CONFIRMADO].

### 2.5 Dawn (`Shopify/dawn`)
- **Licença restrita:** uso só para temas Shopify ("All other uses … strictly prohibited") [LIDO `LICENSE.md`]. Estudo de
  padrão, sem cópia.
- **HTML primeiro:** compra por `{% form 'product' %}` com botão `type="submit"`; carrinho é `<form action="/cart"
  method="post">` com `updates[]` e botão `name="checkout"` [LIDO].
- 0 `'use client'`, 444 `aria-*`, 156 `role=`, 9 regras de reduced motion; 54 `style=` (quase todos variáveis CSS como
  `--animation-order`, que uma CSP sem `'unsafe-inline'` em `style-src-attr` bloquearia) [MEDIDO].
- Mensagem de erro do formulário num `role="alert"` escondido que aparece no erro [LIDO].

### 2.6 Payload (template ecommerce, form builder, MCP)
- **Form Builder:** campos `text`, `email`, `select`, `checkbox`, `country`, `state`, `payment`…, com `width` em
  porcentagem; **nenhuma opção de `autocomplete`** [MEDIDO grep] e a largura vira `style={{ maxWidth }}` no template
  [LIDO `blocks/Form/Width`].
- **Plugin MCP:** acesso padrão = `Boolean(req.user)` (só usuário logado), ferramentas por coleção [LIDO].
- Versões: main 4.0.0-beta.4; npm `latest` 3.92.0 (1 dia) → fixar 3.90.2 [MEDIDO npm].
- **Não use** o form builder para formulários públicos sem acrescentar `autocomplete` e trocar a largura por classe.

### 2.7 Formbricks — surveys (`formbricks/formbricks`)
- **Licença mista:** AGPLv3 no repositório, **MIT** em `packages/surveys`, `survey-ui`, `js` [LIDO `LICENSE`].
- Renderizador em Preact; elementos NPS, CTA, rating, consentimento, contato [LIDO].
- **CSP:** `setNonce()` aplica o nonce a todos os `<style>` do renderizador, CSS customizado entra por `textContent`
  (nunca `innerHTML`) e a falha de CSP vira mensagem clara [LIDO `lib/custom-css.ts`].
- **Use:** se um dia houver pesquisa pós-ação no Portal, este é o modelo de compatibilidade com CSP.

### 2.8 GrowthBook — SDK JS
- MIT fora das pastas `enterprise` [LIDO]. SDK sem dependências além de `dom-mutator` (usado pelo editor visual, que
  muda o DOM no navegador) [LIDO `package.json`].
- `GrowthBookClient` serve a muitos usuários no servidor; *sticky bucketing* mantém a variante [LIDO].
- **Use:** só com avaliação no servidor (via Flags SDK, doc 23). **Não use:** editor visual (pisca e exige JS).

### 2.9 PostHog — `posthog-js`
- `cookieless_mode: 'always' | 'on_reject'` [LIDO `consent.ts`]; replay com `maskAllInputs` [LIDO].
- Publica várias versões por dia (1.438.21 hoje) → fixar 1.438.6 (2026-10-09) se adotado [MEDIDO npm].
- 102 `style=` nos widgets (pesquisas, conversas) [MEDIDO].
- `@posthog/mcp` é um SDK de analytics **para servidores MCP**, não um servidor [LIDO README].

### 2.10 Cal.diy (`calcom/cal.diy`, antes `calcom/cal.com`)
- **Mudança:** `calcom/cal.com` redireciona para `calcom/cal.diy`, "edição comunitária", **MIT**, com aviso de uso
  pessoal e não produtivo; o Cal.com comercial ficou fora [MEDIDO API GitHub, LIDO README].
- **Pré-preenchimento:** campos do formulário de reserva podem vir da query string e ficar travados se o valor é
  válido (`disableOnPrefill`) [LIDO `useShouldBeDisabledDueToPrefill.tsx`].
- Animação de tamanho do *booker* desligada com `useReducedMotion` [LIDO].

---

## 3. Sites de grandes marcas (fichas) — [OBSERVADO] 2026-10-23, d = 1440 px, 375 = celular

Grade do METODO §8 resumida por linha: **E** estrutura · **A** ações · **B** busca/filtros · **P** PDP · **F**
formulários · **M** microcopy · **Mov** movimento · **D** desempenho percebido · **a11y** sinais. Contagens por script no
console do navegador embutido [MEDIDO].

### 3.1 Amazon (amazon.com.br)
- **E:** cabeçalho com CEP "Atualizar CEP" e atalhos de teclado ("Carrinho shift+alt+C"); link "Conteúdo principal".
- **P (375):** entrega com **data** ("Entrega GRÁTIS Amanhã, 24 de outubro") pelo CEP deduzido; preço por litro;
  "Elegível para Devolução, Reembolso em até 30 dias". **Carrinho e "Comprar agora" são `<form method="post">`.**
- **a11y:** 0 imagens sem `alt`; 36 botões sem nome no PDP (375); 242 `style=`; sem `h1` na home.

### 3.2 Apple Store (apple.com/br/store)
- **E:** "O melhor jeito de comprar o que você ama." + "Conversar com especialistas" logo abaixo do título.
- **P (375, compra do iPhone 18 Pro):** cada etapa é **pergunta + rótulo** ("Modelo. Qual é o melhor para você?",
  "Cor. Escolha sua favorita.") com link "Precisa de ajuda para escolher?"; "Menos 10% à vista ou até 12x"; "Frete
  grátis" ao lado de "Continuar"; "Precisa de um tempo? … Salvar para depois".
- **a11y:** CSP só `frame-ancestors`; 261 `style=`; link "Comprar AirPods" redirecionou para o localizador de revendas.

### 3.3 Nike (nike.com.br)
- **E/A:** "Acessibilidade" é o 1º link do topo; "Acompanhe seu pedido".
- **Segurança:** CSP com `'unsafe-inline' 'unsafe-eval'` e `https:` em `script-src` (fraca) [MEDIDO].
- Categoria e PDP devolveram "Access Denied" (bloqueio de robô) — fiquei com a home.

### 3.4 Zara (zara.com/br)
- **E:** home só imagem; "Saltar para o conteúdo principal" (pt-PT); 9 `nav`. Rodapé com **"USO DE IA"**.
- **375:** faixa fixa "Descubra-o no app"; PDP com barra fixa no rodapé (nome + preço + "ADICIONAR"), "VER
  DISPONIBILIDADE NA LOJA", assistente "Posso ajudar-lhe…" (pt-PT). Sem avaliação. Adicionar só por JS.

### 3.5 Mercado Livre
- **E:** "Pular para o conteúdo", "Menu de atalhos", **"Comentar sobre acessibilidade"**; 21 regras de reduced motion.
- **Segurança:** CSP com nonce + `strict-dynamic` + `base-uri 'none'` [MEDIDO].
- **B:** busca é `<form method="GET">` (funciona sem JS). A lista de resultados pediu **verificação de conta**
  (bloqueio para visitante automatizado) — sem lista nem PDP.
- **375:** faixa fixa "4,8 · +17 M opiniões" convidando ao app.

### 3.6 Natura
- **E:** topo com "consultora", "naturaon", "**afiliado**" — os canais de parceiros na primeira linha; nenhum `main`.
- **B:** presentes por faixa de preço com verbos ("agradecer", "encantar", "surpreender").
- **P (375):** "4.8 · (39) avaliações · **97% recomendam**"; "de R$ 97,10 por R$ 58,26 · economize R$ 38,84";
  "simular frete · informar CEP"; "frete grátis a partir de R$ 149 — adicione produtos para ganhar".

### 3.7 Farfetch
- **E:** home é um **seletor de departamento**; "Acessibilidade na FARFETCH" no topo; o único `h1` é "Usamos cookies".
- PDP bloqueado (Akamai). Lista vista a 375.

### 3.8 ASOS
- **E:** "Skip to main content" + "Accessibility Statement" no topo.
- **B (375):** "Sort" e "Filter"; "5,145 styles found"; **"Load more" é link para `?page=2`**.
- **P (375):** "SELLING FAST"; altura e tamanho da modelo; régua "Runs Small · True To Size · Runs Large"; **tamanho em
  `<select>` nativo** ("Please select"); "Free delivery on qualifying orders".

### 3.9 IKEA (EUA)
- **E:** "Skip to main content", "Accessibility", CEP e loja no topo; **"Skip product categories list"** e "Skip to
  results" para pular carrosséis e filtros; 82 regras de reduced motion (o maior número da rodada).
- **B:** busca GET; filtros com contagem ("20–39" (25)).
- **P (375):** preço de membro com validade; "Review: 4.5 out of 5 stars. Total reviews: 2110"; instrução do campo de
  quantidade escrita ("digite ou use as setas; mínimo 1"); **"It's OK to change your mind — 365 dias"**, "Low Price
  Guarantee", "4 interest-free payments"; "Add to bag" fixo no rodapé.

### 3.10 Sephora (EUA)
- **E:** "AI Beauty Chat NEW" na navegação; no celular, barra inferior estilo app (Home, Shop, Offers, My Store…).
- **M:** modal honesto **"Este site não entrega no seu país"** com link para os sites internacionais.
- PDP bloqueado (Akamai).

### 3.11 Allbirds
- **A:** cartões com "QUICK ADD"; pares "SHOP MEN / SHOP WOMEN".
- **P (375):** o botão diz **"SELECT A SIZE"** até a escolha (em vez de cinza mudo); "The Cruiser fits true-to-size for
  most customers"; carrinho "Spend $100 more to earn free shipping"; barra fixa com preço + ação. 558 `style=`.

### 3.12 Glossier (redireciona para en-br)
- **Mov/a11y:** carrossel com **"Pause Slideshow"**; sem `h1` na home.
- **P (375):** `<form method="post" action="/en-br/cart/add">` com botão **"Add to bag · $95 BRL"**; "SAVE WITH SETS".
- **Bugs para leitor de tela [OBSERVADO]:** "4.4530964 star rating" (sem arredondar) e "Translation missing:
  en.general.one_trust.screenreader_title". 404 com voz da marca.

### 3.13 Uniqlo (EUA)
- **B (375):** "Sort by" / "Filter", "Results: 54 items".
- **P (375):** variante na URL (`?colorDisplayCode=…&sizeDisplayCode=…`); "Shipping: Arrives 10/28 – 10/29 · Ship to
  New York, 10012"; "In stock"; "Store availability". 20 botões sem nome (amostras de cor).

### 3.14 H&M (Reino Unido)
- **E:** cada departamento tem **link** ("WOMEN") e **botão** separado ("WOMEN MENU") — navegar e abrir submenu não
  disputam o mesmo clique.
- **P (375):** "ADD TO BAG" fixo; "Find in store · NOT AVAILABLE IN STORES".

### 3.15 Netshoes
- **E:** "Ir para o conteúdo principal", "Acessibilidade"; carrinho com nome "Meu Carrinho, 0 itens".
- **P (375):** "1º Mais vendido em Futebol, Camisetas"; preço no Pix; cupom "ANTECIPA10" com botão **"Copiar"** e
  "até 26/10/2026"; **tabela de entrega** (Normal: dia 28 · R$ 9,90; Retire: a partir do dia 30 · Grátis); "Vendido por
  Netshoes"; "Comprar" + "Adicionar ao carrinho". CSP com `'unsafe-inline' 'unsafe-eval'`.

### 3.16 Renner
- **E:** **nenhum `main`, `nav` ou `footer`**; link "Clicar em Ashua" (nome que descreve o gesto); 10 "COMPRAR"
  iguais na home. Busca "por texto ou foto"; "Compre pelo Whatsapp".
- **B (375):** "FILTRAR E ORDENAR" num botão; faixas com cupons.
- **P (375):** "5x de R$ 35,98 sem juros no Cartão Renner"; "Informe suas medidas e descubra o tamanho ideal";
  "CALCULAR FRETE · Digite seu CEP · **Não sei meu CEP**"; "Quer comprar na loja?".

### 3.17 Patagonia
- **E:** "Skip to main content"; dois `h1`; 79 regras de reduced motion; "Used Clothing" (Worn Wear) no menu.
- O PDP caiu na **sala de espera** ("Hang Tight! Routing to checkout…") cujo formulário tem `action` para um caminho de
  arquivo local de um desenvolvedor (`file:///Users/…`) — detalhe de produção vazado [OBSERVADO].

### 3.18 O Boticário
- **E:** "Ir direto para o conteúdo", "Acessibilidade", **"Portal do Revendedor" e "Quero Revender"** no topo; 2 `h1`
  vazios; 16 elementos `header`.
- **P (375):** link "IR PARA OS DETALHES DO PRODUTO"; botão com nome **"Comprar Sacola Surpresa … por R$205,90"**;
  "em até 10x R$ 20,59 sem juros"; pontos e cashback; **"Informações de frete válidas apenas para este produto. Confira
  as condições definitivas na sacola."**; brindes progressivos por faixa.

### 3.19 Shopify (página de vendas BR)
- **F:** cadastro com **um campo** ("Digite seu e-mail") em `<form method="post" action="https://admin.shopify.com/signup">`.
- **Preços (375):** alternância "Mostrar preços dos planos como…", planos em carrossel, tabela comparativa, 8 perguntas
  em sanfona; "Experimente 3 dias grátis, depois R$ 5/mês por 3 meses".

### 3.20 Americanas (substitui Magalu)
- **Motivo da troca:** Magalu devolveu "Não é possível acessar a página (Erro 403)" no headless **e** no navegador
  embutido, em três tentativas. A página de bloqueio é boa (ID de referência + "Falar com o Magalu").
- **E:** "Pular para o conteúdo principal", mas **nenhum `main`** (o destino do salto não existe); `h1` vazio; widget de
  acessibilidade sobreposto ("Aumentar texto…").
- **F:** CEP no topo com "**não sei meu cep**"; o campo é `type="text"` com `autocomplete="postal-code"` e **sem
  `inputmode="numeric"`**.
- **B (375):** "63 produtos encontrados · Mostrando 12 de 63 · ver mais produtos"; grade × lista; título da página é o
  slug cru ("panettones-chocottones-cl: Promoção").

---

## 4. Apps e plataformas (fichas) — [OBSERVADO] 2026-10-23

Galeria da loja vista abrindo as 4 primeiras capturas da ficha do Google Play (pt-BR, BR). As imagens da galeria têm
todas o mesmo `alt` genérico ("Imagem da captura de tela") [MEDIDO].

| # | App | O que a origem mostra |
|---|---|---|
| 4.1 | Amazon Shopping (loja) | promete "busque, compare, leia avaliações"; a 2ª captura é a tela de abertura com o logo — galeria que não mostra produto. Nota 4,2, a menor da lista. |
| 4.2 | Mercado Livre (loja) | tela de cupons: "Cupom especial — disponível por tempo limitado" e "Aplicar" em cada cupom; home com "Informe seu CEP", abas de categoria e "Ofertas relâmpago" com cronômetro. Rodapé legal: "Cartão de crédito sujeito à aprovação". |
| 4.3 | Shopee (loja; web bloqueada por verificação de tráfego) | busca com câmera; fila de atalhos (Moedas, Cupons, Frete Grátis, Lojas Oficiais); cupom de frete com a regra escrita ("liberados todo mês, compras acima de R$ 10"). |
| 4.4 | iFood (loja) | endereço no topo, "Olá, <nome>", "Ver meu Clube", grade de categorias (Restaurantes, Mercados, Farmácia…), barra inferior fixa. |
| 4.5 | Rappi (loja + web) | lista de lojas com prazo ("60 min ou agendado"); **a galeria da loja brasileira mostra Chedraui e Soriana (México)**. |
| 4.6 | Airbnb (web, 375) | cartão com **"Total: R$ 1.050"** (preço total, não diária), nota em texto ("5,0 de uma avaliação média de 5"), "Preferido dos hóspedes"; resumo da busca "Filtros aplicados no momento: Qualquer dia. Alterar busca."; anúncio: "Adicione datas para ver os preços" fixo, "Anfitrião novo", "Tradução ativada". |
| 4.7 | Booking.com (loja + web) | busca em 3 campos (destino, datas, quartos) num bloco e **um** "Pesquisar"; selo verde "Cancelamento grátis"; na web a 375, modal "Faça o login e economize" na primeira visita. |
| 4.8 | Uber (loja) | escolha da viagem como **cartões de escolha única** (nome, lugares, horário, descrição curta; o selecionado com borda); preço com valor riscado; "Centro de segurança". |
| 4.9 | Nubank (loja + web) | **uma vantagem por captura** ("Cartão de crédito sem anuidade", "Conta sem tarifas", "Rendimento superior à poupança"); home com saldo, atalhos circulares (Pix, Pagar), cartão "Novidade!". |
| 4.10 | Inter (loja + web) | "Super App"; atalhos em pílula (Pix, Pagar, Cartão); captura dedicada a "menores de 18 anos". |
| 4.11 | PicPay (loja + web) | alternância **PicPay × PicPay PJ** no topo da home; saldo com "Trazer saldo" e "Guardar"; nível "Epic" com lista de benefícios com ícone. A web abriu em `/pt-br/pj`. |
| 4.12 | Nike App (loja) | ficha da loja brasileira em **português de Portugal** ("o teu guia", "sapatilhas"). |
| 4.13 | Zara App (loja) | capturas em **espanhol** ("INICIO, MENÚ, CUENTA, CESTA (2)", "BUSCAR") na loja brasileira; editorial em tela cheia; barra inferior só texto. |
| 4.14 | Magalu (loja) | cupom só no app ("APP20 — R$ 20 OFF na primeira compra"), "Aproveitar" em cada cupom, avatar da Lu. |
| 4.15 | Shopify admin (loja; o admin web exige conta) | edição de produto com **estado no topo** ("Ativo ▾"), "Gerenciar" ao lado de preço e estoque, estoque com − e +, "Mais informações" recolhido. |
| 4.16 | Stripe Checkout (demo) | configurador público (telefone, endereço, cupom, imposto, termos, campos próprios; texto do botão Pay/Book/Donate). A prévia mostrou **"Choose currency"** (R$ 148,04 × US$ 28,80 com a cotação), cupom aplicado como chip ("SAVE10 · 10% off") e "Total due". |
| 4.17 | Mercado Pago (loja) | números na manchete ("até 105% do CDI", "até 18x sem juros"); saldo com ícone de olho; aviso "Deposite para aproveitar…". |
| 4.18 | Hotmart (web, 375) | faixa segmentada "Faz + de R$ 10 mil/mês no digital?"; números logo abaixo do título ("+250 mil negócios", "+R$ 50 bilhões", "1 a cada 4 brasileiros já comprou aqui"); "Crie sua conta agora. É gratuito." |
| 4.19 | Kiwify (web, 375) | **"Taxas" é o 1º item do menu**; "Cadastrar agora" repetido 6 vezes; 10 botões sem nome. |
| 4.20 | Gumroad (web, 375, produto público) | período de cobrança escolhido antes; **"We'll email you a reminder 1 day before each renewal."**; "Already bought this? Get your download link"; política "No refunds allowed" visível antes de assinar. |

---

## 5. Padrões transversais [INFERÊNCIA sobre contagens MEDIDAS/OBSERVADAS]

1. **Formulário nativo ainda é a base do comércio grande:** 6 de 20 sites mostram ação de compra ou busca em `<form>`
   que funciona sem JS (Amazon POST de carrinho e compra; Glossier POST; Mercado Livre, IKEA, Netshoes busca GET; Shopify
   cadastro POST). Hydrogen e Dawn fazem o mesmo nos repositórios, com **303 para a página de origem**.
2. **Data de entrega em vez de prazo:** 3 de 20 PDPs dão **data** ou janela de datas (Amazon, Uniqlo, Netshoes); outros
   2 levam a conta do frete para perto da ação (Apple "Frete grátis" ao lado de "Continuar", Natura "simular frete").
3. **Atalho de acessibilidade no topo:** 14 de 20 têm "Pular para o conteúdo" e 7 têm link de acessibilidade ou
   declaração no topo (Nike, Farfetch, ASOS, IKEA, Netshoes, Boticário, Mercado Livre — este com canal para comentar).
   Mas 4 de 20 não têm `main` (Natura, Renner, Americanas, Sephora) e 1 (Americanas) salta para um `main` que não existe.
4. **Prova social com número e contexto:** 7 de 20 PDPs mostram nota + contagem (Amazon, Natura, ASOS, IKEA, Glossier,
   Uniqlo, Netshoes); os melhores dão contexto ("97% recomendam", "1º mais vendido em Futebol", "fits true-to-size for
   most customers"; no Airbnb, "Preferido dos hóspedes").
5. **Botão que diz o que vai acontecer:** preço no botão (Glossier), objeto e preço no nome acessível (Boticário),
   o passo que falta no lugar do botão desabilitado (Allbirds "SELECT A SIZE"), "Frete grátis" ao lado de "Continuar"
   (Apple).
6. **Garantia e política perto da decisão:** IKEA (365 dias), Amazon (30 dias), Gumroad (aviso antes da renovação,
   "sem reembolso"), Boticário (frete "válido só para este produto"). Honestidade aparece **antes** do clique.
7. **Barra de ação fixa no rodapé do celular:** 4 de 20 PDPs a 375 (Zara, IKEA, Allbirds, H&M); mais o Airbnb entre os
   apps. Outros 3 usam o rodapé fixo para empurrar o app (Mercado Livre, ASOS, Zara no topo).
8. **Bloqueio de robô é a regra no varejo grande:** 15 de 34 alvos negaram o Chrome headless (403 ou sala de espera);
   no navegador embutido ainda caíram PDPs de 4 sites com Akamai (Nike, Farfetch, Sephora) e a lista do Mercado Livre.
   O agente de otimização vai precisar de **ambiente próprio** (o Portal local), não de sites de terceiros.
9. **Localização falha até em marca global:** Zara web e Nike app em pt-PT, Zara app em espanhol, Rappi com lojas do
   México — 4 de 40 itens.
10. **Repositórios de comércio morrem e trocam de nome rápido:** `vercel/commerce` (arquivado em 2026-10-19),
    `nextjs-starter-medusa` (2026-04), `cal.com` → `cal.diy` [MEDIDO]. Licença também: Saleor Paper é FSL, Dawn é
    só-Shopify, Formbricks é AGPL fora de 3 pastas.
11. **Superfície para agentes chegou ao comércio:** `llms.txt` (Vercel Shop, Baymard, Growth.Design, Really Good Emails),
    Markdown por página (Vercel Shop, Growth.Design `/markdown`), WebMCP no Hydrogen, MCP no Payload e no Landingfolio,
    skills empacotadas (Hydrogen, Saleor, Vercel Shop).

## 6. Erratas, nuances e confirmações (2026-10-23; errata de 2026-10-28 ao fim da seção)
- **`04_recursos/links/ecommerce-conversao.md` (Baymard):** URLs `baymard.com/blog/<artigo>` agora redirecionam para
  `/research-articles/<artigo>` (visto neste artigo; o status 200 da lista vem depois do redirecionamento). Atualizar as
  URLs quando o orquestrador revisar a lista [MEDIDO].
- **`PLANO_DE_RODADAS.md` (rodada 5):** dois candidatos estão arquivados — Next.js Commerce (`vercel/commerce` →
  `vercel/shop`) e o storefront do Medusa (`nextjs-starter-medusa` → `dtc-starter`); Cal.com virou `cal.diy` [MEDIDO].
- **Doc 23 §2.9 (Flags SDK com adaptadores GrowthBook e PostHog):** confirmado; os dois SDKs avaliam no servidor e o
  caminho sem JS continua sendo o Flags SDK.
- **Doc 17 (coss ui, "DS do Cal.com", licença AGPL do repositório):** o repositório principal do Cal.com agora é o
  `cal.diy`, **MIT**; a nota de licença mista do doc 17 vale para o `cosscom/ui`, não para o Cal.diy [MEDIDO].
- **Doc 22 §6 (b)/DESIGN_SYSTEM §6 ("Load more"/paginação por link):** confirmado por ASOS e Americanas.
- **DESIGN_SYSTEM §6 (`disabled` só com motivo):** reforçado — Allbirds troca o texto do botão pelo passo que falta.
- Nenhuma contradição com os docs 10–24.

- **Errata 2026-10-28 (§1.2 Baymard):** os números 11,3 campos em média, 8 bastam e 17% abandonaram por complexidade
  foram **conferidos** na URL nova `/research-articles/checkout-flow-average-form-fields` (2024-06-26) — a marca
  [NÃO CONFIRMADO] da linha 136 virou [LIDO]. O pacote de auditoria que falava em "~23 vs ~12–14 campos" não confere
  com a página atual.

## 7. Fontes (acessadas em 2026-10-23)
- **Repositórios** (commits na tabela do topo): `vercel-shop/{README.md,package.json,proxy.ts,app/md/route.ts,
  components/product-detail/{product-form,buy-buttons,option-picker}.tsx,lib/cart/client.ts}`;
  `hydrogen/packages/hydrogen/{README.md,src/react/cart.tsx,src/core/cart/server-handlers.ts,src/core/shopify-scripts/webmcp.ts}`;
  `medusa-dtc-starter/apps/storefront/src/modules/{checkout/components/*,common/components/input/index.tsx}`;
  `saleor-storefront/{LICENSE,README.md,skills/saleor-paper-storefront/rules/{checkout-design-principles,checkout-guest-order}.md}`;
  `dawn/{LICENSE.md,snippets/buy-buttons.liquid,sections/main-cart-*.liquid,assets/base.css}`;
  `payload/{packages/plugin-form-builder/src/collections/Forms/fields.ts,packages/plugin-mcp/src/defaultAccess.ts,templates/ecommerce/src/blocks/Form/Width}`;
  `formbricks/{LICENSE,packages/surveys/src/{index.ts,lib/custom-css.ts}}`; `growthbook/{LICENSE,packages/sdk-js}`;
  `posthog-js/packages/{browser/src/consent.ts,mcp/README.md}`; `cal-diy/{README.md,packages/features/{form-builder,bookings/Booker/config.ts}}`.
- **Dados:** API do GitHub (licença, arquivado, redirecionamento); registro npm (versões e datas); aperto de mão com
  `04_recursos/ferramentas/mcp-aperto-de-mao.mjs` (cache do npm no scratchpad).
- **Links:** `goodui.org`; `baymard.com/research-articles/checkout-flow-average-form-fields` e `baymard.com/llms.txt`;
  `cxl.com/blog/ai-cro-research/`; `growth.design/llms.txt`, `/case-studies/landing-page-ux-psychology/markdown`,
  `/case-studies/godaddy-checkout-ux/markdown`; `copyhackers.com/2025/03/saas-pricing-page-checklist/`;
  `reallygoodemails.com/categories` e `/llms.txt`; `landingfolio.com` e `/mcp`; `lapa.ninja`;
  `unbounce.com/conversion-benchmark-report/`; `nngroup.com/articles/sludge-decisions/`.
- **Sites e apps:** URLs nas fichas; Google Play `play.google.com/store/apps/details?id=<pacote>&hl=pt_BR&gl=BR` para
  `com.amazon.mShop.android.shopping`, `com.mercadolibre`, `com.shopee.br`, `br.com.brainweb.ifood`,
  `com.grability.rappi`, `com.booking`, `com.ubercab`, `com.nu.production`, `br.com.intermedium`, `com.picpay`,
  `com.nike.omega`, `com.inditex.zara`, `com.luizalabs.mlapp`, `com.shopify.mobile`, `com.mercadopago.wallet`;
  demo `checkout.stripe.dev`.
- **Capturas:** `node 04_recursos/ferramentas/capturar-telas.mjs --rodada=05` (Chrome headless), 38 PNGs no Drive `capturas/`.
- **Produto real (só leitura):** produto real (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3).

---

## 8. Lições gerais para sites públicos com cadastro e área logada (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico e abria com o
> inventário do que o produto já tinha, o backlog dele e o que foi lido no código dele (só leitura). O MANIFESTO §3
> proíbe estudo "para um cliente". Abaixo ficam as recomendações, com as marcas, as páginas e as medidas citadas, escritas
> para qualquer produto com página pública de captação, cadastro e área logada. Antes/depois no MD de execução da
> frente F (`docs/diario/execucoes/indice-F-ligacao-e-fechamento--MD_EXECUCAO.md`).

### (a) MCPs e CLIs
1. **Nenhum MCP novo no `.mcp.json` por padrão.** Os dois testados só valem se a ferramenta for adotada:
   ```json
   "growthbook": {
     "command": "npx",
     "args": ["-y", "@growthbook/mcp@2.2.0"],
     "env": { "GB_API_KEY": "${GB_API_KEY}", "GB_EMAIL": "${GB_EMAIL}" }
   }
   ```
   - GrowthBook: 4 ferramentas genéricas, inclusive **escrita** (`growthbook_api_write`); se entrar, chave só de leitura.
   - `@shopify/dev-mcp@1.16.0` (5 ferramentas, `OPT_OUT_INSTRUMENTATION=true`) só serve a quem desenvolve para Shopify.
   - Landingfolio MCP: **não** — exige conta e a resposta traz `next_steps` que mandam o agente agir.
2. **Script de QA "superfície pública" (~30 linhas):** sobre o build de produção, conferir nas páginas públicas
   (captação, cadastro, entrada): (i) todo `<form>` tem `method` e `action` (envio sem JS); (ii) todo campo visível tem
   rótulo ligado por `id` (o defeito do Medusa); (iii) existe exatamente um `main` e o "Pular para o conteúdo" aponta
   para um `id` que existe (o defeito da Americanas); (iv) nenhum `h1` vazio. O script de console desta rodada (§3) é o
   modelo.

### (b) Componentes e pacotes
1. **`/llms.txt` e Markdown para o conteúdo público** (no modelo do Vercel Shop): uma rota `llms.txt` com o que o produto
   é, as páginas públicas e os canais oficiais; e, para manual, novidades e termos, a versão `.md` da mesma página. Sem
   JS, sem pacote, sem dado de usuário. Só o conteúdo que já é público.
2. **Código de referência na página de erro:** o tratador de erro do Next recebe `error.digest`; mostrar "Código para o
   suporte: <digest>" ao lado de "abra um chamado" (padrão da Magalu e do Akamai). O mesmo código já fica no log do
   servidor, então o suporte acha o erro sem pedir print.
3. **Não adotar:** form builder do Payload (sem `autocomplete`, largura por `style`), editor visual do GrowthBook (muda o
   DOM no cliente), widgets do PostHog (102 `style=`), componentes do Saleor Paper (FSL) e do Dawn (licença só-Shopify).
   Formbricks fica como **modelo** de CSP com nonce, se um dia houver pesquisa embutida.

### (c) Regras para um sistema de design
1. **Nome acessível do botão de envio leva o objeto e o valor quando houver valor** (Boticário, Glossier): "Aprovar
   comissão de R$ 1.250,00", "Registrar recebimento de R$ 3.400,00". Texto visível pode ser curto; o nome completo vai no
   próprio texto ou num trecho `sr-only` dentro do botão. Complementa "verbo + resultado".
2. **Prova com contexto, nunca número solto:** número em página pública diz a base e a data (formato, com números
   fictícios: "238 parceiros ativos em out./2026", "nota 4,8 de 5 em 120 respostas"). Sem base e data, não publicar
   (Natura "97% recomendam" mostra a contagem ao lado).
3. **Estimativa diz que é estimativa, perto do número:** simulação de comissão ou prazo leva a frase do tipo "Valor
   estimado; o definitivo aparece em Comissões depois da confirmação da venda" (Boticário, frete "válido só para este
   produto").
4. **Link público por e-mail mostra só o resumo** (Saleor): quando houver link de acompanhamento enviado a contato ou
   parceiro, a página aberta pelo link mostra situação e etapas; dado pessoal (telefone, e-mail, documento) só depois de
   login ou de confirmar o e-mail; "não encontrado" e "e-mail não confere" respondem igual.
5. **Data em vez de prazo relativo** quando o sistema souber a data: "Pagamento previsto para 15/11/2026" em vez de
   "em até 20 dias" (Amazon, Uniqlo, Netshoes). Vale também para e-mail e página pública.
6. **Página pública: um objetivo e as perguntas respondidas antes do botão** (Growth.Design, Copyhackers): quem é, o que
   ganha, o que acontece depois do envio, quanto tempo leva. Sem CTA repetido (a Kiwify repete 6 vezes).
7. **Pré-preenchimento pela URL só com dado não pessoal e sempre editável** (Cal.diy): produto, origem, cidade sim;
   nome, telefone, e-mail e documento **nunca** na URL (ficam no histórico, nos logs e no `Referer`). Campo
   pré-preenchido continua editável (o Cal trava; aqui não).
   **Armadilha comum [INFERÊNCIA: padrão de formulário com redirecionamento após erro; não é medida de mercado]:**
   quando o envio falha e o servidor redireciona para `…?origem=…&nome=…&telefone=…`, o telefone vai para a URL.
   Repor os valores por um canal de uso único (cookie de sessão, flash), não pela query; no mínimo, tirar `nome` e
   `telefone` do redirecionamento de erro (a pessoa redigita; é um formulário curto).

### (d) Padrões de grandes marcas para páginas públicas e cadastros (sem JS obrigatório, CSP estrita)
1. **Declaração de acessibilidade** em `/acessibilidade`, linkada no rodapé público e no menu da conta (7 de 20 sites
   têm no topo; ASOS, IKEA, Farfetch): o que foi testado (axe, teclado, 375 px), o que se sabe que falta e **um canal
   para relatar problema** (Mercado Livre "Comentar sobre acessibilidade"). Página estática.
2. **"O que acontece depois" antes do botão, não só depois** (Gumroad, IKEA, Apple): no cadastro, ao lado de "Enviar
   cadastro", uma nota curta "Você recebe um e-mail para confirmar (o link vale 24 h). Depois analisamos e respondemos
   por e-mail." Na página de captação, "Um consultor fala com você pelo WhatsApp" + o prazo real, se houver.
3. **Recrutamento de parceiro visível no topo público** (Boticário "Portal do Revendedor" + "Quero Revender"; Natura
   "consultora / afiliado"): nas páginas públicas, o par "Entrar" e "Seja parceiro" lado a lado, como links. Só HTML.
4. **Escolha única como cartões de rádio** (Uber, Booking, Apple): numa etapa "1 de 5 · tipo pretendido", se as opções
   forem poucas (2–4), `<fieldset>` com `<input type="radio">` estilizado como cartão (nome, para quem é, o que ganha),
   em vez de `<select>`. Funciona sem JS; `:has(:checked)` destaca o escolhido; foco no `outline`.
5. **Pergunta como título de etapa** (Apple: "Modelo. Qual é o melhor para você?"): a `legend` numerada de um cadastro
   em etapas pode levar a pergunta ("2 de 5 · Seus dados — quem vai responder pela conta?") e um link "Precisa de ajuda
   para escolher?" para a página de tipos. Texto apenas.
6. **Selo de origem perto do formulário público** (Shopee "Lojas Oficiais", Netshoes "Vendido por Netshoes"): dizer
   "Indicação de <parceiro>" não basta; falta dizer **como conferir** — um link "Confira nos canais oficiais", onde a
   pessoa vê que o link é legítimo antes de deixar o telefone. Texto + link. (Um menu que separa abrir de navegar, com
   `<summary>` que não é link, já cumpre o que se pede aqui.)
7. **Carrossel só com pausa e com salto** (Glossier "Pause Slideshow", IKEA "Skip product categories list"): se uma
   página ganhar carrossel de produtos, ele nasce como lista rolável com `scroll-snap` (sem JS), com link "Pular lista"
   antes e sem rotação automática.

**Ordem sugerida:**
0. A armadilha de (c)7 (telefone na URL após erro de envio): mesmo antes de refazer a validação, tirar `nome` e
   `telefone` do redirecionamento de erro já resolve o vazamento.
1. (b)2 código de referência no erro e (d)2 "o que acontece depois" — pequenos, só front.
2. (a)2 script de QA da superfície pública + (d)1 declaração de acessibilidade.
3. (c)1–(c)3 e (c)5 na revisão de textos.
4. (b)1 `llms.txt`/Markdown do conteúdo público.
5. (d)3–(d)7 e (c)4/(c)7 quando a página pública e o link de acompanhamento forem revistos.

Conceitos que generalizam estas lições: [28 — formulários](../../03_conhecimento/design/conceitos/28-formularios.md), [57 — prova e confiança](../../03_conhecimento/design/conceitos/57-prova-e-confianca.md), [56 — chamada para ação](../../03_conhecimento/design/conceitos/56-chamada-para-acao.md), [42 — segurança e terceiros](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md), [43 — encontrabilidade](../../03_conhecimento/design/conceitos/43-encontrabilidade.md), [39 — semântica e nomes](../../03_conhecimento/design/conceitos/39-semantica-e-nomes.md).

---

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Ênfase e ponto focal](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md) — Design gráfico
- [História e direção estética](../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md) — Design gráfico
- [Estrutura e sequência de seções](../../03_conhecimento/design/conceitos/20-estrutura-e-sequencia-de-secoes.md) — Layout e composição de página
- [Carga cognitiva e decisão](../../03_conhecimento/design/conceitos/24-carga-cognitiva-e-decisao.md) — UX design
- [Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md) — Qualidade e performance de front-end
- [Encontrabilidade: SEO técnico e superfície para agentes](../../03_conhecimento/design/conceitos/43-encontrabilidade.md) — Qualidade e performance de front-end
- [Especificidade: número, data, custo](../../03_conhecimento/design/conceitos/50-especificidade.md) — Copywriting aplicado
- [Objeção e resposta](../../03_conhecimento/design/conceitos/53-objecao-e-resposta.md) — Copywriting aplicado
- [Chamada para ação](../../03_conhecimento/design/conceitos/56-chamada-para-acao.md) — Conversão e posicionamento
- [Prova e confiança](../../03_conhecimento/design/conceitos/57-prova-e-confianca.md) — Conversão e posicionamento
- [Preço e ancoragem](../../03_conhecimento/design/conceitos/58-preco-e-ancoragem.md) — Conversão e posicionamento
- [Atrito: pedir pouco](../../03_conhecimento/design/conceitos/59-atrito.md) — Conversão e posicionamento
- [Experimentação (A/B)](../../03_conhecimento/design/conceitos/61-experimentacao.md) — Conversão e posicionamento
- [Benchmarking e repertório](../../03_conhecimento/design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
<!-- indice:fim -->
