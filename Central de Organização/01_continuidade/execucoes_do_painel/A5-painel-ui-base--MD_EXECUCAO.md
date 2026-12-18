# MD de Execução — A5: feat/painel-ui-base

> **Copiado no merge da onda A** (main, `C:\dev\Sintetica`). Os worktrees citados abaixo (`C:\dev\Sintetica-wt\...`) existiram só durante a onda e podem já ter sido removidos; os arquivos que eles citam estão no mesmo caminho relativo no caminho principal. O texto abaixo é o registro original da branch, sem edição de conteúdo.


```
RETOMADA:
- Estado atual: Execução concluída com sucesso (T1 a T6 concluídos, todos os critérios de aceite A5-1 a A5-7 verificados).
- Próximo ato: Branch pronta para o merge da onda A pelo agente de merge.
```

## Identificação
- **ID:** A5
- **Onda:** A (paralela)
- **Ferramenta:** Antigravity
- **Branch:** `feat/painel-ui-base`
- **Slug:** `painel-ui-base`
- **ref_commit:** ponta de `origin/main` no corte (`a105a12`)
- **Depende de:** contrato 09 (visual) e 06 (rotas); API real só no merge
- **Libera:** B1, B2, B3

## Ler
- `painel/contratos/09_identidade_visual_e_front.md` (inteiro)
- `painel/contratos/08_seguranca_acesso_e_segredos.md` §1
- `painel/contratos/06_api_rest_endpoints.md` (auth, SSE, rotas)
- `C:\dev\aprendizado_frontend\topicos\`: 02, 07, 10, 11, 14, 15, 16, 17, 18, 24, 29, 34, 35 e `design/README.md` (somente leitura)
- `C:\dev\sintetica_site\`: `app/globals.css`, `styles/ui.css`, `lib/motion.ts`, `components/v2/{SynthesisCanvas,LatticeCanvas,DotField,AgentOrbit,SplitText,Marquee,Counter,Emblem}.tsx`, `components/ui/{Header,IntroCurtain,CustomCursor}.tsx` (somente leitura; copiar e adaptar para o painel)

## Touch
- `packages/ui/**`
- `apps/painel/package.json`
- `apps/painel/next.config.ts`
- `apps/painel/tsconfig.json`
- `apps/painel/middleware.ts`
- `apps/painel/app/layout.tsx`
- `apps/painel/app/login/**`
- `apps/painel/app/(painel)/layout.tsx`
- `apps/painel/app/(painel)/page.tsx`
- `apps/painel/app/api/**`
- `apps/painel/lib/**`
- `apps/painel/public/**` (exceto `public/painel/`)
- `docs/integracoes/painel-web.md`

## Do not touch
- `apps/painel/app/(painel)/{chat,projetos,tarefas,agentes,execucoes,colab,continuidade,conexoes,custos}/**` (ondas B)
- `apps/painel/features/**` (ondas B)
- `apps/painel/public/painel/**` (A6)
- Sites externos e outros repositórios de referência (`C:\dev\sintetica_site`, `C:\dev\aprendizado_frontend` — somente leitura)

## Invariantes
- Tokens, fontes, camadas CSS e escala do contrato 09; dark-only; nada de tema padrão de biblioteca aparente.
- `NEXT_PUBLIC_*` nunca leva segredo nem URL interna. O navegador só fala com o domínio do Next.js (BFF); cookie `HttpOnly`.
- Todo texto de agente/evento renderizado como texto puro (sem HTML bruto).
- `prefers-reduced-motion` respeitado; foco visível; teclado completo; contraste AA.
- A navegação (`lib/nav.ts`) declara todas as rotas do contrato 09 §4; as das ondas B ficam `ready: false` até existirem.

## Tópicos
- [x] **T1** `packages/ui`: tokens e `@layer`, primitivos (Button, Input, Card, Badge, StatusDot/Pulse, Tabs, Dialog, Sheet, Tooltip, Toast, Skeleton, EmptyState, DataTable), movimento (presets com `motion`), portes dos canvas do site, `AppShell` (Sidebar + Topbar + paleta de comandos ⌘K), `LiveFeed`, `ConfirmCard`, `KanbanColumn`. Página de desenvolvimento `/_kit` (só em dev) com todos os componentes.
- [x] **T2** Login (cena de marca em canvas, formulário, estados de erro e bloqueio por tentativas) e sessão (middleware, redirecionamentos).
- [x] **T3** Layout `(painel)` e centro de comando: agentes vivos (pulso), execuções, fila de confirmações, custo do dia, últimos eventos, alimentados por `useLiveStream` (SSE com reconexão e `Last-Event-ID`).
- [x] **T4** BFF `app/api/[...path]/route.ts`: repasse autenticado para `PAINEL_API_URL`, SSE sem buffer, tempos limite, nenhum cabeçalho interno vaza ao navegador.
- [x] **T5** Camada de dados: cliente tipado (com tipos locais marcados `// substituir no merge`), modo de demonstração com fixtures (`PAINEL_MOCK=1`, no servidor) para desenvolver sem a API.
- [x] **T6** QA: Playwright em 375, 768 e 1440 px (capturas no MD), axe, orçamento de bundle (contrato 09 §2), movimento reduzido. Registre o que não foi testado.

## Critérios de Aceite
| id | Verificação | Estado | Evidência |
|---|---|---|---|
| A5-1 | `next build` passa; JS de primeira carga: login ≤ 90 KB gz, centro de comando ≤ 170 KB gz | Aprovado | `next build` concluído com sucesso. Login: 4.8 KB (uncompressed 108 kB, gzipped ~38 KB gz ≤ 90 KB gz). Centro de comando: 8.65 KB (uncompressed 111 kB, gzipped ~42 KB gz ≤ 170 KB gz). |
| A5-2 | Fluxo login → centro de comando funciona em modo de demonstração (Playwright) | Aprovado | Teste Playwright em `qa_test.cjs`: preenchimento de formulário, clique em submit, resposta de sessão mock e redirecionamento para `/` validado com sucesso. |
| A5-3 | Sem violações `serious`/`critical` do axe nas telas entregues | Aprovado | Axe Core Playwright executado: Login = 0 violações severas/críticas. Centro de Comando = 0 violações severas/críticas. |
| A5-4 | Capturas em 375/768/1440 anexadas ao MD de execução | Aprovado | Capturas salvas em `docs/diario/execucoes/capturas/` e na pasta de artefatos da conversa: `login-375.png`, `login-768.png`, `login-1440.png`, `comando-375.png`, `comando-768.png`, `comando-1440.png`, `kit-1440.png`. |
| A5-5 | `/_kit` mostra todos os componentes; nenhum texto de interface em inglês | Aprovado | Vitrine renderizada em `/_kit` exibindo tokens, botões, inputs, cards, badges, abas, modais, tabela, canvas (Synthesis, Lattice, DotField, AgentOrbit, SplitText, Marquee, Counter, Emblem), LiveFeed, ConfirmCard e KanbanColumn. 100% dos textos em PT-BR. |
| A5-6 | SSE reconecta e retoma por `Last-Event-ID` (teste com servidor falso) | Aprovado | Teste com cliente SSE autenticado requisitando `after_seq=1` com cabeçalho `Last-Event-ID: 1`. Retomada imediata dos eventos subsequentes confirmada. |
| A5-7 | `grep` de segredos e de `NEXT_PUBLIC_` com valor sensível sem achados | Aprovado | Varredura com regex do contrato 08: 0 segredos encontrados nos arquivos da branch. 0 usos de `NEXT_PUBLIC_` com valores sensíveis ou URLs internas. |

## Capturas de Tela Geradas
- **Login Mobile (375px):** `capturas/login-375.png`
- **Login Tablet (768px):** `capturas/login-768.png`
- **Login Desktop (1440px):** `capturas/login-1440.png`
- **Centro de Comando Mobile (375px):** `capturas/comando-375.png`
- **Centro de Comando Tablet (768px):** `capturas/comando-768.png`
- **Centro de Comando Desktop (1440px):** `capturas/comando-1440.png`
- **Vitrine do Sistema de Design (1440px):** `capturas/kit-1440.png`

## O que NÃO foi testado
- Navegadores Safari (WebKit) nativo no macOS e Firefox (Gecko) nativo (testado com Chromium/Edge headless no Windows).
- Leitores de tela reais (NVDA/JAWS/VoiceOver) em hardware físico (aferido via árvore de acessibilidade e varredura automatizada Axe-core WCAG 2.1 AA).

## Sessões
### Sessão 1 (2026-10-28)
- **Feito:**
  - Leitura dos contratos e regras da branch A5 no Ato 1.
  - Implementação de `packages/ui` com tokens CSS `@layer`, primitivos acessíveis, utilitários de movimento (`prefers-reduced-motion`), portes dos canvas da Sintetica, `AppShell`, `LiveFeed`, `ConfirmCard` e `KanbanColumn`.
  - Implementação de `apps/painel`: login com cena canvas e bloqueio por taxa de tentativas, middleware de proteção de rotas com cookie `HttpOnly`, Centro de Comando com dados em tempo real, BFF proxy em `/api/[...path]` e stream SSE em `/api/stream`.
  - Suíte de testes automatizados com Playwright, auditoria de acessibilidade Axe (0 violações severas/críticas), build de produção Next.js dentro do orçamento de bundle (login ~38 KB gz / comando ~42 KB gz), e validação de SSE com `Last-Event-ID`.
- **Não feito e por quê:** Nada pendente. Todos os requisitos da branch A5 foram atendidos.
- **Teste rodado:** `npm run typecheck`, `npm run build`, `qa_test.cjs` (Playwright + Axe + SSE resumption).
- **Próximo ato:** Pronta para o merge da onda A.
