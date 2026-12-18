---
id: texto-escaneavel
titulo: "Texto escaneável e legível"
familia: copy
grupo: leitura
pergunta: "quem só lê títulos, negritos e a primeira linha de cada bloco entende a mensagem e acha a ação?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "doc 24 Y02 (concisão, escaneabilidade, pirâmide invertida; ~20% do texto lido), Y03 (texto longo com resumo, negrito ≤ 30%) — 2026-10-23"
  - "doc 26 C06 (tópicos + parágrafo), doc 31 R04 (títulos de seção que dizem o benefício), R05 (segunda dobra pouco vista) — 2026-10-24"
  - "03_conhecimento/copy/FONTES.md: T4D passos 3, 4 e 6 (ritmo, frases curtas e longas, bullets, economia de palavras, 'scroll stoppers'), LC p13–17 (conversa leve) — 2026-10-27"
  - "NN/g: The Layer-Cake Scanning Pattern (2019-08-04), lido na fonte — 2026-10-28"
  - "stripe.com e linear.app (texto das páginas iniciais) — 2026-10-28"
medidas:
  - "frases com média ≤ 20 palavras e nenhum parágrafo > 4 linhas no celular | 03_conhecimento/copy/ferramentas/revisar-copy.mjs | seção Como medir"
  - "nível de leitura adequado ao público (Flesch adaptado ao PT-BR ≥ 50 para público geral) | skill legibilidade-flesch-kincaid ou revisar-copy.mjs | seção Como medir"
  - "negrito ≤ 30% do texto; títulos de seção legíveis sozinhos | leitura só dos títulos (teste do esqueleto) | seção Como medir"
topicos: [28, 16]
docs: [24, 26, 31]
repos: [web-interface-guidelines]
vm: []
ferramentas: []
toolkits: []
starter_kit: [vanilla]
links: []
mcp: []
conceitos: [mensagens-de-erro-e-sistema, ordem-do-argumento, hierarquia, tipografia, densidade, dados-densos, voz-e-tom]
tensoes: [objecao-e-resposta]
---

# 54 — Texto escaneável e legível

## Em uma frase
As pessoas leem pouco e pulam muito: o texto é escrito para quem escaneia (títulos que dizem o ponto, resposta primeiro,
listas, negrito no essencial, ritmo de frases curtas e médias) sem perder quem lê tudo.

## Quando importa e quando não usar
- Importa em landing longa, página de produto, preço, ajuda, termos e políticas, e-mail, onboarding, respostas de IA.
- Sinais: blocos de texto de 6+ linhas no celular; títulos de seção vazios ("Sobre", "Recursos"); a resposta vem no fim;
  negrito em tudo; texto centralizado longo; leitor diz "não achei".
- Não confunda com "texto curto sempre": assunto complexo, dinheiro, regra e confiança pedem texto longo — bem
  formatado (doc 24 Y03). A tipografia (corpo, entrelinha, medida) é do conceito [05](05-tipografia.md).

## O que a evidência diz
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y02] As pessoas leem cerca de 20% do texto; concisão, listas reais, negrito no essencial,
  subtítulos, pirâmide invertida (resposta primeiro), sem jargão. Vale para texto gerado por IA.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y03] Texto longo é necessário em assunto complexo, confiança e busca; edite antes de
  formatar; resumo no início e por seção (no fim quase ninguém vê); negrito ≤ 30%; listas curtas; destaques; imagens
  informativas.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 26 C06] Produto em dois formatos: tópicos para escanear e parágrafo para entender.
- [LIDO 2026-10-24: doc 31 R04, legenda automática] Títulos de seção devem dizer o benefício sozinhos; avaliações abertas, não em
  carrossel nem sanfona.
- [LIDO 2026-10-24: doc 31 R05, legenda] Depois da segunda dobra quase ninguém vê (mapas de calor citados) — informação decisiva sobe.
- [LIDO 2026-10-27: T4D passo 3] Ritmo: só frases curtas cansa, só longas cansa; alterne (devagar para explicar, rápido para
  empolgar) e use transições. Valor por minuto vale mais que valor total. Bullets são a forma mais densa de entregar
  valor. Simplificar ajuda o mau leitor e o bom leitor.
- [LIDO 2026-10-27: T4D passos 4 e 6] Revisões recorrentes: lead longo demais, linhas todas longas, "muito/very", repetição,
  texto pequeno centralizado, e-mail com duas ideias.
- [LIDO 2026-10-27: T4D passo 8] Em landing, não presuma leitura: "scroll stoppers" (frases curtas em destaque) fazem quem rola
  parar e entrar no bloco.
- [LIDO 2026-10-27: LC p13–17] A copy boa parece conversa franca e leve; texto com cara de "assessoria de imprensa" é ignorado.

## Regras de decisão
- **Pirâmide invertida:** a primeira frase de cada bloco é a resposta ou o ponto; detalhe depois.
- **Títulos de seção dizem o ponto** e, lidos em sequência, contam a página inteira (teste do esqueleto).
- **Frase média ≤ 20 palavras; parágrafo ≤ 4 linhas a 375 px**; alterne frases curtas e médias (nunca só uma).
- **Lista quando há 3+ itens paralelos**; 3–7 itens; cada item começa pela palavra que importa.
- **Negrito ≤ 30%** e só no que muda a decisão (doc 24 Y03); nada de texto longo centralizado nem em caixa-alta.
- **Texto longo necessário (regra, preço, política) → resumo de 2–3 linhas no topo + sumário + seções em `details`**.
- **Informação decisiva acima da segunda dobra** (preço, garantia, ação).
- **Corte enchimento:** "muito", "realmente", "simplesmente", "de forma a", "é importante ressaltar que".
- **Leia em voz alta** antes de publicar: onde tropeça, reescreva.

## Como vira interface
- `h2` a cada bloco de ~150–300 palavras; `<ul>` reais (não traços); `<strong>` com parcimônia; `<details>` para a
  segunda camada; largura de leitura 60–75 caracteres (conceito 05).
- Modelos e exercícios: [`03_conhecimento/copy/03-titulos-e-ganchos/ritmo-e-escaneabilidade.md`](../../copy/03-titulos-e-ganchos/ritmo-e-escaneabilidade.md).
- Por fonte (o que cada fonte nova acrescenta, e quando não usar): [tyson4d-mega-curso](../../copy/08-por-fonte/tyson4d-mega-curso.md).

## Tokens e componentes
- Tokens de medida (`--measure: 65ch`), escala de títulos e espaçamento vertical entre blocos (conceitos 05 e 14).
- Componentes: `Resumo` (caixa no topo), `Sumario` (links para âncoras), `Destaque` (callout).
- Peças: `04_recursos/starter_kit/vanilla` (CSS base com medida e escala fluida); [tópico 28](../../topicos/28-receita-nova-landing-page.md)
  (h1 único, h2 por seção); [tópico 16](../../topicos/16-acessibilidade-base.md); [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina);
  skill `legibilidade-flesch-kincaid` (nota e reescrita no nível do público); `03_conhecimento/copy/ferramentas/revisar-copy.mjs`.

## Piso técnico
- Estrutura semântica real (`h2`/`h3`, `ul`, `strong`): leitor de tela navega por títulos.
- Zoom a 200% sem rolagem lateral; texto em HTML, não em imagem; alinhamento à esquerda no corpo.
- `details` funciona sem JS; âncoras com `scroll-margin-top`.

## Evidência de mercado
- [LIDO 2026-10-28: NN/g, The Layer-Cake Scanning Pattern, 2019-08-04] Com subtítulos claros, as pessoas leem só os
  títulos e pulam o corpo — o jeito mais eficiente de escanear; sem subtítulos, caem no padrão F e perdem conteúdo.
  Títulos com a palavra que importa no começo, escopo exato, estilo distinto.
- [OBSERVADO 2026-10-28: stripe.com e linear.app, texto das páginas] Os títulos de seção das duas contam a oferta em
  sequência quando lidos sozinhos (Stripe: soluções por modelo de negócio → números de volume e disponibilidade →
  clientes → desenvolvedores; Linear: entrada e integrações → planejamento → IA → construir e entregar). Visual das
  páginas não conferido [SEM VISUAL 2026-10-28: só texto].
- [LIDO 2026-10-28: Vercel Web Interface Guidelines] Regras públicas: o mínimo de palavras, números em algarismo, voz
  ativa.
- [LIDO 2026-10-24: doc 31 R05, legenda] Páginas de preço com colunas na primeira dobra "como um pôster", fonte saudável e detalhe em
  sanfona por categoria.

## Como medir
1. `node 03_conhecimento/copy/ferramentas/revisar-copy.mjs pagina.md` → média de palavras por frase, frases > 30 palavras, parágrafos
   longos, intensificadores. Limiar: média ≤ 20; zero frases > 35 em título, lead e bullets.
2. **Nível de leitura:** skill `legibilidade-flesch-kincaid`. Limiar: público geral ≥ 50 no Flesch adaptado (ou série ≤
   9); técnico pode descer, com glossário. [INFERÊNCIA 2026-10-27: limiar desta base]
3. **Teste do esqueleto:** copie só os `h1`–`h3` e os negritos. Limiar: alguém de fora explica a oferta e acha a ação.
4. Com tráfego: profundidade de rolagem e cliques nos `details` (o mais aberto sobe).

## Treino
1. Reescreva uma política de devolução de 800 palavras com resumo de 3 linhas + 5 seções em `details`. Entrega: antes ×
   depois + nota de legibilidade.
2. Pegue um e-mail de 300 palavras e marque o ritmo (curta/média/longa) linha a linha; reequilibre.
3. Faça o teste do esqueleto em 3 landings públicas; reescreva os títulos que falham.

## Tensões e erros comuns
- **Curto × completo:** cortar demais esconde a resposta da objeção ([53](53-objecao-e-resposta.md)); a solução é
  camadas, não amputação.
- Tudo em negrito; listas de uma palavra que perdem o sentido; frases todas curtas ("telegrama"); centralizar texto
  longo; sanfona escondendo o que decide (avaliações, preço).

## Onde aplicar
- **Landing:** títulos que contam a história; scroll stoppers; bullets de benefício.
- **Loja:** tópicos + parágrafo na descrição; avaliações abertas.
- **SaaS/painel:** ajuda com resposta primeiro; vazios com uma frase e uma ação.
- **App:** uma ideia por tela; texto de permissão em 1–2 frases.
- **E-mail:** uma ideia por e-mail; 200–300 palavras; ritmo alternado.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [28](../../topicos/28-receita-nova-landing-page.md) · [16](../../topicos/16-acessibilidade-base.md)
- **Docs:** [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Vizinhos:** [Mensagens de erro e de sistema](52-mensagens-de-erro-e-sistema.md) · [Ordem do argumento](55-ordem-do-argumento.md) · [Hierarquia](14-hierarquia.md) · [Tipografia](05-tipografia.md) · [Densidade de informação](21-densidade.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Voz e tom](45-voz-e-tom.md)
- **Em tensão com:** [Objeção e resposta](53-objecao-e-resposta.md)
- **Quem aponta para cá:** [Tipografia](05-tipografia.md) · [Hierarquia](14-hierarquia.md) · [Densidade de informação](21-densidade.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Voz e tom](45-voz-e-tom.md) · [Mensagens de erro e de sistema](52-mensagens-de-erro-e-sistema.md) · [Ordem do argumento](55-ordem-do-argumento.md)
<!-- ligacoes:fim -->
