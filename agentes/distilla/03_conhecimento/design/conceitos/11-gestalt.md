---
id: gestalt
titulo: "Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)"
familia: grafico
grupo: percepcao
pergunta: "o que o cérebro agrupa sozinho?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Proximity and the Gestalt Theory of Visual Relationships (six principles) — 2026-10-24"
  - "NN/g, A. Harley, Proximity Principle in Visual Design (2020-08-02), nngroup.com/articles/gestalt-proximity — 2026-10-27"
  - "NN/g, A. Harley, Similarity Principle in Visual Design (2020-09-06), nngroup.com/articles/gestalt-similarity — 2026-10-27"
  - "NN/g, A. Harley, The Principle of Common Region (2020-07-12), nngroup.com/articles/common-region — 2026-10-27"
  - "NN/g, K. Gordon, 5 Principles of Visual Design in UX (2020-03-01), nngroup.com/articles/principles-visual-design — 2026-10-27"
  - "Atlassian Design, Spacing (base 8 px; faixas por uso), atlassian.design/foundations/spacing — 2026-10-27"
  - "IBM Carbon, Spacing (escala de tokens 2–160 px), carbondesignsystem.com/elements/spacing/overview — 2026-10-27"
  - "GOV.UK Design System, Spacing (escala 0–9, base 5 px), design-system.service.gov.uk/styles/spacing — 2026-10-27"
  - "Apple HIG, Layout (versão JSON), developer.apple.com/design/human-interface-guidelines/layout — 2026-10-27"
  - "WCAG 2.2, 2.5.8 Target Size (Minimum) e 1.4.11 Non-text Contrast, w3.org/WAI/WCAG22/Understanding — 2026-10-27"
  - "medição própria: 04_recursos/ferramentas/medir-espacos-de-formulario.mjs em GOV.UK, Carbon e Atlassian (Chrome local) — 2026-10-27"
  - "repetição na VM do Colab (sessão fe-indice-formato, Playwright/Chromium 153, 04_recursos/toolkits/pesquisa-na-vm/vm_medir.py) — 2026-10-28"
  - "doc 33 (guia de seleção de componentes do Nuxt UI) — 2026-10-24"
  - "tópico 36 passos 7, 12, 13 e 14 (rodadas 5 e 6: comércio e SaaS) — 2026-10-23"
  - "docs 27 e 28 (sites e vídeos de SaaS: vazio, tabela larga, comparação) — 2026-10-23"
medidas:
  - "espaço entre grupos ≥ 2× o espaço dentro do grupo (rótulo→campo vs campo→próximo rótulo) | medir-espacos-de-formulario.mjs ou DevTools (gap/margin computados) | seção Como medir"
  - "espaço dentro de um componente ou cartão ≤ 8 px | DevTools (computed) | Atlassian Spacing"
  - "borda ou fundo que identifica um controle ou grupo ≥ 3:1 contra o vizinho | DevTools ou axe | WCAG 1.4.11"
  - "teste do borrão (8–12 px): os grupos continuam visíveis | print desfocado | seção Como medir"
topicos: [06, 23, 35, 04, 36]
docs: [18, 21, 24, 33, 31, 27, 28]
repos: [aria-practices, conform, tanstack-form, react-spectrum, base-ui]
vm: [nuxt/ui, chakra-ui/chakra-ui]
ferramentas: [auditoria-botoes-campos.py, medir-espacos-de-formulario.mjs]
toolkits: [pesquisa-na-vm]
conceitos: [espaco-negativo, alinhamento, ritmo-e-repeticao, elementos-de-forma, hierarquia, movimento, carga-cognitiva-e-decisao, densidade, formularios, toque-e-modos-de-entrada]
tensoes: []
---

# 11 — Gestalt

## Em uma frase
O cérebro agrupa sozinho o que está perto, o que se parece, o que divide a mesma área, o que segue uma linha e o que
forma uma figura fechada; a interface pode trabalhar a favor disso (de graça) ou contra (e aí precisa de bordas,
rótulos e instruções).

## Quando importa e quando não usar
- Importa em formulário, menu, lista, cartões, grupos de ações e quando "tudo parece solto" ou "tudo parece caixa".
- Se o problema é o que vem primeiro (e não o que vai junto), use [hierarquia](14-hierarquia.md).
- Não use Gestalt para justificar um agrupamento que o conteúdo não tem: primeiro ordene e separe o conteúdo, depois
  desenhe os grupos.

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus §3.3] Teoria dos anos 1920 (Wertheimer, Köhler, Koffka): a mente organiza o que vê. Seis
  princípios: similaridade, continuidade, fechamento, proximidade, figura/fundo, simetria e ordem.
- [LIDO 2026-10-27: NN/g, Harley 2020-08-02] **Proximidade** pesa mais que cor ou forma; o que fica longe é ignorado; o
  layout responsivo pode desfazer grupos. O artigo não dá números de espaço — só "menos espaço dentro, mais entre".
- [LIDO 2026-10-27: NN/g, Harley 2020-09-06] **Similaridade**: o que compartilha um traço visual parece relacionado, mesmo
  longe. Uma cor reservada para o que é clicável; formato constante por tipo de elemento; tamanho igual para conteúdo
  do mesmo tipo. Sem números.
- [LIDO 2026-10-27: NN/g, Harley 2020-07-12] **Região comum** (borda ou fundo) agrupa mais forte que proximidade e
  semelhança; serve quando não há espaço para respiro ou quando o grupo mistura tipos de elemento. Borda "por
  precaução" polui; faixa de cor de largura total pode parecer o fim da página (falso fundo).
- [LIDO 2026-10-27: NN/g, Gordon 2020-03-01] **Fechamento**: o cérebro completa a figura que falta (o pavão implícito no
  logo da NBC).
- [LIDO 2026-10-27: Apple HIG, Layout] Agrupar o que é relacionado por espaço negativo, contêiner ou linha separadora;
  itens alinhados parecem relacionados; recuo indica subordinação.
- [LIDO 2026-10-27: Atlassian, Spacing] Base de 8 px. Espaços de 0–8 px para o que está dentro de um componente (entre
  ícone e texto, entre elementos de um cartão); 12–24 px para componentes maiores; 32–80 px para peças de layout.
- [LIDO 2026-10-27: Carbon, Spacing] Escala de 13 tokens (2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160 px) em
  múltiplos de 2, 4 e 8; passos pequenos para relações de detalhe, grandes para densidade e foco.
- [LIDO 2026-10-27: GOV.UK, Spacing] Escala 0–9 de base 5 px, responsiva (ex.: unidade 6 = 20 px no celular, 30 px acima
  de 640 px). Base diferente de 8 também funciona, desde que seja sistema.
- [MEDIDO 2026-10-27: medir-espacos-de-formulario.mjs] Rótulo→campo × campo→próximo rótulo, em formulários públicos:

| Design system | Dentro do grupo | Entre grupos | Razão |
|---|---|---|---|
| GOV.UK (endereço, 1280 px) | 5 px | 30 px | 6× |
| GOV.UK (endereço, 375 px) | 5 px | 20 px | 4× |
| IBM Carbon (formulário padrão, 375 px) | 8 px | ≥ 36 px (mediana 45) | ≥ 4,5× |
| Atlassian (exemplos de formulário) | 6 px (moda) | 13 px (moda; mediana 17) | ≈ 2,2× (13 ÷ 6 = 2,17) |

## Regras de decisão
Por princípio (limiar, exemplo real, como medir e quando não usar):

| Princípio | Regra com limiar | Exemplo de grande marca | Como medir | Quando não usar |
|---|---|---|---|---|
| Proximidade | espaço entre grupos ≥ 2× o de dentro do grupo (medido: 2,17× a 6× em 3 de 3 design systems, 2026-10-27); dentro de componente ou cartão ≤ 8 px (Atlassian) | GOV.UK: 5 px rótulo→campo, 20–30 px entre campos; Carbon: 8 → 36 px | `medir-espacos-de-formulario.mjs` ou DevTools → Computed (`gap`, `margin`) | painel muito denso, onde o espaço não cabe: use região comum |
| Similaridade | cor de clicável = 1, e 0 elementos não clicáveis com essa cor; a ação primária difere das secundárias em ≥ 1 traço (cor, peso ou forma) (NN/g, Harley 2020-09-06) | Asos: subcategorias arredondadas × filtros retos; Etsy: selos com cor e ícone próprios | DevTools: listar `color` de `a`, `button` e textos; procurar texto não clicável com a cor de link | quando a diferença de função precisa ser maior que um traço: troque o componente |
| Região comum | borda ou fundo que identifica um controle ou grupo ≥ 3:1 contra o vizinho (WCAG 1.4.11); só se o espaço não resolve (NN/g, Harley 2020-07-12) | Slack (macOS): fundo escuro agrupa os controles; Athleta: subcategorias no mesmo contêiner do título | axe ou DevTools (contraste da borda) e o checklist da NN/g: o espaço sozinho resolveria? | quando o espaço já agrupa (Backcountry, filtros encaixotados à toa); faixa de largura total que vira falso fundo |
| Continuidade | comparação lado a lado com ≤ 5 opções e, no celular, 2 por vez; tabela larga com 1ª coluna fixa e a seguinte cortada na borda (tópico 36, passo 14; doc 28 S06–S07, vídeo) [SEM VISUAL 2026-10-28: não confirmado] — não conta para `pronto` | painéis de SaaS (doc 28); a NN/g recomenda texto cortado na dobra como sinal de que há mais | DevTools 375 px: a coluna cortada aparece? `position: sticky` na 1ª coluna | lista curta que cabe inteira: o corte só confunde |
| Fechamento | parte de ícone ou gráfico necessária para entender ≥ 3:1 contra o fundo (WCAG 1.4.11) | logo da NBC (pavão implícito), citado pela NN/g | DevTools ou axe no traço do ícone | ícone que só funciona fechado na cabeça de quem desenhou: teste com 5 segundos |
| Figura/fundo | uma camada de figura por vez sobre o fundo (um `<dialog>` aberto); alvos pequenos lado a lado ≥ 24×24 px ou com espaço para um círculo de 24 px (WCAG 2.5.8) | Nuxt UI e Chakra escolhem Modal, Slideover, Drawer, Popover pela relação figura/fundo (doc 33) | DevTools: tamanho do alvo; abrir dois modais deve ser impossível | dica curta que não pede bloqueio: `popover`/tooltip, não modal |
| Simetria e ordem | ação primária no mesmo lado em 100% das telas; o mais importante perto do topo e do lado inicial (Apple HIG) | Apple HIG (reading order); tópico 36 passo 7 (Uber, Booking, Apple, cartões na mesma ordem) | inventário das telas: lado da primária | composição editorial que pede tensão ([13](13-equilibrio.md)) |

Outras regras:
- Agrupe primeiro por proximidade (espaço), depois por similaridade (token), e só por último por região comum (borda
  ou fundo) (NN/g, Harley 2020-07-12: borda só se o espaço não basta).
- Escolha única entre 2–4 opções que pedem explicação → cartões de `radio` num `fieldset`, destacados com
  `:has(:checked)` (tópico 36, passo 7: Uber, Booking, Apple).
- Formulário longo → grupos curtos com título: a NN/g ilustra 12 campos em 3 grupos de 4 como mais fácil que 1 bloco
  (Harley 2020-08-02; exemplo ilustrativo, não medido).
- [INFERÊNCIA 2026-10-27] A regra "entre ≥ 2× dentro" é prática (orquestrador) e não está nas fontes; aqui ela se apoia
  na medição de 3 design systems, não numa norma.

## Como vira interface
| Princípio | Onde aparece na interface | Implementação |
|---|---|---|
| proximidade | rótulo colado ao **seu** campo, longe do campo anterior; título perto do conteúdo que abre | `gap` pequeno dentro do grupo (token de 4–8 px), grande entre grupos (≥ 2×); `fieldset` |
| similaridade | todos os links com o mesmo tratamento; ações do mesmo nível com a mesma variante | tokens e variantes de componente; cor de link só em link |
| região comum | cartão, painel lateral, cabeçalho e rodapé fixos | `background` ou `border` com token semântico de contraste ≥ 3:1 |
| continuidade | linha do tempo, passos de um assistente, carrossel que "vaza" um cartão, tabela com coluna cortada | `Stepper`, `scroll-snap`, cartão parcial visível, `position: sticky` |
| fechamento | ícones com traço aberto, logotipos, indicador de progresso circular | SVG |
| figura/fundo | modal sobre fundo escurecido; menu sobre a página | `<dialog>` + `::backdrop`, `popover` |
| simetria/ordem | grade estável, ordem previsível de ações (primária sempre no mesmo lado) | grid, convenção de layout |

## Tokens e componentes
- Escalas de espaço de grandes marcas para copiar o **padrão** (não os valores): Atlassian (base 8, `space.050`–
  `space.1000`), Carbon (`$spacing-01`–`$spacing-13`), GOV.UK (unidades 0–9, responsivas). Token pequeno = dentro do
  grupo; token grande = entre grupos.
- Seleção de componente pelo agrupamento que se quer: o guia do Nuxt UI escolhe entre `Modal` (bloqueia, foco),
  `Slideover` (painel lateral, menos interrupção), `Drawer` (folha de baixo no celular), `Popover` (preso ao gatilho,
  sem fundo) e `Tooltip` (só dica) [LIDO 2026-10-24: doc 33].
- Peças do repositório e para quê: medir o agrupamento de um formulário real (`04_recursos/ferramentas/medir-espacos-de-formulario.mjs`);
  formulários ([tópico 23](../../topicos/23-formularios-e-upload.md), [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md);
  `05_terceiros/repos_ref/conform`, `05_terceiros/repos_ref/tanstack-form`); navegação e menu ([tópico 06](../../topicos/06-nav-header-menu-mobile.md));
  teclado e foco para cada relação figura/fundo (`05_terceiros/repos_ref/aria-practices`, `05_terceiros/repos_ref/react-spectrum`, `05_terceiros/repos_ref/base-ui`);
  vídeos de UX sobre agrupamento e formulários (docs 18, 21 e 24; só apontador — nenhuma regra deste conceito se apoia
  em exemplo visual deles; [SEM VISUAL 2026-10-28: não confirmado]).

## Piso técnico
- Grupo visual = grupo semântico: `fieldset` + `legend`, `role="group"`, listas como `ul`.
- Borda ou fundo que identifica um controle: ≥ 3:1 (WCAG 1.4.11); alvo pequeno agrupado: ≥ 24×24 px ou espaçamento
  equivalente (WCAG 2.5.8, nível AA).
- `<dialog>` nativo e `popover` gerenciam foco e fundo sem biblioteca; funcionam com CSP estrita.
- O agrupamento não pode depender só de cor.

## Evidência de mercado
[MEDIDO 2026-10-27: medir-espacos-de-formulario.mjs] GOV.UK, IBM Carbon e Atlassian: entre grupos ≥ 2,1× (2,17× na Atlassian) dentro do
grupo (tabela acima). [MEDIDO 2026-10-28: VM do Colab, vm_medir.py] Repetido na VM com os **mesmos valores** nas 6
medições (3 sites × 2 larguras); a Carbon a 1280 px também deu 8 px dentro e ≥ 36 px entre.

[LIDO 2026-10-27: NN/g, Harley 2020] Casos citados pela NN/g:
- **Wellington City Council**: busca na mesma linha da navegação, separada por espaço extra (proximidade bem usada).
- **California EDD** (anti-exemplo): botão "Add" junto de "Next", "Save as Draft" e "Cancel" — difícil de achar.
- **Kayak** (anti-exemplo): "Skip" longe dos botões de entrar; parece obrigatório entrar.
- **Synchrony Bank** (anti-exemplo): Submit, Cancel e Add Attachment da mesma cor — a primária some.
- **Food Network**: cartões resolveram de quem era cada nota e autor (região comum).

[MEDIDO 2026-10-24: doc 29]
- **Serpentine** e **MASP** marcam cada cartão (ou cada rede social) como h1: a similaridade visual existe, mas a
  estrutura diz "6 assuntos principais" — o agrupamento visual e o semântico divergem.
- **A24**: 22 `<header>` (um por cartão) — agrupamento explícito na marcação.

Grandes marcas e bibliotecas:
- [OBSERVADO 2026-10-23: tópico 36, passo 7] **Uber, Booking, Apple**: escolha única em cartões (`fieldset` + `radio`),
  com nome, para quem é e o que inclui; a Apple põe a etapa como pergunta.
- [OBSERVADO 2026-10-23: tópico 36, passo 12; doc 27] **Grafana, Cloudscape**: no estado vazio, o primário do cabeçalho
  some e a mesma ação aparece no vazio, com o mesmo rótulo.
- [OBSERVADO 2026-10-23: tópico 36, passo 13] **Figma, Slack, Webflow** (anti-exemplo): botões iguais repetidos com o
  mesmo nome acessível ("Select plan" 3×, "COMEÇAR" 4×, "Open Dialog" 6×).
- [LIDO 2026-10-24: doc 33] **Nuxt UI** (`component-selection`) e **Chakra** (`component-decision-tree`): a escolha entre
  Modal, Slideover, Drawer, Popover e Tooltip é uma escolha de relação figura/fundo.
- [NÃO CONFIRMADO 2026-10-27] Material 3 (grade de 4 dp) e Polaris (base 4 px): as páginas não abriram como texto nesta
  data (Material 3 sem corpo; Polaris redireciona e a nova URL falhou). Não citar números deles até ler.

## Como medir
- Proximidade: `node --experimental-websocket 04_recursos/ferramentas/medir-espacos-de-formulario.mjs <url> 375` e `1280`; razão
  entre/dentro ≥ 2. À mão: DevTools → Computed → `gap`/`margin` do rótulo e do grupo.
- Similaridade: DevTools → listar a cor de `a` e `button`; nenhum texto não clicável com a cor de link.
- Região comum e fechamento: contraste da borda ou do traço ≥ 3:1 (axe, DevTools).
- Teste do borrão: desfoque o print (8–12 px). Os grupos ainda aparecem? Se não, o agrupamento dependia de texto.

## Treino
1. Rode o medidor num formulário do seu projeto e num do GOV.UK; ajuste só os espaços até a razão passar de 2.
2. Pegue um formulário com espaçamento uniforme e reorganize só os espaços (sem bordas) para formar grupos.
3. Num painel com cartões, tire as bordas; volte só as que o checklist da NN/g justificar.

## Tensões e erros comuns
- Borda em tudo para "agrupar": é usar plano onde bastava proximidade (NN/g: Backcountry).
- Ações destrutivas perto da ação principal: proximidade sugere parentesco que não existe.
- Proximidade × alvo de toque: ícones colados num grupo podem ficar abaixo de 24×24 px; o grupo precisa caber no alvo.
- Responsivo desfaz grupos: o que estava lado a lado no desktop fica longe no celular (NN/g: Transport for London).

## Onde aplicar
- **Painel ou área logada:** formulários com rótulo colado ao campo e grupos separados por ≥ 2× o espaço interno;
  painel lateral para detalhe sem perder a lista.
- **Loja:** opções de variante (tamanho, cor) visíveis e agrupadas; selos com cor e ícone próprios.
- **App:** folha de baixo (`Drawer`) para ações de contexto no celular; alvos de 24 px no mínimo.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [06](../../topicos/06-nav-header-menu-mobile.md) · [23](../../topicos/23-formularios-e-upload.md) · [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [04](../../topicos/04-layout-container-grid-espacamento.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [27](../../../02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md) · [28](../../../02_estudos/05_videos-ux/28_rodada6_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [aria-practices](https://github.com/w3c/aria-practices) · [conform](https://github.com/edmundhung/conform) · [tanstack-form](https://github.com/TanStack/form) · [react-spectrum](https://github.com/adobe/react-spectrum) · [base-ui](https://github.com/mui/base-ui)
- **Estudados na VM:** [nuxt/ui](https://github.com/nuxt/ui) · [chakra-ui/chakra-ui](https://github.com/chakra-ui/chakra-ui)
- **Ferramentas:** [auditoria-botoes-campos.py](../../../04_recursos/ferramentas/auditoria-botoes-campos.py) · [medir-espacos-de-formulario.mjs](../../../04_recursos/ferramentas/medir-espacos-de-formulario.mjs)
- **Toolkits:** [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Vizinhos:** [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Alinhamento](06-alinhamento.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Hierarquia](14-hierarquia.md) · [Movimento](09-movimento.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Densidade de informação](21-densidade.md) · [Formulários](28-formularios.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md)
- **Quem aponta para cá:** [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Espaço negativo e figura/fundo](03-espaco-negativo.md) · [Alinhamento](06-alinhamento.md) · [Movimento](09-movimento.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Hierarquia](14-hierarquia.md) · [Densidade de informação](21-densidade.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Formulários](28-formularios.md) · [Toque e modos de entrada](33-toque-e-modos-de-entrada.md)
<!-- ligacoes:fim -->
