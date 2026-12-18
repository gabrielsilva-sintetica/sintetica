---
id: resposta-a-interacao
titulo: "Resposta à interação (INP) e desempenho percebido"
familia: qualidade
grupo: interacao
pergunta: "quando a pessoa toca, a tela responde em menos de 200 ms — e, se não der, ela sabe que algo está acontecendo?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "web.dev, Interaction to Next Paint (2022-05-06, atualizado 2025-09-02), web.dev/articles/inp — 2026-10-28"
  - "web.dev, Optimize INP (2023-05-19, atualizado 2025-09-02), web.dev/articles/optimize-inp — 2026-10-28"
  - "M. Ström-Awn, UI Density (ensaio, sem data; mattstromawn.com/writing/ui-density) — 2026-10-28"
  - "doc 11 §1 e §11 (web-vitals: INP; TBT não é INP) — 2026-10-01"
  - "doc 24 Y16 (DevTools: log de interações, calibração de CPU; texto-base) — 2026-10-23"
  - "doc 31 R10, R16, R17 (padrões que ferem INP; spinner com atraso de 300 ms; limiares 0,1/1/10 s) — 2026-10-24"
  - "tópico 26 (INP em campo, attribution) e tópico 27 (bibliotecas × CSS puro) — 2026-10-01"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, TBT aproximado (soma de tarefas longas − 50 ms) em 14 páginas, 375 px, CPU 4×, mediana de 5 — 2026-10-28"
medidas:
  - "INP p75 ≤ 200 ms (bom); > 500 ms ruim | web-vitals com attribution, CrUX | web.dev/articles/inp"
  - "TBT de laboratório ≤ 200 ms (landing com animação) ou ≤ 100 ms (estática) | Lighthouse | tópico 26"
  - "nenhuma tarefa longa (> 50 ms) no manipulador de clique dos controles principais | DevTools Performance | doc 31 R17"
topicos: [26, 27, 17, 15]
docs: [11, 24, 31, 06]
repos: [web-vitals, lighthouse, preact, htmx]
vm: []
ferramentas: [medir-qualidade-layout.py]
toolkits: [pesquisa-na-vm]
starter_kit: [vanilla]
links: [desempenho.md]
mcp: [chrome-devtools-mcp]
conceitos: [velocidade-de-carga, fronteira-cliente-servidor, melhoria-progressiva, animacao-e-transicao, densidade, estados-e-retorno]
tensoes: [animacao-e-transicao]
---

# 35 — Resposta à interação (INP) e desempenho percebido

## Em uma frase
Cada toque, clique ou tecla tem de virar mudança na tela em até 200 ms; o que demora mais precisa de um sinal
proporcional à espera — e o caminho mais curto para isso é ter menos JS disputando a CPU.

## Quando importa e quando não usar
- Importa em menu, filtro, busca, aba, carrinho, formulário com validação, painel com muitos controles.
- Sinais: menu que abre "depois"; botão que parece não ter sido clicado; digitação que trava; INP ruim no CrUX
  com LCP bom; TBT alto no Lighthouse.
- Não confunda com carga ([34](34-velocidade-de-carga.md)): rolar, passar o mouse e dar zoom **não** entram no INP.
- Não use animação para "esconder" lentidão abaixo de 100 ms: ali ela deixa a interface mais lenta (Ström-Awn).

## O que a evidência diz
- [LIDO 2026-10-28: web.dev, INP] Bom ≤ 200 ms; ruim > 500 ms; p75 das visitas, separado por celular e desktop. Só
  contam clique, toque e tecla; a latência da interação é a do evento mais longo; ignora-se 1 interação a cada 50.
- [LIDO 2026-10-28: web.dev, Optimize INP] Três fases: atraso de entrada, processamento do manipulador, atraso de
  apresentação. Remédios: ceder a vez à thread principal (quebrar o trabalho), não ler layout logo depois de escrever
  estilo, DOM menor, `content-visibility` para o que está fora da tela. A página não fixa número para "tarefa longa".
- [LIDO 2026-10-01: doc 11 §11; tópico 26] Lighthouse não mede INP real; TBT (soma do que passa de 50 ms em cada tarefa
  longa) é o substituto de laboratório. O limite de 50 ms vem do modelo RAIL [LIDO 2026-10-24: doc 31 R17].
- [LIDO 2026-10-28: Ström-Awn, UI Density] Densidade no tempo: < 100 ms parece simultâneo; 100 ms–1 s pede pista visual;
  1–10 s, indicador indeterminado; 10 s–1 min, barra com quanto falta; > 1 min, deixe a pessoa sair e avise ao terminar.
- [LIDO 2026-10-24: doc 31 R16, legenda automática] Spinner com atraso de 300 ms (limpo se a resposta chega antes) tira o
  indicador do caso rápido; atualização otimista fecha o modal na hora e desfaz com aviso se falhar.
- [LIDO 2026-10-24: doc 31 R10, legenda] Padrões que ferem acessibilidade e INP ao mesmo tempo: animação de entrada ao
  rolar, carrossel automático, conteúdo que rola sem parar, abas e sanfonas em `div` com JS imitando `<button>`.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 24 Y16, texto-base] O painel Performance mostra INP local ao vivo e o log de
  interações com o alvo de cada uma; a limitação de CPU não simula a GPU (sombras e filtros pesam mais no celular real).

## Regras de decisão
- **INP p75 ≤ 200 ms; > 500 ms bloqueia a entrega** (web.dev, INP).
- **TBT de laboratório ≤ 100 ms (landing estática) ou ≤ 200 ms (com animação)**, mediana de 5 (tópico 26, doc 11 §C).
- **Manipulador de clique sem tarefa > 50 ms**: se passar, mostre a mudança visual primeiro e faça o resto depois de
  ceder a vez (`await` de um quadro ou `setTimeout`) (web.dev, optimize-inp; doc 31 R17 para os 50 ms).
- **Espera conhecida → sinal proporcional**: < 100 ms nada; 100 ms–1 s mudança de estado no próprio controle; 1–10 s
  indicador indeterminado; > 10 s barra com quanto falta (Ström-Awn, UI Density).
- **Indicador de carregamento só depois de 300 ms** de espera, para o caso rápido não piscar (doc 31 R16).
- **Controle nativo antes de imitação**: `<button>`, `<details>`, `<dialog>`, `popover` — 0 KB de JS de comportamento
  (doc 31 R10; tópico 27).
- **DOM da página < 1.500 nós** como alvo de partida (insight `dom-size` do Lighthouse, tópico 17).

## Como vira interface
- Estado imediato no controle (`aria-pressed`, `aria-expanded`, classe de "carregando") antes do trabalho pesado.
- Listas grandes: paginação no servidor, `content-visibility: auto` com `contain-intrinsic-size` real.
- Filtro e busca: `<form method="get">`, resultado do servidor; no cliente, só realce imediato do controle.
- Atualização otimista com desfazer (ver [38](38-melhoria-progressiva.md): o `<form>` ainda funciona sem JS).

## Tokens e componentes
- Tokens de tempo de retorno: `--retorno-imediato: 0ms`, `--atraso-indicador: 300ms`; duração de transição de estado
  ≤ 200 ms (tópico 15).
- Componentes: `Botao` com estado `pendente`; `Indicador` (indeterminado/determinado) com atraso; listas com
  paginação.
- Peças: [tópico 26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md) (INP com attribution),
  [tópico 27](../../topicos/27-libs-vs-css-puro.md) (o que não precisa de biblioteca),
  `04_recursos/ferramentas/medir-qualidade-layout.py` (TBT aproximado em lote, na VM via `04_recursos/toolkits/pesquisa-na-vm`),
  `04_recursos/starter_kit/vanilla`; referências **não clonadas nesta máquina**: [web-vitals](https://github.com/GoogleChrome/web-vitals)
  (INP em campo), [lighthouse](https://github.com/GoogleChrome/lighthouse) (TBT),
  [preact](https://github.com/preactjs/preact) (4,6 KB no lugar de ≈ 69 KB, doc 11 §9),
  [htmx](https://github.com/bigskysoftware/htmx) (HTML pelo fio, menos estado no cliente).

## Piso técnico
- Todo controle é elemento nativo focável; o retorno visual também é anunciado (`aria-live` só quando necessário).
- Sem JS, o controle ainda funciona (link ou formulário) — o JS só acelera.
- Movimento de retorno respeita `prefers-reduced-motion` ([41](41-preferencias-do-usuario.md)).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] TBT aproximado (tarefas longas até o load + 3 s), 375 px, CPU 4×,
mediana de 5 — relativo entre marcas, não comparável ao CrUX:

| Marca | TBT aprox. | JS transferido |
|---|---|---|
| GOV.UK | 295 ms | 55 KB |
| Shopify | 1.350 ms | 305 KB |
| Vercel | 2.518 ms | 578 KB |
| Linear | 4.815 ms | 1,13 MB |
| Stripe | 8.275 ms | 1,27 MB |
| GitHub | 9.019 ms | 1,95 MB |
| Mercado Livre | 2.831 ms | 660 KB |
| Notion | 4.165 ms | 549 KB |
| Figma | 7.255 ms | 1,03 MB |
| BBC | 8.259 ms | 1,25 MB |
| Nubank | 20.708 ms | 1,38 MB |
| IBM | 43.388 ms | 4,19 MB |

- Leitura: o tempo bloqueado cresce com o JS enviado, mas não só com ele (Nubank: 1,38 MB e 20,7 s de TBT — trabalho
  pesado por KB). GOV.UK, com 55 KB, é a única perto do teto; nenhuma fica ≤ 200 ms nesta CPU limitada, o que mostra
  também o limite do método (CPU da VM não calibrada: use para comparar, não como nota).
- [LIDO 2026-10-28: web.dev, INP e optimize-INP] Google: as três fases e os limiares 200/500 ms.
- [LIDO 2026-10-24: doc 31 R16] Spotify usa o atraso do indicador ao trocar de playlist (relato do palestrante).

## Como medir
1. **Campo:** `onINP` do `web-vitals/attribution` → elemento e fase; p75 por rota. Limiar ≤ 200 ms.
2. **Laboratório:** DevTools → Performance com CPU 4× (ou o preset calibrado de "celular de entrada"), clique nos 5
   controles principais, leia "Interactions"; nenhuma tarefa > 50 ms no manipulador.
3. **TBT:** Lighthouse 5× (mediana) ou `medir-qualidade-layout.py`; limiar pelo orçamento do tópico 26.

## Treino
1. Grave um trace abrindo o menu e o filtro de uma página real; entregue as três fases de cada interação e o que corta.
2. Troque uma sanfona feita em `div` + JS por `<details>`; entregue INP e KB antes × depois.
3. Implemente o indicador com atraso de 300 ms e mostre, com dois casos (200 ms e 2 s), que ele só aparece no lento.

## Tensões e erros comuns
- **Animação × resposta** ([18](18-animacao-e-transicao.md)): transição longa num clique atrasa o "próximo quadro"
  percebido; estado primeiro, enfeite depois.
- Medir INP só no desktop rápido; usar TBT como se fosse INP.
- Biblioteca grande para um efeito pequeno (tópico 27): 45 KB de partículas para 60 pontos.

## Onde aplicar
- **Landing:** quase sem JS; menus em `<details>`, nada a otimizar além disso.
- **Loja:** filtros e "adicionar ao carrinho" com retorno imediato e formulário real por baixo.
- **SaaS/painel:** tabelas e filtros: paginação no servidor, DOM pequeno, atualização otimista.
- **App web:** cache de dados com `staleTime` e dado inicial vindo da lista (doc 31 R16).

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md) · [27](../../topicos/27-libs-vs-css-puro.md) · [17](../../topicos/17-performance-carga-codesplitting.md) · [15](../../topicos/15-reduced-motion.md)
- **Docs:** [11](../../../02_estudos/04_repositorios/11_repos_frontend_leve_performance.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [06](../../../02_estudos/03_sites-e-marcas/06_webstar_runtime_medido.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [web-vitals](https://github.com/GoogleChrome/web-vitals) · [lighthouse](https://github.com/GoogleChrome/lighthouse) · [preact](https://github.com/preactjs/preact) · [htmx](https://github.com/bigskysoftware/htmx)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py)
- **Toolkits:** [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Links:** [desempenho.md](../../../04_recursos/links/desempenho.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Animação e transição](18-animacao-e-transicao.md) · [Densidade de informação](21-densidade.md) · [Estados e retorno](29-estados-e-retorno.md)
- **Em tensão com:** [Animação e transição](18-animacao-e-transicao.md)
- **Quem aponta para cá:** [Animação e transição](18-animacao-e-transicao.md) · [Densidade de informação](21-densidade.md) · [Estados e retorno](29-estados-e-retorno.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Melhoria progressiva](38-melhoria-progressiva.md)
<!-- ligacoes:fim -->
