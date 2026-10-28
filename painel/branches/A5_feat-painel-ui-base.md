# A5 — feat/painel-ui-base

```
ID: A5            Onda: A (paralela)            Ferramenta: **Antigravity** (componentes e front de alto nível)
Branch: feat/painel-ui-base    Slug: painel-ui-base    ref_commit: ponta de `origin/main` no corte (onda A)
Depende de: contrato 09 (visual) e 06 (rotas); API real só no merge      Libera: B1, B2, B3
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Entregar o sistema de design da Sintetica para o painel (`packages/ui`) e a casca da aplicação (`apps/painel`): login, layout com navegação, centro de comando com dados ao vivo, proxy do Next.js (BFF) e a camada de dados. Padrão visual: o mesmo nível do site v2, em versão de produto.

## Ler (exatamente)
- `painel/contratos/09_identidade_visual_e_front.md` (inteiro), `08_...` §1, `06_...` (auth, SSE, rotas)
- `C:\dev\aprendizado_frontend\`: `topicos/` 02, 07, 10, 11, 14, 15, 16, 17, 18, 24, 29, 34, 35 e `design/README.md` (somente leitura)
- `C:\dev\sintetica_site\`: `app/globals.css`, `styles/ui.css`, `lib/motion.ts`, `components/v2/{SynthesisCanvas,LatticeCanvas,DotField,AgentOrbit,SplitText,Marquee,Counter,Emblem}.tsx`, `components/ui/{Header,IntroCurtain,CustomCursor}.tsx` (somente leitura; copiar e adaptar para o painel)

## Touch
`packages/ui/**` · `apps/painel/` com exatamente: `package.json`, `next.config.ts`, `tsconfig.json`, `middleware.ts`, `app/layout.tsx`, `app/login/**`, `app/(painel)/layout.tsx`, `app/(painel)/page.tsx`, `app/api/**`, `lib/**`, `public/` (exceto `public/painel/`) · `docs/integracoes/painel-web.md`.
## Do not touch
`apps/painel/app/(painel)/{chat,projetos,tarefas,agentes,execucoes,colab,continuidade,conexoes,custos}/**` e `apps/painel/features/**` (são das ondas B), `apps/painel/public/painel/**` (A6), o site e o repositório de frontend (leitura).

## Invariantes
- Tokens, fontes, camadas CSS e escala do contrato 09; **dark-only**; nada de tema padrão de biblioteca aparente.
- `NEXT_PUBLIC_*` nunca leva segredo nem URL interna. O navegador só fala com o domínio do Next.js (BFF); cookie `HttpOnly`.
- Todo texto de agente/evento renderizado como texto puro (sem HTML bruto).
- `prefers-reduced-motion` respeitado; foco visível; teclado completo; contraste AA.
- A navegação (`lib/nav.ts`) declara **todas** as rotas do contrato 09 §4; as das ondas B ficam `ready: false` até existirem (as branches B não editam a navegação).

## Tópicos
- **T1** `packages/ui`: tokens e `@layer`, primitivos (Button, Input, Card, Badge, StatusDot/Pulse, Tabs, Dialog, Sheet, Tooltip, Toast, Skeleton, EmptyState, DataTable), movimento (presets com `motion`), portes dos canvas do site, `AppShell` (Sidebar + Topbar + paleta de comandos ⌘K), `LiveFeed`, `ConfirmCard`, `KanbanColumn`. Página de desenvolvimento `/_kit` (só em dev) com todos os componentes.
- **T2** Login (cena de marca em canvas, formulário, estados de erro e bloqueio por tentativas) e sessão (middleware, redirecionamentos).
- **T3** Layout `(painel)` e **centro de comando**: agentes vivos (pulso), execuções, fila de confirmações, custo do dia, últimos eventos, alimentados por `useLiveStream` (SSE com reconexão e `Last-Event-ID`).
- **T4** BFF `app/api/[...path]/route.ts`: repasse autenticado para `PAINEL_API_URL`, SSE sem buffer, tempos limite, nenhum cabeçalho interno vaza ao navegador.
- **T5** Camada de dados: cliente tipado (de `packages/contracts` se existir; senão tipos locais marcados `// substituir no merge`), modo de demonstração com fixtures (`PAINEL_MOCK=1`, no servidor) para desenvolver sem a API.
- **T6** QA: Playwright em 375, 768 e 1440 px (capturas no MD), axe, orçamento de bundle (contrato 09 §2), movimento reduzido. Registre o que **não** foi testado (Safari/Firefox/leitor de tela).

## Aceite
| id | verificação |
|---|---|
| A5-1 | `next build` passa; JS de primeira carga: login ≤ 90 KB gz, centro de comando ≤ 170 KB gz (saída do build) |
| A5-2 | Fluxo login → centro de comando funciona em modo de demonstração (teste Playwright) |
| A5-3 | Sem violações `serious`/`critical` do axe nas telas entregues (relatório) |
| A5-4 | Capturas em 375/768/1440 anexadas ao MD de execução |
| A5-5 | `/_kit` mostra todos os componentes; nenhum texto de interface em inglês |
| A5-6 | SSE reconecta e retoma por `Last-Event-ID` (teste com servidor falso) |
| A5-7 | `grep` de segredos e de `NEXT_PUBLIC_` com valor sensível sem achados |

## Orçamento
Antigravity pode gerar maquetes para você reagir antes do código (a branch `assets/` é a dos arquivos finais; aqui use placeholders em CSS/SVG até ela entrar).
