# 32 — Rodada 8: imagem, ilustração, ícone e vetor na web, e geração de assets (links, sites e apps)

> Estudo de 2026-10-24 (sessão 5A, a pedido direto do humano: "mais 30 links, sites e apps"). Três novidades de método
> nesta rodada:
> 1. **Computação terceirizada para a VM do Colab**, no modelo do Prompt-Lens (VM + scripts): capturas, auditoria de
>    página, conferência de links, extração de texto, teste do auditor de SVG e aperto de mão de MCP rodaram na VM
>    `fe-r08-32`. O local só leu JSON e texto, escreveu MD e organizou. Kit novo: [`04_recursos/toolkits/pesquisa-na-vm/`](../../04_recursos/toolkits/pesquisa-na-vm/README.md).
> 2. **Cada item lido pela pergunta "como o Nano Banana (no Antigravity) entra aqui?"**, com um kit novo para conjuntos
>    consistentes e para conferir SVG: [`04_recursos/toolkits/sistema-de-ilustracao/`](../../04_recursos/toolkits/sistema-de-ilustracao/README.md).
>    Ele complementa, sem repetir, os kits das sessões 5B e 7B (`04_recursos/toolkits/geracao-de-imagens/`,
>    `04_recursos/toolkits/nano-banana-antigravity/`).
> 3. **Estudo do notebook de managed agents do Gemini** (§5.2) como terceira rota de terceirização.
>
> Cotas: **10 links, 10 sites, 10 apps** (30). Nada repete os docs 10–31 nem as frentes do orquestrador (bibliotecas de
> componentes, apostilas de design gráfico, sites da rodada 7). O doc 31 é de vídeos (outra sessão).
>
> Marcas: **[LIDO]**, **[MEDIDO]** (rodado ou contado por script nesta data: "VM" = Colab, "nav" = navegador embutido),
> **[OBSERVADO]** (captura ou texto da página, 1440 = desktop e 375 = celular), **[NÃO CONFIRMADO]**, **[INFERÊNCIA]**.

## 0. Resumo

### 0.1 Links (10) — status e `llms.txt` [MEDIDO VM, `vm_links.py`]
| # | Link | O que leva | Atualização (`Last-Modified`) | `llms.txt` | Robôs de IA bloqueados no `robots.txt` |
|---|---|---|---|---|---|
| 1.1 | web.dev — Learn Images | curso completo de imagem na web (vetor × raster, formatos, responsivo, CDN) | 2026-10-08 | 404 | — |
| 1.2 | MDN — Using responsive images in HTML | resolução × direção de arte, `srcset`/`sizes`/`<picture>` | página de 2025-11-06 | 404 | — |
| 1.3 | SVGO (svgo.dev) | otimizador de SVG (CLI e Node), MIT | 2026-10-16 | 404 | — |
| 1.4 | Iconify | 227 conjuntos de ícones abertos, licença por conjunto, API de SVG | 2026-10-23 | **200 (e `llms-full.txt`)** | **GPTBot, ClaudeBot, Google-Extended, CCBot, Applebot-Extended** |
| 1.5 | unDraw | ilustrações SVG abertas com cor trocável | — | 404 | — |
| 1.6 | Haikei | geradores de fundo SVG (ondas, blobs, camadas) | — | 404 | — |
| 1.7 | fffuel | ~50 geradores de SVG, cor, textura e padrão | 2026-10-20 | 404 | — |
| 1.8 | Blush | ilustrações modulares de artistas, PNG/SVG | — | 404 | — |
| 1.9 | Material Symbols (Google Fonts + guia) | 2.500+ ícones numa fonte variável (FILL, wght, GRAD, opsz), Apache-2.0 | — | 404 | — |
| 1.10 | Smashing — "Accessible SVGs: Perfect Patterns For Screen Reader Users" (Carie Fisher, 2021-05-26) | 12 padrões de SVG testados em leitores de tela | 2021 | 404 | — |

### 0.2 Sites de grandes marcas (10) — [MEDIDO VM/nav · OBSERVADO 2026-10-24]
| # | Site | País / setor | Rota | Captura (Drive) | Imagem | Vetor e ícone | Destaque |
|---|---|---|---|---|---|---|---|
| 3.1 | Mailchimp (Intuit) | EUA, marketing | VM | [1440](https://drive.google.com/file/d/1DzvbRjwtj1vagzpgcesyWdfJYbPC-h_8/view) · [375](https://drive.google.com/file/d/1WTHQqIcDFk-oUmbPKOBlEmrEL3xnuWGj/view) | 161 img; **`<picture>` com 45 AVIF + 45 WebP**; 99 lazy | 95 SVG por `<img>`, 44 inline (35 `aria-hidden`) | **7 imagens com `fetchpriority="high"`** |
| 3.2 | Duolingo | EUA, educação | VM | [1440](https://drive.google.com/file/d/1-QNwoPdPCmXn6_cCkZ_cv5voLs0W8Yle/view) · [375](https://drive.google.com/file/d/1oBC9rHjqydmqD0VEXX0ejjR0Fq7lV0ZK/view) | 20 img, todas SVG | **sprite: 150 `<use>`** | LCP a 1440 é o **`h1` (texto)** |
| 3.3 | Headspace | EUA, saúde mental | VM | [1440](https://drive.google.com/file/d/12Mcpz6BVCN3N9fMmKksvIf7ly01pWXgQ/view) · [375](https://drive.google.com/file/d/13ZtsRZlUdzCrdzZLr0bd4bbvnkW6ffMy/view) | 124 img (91 SVG, 26 WebP) | 140 SVG inline | LCP é **WebP em `data:` base64**; sem `h1` |
| 3.4 | Calm | EUA, saúde mental | nav (VM 403) | bloqueada | 5 img | 30 SVG inline (9 nomeados) | 375 negado ("Access to this page has been denied") |
| 3.5 | Monzo | Reino Unido, banco | VM | [1440](https://drive.google.com/file/d/1UwY5SW09RnmUhCQNGGTVhDSTeoI1fZh7/view) · [375](https://drive.google.com/file/d/1zMn1WzoX3whKSuQZGhhZ4EwW1Hi-wO21/view) | **51 AVIF** (`fm=avif`), hero separado desktop/celular | 58 SVG inline (34 decorativos) | 27 vídeos; 58 regras de reduced motion |
| 3.6 | Wise | Reino Unido, finanças | VM | [1440](https://drive.google.com/file/d/1FirsRG_Na8F4o7A0jqcM7UzT3WN4B58Y/view) · [375](https://drive.google.com/file/d/14iEGT5Ep7ROUU9RoTRzI8U_-AYiG5uCE/view) | 40 img (32 SVG) | 48 de 58 SVG `aria-hidden` | bandeiras com `alt` ("US flag") |
| 3.7 | LEGO | Dinamarca / EUA, brinquedos | nav (VM 403) | bloqueada | 230 img, **220 lazy**, 166 `alt=""` | 0 SVG inline | "**Report an accessibility issue**" logo após o "Skip to main content" |
| 3.8 | Itaú | Brasil, banco | nav (VM 403) | bloqueada | 39 img (36 PNG), 37 sem `width`/`height` | **fonte de ícone "Itau Icon"** | nomes de ligadura vazam: "busca_outline", "seta_baixo" |
| 3.9 | Vivo | Brasil, telecom | nav (VM 403) | bloqueada | **331 img, todas sem `width`/`height`** | **171 `<use>`**, 210 SVG | **4 atalhos de salto** + VLibras; sem `main` |
| 3.10 | Coca-Cola Brasil | EUA / BR, bebidas | VM | [1440](https://drive.google.com/file/d/1Fe5rjLQKGkD_yjHsG_7--gC2fD6vzs8l/view) · [375](https://drive.google.com/file/d/1yjmBggDXc_6geIrztOuOf2tIjGT5xDe8/view) | 24 img (JPG), 22 em `<picture>`, **24 sem `width`/`height`** | 10 SVG (4 `role="img"`) | LCP é `banner-test.jpg` |

### 0.3 Apps e plataformas de geração (10)
| # | App | Rota | Captura (Drive) | O que gera | Agente / MCP | Destaque [MEDIDO/OBSERVADO] |
|---|---|---|---|---|---|---|
| 4.1 | Google AI Studio | VM | [1440](https://drive.google.com/file/d/1ihpvZcwQa3n3198EbpC67YjmMGVa8Vdy/view) · [375](https://drive.google.com/file/d/1ltYm79DmsCQr1lNY5EwMAQAWsukShUlw/view) | Gemini, **Nano Banana**, Veo, TTS | "Build" (do prompt ao app) | LCP é um **vídeo** (6,5 s a 1440); ligaduras do Material Symbols vazam ("login Get started") |
| 4.2 | Adobe Firefly | nav (VM 403) | bloqueada | imagem, vídeo, áudio, **vetor** | — | modelos de Adobe, Google, OpenAI e Kling no mesmo app; botão "Pause motion" |
| 4.3 | Recraft | VM | [1440](https://drive.google.com/file/d/11ritybwbB4tHiT6rikqkOhB-zvgeztlV/view) · [375](https://drive.google.com/file/d/1drOTsCx7bWY29VMN68PqHKDEzOHDlyzP/view) | imagem, **vetor**, estilo próprio | **MCP oficial, 9 ferramentas** (aperto de mão na VM) | `vectorize_image`, `remove_background`, `create_style` |
| 4.4 | Ideogram | nav (VM 403) | bloqueada | imagem com **tipografia** ("Crystal-clear type") | servidor MCP só comunitário | rótulos duplicados no nome ("Sign up Sign up") |
| 4.5 | Midjourney | VM | [1440](https://drive.google.com/file/d/1MfQ9D0s7pgL_uh2ip80wt2wBT_vo0cnK/view) · [375](https://drive.google.com/file/d/14rw3Ndia_jYeVTQH9q7rt_x1-u18so_v/view) | imagem, vídeo | — | home com **8 PNG ≈ 13,4 MB** declarados; sem `og:image` |
| 4.6 | Krea | VM | [1440](https://drive.google.com/file/d/14yPvobXL8zxk-hmGZberBtPzM82aTn92/view) · [375](https://drive.google.com/file/d/1B2ZRvGJVnOb-eX_il4XE7mBvozGiv07v/view) | imagem ("Krea 3, **Nano Banana** & more"), vídeo, 3D, upscaler até 22K | "MCP" e "Krea Agent" na navegação | 63 de 130 SVG nomeados; 11 botões sem nome |
| 4.7 | Freepik → **Magnific** | nav (VM 403) | bloqueada | imagem, vídeo, áudio, 3D | "Agent" | `freepik.com/ai` redireciona para `magnific.com/ai`; "Commercial license included" |
| 4.8 | Kittl | VM | [1440](https://drive.google.com/file/d/10QlDbjzVnq3xhqniCh3N0O7tr8fHTtnM/view) · [375](https://drive.google.com/file/d/1Ckgfvcl8N9HuDIBCOHTUifgWTNmd8LQ0/view) | design de marca, **vetor**, imagem, vídeo | "MCP", "Creative Agent" | LCP é o pôster de vídeo; 37 regras de reduced motion |
| 4.9 | Spline | VM (375 falhou) | [1440](https://drive.google.com/file/d/1lCmYfBPV2d9bp0ome_cj4xxv3l0Seyfk/view) | 3D interativo, "3D com IA" | "Spline in ChatGPT" | 12 vídeos e 3 canvas; captura a 375 estourou 30 s |
| 4.10 | Vectorizer.AI | VM | [1440](https://drive.google.com/file/d/1Xadh8_yVSKKElx7jIpJmWjcCYhge9dRm/view) · [375](https://drive.google.com/file/d/1G0P1_YTkNHN9Gb8ZSo8M4BhaIwUb8eoW/view) | raster → SVG/PDF/EPS/DXF | API | "Skip to content"; 56 de 64 SVG `aria-hidden`; 1 `fetchpriority` (o certo) |

### 0.4 MCP com aperto de mão [MEDIDO VM]
| Servidor (versão, data) | Licença | Resposta | Ferramentas | Observação |
|---|---|---|---|---|
| `@recraft-ai/mcp-recraft-server@1.6.5` (2026-07-13) | MIT | `mcp-recraft-server 1.6.5` | 9: `generate_image`, `create_style`, `vectorize_image`, `image_to_image`, `remove_background`, `replace_background`, `crisp_upscale`, `creative_upscale`, `get_user` | rodado **na VM** (Node 20, cache do npm na VM, chave fictícia); guarda as imagens em `IMAGE_STORAGE_DIRECTORY` local, ou no servidor se `RECRAFT_REMOTE_RESULTS_STORAGE` estiver ligado (instalação pelo Smithery guarda remoto) [LIDO README] |

---

## 1. Links

### 1.1 web.dev — Learn Images
Curso em 18 capítulos: história, problemas de desempenho, vetor × raster, GIF/PNG/JPEG/WebP/AVIF, sintaxes descritiva
(`srcset` + `sizes`) e prescritiva (`<picture>`), automação de compressão, frameworks e CDN de imagem [LIDO títulos].
**Leva:** é a base para a regra "AVIF + WebP por `<picture>`, com `width`/`height`" que só 2 de 10 sites cumprem (§6).

### 1.2 MDN — Using responsive images in HTML
Separa **troca de resolução** (mesma imagem, tamanhos diferentes) de **direção de arte** (recorte diferente por tela) e
explica por que CSS ou JS não resolvem: o navegador escolhe a imagem antes de ler o CSS [LIDO]. **Leva:** a Monzo faz
direção de arte de verdade (hero `-desktop` 1440×810 e `-mobile` 864×1728) — é o caso de uso do `<picture media>`.

### 1.3 SVGO
Otimizador de SVG em CLI e API Node; código MIT, conteúdo CC-BY-4.0; integra com webpack, PostCSS e Docusaurus [LIDO].
**Leva:** passo obrigatório depois de vetorizar saída do Nano Banana (`vetorizar.py`) e antes do `auditar_svg.py`.

### 1.4 Iconify
227 conjuntos abertos, cada um com licença e grade (Material Symbols Apache-2.0, 15.744 ícones; Lucide ISC; Tabler MIT;
Solar CC BY 4.0…) e uma API que devolve SVG por nome (`api.iconify.design/<conjunto>/<ícone>.svg`) [LIDO; MEDIDO: 6
ícones baixados na VM]. **Contradição medida:** publica `llms.txt` e `llms-full.txt` **e** bloqueia GPTBot, ClaudeBot,
Google-Extended, CCBot e Applebot-Extended no `robots.txt` [MEDIDO]. **Leva:** a licença é por conjunto (CC BY pede
crédito); misturar conjuntos quebra o estilo (o auditor agora acusa, §5.3).

### 1.5 unDraw
Ilustrações SVG abertas, cor principal trocada na hora, uso comercial sem atribuição, com uma restrição: não copiar o
próprio unDraw [LIDO]. **Leva:** referência de estilo "flat, poucas cores" — exatamente o que vetoriza bem.

### 1.6 Haikei
Geradores de fundo SVG (ondas, picos, blobs, camadas) exportados em SVG/PNG, grátis e sem cadastro [LIDO]. **Leva:**
fundo decorativo **não precisa de IA**: forma gerada por código pesa menos que qualquer raster e escala sem perda.

### 1.7 fffuel
~50 geradores (blobs, ondas, ruído, grão, isométrico, padrões, "dddepth" de formas 3D com IA) [LIDO]. **Leva:** o
mesmo do Haikei; o "nnnoise"/"gggrain" substitui imagem de textura por SVG com `feTurbulence` (cuidado: filtro SVG custa
CPU na rolagem) [INFERÊNCIA].

### 1.8 Blush
Ilustrações modulares de artistas (coleções de Pablo Stanley e outros), personalizáveis e exportadas em PNG ou SVG
[LIDO]. **Leva:** mostra o modelo "sistema" (partes trocáveis com o mesmo traço) que o kit de ilustração reproduz com
folha de mascote + invariante enumerado.

### 1.9 Material Symbols
2.500+ ícones numa **fonte variável** com eixos FILL (0–1), wght (100–700), GRAD e opsz (20–48 dp), Apache-2.0 [LIDO guia
do Google Fonts]. **Alerta medido:** usado como fonte de **ligadura**, o nome do ícone vira texto acessível quando falta
`aria-hidden` — visto no Google AI Studio ("login Get started", "palette Interactive art") e, com fonte própria, no Itaú
("busca_outline", "seta_baixo") [MEDIDO nav/VM]. **Leva:** ícone de interface em SVG; se usar a fonte, `aria-hidden="true"`
no glifo e o nome no botão.

### 1.10 Smashing — "Accessible SVGs: Perfect Patterns For Screen Reader Users" (2021)
Testou 12 padrões em combinações de leitor de tela e navegador [LIDO]. Recomendados: `<img role="img" alt>` e
`<img role="img" aria-label>`; `<svg role="img">` com `<title>`, ou com `<title>` + `aria-labelledby`; para descrição
longa, `<title>` + `<desc>` + `aria-labelledby`. Não recomendados: `<img alt>` sem `role` (para SVG) e `<svg role="img">`
só com `<text>`. **Leva:** regra (c)2 de §8.

---

## 2. Sites (fichas) — [OBSERVADO/MEDIDO 2026-10-24]

### 2.1 Mailchimp (Intuit)
- **E/A:** "Ir para conteúdo principal"; "Começar grátis" + telefone de demonstração no topo; faixa de oferta (14 dias).
- **Imagem:** o hero vem de `<picture>` com fontes AVIF e WebP (45 de cada) e WebP específico para 390×844 no celular
  [MEDIDO VM]. **Mas** 7 imagens com `fetchpriority="high"`: a prioridade alta só ajuda quando é **uma** (o LCP).
- **Vetor:** 95 SVG por `<img>` (ícones de integração, ilustrações), 44 inline, 35 decorativos; `alt` de ícone genérico
  ("chat icon", "star icon").
- **Movimento:** 41 regras de reduced motion.
- **Nano Banana:** ilustração editorial do estilo Mailchimp (traço solto, cor de assinatura amarela) é o caso
  `serie-de-spots.md` — sem copiar o Freddie (§5.3).

### 2.2 Duolingo
- **Visual (1440):** mascote Duo + elenco de personagens numa única ilustração; CTA "COMECE AGORA" verde e "JÁ TENHO
  UMA CONTA" contornado; barra de idiomas com bandeiras no rodapé da dobra [OBSERVADO captura].
- **Vetor:** 20 imagens, todas SVG; **150 `<use>`** (sprite) [MEDIDO]. O LCP a 1440 é o `h1` — texto, não imagem; a 375 é
  um PNG de "splash/lottie" (a animação vira PNG estático no celular).
- **a11y:** sem "pular para o conteúdo"; 0 regras de reduced motion.
- **Nano Banana:** é o exemplo-mor de **folha de mascote** (`folha-de-mascote.md`): personagem com proporção fixa,
  contorno grosso e cor de assinatura.

### 2.3 Headspace
- **Imagem:** 124 imagens (91 SVG); LCP é uma **WebP em `data:` base64** (a imagem vem dentro do HTML) [MEDIDO]: evita
  um pedido, mas pesa o HTML e não entra no cache separado.
- **Vetor:** 140 SVG inline, 13 `<use>`; 4 `fetchpriority="high"`; sem `h1`; 7 botões sem nome.
- **Texto:** "Ebb, your AI companion", "105M+ downloads", "HSA/FSA Eligible".

### 2.4 Calm (navegador; a VM levou 403)
- "Pular para o conteúdo principal"; `h1` "Aquiete a mente. Mude sua vida."; 30 SVG inline (9 com nome), 5 imagens;
  "Experimente o Calm gratuitamente" repetido [MEDIDO nav 1440]. A 375 o mesmo navegador recebeu "Access to this page
  has been denied" (detecção de robô com o celular emulado).

### 2.5 Monzo
- **Imagem:** **51 AVIF** servidas pela CDN de conteúdo com `fm=avif`; hero com arquivo próprio por largura (desktop
  1440×810, celular 864×1728) [MEDIDO]. 27 vídeos curtos.
- **Confiança como imagem com `alt` útil:** "Which? Recommended Provider for Current Accounts, November 2025", "FSCS
  protected", "Current Account Switch Guarantee" [MEDIDO].
- **Movimento:** 58 regras de reduced motion (o maior da rodada).
- **Nano Banana:** hero 16:9 + 9:16 gerados à parte é o caso `hero-editorial.md` do kit 7B, com `<picture media>`.

### 2.6 Wise
- **Vetor:** 48 de 58 SVG `aria-hidden`; 32 SVG por `<img>`; bandeiras com `alt` curto [MEDIDO].
- **Estilo:** ilustração 3D fosca de objetos (cartão, moedas) — caso `objeto-3d-de-marca.md` [OBSERVADO captura].
- 7 botões sem nome; "Pular para o conteúdo".

### 2.7 LEGO (navegador; a VM levou 403)
- **Imagem:** 230 imagens, **220 com `loading="lazy"`**, 166 com `alt=""` (decorativas marcadas como tal), 70 em
  `<picture>`; formato pedido por parâmetro (`format=webply`) [MEDIDO nav].
- **a11y:** depois do "Skip to main content", **"Report an accessibility issue"** e "Go to our accessibility page";
  35 regras de reduced motion; portão de idade ("You are about to enter LEGO.com").

### 2.8 Itaú (navegador; a VM levou 403)
- **Ícone por fonte própria ("Itau Icon")** com nomes de ligadura que viram texto: "Para você seta_baixo", "busca_outline",
  "cadeado_outline", "seta_esquerda"; a 375, "icon-itaufonts_conta_corrente Abra sua conta" e "whatsapp_outline" nos
  botões fixos [MEDIDO nav]. É o defeito do §1.9 em produção num banco grande.
- 3 atalhos ("Ir para menu", "Ir para conteúdo principal", "Ir para rodapé"); 2 `h1` vazios; 37 de 39 imagens sem
  `width`/`height`; carrossel com "pausar" a 375.

### 2.9 Vivo (navegador; a VM levou 403)
- **a11y:** **4 atalhos** (conteúdo, menu, pesquisa, rodapé), link "Acessibilidade" e **VLibras** (tradução para Libras,
  com `alt` "Ícone com o símbolo de libras") [MEDIDO nav]. Mas **nenhum `main`** e 12 botões sem nome.
- **Imagem e vetor:** 331 imagens, **todas sem `width`/`height`**; 210 SVG com **171 `<use>`** (sprite).
- **375:** "Compre direto pelo WhatsApp" fixo; aviso de cookies com "Aceitar".

### 2.10 Coca-Cola Brasil
- **Imagem:** JPG em `<picture>` (22 de 24), mas sem `width`/`height` em nenhuma; o LCP é
  `…/banner-test.jpg/width1960.jpg` — **nome de arquivo de teste no ar** [MEDIDO VM].
- **Texto:** `alt` com erro ("Logo … da **Coka** Studio") e mistura de espanhol ("produtos **oficiales**") [MEDIDO].
- "Skip to content" em inglês num site em português.

---

## 3. Apps e plataformas (fichas) — [OBSERVADO/MEDIDO 2026-10-24]

| # | App | O que importa para o kit |
|---|---|---|
| 4.1 | **Google AI Studio** | é onde o Nano Banana roda fora do Antigravity: "Go from prompt to production with Gemini, Omni, Nano Banana, and more"; cartões "Nano Banana — High-quality image generation", "Veo", "Gemini TTS". LCP a 1440 é um `.mp4` (6,5 s); a 375, o `h1` (2,4 s). Ícones por Material Symbols com ligadura vazando no nome dos links. Sem `main`, sem atalho de salto [MEDIDO VM]. |
| 4.2 | **Adobe Firefly** | gera imagem, vídeo, áudio **e vetor**, e reúne modelos de Adobe, Google, OpenAI e Kling no mesmo app; controle "Pause motion"; 44 imagens em `<picture>` com `format=webply` [MEDIDO nav]. |
| 4.3 | **Recraft** | V4.1; foco em estilo dirigido e **vetor**; **MCP oficial com 9 ferramentas** (§0.4): é o complemento direto do Nano Banana, que não vetoriza nem tira fundo. LCP WebP de 1920 px via Framer [MEDIDO VM]. |
| 4.4 | **Ideogram** | modelos 4.0/4.5 com promessa de **texto legível na imagem** ("Crystal-clear type"); rótulos duplicados no nome acessível ("Sign up Sign up", "Get started Get started"), efeito de texto animado escrito duas vezes [MEDIDO nav]. |
| 4.5 | **Midjourney** | "laboratório de pesquisa de 60 pessoas"; a home pública tem **8 PNG ≈ 13,4 MB** declarados, LCP num canvas e nenhuma `og:image` [MEDIDO VM]. Exemplo do que **não** fazer com imagem gerada: servir o PNG cru. |
| 4.6 | **Krea** | suíte que **usa o Nano Banana** ao lado do próprio modelo ("Krea 3, Nano Banana & more"), vídeo (Seedance, Kling, Veo), 3D a partir de texto, upscaler até 22K, "MCP" e "Krea Agent" na navegação; 45 SVG com `role="img"` [MEDIDO VM]. |
| 4.7 | **Freepik → Magnific** | `freepik.com/ai` redireciona para `magnific.com/ai` ("Freepik is now Magnific"); confiança no topo: "Commercial license included · Own what you generate", "SOC 2 Type II · GDPR", Trustpilot 4,8 [MEDIDO nav]. |
| 4.8 | **Kittl** | design de marca com "AI Vector Generator", "AI Image Generator", "Creative Agent" e "MCP" (só anunciado; sem pacote npm encontrado); 37 regras de reduced motion; LCP é o pôster de um vídeo [MEDIDO VM]. |
| 4.9 | **Spline** | 3D interativo e "3D com IA", "Spline in ChatGPT"; 12 vídeos e 3 canvas WebGL; a captura a 375 estourou 30 s na VM [MEDIDO VM]. 3D em tempo real pede imagem estática equivalente e reduced motion. |
| 4.10 | **Vectorizer.AI** | raster → SVG/PDF/EPS/DXF "com círculos de verdade, cantos nítidos e curvas suaves"; API paga; boa acessibilidade da própria página (atalho de salto, 56 SVG decorativos marcados, `fetchpriority` só no LCP, 38 regras de reduced motion) [MEDIDO VM]. Alternativa paga ao `vetorizar.py` (vtracer) quando a ilustração tem curva técnica. |

---

## 4. Padrões transversais [INFERÊNCIA sobre contagens MEDIDAS]

1. **`width`/`height` faltando é a regra, não a exceção:** em 7 de 10 sites, mais de um terço das imagens não declara
   tamanho (Vivo 331/331, Coca-Cola 24/24, Itaú 37/39, Duolingo 19/20, Calm 3/5, Wise 21/40, Monzo 30/72); Mailchimp
   (52/161) e LEGO (73/230) ficam logo abaixo. É o primeiro item para o CLS.
2. **AVIF de verdade só em 2 de 10 sites** (Mailchimp por `<picture>`, Monzo por parâmetro de CDN); LEGO e Firefly pedem
   WebP por parâmetro; o resto serve JPG/PNG.
3. **Ícone: sprite ganhou da fonte.** 5 de 10 sites usam `<use>` (Vivo 171, Duolingo 150, Headspace 13, Monzo 6, Wise 4);
   1 usa fonte própria (Itaú) e é o que vaza texto; entre os apps, o AI Studio vaza com Material Symbols.
4. **`fetchpriority="high"` usado demais:** Mailchimp 7, Headspace 4. Só Monzo, Krea e Vectorizer usam uma vez (no LCP).
5. **O LCP nem sempre é imagem:** texto em Duolingo (1440), Krea, Spline e AI Studio (375); vídeo em AI Studio (1440) e
   Kittl; imagem `data:` em Headspace.
6. **Os geradores viraram plataformas multimodelo e agênticas:** 2 de 10 apps declaram modelos de terceiros na home
   (Firefly: Adobe, Google, OpenAI, Kling; Krea: Nano Banana, Seedance, Kling, Veo); 5 anunciam agente, MCP ou integração
   com assistente (Recraft com MCP oficial; Krea e Kittl com "MCP" sem pacote público; Magnific "Agent"; Spline "in
   ChatGPT"); 2 já põem o **Nano Banana dentro** (Krea, AI Studio).
7. **Vetor é o diferencial dos geradores:** 4 de 10 geram ou convertem para vetor (Recraft, Firefly, Kittl, Vectorizer).
   O Nano Banana não faz isso; a cadeia certa é Nano Banana → vetorizar (vtracer ou Recraft `vectorize_image`) → SVGO →
   `auditar_svg.py`.
8. **Acessibilidade de imagem, o que os melhores fazem:** `alt=""` em decoração (LEGO 166), SVG decorativo
   `aria-hidden` (Wise 48/58, Vectorizer 56/64), canal para relatar problema (LEGO), Libras (Vivo), "pausar movimento"
   (Firefly, Itaú).
9. **O IP do Colab é bloqueado por 7 de 20 alvos**, e o navegador embutido com celular emulado também é (Calm a 375,
   como Akamai no doc 25). A VM é a primeira rota; o navegador, a reserva.

## 5. Terceirização de computação e geração de assets

### 5.1 O modelo Prompt-Lens aplicado aqui [LIDO `VELUNA-wt-main/tools/colab/*`; MEDIDO nesta rodada]
- **Regra:** máximo na VM, mínimo no local. Nesta rodada a VM fez 40 cargas de página com captura e auditoria, 10
  conferências de link com `llms.txt` e `robots.txt`, a extração de texto de 12 páginas, o download e a auditoria de 6
  ícones, e um aperto de mão de MCP. O local fez leitura de JSON/texto, 11 leituras curtas no navegador embutido para
  os 7 alvos que bloquearam a VM, e a escrita.
- **Tempo:** `PREP_OK` em ≈ 3 min; 40 páginas em ≈ 15 min; o agente não esperou — escreveu dois kits nesse intervalo.
- **Custo:** saldo de 268,69 UC a 0,16 UC/h (duas sessões de outras frentes no ar); uma VM de CPU custa ≈ 0,08 UC/h
  (medida do Prompt-Lens).
- **Novo neste repositório:** `04_recursos/toolkits/pesquisa-na-vm/` (sites, apps e links) ao lado de `04_recursos/toolkits/estudo-de-videos/`.

### 5.2 Notebook "Get started with managed agents" (Gemini cookbook) [LIDO 2026-10-24]
- `client.interactions.create(agent="antigravity-preview-05-2026", environment="remote")` cria uma **sandbox Linux
  persistente** (o `environment_id` volta na resposta e pode ser reusado entre turnos).
- Ferramentas embutidas, sem declarar: `bash`, `google_search`, `url_context`, `write_file`, `read_file`, `list_files`,
  `delete_file`; `steps` mostra o que o agente fez.
- **Arquivos de entrada** por `sources`: `inline` (até 75 KB), `gcs`, `repository` (GitHub) — inclusive uma pasta de
  skills em `/.agents/skills`.
- **Agente nomeado** (`client.agents.create`) com `system_instruction`, `base_environment` e skills; estrutura de pasta
  `agent.yaml` + `AGENTS.md` + `skills/` + `workspace/`; dá para **bifurcar** um ambiente pronto.
- **Rede** com allowlist e injeção de cabeçalho de chave; `network: "disabled"` corta tudo. **Snapshot** do ambiente em
  `.tar` por `files/environment-<id>:download`. *Streaming* por SSE.
- **O que serve aqui:** é a mesma terceirização da VM sem gerenciar sessão, e é o **motor do Antigravity por API** — uma
  branch do kit pode mandar "gere 3 variações do hero e vetorize" para a sandbox. Exige `GEMINI_API_KEY` (não existe
  nesta máquina) [NÃO TESTADO]. Tarefa pronta em `04_recursos/toolkits/pesquisa-na-vm/agente/tarefa-pesquisa.md`; o executor é o
  `04_recursos/toolkits/geracao-de-imagens/agente_gerenciado.py` (sessão 5B), que hoje só libera a rede para a API do Gemini.

### 5.3 Nano Banana no Antigravity: onde entra em cada coisa estudada
| Visto em | O que pedir | Kit / prompt | Depois |
|---|---|---|---|
| Duolingo, Mailchimp (mascote, elenco) | folha de mascote original, 5 painéis, cor de assinatura | `sistema-de-ilustracao/prompts/folha-de-mascote.md` | aprovar e usar como referência |
| Headspace, Calm, unDraw, Blush (spots) | série de 5–20 ilustrações com invariante enumerado | `sistema-de-ilustracao/prompts/serie-de-spots.md` | vetorizar → SVGO → `auditar_svg.py` |
| Wise, Krea, Spline (3D fosco) | objeto 3D isolado em fundo sólido | `sistema-de-ilustracao/prompts/objeto-3d-de-marca.md` | `recortar_fundo.sh` → `imagem_para_web.sh` |
| Monzo (hero por largura) | hero 16:9 e 9:16 gerados à parte | `nano-banana-antigravity/prompts/hero-editorial.md` | `<picture media>` AVIF/WebP |
| Haikei, fffuel (fundo) | **não usar IA**: SVG por código | — | `auditar_svg.py` |
| Iconify, Material Symbols, Itaú (ícone) | **não usar Nano Banana**: o agente escreve SVG | `sistema-de-ilustracao/prompts/familia-de-icones-svg.md` | `auditar_svg.py --icone` |
| Ideogram (texto na imagem) | só título curto; texto real no HTML | `nano-banana-antigravity/prompts/og-image.md` | título por cima no build |
| Recraft, Vectorizer.AI (vetor) | vetorização de saída chapada | `geracao-de-imagens/vetorizar.py` ou Recraft MCP | SVGO → `auditar_svg.py` |

**Regras que valem para todo pedido:** nada de estilo, personagem ou marca de terceiro como referência (só a análise
textual: paleta, traço, luz); proporção e tamanho são parâmetros da ferramenta (`aspect_ratio`, `image_size` "2K"/"4K");
toda saída tem SynthID; imagem gerada nunca carrega texto que importa nem dado.

## 6. Erratas, nuances e confirmações (2026-10-24)
- **Freepik virou Magnific:** `freepik.com/ai` → `magnific.com/ai` [MEDIDO nav]. Atualizar qualquer citação futura.
- **Iconify:** `llms.txt` + `llms-full.txt` publicados e, ao mesmo tempo, `Disallow: /` para os principais robôs de IA no
  `robots.txt` [MEDIDO VM]. "Ter `llms.txt`" não quer dizer "liberado para agentes".
- **Doc 25 §5 (padrão 8, "bloqueio de robô é a regra"):** confirmado e ampliado — o IP do Colab também é bloqueado (7 de
  20); o navegador embutido com celular emulado é barrado em parte dos mesmos sites (Calm).
- **`04_recursos/toolkits/geracao-de-imagens/README.md` §1 ("vetor não sai do Nano Banana"):** confirmado pelo mercado: os geradores
  que entregam vetor são outros (Recraft, Firefly, Kittl, Vectorizer); a cadeia de vetorização do kit 5B continua certa,
  e o Recraft MCP é uma alternativa paga testada.
- **`04_recursos/ferramentas/capturar-telas.mjs`:** continua válido para uso local; quando há VM, `04_recursos/toolkits/pesquisa-na-vm/vm.sh
  paginas` faz o mesmo e ainda devolve a auditoria. Sugestão ao orquestrador: citar o kit novo no README de
  `04_recursos/ferramentas/`.
- **`auditar_svg.py`:** a regra "estilos misturados" nasceu do teste real na VM (Lucide + Tabler + Material Symbols
  passava como conjunto).

## 7. Fontes (acessadas em 2026-10-24)
- **Processo:** `C:\dev\VELUNA-wt-main\tools\colab\README.md`, `VM_COMO_USAR_NO_METODO.md`;
  `C:\dev\Sintetica\contexto\projetos\veluna-prompt-lens.md`; `…\agents\prompt-lens\TREINO_PL4.0\PL_4.0_Applications\00_bases\`
  (`Ficha_de_elenco.md`, `Guia_de_identidade_com_cor_de_assinatura.md`, `Diagnostico_de_falha.md`); memória
  `computacao-pesada-na-vm-colab.md`; nota da sessão 7B na pasta compartilhada.
- **Notebook:** `raw.githubusercontent.com/google-gemini/cookbook/main/quickstarts/Get_started_managed_agents.ipynb`
  (Apache-2.0).
- **Links:** URLs do §0.1 (status, `Last-Modified`, `llms.txt`, `robots.txt` e texto extraídos na VM);
  `developers.google.com/fonts/docs/material_symbols`; `api.iconify.design` (6 SVG).
- **Sites e apps:** URLs nas fichas; auditoria pelo `vm_paginas.py` (VM) ou pelo mesmo script no navegador embutido;
  capturas 1440/375 da VM no Drive `capturas/` (25 PNG `r08-*`).
- **MCP:** `npm view @recraft-ai/mcp-recraft-server` (versão, data, README); aperto de mão na VM com
  `04_recursos/ferramentas/mcp-aperto-de-mao.mjs`.

---

## 8. Aplicações

> **Já existe e não se repete:** o sistema de design de um produto real (Lucide como biblioteca de ícones, logo como Server Component
> com SVG no HTML, `<img>` simples porque `next/image` escreve `style`, WebP dos logos, seis falhas WebAIM,
> `role="status"`/`"alert"`); kits `geracao-de-imagens/` e `nano-banana-antigravity/` (prompts por tipo, vetorizar,
> imagem para a web, recorte, agente gerenciado, rules/workflows/skill do Antigravity); listas dos docs 22–25.

### (a) MCPs e CLIs
1. **Recraft MCP só se a vetorização do vtracer não bastar** (ilustração com curva técnica, fundo a remover em lote):
   ```json
   "recraft": {
     "command": "npx",
     "args": ["-y", "@recraft-ai/mcp-recraft-server@1.6.5"],
     "env": { "RECRAFT_API_KEY": "${RECRAFT_API_KEY}", "IMAGE_STORAGE_DIRECTORY": "${PROJETO}/.cache/recraft" }
   }
   ```
   Sem `RECRAFT_REMOTE_RESULTS_STORAGE` (guarda local) e nunca pela instalação do Smithery (guarda remoto). Pago por uso.
2. **VM do Colab como rota padrão das rodadas**: `04_recursos/toolkits/pesquisa-na-vm/vm.sh` (sites, apps, links) e
   `04_recursos/toolkits/estudo-de-videos/vm.sh` (vídeos), uma sessão `fe-r<RR>-<doc>` por frente.
3. **Não configurar:** Landingfolio MCP (doc 25), servidor MCP comunitário do Ideogram (não oficial, parado desde
   2025-08), "MCP" de Krea e Kittl (sem pacote público para testar).

### (b) Componentes, pacotes e scripts
1. **`04_recursos/toolkits/sistema-de-ilustracao/auditar_svg.py` no QA** de toda entrada de SVG (ícone novo, ilustração vetorizada,
   logo de parceiro): sai com código 1 em `style=`, `<script>`, `on*`, `href` externo, raster embutido ou sem `viewBox`
   — os mesmos riscos que a CSP estrita barra.
2. **SVGO** (`npx svgo@<versão fixa>`) entre o vetorizador e o auditor.
3. **Não adotar:** fonte de ícone com ligadura (Material Symbols como fonte) num app com CSP e leitor de tela; Lottie ou
   3D em tempo real em área logada.

### (c) Regras para o design system (produto real e kit de front-end)
1. **`width` e `height` em toda `<img>`**, e `fetchpriority="high"` **só na imagem do LCP** (Mailchimp usa 7, Headspace 4).
   Abaixo da dobra, `loading="lazy"`; nunca `lazy` no LCP.
2. **SVG acessível pelo padrão testado** (Smashing, §1.10): ícone decorativo `aria-hidden="true"` e o nome no botão;
   SVG que informa: `<svg role="img"><title>…</title></svg>` (ou `aria-labelledby` para o `title`); descrição longa com
   `<desc>`. `alt` de ícone diz a função, não "chat icon".
3. **Ícone nunca por fonte de ligadura** (o nome do glifo vira texto: Itaú, AI Studio). Lucide em SVG resolve:
   registrar a proibição para que ninguém troque por fonte.
4. **AVIF + WebP por `<picture>`** para foto e ilustração raster (Mailchimp), com arquivo próprio por largura quando o
   recorte muda (Monzo). Nada de imagem do LCP em `data:` base64 (Headspace) nem PNG cru gerado por IA (Midjourney).
5. **Conjunto de ícones = um estilo**: mesmo `viewBox`, uma espessura, traço **ou** preenchido, `currentColor`. Ícone de
   outra biblioteca entra redesenhado, não misturado (`auditar_svg.py --icone`).
6. **Movimento decorativo tem botão de pausa** (Firefly "Pause motion", Itaú "pausar") além do `prefers-reduced-motion`.
7. **Nome de arquivo e texto de teste não vão ao ar** (Coca-Cola `banner-test.jpg`, "Coka", "oficiales"): QA de
   conteúdo confere nomes de mídia e `alt` antes da publicação.

### (d) Padrões de grandes marcas para uma área logada (sem JS obrigatório, CSP estrita)
1. **Canal "Relatar um problema de acessibilidade" ao lado do "Pular para o conteúdo"** (LEGO): um link para a página
   de acessibilidade/formulário já previsto na lista (d) do doc 25. Só HTML.
2. **Atalhos múltiplos de salto** (Vivo e Itaú: conteúdo, menu, rodapé; Vivo ainda "pesquisa"): no Portal, "Pular para
   o conteúdo" + "Ir para o menu" no layout logado, com `id` de destino que existe e um `main` de verdade (a Vivo tem 4
   atalhos e nenhum `main`).
3. **Selo de confiança como imagem com `alt` que diz o fato** (Monzo "FSCS protected", "Which? Recommended Provider…"):
   nas páginas públicas, selos de registro/regulação do produto como `<img alt="…">` com o texto do selo, nunca imagem muda.
4. **Ilustração de estado vazio como sistema** (Duolingo, Headspace, Mailchimp): 4–6 spots no mesmo estilo para os
   estados vazio, erro, sucesso e "aguardando aprovação", gerados no Antigravity pelo `serie-de-spots.md`, vetorizados e
   auditados; a mensagem continua no HTML ao lado (`alt=""` na imagem).

### (e) Branches que podem rodar no Antigravity (Nano Banana) — proposta
| Branch | O que o Antigravity faz | O que volta para o Claude Code / o repositório |
|---|---|---|
| `assets/spots-estados` | folha de estilo + 4–6 spots (`serie-de-spots.md`), 2K | PNG aprovados → `vetorizar.py` → SVGO → `auditar_svg.py` (VM ou local) |
| `assets/hero-publico` | hero 16:9 + 9:16 da página pública (`hero-editorial.md`) | `imagem_para_web.sh` → `<picture media>` |
| `assets/icones-dominio` | o **agente** escreve SVG dos ícones que o Lucide não tem (`familia-de-icones-svg.md`) | `auditar_svg.py --icone` até sair 0 |
| `assets/og` | fundo da `og:image` 1200×630 (`og-image.md`) | título por cima no build |

**Ordem sugerida:** (c)1 e (c)3 (regra e QA, sem custo) → (b)1 no QA → (d)2 e (d)3 → branch `assets/spots-estados`
quando o humano liberar o Antigravity para o projeto.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Elementos de forma: ponto, linha, plano](../../03_conhecimento/design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Textura e padrão](../../03_conhecimento/design/conceitos/04-textura-e-padrao.md) — Design gráfico
- [Ênfase e ponto focal](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Identidade e assinatura visual](../../03_conhecimento/design/conceitos/44-identidade-e-assinatura-visual.md) — Branding
- [Consistência e arquitetura de marca](../../03_conhecimento/design/conceitos/47-consistencia-e-arquitetura-de-marca.md) — Branding
- [Imagem, ilustração e iconografia](../../03_conhecimento/design/conceitos/48-imagem-ilustracao-e-iconografia.md) — Branding
- [Benchmarking e repertório](../../03_conhecimento/design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
<!-- indice:fim -->
