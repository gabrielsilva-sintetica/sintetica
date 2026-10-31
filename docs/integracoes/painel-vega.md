# Integração — o Vega nas telas (`@painel/vega`)

O pacote `packages/vega` é o personagem do agente (contrato 10 revisado). A B8-2 eleva o Vega ao nível visual do site da Sintetica: o monograma oficial (A+T+i) como rosto principal, a máscara minimalista em traço próprio, abertura coreografada com o Corte, mapa vivo do ecossistema A2A, núcleo hero em Canvas 2D e abas semânticas na página `/vega`.

## 1. O que o pacote exporta
| Exportação | Para quê |
|---|---|
| `VegaProvider`, `useVega()` | O Vega vivo da tela: `estado`, `modo`, `ferramenta`, `fala`, `mascarado`, `brincadeira`, `som`, `sequencia`, `garraCaida`, `pendencias`, `reduzido` e as ações `reagir(evento)`, `sinalizar`, `limpar`, `definirPendencias`, `golpe`, `pegarGarra`, `definirMascara`, `definirSom`, `comemorarOnda`, `dispararSegredo`, `falar` |
| `VegaMarca` | O monograma oficial vivo (A+T+i, da geometria do `Emblem.tsx` da Sintetica, com 5 portas de saída, espessura óptica e poses `k0` → `k1` → `k2`). Substituted a estrela como rosto |
| `VegaMarcaCanvas` | Versão em Canvas 2D de alta performance da mesma geometria oficial, com loop pausável e respeito a `prefers-reduced-motion` |
| `VegaMascara`, `VegaLockup`, `VegaCarregando` | A máscara minimalista em 4 traços (branca com corte lilás), o lockup "máscara + VEGA" e o estado de carregamento do chat acessível com `sr-only` ("Vega pensando…") |
| `VegaAbertura` | Coreografia da abertura do painel: o Corte, revelação da máscara/nome, animação do monograma e constelação A2A (≤ 2,2s, pulável por tecla/clique/Esc, 1x por sessão via `sessionStorage`) |
| `VegaNucleo` | Cena central do hero: Canvas 2D de luz generativa com partículas reativas ao estado, anéis de órbita do A2A, monograma central e terminal em JetBrains Mono |
| `VegaMapaA2A` | Diagrama SVG dos trilhos de dados entre Vega e ferramentas (Claude, Antigravity, Grok, Cursor, Colab, API, Supabase, GitHub, Drive), pulsos no sentido real do fluxo, gaveta de detalhes e modo lista vertical acessível no celular |
| `VegaGlyph` | Alias de compatibilidade para `VegaMarca` (mantém retrocompatibilidade) |
| `VegaEstrela` | A estrela secundária, reservada exclusivamente para o marcador da constelação de Lira na aba Voz e na Abertura |
| `VegaAoVivo`, `VegaAvatar` | Monograma interativo e botão com menu suspenso de ações rápidas |
| `VegaWordmark` | A assinatura oficial V≡GΛ |
| `VegaRouting` | Conexão animada até a ferramenta (`tool` do contrato 02) |
| `VegaFala` | A fala contextual do momento |
| `VegaGarraCaida` | Alerta de erro recuperável ("Pegar a garra" / com máscara: "Tentar de novo") |
| `VegaGrade` | Visual de fila vazia com as barras escalando a grade |
| `VegaLifeBar` | Barra de vida em 3 segmentos (custo contra teto) |
| `VegaSequencia`, `VegaRodada` | Indicadores de sequência de sucesso e tentativas |
| `VegaGolpe`, `VegaCenaOnda` | Efeitos de conclusão e comemoração de onda |
| `useVegaFavicon(estado)`, `useVegaTitle(pendencias)` | Favicon desenhado para 16 e 32 px nos 8 estados e título dinâmico "Vega · <aba>" ou "(n) Vega espera você · …" |
| `reacaoDoEvento`, `tabelaDeReacoes`, `eventoDoStream` | Lógica pura testada dos 17 eventos do contrato 02 |
| `@painel/vega/som`, `@painel/vega/segredos` | Carregam sob demanda; o provedor já cuida disso |

## 2. Evento → reação (contrato 02 → contrato 10)
| Evento | Reação | Camada Ativa |
|---|---|---|
| `run_started` | pensando | scout |
| `progress · working` | pensando | worker |
| `progress · waiting` | esperando você | manager |
| `progress · blocked` | esperando você | manager |
| `progress · idle` | repouso | nenhuma |
| `progress · limit_reached` | erro · a garra cai | nenhuma |
| `progress · error` | erro · a garra cai | nenhuma |
| `run_ended` | concluído · golpe da garra | todas |
| `error` | erro · a garra cai | nenhuma |
| `blocked` | esperando você | manager |
| `account_limit_reached` | erro · a garra cai | nenhuma |
| `account_switched` | pensando · pega a garra de volta | worker |
| `commit_made` | concluído (sem golpe) | worker |
| `packet_claimed` | roteando · ramo até a ferramenta | worker |
| `packet_completed` | concluído · golpe da garra | todas |
| `cursor_run` | roteando · ramo até Cursor Cloud | worker |
| `colab_job` | roteando · ramo até Colab | worker |
| qualquer tipo com `severity: critical` | erro · máscara automática, sem brincadeira | nenhuma |

Prioridade visual: nascendo > erro > ouvindo (o microfone aberto, D2) > esperando você > concluído > roteando > pensando > repouso. Transição descendente aguarda permanência mínima de 0,7 s.

## 3. Como cada tela adota (feito no merge da B8, B11 e B12, sobre a versão publicada)
- **Layout do painel (`apps/painel/app/(painel)/layout.tsx`):** `<VegaProvider>` em volta do `AppShell`; `VegaNoPainel` (`app/(painel)/VegaNoPainel.tsx`) liga o Vega ao SSE real (`useLiveStream`, desligado no modo demonstração, como o resto do layout), põe o estado no ícone da aba (`useVegaFavicon`) e o prefixo "(n) Vega espera você" no título da tela (`tituloComPendencias`). Na rota `/vega` ele fica quieto: a página tem o próprio Vega.
- **Eventos reais:** `apps/painel/lib/vega-ao-vivo.ts` converte o evento do SSE (categoria `event`, com `type`, `severity`, `summary` e `data` do contrato 02) para o `EventoVivo` da tabela de reações. A página `/vega` também reage ao fluxo real; o simulador continua, rotulado como demonstração.
- **Navegação (`packages/ui/src/lib/nav.ts`, fonte única):** item "Vega" (`/vega`, ícone `sparkles`) e atalho `g v`, na barra lateral, na gaveta do celular e na paleta (Ctrl/⌘+K).
- **Cabeçalho:** `<VegaFala />` e `<VegaAvatar tamanho={32} />` pela nova propriedade `cabecalhoExtra` do `AppShell` (fora da `/vega`).
- **Chat:** o estado "gerando resposta" (`ChatLoadingState`) mostra o rosto do Vega pensando (`VegaMarca`, decorativa: o contêiner já é o `status` com rótulo).
- **Custos:** `<VegaLifeBar>` configurável pelo Gabriel no cartão "Barra de vida do custo" (`features/custos/BarraDeVidaDoCusto.tsx`): liga ou desliga, limite em US$ por dia ou para o período mostrado, e a partir de quando aparece (sempre, 50%, 80% ou 100% do limite). Preferência gravada neste navegador.
- **Ficaram como decisão, não como pendência:** a abertura (`VegaAbertura`) só na `/vega` (no layout ela cobriria a primeira tela de operação de cada sessão); tarefas e execuções sem a garra caída, porque essas telas não têm um estado de falha recuperável com "pegar a garra".

## 4. Ativos e Ambientação (Adendo B8-21)
- **Originais fora do Git**: Preservados em `C:\dev\_painel_assets_originais\vega\` (`vega-ceu-constelacao-16x9.jpg`, `vega-campo-luz-nucleo.jpg`, etc.).
- **Derivados leves versionados**: `apps/painel/public/painel/vega/` contém versões em AVIF e WebP otimizadas com `srcset` para telas 1280, 1920, 2560 e 3840 px (abaixo de 300 KB em 1920px).
- **Descritores**: Em `assets-src/painel/vega/` (`ceu-constelacao.json`, `campo-luz-nucleo.json`, etc.).
- **Sem poluição de bundle**: O pacote `@painel/vega` não contém arquivos binários de mídia, apenas código TSX/CSS. As imagens de fundo são consumidas pela aplicação via URLs públicas e tags `<picture>` com `loading="lazy"`.

## 5. Testes e Evidências
- **Unitários**: `npm test -w packages/vega` (60 testes verdes em ~180 ms).
- **Typecheck**: `npm run typecheck` (0 erros nos 5 workspaces).
- **E2E e Acessibilidade**: `npx playwright test -c packages/vega/playwright.config.ts` (18 testes verdes cobrindo abas, URL, teclado, montagem preguiçosa, axe sem violações e gravação de vídeo).
- **Capturas**: `docs/diario/execucoes/capturas/B8-vega-*` e vídeo `B8-vega-video.webm`.
