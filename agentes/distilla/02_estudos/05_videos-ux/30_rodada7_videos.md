# 30 — Rodada 7: vídeos de moda, arte e cultura — layout editorial, imagem e movimento

> Estudo de 2026-10-24, sessão de pesquisa 7B. São **30 vídeos novos** (o humano pediu 30 nesta sessão; o brief previa
> 20). Nenhum está entre os 111 de `04_recursos/links/videos-ux.md`: conferi os IDs por grep em todos os `.md` fora de `05_terceiros/repos_ref/`,
> com 0 ocorrências. Os temas são direção de arte e layout editorial, tipografia de display, grades modernas (subgrid,
> container queries, Grid Lanes), imagem e LCP, galerias e rolagem, movimento com propósito, transições entre páginas,
> acessibilidade em sites visuais, landing page de marca e tom de voz.
>
> **Método. Pela primeira vez desde a rodada 2, todas as legendas foram lidas.** O pedido local deu `IpBlocked` no
> primeiro e único teste. Por isso terceirizei a busca para uma **VM do Google Colab** (CPU, sessão `fe-r07-30`), no
> modelo da VM do Prompt-Lens (`C:\dev\VELUNA\tools\colab`). Ela trouxe **só o texto**, sem baixar vídeo nem áudio: 30
> de 30 legendas, cerca de 159 mil palavras, em 3 lotes de até 140 s. Depois a VM foi desligada. Kit:
> `04_recursos/ferramentas/yt-legendas/` (que a sessão 5B vai absorver). Os sites de legenda testados não serviram:
> youtube-transcript.io pede login e o DownSub ficou parado em "Esperando". Os dois fazem no servidor deles o mesmo que
> a VM faz, que é ler a faixa de legenda do player. Para os 4 vídeos da Apple li também a **transcrição oficial**. Para
> os vídeos curtos do Chrome e da NN/g li o texto-base oficial junto com a legenda. As transcrições ficaram só no
> scratchpad e foram apagadas no fim.
>
> **Leitura visual (2.ª passada, a pedido do humano).** A VM marcou nas legendas os trechos em que a fala aponta para a
> tela (95 sugestões). Escolhi 18 e escrevi uma pergunta para cada. Os quadros saíram **daqui**, só desses trechos, 8
> por trecho, sem guardar vídeo, porque o IP do Colab é barrado ao baixar vídeo. Um modelo de visão pequeno
> (Qwen2.5-VL-3B) numa **VM com GPU T4** leu os 144 quadros e devolveu texto: a transcrição da tela, o layout e a
> resposta à pergunta. Resultado na §1.9, marcado **[OBSERVADO: modelo]**.
>
> **Datas.** 17 vídeos são de 2025–2026 (pela data de publicação; o M07 é uma sessão de 2022 publicada em 2025).
> Os outros 13 (2020–2024) ficaram por serem a referência do tema e por terem legenda completa.
>
> Marcas: **[LIDO]** legenda lida inteira (manual ou automática, como dito na ficha); **[TRANSCRIÇÃO OFICIAL]**;
> **+ texto-base** quando o artigo oficial completou um vídeo curto; **[NÃO CONFIRMADO]**; **[INFERÊNCIA]**;
> **[OBSERVADO]** quando eu mesmo vi o quadro; **[OBSERVADO: modelo]** quando o texto veio da leitura do modelo de visão
> (a transcrição de slide e código é confiável; a interpretação, não — ver §1.9).

| | |
|---|---|
| Vídeos | **30**: 17 de 2025–2026, 13 de 2020–2024 |
| Fontes | 30 legendas lidas pela VM do Colab (18 manuais, 12 automáticas) · 4 transcrições oficiais da Apple · textos-base do Chrome, web.dev, NN/g e WebKit nos vídeos curtos (lista na §6) |
| Canais | NNgroup 8 · Apple Developer 4 · Chrome for Developers 5 · Web Conferences Amsterdam (CSS Day 2025) 4 · Smashing Magazine 3 · Kevin Powell 3 · DIBI 1 · OddBird (Winging It) 1 · Hatch Conference 1 |
| Aplicações | gerais (qualquer site ou app), ligadas aos conceitos de `03_conhecimento/design/conceitos/`; nenhum produto lido |
| Kit novo | `04_recursos/ferramentas/yt-legendas/` (legendas e quadros por trecho na VM) e `04_recursos/toolkits/nano-banana-antigravity/` (prompts de imagem para front-end) — ambos vão ser absorvidos pela 5B (ver §5) |

---

## 0. Resumo em uma tabela

| Nº | Vídeo | Canal / quem fala | Publicado | Duração | Tema | Fonte |
|---|---|---|---|---|---|---|
| M01 | Art Direction for the Web (DIBI 2022) | DIBI Conference (Andy Clarke) | 2022-10-20 | 54:35 | direção de arte, grade composta | legenda automática |
| M02 | Visual Design Principles in Action | NNgroup | 2025-05-14 | 5:59 | princípios visuais | legenda manual |
| M03 | A Dao of CSS (CSS Day 2025) | Web Conferences Amsterdam (John Allsopp) | 2026-02-18 | 51:40 | filosofia do CSS, MPA | legenda automática |
| M04 | Creating Beautiful, On-Brand Photography with AI (SmashingConf Antwerp 2024) | Smashing Magazine (Pablo Stanley) | 2024-12-23 | 52:37 | imagem de marca com IA | legenda manual |
| M05 | Validate Your Visual Design: 6 Methods | NNgroup | 2025-12-22 | 4:59 | testar o visual | legenda manual |
| M06 | Designing through the Hype | Hatch Conference (Rachel Rosenson, Zalando) | 2025-01-14 | 26:36 | moda, estratégia de tendência | legenda automática |
| M07 | WWDC22: Meet the expanded San Francisco font family | Apple Developer | 2025-02-17 | 18:29 | tipografia de display, largura | **transcrição oficial** + legenda |
| M08 | Typographer vs. Accessibility (SmashingConf Freiburg 2024) | Smashing Magazine (Oliver Schöndorfer) | 2024-12-23 | 56:23 | tipografia acessível | legenda manual |
| M09 | Better Type For The Web (SmashingConf Freiburg 2023) | Smashing Magazine (Elliot Jay Stocks) | 2023-11-28 | 47:58 | OpenType, eixos, escala fluida | legenda manual |
| M10 | WWDC26: Learn CSS Grid Lanes | Apple Developer | 2026-06-08 | 10:25 | Grid Lanes (masonry) | **transcrição oficial** + legenda |
| M11 | Grid Lanes: the Future of Masonry Layout | Winging It (OddBird: Miriam Suzanne, Stacy Kvernmo) | 2026-06-19 | 48:22 | Grid Lanes na prática | legenda automática |
| M12 | WWDC26: What's new in WebKit for Safari 27 | Apple Developer (Jen Simmons) | 2026-06-08 | 16:32 | plataforma: Grid Lanes, select, LCP no Safari | **transcrição oficial** + legenda |
| M13 | Smart Layouts (CSS Day 2025) | Web Conferences Amsterdam (Ahmad Shadeed) | 2026-02-25 | 54:36 | `:has()`, contêiner, zonas | legenda automática |
| M14 | Content-First Breakpoints | Kevin Powell | 2025-05-14 | 25:49 | breakpoints por conteúdo | legenda automática |
| M15 | Subgrid & Container Queries change how we can create layouts | Kevin Powell | 2023-10-26 | 21:08 | subgrid + contêiner | legenda automática |
| M16 | A deep dive into optimizing LCP (I/O 2022) | Chrome for Developers (Philip Walton) | 2022-05-12 | 29:15 | imagem e LCP | legenda manual + texto-base web.dev |
| M17 | Modernizing the Pinterest carousel: 90% less code with native CSS | Chrome for Developers (Pinterest) | 2026-03-17 | 2:40 | carrossel CSS, galeria | legenda manual + texto-base Chrome |
| M18 | Level up your Scroll UX (CSS Day 2025) | Web Conferences Amsterdam (Adam Argyle) | 2026-03-18 | 52:22 | rolagem, carrossel, sombras | legenda automática |
| M19 | UX Animations | NNgroup | 2021-01-08 | 4:09 | movimento com propósito | legenda manual |
| M20 | WWDC23: Animate with springs | Apple Developer | 2024-05-10 | 22:52 | molas, continuidade | **transcrição oficial** + legenda |
| M21 | Create Scroll-Triggered Animations with CSS | Chrome for Developers | 2025-12-15 | 1:29 | animação disparada por rolagem | legenda automática + texto-base Chrome |
| M22 | Multi-page application View Transitions are here (I/O 2024) | Chrome for Developers (Bramus) | 2024-05-16 | 15:40 | View Transitions entre páginas | legenda manual |
| M23 | MPA View Transitions deep dive | Kevin Powell (com Bramus) | 2025-01-23 | 51:07 | VT entre páginas, passo a passo | legenda automática |
| M24 | CSS tried to come for my Job (CSS Day 2025) | Web Conferences Amsterdam (Cyd Stumpel) | 2026-01-21 | 44:39 | VT em site criativo | legenda automática |
| M25 | Re-imagine the web with Scoped View Transitions | Chrome for Developers | 2025-12-03 | 1:24 | VT com escopo | legenda automática + texto-base Chrome |
| M26 | Alternatives to Low-Contrast Text | NNgroup | 2020-08-28 | 3:53 | contraste em site "elegante" | legenda manual |
| M27 | Accessible Solutions Benefit Everyone: Here's How | NNgroup | 2025-03-05 | 3:08 | desenho inclusivo | legenda manual |
| M28 | Homepage Design: 4 Common Mistakes | NNgroup | 2024-07-10 | 5:07 | página inicial / landing de marca | legenda manual |
| M29 | The Four Dimensions of Tone of Voice in UX Writing | NNgroup | 2020-01-10 | 3:00 | tom de voz de marca | legenda manual |
| M30 | AI for Tone: Avoid Sounding Like a Robot | NNgroup | 2024-12-09 | 2:22 | tom com IA | legenda manual |

---

## 1. Fichas por vídeo

### 1.1 Direção de arte, layout editorial e imagem de marca

#### M01 — Art Direction for the Web (DIBI 2022)
DIBI Conference · 2022-10-20 · 54:35 · <https://www.youtube.com/watch?v=5MMm5DUjh78> · **[LIDO]**
Legenda automática (7.041 palavras), mais a descrição e os capítulos. O texto-base do autor é o livro *Art Direction
for the Web* e a série "Inspired Design Decisions" (Smashing) [NÃO CONFIRMADO: não reli a série].
- Direção de arte **não é** `<picture>` nem `sizes`, que são ferramentas. É usar design para provocar **uma emoção
  escolhida** em quem lê.
- O mesmo texto pode ter duas direções. Na matéria sobre cartéis, a The Atlantic é sóbria e passa confiança; a
  ProPublica usa ilustração intensa para chocar. Na reportagem de duas vozes, cada voz tem lado e linguagem próprios
  (ilustração × foto), e a abertura e o fecho ficam no centro.
- A pergunta de partida vale para tudo, até login e e-mail: **como quero que a pessoa se sinta neste ponto?**
- Brodovitch e Bea Feitler ensinam que **ritmo vem de contraste e de mudança**. Nenhuma página se vê sozinha: pense no
  antes e no depois, como numa revista ou num site.
- **Grade composta** (Karl Gerstner): sobrepor duas grades (2+3, 3+4, 4+5, 4+6) gera ritmos como 2-1-1-2 ou
  3-1-2-2-1-3. Doze colunas iguais são uma batida monótona. Em CSS isso se escreve com `fr`, e as colunas estreitas
  que sobram servem para capitular ou legenda.
- Fotos "espalhadas" à Brodovitch: no celular viram uma faixa com rolagem horizontal; na tela média, uma pilha
  vertical; na grande, ficam na grade 4+6 com uma rotação leve. Antes do código, um storyboard de poucos esboços por
  tamanho.
- A marcação fica mínima (`header`/`main`/`aside`). No celular vale o fluxo normal, no médio entra a grade e no grande
  entram as linhas nomeadas. `clip-path` faz os recortes e `mix-blend-mode` tinge.
- O desafio de design system é ter uma base fixa (grade, tipo) **e** espaço para uma camada expressiva por cima.
  Poucos conseguem (ProPublica, Guardian, NYT).
- Criatividade não é desculpa para esconder navegação, busca ou checkout. O perigo oposto é tudo igual, que
  dessensibiliza.

#### M02 — Visual Design Principles in Action
NNgroup · 2025-05-14 · 5:59 · <https://www.youtube.com/watch?v=YUMdv4yFlQU> · **[LIDO]**
Legenda manual, mais o guia "visual design in UX" (NN/g) citado na descrição.
- Cinco princípios dão vocabulário **objetivo** para criticar um design sem cair em gosto pessoal.
- **Escala**: o maior domina e sinaliza importância.
- **Hierarquia**: primário, secundário e terciário, definidos por tamanho, posição e cor. Ela guia o olhar sem
  ninguém do lado.
- **Equilíbrio** é peso visual distribuído, simétrico ou não. Tirar um painel pode deixar o principal "sozinho" e
  fácil de pular.
- **Contraste**: escuro × claro, vivo × neutro. Exemplos: o menu escuro sobre a página clara e o botão vivo sobre o
  fundo calmo.
- **Gestalt**: proximidade (o ícone colado ao rótulo), região comum (seções em contêiner), figura e fundo.
- Treino sugerido: tirar uma captura de uma tela sua e apontar cada princípio.

#### M03 — A Dao of CSS (CSS Day 2025)
Web Conferences Amsterdam · 2026-02-18 · 51:40 · <https://www.youtube.com/watch?v=-iV1I7_0New> · **[LIDO]**
Legenda automática (9.119 palavras).
- A história em uma linha: a web sem fonte nem cor levou designers de impressão a fazer "killer websites" com
  tabela, spacer gif e texto em imagem. Era um **ritual** frágil e inacessível. O responsivo chegou a tempo do iPhone.
  Depois veio a "inveja do app nativo", com SPA e o CSS escondido em utilitários.
- Sete princípios em forma de CSS:
  - **pouco é muito**: herança, cascata do menos ao mais específico, seletores (`:has()` e validade, sem JS);
  - **menos e menos**: `color-mix()` gera a paleta inteira a partir de uma cor; unidades de contêiner; propriedades
    lógicas;
  - **agir sem agir**: honrar `prefers-color-scheme` em vez de criar um seletor de tema próprio; estilizar o controle
    nativo em vez de recriá-lo, o que traz a acessibilidade de graça;
  - **suavidade é força**: fluido em vez de muitos breakpoints, com `clamp()`; `aspect-ratio` evita CLS; `auto-fit`;
  - **equilíbrio sem esforço**: `flex` sem porcentagens; `min`/`max`; `grid-auto-flow`;
  - **ceder ao contexto**: container queries; reduced motion; aparelho fraco; toda escrita (propriedades lógicas);
  - **humildade**: `accent-color`; respeitar o pacote de dados com lazy e imagem menor; `contain: layout`.
- Os slides são **uma página HTML por slide** (MPA), com anterior e próximo no rodapé e View Transitions. Sem
  suporte, a navegação é normal; com reduced motion, não há animação.
- Aposta: View Transitions e Speculation Rules tornam a SPA dispensável em muitos casos. A pergunta prática é
  "onde o CSS pode substituir o seu JS?".

#### M04 — Creating Beautiful, On-Brand Photography with AI (SmashingConf Antwerp 2024)
Smashing Magazine · 2024-12-23 · 52:37 · <https://www.youtube.com/watch?v=l3eKWm9kz7g> · **[LIDO]**
Legenda manual (8.205 palavras). Quem fala é o cofundador do Lummi, um banco de imagens geradas e curadas por pessoas.
- Os modelos de difusão puxam para um **padrão**: jovem, magro, olho claro. Representar o público real exige pedir.
- O prompt é uma receita **com ordem**: o sujeito vem primeiro e pesa mais; depois o cenário (ação, lugar, roupa), o
  estilo, a luz, os efeitos e o filme.
- O sujeito leva tipo de plano, idade, origem, gênero e um descritor. A IA não acrescenta tatuagem nem idade se ninguém
  pedir.
- Palavras em conflito se resolvem pela posição. "Retrato" no início travava "correndo" (pose parada), então a ordem
  importa.
- Sem ação descrita, tudo vira retrato sobre fundo liso.
- Estilo muda roupa, luz e até rosto. Luz literal demais vira objeto: "luz de vela" põe uma vela na cena.
- **Citar o filme** (Portra, Polaroid) traz era, cor, grão e defeitos. Câmera e lente mudam pouco.
- Recursos úteis do Lummi: *reframe* (expandir a imagem para caber texto e botões) e "ensaio" (série com mesma câmera e
  mesmos modelos).
- Curadoria humana continua necessária (dedos extras, vídeo ainda ruim). No debate final, o moderador perguntou por que
  gerar pessoas se dá para fotografar pessoas reais.

#### M05 — Validate Your Visual Design: 6 Methods
NNgroup · 2025-12-22 · 4:59 · <https://www.youtube.com/watch?v=Y4mtlqURXTE> · **[LIDO]**
Legenda manual, mais o artigo "testing visual design" (NN/g).
- Você não é o usuário, e isso vale também para o visual.
- **Atitudinais** medem percepção e marca:
  - **teste de 5 segundos**, sem avisar que são 5 s;
  - **primeiro clique**: uma tarefa ("este site vende X?") e para no primeiro clique;
  - **preferência**: 2–3 variações com diferença que um leigo perceba e poucas mudanças por versão;
  - perguntas visuais **depois** da tarefa de usabilidade, para não enviesar.
- **Comportamentais** medem o efeito na ação: rastreamento ocular e A/B (cor, tipo, layout, botão).

#### M06 — Designing through the Hype
Hatch Conference · 2025-01-14 · 26:36 · <https://www.youtube.com/watch?v=bEqmOs09jD0> · **[LIDO]**
Legenda automática (4.838 palavras). Quem fala lidera o laboratório de design de futuro da Zalando.
- O exemplo, fictício por aviso da própria palestrante, é "moda no metaverso". O método tem seis passos:
  1. **Reunir**: ouvir os líderes internos (o que empolga, o que tira o sono), ler relatórios de futuristas (não blogs
     de tecnologia) e olhar os concorrentes.
  2. **Digerir** no ciclo de hype do Gartner. Só dois pontos interessam: o gatilho de inovação (P&D) e a encosta da
     iluminação, que é o primeiro encaixe com o mercado (desfiles híbridos, dados 3D de roupa, colaborações com jogos
     para a geração Alpha, até de marcas de luxo).
  3. **Focar** numa matriz impacto × probabilidade. O valor está na conversa entre os líderes, não no ponto do gráfico.
  4. **Provocar** com um 2×2 de cenários (adoção alta ou baixa de duas tendências), por exemplo: provador social em VR,
     só tênis em VR, noiva no salão com VR, criadores de conteúdo.
  5. **Contar**: vídeo curto ou storyboard com imagem de banco e poucas telas-herói.
  6. **Iterar**: o plano envelhece, o planejamento não.
- NFT de moda é o exemplo de pico que passou.

### 1.2 Tipografia de display e legibilidade

#### M07 — WWDC22: Meet the expanded San Francisco font family
Apple Developer · 2025-02-17 (sessão da WWDC22) · 18:29 · <https://www.youtube.com/watch?v=HMwnn9iEjok> · **[TRANSCRIÇÃO OFICIAL]**
Transcrição oficial da página developer.apple.com/videos/play/wwdc2022/110381, mais a legenda manual.
- **Tamanho óptico** ajusta o desenho ao corpo. No texto pequeno, o pingo do i se afasta, as aberturas crescem e o
  espaçamento abre. Display e texto são desenhos diferentes.
- Há um novo eixo de **largura**: Condensed, Compressed e Expanded. Como a proporção vertical é a mesma, trocar a
  largura não muda a escala.
- O centro do "mapa" peso × largura tem voz neutra; as pontas (pesos e larguras extremos) têm voz expressiva, boas
  para chamar atenção.
- Regular serve para texto. Condensed cabe mais sem gritar. **Compressed só em display**, porque em parágrafo fica
  apertado. Expanded serve para display e para rótulos pequenos.
- Casos reais: a manchete do News em Condensed cai de 5 para 4 linhas, e em Compressed para 3. A byline vai em
  Expanded. Nos Mapas, Expanded com espaçamento solto marca cordilheiras, e cada tipo de rótulo tem sua largura.
- Três formas de parear: mesma largura com pesos opostos; mesmo peso com larguras opostas; os dois juntos.
- Para escritas além de latim, grego e cirílico, ter um plano B de fonte.

#### M08 — Typographer vs. Accessibility (SmashingConf Freiburg 2024)
Smashing Magazine · 2024-12-23 · 56:23 · <https://www.youtube.com/watch?v=VU4sf1plbm0> · **[LIDO]**
Legenda manual (6.713 palavras).
- Das cerca de 1,1 bilhão de pessoas com deficiência visual, só ~43 milhões são cegas. A maioria **lê a tela**, então
  a tipografia acessível é trabalho do designer visual.
- **"A fonte segue o sentimento"** em título e display, onde dá para ser expressivo. **"A fonte segue a função"** onde
  é preciso clareza total: cupom, senha, código.
- Três testes de glifo: **Il1** (dá para distinguir?), **aberturas** de e/c/s/a (fechadas viram "o" quando o texto é
  pequeno ou borrado) e **rn × m** (espaçamento). A Arial falha em vários; serifadas bem desenhadas podem ir melhor.
- A pergunta não é "sans ou serif", mas como cada fonte resolve esses traços.
- Para dislexia, OpenDyslexic é muito pedida e rende pouco. Alternativas: Atkinson Hyperlegible, serifadas com b/d
  bem diferentes, ou Shantell Sans se o tom for lúdico.
- Ganhos rápidos: não justificar, sublinhar e usar itálico com parcimônia, evitar caixa alta.
- Contraste mínimo de 4,5:1 (3:1 para texto grande e componentes). 3,59 **não arredonda**. Conferir sempre com
  ferramenta.
- O WCAG não define tamanho mínimo, só zoom de 200%. Mesmo assim: corpo de 16 px (1rem) ou mais, sem medo de 18–24, e
  nunca abaixo de 12. Altura-x grande parece maior.
- A medida ideal fica entre 60 e 80 caracteres. Linha curta pede entrelinha menor; linha longa, maior. Espaçamento
  entre letras abre no tamanho pequeno e fecha no grande.
- O critério **1.4.12** não manda usar 1,5/0,12/0,16 como padrão. Ele exige que **nada quebre** quando a pessoa
  sobrescreve esses valores.

#### M09 — Better Type For The Web (SmashingConf Freiburg 2023)
Smashing Magazine · 2023-11-28 · 47:58 · <https://www.youtube.com/watch?v=RObdhJpbybM> · **[LIDO]**
Legenda manual (7.827 palavras).
- A tipografia na web saiu da fase de gambiarra e entrou na de **refinar** bons padrões.
- Recursos OpenType:
  - conjuntos estilísticos (tom mais formal no corpo, mais personalidade no logo);
  - alternativas contextuais e ligaduras discricionárias (efeito de lettering);
  - frações (receitas);
  - numerais tabulares, proporcionais e de estilo antigo (estes para números dentro do texto corrido);
  - versaletes para siglas, com um pouco de espaçamento.
- **Tamanho óptico** (`opsz`): os navegadores ligam pelo `font-size` (`font-optical-sizing`), e dá para ajustar.
- **Grade** (`GRAD`) muda o peso **sem mudar a largura**. Serve para hover e seleção que não empurram os vizinhos, e
  para compensar texto claro sobre fundo escuro, que na tela parece mais grosso (modo escuro com grade menor).
- `font-variation-settings` e `font-feature-settings` sobrescrevem tudo que foi herdado. A saída é usar uma
  propriedade personalizada por eixo ou recurso.
- Cada fonte guarda métricas diferentes no quadrado-eme, por isso trocar a fonte desalinha. `text-box-trim` (já no
  Figma) corta o espaço interno.
- Qualquer escala serve, desde que seja mantida. O futuro é a **escala fluida** (utopia.fyi): uma escala de pouco
  contraste para o celular, outra de mais contraste para o desktop, e o navegador interpola entre as duas.
- Na pergunta sobre o "pulo" quando a fonte web carrega, o palestrante diz que hoje aceita: `font-display`, subset, e
  fonte variável compensa a partir de 3–4 pesos.

### 1.3 Grades modernas: Grid Lanes, subgrid e container queries

#### M10 — WWDC26: Learn CSS Grid Lanes
Apple Developer · 2026-06-08 · 10:25 · <https://www.youtube.com/watch?v=NDwoB2PpwgY> · **[TRANSCRIÇÃO OFICIAL]**
Transcrição oficial da página developer.apple.com/videos/play/wwdc2026/314, mais o guia gridlanes.webkit.org.
- **Grid Lanes** é o "masonry": cascata em colunas ou parede de tijolos em linhas. Está no Safari 26.4; nos outros
  navegadores, atrás de flag.
- Ele fica entre o Flex (um eixo, uma faixa) e o Grid (dois eixos). No Grid, imagens de proporções diferentes deixam
  buracos, e esticar distorce, ampliar transborda e recortar perde informação. O Grid Lanes estrutura um eixo, deixa o
  outro livre e mantém a proporção natural de cada item.
- Cada item vai para a coluna que o deixa mais perto do topo. Funciona com texto também, e um título pode ocupar várias
  colunas.
- Bastam três linhas: `display: grid-lanes`, `grid-template-columns` (com `fr`, `repeat(auto-fill, minmax())` ou
  colunas alternadas) e `gap`. Com `grid-template-rows`, vira parede de tijolos. É **uma direção só**.
- `grid-column: span 2` ou `2 / span 2` escolhe a coluna; a linha é decidida pelo navegador. Um item pode ter
  `subgrid` para que sua imagem e seu texto entrem na grade do pai.
- **`flow-tolerance`** (padrão `1em`) resolve um problema de acessibilidade. Se o item 4 voltar para a coluna 1, a
  leitura visual fica da direita para a esquerda e o Tab confunde. Aumentar a tolerância mantém a ordem.
  [OBSERVADO em 30 quadros do trecho 07:05–08:45, extraídos com `colab_frames.sh`: sem tolerância, o 2 é poucos pixels
  mais baixo que o 1, então o 3 vai para baixo do 2 e o 4 para baixo do 1, e a 2.ª linha se lê "4 3"; com a faixa de
  tolerância (a linha laranja, 1em), o 3 vai para baixo do 1 e o 4 para baixo do 2, e a ordem fica "3 4". O código
  mostrado passa de `flow-tolerance: normal` para `2.1em`.]
- O Web Inspector mostra as linhas, o número de ordem sobre cada item e os vãos.

#### M11 — Grid Lanes: the Future of Masonry Layout
Winging It (OddBird) · 2026-06-19 · 48:22 · <https://www.youtube.com/watch?v=siSCSaqH8hU> · **[LIDO]**
Legenda automática (7.036 palavras). É uma sessão ao vivo de experimentação, com Miriam Suzanne, que acompanhou a
discussão no CSSWG.
- Trocar `display: grid` por `grid-lanes` numa grade existente já funciona, porque `grid-template-columns` é
  reaproveitado.
- A versão em tijolos (linhas) quase sempre pede rolagem lateral. É uso raro, talvez para telas muito largas.
- Para ver a ordem, numere com `counter()`. Tolerância maior dá ordem mais previsível e base mais irregular; menor dá
  encaixe justo e ordem que pula.
- Um item que ocupa várias colunas deixa buraco. `align-self`, `align-content` e `dense` não resolveram no teste, ao
  vivo, no Chrome com flag e no Safari [OBSERVADO no vídeo].
- Usos citados: galerias, **logos de patrocinadores** (inclusive verticais) e lista de artigos com um destaque.
- A ordem importa onde se navega por Tab. `reading-flow` (Chromium) é o recurso feito para isso. Na data do vídeo,
  Can I Use e BCD estavam desatualizados.

#### M12 — WWDC26: What's new in WebKit for Safari 27
Apple Developer · 2026-06-08 · 16:32 · <https://www.youtube.com/watch?v=7Hg1fCrm4yM> · **[TRANSCRIÇÃO OFICIAL]**
Transcrição oficial da página developer.apple.com/videos/play/wwdc2026/204.
- Neste ano o WebKit priorizou **qualidade** em vez de novidade: mais de 1.100 correções. Exemplos: emoji com código
  acima de 16 bits chega como texto (o `fromCharCode` truncava); o layout bloco-dentro-de-inline foi reescrito; mais de
  75 ajustes de SVG, com o grupo de trabalho de SVG reativado.
- `random()` mudou para nomes globais por padrão depois do debate no CSSWG (Safari 26.5, por enquanto o único com
  suporte).
- `min()`, `max()` e `clamp()` **dentro de `sizes`** passaram a funcionar no Safari 26.4.
- **O Safari já mede Largest Contentful Paint** [NÃO CONFIRMADO em release notes; dito na sessão]. Com isso, LCP de
  campo deixa de ser só do Chrome.
- Safari 27: `<select>` personalizável (`appearance: base-select`, `::picker(select)`, `::checkmark`, `::picker-icon`,
  HTML dentro de `<option>`), `img sizes=auto`, palavra-chave `stretch`, `<model>` no iOS e no macOS, ambientes
  imersivos no visionOS, empacotador de extensões e MapKit JS.

#### M13 — Smart Layouts (CSS Day 2025)
Web Conferences Amsterdam · 2026-02-25 · 54:36 · <https://www.youtube.com/watch?v=_njUxg5UfR0> · **[LIDO]**
Legenda automática (8.615 palavras), mais a descrição (slides no Figma).
- Responsivo não é celular, tablet e desktop. É reagir à **viewport, ao conteúdo, ao contêiner e às preferências** de
  quem usa.
- Um layout inteligente conhece o conteúdo, se adapta ao que está em volta, é defensivo (`min-width: 0` e afins) e é
  **condicional**.
- **Zonas de layout**: cada área da grade tem suas condições, como nos Atalhos da Apple. Exemplo: 3 itens ou mais
  numa zona com menos de 250 px alternam a imagem; 1 item marcado como destaque numa zona maior ganha o estilo de
  destaque.
- `:has()` funciona como o "se" do CSS. Sem citações, as áreas da grade mudam; com 3 ou mais citações, elas descem
  para uma nova linha. `:has()` com contagem de itens funciona como um "e".
- Container queries trazem as variantes (empilhado, horizontal, destaque). Style queries (`--destaque`) reutilizam a
  variante sem precisar de classe.
- `cqw` com `clamp()` resolve os tamanhos "entre os breakpoints" (vale trocar `vw` por `cqw` no gerador de clamp). Uma
  variável definida no contêiner externo deixa o filho usar a medida desse contêiner.
- Anchor positioning põe um selo ou uma legenda sobre a imagem sem estarem no mesmo `div`, com `@position-try`.
- Propriedades lógicas dão RTL quase de graça (falta `background-position`).
- Media query fica só para o que ocupa a viewport inteira (cabeçalho, rodapé). Dentro, contêiner.
- `:has()` com escopo (`nav:has(...)`, não `:root:has(...)`) e seletor específico dentro, para não pesar. O DevTools
  mede o desempenho de seletores.

#### M14 — Content-First Breakpoints
Kevin Powell · 2025-05-14 · 25:49 · <https://www.youtube.com/watch?v=FNxoKhpEegA> · **[LIDO]**
Legenda automática (5.952 palavras), mais a descrição (viewports.fyi, Piccalilli).
- Comece por um padrão intrínseco (`auto-fit` com `minmax`), sem breakpoint. Quando precisar de um, escolha **pelo
  conteúdo**.
- O viewports.fyi achou 2.300 tamanhos únicos em 120 mil acessos. Os breakpoints do Bootstrap e do Tailwind são
  genéricos, e não é preciso usar todos.
- Ponha o breakpoint **onde o layout quebra** (overflow, espremido, feio), mas trate como **faixa** e repita os mesmos
  números no projeto. Caçar o pixel exato gera dezenas de breakpoints desencontrados.
- O layout macro (a barra lateral entra) fica com media query; o que está dentro, com container query. O erro comum é
  ter um contêiner do tamanho da viewport.
- Breakpoint pelo tamanho mínimo do item: `@container (width > calc(240px * 3))` passa para 3 colunas.
- Um truque: a imagem compara a largura do contêiner com a viewport (`width > 70vw` quer dizer coluna única) e limita a
  própria altura.

#### M15 — Subgrid & Container Queries change how we can create layouts
Kevin Powell · 2023-10-26 · 21:08 · <https://www.youtube.com/watch?v=Zddz_R1RnfM> · **[LIDO]**
Legenda automática (4.863 palavras).
- Cartões com `grid-row: span 3` e `grid-template-rows: subgrid`, com o pai em `grid-auto-rows: 120px auto auto` (o
  padrão se repete). Assim imagem, título e rodapé ficam **alinhados entre cartões**, mesmo com título longo. Documente
  a relação entre o `span 3` e o padrão.
- O cartão de destaque (`[data-featured]`) usa uma container query **no grid pai**: ocupa 2 colunas e ganha
  `grid-template-columns: subgrid` só quando há espaço, e mostra a descrição só nesse caso.
- `container-type` e `subgrid` **não convivem no mesmo elemento**, porque a contenção isola o layout.
- Sem suporte, fica o layout simples: é melhoria progressiva.

### 1.4 Imagem, galerias e rolagem

#### M16 — A deep dive into optimizing LCP (I/O 2022)
Chrome for Developers · 2022-05-12 · 29:15 · <https://www.youtube.com/watch?v=fWoI9DXmpdk> · **[LIDO]**
Legenda manual (5.335 palavras), mais o texto-base web.dev/articles/optimize-lcp (atualizado).
- A meta é LCP de até 2,5 s no percentil 75. Acelerar quem já é rápido, ou um pouco quem é muito lento, não move o p75.
- O LCP se divide em **4 subpartes** sem sobreposição: TTFB, atraso para começar a baixar o recurso, tempo de download
  e atraso de renderização. Encolher uma delas pode só empurrar o tempo para outra. Exemplo: a imagem fica menor, mas o
  JS que a insere continua bloqueando.
- O ideal é ~80% do tempo em rede (HTML e recurso) e ~20% em atrasos. No HTTP Archive, o maior gargalo é a **descoberta
  tardia**, não o peso da imagem.
- A receita, em ordem:
  1. começar a baixar o recurso junto com o primeiro subrecurso (`fetchpriority="high"`; **nunca** lazy no LCP);
  2. não deixar nada bloquear a pintura (renderizar no servidor; nada de teste A/B que esconde a página; CSS
     bloqueante menor que a imagem);
  3. diminuir o peso (AVIF/WebP, 2 larguras, CDN, cache);
  4. diminuir o TTFB.
- Uma galeria que espera **todas** as imagens para fazer o fade-in cria um atraso de renderização enorme.
- Em `<picture>` com vários formatos, `fetchpriority` vai no `<img>`, porque o preload não escolhe formato.

#### M17 — Modernizing the Pinterest carousel: 90% less code with native CSS
Chrome for Developers · 2026-03-17 · 2:40 · <https://www.youtube.com/watch?v=oWJPu3yvfp8> · **[LIDO]**
Legenda manual, mais o texto-base "Carousels with CSS" (Adam Argyle, 2025-03-20).
- O carrossel "Frankenstein" de 2.000 linhas de JS travava a rolagem. A troca pelo carrossel CSS levou cerca de uma
  semana. O A/B mostrou **−90% de código** (200 linhas de CSS), **−15% no tempo de carga** e ganho de engajamento, e
  foi para 100% e para outros times.
- Também usam View Transitions sem biblioteca pesada, que a casa não usa.
- Texto-base:
  - `::scroll-button(left|right)` recebe `content` e um texto alternativo e rola 85% da área;
  - `::scroll-marker`, dentro de `scroll-marker-group`, com `:target-current`;
  - o navegador cria botões e links com papel, ordem de Tab e estado; o leitor de tela anuncia os marcadores como uma
    lista de abas;
  - funciona sem JS e sem hidratação, com menos CLS; os marcadores podem ser texto ("Temporada 1") ou miniaturas.

#### M18 — Level up your Scroll UX (CSS Day 2025)
Web Conferences Amsterdam · 2026-03-18 · 52:22 · <https://www.youtube.com/watch?v=vPb7d28RFNE> · **[LIDO]**
Legenda automática (11.972 palavras), mais os slides (nerdy.dev/cssday-2025).
- `overflow: auto` já entrega muita coisa:
  - a presença do thumb é uma dica de que rola;
  - o tamanho dele mostra quanto conteúdo há; a posição, onde você está;
  - teclado, Shift + roda para rolar na horizontal, contraste.
- Um site parece **inacabado** com uma barra cinza-quente ao lado de um tema azul, e resolver custa uma linha de
  `scrollbar-color`. Teste com as barras "sempre visíveis" do sistema, não só com as que somem no Mac.
- Dica × retorno: o thumb, a sombra de rolagem e o conteúdo cortado são **dicas**. Já o thumb que muda de cor quando o
  foco entra (as setas agora controlam este scroller) e o overscroll elástico são **retorno**.
- A estrutura de 3 `div` (raiz, viewport com `overflow`, conteúdo) evita que o padding final "suma" em flex ou grid com
  overflow.
- `overscroll-behavior-x: contain` impede que o gesto lateral dispare "voltar" no navegador e que a inércia passe para
  o pai. `scroll-behavior: smooth` só dentro de `prefers-reduced-motion: no-preference`, porque é movimento que a pessoa
  não controla.
- Ao engajar (hover, foco), **aumente o contraste, nunca diminua**. Borda transparente deixa tudo bonito também em
  `forced-colors`.
- Sombra de rolagem: dois `radial-gradient` e `@property`, animados por `animation-timeline: scroll(self x)` só nas
  pontas. Navegador sem suporte fica com a sombra fixa, o que é melhoria progressiva.
- Botões CSS ancorados à raiz ficam fora do scroller se couberem e dentro se não. `scroll-state(snapped: x)` realça o
  item ativo. Pseudo-elementos que não fazem snap nas pontas dão o efeito elástico, e um padding no fim permite que o
  último item faça snap.

### 1.5 Movimento com propósito

#### M19 — UX Animations
NNgroup · 2021-01-08 · 4:09 · <https://www.youtube.com/watch?v=nV0ahPAxSbI> · **[LIDO]**
Legenda manual, mais o artigo "animation duration" (NN/g).
- A duração vai de 100 a 500 ms, quase sempre **≤ 300 ms**. Quanto mais distância e complexidade, mais tempo.
- Evite quicar e esticar, que viram desenho animado. O easing (acelerar e frear) ajuda o olho a acompanhar.
- O propósito é um destes três: **retorno, descoberta, transição**.
- O retorno deve ser discreto. No "adicionar ao carrinho", basta a cor do botão e um indicador; nada de miniatura voando.
- Animação **não compensa sinal fraco**. Uma seta pulando numa página com falso fundo é o erro; o certo é a página
  parecer rolável.
- A transição é uma metáfora: o cartão que vira tela cheia mostra que é o mesmo item, com mais detalhe.

#### M20 — WWDC23: Animate with springs
Apple Developer · 2024-05-10 · 22:52 · <https://www.youtube.com/watch?v=HaZ2jw9rx9M> · **[TRANSCRIÇÃO OFICIAL]**
Transcrição oficial da página developer.apple.com/videos/play/wwdc2023/10158, mais a legenda manual.
- Uma boa animação tem posição **e velocidade** contínuas. A linear dá um salto de velocidade e só serve para giro
  contínuo.
- O ease-in-out é uma curva fixa e não herda a velocidade do gesto: ao soltar, trava. A mola herda a velocidade do
  gesto e da interrupção.
- Mola não quer dizer quicar. **Bounce 0** é o padrão do iOS e termina de forma gradual, física.
- Os parâmetros são **duração** (perceptual) e **bounce** (−1 a 1). Com 0 o movimento é suave; ~15% fica mais ágil;
  30% já quica; acima de 40% exagera numa interface.
- Escolha primeiro a duração (o ritmo) e depois o bounce (o caráter). Mantenha coerência com a personalidade do produto.
- Propriedades diferentes podem terminar em tempos diferentes. A abertura de um app no iOS são várias molas.
- [INFERÊNCIA web] `linear()` (Baseline amplo, DS §6) aproxima a curva de uma mola em CSS. Herdar a velocidade de um
  arrasto exige JS.

#### M21 — Create Scroll-Triggered Animations with CSS
Chrome for Developers · 2025-12-15 · 1:29 · <https://www.youtube.com/watch?v=d8J0vs-bEPE> · **[LIDO]** + texto-base
A legenda é só narração (131 palavras). O texto-base é o post do Bramus "CSS scroll-triggered animations are coming!"
(2025-12-12).
- Há duas famílias de animação por rolagem:
  - *scroll-driven* (2023): o progresso acompanha a rolagem e para quando ela para;
  - *scroll-triggered* (Chrome 145, 2026): uma animação **por tempo** que dispara ao cruzar um ponto.
- A sintaxe é `animation-trigger: --t play-forwards play-backwards` com `timeline-trigger: --t view() contain 15%
  contain 85% / entry 100% exit 0%` (a faixa que ativa e a faixa em que continua ativo).
- `trigger-scope` evita conflito quando a regra vale para vários elementos.
- Substitui o `IntersectionObserver` nesse uso, e o demo traz um fallback com ele. `interpolate-size: allow-keywords`
  anima até `height: auto`.
- O vídeo vende *scrollytelling* como melhoria progressiva.

### 1.6 Transições entre páginas (View Transitions)

#### M22 — Multi-page application View Transitions are here (I/O 2024)
Chrome for Developers · 2024-05-16 · 15:40 · <https://www.youtube.com/watch?v=eY6C_-aDdTo> · **[LIDO]**
Legenda manual (2.606 palavras).
- A transição entre documentos exige **mesma origem** (esquema, host e porta), não basta mesmo site. As **duas
  páginas** aderem com `@view-transition { navigation: auto; }`. A meta tag do protótipo foi abandonada.
- `pageswap` dispara na página que sai, antes do último quadro. `pagereveal` dispara na que entra, antes do primeiro.
  Neles dá para dar `view-transition-name` **só ao item clicado** e ao destino, sem decorar a lista toda, ou pular a
  transição.
- `<link rel="expect" blocking="render">` segura a primeira pintura até um elemento existir. Isso pode **piorar o LCP**
  (e melhorar o CLS). Não use sem medir, porque a renderização incremental é fundamental.
- Speculation Rules (prerender depois de 200 ms de hover ou no toque) deixa a transição quase instantânea.
- `view-transition-class` deduplica animações. Os *types* (`startViewTransition({update, types})` ou `@view-transition
  { types: … }`) somem sozinhos ao fim. Entre páginas, não passam de um documento para o outro.

#### M23 — MPA View Transitions deep dive
Kevin Powell · 2025-01-23 · 51:07 · <https://www.youtube.com/watch?v=quvE1uu1f_I> · **[LIDO]**
Legenda automática (10.318 palavras), mais o texto-base developer.chrome.com/docs/web-platform/view-transitions/cross-document.
- Uma linha nas duas páginas já dá um cross-fade. Sem suporte, a navegação segue normal, como melhoria progressiva.
- Funciona em link, voltar e avançar dentro do site. **Não** funciona em favorito nem em URL digitada.
- Durante a transição o DOM novo já existe (a árvore de acessibilidade é a nova). O snapshot antigo é uma imagem; o novo
  está ao vivo.
- Dar `view-transition-name` ao cabeçalho o separa do `root`, e ele não desliza com a página. Título e imagem com o
  mesmo nome nas duas páginas se transformam um no outro (h2 em h1, miniatura em imagem grande), porque é tudo pixel.
- Os nomes têm de ser únicos. Em lista, gere `view-transition-name: card-3` no laço do servidor, ou dê o nome só na
  hora (veja o M22).
- Reduced motion: ponha a `@view-transition` dentro de `prefers-reduced-motion: no-preference`, **ou** use
  `view-transition-name: none` nas peças grandes e mantenha as sutis.
- O clique fica bloqueado durante a transição. `pointer-events: none` no `::view-transition` deixa passar, mas nunca dá
  para clicar no snapshot. Por isso a transição deve ser curta.
- A direção (avançar ou voltar) vem do JS: `pagereveal` e `navigation.activation` definem `data-direction` no `<html>`
  e limpam ao fim (`await viewTransition.finished`). `pageswap` só alcança o documento que sai.
- Conselho do Bramus: sutil na maioria, exuberante só no herói.

#### M24 — CSS tried to come for my Job (CSS Day 2025)
Web Conferences Amsterdam · 2026-01-21 · 44:39 · <https://www.youtube.com/watch?v=rPXSDuGev8g> · **[LIDO]**
Legenda automática (7.795 palavras), mais os slides (css-day.cydstumpel.nl, que não abriram como texto). A palestrante
é desenvolvedora criativa e premiada no Awwwards.
- "O CSS veio buscar a parte chata e difícil do meu trabalho" e sobrou mais tempo para criar.
- A transição de página em JS (Swup com FLIP) dá controle total, mas tem custo: cálculo, `popstate` e resize quebram,
  scripts de terceiros precisam recarregar, ScrollTrigger e WebGL precisam ser parados.
- O painel **Animations** do DevTools desacelera e pausa a transição. Os pseudo-elementos `::view-transition-group`,
  `-image-pair` (isolamento), `-old` e `-new` aparecem na árvore.
- Filtrar e ordenar com VT:
  - item que saiu tem só `::view-transition-old` (`:only-child`): escala para fora;
  - item que entrou tem só `-new`: escala para dentro, com um pequeno atraso;
  - ordenar move os dois;
  - o escalonamento usa o índice × 0,03 s.
- Hover com VT pede `pointer-events: none` no pseudo e tirar o nome do `root` nesse tipo de transição, senão a camada
  de cima bloqueia o mouse.
- `mask-image` com gradiente dá bordas suaves ao texto que entra e sai.
- Contras: o snapshot não é HTML, o DevTools é instável com classes, mudança de proporção é difícil e o Firefox ainda
  não suporta.
- Acessibilidade: os nomes de transição ficam só dentro de `prefers-reduced-motion: no-preference`. Com redução, sobra
  o cross-fade.
- Fade-in gratuito em site corporativo não acrescenta nada. Brincadeira tem lugar, mas não no site do governo.

#### M25 — Re-imagine the web with Scoped View Transitions
Chrome for Developers · 2025-12-03 · 1:24 · <https://www.youtube.com/watch?v=LaRA-zBubsE> · **[LIDO]** + texto-base
A legenda é só narração (136 palavras). O texto-base é o post do Bramus "Ready for developer testing: Scoped view
transitions" (2025-09-10).
- `element.startViewTransition()` funciona em qualquer elemento com `contain: layout`. A pseudo-árvore fica **dentro**
  dele, e o elemento recorta a animação.
- Várias transições podem rodar ao mesmo tempo. O resto da página **continua interativo**, porque só a subárvore
  bloqueia o ponteiro. Elementos de fora, como um popover, pintam por cima.
- Está no Chrome 140 com flag, em fase de feedback (CSSWG #9890).

### 1.7 Acessibilidade em sites visuais

#### M26 — Alternatives to Low-Contrast Text
NNgroup · 2020-08-28 · 3:53 · <https://www.youtube.com/watch?v=pnstAE4NtL4> · **[LIDO]**
Legenda manual, mais o artigo "low contrast" (NN/g).
- Texto de baixo contraste é como **sussurrar**: o leitor tem que se esforçar para ler.
- É usado para a página "parecer menos poluída" ou para imitar sites famosos.
- O custo: opções somem (o X de fechar), a leitura cansa (pior no celular e em texto pequeno), o texto parece inativo,
  e quem tem baixa visão ou dificuldade de atenção fica de fora.
- As alternativas, nesta ordem:
  1. ajustar o par de cores com um verificador;
  2. aumentar o tamanho, com parcimônia;
  3. reposicionar para não competir;
  4. **reduzir a densidade**: se é para sussurrar, talvez nem precise estar na página.

#### M27 — Accessible Solutions Benefit Everyone: Here's How
NNgroup · 2025-03-05 · 3:08 · <https://www.youtube.com/watch?v=N_DVNB_QR3g> · **[LIDO]**
Legenda manual, mais o guia "accessibility & inclusivity" (NN/g).
- **Resolver para um, estender a muitos.** A rampa ajuda quem usa cadeira, muleta ou carrinho de bebê.
- OXO Good Grips nasceu para quem tem artrite e virou preferência de todos.
- O Nike FlyEase, pensado para calçar sem as mãos, virou conveniência geral.

### 1.8 Landing page de marca e tom de voz

#### M28 — Homepage Design: 4 Common Mistakes
NNgroup · 2024-07-10 · 5:07 · <https://www.youtube.com/watch?v=lSwwFqWqZqQ> · **[LIDO]**
Legenda manual, mais o artigo "homepage design principles" (NN/g).
- **Falso fundo**: imagem ou vídeo de tela cheia sem nada espiando abaixo da dobra. A saída é deixar conteúdo
  aparecendo e conferir nos aparelhos mais usados.
- **Sinal de rolagem fraco** no carrossel (pontinhos pequenos, sem contraste). A saída é conteúdo sangrando ou setas
  salientes, e nunca deixar conteúdo crítico dentro de carrossel.
- **Desvio de padrão** (a navegação no rodapé do celular na Uniqlo) cobra carga cognitiva. Vale a lei de Jakob.
- **Sem ponto focal**: tudo com a mesma escala e saturação enterra o CTA. Faça o teste de olhar com os olhos
  semicerrados.

#### M29 — The Four Dimensions of Tone of Voice in UX Writing
NNgroup · 2020-01-10 · 3:00 · <https://www.youtube.com/watch?v=0ar4DezKKGI> · **[LIDO]**
Legenda manual, mais o artigo "tone of voice dimensions" (NN/g).
- O tom tem 4 eixos: engraçado × sério, formal × casual, respeitoso × irreverente, entusiasmado × factual.
- O exemplo "ocorreu um erro" em quatro versões mostra como cada eixo muda a mensagem.
- Humor **irrita** quem chega frustrado e cansa em mensagem frequente. Teste o tom com as pessoas.

#### M30 — AI for Tone: Avoid Sounding Like a Robot
NNgroup · 2024-12-09 · 2:22 · <https://www.youtube.com/watch?v=5RzxWiLVtCM> · **[LIDO]**
Legenda manual, mais o artigo "chatgpt and tone" (NN/g).
- Use **várias** palavras de tom. Com uma só, a IA exagera.
- Dê à IA um texto humano do **mesmo caso de uso** e peça que ela descreva o tom, para reutilizar a descrição.
- Peça várias opções de uma vez.
- **Sempre edite** o resultado.

### 1.9 Leitura visual dos trechos (o que a tela acrescentou à fala)

18 trechos, 144 quadros. Cada trecho: marcado pela VM a partir da legenda, quadros extraídos localmente e lidos pelo
Qwen2.5-VL-3B numa T4, com cerca de 11 s por quadro. Seis saídas vieram degeneradas ("!!!!", o estouro de fp16 na T4)
e foram refeitas em fp32 (correção na raiz do `yt_visao_vm.py`). Só entra aqui o que o quadro **acrescenta** à ficha.
Todas as linhas são **[OBSERVADO: modelo]**.

| Vídeo · trecho | O que a tela mostrou | Confiança |
|---|---|---|
| M01 · 27:50–31:50, 35:40–37:20 | Slides rotulados "3+4" e "4+5" (as grades compostas). O código da página da Vespa: `@media screen and (min-width: 48em) { body { display: grid; grid-template-columns: 2fr 1fr 1fr 2fr 1fr 1fr 1fr 2fr; grid-column-gap: 2vw; grid-row-gap: 4vh } }`. As fotos "espalhadas" são `figure div:nth-of-type(n) { transform: translate(…) rotate(-20deg … 180deg) }`. | alta para o código; a sequência de `fr` pode ter um item trocado (o autor diz "2-1-1-2-2-1-1-2" para 4+6) |
| M02 · 00:31–04:31 | O exemplo é uma tela de perfil de app de RH (menu lateral, "Professional Summary", painéis "About", "Team", "Activity"), com os princípios numerados ("2 Hierarchy", "3 Balance"). | alta para o texto; o modelo apontou "contraste" em quadros que só mostram a apresentadora (erro) |
| M04 · 19:30–23:30, 29:01–33:01 | A receita no slide: **Subject description · Setting · Style · Lighting · FX · Photo Deets**. A tabela do sujeito: *type of pic* (candid, close-up, fashion shoot, full body, half body, headshot, lifestyle, portrait) · idade · origem · gênero · descritor. A do cenário: **Action · Location · Clothing**, com listas de exemplos. Os filmes comparados: Bergger Pancro, CineStill 800T, Agfa Scala, Polaroid 600, Lomo Redscale, Kodak Ektachrome, Foma Fomapan. Prompt completo do slide: "Silhouette of young adult asian man at a beach wearing a pair of shorts, Polaroid 600". "Style fusion": era × estilo (vestido vitoriano reimaginado com steampunk). | alta (texto de slide) |
| M07 · 07:55–11:15 | **Mesma linha, mesma medida: Compressed 42 pt · Condensed 34 pt · Regular 26 pt · Expanded 20 pt.** Pareamento no título de Memórias: "Condensed Black" em PET FRIENDS × "Expanded Light" em OVER THE YEARS. Manchete de jornal fictícia (DAILY BRIEFING) para o caso do News. | alta |
| M08 · 13:50–16:10 | Os slides dos testes: "Clear character recognition": **Inclusive Sans** fácil de diferenciar, **Arial** pouco clara, **Gill Sans** confusa. "Letter shapes are open": **Fira Sans** mais legível em tamanho pequeno que **Arial**. "Letter combinations work": **Newsreader** distingue *rn*. E a string de conferência **"Il1 eco 0OC turn tum"**, aplicada em Arial, Inclusive Sans e PT Serif. | alta para o texto; o modelo errou ao explicar o teste ("R maiúsculo e M") |
| M09 · 09:03–12:05 | "Make type look more bespoke with alternates" (rótulo "figgy gummies" com e sem alternativas). "Sometimes there are a lot of alternates" (folha de glifos). **"Set proper fractions"** numa receita de shakshuka (½, ⅔, ¾ como frações reais). | alta |
| M11 · 22:20–26:20 | A demo usa `display: grid-lanes` num `[data-list~="birds"]` e **`flow-tolerance: 10em`**, com a numeração `counter-reset: birdno`. | alta para o código; a pergunta sobre o buraco não foi respondida pelo modelo |
| M13 · 13:04–15:07, 28:42–31:25 | A condição de zona escrita no slide: "if items 1 & --featured & zone > 250px". As regras da zona de citações: "3+ quotes, show as separate row · 0 quotes? change layout · if one quote, show in full". `.card--with-image` → `.card:has(img)`. O RTL com propriedades lógicas (`border-start-end-radius`, `inset-inline-end: anchor(self-end)`). O cabeçalho de app com "Go to file", ramos e tags. | alta para o texto; o modelo disse que o cabeçalho "não muda", o que contradiz a fala (erro) |
| M15 · 04:38–08:38 | O código confere com a fala: `.grid { grid-auto-flow: dense; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); grid-auto-rows: 120px auto auto; container-type: inline-size }` e `.product { grid-row: span 3; display: grid; grid-template-rows: subgrid }`. Antes de ligar o subgrid, as imagens eram fixas (`height: 120px; object-fit: cover`). | alta |
| M17 · 00:20–02:40 | Os slides "Carousels" e "90% less" (linhas de código). Os pins com o botão "Save". | média (dois quadros vieram com texto alucinado ou com o próprio prompt) |
| M18 · 28:57–31:31, 37:14–40:20 | Estrutura `scroll--root > scroll--viewport > scroll--content`. Sombras: `@supports (animation-timeline: scroll(x)) { animation: to-invisible-scroll-shadow-left linear both reverse, …-right linear both; animation-timeline: scroll(self x); animation-range: 0 var(--overscroll-amount) … }`. Fade de borda: `@keyframes edge-fade-scroll-effect { entry 0% {opacity:0} entry 50%, exit 50% {opacity:1} exit 100% {opacity:0} }`, aplicado **só dentro de** `@media (prefers-reduced-motion: no-preference)` com `animation-timeline: view(x)`. `::scroll-button(down) { content: '▼' / 'Scroll down' }`. **A aula inteira é organizada em camadas** (`@layer lessons.essentials, .colorize, .containerize, .scroll-snap, .scroll-state, .overscroll-effect, .scroll-animation, .loading-animation`). | alta |
| M24 · 17:06–19:40 | `.img { view-transition-name: var(--vt); view-transition-class: img }`, com `style="--vt: ada"` no HTML; `::view-transition-group(.img) { animation-duration: .5s }`; `html::view-transition-old(.img):only-child { animation-name: scale-out }`; `-new(.img):only-child { scale: 0; animation-name: scale-in; animation-delay: .25s }`. Filtros feitos com `<select>` nativo. | alta |
| M26 · 01:00–03:40 | Um overlay "Sign me up" com o X quase invisível; uma navegação de banco com cinza claro; um par ✗/✓ de lista de posts com a contagem de comentários em cinza; e a lista de alternativas no slide ("Increase color contrast · Increase font size (use sparingly!)"). | média (o modelo descreveu o par ✗/✓ mas não disse o que muda) |
| M28 · 00:24–04:22 | O exemplo do falso fundo é a home da **Lemonade** ("Forget Everything You Know About Insurance", botão "CHECK OUR PRICES"). Outra home (Eastman) ilustra a falta de foco. Os slides dos erros 2 e 3 trazem o texto da regra ("Avoid putting critical content inside the carousel · Include strong scrolling signifiers like cut-off content, and salient arrows"; "Jakob's Law"). | alta para o texto |

**Lições de método** (valem para as próximas rodadas):
- A **transcrição** do modelo pequeno (slide, código, rótulo) é o ganho real: trouxe código e números que a fala não
  dava (M01, M07, M15, M18, M24). A **interpretação** ("qual princípio", "o cabeçalho muda?") erra com frequência, e a
  resposta certa continua vindo da legenda.
- Perguntas boas pedem um **dado visível** ("que código está na tela?", "quais rótulos?"). Perguntas de julgamento
  ("o que acontece visualmente?") rendem alucinação.
- 8 quadros por trecho de 2–4 min bastam para palestra com slides. Em demo ao vivo, metade dos quadros mostra só a
  pessoa ou o palco.

---

## 2. Síntese por tema

### 2.1 Direção de arte e layout editorial
- **A intenção vem primeiro** (M01, M06): qual sentimento a página quer causar e qual futuro a marca quer construir.
  A técnica vem depois.
- **Ritmo, não grade uniforme** (M01): a grade composta (2+3, 4+6) com `fr` dá variação com ordem, e o layout muda por
  tamanho com marcação mínima.
- **Crítica com vocabulário** (M02) e **validação com pessoas** (M05: 5 s, primeiro clique, preferência). Gosto não
  decide.
- **O CSS faz menos e melhor** (M03): herança, nativo, MPA. A SPA não é obrigatória.

### 2.2 Tipografia de display
- **Display × texto** (M07, M09): tamanho óptico, largura e grade são eixos de verdade, e cada um tem seu uso.
- **A função manda nos lugares críticos** (M08): código, cupom e senha pedem glifos inequívocos (Il1, O0).
- **A escala fluida** (M09) substitui degraus fixos por duas pontas (celular, desktop).
- **1.4.12** é "nada quebra quando a pessoa sobrescreve" (M08), não um padrão visual a adotar.

### 2.3 Grades modernas
- **Grid Lanes** (M10–M12) traz o masonry nativo, já no Safari. A **ordem de Tab** é o risco, e `flow-tolerance` alto é
  a defesa.
- **Subgrid** alinha conteúdo entre cartões (M15). **Container queries** cuidam do que está dentro (M13, M14), e a media
  query fica para a casca.
- **`:has()` torna o layout condicional** (M13), sem JS e sem classe extra.

### 2.4 Imagem, galerias e rolagem
- **LCP é descoberta antes de peso** (M16): `fetchpriority`, nada de lazy, nada de JS inserindo a imagem, nada de
  galeria que espera todas as imagens.
- **Carrossel nativo** (M17): menos código, mais rápido, acessível pelo navegador.
- **Rolagem acabada** (M18): `scrollbar-color`, `overscroll-behavior: contain`, foco visível dentro do scroller,
  contraste que sobe ao engajar.

### 2.5 Movimento
- **Curto, com propósito, sem desenho animado** (M19): ≤ 300 ms para retorno, descoberta e transição.
- **A física certa** (M20): continuidade de velocidade; mola com bounce 0 como padrão.
- **Rolagem que dispara** (M21) substitui o `IntersectionObserver` em efeitos de entrada. Fora do Baseline.

### 2.6 Transições entre páginas
- **MPA com VT** (M22–M24): uma linha de CSS nas duas páginas, nomes únicos, nomes só na hora, reduced motion com só o
  cross-fade, nada de `blocking=render` sem medir.
- **Escopo** (M25) mantém o resto da página interativo durante a animação.
- Na comparação JS × CSS (M24), o CSS faz o grosso, e o JS fica para direção e tipos.

### 2.7 Acessibilidade em sites visuais
- **Elegante não é cinza claro** (M26): hierarquia por tamanho, posição e corte de conteúdo, nunca por contraste baixo.
- **Resolver para um ajuda todos** (M27).

### 2.8 Landing de marca e tom
- **Falso fundo, sinal fraco, desvio de padrão e falta de foco** são os 4 erros da página inicial (M28).
- **O tom tem 4 eixos** e muda com o contexto (M29). **A IA escreve no tom** se receber várias palavras de tom, um
  exemplo humano e uma edição (M30).

---

## 3. Checklist (complementa os docs 18 §3, 21 §4, 24 §3, 26 §3 e 28 §3)

**Direção de arte e layout**
- [ ] Cada página pública tem uma linha de intenção: "quem chega aqui deve sentir ___".
- [ ] Um ponto focal por tela. No teste de olhar semicerrado, o CTA aparece primeiro.
- [ ] Nada de falso fundo: abaixo da dobra, algo aparece a 375 px e a 1440 px.
- [ ] Antes de mudar o visual, um teste de 5 s ou de primeiro clique com 5 pessoas.

**Tipografia**
- [ ] Corpo ≥ 16 px (1rem), medida de 60–80 caracteres, nada abaixo de 12 px.
- [ ] Códigos e cupons com glifos inequívocos (Il1, O0): fonte mono ou `slashed-zero`, se a fonte tiver.
- [ ] Com espaçamento sobrescrito (1.4.12: 1,5 / 0,12 / 0,16 / 2× parágrafo), nada corta nem sobrepõe.
- [ ] Caixa alta só em sobretítulo curto (≤ 3 palavras) com espaçamento.

**Grades**
- [ ] Media query só na casca; o resto com container query.
- [ ] Cartões irmãos alinhados por subgrid (título, meta, rodapé).
- [ ] Grid Lanes, se usado: `@supports`, `flow-tolerance` alto e ordem de Tab conferida com o teclado.

**Imagem e rolagem**
- [ ] Imagem de LCP: `fetchpriority="high"`, sem `loading="lazy"`, `width`/`height`, AVIF/WebP, sem JS para inserir.
- [ ] Scroller aninhado: `scrollbar-color` do tema, `overscroll-behavior-x: contain` e foco visível dentro.
- [ ] Hover e foco aumentam o contraste, nunca o reduzem.

**Movimento e transições**
- [ ] Animação de interface ≤ 300 ms, com easing, sem linear (salvo giro contínuo).
- [ ] View Transition entre páginas: `@supports`, nomes únicos, só cross-fade com reduced motion, sem `blocking=render`.
- [ ] `scroll-behavior: smooth` só com `prefers-reduced-motion: no-preference`.

**Tom**
- [ ] Perfil de tom por superfície (página pública, área logada, erro) nos 4 eixos; sem humor em erro.
- [ ] Texto feito com IA: ≥ 2 palavras de tom, um exemplo humano e edição humana antes de publicar.

---

## 4. Aplicações gerais (qualquer site, app ou plataforma)

> Método geral: nada aqui é de um produto. Cada projeto lê, escolhe o que faz sentido e aplica na própria branch
> (METODO §15). Cada item aponta o conceito de `03_conhecimento/design/conceitos/` que o justifica (MANIFESTO, pilar 2).
> Não repete as aplicações dos docs 22–28.

### (a) Ferramentas e rotinas
1. **LCP medido pelas 4 subpartes** (M16) → qualidade e performance de front-end (família "a criar" no MANIFESTO).
   É um script de QA com `web-vitals/attribution` que grava
   TTFB, atraso de carga, carga e atraso de render das páginas de entrada, com a CPU calibrada. Critério de aceite:
   os dois atrasos somados abaixo de 20% do LCP. Antes de "otimizar a imagem", ele mostra se o gargalo é a descoberta.
   Desde o Safari 26.x, o LCP de campo cobre também o WebKit (M12) [NÃO CONFIRMADO].
2. **Teste de 5 segundos e de primeiro clique antes de decidir o visual** (M05, M28) →
   [08-enfase-e-ponto-focal](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md), [16-processo-e-brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md).
   5 pessoas de fora, duas perguntas ("o que é esta página?", "onde você clicaria para X?"), mais o teste de olhar
   semicerrado a 375 e 1440 px. Diferenças entre variações têm de ser visíveis para um leigo.
3. **QA com barras de rolagem sempre visíveis e espaçamento sobrescrito** (M18, M08) →
   [05-tipografia](../../03_conhecimento/design/conceitos/05-tipografia.md).
   - (i) capturas com barras inline (Chrome sem `--hide-scrollbars`): a barra destoa do tema?
   - (ii) injetar o CSS do WCAG 1.4.12 (entrelinha 1,5; letra 0,12em; palavra 0,16em; parágrafo 2em): nada corta?
4. **Perfil de tom em 4 eixos por superfície** (M29, M30) → copywriting aplicado (família "a criar"). Página
   pública, área logada e mensagens de erro, cada uma com a posição nos eixos engraçado×sério, formal×casual,
   respeitoso×irreverente e entusiasmado×factual. O erro é sempre sério. Junto vai o prompt-padrão para texto com IA:
   ≥ 2 palavras de tom, um exemplo humano do mesmo caso, "dê 3 opções" e edição humana.
5. **Leitura visual barata de vídeo** (§1.9) → [16-processo-e-brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md). A
   legenda marca o trecho, os quadros saem localmente e um modelo de visão pequeno transcreve a tela. Serve para
   extrair código e números de palestras e de demos de concorrentes sem baixar o vídeo inteiro
   (`04_recursos/ferramentas/yt-legendas/`).

### (b) Componentes e padrões
1. **Transição entre páginas só com CSS, como melhoria** (M22–M24) → [09-movimento](../../03_conhecimento/design/conceitos/09-movimento.md).
   - `@supports (view-transition-name: x)` + `@media (prefers-reduced-motion: no-preference) { @view-transition {
     navigation: auto; } }`;
   - `view-transition-name` só no elemento de marca que deve ficar parado (logo, painel lateral) e no herói que se
     transforma; o resto cruza em fade;
   - nada de `blocking=render`; em listas, o nome é dado só na hora (`pageswap`/`pagereveal`);
   - só vale entre páginas da mesma origem.
2. **Scroller acabado** (M18) → [07-contraste](../../03_conhecimento/design/conceitos/07-contraste.md).
   - Estrutura raiz › viewport › conteúdo; `scrollbar-color` com os tokens do tema; `overscroll-behavior-x: contain`;
   - o thumb muda para a cor de link em `:focus-within` (o scroller é focável);
   - sombras de rolagem só como melhoria (`@supports (animation-timeline: scroll(x))`), e a versão sem suporte fica
     com sombra fixa;
   - `scroll-behavior: smooth` só sem reduced motion.
3. **Cartões alinhados por subgrid** (M15) → [15-grid-e-sistemas](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md),
   [06-alinhamento](../../03_conhecimento/design/conceitos/06-alinhamento.md). No pai, `grid-auto-rows: <mídia> auto auto`; no cartão,
   `grid-row: span 3; grid-template-rows: subgrid`. O destaque ganha `span 2` + `grid-template-columns: subgrid` por
   container query **no pai** (`container-type` e `subgrid` não convivem no mesmo elemento).
4. **Código, cupom e senha inequívocos** (M08) → [05-tipografia](../../03_conhecimento/design/conceitos/05-tipografia.md).
   `font-variant-numeric: tabular-nums slashed-zero` se a fonte tiver o recurso, senão mono. Antes de escolher a fonte,
   escreva a string do Schöndorfer, **"Il1 eco 0OC turn tum"**, a 12, 14 e 16 px: I/l/1, as aberturas de e/c/o, 0/O e
   rn × m têm de se distinguir.
5. **Imagem de herói com direção de arte real** (M16, M01) → [10-escala-e-proporcao](../../03_conhecimento/design/conceitos/10-escala-e-proporcao.md),
   [17-historia-e-direcao-estetica](../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md). `<picture>` com recortes
   diferentes por `media` (o assunto nunca atrás do texto), AVIF/WebP em 2 larguras, `width`/`height`,
   `fetchpriority="high"` só na imagem de LCP, `alt` de função.
6. **Galeria em Grid Lanes, como melhoria** (M10–M12) → [12-ritmo-e-repeticao](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md).
   `@supports (display: grid-lanes)` sobre um grid comum; `flow-tolerance` alto (a demo da OddBird usa `10em`); Tab
   conferido no teclado; só onde a ordem não importa (logos, fotos).
7. **Grade composta para página editorial** (M01) → [15-grid-e-sistemas](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md),
   [12-ritmo-e-repeticao](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md). Em vez de 12 colunas iguais, sobrepor duas grades
   e escrever o ritmo em `fr`. O exemplo da Vespa usa `grid-template-columns: 2fr 1fr 1fr 2fr 1fr 1fr 1fr 2fr` com
   gaps em `vw`/`vh`. No celular, fluxo normal; no médio, a grade; no grande, as linhas nomeadas.

### (c) Regras para um design system
1. **Uma linha de intenção por página de marca** (M01, M06) → [16-processo-e-brief](../../03_conhecimento/design/conceitos/16-processo-e-brief.md):
   o sentimento esperado e o único ponto focal, escritos no topo da página. A revisão confere se o layout entrega.
2. **Hierarquia sem esmaecer** (M26, M02) → [14-hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md),
   [07-contraste](../../03_conhecimento/design/conceitos/07-contraste.md): texto secundário nunca abaixo de 4,5:1. A hierarquia vem de
   tamanho, peso, posição ou do corte do texto.
3. **Engajar aumenta o contraste** (M18) → [07-contraste](../../03_conhecimento/design/conceitos/07-contraste.md): hover, foco e pressionado
   nunca reduzem opacidade nem contraste.
4. **Duração e curva** (M19, M20) → [09-movimento](../../03_conhecimento/design/conceitos/09-movimento.md): interface ≤ 300 ms; nada de
   `linear` em deslocamento; arrasto com mola de bounce 0 (`linear()`), nunca acima de 40%.
5. **Breakpoints por faixa e por conteúdo** (M14, M13) → [15-grid-e-sistemas](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md):
   media query só na casca; componentes com container query; poucos números repetidos no projeto; nenhum copiado de
   framework; `:has()` com escopo.
6. **Tipografia mínima e escala fluida** (M08, M09, M07) → [05-tipografia](../../03_conhecimento/design/conceitos/05-tipografia.md):
   - corpo ≥ 1rem, nada < 12 px, medida de 60–80ch, caixa alta só em sobretítulo de ≤ 3 palavras;
   - escala fluida de duas pontas (utopia.fyi);
   - fonte com eixo de largura: Compressed só em display (no SF, cabe 42 pt onde Regular cabe 26);
   - pareamento por contraste de largura **ou** de peso, nunca os dois no mesmo nível.
7. **View Transitions** (M22–M25) → [09-movimento](../../03_conhecimento/design/conceitos/09-movimento.md): mesma origem, nomes únicos e
   dados na hora, com reduced motion só cross-fade, sem `blocking=render`, curta (o clique fica bloqueado), escopo só
   quando virar Baseline.
8. **Tom em erro** (M29) → copywriting aplicado: mensagem de erro sempre séria e factual.
9. **Organizar o CSS em camadas por intenção** (M18 §1.9) → [15-grid-e-sistemas](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md):
   `@layer` por responsabilidade (essencial, cor, contêiner, snap, estado, animação). Assim cada melhoria entra ou sai
   sem mexer nas outras, e a ordem das camadas documenta a prioridade.

### (d) Ativos visuais com Nano Banana (Antigravity), por tema
Para tudo o que foi estudado, onde o Nano Banana (embutido no Antigravity, conta Google, sem chave) ajuda. Kit:
`04_recursos/toolkits/geracao-de-imagens/` (fundido com `04_recursos/toolkits/nano-banana-antigravity/`). Branches de ativos:
`instrucoes/rituais-eficiencia-e-branches.md` §2.

| Tema estudado | Uso do Nano Banana | Limite |
|---|---|---|
| Direção de arte (M01, M02, M05) | 3–4 **variações de direção de arte** da mesma página (grade composta, escala, imagem) para o teste de preferência **antes** do código | referência, não entregável; o código recria com o DS |
| Imagem de marca (M04, M16) | herói em 4K com **dois recortes** (21:9 e 4:5), espaço negativo para o título HTML, bloco de marca fixo em toda a série. **Receita do M04 (§1.9):** sujeito (tipo de foto · idade · origem · gênero · descritor) → cenário (ação · lugar · roupa) → estilo → luz → efeitos → **filme** (Portra, CineStill 800T, Polaroid 600…) | sem texto no bitmap; sem pessoa real nem depoimento; AVIF/WebP e `fetchpriority` depois |
| Tipografia (M07–M09) | maquete de pareamento (display × texto; largura × peso) para decidir a escala | o texto final é fonte real em HTML |
| Grades (M10–M15) | maquete de galeria em Grid Lanes ou de cartões com subgrid para validar o ritmo | layout real em CSS |
| Movimento e VT (M19–M25) | quadros-chave (início, meio, fim) de uma transição para combinar a intenção | a animação é CSS |
| Landing de marca (M28) | `og:image` 1200×630 com área livre para o título em SVG no build | o título nunca é escrito pelo gerador |

### As 5 recomendações mais fortes
1. **(a)1 LCP pelas 4 subpartes**: mostra o gargalo antes de otimizar a coisa errada.
2. **(c)2 + (c)3 Hierarquia sem esmaecer e contraste que sobe ao engajar**: evitam o defeito mais comum de site
   "elegante".
3. **(b)7 + (b)3 Grade composta e subgrid**: ritmo editorial com alinhamento real, só CSS.
4. **(a)2 Teste de 5 s e de primeiro clique** antes de decidir o visual de uma página de marca.
5. **(a)5 Leitura visual barata de vídeo**: código e números de palestras e demos sem baixar o vídeo inteiro.

---

## 5. Limites
- **Legendas:** as 12 automáticas trazem nomes errados ("Sid Stimple" é Cyd Stumpel; "bramis" é Bramus; "Ahmed Shadit"
  é Ahmad Shadeed). Corrigi pelos metadados.
- **Visual:** 19 trechos lidos. O primeiro (M10, flow-tolerance) eu mesmo vi na folha de contato. Os outros 18 foram
  lidos pelo modelo de visão (§1.9), com cerca de 1 em 6 interpretações erradas e a transcrição confiável. Ficaram
  sem leitura visual os vídeos sem slide útil (NN/g de 3 min com a apresentadora em fundo liso) e as demos longas
  além dos trechos marcados. O IP do Colab foi barrado para **vídeo** em 2 VMs ("confirme que não é um robô") e a
  legenda passou; por isso os quadros saem localmente, e cookies de login nunca entram.
- **Vídeos de 1–2 min do Chrome** (M21, M25) são peças de divulgação. O conteúdo veio do texto-base.
- **Slides** do M24 (css-day.cydstumpel.nl) não abriram como texto (página de 1,5 KB, montada por script).
- **Afirmação a conferir:** "o Safari mede LCP" (M12) foi dita na sessão. Não conferi nas notas de versão.
- **Temas cobertos de leve:** landing de **luxo** (não achei vídeo com texto-base sobre o tema; ficou coberto por M01,
  M28 e M06) e **acessibilidade de carrossel e imagem** (o texto-base do M17 cobre parte; "accessible carousel", do
  Chrome, ficou fora).
- **Ficaram de fora:** "display: masonry is officially DEAD" (Kevin Powell, 2025-11, a história do nome já está no M11);
  "Why 90's Designs Are Coming Back" (NN/g, 2024, tendência sem regra aplicável); Jen Simmons "Real art direction"
  (2016); e as falas do Awwwards sem texto-base.
- **Terceirização:** os Managed Agents do Gemini (`agent="antigravity-preview-05-2026"`, sandbox Linux remoto) seriam
  uma terceira rota, mas exigem `GEMINI_API_KEY`, que não existe nesta máquina. Ficou registrado para a 5B (notas
  compartilhadas da rodada).
- **Divisão de trabalho:** o orquestrador decidiu que a sessão 5B absorve `04_recursos/ferramentas/yt-legendas/` e
  `04_recursos/toolkits/nano-banana-antigravity/` nos kits dela (`04_recursos/toolkits/estudo-de-videos/`, `04_recursos/toolkits/geracao-de-imagens/`).
  O doc 30 cita os dois caminhos como estão hoje; quem integra corrige os links.
- **Aplicações:** a §4 foi reescrita como método geral (2026-10-24, pedido do humano). A versão anterior, específica de
  um produto, foi descartada; cada projeto lê este doc e aplica o que fizer sentido na própria branch.

## 6. Fontes (acessadas em 2026-10-24)
- **Vídeos:** os 30 da §0, com metadados, descrição e capítulos via `yt-dlp` 2026.8.19 (venv no scratchpad) e legendas
  via `youtube-transcript-api` 1.2.4 **na VM do Colab** (`colab` CLI 0.7.4 no WSL, sessão `fe-r07-30`, desligada no fim).
- **Transcrições oficiais:** developer.apple.com/videos/play/ `wwdc2022/110381`, `wwdc2023/10158`, `wwdc2026/314`,
  `wwdc2026/204`.
- **Textos-base:** web.dev/articles/optimize-lcp; developer.chrome.com/blog/{carousels-with-css,
  scroll-triggered-animations, scoped-view-transitions-feedback}; developer.chrome.com/docs/web-platform/view-transitions/cross-document;
  gridlanes.webkit.org; webkit.org/blog/17660 (Introducing CSS Grid Lanes); nngroup.com/articles/{principles-visual-design,
  testing-visual-design, animation-duration, animation-purpose-ux, low-contrast, accessibility-inclusivity-study-guide,
  homepage-design-principles, tone-of-voice-dimensions, chatgpt-and-tone}; nerdy.dev/cssday-2025.
- **Ferramentas de legenda avaliadas:** youtube-transcript.io (pede login), downsub.com (ficou em "Esperando").
- **Terceirização:** `C:\dev\VELUNA\agents\prompt-lens\TREINO_PL4.0\_treino\GUIA_VM_COLAB_WSL_E_RETOMADA.md`,
  `C:\dev\VELUNA\tools\colab\{README.md,colab-vm.sh}` (só leitura); github.com/google-gemini/cookbook
  `quickstarts/Get_started_managed_agents.ipynb`.
- **Nano Banana / Antigravity:** ai.google.dev/gemini-api/docs/image-generation; antigravity.google/blog/nano-banana-pro
  (2025-11-20); Prompt-Lens `00_bases/{Anatomia_de_prompt,Negativo,Geradores}.md` (só leitura).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Tipografia](../../03_conhecimento/design/conceitos/05-tipografia.md) — Design gráfico
- [Ênfase e ponto focal](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Movimento (direção do olhar)](../../03_conhecimento/design/conceitos/09-movimento.md) — Design gráfico
- [Equilíbrio, simetria e assimetria](../../03_conhecimento/design/conceitos/13-equilibrio.md) — Design gráfico
- [Grid e sistemas de organização](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [História e direção estética](../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md) — Design gráfico
- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Identidade e assinatura visual](../../03_conhecimento/design/conceitos/44-identidade-e-assinatura-visual.md) — Branding
- [Voz e tom](../../03_conhecimento/design/conceitos/45-voz-e-tom.md) — Branding
- [Imagem, ilustração e iconografia](../../03_conhecimento/design/conceitos/48-imagem-ilustracao-e-iconografia.md) — Branding
- [Título que diz o trabalho](../../03_conhecimento/design/conceitos/49-titulo-que-diz-o-trabalho.md) — Copywriting aplicado
- [Mensagens de erro e de sistema](../../03_conhecimento/design/conceitos/52-mensagens-de-erro-e-sistema.md) — Copywriting aplicado
- [Chamada para ação](../../03_conhecimento/design/conceitos/56-chamada-para-acao.md) — Conversão e posicionamento
- [Benchmarking e repertório](../../03_conhecimento/design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
- [Pesquisa e teste com usuários](../../03_conhecimento/design/conceitos/63-pesquisa-e-teste-com-usuarios.md) — Processo (transversal)
<!-- indice:fim -->
