---
id: identidade-e-assinatura-visual
titulo: "Identidade e assinatura visual"
familia: marca
grupo: identidade
pergunta: "o que nesta tela só poderia ser desta marca, e isso aparece sempre igual?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "medição própria: 04_recursos/ferramentas/medir-assinatura-de-marca.py na VM do Colab, 20 páginas de 15 marcas, 1440 e 375 px — 2026-10-28"
  - "Spotify for Developers, Design guidelines (logo: 70 px / 21 px mínimos, área de proteção = ½ da altura do ícone; verde só sobre preto ou branco), developer.spotify.com/documentation/design — 2026-10-28"
  - "Apple, App Store Marketing Guidelines (selo ≥ 40 px na tela; área de proteção = ¼ da altura; 1/10 em leiaute apertado), developer.apple.com/app-store/marketing/guidelines — 2026-10-28"
  - "Mailchimp, Brand assets (Freddie sempre piscando, sempre com o nome; Cavendish Yellow como cor-herói), mailchimp.com/about/brand-assets — 2026-10-28"
  - "Ehrenberg-Bass Institute (J. Romaniuk), Brands of Distinction: grade de ativos distintivos fama × unicidade, marketingscience.info/brands-of-distinction — 2026-10-28"
  - "doc 32 §2.1–§2.2, §5.3 (Mailchimp e Duolingo: mascote, cor de assinatura, folha de mascote) — 2026-10-24"
  - "doc 29 §0.3 e §3 (20 sites de moda, arte e cultura: fonte da marca com fallback ajustado; pilhas) — 2026-10-24"
  - "doc 30 M01 e M06 (direção de arte: emoção escolhida; intenção antes da técnica), legendas lidas — 2026-10-24"
  - "tópico 36 passo 17 (fonte da marca com fallback de métricas; no máximo duas famílias com papéis fixos) — 2026-10-24"
medidas:
  - "famílias de fonte com ≥ 5% do texto por página ≤ 2 | medir-assinatura-de-marca.py (fonte.familias_ge_5pct) ou DevTools | seção Como medir"
  - "cor de fundo da ação principal = 1 valor em todas as páginas da marca | medir-assinatura-de-marca.py (acao.fundo_top) em ≥ 2 páginas | seção Como medir"
  - "logo: tamanho mínimo e área de proteção escritos em número no brandbook e respeitados | leitura do brandbook + DevTools (caixa do logo) | Spotify e Apple"
  - "cor de marca usada como fundo de texto: contraste do par ≥ 4,5:1 | axe ou DevTools | WCAG 1.4.3"
topicos: [36, 02, 18, 21]
docs: [29, 30, 32]
repos: []
vm: []
ferramentas: [medir-assinatura-de-marca.py, detectar-pilha.js]
toolkits: [direcao-de-design, sistema-de-ilustracao]
starter_kit: [vanilla, nextjs]
links: [grandes-marcas.md]
mcp: []
conceitos: [cor, tipografia, historia-e-direcao-estetica, sistema-de-design, voz-e-tom, consistencia-e-arquitetura-de-marca, imagem-ilustracao-e-iconografia, benchmarking-e-repertorio, pesquisa-e-teste-com-usuarios, chamada-para-acao]
tensoes: [contraste]
---

# 44 — Identidade e assinatura visual

## Em uma frase
A identidade é o pequeno conjunto de elementos que só a marca usa — logo, uma ou duas fontes, uma cor de ação, uma
forma recorrente, às vezes um mascote — e a assinatura é repetir esse conjunto **sempre do mesmo jeito**, com números
(tamanho mínimo, área de proteção, papel de cada cor), para que qualquer pessoa ou agente reconheça a marca sem ver o
nome.

## Quando importa e quando não usar
- Importa ao receber um brandbook, ao criar uma marca nova, ao redesenhar, ao abrir um canal novo (app, e-mail,
  página de campanha) e quando "o site parece um modelo pronto".
- Sinais: três ou mais fontes na mesma página; cor de botão diferente entre páginas; logo esticado, recolorido ou sem
  respiro; mascote que muda de traço; a marca só é reconhecível pelo nome.
- **Não use** para justificar enfeite: assinatura é poucos elementos repetidos, não muitos elementos novos. A
  composição de cada tela é de [hierarquia](14-hierarquia.md) e [ênfase](08-enfase-e-ponto-focal.md).
- O **como vira token** (camadas, nomes, pacote para agente) é do [46 — sistema de design](46-sistema-de-design.md); a
  **voz** é do [45](45-voz-e-tom.md); a família de marcas e a coerência entre páginas, do [47](47-consistencia-e-arquitetura-de-marca.md);
  foto, ilustração e ícone, do [48](48-imagem-ilustracao-e-iconografia.md).

## O que a evidência diz
- [MEDIDO 2026-10-28: medir-assinatura-de-marca.py, VM do Colab, 20 páginas de 15 marcas, 1440 px] Em **19 de 20**
  páginas, no máximo **2 famílias** de fonte levam ≥ 5% do texto; a exceção (Spotify Premium, 3) são três cortes da
  mesma família própria (SpotifyMixUI, …Title, …TitleVariable). Uma família só: Airbnb, GOV.UK, IBM, Stripe, Shopify,
  Spotify (início). Duas, com papéis fixos (texto × display ou texto × mono): Apple (SF Pro Text × Display), Nubank
  (nuSans Text × Display), Notion (NotionInter × Lyon Text), Linear (Inter × Berkeley Mono), Duolingo.
- [MEDIDO 2026-10-28: idem] O nome da marca está no nome da família de fonte em **9 de 15** marcas (Airbnb Cereal,
  duolingo-sans, GDS Transport, IBM Plex, NotionInter, nuSans, Shopify-Inter, SpotifyMixUI, Wise Sans): a fonte é
  ativo de marca, não escolha de catálogo.
- [MEDIDO 2026-10-28: idem] A **cor de ação** (fundo mais frequente das ações com fundo) é uma só e reconhecível:
  Apple `rgb(0, 113, 227)`, Mailchimp `rgb(255, 224, 27)`, Wise `rgb(159, 232, 112)`, Nubank `rgb(141, 13, 227)`,
  GOV.UK `rgb(15, 122, 82)`, IBM `rgb(15, 98, 254)`. Contraexemplo: a Stripe usa **dois roxos** —
  `rgb(83, 58, 253)` no início e `rgb(99, 91, 255)` em Preços.
- [MEDIDO 2026-10-28: idem] A **forma** da ação também assina: pílula na Apple (raio 980 px), Wise (9999 px), Nubank
  (999 px) e Linear; canto reto em todas as ações do GOV.UK (0 px); 26 px no Mailchimp.
- [LIDO 2026-10-28: Spotify, Design guidelines] Regras com número para o logo: mínimo de **70 px** (logo completo) e
  **21 px** (só o ícone) na tela; área de proteção de **metade da altura do ícone**; verde só sobre preto ou branco,
  senão logo monocromático; nunca recolorir, girar, esticar nem usar no meio de frase; a palavra nunca sem o ícone.
- [LIDO 2026-10-28: Apple, App Store Marketing Guidelines] O selo tem mínimo de **40 px** de altura na tela e área de
  proteção de **¼ da altura** (1/10 só em leiaute muito apertado); um selo por leiaute, subordinado à mensagem principal.
- [LIDO 2026-10-28: Mailchimp, Brand assets] O mascote (Freddie) **sempre pisca** e sempre vem com o nome; o amarelo
  Cavendish é a cor-herói e o Peppercorn, o acento. A página não dá números de tamanho mínimo: "dê espaço para
  respirar" — brandbook sem número deixa a decisão para quem aplica.
- [LIDO 2026-10-28: Ehrenberg-Bass, Brands of Distinction] Um elemento vira **ativo distintivo** quando é **famoso**
  (quem compra a categoria o liga à marca) e **único** (os concorrentes não o usam). Famoso e não único → evitar
  (convida cópia); único e não famoso → investir; fraco nos dois → testar ou descartar. Mudar identidade sem medir
  custa caro (o caso da embalagem da Tropicana, revertida em menos de um mês). A página não dá limiar numérico.
- [LIDO 2026-10-24: doc 32 §2.2, §5.3] Duolingo: mascote com proporção fixa, contorno grosso e **cor de assinatura**
  verde no CTA; o kit `sistema-de-ilustracao` transforma isso em "uma cor que atravessa todas as peças, sempre no mesmo
  papel".
- [MEDIDO 2026-10-24: doc 29 §0.3, §3] LV e Chanel servem a fonte da marca com **fallback de métricas ajustadas**
  ("arial-adjusted"): a assinatura não pode custar CLS.
- [LIDO 2026-10-24: doc 30 M01, M06, legendas] A direção de arte começa por "como quero que a pessoa se sinta aqui";
  a técnica vem depois. Sem a frase de intenção, a identidade vira lista de adjetivos.

## Regras de decisão
- **Fontes por página: ≤ 2 famílias com ≥ 5% do texto**, cada uma com papel fixo (texto, display ou mono) — medido em
  19 de 20 páginas de 15 marcas [MEDIDO 2026-10-28: medir-assinatura-de-marca.py]; uma terceira só se for corte da
  mesma família.
- **Uma cor de ação por marca**: o fundo da ação principal tem **1 valor** em todas as páginas (0 variações). Duas
  quase iguais (como os dois roxos da Stripe) viram 1 token [MEDIDO 2026-10-28: medir-assinatura-de-marca.py].
- **Logo com número**: o brandbook declara tamanho mínimo e área de proteção. Sem número, adote o padrão das marcas
  lidas — logo completo ≥ 70 px, só o símbolo ≥ 21 px, respiro ≥ ½ da altura do símbolo (Spotify) e, para selos,
  ≥ 40 px com respiro ≥ ¼ da altura (Apple) [LIDO 2026-10-28: Spotify e Apple].
- **Logo sobre fundo**: a versão colorida só sobre os fundos que o brandbook permite; nos outros, monocromática
  (preta no claro, branca no escuro) [LIDO 2026-10-28: Spotify].
- **Cor de marca clara (amarelo, verde-limão) como fundo de botão** → texto escuro sobre ela, com contraste ≥ 4,5:1
  (WCAG 1.4.3). Mailchimp e Wise fazem assim [MEDIDO 2026-10-28: fundos de ação]. Se a cor de marca não passa nem
  como fundo nem como texto, ela vira acento (borda, ícone ≥ 3:1, WCAG 1.4.11), não fundo de texto.
- **Mascote ou personagem**: invariante enumerado (proporção, traço, cor de assinatura, expressão fixa como a piscada
  do Freddie) escrito antes da 1ª peça (`04_recursos/toolkits/sistema-de-ilustracao`; [LIDO 2026-10-28: Mailchimp]).
- **Ativo novo de identidade**: só vira assinatura depois de um teste de reconhecimento (mostrar o elemento sem o nome
  e perguntar de que marca é). [INFERÊNCIA 2026-10-28] Reconhecido por menos da metade das pessoas → ainda é "investir",
  não "usar" (a grade da Ehrenberg-Bass não dá número; o limiar é hipótese a medir).
- **Fonte da marca na web**: `@font-face` com `font-display` e fallback de métricas ajustadas (doc 29 §3: LV, Chanel);
  a assinatura não pode mover o layout ([tópico 18](../../topicos/18-imagens-fontes-cls.md)).

## Como vira interface
- Logo em SVG inline no cabeçalho, dentro do link para a página inicial, com nome acessível ("Página inicial da
  <marca>"): é o que Airbnb, GOV.UK, Nubank, Spotify e Stripe fazem [MEDIDO 2026-10-28].
- `min-inline-size` do logo pelo mínimo do brandbook e `padding` da área de proteção em token (`--logo-respiro`).
- Duas famílias em variáveis de papel: `--font-texto`, `--font-display` (ou `--font-mono`); nunca nome de família em
  componente.
- Cor de ação num token só (`--color-acao`, `--color-acao-texto`), que todos os botões primários usam; a forma
  (raio) num token de forma (`--radius-acao`).
- Frase de intenção da página no topo do brief (`04_recursos/toolkits/direcao-de-design/brief-de-design.md` §6 "Assinatura
  visual").

## Tokens e componentes
- Camada **marca** da espinha de tokens (`04_recursos/toolkits/direcao-de-design/espinha-de-tokens.md`): logo (arquivos, mínimos,
  respiro), cor de ação e cor de assinatura, famílias com papel, forma de ação (raio), motivo recorrente. O resto da
  cadeia token → componente é do [46](46-sistema-de-design.md).
- Peças do repositório e para quê:
  - medir a assinatura de qualquer página pública (famílias, cor e raio da ação, tokens declarados, logo):
    `04_recursos/ferramentas/medir-assinatura-de-marca.py` (na VM; nasceu nesta frente);
  - pilha e fontes de um site de marca: `04_recursos/ferramentas/detectar-pilha.js` (doc 29);
  - mascote, série de ilustrações e cor de assinatura: `04_recursos/toolkits/sistema-de-ilustracao` (doc 32);
  - brief com a seção "Assinatura visual": `04_recursos/toolkits/direcao-de-design`;
  - tokens de cor e tema: [tópico 02](../../topicos/02-design-tokens.md), [tópico 21](../../topicos/21-tema-claro-escuro-i18n.md);
    fonte sem CLS: [tópico 18](../../topicos/18-imagens-fontes-cls.md); padrões de marcas: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 17–18;
  - variáveis de papel prontas: `04_recursos/starter_kit/vanilla/css/base.css` e `04_recursos/starter_kit/nextjs/app/globals.css`.

## Piso técnico
- Logo com nome acessível (no link ou `<title>` do SVG); logo decorativo repetido no rodapé com `aria-hidden`.
- Cor de marca nunca abaixo de 4,5:1 quando carrega texto (WCAG 1.4.3) nem abaixo de 3:1 quando identifica um
  controle (WCAG 1.4.11).
- Fonte da marca: subconjunto, `woff2`, `font-display: swap` com fallback ajustado; no máximo 2 famílias a carregar.
- SVG do logo sem `style=`, sem `<script>`, sem `href` externo (CSP estrita; `auditar_svg.py`).
- A identidade funciona sem JS (logo, fontes e cores em HTML e CSS).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-assinatura-de-marca.py, VM do Colab, desktop 1440 px; números por página]

| Marca (página) | Famílias ≥ 5% | Família principal | Cor de ação (fundo mais comum) | Raio da ação |
|---|---|---|---|---|
| Apple (início · iPhone) | 2 · 2 | SF Pro Text | `rgb(0,113,227)` · igual | 980 px · igual |
| Stripe (início · Preços) | 1 · 1 | sohne-var | `rgb(83,58,253)` · **`rgb(99,91,255)`** | 4 px · **16,5 px** |
| Mailchimp (início · Preços) | 1 · 1 | Tally (display: Means Web) | `rgb(255,224,27)` · igual | 26 px · igual |
| Wise | 1 | Inter (display: Wise Sans, 3%) | `rgb(159,232,112)` | 9999 px |
| Nubank | 2 | nuSansDisplay / nuSansText | `rgb(141,13,227)` | 999 px |
| GOV.UK (início · Design System) | 1 · 1 | GDS Transport | `rgb(15,122,82)` · igual | 0 px · igual |
| IBM | 1 | IBM Plex Sans | `rgb(15,98,254)` | 0 / 4 px |
| Airbnb (início · Ajuda) | 1 · 1 | Airbnb Cereal VF | cinza/preto | 8 px e 50% · 12 px |

- [LIDO 2026-10-28: Spotify, Design guidelines] Logo com mínimos (70 px; 21 px), respiro (½ do ícone) e cor só sobre
  preto ou branco; tipografia de parceiros na fonte padrão do sistema, nunca imitando a da Spotify.
- [LIDO 2026-10-28: Apple, App Store Marketing Guidelines] Selo ≥ 40 px, respiro de ¼; o selo da Apple vem primeiro
  numa fila de selos e é o preto, não o branco, quando há outros.
- [LIDO 2026-10-28: Mailchimp, Brand assets] Mascote com expressão fixa e cor-herói nomeada; sem números de tamanho.
- [MEDIDO 2026-10-24: doc 32 §0.2] Duolingo: 150 `<use>` de sprite SVG e LCP em texto — a marca vem do traço e da cor,
  não de imagem pesada.

## Como medir
1. **Famílias e cor de ação:** rode `04_recursos/ferramentas/medir-assinatura-de-marca.py` (na VM; comando no cabeçalho do
   script) em ≥ 2 páginas do site, a 1440 e 375 px. Limiar: `familias_ge_5pct` ≤ 2; `acao.fundo_top[0]` igual em todas
   as páginas.
2. **Logo:** DevTools → caixa do logo no menor tamanho de tela; altura ≥ mínimo do brandbook e `padding` ≥ respiro.
3. **Contraste da cor de marca:** axe ou DevTools nos pares texto × cor de marca (≥ 4,5:1) e borda/ícone (≥ 3:1).
4. **Reconhecimento:** mostre 5 elementos (cor, forma, mascote, fonte, ícone) sem o nome a 5 pessoas do público e
   anote quantas acertam a marca; repita depois de mudanças ([63](63-pesquisa-e-teste-com-usuarios.md)).

## Treino
1. Rode o medidor em 2 páginas de uma marca que você admira e em 2 do seu projeto; entregue a tabela e marque cada
   divergência (família, cor de ação, raio) com a correção em token.
2. Escreva a "ficha de identidade" de uma marca pública: logo (mínimo, respiro), 2 famílias com papel, 1 cor de ação,
   1 forma, 1 motivo — e o que **nunca** fazer, como as páginas da Spotify e da Mailchimp fazem.
3. Monte a grade fama × unicidade com 5 elementos de uma marca, por um teste de reconhecimento com 5 pessoas.

## Tensões e erros comuns
- **Cor de marca × contraste ([07](07-contraste.md)):** a cor da marca é fraca demais para texto; a saída é texto
  escuro sobre ela ou usá-la como acento, nunca baixar o contraste "pela marca".
- **Assinatura × direção de cada página ([17](17-historia-e-direcao-estetica.md)):** campanha pede expressão; a
  assinatura (logo, cor de ação, fonte) não muda, o resto pode.
- Dois tons "quase iguais" da cor de ação (Stripe); raio de botão diferente entre páginas (Stripe, Airbnb).
- Copiar o elemento famoso de um concorrente: na grade da Ehrenberg-Bass é "famoso e não único" — evite.
- Três ou mais famílias para "dar personalidade": quase nenhuma marca medida faz isso.

## Onde aplicar
- **Landing e campanha:** logo, cor de ação e fonte iguais às do site; a expressão fica na imagem e no layout.
- **Loja:** cor de ação única para "comprar"; mascote ou ilustração só onde informa (vazio, sucesso).
- **SaaS/painel:** uma família de texto + mono; a marca aparece pouco e sempre igual (logo, cor de ação, foco).
- **App:** ícone do app e tela de abertura com o mesmo símbolo e cor do site; respiro do logo pelo brandbook.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [02](../../topicos/02-design-tokens.md) · [18](../../topicos/18-imagens-fontes-cls.md) · [21](../../topicos/21-tema-claro-escuro-i18n.md)
- **Docs:** [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [32](../../../02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md)
- **Ferramentas:** [medir-assinatura-de-marca.py](../../../04_recursos/ferramentas/medir-assinatura-de-marca.py) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design) · [sistema-de-ilustracao](../../../04_recursos/toolkits/sistema-de-ilustracao)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [grandes-marcas.md](../../../04_recursos/links/grandes-marcas.md)
- **Vizinhos:** [Cor](02-cor.md) · [Tipografia](05-tipografia.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Voz e tom](45-voz-e-tom.md) · [Consistência e arquitetura de marca](47-consistencia-e-arquitetura-de-marca.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md) · [Chamada para ação](56-chamada-para-acao.md)
- **Em tensão com:** [Contraste](07-contraste.md)
- **Quem aponta para cá:** [Cor](02-cor.md) · [Tipografia](05-tipografia.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Voz e tom](45-voz-e-tom.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Consistência e arquitetura de marca](47-consistencia-e-arquitetura-de-marca.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md) · [Chamada para ação](56-chamada-para-acao.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md)
<!-- ligacoes:fim -->
