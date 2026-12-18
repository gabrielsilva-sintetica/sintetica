---
id: estados-e-retorno
titulo: "Estados e retorno (vazio, carregando, sucesso, parcial)"
familia: ux
grupo: retorno
pergunta: "em cada momento, a tela diz a verdade sobre o que está acontecendo e o que a pessoa pode fazer?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, J. Nielsen, Response Times: The 3 Important Limits (1993, atualização 2014) — 2026-10-28"
  - "NN/g, K. Sherwin, Progress Indicators Make a Slow System Less Insufferable (2014-10-26), nngroup.com/articles/progress-indicators — 2026-10-28"
  - "IBM Carbon, Loading pattern (skeleton, carregamento de página, inline, progresso), carbondesignsystem.com/patterns/loading-pattern — 2026-10-28"
  - "Cloudscape (AWS), Empty states (vazio × zero resultados; título e ação sempre), cloudscape.design/patterns/general/empty-states — 2026-10-28"
  - "GOV.UK Design System, Notification banner (sucesso; role=alert; 1 por página), design-system.service.gov.uk/components/notification-banner — 2026-10-28"
  - "doc 18 V21 (toast, vazio, ações em lote), V25 (rastreador de status), V26 (skeleton × spinner × barra) — 2026-10-23"
  - "doc 21 W11 (cegueira à mudança) e W20 (estado pendente e otimista) — 2026-10-23"
  - "doc 28 S03 (vazio, NN/g) e S05 (fadiga de alerta) — 2026-10-23"
  - "doc 31 R16 (spinner com atraso de 300 ms) e R17 (percepção do tempo) — 2026-10-24"
  - "tópico 36 passo 12 (vazio com tipo e ação; Grafana, Cloudscape) e tópico 35 passo 4b (vazio por motivo) — 2026-10-23"
medidas:
  - "resposta > 1 s mostra indicador; > 10 s mostra progresso com quanto falta e forma de interromper | DevTools (Performance, throttling) | NN/g Nielsen e Sherwin"
  - "0 telas com 'sem registros' durante o carregamento ou no lugar de erro | teste com rede lenta e erro forçado | doc 28 S03"
  - "100% dos vazios com título e uma ação (criar ou limpar filtros) | inventário | Cloudscape Empty states"
  - "resultado de ação anunciado (role=status/alert) e visível onde o olho está | leitor de tela + DevTools | GOV.UK, doc 21 W11"
topicos: [35, 36, 24]
docs: [18, 21, 27, 28, 31]
repos: [grafana, novu]
vm: []
ferramentas: []
toolkits: []
starter_kit: [nextjs]
links: [desempenho.md, ux-pesquisa.md]
mcp: [chrome-devtools-mcp]
conceitos: [fluxo-e-tarefa, erro-e-recuperacao, primeiro-uso, busca-e-filtros, carga-cognitiva-e-decisao, animacao-e-transicao, resposta-a-interacao, estabilidade-visual, dados-densos]
tensoes: []
---

# 29 — Estados e retorno

## Em uma frase
Toda ação e toda espera têm resposta: a tela mostra que entendeu, quanto falta, o que deu certo, por que está vazia —
e nunca diz "vazio" quando está carregando nem "carregando" quando deu erro.

## Quando importa e quando não usar
- Importa em listas, painéis, buscas, envios, uploads, importações, ações em segundo plano, qualquer chamada ao servidor.
- Sinais: clique sem resposta; spinner que pisca numa resposta rápida; "sem registros" que vira dados 2 s depois;
  toast no canto que ninguém vê; vazio sem saída; mensagem de sucesso no topo depois de recarregar.
- O **erro** e a recuperação são do [30](30-erro-e-recuperacao.md); o primeiro uso (vazio de quem acabou de chegar) é
  detalhado no [31](31-primeiro-uso.md). A velocidade em si (LCP/INP) é da família qualidade (frente B).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Nielsen 1993/2014] 0,1 s: parece instantâneo, só o resultado basta; 0,1–1 s: nota-se o atraso,
  sem feedback especial; > 1 s: mostrar que está trabalhando; ~10 s: indicador de percentual e forma clara de
  interromper.
- [LIDO 2026-10-28: NN/g, Sherwin 2014-10-26] Indicador para qualquer ação acima de ~1 s; animação em laço (spinner)
  para ~2–10 s; percentual para 10 s ou mais (ou série de itens: "3 de 50"); nunca indicador estático. Estudo citado
  (Nah 2004): com barra contínua, as pessoas esperaram em média ~3× mais que sem indicador.
- [LIDO 2026-10-28: Carbon, Loading] Skeleton na carga inicial de contêineres e tabelas, por "poucos segundos"; não em
  botões, toasts, menus; carregamento de página inteira depois de enviar; inline para um componente; barra de
  progresso quando passa de "um momento ou dois"; carga progressiva em painel de várias fontes. Sem números exatos.
- [LIDO 2026-10-28: Cloudscape, Empty states] Vazio (nada criado) × zero resultados (filtro sem resultado): título
  obrigatório ("Nenhuma distribuição" / "Nenhum resultado"), descrição opcional que explica, ação sempre (criar ×
  "Limpar filtro"), botão secundário; contador sempre mostra o número.
- [LIDO 2026-10-28: GOV.UK, Notification banner] Sucesso confirma o que a pessoa esperava; `role="alert"` quando é o
  resultado do que ela acabou de fazer (foco vai ao banner); some na página seguinte; no máximo 1 banner por página;
  nunca banner e resumo de erro juntos; título "Sucesso" para não depender de cor.
- [LIDO 2026-10-23: doc 18 V26] NN/g: skeleton para página em ~2–10 s; spinner para módulo isolado < 10 s; barra para
  processo ou espera > 10 s.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 28 S03] NN/g: nunca "sem registros" enquanto carrega; o vazio ensina no lugar e tem
  caminho direto.
- [SEM TRANSCRIÇÃO 2026-10-23: doc 21 W11] NN/g: mensagem que aparece no topo depois de recarregar é vítima da cegueira à
  mudança; pôr o novo onde o olho já está; animação curta explica a mudança.
- [LIDO 2026-10-24: doc 31 R16] Spinner com atraso de 300 ms: some do caso rápido e fica só para os lentos (o palestrante
  cita o Spotify) [NÃO CONFIRMADO 2026-10-24: caso do Spotify não verificado]; atualização otimista com volta em caso
  de falha.
- [LIDO 2026-10-24: doc 31 R17] Reconhecer a demora ("está demorando mais que o normal") reduz a percepção negativa.

## Regras de decisão
- **Tempo de resposta** (NN/g Nielsen e Sherwin, [LIDO 2026-10-28]):
  - ≤ 1 s → nenhum indicador de página; só o resultado (ou estado pendente no próprio botão);
  - 1–10 s → indicador: skeleton se é a página/lista inteira, spinner ou inline se é um módulo;
  - ≥ 10 s → barra com percentual ou "3 de 50", e forma de cancelar ou sair e ser avisado.
- **Spinner com atraso** de ~300 ms para não piscar em resposta rápida [LIDO 2026-10-24: doc 31 R16]
  [INFERÊNCIA 2026-10-28: valor do palestrante, não de pesquisa].
- **Vazio ≠ carregando ≠ erro:** 0 vazios exibidos durante a carga ou no lugar de falha (doc 28 S03, NN/g; Primer em
  [30](30-erro-e-recuperacao.md)).
- **Todo vazio tem título e 1 ação** (criar ou "Limpar filtros"); zero resultados diz que é o filtro (Cloudscape Empty
  states, [LIDO 2026-10-28]).
- **Sucesso:** no máximo 1 banner por página, onde o olho está, com título em texto; some na página seguinte (GOV.UK
  Notification banner, [LIDO 2026-10-28]). Fluxo linear termina em página de confirmação, não banner.
- **Toast** só para confirmar mudança fora da vista e reversível; nunca a única forma de saber de um erro (doc 18 V21,
  V28).
- **Otimista** só quando a falha é rara e reversível; falhou → volta ao estado anterior com aviso (doc 31 R16; doc 21
  W20).

## Como vira interface
- Estado pendente: botão com texto "Salvando…" e `aria-busy` no item (doc 21 W20); sem JS, o indicador do navegador
  basta.
- Skeleton: blocos com as dimensões reais do conteúdo (evita salto de layout); `aria-busy="true"` na região.
- Vazio: `<section>` com `<h2>` e um botão/link; o primário do cabeçalho some enquanto o vazio mostra a mesma ação
  (tópico 36 passo 12).
- Sucesso: banner com `role="alert"` (resultado da ação) ou região `role="status"` para atualização sem foco.
- Progresso: `<progress value max>` com texto "32 de 50 importados".

## Tokens e componentes
- Componentes: `EstadoVazio` (variantes: primeiro uso, zero resultados, sem acesso, aguardando), `Skeleton`,
  `IndicadorInline`, `BarraDeProgresso`, `BannerDeSucesso`, `Toast`.
- Tokens de duração (atraso do spinner, tempo do toast) no sistema, não na tela.
- Peças do repositório e para quê: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passo 12 (vazio com tipo,
  status verdadeiro, mesma ação); [tópico 35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) passos 4b e 5
  (vazio por motivo; "Enviando…"); [tópico 24](../../topicos/24-anti-padroes-ux-preloader-cursor-zoom.md) (preloader de
  tempo fixo como anti-padrão); `04_recursos/starter_kit/nextjs` (`loading.tsx`, Server Actions com estado pendente);
  [grafana](https://github.com/grafana/grafana) (no `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina) — vazio com a
  mesma ação do cabeçalho.

## Piso técnico
- Conteúdo visível sem JS; nada de preloader que esconde a página (tópico 24).
- Mudança de estado anunciada: `role="status"` (educado) ou `role="alert"` (resultado/erro) — WCAG 4.1.3.
- Skeleton e transições respeitam `prefers-reduced-motion` (sem brilho animado) — [18](18-animacao-e-transicao.md).
- Skeleton com dimensões fixas para CLS ≤ 0,1.

## Evidência de mercado
- [LIDO 2026-10-28: Carbon, Loading] **IBM Carbon**: quando usar skeleton, carregamento de página, inline, barra e
  carga progressiva.
- [LIDO 2026-10-28: Cloudscape, Empty states] **AWS Cloudscape**: vazio × zero resultados, título e ação obrigatórios,
  contador sempre visível.
- [LIDO 2026-10-28: GOV.UK, Notification banner] **GOV.UK**: 1 banner por página; `role="alert"` para resultado;
  título "Sucesso".
- [OBSERVADO 2026-10-23: tópico 36, passo 12; doc 27] **Grafana, Cloudscape**: no vazio, o primário do cabeçalho some e a
  mesma ação aparece no vazio, com o mesmo rótulo.
- [LIDO 2026-10-28: NN/g, Sherwin 2014] Estudo de Nah (2004): espera tolerada ~3× maior com barra contínua.

## Como medir
1. DevTools/`chrome-devtools-mcp` com rede "Slow 4G" e CPU lenta: anote o tempo de cada ação e o indicador mostrado;
   compare com a tabela das regras.
2. Erro forçado (servidor fora): a tela diz erro, não vazio. Limiar: 0 vazios falsos.
3. Inventário de vazios: título + ação em 100%.
4. Leitor de tela: o resultado da ação é anunciado? Limiar: 100% das ações com retorno.
5. CLS do skeleton ≤ 0,1 (web.dev).

## Treino
1. Desenhe os 4 estados (carregando, vazio, zero resultados, erro) de uma lista; entregue o HTML de cada um.
2. Ponha um spinner com atraso de 300 ms numa ação de 200 ms e numa de 2 s; grave os dois e compare.
3. Troque um toast de sucesso por um banner onde o olho está e teste com 3 pessoas se alguém percebe.

## Tensões e erros comuns
- **Animação × velocidade:** abaixo de 100 ms, animação deixa a interface mais lenta (doc 24 Y17).
- **Otimista × verdade:** mostrar sucesso antes e falhar depois sem aviso destrói a confiança.
- Vários banners e alertas ao mesmo tempo: fadiga (doc 28 S05).
- Preloader de tempo fixo esconde a página e atrasa o LCP (tópico 24).

## Onde aplicar
- **Landing:** formulário com "Enviando…" e confirmação clara.
- **Loja:** "Adicionado à sacola" junto do botão; busca com zero resultados útil.
- **SaaS/painel:** skeleton na carga; vazio por tipo; importação com barra e aviso ao terminar.
- **App:** estado pendente no item; otimista com volta.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [35](../../topicos/35-ux-acoes-formularios-celular-desktop.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [24](../../topicos/24-anti-padroes-ux-preloader-cursor-zoom.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [27](../../../02_estudos/07_rodadas-5-a-8/27_rodada6_repos_links_sites_apps.md) · [28](../../../02_estudos/05_videos-ux/28_rodada6_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [grafana](https://github.com/grafana/grafana) · [novu](https://github.com/novuhq/novu)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [desempenho.md](../../../04_recursos/links/desempenho.md) · [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Primeiro uso](31-primeiro-uso.md) · [Busca e filtros](32-busca-e-filtros.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Animação e transição](18-animacao-e-transicao.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md)
- **Quem aponta para cá:** [Animação e transição](18-animacao-e-transicao.md) · [Dados densos: tabelas, gráficos e painéis](23-dados-densos.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Erro e recuperação](30-erro-e-recuperacao.md) · [Primeiro uso](31-primeiro-uso.md) · [Busca e filtros](32-busca-e-filtros.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Estabilidade visual](36-estabilidade-visual.md)
<!-- ligacoes:fim -->
