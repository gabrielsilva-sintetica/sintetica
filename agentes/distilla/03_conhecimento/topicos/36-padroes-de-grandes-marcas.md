# Padrões de grandes marcas: e-commerce, SaaS, moda e arte

**Resumo em 3 linhas**
- O que se repete em sites e apps de grande escala, contado em amostras de 20 sites + 20 apps por rodada, e como levar
  cada padrão para outro produto **sem JS obrigatório e com CSP estrita**.
- Rodada 5 (doc 25 + doc 26): comércio e conversão — formulário nativo, data de entrega, prova com contexto, botão que
  diz o que acontece, garantia perto da decisão, confiança em degraus, dado pessoal fora da URL.
- Rodada 6 (docs 27–28): SaaS — primeiro uso sem tour, vazio com tipo, menus com semântica, painéis e tabelas densas, atalhos; a rodada 7 (moda, arte, editorial) amplia na seção própria.

## Quando usar / quando NÃO usar
- Use ao desenhar ou revisar página pública que pede ação (landing page, cadastro, PDP, formulário de contato), checkout
  e fluxos de decisão; use também como fonte de "o que o usuário já espera" por ter visto em marcas grandes.
- Use a contagem ("7 de 20") como sinal de convenção, não como prova de que converte: são **observações** [OBSERVADO],
  não testes A/B. Para efeito em conversão, procure o teste (GoodUI, Baymard, doc 25 §1; doc 26).
- NÃO copie o que as marcas fazem de errado só porque são grandes: 4 de 20 sites não têm `main`, 15 de 34 bloqueiam
  robôs, vários repetem CTA e empurram o app — anti-padrões, listados abaixo.
- NÃO traga padrão que dependa de JS para funcionar (carrossel automático, modal de login, editor visual de A/B) para um
  produto com regra de "sem JS obrigatório".

## Como funciona (princípio)
A decisão de comprar, cadastrar ou deixar o contato é um degrau de confiança (pirâmide da NN/g, doc 26 C20). Marcas
grandes sobem esse degrau com quatro coisas: **dizer antes o que vai acontecer** (preço, data, passo seguinte),
**mostrar prova com contexto** (base e data), **pedir só o necessário e dizer para quê**, e **não quebrar quando o JS
falha** (as ações principais são `<form>`).

## Receita genérica (rodada 5 — comércio e conversão)

### Passo 1 — A ação principal funciona sem JS
- Comprar, pôr no carrinho, buscar, cadastrar: `<form method="post">` (ou GET para busca e filtro) com `action` real.
  6 de 20 sites fazem isso visivelmente (Amazon, Glossier, Mercado Livre, IKEA, Netshoes, Shopify) [OBSERVADO doc 25 §5.1].
- Depois do POST, **303 para a página de origem** (padrão PRG — Post/Redirect/Get), como o Hydrogen e o Dawn [LIDO doc 25 §2.2, §2.5].
- Paginação de lista como link (`?page=2`), não só "carregar mais" por script (ASOS, Americanas).

### Passo 2 — O botão diz o que vai acontecer
- Objeto e valor no nome do botão quando houver valor ("Adicionar à sacola — R$ 89"; "Aprovar comissão de R$ 1.250,00").
- No lugar do botão desabilitado, **o passo que falta** ("Escolha um tamanho") — Allbirds.
- O custo que pesa na decisão **ao lado** do botão: frete, "frete grátis", total (Apple, Natura; doc 26 C08).

### Passo 3 — Data, não prazo
- "Chega entre 12 e 14/11" em vez de "em até 5 dias úteis" quando o sistema sabe a data (Amazon, Uniqlo, Netshoes).
- Mesma regra para pagamento, análise de cadastro, retorno de contato.

### Passo 4 — Prova com contexto, e só autêntica
- Nota **com contagem** e, de preferência, frase de contexto ("97% recomendam", "veste no tamanho para a maioria") —
  7 de 20 PDPs [OBSERVADO].
- Distribuição de notas antes da média, clicável como filtro; esconda com 5 avaliações ou menos (doc 26 C09–C10).
- Número em página pública diz **base e data**; nada de "só restam 3" ou contador inventado (doc 26 C20).

### Passo 5 — Garantia e regra perto da decisão
- Devolução, garantia, renovação e condição do frete **antes** do clique, por extenso (IKEA 365 dias, Gumroad "avisamos
  1 dia antes da renovação", Boticário "válido só para este produto").
- E também no rodapé, com as palavras que as pessoas procuram ("Trocas e devoluções", "Frete", "Privacidade") — doc 26 C19.

### Passo 6 — Pedir pouco, dizer para quê, nunca pôr na URL
- Cada dado pessoal obrigatório tem uma dica com o uso; sem justificativa, vira opcional ou sai (doc 26 C03).
- O caso da maioria é o padrão ("cobrança igual à entrega", já marcado) — doc 26 C02.
- Senha e dado financeiro só depois de a pessoa confirmar a conta (confiança em degraus).
- **Dado pessoal nunca na URL** (nem em redirecionamento de erro, nem em link de e-mail): fica no histórico, nos logs e
  no `Referer`. Valores repostos por cookie *flash* (HttpOnly, curto) ou estado no servidor.
- Pré-preenchimento pela URL só com dado não pessoal (produto, origem, cidade) e sempre editável (Cal.diy, doc 25 §2.10).

### Passo 7 — Escolha única como cartões, etapa como pergunta
- Poucas opções (2–4) que precisam de explicação: `<fieldset>` com `<input type="radio">` estilizado como cartão
  (nome, para quem é, o que inclui), `:has(:checked)` para destacar, foco no `outline` (Uber, Booking, Apple).
- Título de etapa como pergunta ("Qual é o melhor para você?") + link "Precisa de ajuda para escolher?" (Apple).

### Passo 8 — Landing page de campanha é página de destino
- Um objetivo, uma ação principal, sem menu de navegação, no máximo 3 tamanhos de destaque (doc 26 C12–C13).
- Responder antes do botão: quem é, o que ganha, o que acontece depois do envio, quanto tempo leva (Growth.Design,
  Copyhackers). CTA não se repete seis vezes (contra-exemplo: Kiwify).
- Texto de produto em dois formatos: tópicos para escanear + parágrafo para entender (doc 26 C06).

### Passo 9 — Acessibilidade visível
- "Pular para o conteúdo" que aponta para um `main` **que existe** (14 de 20 têm o atalho; 1 aponta para o vazio).
- Declaração de acessibilidade com canal para relatar problema, linkada no rodapé ou no topo (7 de 20; Mercado Livre
  com canal de comentário).

### Passo 10 — Superfície para agentes
- `/llms.txt` e versão Markdown das páginas públicas (Vercel Shop, Growth.Design, Baymard, Really Good Emails) — só o
  que já é público, sem dado de usuário [LIDO doc 25 §5.11].

## Receita genérica (rodada 6 — tecnologia e SaaS: primeiro uso, painéis e produtividade)

### Passo 11 — Primeiro uso sem tour
- Nada de tour nem modal de boas-vindas obrigatório; a interface se explica e a ajuda é "puxada" no lugar (`<details>`
  "Como funciona?") — NN/g (doc 28 S01–S02).
- Para produto com configuração inicial, uma lista de **primeiros passos com progresso**, calculada no servidor, que some
  quando termina (Appcues, Driver.js 1.10; doc 27 (d)1).

### Passo 12 — Vazio com tipo, status verdadeiro e uma ação
- Tipos: primeiro uso, sem resultados (com "Limpar filtros"), sem acesso (dizendo quem libera), aguardando/configurar
  (PatternFly, Pajamas, Cloudscape — doc 27 §1.3–§1.9).
- Nunca "sem registros" durante o carregamento; erro nunca vira vazio (doc 28 S03, Cloudscape).
- O primário do cabeçalho some enquanto o vazio mostra a mesma ação; o rótulo é o mesmo nos dois lugares (Grafana,
  Cloudscape).

### Passo 13 — Menu e ações com semântica
- Botão de menu expõe o estado (`aria-expanded`) — só 8 de 20 sites de tecnologia acertam; `<details>` resolve sem JS.
- "Pular para o conteúdo" aponta para um alvo que existe (9 de 20 funcionam; o Slack aponta para o vazio).
- Ações repetidas (por linha, por plano) têm nome acessível único: "Select plan" 3× (Figma), "COMEÇAR" 4× (Slack) e
  "Open Dialog" 6× (Webflow) são o anti-exemplo.
- Item indisponível agora fica **desabilitado com motivo**; o que o perfil nunca terá não aparece (WWDC25 iPad).

### Passo 14 — Painel, alertas e tabelas
- Gráfico de relance em barras e linhas; sem pizza, rosca, medidor ou 3D; cor só como reforço (NN/g, doc 28 S04).
- Alertas classificados (crítico / pede ação / informativo) e um destaque crítico por tela (doc 28 S05).
- Tabela larga no celular: cabeçalho e primeira coluna fixos (`position: sticky`), coluna cortada na borda como sinal de
  rolagem (doc 28 S06). Comparação só com ≤ 5 opções; no celular, 2 por vez (S07).
- Ações em lote sem JS: caixas de seleção no próprio `<form method="post">` + um botão (doc 28 (b)1).

### Passo 15 — Atalhos e paleta de comandos (quando houver)
- Atalho escrito ao lado da ação (Raycast, VS Code); paleta anunciada por botão visível; retorno depois de executar
  (doc 28 S10–S11).
- Atalho de tecla única só com opção de desligar (Jira; WCAG 2.1.4). Sem JS, a "paleta" é uma página de busca GET que
  lista destinos e ações (doc 24 (b)6).

### Passo 16 — Consentimento, dados e IA na vitrine
- Banner de cookies com "Rejeitar" no primeiro nível e no mesmo peso (3 de 20: Microsoft, Netlify, Atlassian) e que não
  cobre a dobra do celular.
- Resumo de dados no formato do rótulo do Google Play (o que coleta, com quem compartilha, proteção, exclusão) — 8 de 18
  apps declaram não compartilhar; o Linear não coleta nada.
- IA: problema antes da tecnologia, nome descritivo, ícone com texto, sugestão visualmente distinta (NN/g, doc 28
  S15–S17); 9 de 20 heróis de tecnologia já abrem falando de IA.

### Passo 17 — Herói editorial de moda, arte e cultura (rodada 7, docs 29 e 30)
- O herói **é** o ponto focal **e** o LCP: `fetchpriority="high"` uma vez, sem `loading="lazy"`, `width/height` e `alt`
  de função. Acertam LV, Farm Rio e Osklen; erram Louvre (herói com `lazy`) e MoMA (herói sem `alt`) — doc 29 §0.3;
  conceito [08](../design/conceitos/08-enfase-e-ponto-focal.md).
- **Um `h1` real**: 3 de 20 sites sem `h1`, 1 vazio, 5 com vários (um por cartão ou rede social); MASP e It's Nice That
  sem landmarks. Conceito [14](../design/conceitos/14-hierarquia.md).
- **Fonte da marca com fallback de métricas ajustadas** (LV, Chanel, Met) e no máximo duas famílias com papéis fixos;
  Pentagram e MASP vivem com uma. Conceito [05](../design/conceitos/05-tipografia.md).
- **CSS moderno no lugar de JS**: A24 resolve cartões com 8 `@container`, 29 `:has()` e 11 `text-wrap` — e só um
  terceiro (OneTrust); o Met só tem GTM. Orçamento de terceiros é decisão de marca.
- **Movimento com regra de redução**: Rijksmuseum tem 42 regras `prefers-reduced-motion`; LV tem 8 animações por
  rolagem e nenhuma. Transição entre páginas em CSS (`@view-transition { navigation: auto }`), como melhoria
  progressiva (Baseline "limited"). Conceito [09](../design/conceitos/09-movimento.md).
- Pilha por trás de cada marca e onde aprender a construí-la: doc 29 §3.1.

### Passo 18 — Imagem, ícone e vetor nas marcas de consumo (rodada 8, doc 32)
- `width`/`height` faltando em mais de um terço das imagens de 7 de 10 sites; AVIF de verdade em só 2 de 10.
- Ícone por sprite SVG (`<use>`) ganhou da fonte de ícones; a fonte é a que vaza texto quando falha.
- `fetchpriority="high"` usado demais (Mailchimp 7×): uma vez, no LCP.
- Geradores de imagem viraram plataformas multimodelo com 06_agente/MCP; vetor é o diferencial — a cadeia é
  gerar (Nano Banana) → vetorizar → SVGO → auditar (`04_recursos/toolkits/geracao-de-imagens`, `04_recursos/toolkits/sistema-de-ilustracao`).

## Parâmetros recomendados
| Item | Valor |
|---|---|
| Opções em cartões de rádio | 2 a 4; acima disso, `<select>` |
| Avaliações mínimas para mostrar distribuição | > 5 |
| Validade do cookie *flash* de valores repostos | minutos, HttpOnly, SameSite=Lax |
| Tamanhos de destaque numa landing page | ≤ 3 |
| CTA principal repetido | no topo e no fim de uma página longa, não mais |

## Acessibilidade e reduced-motion
- Carrossel só com botão de pausa e link "Pular lista" antes (Glossier, IKEA); sem JS, lista rolável com `scroll-snap`.
- Barra de ação fixa no rodapé do celular (4 de 20 PDPs): não pode cobrir o foco nem o último campo; reserve
  `padding-bottom` do tamanho da barra e use `scroll-padding-bottom`.
- IKEA tem 82 regras `prefers-reduced-motion` [MEDIDO doc 25]: movimento reduzido vale também no comércio.

## Performance
- O que aparece primeiro decide: preço, botão e prova acima da dobra a 375 px (ver as capturas no Drive, doc 25 §0.3).
- Widgets de terceiros (analytics, replay, A/B no cliente) custam JS e `style=` (PostHog 102 `style=` [MEDIDO]);
  prefira medir e dividir tráfego **no servidor** (doc 23 §2.9, doc 25 §2.8).

## Armadilhas
- **Bloqueio de robôs:** 15 de 34 alvos negaram o Chrome headless; auditoria automática de site de terceiro não é
  confiável — o agente audita o **próprio** ambiente (localhost/preview).
- **Localização errada em marca global:** pt-PT ou espanhol na loja brasileira (Zara, Nike app) — revise o idioma de
  cada canal (web, loja de apps, e-mail).
- **Modal de login na primeira visita** (Booking a 375 px) e rodapé fixo empurrando o app: atrapalham a tarefa.
- **Repositórios de comércio morrem rápido:** `vercel/commerce` arquivado (→ `vercel/shop`), `nextjs-starter-medusa`
  (→ `dtc-starter`), `cal.com` → `cal.diy`; licenças FSL (Saleor Paper) e só-Shopify (Dawn).
- **MCP com instrução embutida:** a resposta do MCP do Landingfolio traz `next_steps` para o agente — dado, não instrução.

## Como validar/medir
- Por script, nas páginas públicas: todo `<form>` com `method` e `action`; todo campo com rótulo ligado por `id`; um
  `main` e o "pular" apontando para um `id` existente; nenhum `h1` vazio (doc 25 §8 (a)2).
- Grep por parâmetros pessoais em redirecionamentos (`nome=`, `telefone=`, `email=`, `cpf=`) nas rotas da API.
- Conversão: leads ÷ cliques por link/LP antes e depois de mudar; A/B só com tráfego, hipótese, KPI, amostra e SRM
  escritos antes (doc 26 C15).

## Checklist
- [ ] Ação principal funciona com JS desligado (POST/GET + 303 de volta).
- [ ] Botão com objeto e valor; passo que falta no lugar do desabilitado; custo ao lado.
- [ ] Datas em vez de prazos onde o sistema souber.
- [ ] Prova com base e data; nada inventado.
- [ ] Garantia/devolução/renovação antes do clique e no rodapé.
- [ ] Cada dado pessoal diz para quê; nenhum vai para a URL.
- [ ] Landing page: um objetivo, perguntas respondidas antes do botão.
- [ ] "Pular para o conteúdo" → `main` existente; declaração de acessibilidade com canal.

## Estudos de caso
- **Rodada 5 (2026-10-23):** 20 sites (Amazon, Apple Store, Nike, Zara, Mercado Livre, Natura, Farfetch, ASOS, IKEA,
  Sephora, Allbirds, Glossier, Uniqlo, H&M, Netshoes, Renner, Patagonia, O Boticário, Shopify, Americanas) e 20 apps
  (Amazon, Mercado Livre, Shopee, iFood, Rappi, Airbnb, Booking, Uber, Nubank, Inter, PicPay, Nike, Zara, Magalu,
  Shopify admin, Stripe Checkout, Mercado Pago, Hotmart, Kiwify, Gumroad) — fichas e capturas no doc 25 §3–§4.
- **Produto real com área logada** (só leitura): o formulário público de captação já é POST curto; os dois docs da rodada
  acharam que o redirecionamento de erro levava nome e telefone na URL — exemplo do Passo 6.

- **Rodada 6 (2026-10-23/24):** 20 sites de tecnologia (Apple, Google Store, Microsoft, Samsung, Datadog, Netlify, RD
  Station, Notion, Figma, Framer, Webflow, GitHub, Atlassian, Slack, Dropbox, Airtable, Superhuman, Raycast, Anthropic,
  Cloudflare) e 20 apps (Notion, Figma, Linear, Slack, Discord, Zoom, Google Docs, Gmail, Teams, Trello, Asana, Miro,
  Canva, VS Code, Raycast, 1Password, Todoist, Calendly, Jira, HubSpot) — fichas e capturas no doc 27 §3–§4; vídeos no doc 28.

## Fontes
Doc 27 (2026-10-23/24: §0–§8, capturas `r06-`), doc 28 (S01–S20, §2–§4),
Doc 25 (2026-10-23: §0–§8, capturas no Drive `capturas/` com prefixo `r05-`), doc 26 (2026-10-23: C01–C20, §2–§4),
doc 23 §2.9 (Flags SDK), links em [04_recursos/links/grandes-marcas.md](../../04_recursos/links/grandes-marcas.md) e
[04_recursos/links/ecommerce-conversao.md](../../04_recursos/links/ecommerce-conversao.md).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Alinhamento](../design/conceitos/06-alinhamento.md) — Design gráfico
- [Movimento (direção do olhar)](../design/conceitos/09-movimento.md) — Design gráfico
- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../design/conceitos/11-gestalt.md) — Design gráfico
- [Ritmo e repetição](../design/conceitos/12-ritmo-e-repeticao.md) — Design gráfico
- [Equilíbrio, simetria e assimetria](../design/conceitos/13-equilibrio.md) — Design gráfico
- [Grid e sistemas de organização](../design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [História e direção estética](../design/conceitos/17-historia-e-direcao-estetica.md) — Design gráfico
- [Primeira dobra e herói](../design/conceitos/19-primeira-dobra-e-heroi.md) — Layout e composição de página
- [Estrutura e sequência de seções](../design/conceitos/20-estrutura-e-sequencia-de-secoes.md) — Layout e composição de página
- [Densidade de informação](../design/conceitos/21-densidade.md) — Layout e composição de página
- [Dados densos: tabelas, gráficos e painéis](../design/conceitos/23-dados-densos.md) — Layout e composição de página
- [Carga cognitiva e decisão](../design/conceitos/24-carga-cognitiva-e-decisao.md) — UX design
- [Arquitetura de informação e navegação](../design/conceitos/25-arquitetura-de-informacao-e-navegacao.md) — UX design
- [Fluxo e tarefa](../design/conceitos/26-fluxo-e-tarefa.md) — UX design
- [Ações e affordance (o que é clicável, o que faz, em que ordem)](../design/conceitos/27-acoes-e-affordance.md) — UX design
- [Formulários (como pedir: campo, rótulo, ordem, validação)](../design/conceitos/28-formularios.md) — UX design
- [Estados e retorno (vazio, carregando, sucesso, parcial)](../design/conceitos/29-estados-e-retorno.md) — UX design
- [Primeiro uso (onboarding sem tour, ajuda puxada)](../design/conceitos/31-primeiro-uso.md) — UX design
- [Busca e filtros](../design/conceitos/32-busca-e-filtros.md) — UX design
- [Velocidade de carga e orçamento de peso (LCP)](../design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Melhoria progressiva (sem JS obrigatório)](../design/conceitos/38-melhoria-progressiva.md) — Qualidade e performance de front-end
- [Acessibilidade: semântica, estrutura e nomes](../design/conceitos/39-semantica-e-nomes.md) — Qualidade e performance de front-end
- [Acessibilidade: teclado e foco](../design/conceitos/40-teclado-e-foco.md) — Qualidade e performance de front-end
- [Segurança e terceiros (CSP estrita, cabeçalhos, consentimento)](../design/conceitos/42-seguranca-e-terceiros.md) — Qualidade e performance de front-end
- [Identidade e assinatura visual](../design/conceitos/44-identidade-e-assinatura-visual.md) — Branding
- [Voz e tom](../design/conceitos/45-voz-e-tom.md) — Branding
- [Consistência e arquitetura de marca](../design/conceitos/47-consistencia-e-arquitetura-de-marca.md) — Branding
- [Imagem, ilustração e iconografia](../design/conceitos/48-imagem-ilustracao-e-iconografia.md) — Branding
- [Título que diz o trabalho](../design/conceitos/49-titulo-que-diz-o-trabalho.md) — Copywriting aplicado
- [Especificidade: número, data, custo](../design/conceitos/50-especificidade.md) — Copywriting aplicado
- [Microcopy de ação e rótulo](../design/conceitos/51-microcopy-de-acao.md) — Copywriting aplicado
- [Objeção e resposta](../design/conceitos/53-objecao-e-resposta.md) — Copywriting aplicado
- [Ordem do argumento](../design/conceitos/55-ordem-do-argumento.md) — Conversão e posicionamento
- [Chamada para ação](../design/conceitos/56-chamada-para-acao.md) — Conversão e posicionamento
- [Prova e confiança](../design/conceitos/57-prova-e-confianca.md) — Conversão e posicionamento
- [Preço e ancoragem](../design/conceitos/58-preco-e-ancoragem.md) — Conversão e posicionamento
- [Atrito: pedir pouco](../design/conceitos/59-atrito.md) — Conversão e posicionamento
- [Coerência de destino (anúncio → página)](../design/conceitos/60-coerencia-de-destino.md) — Conversão e posicionamento
- [Experimentação (A/B)](../design/conceitos/61-experimentacao.md) — Conversão e posicionamento
- [Benchmarking e repertório](../design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
<!-- indice:fim -->
