# Contrato 09 — Identidade visual e padrões de front-end do painel

> Fonte de verdade da marca: `C:\dev\sintetica_site\app\globals.css` (site v2, **somente leitura**). `SINTETICA_SOLUTIONS-DS.md` do site é a versão anterior e está desatualizado. Método: repositório `C:\dev\aprendizado_frontend` (somente leitura; seus guias em `topicos/` são a receita). Nada de cliente entra na interface.

## 1. Tokens que o painel herda (nomes e valores do site)
| Grupo | Tokens |
|---|---|
| Superfície (dark-only) | `--bg-main #000000` · `--bg-surface #0a0a0c` · `--bg-card #111114` · `--bg-raised #17171c` · `--surface-glass rgba(14,14,18,.72)` |
| Texto | `--text-primary #fff` · `--text-soft #c9c9d1` · `--text-muted #8e8e93` · `--text-faint #5c5c63` |
| Marca (roxo) | `--accent-glow #a855f7` · `--accent-hi #c084fc` · `--accent-lo #7c3aed` · `--accent-subtle #3a2354` · `--accent-ink #1b1027` · `--accent-a10/a20/a40` |
| Semântica | `--ok #34d399` · `--danger #f87171` · `--warm #c9a38a` (+ versões `-a15`) |
| Linhas | `--border-color rgba(255,255,255,.08)` · `--border-strong .16` · `--border-accent rgba(168,85,247,.45)` |
| Tipografia | **Archivo** (eixo de largura) para tudo + **JetBrains Mono** para dados, códigos e logs; escala fluida `--step--2` a `--step-6` (Utopia, 360→1600 px) |
| Espaço (Fibonacci) | `--pad-xs 8` · `sm 13` · `md 21` · `lg 34` · `xl 55` · `xxl 89` · `giant 144`; `--gutter`, `--container 1520px` |
| Forma e movimento | raios 4/10/18/28 · `--easing-fluid cubic-bezier(.16,1,.3,1)` · `--ease-in-out` · `--ease-draw` · durações .25 / .6 / 1.1 s |
| Camadas CSS | `@layer reset, tokens, base, layout, components, sections, utilities` |
**Pendência do Gabriel:** o roxo oficial (`#a855f7` do código do site × `#B1AAE4` dos docs antigos). O painel usa `#a855f7` até a decisão; trocar é editar uma variável.

## 2. Stack do front
Next.js 16 (App Router, RSC) + React 19 + TypeScript estrito; CSS com `@layer` e os tokens acima; componentes base com **shadcn/ui sobre Base UI** (tópico 34 do repositório de frontend; tokens mapeados para os da Sintetica, sem o tema padrão); movimento com a biblioteca **`motion`**; canvas/WebGL à mão onde valer (a Sintetica não usa biblioteca de animação pesada). `prefers-reduced-motion` respeitado em tudo (reduzir, não zerar); foco visível; contraste AA no pior ponto; teclado completo; SSR/estático onde der.
Orçamento: JS da rota de login ≤ 90 KB gz; rotas de dados ≤ 170 KB gz de JS de primeira carga; LCP < 2,0 s em 4G simulado; nenhuma animação acima de 60 fps em máquina média (testar).

## 3. Componentes do site a reaproveitar (copiar e adaptar, sem alterar o original)
`C:\dev\sintetica_site\components\v2`: `SynthesisCanvas`, `LatticeCanvas`, `DotField`, `AgentOrbit` (órbita do agente → vira o "núcleo" do chat), `SplitText`, `Marquee`, `Counter`, `Emblem`, `FrameSequence`, `LoopVideo`; `components/ui`: `Header`, `Footer`, `CustomCursor` (usar só no login/telas de apresentação), `IntroCurtain`; `lib/motion.ts`. Remover tudo que seja específico do site (textos, clientes, rotas).

## 4. Telas do painel (nível "centro de comando")
1. **Login** — cena de marca (canvas + emblema), formulário simples, sem distração.
2. **Centro de comando** — visão geral: agentes vivos (pulso por agente), execuções em andamento, fila de confirmações, custo do dia, últimos eventos.
3. **Chat** — o coração: conversa com o agente; coluna lateral **"Trabalho dos agentes"** mostrando ao vivo cada ferramenta chamada, a camada pensando (scout/worker/manager), o roteamento escolhido (com animação de ramos para Cursor, Claude Code, Antigravity, Colab, Grok), cartões de confirmação com um toque, e o packet sendo montado.
4. **Projetos → Demandas → Tarefas** — kanban, lista e linha do tempo; filtros por projeto, conceito e agente; arrastar muda estado (com confirmação quando dispara algo).
5. **Agentes** — cartão por agente (Grok Bot, Claude Code A/B, Antigravity, GPT, Cursor, Colab): estado, conta ativa, último batimento, execução atual, percentual, veredito da auditoria; rodízio de contas visível.
6. **Execuções / Eventos** — fluxo ao vivo (SSE) com filtro e detalhe do `progress`.
7. **Colab** — jobs, sessão, CU usados, link do log.
8. **Continuidade** — MDs estruturados por projeto, com busca; botão "retomar com outro agente".
9. **Conexões** — APIs, MCPs, CLIs, webhooks: saúde, MD de cada uma, nome do segredo (o valor fica no cofre do painel).
10. **Custos** — por camada, modelo e dia; cache lido; teto da conversa.
Responsivo (celular lê; desktop opera). Estados vazios, carregando e erro desenhados (não texto cru).

## 5. Ativos gerados (branch `assets/painel-identidade-4k`, Antigravity)
Seguem `aprendizado_frontend/instrucoes/rituais-eficiencia-e-branches.md` §2: branch própria, originais 4K no **Drive** (pasta do painel), no repositório só os finais (AVIF/WebP, SVG limpo, WebM/MP4 curtos, cada um ≤ 5 MB) e um `.json` por peça (modelo, data, proporção, tamanho, prompt). **Ativo gerado nunca leva texto que alguém precise ler** (o texto vai em HTML/SVG por cima). Sem logo gerado (marca é arquivo oficial: `SINTETICA-BRANCO.ai` / `SINTETICA-PRETO.ai` do site). Pipeline de renderização de referência: `C:\dev\sintetica_assets_src` (somente leitura). Lista de peças na branch A6.
**Qual gerador usar** (decisão de 2026-10-28): contrato 11 §1. Gemini para 4K e animação complexa, GPT para peça elaborada e artística, Grok para peça simples em volume, sempre na resolução máxima de cada um. O tamanho registrado é o real (confira o arquivo; depois, upscaling no Gemini Pro depois (regra do Gabriel, 2026-10-30)), e o `srcset` para na largura real. O descritor de cada peça segue o contrato 11 §3 (os descritores da A6, com `synthid`, continuam válidos).
