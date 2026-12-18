---
id: coerencia-de-destino
titulo: "Coerência de destino (anúncio → página)"
familia: conversao
grupo: jornada
pergunta: "quem clicou encontra, na primeira tela, exatamente o que o anúncio, o assunto ou o link prometeu?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 26 C12 (página de destino × transição; landing de campanha é destino) — 2026-10-23"
  - "doc 31 R02, R03 (uma frase igual em título, meta, JSON-LD, llms.txt e cabeçalho; título trocado no celular) — 2026-10-24"
  - "tópico 36 passo 8 (landing de campanha: um objetivo, sem menu) — 2026-10-24"
  - "03_conhecimento/copy/FONTES.md: T4D passos 3, 6 e 22 (clickbait = assunto que não bate com o conteúdo; não citar o assunto no corpo; assunto ≤ 40 caracteres), LC p26–27 (clickbait só se inofensivo e revelado), DES nº 28 e 36 (tarja de curiosidade, link oculto: anti-padrões) — 2026-10-27"
  - "Google Ads Help: landing page experience (support.google.com/google-ads/answer/2404197) — 2026-10-28"
  - "Lighthouse 12.8.2 local em stripe.com/br, linear.app, shopify.com — 2026-10-28"
medidas:
  - "a frase-promessa do anúncio/assunto/link aparece (ou é respondida) na primeira tela do destino | planilha origem → destino + captura | seção Como medir"
  - "landing de campanha sem navegação que leve para fora (0 links de menu) | inspeção | tópico 36 passo 8"
  - "taxa de rejeição e conversão por origem (UTM) | analytics no servidor ou PostHog | conceito 61"
topicos: [36, 20, 28]
docs: [26, 31]
repos: [vercel-shop]
vm: []
ferramentas: [capturar-telas.mjs, detectar-pilha.js]
toolkits: []
starter_kit: []
links: [ecommerce-conversao.md]
mcp: [chrome-devtools-mcp]
conceitos: [titulo-que-diz-o-trabalho, experimentacao, velocidade-de-carga]
tensoes: []
---

# 60 — Coerência de destino (anúncio → página)

## Em uma frase
O clique é uma promessa: a página de chegada repete a mesma oferta, com as mesmas palavras e a mesma imagem, na
primeira tela, sem desvios — e o que a máquina lê (título, meta, dados estruturados) diz a mesma coisa.

## Quando importa e quando não usar
- Importa em anúncio → landing, e-mail → página, assunto → corpo, post → link, resultado de busca/IA → página,
  botão → próxima tela.
- Sinais: rejeição alta numa campanha e baixa em outra para a mesma página; anúncio fala de desconto e a página não
  mostra; assunto curioso e corpo sobre outra coisa; landing com menu completo; a IA descreve o produto com o nome
  antigo.
- Não se aplica a página de transição (home, categoria), que serve a muitas origens; para elas, crie destinos
  específicos por campanha.

## O que a evidência diz
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C12] Destino entrega o que a pessoa veio buscar; quem chega por anúncio quer resposta e
  ação; menu e links para fora competem com a conversão [INFERÊNCIA 2026-10-23: do próprio doc 26].
- [LIDO 2026-10-24: doc 31 R02, R03, legenda automática] Quatro descrições diferentes (título, meta, `llms.txt`, JSON-LD) confundem
  buscadores e IA; o celular troca o título; a imagem que explicava some (exemplo visual [SEM VISUAL 2026-10-27: não confirmado nos quadros]). "Uma frase clara é mais fácil de repetir."
- [LIDO 2026-10-24: tópico 36 passo 8] Landing de campanha: um objetivo, uma ação, sem menu, ≤ 3 tamanhos de destaque.
- [LIDO 2026-10-27: T4D passo 3] Clickbait é quando o assunto/miniatura não bate com o conteúdo: a pessoa se sente enganada.
  Drama e curiosidade são válidos se o conteúdo entrega e amarra com o gancho.
- [LIDO 2026-10-27: T4D passo 6] No corpo do e-mail, não dependa do assunto (a pessoa já esqueceu); o corpo se sustenta sozinho.
- [LIDO 2026-10-27: T4D passo 22] Assunto ≤ 40 caracteres, senão corta no celular.
- [LIDO 2026-10-27: LC p26–27] Isca só é aceitável quando é brincadeira inofensiva revelada logo — a fonte relata que o público
  aceitou; é aposta de criador com audiência quente [NÃO CONFIRMADO 2026-10-27: como regra].
- [LIDO 2026-10-27: DES nº 28 e 36] "Tarja de curiosidade" (esconder a parte importante) e "link oculto" (link com nome que não diz
  o destino) aumentam clique em stories; em interface, são o anti-padrão desta regra (e do WCAG 2.4.4).

## Regras de decisão
- **Uma frase-promessa por campanha**, repetida no anúncio/assunto e no `h1` ou subtítulo do destino (palavras iguais,
  não sinônimos).
- **Mesma imagem ou o mesmo objeto visual** do anúncio na primeira dobra do destino.
- **Oferta do anúncio (desconto, prazo, bônus) visível na primeira tela**, com a condição.
- **Campanha → destino próprio**, sem menu de navegação; links para fora só no rodapé (política, contato).
- **Gancho curioso permitido no canal só se a primeira tela do destino o resolve**; nunca esconder o que é nem para
  onde leva.
- **Link e botão dizem o destino** ("Ver os 3 planos"), nunca "não seja curioso, clique".
- **Metadados coerentes:** `h1`, `<title>`, meta description, JSON-LD, `llms.txt` e OG com a mesma frase.
- **Celular = mesma promessa** do desktop; variação só como teste declarado.
- **Velocidade faz parte da coerência:** destino com LCP ≤ 2,5 s no celular (quem clica e espera, sai) — doc 31 R02,
  R03 mediram 8 s e 13 s; orçamento no tópico 26.

## Como vira interface
- Destinos por campanha (`/c/black-friday`) a partir de um modelo; UTM lida no servidor para escolher título e
  imagem (sem JS no cliente); `og:title`/`og:image` iguais ao anúncio.
- Como escrever ganchos honestos: [`03_conhecimento/copy/03-titulos-e-ganchos/primeira-frase-e-titulo.md`](../../copy/03-titulos-e-ganchos/primeira-frase-e-titulo.md);
  por que tarja e link oculto não entram: [`03_conhecimento/copy/04-historias-e-engenharia-social/dispositivos-de-engajamento.md`](../../copy/04-historias-e-engenharia-social/dispositivos-de-engajamento.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [engenharia-social](../../copy/08-por-fonte/engenharia-social.md) · [tyson4d-mega-curso](../../copy/08-por-fonte/tyson4d-mega-curso.md).

## Tokens e componentes
- Modelo de landing de campanha (herói, prova, oferta, FAQ, ação) sem `Nav` principal.
- Peças: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passos 8 e 10 (destino; superfície para agentes);
  [tópico 20](../../topicos/20-seo-metadata-jsonld-sitemap.md) (title, meta, JSON-LD, OG); [tópico 28](../../topicos/28-receita-nova-landing-page.md);
  `04_recursos/ferramentas/capturar-telas.mjs` (primeira dobra do destino) e `04_recursos/ferramentas/detectar-pilha.js` (sinais da página);
  [vercel-shop](https://github.com/vercel/shop) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) (`llms.txt` e Markdown por página); `chrome-devtools-mcp` (auditoria Lighthouse e LCP do destino; o catálogo marca o `lighthouse-mcp` como dispensável).

## Piso técnico
- LCP ≤ 2,5 s no celular; destino renderizado no servidor; nada de vídeo em autoplay como LCP.
- Texto de link com propósito (WCAG 2.4.4); `lang` correto (doc 25 §5.9: lojas em pt-PT/espanhol no Brasil).
- Personalização por UTM no servidor, sem dado pessoal na URL.

## Evidência de mercado
- [LIDO 2026-10-28: Google Ads Help, "Landing page experience"] O Google define a experiência da página de destino como
  quão relevante e útil ela é para quem clicou no anúncio, e a usa como um dos 3 componentes do Índice de Qualidade (com
  CTR esperado e relevância do anúncio) — coerência anúncio → página tem custo direto em mídia paga.
- [MEDIDO 2026-10-28: Lighthouse 12.8.2 local, celular simulado, 1 execução] Páginas iniciais usadas como destino de
  campanha: stripe.com/br LCP 7,6 s (nota 28, 2,1 MB); linear.app LCP 16,2 s (nota 39, 2,7 MB); shopify.com LCP 4,7 s
  (nota 47, 2,0 MB). Todas acima do limite de 2,5 s; uma execução só (o tópico 26 pede mediana de 5), então leia como
  ordem de grandeza.
- [LIDO 2026-10-24: doc 31 R02, R03, legenda automática] monday.com e ClickUp: descrições divergentes entre metadados e título; LCP de
  8 s e 13 s no celular.

## Como medir
1. **Planilha origem → destino:** para cada anúncio/assunto/link, a frase-promessa e onde ela aparece no destino
   (captura a 375 px). Limiar: 100% na primeira tela.
2. **Metadados:** `view-source` dos 5 lugares. Limiar: mesma frase.
3. **Velocidade:** Lighthouse celular ×5 (mediana). Limiar: LCP ≤ 2,5 s.
4. **Por origem:** rejeição e conversão por UTM; a campanha com rejeição ≥ 1,5× a média é a primeira a revisar
   [INFERÊNCIA 2026-10-27: limiar desta base].

## Treino
1. Pegue 3 anúncios reais (biblioteca de anúncios pública) e capture os destinos; marque onde a promessa aparece.
   Entrega: tabela + correção de 1 destino.
2. Escreva assunto (≤ 40 caracteres), pré-cabeçalho e primeira frase de um e-mail em que a primeira frase resolve o
   assunto.
3. Reescreva 3 links "clique aqui"/"saiba mais" com o destino.

## Tensões e erros comuns
- **Curiosidade × confiança:** o gancho aumenta clique e, se não resolvido, aumenta rejeição e queima a lista
  (descadastro, spam).
- Landing com menu; desconto do anúncio escondido; assunto citado no corpo ("como eu disse no assunto…"); nomes
  diferentes do produto em cada canal.

## Onde aplicar
- **Landing:** um destino por campanha, mesma frase e imagem.
- **Loja:** anúncio de produto → PDP do mesmo produto e variação, não a home.
- **SaaS/painel:** e-mail de recurso → a tela do recurso, não o painel inicial.
- **App:** notificação → a tela exata do assunto (deep link).

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [36](../../topicos/36-padroes-de-grandes-marcas.md) · [20](../../topicos/20-seo-metadata-jsonld-sitemap.md) · [28](../../topicos/28-receita-nova-landing-page.md)
- **Docs:** [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [vercel-shop](https://github.com/vercel/shop)
- **Ferramentas:** [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Links:** [ecommerce-conversao.md](../../../04_recursos/links/ecommerce-conversao.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Experimentação](61-experimentacao.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md)
- **Quem aponta para cá:** [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Experimentação](61-experimentacao.md)
<!-- ligacoes:fim -->
