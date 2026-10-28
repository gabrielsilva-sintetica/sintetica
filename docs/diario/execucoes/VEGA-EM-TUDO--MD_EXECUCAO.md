# Vega e identidade visual em TODAS as telas do painel — MD de execução

```
RETOMADA (2026-10-28, chat "Painel | Vega em todas as telas", aberto pelo "Painel A2A | Controle"; sucede o local_61fddb63)
Branch: feat/painel-vega-em-tudo        Worktree: C:\dev\Sintetica-wt\painel-vega-em-tudo
Base: e40f995 (já tem 980270e, 84cbe64, e40f995 da main). Falta só o f90ee10 (docs) da origin/main.
Ato 1 (feito): git diff comparado com a §4. Tudo o que a tabela da §4 lista está no disco, e nada além dela
       (33 arquivos, +1460/-376). FundoDoNucleo.tsx e NucleoDaHome.tsx já não existem em components/vega/.
       Commit de checkpoint com push desta branch.
Próximo ato: cherry-pick 170ec38 (seções) → §5 → §6 → §7 testes → merge origin/main → merge na main → deploy → capturas.
Agente: Claude Code, sem subagentes.
```

## 1. Por que existe
O Gabriel entrou no painel publicado e viu o mesmo layout de antes, o Vega escondido no fim do menu e nada do que foi criado aplicado nas telas.

**Diagnóstico conferido:**
- o Vega ficou só na rota `/vega`;
- os componentes do kit só existiam na vitrine `/_kit` (404 em produção);
- os ativos do A6 nunca foram usados: núcleo animado do agente, 18 ícones, ilustrações, texturas;
- **Colab, Conexões, Continuidade e Custos usavam classes do Tailwind sem o Tailwind instalado**;
- o `SplitText` não animava (keyframe inexistente);
- o `Counter` lia "8.18" como 818.

## 2. Regras do Gabriel (valem para quem continuar)
- Aplicar a identidade visual em **tudo**. Componente criado tem de estar **usado numa tela** e conferido com captura.
- Não dizer que executou, poliu, publicou ou que o backend está pronto sem ter feito. Polimento é mudar posição e elementos.
- **Nunca criar regra de segurança.**
- Não parar por permissão óbvia.
- A senha do painel publicado o agente não digita: o Gabriel entra no navegador do app (a sessão dele já está salva lá).
- Subagentes só com ordem expressa. Nesta execução ele **não** autorizou.

## 3. Divisão combinada com as outras sessões (respeitar)
| Sessão | Onde | Dona de |
|---|---|---|
| **Esta** ("Geradores GPT no fluxo de componentes") | este worktree | base `packages/ui` (globals.css, PageHeader, StatTile, Card, Button, Badge, Tabs, DataTable, FilterBar, Input, EmptyState, ErrorState, Skeleton, Dialog, Sheet, Toast, Tooltip, LiveFeed, ConfirmCard, KanbanColumn, Counter, SplitText, AgentOrbit, visual do AppShell); telas Agentes, Execuções, Tarefas, Projetos, Colab, Conexões, Continuidade e Custos; `error.tsx`, `not-found.tsx` e `loading.tsx`; no chat só o `AgentActivityPanel` e o `useVegaDoChat` |
| "Agente A2A: nome e identidade visual" (local_5520dc84) | `main` | `features/vega/*`, `app/layout.tsx`, login, home (`app/(painel)/page.tsx`), resto do chat (EmptyChatState, ChatMessageItem, ChatLoadingState, ChatLayout, ChatThreadList, ChatComposer). MD dela: `docs/diario/execucoes/remodelagem-visual-painel--MD_EXECUCAO.md` |
| "CRM e página de clientes com VEGA" (local_70e41fce) | worktree `clientes-crm` | `nav.ts`, `CommandPalette`, estrutura do menu no AppShell (seções), `shell/SectionTabs.tsx`, clientes. Commit **170ec38** na `origin/feat/painel-clientes-crm`, ainda fora da main |

- **Numeração dos rótulos (combinada):** 01 Comando · 02 Vega · 03 Conversa · 04 Carteira · 05 CRM · 06 Projetos · 07 Tarefas · 08 Execuções · 09 Continuidade · 10 Agentes · 11 Colab · 12 Conexões · 13 Custos. Já aplicada nas minhas telas.
- **Conflito previsto no `AppShell.tsx`:** ao juntar o 170ec38 (do CRM), ficar com a estrutura de seções dele e com as minhas classes e props visuais (`s-nav-item`, `s-topbar`, `s-conteudo`, `marca`, `iconeDoVega`, Vega no meio da barra do celular).
- **Antes de publicar, sempre juntar a `origin/main`.** Senão a publicação desfaz a home e o login da outra sessão.

## 4. O que está feito no worktree (sem commit; typecheck dos 5 workspaces limpo)
| Arquivo | O que mudou | Conferido? |
|---|---|---|
| `packages/ui/src/styles/globals.css` | bloco "ACABAMENTO VEGA" no fim, na linguagem do site:<br>• topo de vidro;<br>• menu em mono maiúsculo, com barra de luz no item ativo;<br>• Vega elevado no meio da barra do celular;<br>• entrada em cascata (`.s-conteudo > * > *`);<br>• cartões de vidro com filete de luz e brilho no hover;<br>• `StatTile` com rótulo mono;<br>• cabeçalho `.eyebrow`, título display maiúsculo 800 e `.lead`;<br>• selos como `.chip`;<br>• botão primário como `.magnetic-btn`;<br>• esqueleto lilás | sim (Agentes, Execuções) |
| `packages/ui/.../shell/AppShell.tsx` | props `marca` e `iconeDoVega`; barra lateral em gradiente; classes `s-nav-item` / `s-topbar` / `s-conteudo`; selo "agente" no Vega; barra do celular **Comando, Chat, Vega (meio), Tarefas, Mais** | barra lateral sim; celular **não** |
| `packages/ui/.../primitives/PageHeader.tsx` | `eyebrow`, `SplitText` no título, classes no lugar do estilo em linha | sim |
| `packages/ui/.../primitives/StatTile.tsx` | `Counter` no valor, rótulo mono, área do sparkline preenchida | indireto (home é da outra sessão) |
| `packages/ui/.../canvas/Counter.tsx` | reescrito: pt-BR com vírgula, ponto como decimal, conta só na 1ª entrada, sem APIs (jsdom) mostra o valor | sim (Agentes: 2 / 6 / 0) |
| `packages/ui/.../canvas/SplitText.tsx` | `sr-only` fora do `aria-hidden` (o keyframe `s-fade-in` agora existe no globals) | sim |
| `packages/ui/.../canvas/AgentOrbit.tsx` | órbita em elipse (prop `tamanho`), nomes cortados com reticências, anéis respirando em vez de girar | sim |
| `packages/ui/src/lib/nav.ts` | **revertido** (é do CRM) | — |
| `apps/painel/package.json` + lock | `tailwindcss` e `@tailwindcss/postcss` 4.3.3 | — |
| `apps/painel/postcss.config.mjs`, `app/utilitarios.css` (novos) | Tailwind só com tema e utilitários, camada `theme` antes de `tokens`; importado no `app/layout.tsx` antes do globals | sim (Custos ganhou layout) |
| `apps/painel/app/(painel)/ambiente.css` (novo) | fundo fixo de todas as telas: brilho no alto, grade e luzes | sim |
| `apps/painel/app/(painel)/layout.tsx` | `MarcaViva` (monograma no estado do Vega) na barra lateral e na barra do celular | barra lateral sim |
| `apps/painel/components/vega/` (novo) | `IconeDoAgente.tsx`, `VazioDesenhado.tsx`, `PalcoDoAgente.tsx`, `useVegaDoChat.ts`, `vega-no-painel.module.css` (todos usados, ver abaixo) | parcial |
| **Agentes** (`app/(painel)/agentes/page.tsx`, `features/agentes/AgentManager.tsx`, `AgentCard.tsx`, `agentes.module.css` novo) | `PageHeader` "10 / Agentes"; **topo novo**: órbita do A2A (`AgentOrbit`) com o `VegaMarca` no centro e os agentes reais em volta, números grandes (executando / conectados / fora do ar com `Counter`) e o rodízio de contas ao lado; cartões com `IconeDoAgente`; vazio e erro com `VazioDesenhado` | **sim, captura** |
| **Execuções** (`page.tsx`, `ExecutionManager.tsx`, `LiveEventStream.tsx`, `useRunsAndEvents.ts`) | `PageHeader` "08 / Execuções"; **letreiro** (`Marquee`) com os últimos eventos; `LiveBadge` com o estado real do fluxo (o hook agora devolve `statusDoFluxo`); `IconeDoAgente` em cada evento; `VazioDesenhado` | **sim, captura** |
| **Conexões** (`ConnectionsDashboard.tsx`, `mapa.ts` novo) | `PageHeader` "12 / Conexões"; **mapa vivo do A2A** (`VegaMapaA2A`, dynamic) com os nós acesos pelo estado real de cada conexão (`nosDasConexoes`, sem dado de exemplo); textura de constelação; ícones de ferramenta nos cartões; `VazioDesenhado` | **problema aberto, ver §5** |
| **Projetos** (`page.tsx`, `ProjectList.tsx`) | `PageHeader` "06 / Projetos"; `VazioDesenhado` em erro, vazio e filtro | não |
| **Tarefas** (`page.tsx`, `TaskManager.tsx`, `KanbanBoard.tsx`) | `PageHeader` "07 / Tarefas"; fila vazia com `VegaGrade`; `VazioDesenhado` em erro e filtro; ilustração nas colunas vazias do kanban | não |
| **Colab, Continuidade, Custos** | `PageHeader` "11 / Colab", "09 / Continuidade", "13 / Custos" no lugar do `h1` | Custos com layout sim; cabeçalho novo não |
| **Chat** (`AgentActivityPanel.tsx`, `ChatReal.tsx`, `ChatDemo.tsx`) | `PalcoDoAgente` no topo do painel de atividade (agent-core do A6 + monograma + "Vega roteando para X"); título "Trabalho do Vega"; `useVegaDoChat` no real e na demonstração; `RoutingGraph` e `agent-layer-indicator` mantidos (o e2e confere) | **problema aberto, ver §5** |
| **`loading.tsx`, `error.tsx`, `not-found.tsx`** | carregando com `VegaCarregando`; erro com o monograma em modo garra e `VegaGarraCaida` (pegar a garra = `reset`); 404 com `VegaMascara` e "Voltar ao Comando" | não |

## 5. PROBLEMAS ABERTOS (ver antes de publicar)
1. **Conexões (`/conexoes?demo=1`, porta 3130):**
   - Depois de 10 s, a tela ainda aparecia esmaecida, com um círculo no lugar do título.
   - Hipóteses:
     - (a) a animação de entrada ainda correndo, porque o dev compila tarde (em Execuções a 2ª captura saiu certa);
     - (b) o `VegaMapaA2A` ou o `useAgora` travando;
     - (c) a 3ª coisa do cabeçalho.
   - Fazer: recarregar, esperar e capturar; ler o console (`read_console_messages`). Se for (b), testar sem o `MapaDasConexoes`.
2. **Chat (`/chat?demo=1`):**
   - A captura mostrou a tela quebrada: topo sumido, faixa de demonstração por cima do cabeçalho do chat, área central preta.
   - Suspeitas:
     - o `ChatLayout` usa `margin: calc(-1 * var(--pad-xl))` e `height: calc(100vh - 64px)`, e o `ambiente.css` pôs `position: relative; isolation: isolate` no `main.s-conteudo`;
     - a entrada em cascata (`.s-conteudo > * > *` com `transform`) pode estar mexendo no chat;
     - pode ser também o dev ainda compilando.
   - Fazer: capturar de novo; se continuar quebrado, excluir o chat da cascata (`.s-conteudo > [data-testid=chat-page-root]`) ou tirar o `isolation` e conferir.
   - O chat também é da outra sessão (ChatLayout): avisar a ela o que achar.
3. A barra do celular (Vega no meio) não foi conferida em 375×812.

## 6. Falta fazer (depois da §5)
1. **Componentes do kit ainda sem uso em tela** (o Gabriel exige tudo aplicado):
   - `DotField` (sugestão: fundo do `loading.tsx`);
   - `LatticeCanvas` (fundo do 404);
   - `SynthesisCanvas` (fundo do `error.tsx`);
   - `DataTable` (tabelas de Custos e de Colab);
   - `FilterBar` (filtros de Execuções, Tarefas e Projetos);
   - `Tooltip` e `Toast` (ações de Conexões: "checar agora");
   - `Tabs` (abas de Execuções e Continuidade).
2. **Base ainda com estilo em linha** (outra sessão listou): `DataTable`, `FilterBar`, `LiveFeed`, `ConfirmCard`, `KanbanColumn`, `Dialog`, `Sheet`, `EmptyState`, `ErrorState`, `CommandPalette` (este é do CRM). Passar para classes na linguagem do site (§4.1 do MD da outra sessão).
3. **Telas que só ganharam cabeçalho** (Colab, Continuidade, Custos, Projetos): mudar o layout e os elementos de verdade, não só o título:
   - Custos com a barra de vida do Vega em destaque;
   - Projetos com saúde em anel;
   - Colab com cartões de job em vidro.
4. **Login:** é da outra sessão. As versões de celular do vídeo (`login-lattice-loop-mobile`) continuam sem uso: avisar.
5. Rodar `grep` em cada arquivo de `apps/painel/components/vega/` e em cada componente do kit para provar o uso.

## 7. Testes antes do merge (colar a saída aqui)
```
npm run typecheck                       # passou nesta sessão (5 workspaces)
npm test -w packages/vega               # 60
npm test -w painel-web                  # 261; adaptar testes de texto que mudaram (ex.: títulos), nunca apagar
npm test -w @painel/contracts           # 109
npm run build -w painel-web
npx playwright test -c packages/vega/playwright.config.ts   # 19, fps ≥ 55
npm run test:e2e -w painel-web          # 11 (pilha real)
```
**Ver localmente:**
- `preview_start` com `painel-wt-vega-em-tudo` (porta 3130, `PAINEL_MOCK=1`).
- O login novo apaga o cookie de teste. Recriar no console da página: `sintetica_session` = base64url de `{userId, email, role:'operator', createdAt, expiresAt}`. O painel não assina a sessão.
- Abrir as telas com `?demo=1`, em 1440×900 e 375×812.

## 8. Merge e publicação
1. Juntar a `origin/main` mais nova (e o 170ec38 do CRM, se já estiver nela) e rodar a §7 de novo.
2. Na `main`: `git merge --no-ff feat/painel-vega-em-tudo` (ou commit no worktree e merge). Push sem trocar a conta ativa:
   ```
   GH_TOKEN="$(gh auth token -u gabrielsilva-sintetica)" git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin main
   ```
3. Publicar com `bash infra/deploy-web.sh` na `main` (`~/.sintetica/painel-prod.env`, time sintetica-solutions).
4. Conferir em https://sintetica-painel-olive.vercel.app com a sessão do Gabriel. Capturar cada tela e mandar a ele.
5. Avisar as outras duas sessões do commit publicado.
6. O backend (Fly) não muda nesta branch.

## 9. Andamento
- [x] Diagnóstico
- [x] Divisão combinada com as outras sessões e numeração dos rótulos
- [x] Base visual (`packages/ui`) e Tailwind
- [x] Agentes e Execuções aplicadas e conferidas com captura
- [x] Conexões, Projetos, Tarefas, Colab, Continuidade, Custos, chat (painel de atividade), carregando, erro e 404 aplicados no código — **sem conferência no navegador**
- [ ] §5 problemas abertos
- [ ] §6 componentes do kit restantes e telas que só ganharam cabeçalho
- [ ] §7 testes
- [ ] §8 merge, push e publicação
