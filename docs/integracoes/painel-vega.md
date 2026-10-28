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

Prioridade visual: nascendo > erro > esperando você > concluído > roteando > pensando > repouso. Transição descendente aguarda permanência mínima de 0,7 s.

## 3. Como cada tela adota (depois do merge B)
- **Layout do painel (`apps/painel/app/(painel)/layout.tsx`)**:
  - Envolver com `<VegaProvider>`
  - Incluir `<VegaAbertura />` no topo do layout (executa 1x por sessão via `sessionStorage`, sem bloquear renderização nem preloader)
  - Acionar `useVegaFavicon(vega.estado)` e `useVegaTitle(vega.pendencias)`
- **Navegação lateral (`apps/painel/lib/nav.ts`)**:
  - Adicionar a rota do Vega à lista de navegação:
    `{ href: '/vega', title: 'Vega', icon: VegaIcon, badge: vega.pendencias > 0 ? String(vega.pendencias) : undefined }`
- **Cabeçalho**:
  - `<VegaAvatar tamanho={32} />` e `<VegaFala />`
- **Chat (`apps/painel/app/(painel)/chat`)**:
  - Estado de carregamento: usar `<VegaCarregando />` no lugar de spinners genéricos
  - Coluna de ferramentas: `<VegaRouting ferramenta={vega.ferramenta} />`
- **Tarefas e execuções**:
  - `<VegaSequencia />`, `<VegaRodada tentativa={...} />` e `<VegaGarraCaida />` em falhas recuperáveis
- **Custos**:
  - `<VegaLifeBar valor={custo} teto={teto} rotulo="Computação" formatar={moeda} />`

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
