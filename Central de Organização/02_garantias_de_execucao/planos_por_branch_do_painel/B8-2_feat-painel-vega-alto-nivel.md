# B8-2 — feat/painel-vega (segunda passada: o Vega no nível do site)

```
ID: B8-2          Onda: B            Ferramenta: **Antigravity**
Branch: feat/painel-vega (a MESMA da B8)    Worktree: C:\dev\Sintetica-wt\painel-vega (já existe: NÃO corte outro)
Ponto de partida: a passada 1 da B8 (Claude Code, 2026-10-28), sem commit, com o aceite B8-1 a B8-10 verde
Depende de: passada 1; contrato 10 revisado em 2026-10-28      Libera: o Vega pronto para a adoção depois do merge B
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`. Abra no Antigravity a pasta do worktree como workspace. **Este prompt e o contrato 10 valem pela `main`** (`C:\dev\Sintetica\painel\...`): a cópia do worktree é anterior à revisão.

## Objetivo
Levar o Vega ao nível do site da Sintetica (`C:\dev\sintetica_site`, versão v2): cenas desenhadas à mão em canvas e SVG, coreografia, profundidade, tipografia de marca e informação clara. A passada 1 deixou a lógica certa e testada; o visual ficou simples demais. Seis pedidos do Gabriel guiam esta passada:
1. **O rosto do Vega é o monograma** (a logo secundária da Sintetica, A+T+i, a que parece uma logo japonesa), que nasce das três barras. **A estrela sai do centro**: lembra demais o símbolo do Claude. Ela fica como detalhe.
2. **As conexões do Vega com cada ponta do A2A ficam claras**: um mapa vivo do caminho real dos dados.
3. **A página Vega ganha abas com lógica**, no lugar da pilha de cartões. A aba do navegador também melhora.
4. **A máscara**: uma máscara muito minimalista, no traço da marca, inspirada na do Vega do Street Fighter. Ela aparece no "carregando" do chat.
5. **A abertura**: ao abrir o painel, o Corte (três riscos de garra) revela a máscara e o nome VEGA; os riscos viram o monograma; da estrela saem as conexões, como uma constelação, até as pontas do A2A.
6. **Qualidade de componente do mais alto nível**, como no site.

## Ler (exatamente)
- **Da `main`:** `painel/contratos/10_vega_personagem_e_voz.md` (inteiro, versão revisada), `painel/contratos/09_identidade_visual_e_front.md`, `painel/contratos/02_evento.schema.json` (tipos, `progress`, `tool`), `painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md` §5, `painel/00_PLANO_MESTRE.md` §2 (o fluxo de dados que o mapa desenha), `contexto/historico/06_identidade_visual.md` (monograma e animação oficial).
- **Do worktree (o ponto de partida):** `docs/diario/execucoes/B8-painel-vega--MD_EXECUCAO.md`, `docs/integracoes/painel-vega.md`, `packages/vega/README.md` e `packages/vega/src/**` (inteiro), `packages/vega/test/**`, `apps/painel/app/(painel)/vega/*`, as capturas `docs/diario/execucoes/capturas/B8-vega-*` (são o "antes").
- **Base de movimento e marca do painel:** `packages/ui/src/components/canvas/{Emblem,AgentOrbit,SynthesisCanvas,LatticeCanvas,DotField}.tsx` e `packages/ui/src/lib/motion.ts` (`observeActivity`, `isMotionOff`, `onMotionChange`). **O `Emblem` tem a geometria oficial do monograma**: cinco traços com as poses `k0` (três barras), `k1` (barras partidas) e `k2` (monograma).
- **Site da Sintetica, somente leitura (a régua de nível):** `C:\dev\sintetica_site\components\v2\{Emblem,AgentOrbit,SynthesisCanvas,LatticeCanvas,DotField,ScrollScene,ScopeExplorer,SystemsShowcase,ChatSimulation,FrameSequence}.tsx`, `C:\dev\sintetica_site\components\ui\IntroCurtain.tsx`, `C:\dev\sintetica_site\app\globals.css` e as partes de `styles/home.css` que estilizam a órbita do agente, o escopo e o ecossistema.
- **Repositório de front-end, somente leitura** (`C:\dev\aprendizado_frontend`; está em dia com o GitHub em 2026-10-28, último commit `fa721b9`):
  - `toolkits/README.md`;
  - `toolkits/direcao-de-design/` inteiro: `brief-de-design.md`, `espinha-de-tokens.md`, `taxonomia-de-componentes.md` e a skill `revisao-de-design`, que serve de checklist;
  - `toolkits/sistema-de-ilustracao/` (`README.md`, `auditar_svg.py`, `prompts/folha-de-mascote.md`, `prompts/familia-de-icones-svg.md`);
  - `toolkits/geracao-de-imagens/README.md` e `MODELOS_DE_PROMPT.md`;
  - `toolkits/nano-banana-antigravity/prompts/{icone-para-vetor,textura,direcao-de-arte}.md`;
  - `topicos/` 10, 11, 12, 13, 14, 15, 17, 24, 25, 26, 27, 34 e 36;
  - `design/conceitos/` 08, 09, 18, 19, 23, 24, 25, 29, 33, 36, 40, 41, 44, 45, 46, 47 e 48.
- **Licença:** use as lições como método. Não copie código de `webstar_raw/` nem de `repos_ref/` sem conferir a licença (o React Bits tem Commons Clause: não copie). Nenhuma identidade ou conteúdo de outro produto.

## Touch
`packages/vega/**` · `apps/painel/app/(painel)/vega/**` · `apps/painel/public/painel/vega/**` (pasta nova, só se uma cena pedir textura de fundo gerada) · `docs/integracoes/painel-vega.md` · o MD de execução da B8 e `docs/diario/execucoes/capturas/B8-vega-*`. Os toques mínimos da passada 1 continuam valendo e não precisam mudar: a linha do `@painel/vega` em `apps/painel/package.json`, a linha do contrato 10 em `services/agente/src/base-build.ts` e o caso no `fundacao.test.ts`.
## Do not touch
O mesmo da B8: `packages/ui/**` (é da B7; o Vega só **lê** o `Emblem` e o `motion.ts` como referência, ou copia a geometria para dentro do pacote), layout, loading, error e not-found do grupo `(painel)`, as telas de B1–B3, `apps/painel/app/{layout.tsx,login/**,%5Fkit/**}`, os ícones e o manifest do app, `apps/painel/lib/**`, o resto de `apps/painel/public/painel/**`, `next.config.ts`, o resto de `services/agente/**`, `crates/`, `supabase/`, `agentes/`, `painel/contratos/`, o site e o repositório de front-end (os dois só leitura).

## Invariantes
- A fonte é o contrato 10 revisado. Se o código precisar divergir, pare e avise.
- **A lógica da passada 1 fica e os testes continuam verdes** (51 de lógica e 13 de navegador, adaptados onde o desenho mudou): `reacoes`, `maquina`, `piadas`, `preferencias`, `segredos`, o `VegaProvider` e a API de `useVega()`. A API pode crescer. O que mudar de nome continua exportado com o nome antigo até a adoção.
- **Nenhum material da Capcom.** Nada de imagem, sprite, som, música, fonte, logo ou captura do jogo, nem como referência enviada ao Nano Banana. A máscara e a garra são desenho próprio no traço da marca.
- **Nenhum logo gerado por IA.** O monograma e as três barras vêm da geometria oficial, no código. Imagem gerada só serve de textura de fundo: sem texto, AVIF/WebP ≤ 300 KB, em `public/painel/vega/` com um `README.md` (modelo, data, proporção, prompt). O personagem é sempre vetorial (SVG ou canvas).
- **Sem biblioteca de animação pesada** (o site não usa): canvas 2D e SVG à mão, CSS para transições. `motion` só se precisar de mola ou gesto. WebGL só se a cena de constelação pedir, e com fallback em canvas 2D.
- **Orçamento:** carga inicial do pacote ≤ 35 KB gz. Cenas, mapa, abertura, som e segredos carregam sob demanda (`import()` dinâmico) e são medidos. 60 fps em máquina média, medido. DPR ≤ 2. Todo loop pausa fora da tela, com a aba oculta, com `saveData` e com movimento reduzido. Movimento reduzido reduz sem zerar: some giro, deslocamento, partícula em movimento e golpe; ficam cor, opacidade e o quadro final.
- **Marca:** roxo escasso (estado e ação), bronze só para decisão humana, branco é a pessoa, preto de fundo. Archivo com eixo de largura no display, JetBrains Mono nos dados, números tabulares. Proibido: robô, cérebro, circuito, neon aleatório, azul elétrico e brilho forte. Brilho só como lampejo curto: o `Emblem` da A5 usa `shadowBlur` 24, mas no Vega não.
- **Acessível:** cada cena é decorativa (`aria-hidden`), e o conteúdo vai também em texto, lista ou tabela. Teclado completo em abas, mapa e menu. Contraste AA. Nada pisca mais de 3 vezes por segundo. O som nunca é a única pista.
- Texto vindo de agentes continua texto puro. Sem dado de cliente nos exemplos. Sem variável de ambiente nova.

## Direção visual (o que construir)
### 1. `VegaMarca` — o monograma vivo (substitui a estrela como rosto)
- **Geometria:** os cinco traços do `Emblem` (barra de cima, pernas esquerda e direita do Λ, haste em duas metades) com as poses `k0` → `k1` → `k2`, copiados para `packages/vega` e normalizados. **Não redesenhe a letra.** O nascimento é a própria animação oficial.
- **Papéis:** barra de cima = manager (decide); pernas = worker (executa); haste = scout (procura e informa). Quando há "pensando", acende a camada que está trabalhando.
- **Portas:** cada ponta do monograma é uma porta de saída das conexões do mapa. Proposta inicial (ajuste se a leitura ficar melhor e registre o motivo no MD):
  - pés das pernas → executores (Claude Code, Antigravity, Cursor Cloud, Colab);
  - pé da haste → Grok Bot (o "chão": o computador compartilhado);
  - pontas da barra de cima → infraestrutura (API do painel, Supabase) e o Gabriel.
- **Os 8 estados** seguem a tabela do contrato 10:
  - a luz corre ao longo do traço, como gradiente de opacidade que se desloca, nunca como halo neon;
  - no erro, o monograma se desfaz nas três barras desalinhadas;
  - na conclusão, os traços se fecham em sequência com um lampejo de 120 ms.
- **A garra nasce do monograma:** a barra de cima recolhe, e as pernas e a haste giram até ficarem paralelas (três lâminas). Golpe, garra caída, Rolling e Barcelona usam essa garra.
- **Tamanhos:** 16 (ícone da aba), 24, 32 (avatar), 48, 96, 256 e 512 (cena), com espessura óptica por tamanho. No 16 px, um desenho próprio que mantém Λ, barra e haste legíveis. A versão SVG serve a UI e a versão canvas serve a cena, as duas da mesma geometria.
- **Estrela:** a `VegaGlyph` atual vira `VegaEstrela` (o nome antigo continua exportado). Ela só aparece na constelação (aba Voz e abertura) e, se ajudar, como marcador de norte no mapa. Nunca como avatar, ícone da aba ou centro de cena.

### 2. `VegaMascara` — a máscara minimalista
- **Referência de personagem, só como ideia:** a máscara do Vega do jogo é branca e lisa, usada por vaidade, para proteger o rosto. Na versão de Street Fighter V a máscara tem uma marca, que os fãs leem como um corte estilizado.
- **A nossa:** contorno simples e alongado (oval que afina no queixo), duas fendas de olho curtas e um corte diagonal na face, que é **uma das três barras da marca**. Tudo na mesma espessura e com pontas arredondadas, como a assinatura V≡GΛ. Muito minimalista: 4 a 6 traços no total. Em branco (`--vega-humano`) sobre preto, com o corte em lilás.
- **Processo** (do `toolkits/geracao-de-imagens` e do `sistema-de-ilustracao`): o agente **escreve o SVG como código** (o caminho preferido para forma e ícone). Se quiser explorar antes, use a folha de mascote (`prompts/folha-de-mascote.md`) no Nano Banana **sem referência do jogo**, escolha a direção, redesenhe em código, passe o `auditar_svg.py` e confira a 16, 24 e 32 px.
- **Usos:**
  - `VegaCarregando`, o "carregando" do chat: a máscara aparece e uma luz passa pelas fendas, ou o corte se desenha e se apaga em loop lento, com o texto "Vega pensando…" para leitor de tela;
  - a abertura;
  - o lockup "máscara + VEGA";
  - o estado vazio do chat. B1 adota depois do merge.
- **Com máscara (o modo sério)** a ideia combina: a máscara é o ícone do interruptor "Pôr a máscara".

### 3. `VegaAbertura` — o Corte ao abrir o painel
Coreografia em camadas (tópico 11, com `is-ready` e atrasos escalonados; o `IntroCurtain` do site é a referência):
1. Fundo preto.
2. **O Corte:** três riscos de garra cruzam a tela, e as fendas que eles abrem revelam a máscara e o nome VEGA (máscara de recorte pelos riscos, não um fade).
3. Os três riscos assentam e viram as três barras da marca, que se partem no **monograma** (a animação oficial).
4. A **estrela Vega** acende e dela partem as **conexões interestelares**: linhas finas que se desenham (`stroke-dashoffset`) até os nós das pontas do A2A, dispostos como uma constelação (a constelação de Lira pode inspirar a disposição).
5. A cena se dissolve no painel.

Regras (do tópico 24, que trata preloader como anti-padrão):
- **não é preloader:** o painel já está renderizado por baixo e nada espera a cena;
- dura no máximo 2,2 s; qualquer tecla, clique, toque ou `Esc` pula na hora;
- roda uma vez por sessão (`sessionStorage` com `try/catch`), nunca a cada rota;
- com movimento reduzido ou `saveData`, vira um quadro final de 400 ms;
- não segura o foco e não aparece para leitor de tela (`aria-hidden`; o anúncio é só "Vega pronto").

Entrega: `<VegaAbertura />` pronto. Quem liga no layout ou no login é a adoção depois do merge (são da B7). Na página Vega, um botão "Ver a abertura" a mostra.

### 4. `VegaNucleo` — a cena principal (o nível do hero do site)
- O monograma grande no centro, sobre um campo de luz em canvas (`SynthesisCanvas`/`DotField`) que reage ao estado:
  - **pensando:** as partículas convergem para os traços da camada ativa;
  - **roteando:** escoam pela porta da ferramenta;
  - **erro:** dispersam;
  - **esperando você:** o campo esfria para bronze.
- Anéis de órbita finos, como o `AgentOrbit`, com os nós das pontas do A2A. Passar o mouse ou focar pausa e destaca. Ao lado, a lista acessível (padrão do site: o visual é `aria-hidden` e a lista é o conteúdo).
- Assinatura grande: "VEGA" em Archivo larga com entrada por traço (`pathLength`, tópico 11) e o lockup com a máscara.
- A fala do Vega em JetBrains Mono, como linha de terminal (`> Garra limpa.`), com cursor.
- No máximo 3 camadas de profundidade. Parallax sutil com o ponteiro só no desktop, com ponteiro fino e fora do movimento reduzido.

### 5. `VegaMapaA2A` — as conexões claras
- **O caminho real** (plano mestre §2): Vega (Fly, três camadas) ↔ API do painel (Rust) ↔ Supabase (comandos, eventos, continuidade) ↔ Grok Bot (computador compartilhado, que busca comandos a cada 5–10 s) ↔ cada ferramenta (Claude Code A e B, Antigravity, GPT, Cursor Cloud, Colab, Sim Studio, shell). GitHub e Drive aparecem como destino de arquivo.
- **Cada ponta é um cartão-nó** com:
  - nome;
  - conta ativa (rótulo, nunca credencial);
  - estado (`progress.state`);
  - último batimento ("há 3 min");
  - execução atual e percentual.
- **Cada trilho** sai de uma porta do monograma, no traço da marca (2–3 px, pontas arredondadas).
  - **Cor por estado:** lilás ativo, bronze esperando, vermelho erro, cinza ocioso. Tracejado quando não há batimento há mais de 10 min.
  - **Pulsos** viajam no sentido do dado: comando indo (Vega → ferramenta) e evento ou batimento voltando, com legenda.
  - **Latência** anotada nos trechos: busca de comando a cada 5–10 s, batimento a cada 5 min.
- **Interação:**
  - passar o mouse ou focar num nó destaca o trilho inteiro, de ponta a ponta, apaga os outros e mostra o último evento;
  - Enter ou clique abre o detalhe (gaveta) com os últimos 10 eventos daquela ponta e a reação do Vega a cada um;
  - nós focáveis em ordem lógica.
- **Celular:** o mapa vira uma lista vertical de trilhos (Vega no topo; cada ponta numa linha com o trecho, o estado e o batimento), nunca um mapa minúsculo.
- **Dados:** o pacote recebe tudo por props (tipos do contrato 02). A página passa dados de demonstração. O pacote não importa nada de `apps/`; a página pode ler `apps/painel/lib/mock-data.ts`.
- **Acessível:** o desenho é `aria-hidden`; uma lista ou tabela com o mesmo conteúdo é o conteúdo real (tópico 25 para diagrama SVG; conceito 23 para dado denso).

### 6. Abas: a página Vega e a aba do navegador
**Página `/vega` em abas:**

| Aba | O que mostra |
|---|---|
| **Visão** | `VegaNucleo`, mapa resumido e a última fala |
| **Conexões** | `VegaMapaA2A` completo, a lista e o detalhe por ponta |
| **Estados** | biblioteca: cada estado num cartão com a animação, quando acontece e qual evento o dispara; alterna monograma e garra; a estrela fica numa seção "Secundária" |
| **Garra** | golpe, Barcelona, Rolling, a grade, barra de vida, rodadas, sequência e os segredos |
| **Voz** | a história do nome com a constelação de Lira (aqui a estrela brilha), as regras de voz, as frases e o orçamento ao vivo ("próxima piada liberada em 7 min") |
| **Preferências** | máscara, som, movimento e "Ver a abertura" |

**Lógica das abas** (conceitos 25, 29, 40 e 41):
- padrão ARIA de abas: setas, Home e End, foco itinerante;
- aba na URL (`/vega?aba=conexoes`), com o voltar do navegador funcionando;
- a última aba é lembrada (`try/catch`) quando a URL não diz qual abrir;
- montagem preguiçosa: canvas e mapa só montam quando a aba abre e pausam quando ela sai; o estado de cada aba é preservado ao alternar;
- **selos** nas abas: Conexões com "2 com erro"; Garra com um ponto quando houve golpe que você não viu; Estados com o estado atual;
- transição de 200 ms entre abas (View Transitions só se for Baseline no alvo e não pesar);
- **celular:** controle segmentado rolável, preso abaixo do cabeçalho, alvo ≥ 44 px, com os selos.

**Aba do navegador:**
- ícone do **monograma** no estado, com desenho próprio de 16 e 32 px;
- título "Vega · <aba>"; com pendência, "(n) Vega espera você · …".

**Costura:** a navegação lateral (`apps/painel/lib/nav.ts`, da B7) ainda não conhece `/vega` (hoje a migalha diz "Centro de comando"). Registre no documento de integração a entrada "Vega" e o destaque de rota ativa, para a adoção.

### 7. Camada garra no nível do site
- **Golpe:** três riscos com rastro (gradiente de opacidade ao longo do traço, sem blur) que deixam por 600 ms um corte fino que se fecha.
- **Barcelona:** trajetória em arco (sobe pela borda, mergulha), anel de impacto no alvo, contorno lilás que se desfaz.
- **Grade:** cerca de arame em losango com perspectiva leve; a garra sobe alternando as lâminas, como mãos, chega ao topo e para.
- **Cena de onda:** o monograma se monta grande, vem o golpe, o título em Archivo larga e "Sem um arranhão.". Dura 3 s, uma vez por onda.
- **Barra de vida:** as três barras da marca como medidor, com contador numérico (`Counter`) e troca suave de cor.

## Tópicos
- **T13 Diagnóstico:**
  - as capturas "antes" já existem (`capturas/B8-vega-*`);
  - capture também o site (hero, órbita do agente, escopo) em 1440 e 375 px;
  - liste no MD os 10 pontos em que a passada 1 fica abaixo do site, por impacto;
  - escreva o brief de design (`toolkits/direcao-de-design/brief-de-design.md`), com princípios ordenados, para o Vega.
- **T14 `VegaMarca`:** geometria do `Emblem`, 8 estados, garra derivada, portas, tamanhos com espessura óptica, versões SVG e canvas. A estrela vira `VegaEstrela`.
- **T15 `VegaMascara` e `VegaCarregando`:** SVG em código, `auditar_svg.py`, conferência a 16, 24 e 32 px, lockup "máscara + VEGA", interruptor da máscara com o ícone.
- **T16 `VegaAbertura`:** o Corte, a revelação, o monograma, a estrela e as conexões; pulável; uma vez por sessão; versão reduzida.
- **T17 `VegaNucleo`:** campo de luz, órbitas, assinatura e fala, reagindo aos 8 estados.
- **T18 `VegaMapaA2A`:** desktop, celular, detalhe, lista acessível, pulsos no sentido do dado, latências, dados de demonstração.
- **T19 Abas:** a lógica completa da página, os selos, o celular e a aba do navegador (ícone do monograma e título).
- **T20 Camada garra em alto nível:** golpe, Barcelona, grade, cena de onda e barra de vida.
- **T21 Trocar a estrela pelo monograma** no avatar, no "ao vivo", na garra caída e no ícone da aba. Atualizar `docs/integracoes/painel-vega.md`: API nova, tabela, adoção por tela (incluindo abertura, `VegaCarregando` no chat e entrada na navegação).
- **T22 QA e evidência:**
  - testes da passada 1 adaptados e testes novos (abas: URL, voltar, teclado, lembrança, montagem preguiçosa; mapa: destaque de trilho e lista equivalente; marca: poses do nascimento contra o `Emblem`; abertura: pular, uma vez por sessão, reduzida);
  - fps e peso medidos;
  - axe em todas as abas;
  - 320, 375, 768, 1024 e 1440 px;
  - capturas "depois" ao lado das "antes" e das do site;
  - vídeo curto da abertura, do pensando, do mapa com pulsos e da garra;
  - revisão pela skill `revisao-de-design`, com a lista de achados e o que foi corrigido.

## Aceite
| id | verificação |
|---|---|
| B8-11 | O monograma é o rosto: avatar, "ao vivo", garra caída e ícone da aba usam `VegaMarca`; a estrela só aparece na constelação ou como detalhe (busca no código + capturas) |
| B8-12 | O nascimento reproduz a animação oficial: um teste compara as poses `k0` e `k2` com a geometria do `Emblem` |
| B8-13 | Máscara: SVG em código, aprovado pelo `auditar_svg.py`, legível a 16, 24 e 32 px; `VegaCarregando` com rótulo para leitor de tela; nenhuma referência ao jogo enviada a gerador |
| B8-14 | Abertura: ≤ 2,2 s, pulável por tecla, clique, toque e `Esc`, uma vez por sessão, reduzida com movimento reduzido, nunca segura o conteúdo nem o foco (testes) |
| B8-15 | Mapa A2A: todas as ferramentas do contrato 02, mais API, Supabase e Grok; destaque do trilho inteiro no hover e no foco; pulsos no sentido certo; lista acessível com o mesmo conteúdo; no celular, lista de trilhos (testes) |
| B8-16 | Abas: URL, voltar do navegador, setas/Home/End, última aba lembrada, montagem preguiçosa, selos; aba do navegador com o ícone do monograma (16 e 32 px) e título "Vega · <aba>" (testes) |
| B8-17 | 60 fps no núcleo, no mapa e na abertura em máquina média (medida colada); loops pausam fora da tela e com a aba oculta (teste) |
| B8-18 | Carga inicial do pacote ≤ 35 KB gz; cenas, mapa, abertura, som e segredos sob demanda (medido) |
| B8-19 | Movimento reduzido sem giro, deslocamento, partícula em movimento nem golpe; axe sem `serious`/`critical` em todas as abas; zero rolagem horizontal no conteúdo do Vega de 320 a 1440 px |
| B8-20 | Testes da passada 1 verdes (adaptados) mais os novos; MD com as capturas antes/depois e a comparação com o site, o vídeo, o brief e a revisão de design; documento de integração atualizado; `grep` de segredos sem achados |
| B8-21 | Ver o adendo abaixo: cada peça gerada tem descritor, original 4K fora do Git e derivados leves; nenhuma tem logo, letra ou texto; direção aprovada pelo Gabriel; o peso do painel não piora |

## Adendo (2026-10-28, com a B8-2 já em andamento): use a geração do Antigravity em 4K
O Gabriel pediu que a B8-2 use as ferramentas de geração do Antigravity para subir a qualidade de tudo que **não é o personagem em si**:
- **Nano Banana Pro** (`gemini-3-pro-image`) em 4K para imagem;
- **Veo ou Omni** para vídeo, se a sua instalação tiver.

O que já foi feito continua. Isto entra como **T23** e aceite **B8-21**. Siga o kit `C:\dev\aprendizado_frontend\toolkits\geracao-de-imagens\`:
- `README.md` e `MODELOS_DE_PROMPT.md` (pedido em 8 blocos);
- `antigravity/rules/assets-web.md`, `antigravity/skills/assets-web/SKILL.md` e `antigravity/workflows/gerar-asset.md` (os 4 portões). Use-os como checklist; **não crie `.agents/` no repositório**;
- os scripts `imagem_para_web.sh` e `recortar_fundo.sh`.

### O que gerar
| Peça | Modelo e formato | Onde entra | O que vai para o repositório |
|---|---|---|---|
| **Direção de arte:** 3 variações por cena (abertura em 4 quadros-chave: Corte, revelação da máscara e do nome, monograma, constelação; núcleo; mapa A2A; cada aba) | Nano Banana Pro, 4K, 16:9 e 9:16 | antes de fechar cada cena em código | nada: referência fora do Git, com caminho e escolha registrados no MD |
| **Céu da constelação / campo interestelar** (fundo da abertura e da aba Voz) | Nano Banana Pro, 4K, 16:9 e 9:16 | atrás do monograma e das conexões | AVIF/WebP em 1280, 1920, 2560 e 3840 px com `srcset` (≤ 300 KB até 1920 px; o 3840 só desce em tela 4K) |
| **Campo de luz do núcleo** (camadas de profundidade: poeira fina e névoa lilás, sem forma reconhecível) | Nano Banana Pro 4K; loop em vídeo com Veo/Omni, se houver | fundo do `VegaNucleo`, por baixo das partículas em canvas | WebM VP9 + MP4, loop sem emenda de 6–8 s, 1080p (4K opcional), ≤ 5 MB cada, com pôster AVIF/WebP; alfa `yuva420p` se precisar, como a A6 fez |
| **Animatic da abertura** (prévia da coreografia) | Veo/Omni, 4K se der | só para o Gabriel aprovar o ritmo antes de finalizar a `VegaAbertura` em código | nada: referência fora do Git, link no MD |
| **Exploração da máscara:** folha de mascote com 5 vistas e variações de traço (`toolkits/sistema-de-ilustracao/prompts/folha-de-mascote.md`) | Nano Banana Pro, 2K ou 4K, 21:9 | antes de desenhar o SVG | nada: a final é SVG em código |
| **Maquetes das abas** (desktop 1440 e celular 375), com a captura atual e os tokens como referência | Nano Banana Pro, 4K | antes do código das abas | nada: referência fora do Git |
| **Textura fina** para o mapa A2A e os cartões (malha de constelação, grão) | Nano Banana Pro, 4K, padrão repetível | atrás do mapa | WebP pequeno e repetível. Antes de gerar, reaproveite `apps/painel/public/painel/textures/grain*` da A6 |

**Reaproveite também os ícones da A6** nos nós do mapa A2A: `apps/painel/public/painel/icons/{claude-code,antigravity,gpt,cursor,colab,grok-bot,sim-studio}.svg` e os de status (`status-*.svg`). São SVG oficiais do painel.

### Regras
- **O personagem continua vetorial.** Monograma, máscara final, garra, assinatura e estrela são código (SVG ou canvas). Nenhuma peça gerada desenha logo, letra, monograma, máscara final ou texto.
  - Pode mandar o monograma renderizado da geometria oficial como **referência de composição**, com a instrução de não redesenhá-lo.
  - Nada do Street Fighter como referência; nenhuma pessoa ou marca real.
- **Pedido** no formato de `MODELOS_DE_PROMPT.md`, com a paleta em hex: `#000000`, `#B1AAE4`, `#a855f7`, `#c9a38a`, `#F4F3F0`.
- **Uma peça, um descritor** em `assets-src/painel/vega/<peça>.json`, no formato da A6: modelo, data, proporção, tamanho, prompt, evitar, referências, derivados e a nota de SynthID.
- **Originais 4K fora do Git**, em `C:\dev\_painel_assets_originais\vega\` (o mesmo lugar da A6), com o caminho no MD.
- **Peso:** imagem e vídeo de fundo nunca são o LCP do painel. Carregam com a cena, sob demanda. O 4K só desce por `srcset` em tela grande. O vídeo pausa fora da tela e vira pôster com movimento reduzido ou `saveData`.
- **Portão de direção:** mostre ao Gabriel as 3 variações de cada cena e o animatic, e espere o OK antes de fechar a cena em código. É a única parada prevista nesta passada.
- **Falha de ferramenta:** se Veo/Omni (ou o 4K) não estiver disponível na sua instalação, avise na hora, em mensagem própria, e siga com Nano Banana e canvas. O loop vira animação de canvas sobre a imagem 4K.
- **Touch extra:** `assets-src/painel/vega/**` (descritores) e `apps/painel/public/painel/vega/**` (finais, com `README.md`).

### T23 e aceite
- **T23 Geração:** direção de arte por cena (com o OK do Gabriel), céu da constelação, campo de luz (imagem e loop), animatic, exploração da máscara, maquetes das abas e textura. Depois, pós-processo, descritores e ligação nas cenas.
- **B8-21:**
  - cada peça gerada tem descritor em `assets-src/painel/vega/`, original 4K fora do Git com o caminho no MD, e derivados AVIF/WebP com `srcset` até 3840 px (ou WebM/MP4 ≤ 5 MB com pôster);
  - nenhuma peça gerada tem logo, letra ou texto;
  - a direção aprovada pelo Gabriel está registrada no MD;
  - o peso inicial do pacote e o LCP do painel não pioram (medidos antes e depois).
