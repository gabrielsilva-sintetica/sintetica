# B8-3 — O que melhorar (feat/painel-vega)

> Para o Antigravity na terceira passada. O pedido do Gabriel: **"TUDO precisa ficar muito, muito, muito bonito"**, no nível do site da Sintetica v2, usando a geração de imagem e vídeo do Antigravity. O que não se mexe está em `B8-3_NAO_MODIFICAR.md`.

## 1. Pendências da verificação (fazer primeiro)
1. **Mapa abre por baixo da Visão:** ao abrir `/vega?aba=conexoes`, a aba Visão monta por um instante e fica escondida, e o teste do mapa clica num "Claude Code" invisível. Correção: a página não monta nenhuma aba antes de saber a inicial (estado vazio até o efeito decidir). Depois, monte só a aba inicial.
2. **Erro de hidratação #418 (texto) restante:** rode `next dev` no worktree, abra `/vega` e `/vega?aba=conexoes`, leia a mensagem completa no console e corrija a origem. Pode ser texto que depende de hora, de armazenamento ou de `window`. Se a origem for a casca do painel (A5/B7), anote no MD e não mexa.
3. **O teste de acessibilidade tem que olhar a cena carregada:** hoje o axe roda 250 ms depois de trocar de aba e pode avaliar só o "carregando". Espere um seletor da cena de cada aba (mapa, núcleo) antes de rodar.
4. **Medidas de verdade:**
   - **fps** em gravação de desempenho do Chrome (ou uma sonda de `requestAnimationFrame` de 5 s) no núcleo, no mapa e na abertura, com o número colado no MD;
   - **peso** pelo gzip do pedaço da página e de cada cena.
5. Os 18 testes de navegador, os 60 de lógica, os 88 do agente e o typecheck dos 5 workspaces verdes, **com a saída colada**.

## 2. A linguagem visual (vale para todos os componentes)
- **Luz branca sobre preto, com halo lilás e violeta.** O monograma já está assim; tudo que é do Vega segue a mesma linguagem:
  - a máscara: contorno fino luminoso, fendas e o corte em luz;
  - a assinatura VEGA;
  - a garra, as lâminas e o golpe;
  - os trilhos do mapa;
  - a constelação.
- **Profundidade em camadas** (no máximo 3: fundo, meio, frente), como o herói do site: campo de luz ao fundo, órbitas e trilhos no meio, o monograma na frente.
- **Tipografia do site:**
  - Archivo com eixo de largura nos títulos grandes;
  - rótulo de seção no padrão do site (`[01 / Visão]`, em mono, pequeno);
  - JetBrains Mono para dados;
  - só a primeira letra maiúscula.
- **Superfícies:** vidro (`--surface-glass`), linhas de 1 px (`--border-color`), raios do contrato 09. Roxo escasso: estado e ação.
- **Movimento:** entrada por camadas com atraso escalonado (tópico 11); transição de 200 ms entre abas; nada de efeito que atrase conteúdo; movimento reduzido reduz sem zerar.
- **Proibido:** robô, cérebro, circuito, azul elétrico, neon aleatório, brilho que vaza sobre texto e prejudica a leitura.

## 3. Componente por componente
| Componente | Como está | Como tem que ficar | Geração (imagem e vídeo) |
|---|---|---|---|
| **`VegaMarca`** (o rosto) | Branco luminoso, com transformação e luz nos traços (feito pelo Claude Code) | Afinar o brilho a partir de estudos de luz. Manter nítido no 16, 24 e 32 px. No escuro, nada de bloco quadrado de desfoque | **Estudos de luz em 4K** (só referência): o monograma oficial renderizado em branco enviado como referência de composição, pedindo variações de bloom, halo e reflexo, **sem redesenhar a forma**. Use os estudos para calibrar `--vm-*`, os desvios do desfoque e as larguras |
| **`VegaNucleo`** (Visão) | Campo de partículas em canvas, anéis e nós em pílula | Herói do nível do site: monograma grande na frente, órbitas finas no meio com os nós (ícones da A6), campo de luz ao fundo com profundidade. Terminal de fala elegante. Parallax mínimo só no desktop | **(a)** Três camadas de fundo 4K (poeira distante, névoa lilás média, partículas próximas) para parallax, em WebP 1280/1920/2560/3840. **(b)** Um **loop em vídeo** (Veo/Omni) de luz volumétrica lenta, 8 s, sem emenda, gerado em tons de cinza e **tingido por CSS** pelo estado (lilás, bronze, vermelho): um só vídeo serve todos os estados. WebM VP9 + MP4 ≤ 5 MB, pôster primeiro, pausa fora da tela |
| **`VegaMapaA2A`** (Conexões) | Fluxograma de caixas com borda e texto pequeno; correto, mas simples | **Redesenho:** um diagrama luminoso de trilhos. O monograma no topo (as portas saem das pontas dele), os nós de infraestrutura (API, Supabase, Grok) e as ferramentas como cartões de vidro com os **ícones da A6**. Trilhos em luz com pulsos no sentido do dado, legenda, latências e o destaque do caminho inteiro no foco. No celular, a lista de trilhos. Contraste AA em tudo | **3 direções de arte em 4K** (portão do Gabriel) e uma **textura de fundo** (malha estelar fina) em WebP repetível |
| **`VegaAbertura`** | Coreografia em código | Mais cinematográfica: o Corte com rastro de luz, a revelação da máscara e do nome pelo recorte, as barras virando o monograma (a transformação já existe no `VegaMarca`), a estrela e as conexões em constelação. ≤ 2,2 s, pulável, uma vez por sessão | **Animatic** (Veo/Omni) para o Gabriel aprovar o ritmo. **Sprites de luz** (rastro horizontal, lampejo de impacto) em WebP com alfa, pequenos. O céu já existe (`ceu-constelacao`) |
| **`VegaMascara`, `VegaCarregando`, `VegaLockup`** | SVG em 4 traços | Máscara em linha luminosa branca (mesma linguagem do monograma), corte em luz lilás. No carregando, uma varredura de luz pelas fendas. Lockup máscara + VEGA com espaçamento e proporção revisados | Exploração em folha de mascote **sem referência do jogo**, se ainda não foi feita. A final é SVG em código |
| **Golpe, Barcelona, garra caída** | SVG e CSS | Os riscos do golpe com rastro de luz e um "corte" que se fecha. O Barcelona com arco, anel de impacto e contorno que se desfaz. A garra caída com as lâminas em luz apagando | Sprites de rastro e de anel de impacto (WebP com alfa) |
| **`VegaGrade`** (fila vazia) | Losangos em SVG plano | Cerca em perspectiva com profundidade; a garra em luz escala e para no topo | **Fundo 4K** da cerca em perspectiva, com foco suave nas bordas (WebP) |
| **Cena de onda** | Sobreposição simples | Explosão de luz breve: o monograma se monta grande, o golpe, o título em Archivo larga | **Fundo de luz 4K** e um **loop curto** (2–3 s) de varredura de luz; o texto vai no HTML |
| **`VegaLifeBar`, selos, rodada, sequência** | Barras e pílulas | As três barras como medidor luminoso, contador animado (`Counter`), cores por nível | Só código |
| **Página e abas** | Muito estilo inline, cartões repetidos, simulador exposto | Layout do nível do site: <br>• cabeçalho com o lockup grande e uma frase; <br>• abas com selos; <br>• cada aba com rótulo de seção e título grande; <br>• cartões de vidro; <br>• CSS em arquivo próprio da rota (`vega.module.css` em `app/(painel)/vega/`) no lugar do estilo inline; <br>• simulador de eventos numa gaveta "Simulador"; <br>• aba Estados como biblioteca (cada estado num cartão com o símbolo vivo, quando acontece e qual evento dispara); <br>• aba Voz com a constelação de Lira em código sobre o céu gerado | **Maquetes 4K de cada aba**, desktop 1440 e celular 375, como referência antes do código (portão do Gabriel) |

## 4. Regras da geração (as do adendo da B8-2 continuam)
- **Nano Banana Pro** em 4K para imagem; **Veo ou Omni** para vídeo. Se algum não estiver disponível, avise na hora em mensagem própria e siga com o que houver.
- Nenhuma peça gerada com logo, letra, monograma, máscara final ou texto. Nada do Street Fighter como referência.
- Um descritor por peça em `assets-src/painel/vega/` (modelo, data, proporção, tamanho, prompt, evitar, referências, derivados, SynthID). Originais 4K em `C:\dev\_painel_assets_originais\vega\`.
- **Formato:**
  - WebP em 1280, 1920, 2560 e 3840 px com `srcset` (≤ 300 KB até 1920 px; AVIF só se sair menor, medido);
  - vídeo WebM + MP4 ≤ 5 MB com pôster;
  - sprites ≤ 60 KB.
- **Orçamento por aba no desktop 1440:** ≤ 600 KB de imagem e vídeo baixados até a interação (o 4K só em tela 4K). Nenhuma mídia gerada é o LCP. Tudo pausa fora da tela e vira pôster com movimento reduzido ou `saveData`.
- **Portão de direção:** mostre ao Gabriel as direções de cada cena, as maquetes das abas e o animatic, e espere o OK antes de fechar em código.

## 5. Aceite da B8-3
| id | verificação |
|---|---|
| B8-22 | Nada do `B8-3_NAO_MODIFICAR.md` foi desfeito (conferido item por item, com o `grep`/diff colado) |
| B8-23 | As pendências 1 a 5 da seção 1 resolvidas: 18/18 testes de navegador, 60 de lógica, 88 do agente, typecheck e build verdes, com saída colada; axe sem `serious`/`critical` com as cenas carregadas |
| B8-24 | Cada peça gerada da tabela tem descritor, original fora do Git e derivados medidos; nenhuma com logo, letra ou texto; direções aprovadas pelo Gabriel registradas no MD |
| B8-25 | Visão com as camadas e o loop tingido por estado; o LCP de `/vega` não piora (medido antes e depois); loop pausado fora da tela e com movimento reduzido |
| B8-26 | Mapa A2A redesenhado: ícones da A6, trilhos em luz, legenda, destaque do caminho inteiro, contraste AA, lista equivalente e celular em trilhos |
| B8-27 | fps médio ≥ 55 no núcleo, no mapa e na abertura nesta máquina (gravação colada); carga inicial da página ≤ 35 KB gz, cenas sob demanda (medido) |
| B8-28 | Capturas antes/depois de cada aba (1440 e 375), vídeo curto, revisão pela skill `revisao-de-design` com achados e correções, e o MD de execução com o estado real |
