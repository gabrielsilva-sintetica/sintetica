# 27 — Rodada 6: Tecnologia e SaaS — onboarding, painéis e produtividade (repositórios, links, sites e apps)

> Estudo de 2026-10-23 (as capturas foram gravadas já em 2026-10-24, horário UTC), feito pelo chat orquestrador porque o
> ambiente recusou abrir sessões paralelas neste turno (MD 36 T5). Foco: **primeiro uso, estados vazios, painéis, tabelas
> e filtros densos, atalhos e paleta de comandos, notificações e páginas de preço** de produtos de tecnologia — sempre
> perguntando o que disso funciona **sem JS obrigatório e com CSP estrita** (alvo de aplicação: a área logada de um portal de
> parceiros).
>
> Não repete os docs 10–26: nenhum dos 10 repositórios estava em `05_terceiros/repos_ref/`; nenhum dos 10 links estava em `04_recursos/links/`;
> dos sites do plano, **Linear, Stripe e Vercel saíram** (já estudados no doc 20 como sites/design systems) e entraram
> **Datadog, Netlify e RD Station** (brasileiro); Salesforce Lightning saiu dos links (a página só
> carrega com JS) e entrou o **Cloudscape** (AWS).
>
> Partes: **10 repositórios** (9 clonados raso/sparse, 1 lido pela API do GitHub) medidos com o script novo
> `04_recursos/ferramentas/medir-repo.py`; **10 links**; **20 sites** observados no navegador embutido a **1440 px e 375 px** com um
> roteiro de extração (landmarks, "pular para o conteúdo", h1, CTAs, formulários, campos sem rótulo, regras
> `prefers-reduced-motion`, vídeo em autoplay, banner de cookies, botão de menu e `aria-expanded`) + 4 páginas de preço;
> **20 apps** vistos sem instalar (ficha do Google Play pt-BR e documentação oficial); **1 MCP** por aperto de mão.
>
> Marcas: **[LIDO]** código/doc oficial; **[MEDIDO]** contado ou rodado nesta data; **[OBSERVADO]** visto na interface
> (d = 1440 px, 375 = celular); **[NÃO CONFIRMADO]**; **[INFERÊNCIA]**. Origem de app: **loja** (ficha do Google Play,
> pt-BR/BR), **doc** (documentação oficial).

| Clone | Commit | Data | Licença | Versão (npm) |
|---|---|---|---|---|
| `05_terceiros/repos_ref/refine` (sparse: `packages/core`, `refine-ui`, `kbar`) | `2352eb5` | 2026-09-10 | MIT | `@refinedev/core` 5.0.12 (main 5.2.0) |
| `05_terceiros/repos_ref/react-admin` (sparse: `ra-core`, `ra-ui-materialui`) | `089c902` | 2026-10-22 | MIT | `react-admin` 5.15.5 (2026-10-19; ≥ 2 semanas: 5.15.x anterior) |
| `05_terceiros/repos_ref/cmdk` | `dd2250e` | 2025-10-28 | MIT | `cmdk` 1.1.1 (2025-03-14) |
| `05_terceiros/repos_ref/driver-js` | `1c77160` | 2026-10-18 | MIT | `driver.js` 1.10.2 (≥ 2 semanas: 1.9.0, de 2026-10-03) |
| `05_terceiros/repos_ref/novu` (sparse: `packages/js`, `react`) | `ab67be7` | 2026-10-24 | MIT nas pastas clonadas (`LICENSE-MIT`); `enterprise/` com licença comercial | `@novu/js` 3.19.2 (ISC no npm) |
| `05_terceiros/repos_ref/novel` | `fa95098` | 2025-01-18 | Apache-2.0 | `novel` 1.0.2 (2025-01-18) |
| Liveblocks — **sem clone** (API do GitHub) | `c21fbd4` | 2026-10-23 | Apache-2.0 (`@liveblocks/react-ui`); AGPL só em `liveblocks-server` e `liveblocks-cli` | `@liveblocks/react-ui` 3.24.5 |
| `05_terceiros/repos_ref/docusaurus` (sparse: `theme-classic`, `theme-search-algolia`) | `4e6fe61` | 2026-10-23 | MIT | `@docusaurus/core` 3.10.2 (main 4.0.0) |
| `05_terceiros/repos_ref/grafana` (sparse: `packages/grafana-ui/src/components`) | `94b1c84` | 2026-10-24 | AGPL-3.0 no repositório; `@grafana/ui` Apache-2.0 | `@grafana/ui` 13.2.4 |
| `05_terceiros/repos_ref/supabase` (sparse: `apps/studio/components/{interfaces/Home,ui}`, `packages/ui-patterns`) | `7e866ef` | 2026-10-23 | Apache-2.0 (repo); `ui-patterns` MIT | — |

## 0. Resumo

### 0.1 Repositórios (10) — medição [MEDIDO com `python -I 04_recursos/ferramentas/medir-repo.py`]
| # | Item | Para quê | Arquivos | `use client` | `style=` | reduced motion | Para um produto com área logada |
|---|---|---|---|---|---|---|---|
| 2.1 | Refine | framework de admin "headless" (+ registry shadcn `refine-ui`, + `kbar`) | 316 | 66 | 17 | 0 | padrão de CRUD; não adotar |
| 2.2 | React Admin | admin SPA em Material UI, com **consultas salvas** | 698 | 0 | 26 | 0 | ideia de "visões salvas" |
| 2.3 | cmdk | paleta de comandos acessível (React, Radix Dialog) | 16 | 1 | 5 | 0 | parado desde 2025-03; só o padrão |
| 2.4 | Driver.js | tour guiado + **checklist** (novo na 1.10), MIT | 87 | 0 | 1 | 4 | não agora (exige JS); Shepherd é AGPL |
| 2.5 | Novu (Inbox) | central de notificações (Solid.js dentro de React) | 396 | 0 | 9 | 2 | não adotar; padrões de preferência |
| 2.6 | Novel | editor estilo Notion (Tiptap 2) | 63 | 9 | 2 | 0 | parado desde 2025-01 |
| 2.7 | Liveblocks UI | comentários, presença, **InboxNotification** | — | — | — | — | só padrão (exige serviço) |
| 2.8 | Docusaurus | site de documentação estático | 317 | 0 | 13 | 0 | modelo de docs sem JS obrigatório |
| 2.9 | Grafana UI | componentes de painel (EmptyState, Table, FilterPill…) | 661 | 0 | **130** | 3 | **regra do vazio sem primário duplicado** |
| 2.10 | Supabase Studio + ui-patterns | UI de admin aberta (EmptyState, FilterBar com IA, CommandMenu) | 511 | 80 | 43 | 4 | estados e filtros de admin |

### 0.2 Links (10)
| # | Link | O que leva | Atualização | `llms.txt` |
|---|---|---|---|---|
| 1.1 | UserOnboard | 67 teardowns de primeiro uso (ClickUp, Canva, Duolingo, Gmail…) | sem data visível | 301 |
| 1.2 | Linear Method | princípios e práticas de produto (simples primeiro, sem trabalho inútil) | sem data | 200 |
| 1.3 | PatternFly — empty state | 7 tipos de vazio, mapa ícone × caso, texto sem culpa | release 6.7.0 | 404 |
| 1.4 | Cloudscape — empty states | **vazio × zero resultados**, "Limpar filtro", nunca vazio para erro | ativo | 200 |
| 1.5 | Fluent 2 — content design | voz, frase em caixa de frase, sem exclamação, link que diz o destino | © 2026 | 200 [NÃO CONFIRMADO se é texto] |
| 1.6 | SaaS Pages | 1.200+ capturas de landing pages SaaS por bloco | v2.0 | 404 |
| 1.7 | Appcues — padrões de onboarding | modal, tour, checklist, tooltip, hotspot, vazio: quando usar e evitar | 2026-06-09 | 200 |
| 1.8 | Pendo — Product Benchmarks | 9 KPIs de produto em percentis (6.800 apps) | dados de 2024 [INFERÊNCIA] | 200 |
| 1.9 | GitLab Pajamas — empty states | 4 tipos, título ≤ 5 palavras, um primário, medir o vazio | ativo | 302 |
| 1.10 | Intercom blog | hoje quase só agentes de IA (Fin 4, evals, design de conversa) | 2026-10-07 | 200 |

### 0.3 Sites de grandes marcas (20) — [OBSERVADO] 2026-10-23
| # | Site | País / setor | Páginas | Captura no Drive | Destaque |
|---|---|---|---|---|---|
| 3.1 | Apple (BR) | EUA, hardware | home | [d](https://drive.google.com/file/d/10otLDfJMR-_8H-gByr1uVyHdvlwrHatF/view) · [375](https://drive.google.com/file/d/1nVg76UGxnm2KoQdjaYUo2H5nWyETk7A6/view) | par "Saiba mais"/"Comprar" por produto; menu sem `aria-expanded` |
| 3.2 | Google Store | EUA, hardware | /br (seletor), /us | [d](https://drive.google.com/file/d/1pyH3apFRVBQD19HYe0TfsowjFnAkHJoi/view) · [375](https://drive.google.com/file/d/1VhOU0KSIVJBXxjUhjBwhLNNe3Oq2q1OU/view) (capturas do /br) | **sem loja BR**: seletor de região com 38 bandeiras sem `alt` |
| 3.3 | Microsoft (BR) | EUA, software | home | [d](https://drive.google.com/file/d/1gFb6_W0KliBOi6USRun3FMRLq8q30f3e/view) · [375](https://drive.google.com/file/d/1oi7nPJArx5ew2Ll4OrvCR14vQ0TJiGfV/view) | cookies com **Aceitar/Rejeitar/Gerenciar de mesmo peso**; a 375 o banner ocupa a dobra |
| 3.4 | Samsung (BR) | Coreia, hardware | home | [d](https://drive.google.com/file/d/14YbJFirsqhnB1mr2W8ktkLzRsD5MJNDu/view) · [375](https://drive.google.com/file/d/15atLuuMyBTOT2BEnA4Mlo3UZ43LUcIq1/view) | "Skip to content" em inglês no site pt-BR; 0 reduced motion |
| 3.5 | Datadog | EUA, observabilidade | home | [d](https://drive.google.com/file/d/1nrl-4QKBCfsoP8_oELdYITSDde99gcCL/view) · [375](https://drive.google.com/file/d/1z0EbNH2jTuhc8c2qRCYRtC2Awwng9_Ha/view) | mockup de painel denso no herói; 26 regras reduced motion |
| 3.6 | Netlify | EUA, nuvem | home | [d](https://drive.google.com/file/d/1bl93zmKwofQq2h0jlAtzFhUptTlM2dM4/view) · [375](https://drive.google.com/file/d/146M9p7GQqaDtLGgwZJELWcfyvKUAirNw/view) | cookies com **"Rejeitar Todos" primeiro**; menu com nome explícito |
| 3.7 | RD Station | **Brasil**, marketing/CRM | home | [d](https://drive.google.com/file/d/1VmRyl68nwyvOpbFGX7pzSXQSoV4beUSX/view) · [375](https://drive.google.com/file/d/164uB2mxPiL6NPyVvxOUinU-5Q9rsuoNx/view) | **h1 ≠ título visível**; 10 CTAs de vendas |
| 3.8 | Notion | EUA, produtividade | home, preços | [d](https://drive.google.com/file/d/1BioX6wbc8byEXc3BrwBCSzGmnl3r_jWf/view) · [375](https://drive.google.com/file/d/17-UFJd3RX_tQa_r8tDy1VhW9UExQcNvh/view) | troca de idioma automática; preço com 17 `<details>` |
| 3.9 | Figma | EUA, design | home, preços | [d](https://drive.google.com/file/d/1heeLuGHvonWBffkQr7FZny5sVgzra1yW/view) · [375](https://drive.google.com/file/d/1anLwQQ3rcMGDl5YVUwGdF0tZdlyJZwZE/view) | "Select plan" 3× igual; herói montado por script |
| 3.10 | Framer | Holanda, sites | home | [d](https://drive.google.com/file/d/1DwzWsYACyScjgTUvnsCF-S0Jb_XHgxl6/view) · [375](https://drive.google.com/file/d/1wSBPV5Bl18Yufsl5HB785tAbCujmDEny/view) | 12 campos sem rótulo; corpo 12 px no celular |
| 3.11 | Webflow | EUA, sites | home | [d](https://drive.google.com/file/d/1Yi4K1hgVpaVg5V8Q9lQ--Qm5NNz7lu5r/view) · [375](https://drive.google.com/file/d/1h5NcZnbghzg2D8KQPpYtcRTxiSf4NU9L/view) | menu é `DIV`; 6× "Open Dialog" |
| 3.12 | GitHub | EUA, dev | home | [d](https://drive.google.com/file/d/1NqhAEJA737USY8CW4veWbnGiNz4LuiWy/view) · [375](https://drive.google.com/file/d/1FWVVBXeYe5j_h-F5TubGux48EGbtSNJj/view) | **cadastro = 1 campo num `<form method=get>`**; 48 regras reduced motion |
| 3.13 | Atlassian | Austrália, colaboração | home | [d](https://drive.google.com/file/d/1ZY4-PP6JDyFuYcD3kItT_VJZ6m5UId7X/view) · [375](https://drive.google.com/file/d/16Zk6T2JQ4qULqeM8mS-HN5uZEBH1XO8K/view) | cookies com "Rejeitar todos"; herói com fade |
| 3.14 | Slack (BR) | EUA, comunicação | home, preços | [d](https://drive.google.com/file/d/1PQOfTGyHhI-fp8YJV4ceLYmCEWNG5_CG/view) · [375](https://drive.google.com/file/d/1KHz2OUWCC_Ljna0f-vc0Co082RSZf_Ul/view) | **"pular" quebrado**; 20 vídeos; **botão "Pausar animação"** |
| 3.15 | Dropbox (BR) | EUA, arquivos | home, planos | [d](https://drive.google.com/file/d/1DnndnyMmEmmkMXgBPqUkJKH6NuoSKeFa/view) · [375](https://drive.google.com/file/d/1mzCEEKvtk1GEZIPPEMY1ZN0u_U3MVzIn/view) | um CTA no herói; primário + "ou compre agora" em texto |
| 3.16 | Airtable | EUA, dados | home | [d](https://drive.google.com/file/d/1w1BXPwdtWScxW_Oq1HI_xvfmacCFU_GE/view) · [375](https://drive.google.com/file/d/1A-8felIw9GX6cBl8iZ3lwE8XPzKg19Cc/view) | **campo de prompt de IA no herói**; 191 regras reduced motion |
| 3.17 | Superhuman | EUA, e-mail | home | [d](https://drive.google.com/file/d/1PLx5WcM5aCFpmJzqRnrQHStu4mnrn1Z1/view) · [375](https://drive.google.com/file/d/1Y-URAr6yfJUH1_4k5gXK-GzYug407Nkl/view) | **sem h1**; carrossel |
| 3.18 | Raycast | Reino Unido, produtividade | home | [d](https://drive.google.com/file/d/1Fmh2H1ePP53BOdjeUPP6nTOZaA1DR8DG/view) · [375](https://drive.google.com/file/d/1l4wL5DQHRdG651HheJC0CI3ykoB6_ydQ/view) | **nenhum landmark**; um CTA "Download for Mac" |
| 3.19 | Anthropic | EUA, IA | home | [d](https://drive.google.com/file/d/1vycBc36exsXU27tJYe50y3mPwHFQLai_/view) · [375](https://drive.google.com/file/d/19I3aLY6lkywii3RX0B9Nv6p_yXFkVnZY/view) | h1 = parágrafo da missão; 102 regras reduced motion |
| 3.20 | Cloudflare (BR) | EUA, nuvem/segurança | home | [d](https://drive.google.com/file/d/1dnu0snHQjP_89PoXB9Il8xl9RO9wpDzv/view) · [375](https://drive.google.com/file/d/1iTA3RHbK32MRPloo3KE1AXDAPbWmCkdx/view) | telefone de vendas no topo; 0 reduced motion |

### 0.4 Apps e plataformas (20)
| # | App | Origem | Nota · avaliações · downloads (loja) [OBSERVADO] | Atualizado | Destaque |
|---|---|---|---|---|---|
| 4.1 | Notion | loja + doc | 4,8 · 401 mil · 10 mi+ | 19/10/2026 | `/` blocos, Markdown, "Most popular" ensina atalhos |
| 4.2 | Figma | loja + doc | 4,4 · 64,8 mil · 5 mi+ | 21/10/2026 | painel de atalhos **destaca o que a pessoa já usou** |
| 4.3 | Linear | loja + doc | 4,9 · 1,34 mil · 100 mil+ | 23/10/2026 | **declara não coletar dado nenhum** |
| 4.4 | Slack | loja + doc | 4,9 · 224 mil · 50 mi+ | 22/10/2026 | notificações: tudo × menções, exceção por canal, agenda |
| 4.5 | Discord | loja | 4,5 · 7,09 mi · 500 mi+ | 16/10/2026 | compartilha identificadores do aparelho |
| 4.6 | Zoom Workplace | loja | 4,4 · 4,59 mi · 1 bi+ | 21/09/2026 | não compartilha dados |
| 4.7 | Google Docs | loja | 4,9 · 2,95 mi · 1 bi+ | 19/10/2026 | não compartilha dados |
| 4.8 | Gmail | loja + doc | 4,4 · 14,5 mi · 10 bi+ | 22/10/2026 | **"Desfazer" envio por 5–30 s** |
| 4.9 | Microsoft Teams | loja | 4,8 · 8,82 mi · 500 mi+ | 22/10/2026 | compartilha informações pessoais |
| 4.10 | Trello | loja | 4,5 · 123 mil · 10 mi+ | 14/10/2026 | não compartilha dados |
| 4.11 | Asana | loja | 4,5 · 45,5 mil · 5 mi+ | 23/10/2026 | compartilha pessoais + identificadores |
| 4.12 | Miro | loja | 4,7 · 20,2 mil · 5 mi+ | 16/10/2026 | compartilha pessoais, atividade, identificadores |
| 4.13 | Canva | loja | 4,9 · 27,5 mi · 500 mi+ | 20/10/2026 | não compartilha |
| 4.14 | VS Code | doc | sem app Android | — | Command Palette (`Ctrl+Shift+P`, `?` lista comandos) |
| 4.15 | Raycast | doc | sem app Android | — | Action Panel com **atalho à direita de cada ação** |
| 4.16 | 1Password | loja | 4,9 · 26,5 mil · 1 mi+ | 20/10/2026 | compartilha pessoais + desempenho |
| 4.17 | Todoist | loja + doc | 4,9 · 307 mil · 10 mi+ | 22/10/2026 | Quick Add: **clicar na data reconhecida desfaz** |
| 4.18 | Calendly | loja | 4,9 · 19,4 mil · 1 mi+ | 08/10/2026 | não compartilha |
| 4.19 | Jira Cloud | loja + doc | 4,7 · 54,5 mil · 1 mi+ | 15/10/2026 | **atalhos de tecla única podem ser desligados** |
| 4.20 | HubSpot | loja | 4,5 · 13,6 mil · 1 mi+ | 20/10/2026 | compartilha pessoais, atividade, desempenho |

### 0.5 MCP — aperto de mão [MEDIDO]
| Servidor (versão fixada, data) | Licença | Resposta | Ferramentas | Observação |
|---|---|---|---|---|
| `@supabase/mcp-server-supabase@0.13.0` (2026-09-17; a 0.14.0 tinha 9 dias) com `--read-only --project-ref=…` e token fictício | Apache-2.0 | `supabase 0.13.0` | **13**: `search_docs`, `list_tables`, `list_extensions`, `list_migrations`, `execute_sql`, `query_logs`, `get_advisors`, `get_project_url`, `get_publishable_keys`, `generate_typescript_types`, `list_edge_functions`, `get_edge_function`, `list_branches` | `execute_sql` continua na lista em `--read-only` (roda em transação só de leitura) [LIDO README; NÃO TESTADO contra projeto real]; `--project-ref` limita ao projeto |
| Novu, Refine, Liveblocks, Grafana | — | **sem pacote MCP oficial no npm** [MEDIDO `npm view`] | — | o de Grafana existe em Go (fora do escopo) |

---

## 1. Links

### 1.1 UserOnboard (useronboard.com)
Compêndio de teardowns de primeiro uso de apps web: 67 análises, de Apple Music, Asana e Basecamp a Duolingo, Gmail e
Headspace [LIDO]. Não mostra data nem autor na home. **Leva para o projeto:** antes de desenhar o primeiro login, ver
como 3–4 produtos parecidos levam a pessoa ao primeiro valor, e anotar o que ela precisa fazer antes de ver valor.

### 1.2 Linear Method (linear.app/method)
Princípios e práticas da Linear em capítulos curtos (direção, construção). Os princípios relevantes para interface:
software com propósito (sem flexibilidade que vire caos), simples primeiro e poderoso depois, nomes convencionais, nada
de trabalho inútil imposto pela ferramenta; práticas: misturar correção e funcionalidade, changelog público [LIDO
`/method/introduction`]. **Leva para o projeto:** "nomes convencionais" reforça o glossário de termos do doc 24 (c)1.

### 1.3 PatternFly — Empty state (patternfly.org, release 6.7.0)
Sete casos (primeiro uso, sem resultados, configuração necessária, sem acesso, falha de back-end, sucesso, criação),
quatro tamanhos, ordem fixa (ícone, título, corpo, primário, secundários), **um ícone por caso** (foguete, lupa, chave,
cadeado, mais), título que diz o que falta ou o que fazer, sem culpar e sem "por favor"; em página inteira sem barra de
filtros (não há o que filtrar) [LIDO]. **Leva para o projeto:** tipar o `EstadoVazio`.

### 1.4 Cloudscape — Empty states (cloudscape.design, AWS)
Separa **vazio** (nada criado ou tudo apagado) de **zero resultados** (filtro sem correspondência); no zero resultados o
botão é "Limpar filtro"; o rótulo do botão do vazio é o mesmo do botão da tabela ("Criar…"); **erro nunca vira vazio**
(usa barra de aviso); descrição só se acrescentar algo [LIDO]. **Leva para o projeto:** confirma o "vazio diz o motivo"
de um sistema de design real e acrescenta o "Limpar filtro" e a regra do mesmo rótulo.

### 1.5 Fluent 2 — Content design (fluent2.microsoft.design/content-design)
Escrever para quem é e como se sente; tom ajustado ao momento; frases curtas, segunda pessoa, voz ativa; caixa de frase
na web; ponto só em frase completa; **sem exclamação**; link que diz o destino (nada de "clique aqui"); evitar
direcionais ("acima", "à direita") [LIDO]. **Leva para o projeto:** "nada direcional" é novo para a rubrica de escrita.

### 1.6 SaaS Pages (saaspages.xyz)
1.200+ capturas de landing pages SaaS organizadas por bloco (navbar, herói, clientes, CTA, preços, FAQ, depoimentos,
rodapé, base de conhecimento, roadmap), da Versoly [LIDO]. **Leva para o projeto:** referência visual por bloco quando
uma página pública for revista (o mesmo papel do Lapa Ninja no doc 25, focado em SaaS).

### 1.7 Appcues — padrões de UI de onboarding (2026-06-09)
Modal de boas-vindas com uma ação; tour de 3–5 passos para um fluxo; **checklist** para produto complexo com várias
tarefas de configuração (medir a taxa de conclusão); tooltip para sequência; hotspot para o não essencial; **vazio como
convite à primeira ação ou com dados de exemplo** [LIDO]. **Leva para o projeto:** o checklist é o padrão que cabe sem JS
(lista de passos calculada no servidor).

### 1.8 Pendo — Product Benchmarks
Nove KPIs (crescimento de MAU, adoção de funcionalidade, retenção, stickiness, time to value, tempo no app, engajamento
com guias, resposta a NPS, PES) em percentis, a partir de 6.800 apps; "melhor da classe": adoção de funcionalidade 15,6%,
retenção 57%, stickiness 38% [LIDO; ano de referência 2024 por INFERÊNCIA]. **Leva para o projeto:** medir adoção por
funcionalidade antes de redesenhar (com as métricas sem cookie do doc 23).

### 1.9 GitLab Pajamas — Empty states (design.gitlab.com)
Quatro tipos (conteúdo em branco, configuração necessária, recurso de plano superior, resultados vazios); título de ~5
palavras sem ponto, começando por verbo no vazio de criação; **um primário por contexto**, documentação como link;
"convidar alguém para configurar" como secundário; medir o vazio com analytics; não repetir na página o que o vazio diz
[LIDO]. **Leva para o projeto:** o secundário "pedir a quem pode" serve para telas que dependem da gestão.

### 1.10 Intercom blog (intercom.com/blog)
Em 2026 o blog é quase todo sobre agentes de IA (Fin 4, avaliação antes e depois do lançamento, design de conversa,
relatório de sentimento sobre IA); não há artigo recente de onboarding ou mensagem no produto [LIDO]. **Leva para o
projeto:** só se o produto tiver agente de atendimento; "avaliar antes de lançar" casa com as regras de IA do DS §6.1.

## 2. Repositórios

### 2.1 Refine (`refinedev/refine`)
Framework "headless" de CRUD/admin: `@refinedev/core` (dados, roteamento, permissões) + pacotes de UI (Ant, MUI, Mantine,
Chakra) + **`refine-ui`, um registry shadcn** + integração `kbar` (paleta de comandos). 66 de 316 arquivos `'use client'`
[MEDIDO]; npm 5.0.12 (abril) atrás do main 5.2.0. **Quando aplicar:** não adotar em produto RSC com servidor próprio; o `refine-ui` é
mais um exemplo de registry shadcn (doc 17 §3).

### 2.2 React Admin (`marmelab/react-admin`)
Admin SPA em Material UI. Interessa o padrão: `Empty` com mensagem + convite ("ra.page.invite") e botão Criar,
`ListNoResults` separado do vazio, e **consultas salvas** (`AddSavedQueryDialog`, `SavedQueriesList`) — a pessoa dá nome a
um conjunto de filtros [LIDO `ra-ui-materialui/src/list`]. 0 `'use client'` (não é RSC), 26 `style=` [MEDIDO].
**Quando aplicar:** a ideia de visões salvas, feita como lista de URLs com nome guardada no servidor.

### 2.3 cmdk (`pacocoursey/cmdk`)
Paleta de comandos: `role="option"`, `aria-selected`, `aria-disabled`, grupos com `aria-labelledby`, `aria-autocomplete`;
depende de Radix Dialog [LIDO `cmdk/src/index.tsx`]. Último commit 2025-10-28 e release 2025-03 [MEDIDO]. **Quando aplicar:**
paleta de comandos exige JS; a versão sem JS é uma **página de busca GET** (doc 24 (b)6).

### 2.4 Driver.js (`kamranahmedse/driver.js`)
Tour guiado leve, **MIT**, e — novo na 1.10 — **checklist** com painel, botões `aria-pressed`, `aria-expanded`/`aria-controls`
no lançador e CSS com `prefers-reduced-motion` em `checklist.css` e `hints.css` [LIDO `packages/driver/src`].
O concorrente direto, Shepherd.js 15.3.0, é **AGPL-3.0** [MEDIDO `npm view`]. **Quando aplicar:** não agora (tour depende de
JS e cobre o conteúdo); se um dia houver, Driver.js e não Shepherd.

### 2.5 Novu (`novuhq/novu`) — Inbox
Central de notificações: `@novu/js` é feito em **Solid.js** e embrulhado em React; abas, preferências por canal,
conectores Slack/Teams/Telegram [LIDO `packages/js`]. Licença mista (MIT nas pastas abertas, comercial em `enterprise/`).
**Quando aplicar:** não adotar (JS, serviço externo); ver o padrão de preferências em 4.4.

### 2.6 Novel (`steven-tey/novel`)
Editor estilo Notion sobre Tiptap 2 (`/` comandos, IA). Parado desde 2025-01-18 [MEDIDO]. **Quando aplicar:** não (o doc 22
já indicou Tiptap 3 direto, se houver texto rico).

### 2.7 Liveblocks (`liveblocks/liveblocks`) — lido pela API
`@liveblocks/react-ui` 3.24.5 (Apache-2.0): `Thread`, `Comment`, `Composer`, `InboxNotification`, `AvatarStack`,
`Cursors`, `AiChat`; usa `@floating-ui`, Radix e `frimousse` (emojis) [LIDO API do GitHub]. AGPL só no servidor e no CLI.
**Clone impossível no Windows:** há um arquivo chamado `docs/pages/get-started/*.prompt.md` [MEDIDO]. **Quando aplicar:**
padrão de "caixa de entrada de notificações" com item lido/não lido; sem adoção.

### 2.8 Docusaurus (`facebook/docusaurus`)
Gerador de documentação estática; o tema clássico tem `SkipToContent`, `DocBreadcrumbs`, `TOC`, `LastUpdated`,
`EditThisPage`, `DocVersionBanner`, `AnnouncementBar`, `BackToTopButton` [LIDO `theme-classic/src/theme`]. 0 `'use client'`,
13 `style=`, 0 regras de reduced motion no tema [MEDIDO]. **Quando aplicar:** o conjunto "última atualização + editar +
versão" confirma o "Revisado em".

### 2.9 Grafana UI (`grafana/grafana`, `@grafana/ui`)
Componentes de painel: `EmptyState` (variantes "call-to-action", sem resultados, concluído), `EmptySearchResult`,
`FilterPill`, `Table`, `InteractiveTable`, `PanelChrome`, `Toggletip`. Regra da doc do `EmptyState`: **se já houver um
primário visível no cabeçalho, escondê-lo enquanto o vazio estiver na tela**, para não haver dois primários [LIDO
`EmptyState.mdx`]. 130 arquivos com `style=` (gráficos) [MEDIDO]. **Quando aplicar:** a regra do primário duplicado.

### 2.10 Supabase Studio + `ui-patterns`
UI de admin aberta: `EmptyStatePresentational` (título, descrição, ícone, ações; exemplos "No backups yet / Check again
tomorrow"), `FilterBar` com **`useAIFilter`** (filtro escrito em linguagem natural vira condição), `CommandMenu`,
`MetricCard`, `PageHeader` [LIDO `packages/ui-patterns/src`]. 80 de 511 arquivos `'use client'` [MEDIDO]. MCP oficial
testado (§0.5). **Quando aplicar:** o vazio que diz quando volta a ter conteúdo ("Check again tomorrow") entra na regra "vazio diz o motivo".

## 3. Sites de grandes marcas (fichas) — [OBSERVADO] 2026-10-23, d = 1440 px, 375 = celular

> Roteiro de extração rodado em cada página (navegador embutido): idioma, título, h1, landmarks, "pular para o
> conteúdo" e se o alvo existe, CTAs da dobra, formulários (`method`/`action`), campos sem rótulo, regras CSS com
> `prefers-reduced-motion` e `prefers-color-scheme`, posição do cabeçalho, vídeos em autoplay, imagens sem `alt`, banner
> de cookie; a 375 px: rolagem lateral, botão de menu e `aria-expanded`, alvos < 24 px, barra fixa no rodapé, h1 na dobra.

### 3.1 Apple (apple.com/br)
d: h1 "Apple" oculto; cada bloco de produto com o par "Saiba mais" (cheio) + "Comprar" (contorno); cabeçalho fixo; busca
`GET /br/search`; 4 regras reduced motion; 32 imagens, todas com `alt`. 375: botão "Menu" **sem `aria-expanded`**;
corpo 17 px; sem rolagem lateral. Capturas: [d](https://drive.google.com/file/d/10otLDfJMR-_8H-gByr1uVyHdvlwrHatF/view) · [375](https://drive.google.com/file/d/1nVg76UGxnm2KoQdjaYUo2H5nWyETk7A6/view).

### 3.2 Google Store (store.google.com)
`/br/` não existe: cai num seletor de região (en-US) com **38 bandeiras sem `alt`**. Na loja dos EUA: herói "Ask more of
your phone." com um CTA ("Explore phones"); 201 imagens com `alt`; 2 regras `color-scheme`. 375: "Main Menu" com
`aria-expanded=false` ✓. Capturas (do `/br`, o que um brasileiro vê): [d](https://drive.google.com/file/d/1pyH3apFRVBQD19HYe0TfsowjFnAkHJoi/view) · [375](https://drive.google.com/file/d/1VhOU0KSIVJBXxjUhjBwhLNNe3Oq2q1OU/view).

### 3.3 Microsoft (microsoft.com/pt-br)
d: banner de cookies no topo com **Aceitar, Rejeitar e Gerenciar no mesmo peso**; "Pular para o conteúdo principal" ✓;
h1 "Chegue mais longe com Copilot"; 6 regras reduced motion; bolha de chat fixa. 375: o banner ocupa a dobra (h1 só a
623 px). Capturas: [d](https://drive.google.com/file/d/1gFb6_W0KliBOi6USRun3FMRLq8q30f3e/view) · [375](https://drive.google.com/file/d/1oi7nPJArx5ew2Ll4OrvCR14vQ0TJiGfV/view).

### 3.4 Samsung (samsung.com/br)
"Skip to content" **em inglês** num site pt-BR (alvo existe); 0 regras reduced motion; herói ilustrado; formulários de
login POST para `account.samsung.com` já no DOM. 375: "Navegação" com `aria-expanded=false` ✓. Capturas: [d](https://drive.google.com/file/d/14YbJFirsqhnB1mr2W8ktkLzRsD5MJNDu/view) · [375](https://drive.google.com/file/d/15atLuuMyBTOT2BEnA4Mlo3UZ43LUcIq1/view).

### 3.5 Datadog (datadoghq.com)
Faixa de anúncio; h1 "AI-Powered Observability and Security"; par em caixa alta "FREE TRIAL" + "SEE THE PLATFORM";
**mockup de painel denso logo abaixo** (KPIs grandes coloridos + mapa de calor); vídeo em autoplay; 26 regras reduced
motion; 1 campo sem rótulo. 375: corpo 22 px; "Toggle navigation" ✓. Capturas: [d](https://drive.google.com/file/d/1nrl-4QKBCfsoP8_oELdYITSDde99gcCL/view) · [375](https://drive.google.com/file/d/1z0EbNH2jTuhc8c2qRCYRtC2Awwng9_Ha/view).

### 3.6 Netlify (netlify.com)
Cabeçalho sticky; "Skip to content" ✓; botões do menu com nome explícito ("Toggle platform submenu"); newsletter POST; 9
regras reduced motion. 375: banner de cookies fixo no rodapé com **"Rejeitar Todos" antes de "Aceitar"**; "Toggle main
menu" ✓. Capturas: [d](https://drive.google.com/file/d/1bl93zmKwofQq2h0jlAtzFhUptTlM2dM4/view) · [375](https://drive.google.com/file/d/146M9p7GQqaDtLGgwZJELWcfyvKUAirNw/view).

### 3.7 RD Station (rdstation.com) — Brasil
O h1 do HTML é "Conheça os produtos da RD Station", mas o título visível do herói é "Você decide e a IA da RD faz
acontecer" (o h1 real fica a 1.283 px no celular); 21 `nav`; 10 CTAs de vendas/demonstração; 8 formulários GET com `utm`
na `action`; sem "pular"; 0 reduced motion. 375: herói limpo — selo, título, **um** CTA "Começar com IA", diagrama dos três
produtos, seta "Próxima seção"; botão de menu sem `aria-expanded`. Capturas: [d](https://drive.google.com/file/d/1VmRyl68nwyvOpbFGX7pzSXQSoV4beUSX/view) · [375](https://drive.google.com/file/d/164uB2mxPiL6NPyVvxOUinU-5Q9rsuoNx/view).

### 3.8 Notion (notion.com)
Redireciona sozinho para `/pt`; h1 "Onde equipes e agentes Pensam juntos." com a palavra trocando por animação; "Instale o
Notion gratuitamente" + "Peça uma demonstração"; mockup do produto + faixa de logos; 15 regras reduced motion. Preços:
4 planos, mensal/anual, selo "Recomendado", **17 `<details>`** na comparação, US$ mesmo em `/pt`. 375: menu sem
`aria-expanded`. Capturas: [d](https://drive.google.com/file/d/1BioX6wbc8byEXc3BrwBCSzGmnl3r_jWf/view) · [375](https://drive.google.com/file/d/17-UFJd3RX_tQa_r8tDy1VhW9UExQcNvh/view).

### 3.9 Figma (figma.com)
"Skip to main content" ✓; o herói é montado por script (a captura no 1º segundo saiu em branco); troca para `/pt-br` com
`?context=localeChange`. Preços: alternância mensal/anual, **"Select plan" três vezes** (mesmo nome em botões diferentes),
FAQ. 375: "Open navigation menu" ✓. Capturas: [d](https://drive.google.com/file/d/1heeLuGHvonWBffkQr7FZny5sVgzra1yW/view) · [375](https://drive.google.com/file/d/1anLwQQ3rcMGDl5YVUwGdF0tZdlyJZwZE/view).

### 3.10 Framer (framer.com)
Tema escuro; h1 longo; "Get started for free" + "Download app" + selo "New: Framer MCP"; **12 campos visíveis sem rótulo**;
0 reduced motion. 375: **corpo 12 px**, 4 alvos < 24 px, banner de cookies fixo, sem botão de menu. Capturas: [d](https://drive.google.com/file/d/1DwzWsYACyScjgTUvnsCF-S0Jb_XHgxl6/view) · [375](https://drive.google.com/file/d/1wSBPV5Bl18Yufsl5HB785tAbCujmDEny/view).

### 3.11 Webflow (webflow.com)
"SKIP TO MAIN CONTENT" ✓; quatro CTAs de entrada no topo; banner de cookies no canto; 7 regras reduced motion. 375: o
"menu" é uma **`DIV` com `aria-expanded`**; **seis botões chamados "Open Dialog"**. Capturas: [d](https://drive.google.com/file/d/1Yi4K1hgVpaVg5V8Q9lQ--Qm5NNz7lu5r/view) · [375](https://drive.google.com/file/d/1h5NcZnbghzg2D8KQPpYtcRTxiSf4NU9L/view).

### 3.12 GitHub (github.com)
`?locale=pt-br`; "Skip to content" ✓; h1 "O futuro do desenvolvimento de software acontece em conjunto"; **o cadastro do
herói é um campo de e-mail num `<form method="get" action="/signup">`** — funciona sem JS, mas o e-mail vai para a URL;
**48 regras reduced motion e 37 `color-scheme`** (as maiores entre os sites de produto); menu com item + descrição curta.
375: faixa "Universe 2026 · Save your seat · Close"; "Toggle navigation" ✓; corpo 14 px. Capturas: [d](https://drive.google.com/file/d/1NqhAEJA737USY8CW4veWbnGiNz4LuiWy/view) · [375](https://drive.google.com/file/d/1FWVVBXeYe5j_h-F5TubGux48EGbtSNJj/view).

### 3.13 Atlassian (atlassian.com)
"Skip to content" ✓; h1 "Discover the power of knowing" com entrada em fade; "Get started with Jira" + "Contact us";
banner de cookies com **"Rejeitar todos"**. 375: "Toggle Menu" sem `aria-expanded`. Capturas: [d](https://drive.google.com/file/d/1ZY4-PP6JDyFuYcD3kItT_VJZ6m5UId7X/view) · [375](https://drive.google.com/file/d/16Zk6T2JQ4qULqeM8mS-HN5uZEBH1XO8K/view).

### 3.14 Slack (slack.com/intl/pt-br)
**"IR PARA O CONTEÚDO PRINCIPAL" aponta para `#main_focusable`, que não existe**; h1 "Sua equipe e agentes de IA
trabalhando lado a lado"; **20 vídeos em autoplay**; 11 CTAs de vendas. Preços: "COMEÇAR" 4× igual, comparação em
`<table>`, FAQ, **moeda misturada ("$7,25" e "US$4,35")**, cookies sem "Rejeitar" no primeiro nível. 375: **botão "Pausar
animação"** na dobra; barra de abas fixa no rodapé. Capturas: [d](https://drive.google.com/file/d/1PQOfTGyHhI-fp8YJV4ceLYmCEWNG5_CG/view) · [375](https://drive.google.com/file/d/1KHz2OUWCC_Ljna0f-vc0Co082RSZf_Ul/view).

### 3.15 Dropbox (dropbox.com)
"Pular para conteúdo principal" ✓; h1 "Trabalhe com muito menos esforço"; **um só CTA** + mockup; 32 regras reduced motion.
Planos: alternância pessoal × equipes, selo "Melhor valor", **primário "Avaliação grátis" + secundário em texto "ou compre
agora"**, comparação em `<table>`, US$ no Brasil. Capturas: [d](https://drive.google.com/file/d/1DnndnyMmEmmkMXgBPqUkJKH6NuoSKeFa/view) · [375](https://drive.google.com/file/d/1mzCEEKvtk1GEZIPPEMY1ZN0u_U3MVzIn/view).

### 3.16 Airtable (airtable.com)
**Campo de prompt de IA no herói** ("Try it now" + chips de casos de uso) em vez de um botão; menu com item "MCP — Work
from Claude or ChatGPT"; **191 regras reduced motion** (recorde da amostra); 28 `nav`; sem "pular". 375: "Open side menu" ✓;
corpo 20 px. Capturas: [d](https://drive.google.com/file/d/1w1BXPwdtWScxW_Oq1HI_xvfmacCFU_GE/view) · [375](https://drive.google.com/file/d/1A-8felIw9GX6cBl8iZ3lwE8XPzKg19Cc/view).

### 3.17 Superhuman (superhuman.com)
**Nenhum h1**; três produtos (Go, Mail, Docs) em cartões; banner de cookies grande; 0 reduced motion; 2 vídeos. 375:
carrossel com "Next slide"; cartão fixo no rodapé; menu sem `aria-expanded`. Capturas: [d](https://drive.google.com/file/d/1PLx5WcM5aCFpmJzqRnrQHStu4mnrn1Z1/view) · [375](https://drive.google.com/file/d/1Y-URAr6yfJUH1_4k5gXK-GzYug407Nkl/view).

### 3.18 Raycast (raycast.com)
**Nenhum landmark** (main, nav, header e footer = 0); tema escuro; h1 "Your shortcut to everything."; um CTA
"Download for Mac"; 2 campos sem rótulo. 375: sem botão de menu (os 10 links quebram linha no topo). Capturas: [d](https://drive.google.com/file/d/1Fmh2H1ePP53BOdjeUPP6nTOZaA1DR8DG/view) · [375](https://drive.google.com/file/d/1l4wL5DQHRdG651HheJC0CI3ykoB6_ydQ/view).

### 3.19 Anthropic (anthropic.com)
"Skip to main content" ✓; **h1 = parágrafo inteiro da missão**; 102 regras reduced motion; só 4 imagens; tipografia
serifada e muito respiro; "Try Claude". 375: "Open menu" ✓. Capturas: [d](https://drive.google.com/file/d/1vycBc36exsXU27tJYe50y3mPwHFQLai_/view) · [375](https://drive.google.com/file/d/19I3aLY6lkywii3RX0B9Nv6p_yXFkVnZY/view).

### 3.20 Cloudflare (cloudflare.com/pt-br)
**Telefone de vendas no topo**; h1 com palavras destacadas em cor; 11 CTAs de vendas e 8 de cadastro; 0 reduced motion;
sem "pular"; 4 imagens sem `alt`. 375: "Comece gratuitamente" + "Ver preços"; menu sem `aria-expanded`. Capturas:
[d](https://drive.google.com/file/d/1dnu0snHQjP_89PoXB9Il8xl9RO9wpDzv/view) · [375](https://drive.google.com/file/d/1iTA3RHbK32MRPloo3KE1AXDAPbWmCkdx/view).

## 4. Apps e plataformas (fichas) — [OBSERVADO na loja / LIDO na doc] 2026-10-23

> Painéis logados não se veem sem conta: o estudo é pela ficha do Google Play (nota, alcance, data, **rótulo de segurança
> dos dados** declarado pelo desenvolvedor) e pela documentação oficial dos padrões que interessam. Nada instalado.

| App | O que a loja declara sobre dados | Padrão estudado na doc oficial |
|---|---|---|
| Notion | compartilha informações pessoais, atividade +2 | `/` abre blocos com filtro; Markdown inline e no início da linha; `@`, `[[`, `+`; a doc ensina por "Most popular" |
| Figma | compartilha local, pessoais +4 | menu de ações por texto; painel de atalhos (Ctrl+Shift+?) por categoria, **destaca os já usados**, atualiza enquanto a pessoa testa |
| Linear | **não compartilha e não coleta nada** | modelo workspace → times → issues (triagem) → projetos → ciclos → **visões (não alteram o trabalho)** |
| Slack | compartilha só desempenho do app | notificações: "Tudo" × "Menções e DMs", exceções por canal, palavras-chave, agenda de horários, pausar |
| Discord | compartilha identificadores do aparelho | — |
| Zoom Workplace | não compartilha | — |
| Google Docs | não compartilha | — |
| Gmail | não compartilha | **"Cancelar envio"**: 5, 10, 20 ou 30 s; aviso no canto com "Desfazer" e "Exibir mensagem" |
| Microsoft Teams | compartilha informações pessoais | — |
| Trello | não compartilha | — |
| Asana | compartilha pessoais + identificadores | — |
| Miro | compartilha pessoais, atividade, identificadores | — |
| Canva | não compartilha (coleta financeiras) | — |
| VS Code | (sem app Android) | Command Palette: `Ctrl+Shift+P`; `?` lista o que dá para digitar; `Ctrl+P` arquivos; paleta reposicionável |
| Raycast | (sem app Android) | Action Panel `Ctrl+K`: Enter = primeira ação, **atalho escrito à direita de cada ação**, busca nas ações |
| 1Password | compartilha pessoais + desempenho | — |
| Todoist | não compartilha | Quick Add (Q): linguagem natural; `#` projeto, `/` seção, `!` lembrete, `p1–p3`; **clicar na palavra reconhecida a devolve a texto** |
| Calendly | não compartilha | — |
| Jira Cloud | compartilha pessoais, atividade +2 | `?` mostra os atalhos; C cria; J/K; **dá para desligar os atalhos** |
| HubSpot | compartilha pessoais, atividade, desempenho | — |

**Contagem do rótulo de dados (18 apps com ficha):** 8 declaram **não compartilhar** com terceiros (Linear, Zoom, Google
Docs, Gmail, Trello, Canva, Todoist, Calendly); 10 compartilham alguma categoria; **só o Linear declara não coletar nada**
[OBSERVADO].

## 5. Padrões transversais [INFERÊNCIA sobre contagens MEDIDAS/OBSERVADAS]

1. **O celular não quebra mais; o que quebra é a semântica.** 0 de 20 sites com rolagem lateral a 375 px, mas só **8 de
   20** expõem o estado do menu (`aria-expanded`) corretamente; 7 têm botão de menu sem estado, 1 usa `DIV`, 4 nem têm
   botão detectável.
2. **"Pular para o conteúdo" é minoria e às vezes mente:** funciona em 9 de 20; falta em 10; no Slack aponta para um alvo
   que não existe. Somado ao doc 25 (Americanas), são 2 grandes marcas com o atalho quebrado.
3. **h1 é tratado como enfeite:** ausente (Superhuman), diferente do título visível (RD Station), parágrafo inteiro
   (Anthropic), oculto com o nome da marca (Apple, Samsung) — 5 de 20.
4. **Movimento reduzido é desigual:** 5 de 20 com zero regras `prefers-reduced-motion` (Samsung, RD Station, Framer,
   Superhuman, Cloudflare); 5 com 25 ou mais (Airtable 191, Anthropic 102, GitHub 48, Dropbox 32, Datadog 26). Só o
   Slack, com 20 vídeos em autoplay, mostra **"Pausar animação"** na dobra.
5. **O par "grátis + falar com vendas" é o padrão do SaaS:** 11 de 20 heróis; só 4 têm um CTA único (Google Store,
   Dropbox, Raycast, Anthropic). A versão celular da RD Station mostra que dá para cortar para um.
6. **IA virou a primeira frase:** 9 de 20 h1 ou subtítulos falam de IA ou agentes; 3 citam MCP na home (Framer, Airtable,
   GitHub); a Airtable troca o botão por um campo de prompt.
7. **Consentimento honesto ainda é exceção:** 3 de 20 dão "Rejeitar" no primeiro nível e no mesmo peso (Microsoft,
   Netlify — "Rejeitar Todos" primeiro —, Atlassian); o banner da Microsoft cobre a dobra inteira no celular.
8. **Nome acessível repetido é comum em lista de opções:** "Select plan" 3× (Figma), "COMEÇAR" 4× (Slack), "Open Dialog"
   6× (Webflow), "Comece já" 2× (Notion) — quem usa leitor de tela ouve a mesma coisa para destinos diferentes.
9. **Preço em dólar no Brasil e moeda inconsistente:** Notion, Dropbox e Slack mostram US$ nas páginas em português; o
   Slack mistura "$7,25" e "US$4,35" na mesma tabela.
10. **Vazio tem tipo e uma ação só** em todos os design systems lidos (PatternFly, Pajamas, Cloudscape, Grafana, Supabase):
    primeiro uso, sem resultados (com "Limpar filtro"), sem acesso, configuração necessária; erro nunca vira vazio; o
    primário do cabeçalho some enquanto o vazio o mostra (Grafana).
11. **Atalho bom se ensina sozinho e pode ser desligado:** o atalho aparece escrito ao lado da ação (Raycast), o painel
    destaca o que já foi usado (Figma), `?` mostra a lista (VS Code, Jira) e tecla única pode ser desligada (Jira) — este
    último é exigência da WCAG 2.1.4 para atalho de um caractere [LIDO WCAG; INFERÊNCIA na ligação].
12. **Rótulo de dados é comparável:** 8 de 18 apps declaram não compartilhar dados; o Linear não coleta nada — o
    formato do Google Play (o que coleta, o que compartilha, criptografia, como pedir exclusão) é um modelo de resumo de
    privacidade.

## 6. Erratas, nuances e confirmações (2026-10-23)
- **Doc 23 §6 (c)6 "desfazer em vez de confirmar":** confirmado pelo Gmail (janela configurável de 5–30 s, aviso com
  "Desfazer") e pelo Todoist (desfazer a interpretação de uma palavra) [LIDO].
- **Doc 24 (b)6 "busca da gestão com escopo":** é também a versão sem JS de uma paleta de comandos (cmdk, VS Code,
  Raycast exigem JS) — a mesma página pode listar destinos e ações [INFERÊNCIA].
- **Doc 25 §5 item 3 ("pular para o conteúdo"):** confirmado como frágil — Slack com alvo inexistente.
- **Doc 20 (Linear, Stripe, Geist como sites):** não repetidos; o Linear aparece aqui só como app e como "Method" (link).
- **Plano da rodada 6:** Salesforce Lightning Design System não foi lido (página só com JS); Liveblocks não clona no
  Windows (nome de arquivo com `*`) — registrado no MD 27.
- Nenhuma contradição com os docs 10–26.

## 7. Fontes (acessadas em 2026-10-23)
- **Repositórios** (commits na tabela do topo): `refine/packages/{core,refine-ui/README.md}`;
  `react-admin/packages/ra-ui-materialui/src/list/{Empty.tsx,filter/AddSavedQueryDialog.tsx}`; `cmdk/cmdk/{src/index.tsx,package.json}`;
  `driver-js/{license,packages/driver/src/{checklist.ts,checklist.css,hints.css}}`; `novu/packages/js/{package.json,src/ui/components}`;
  `novel/packages/headless/package.json`; Liveblocks pela API do GitHub (`packages/liveblocks-react-ui/{package.json,src/components}`, `LICENSE`);
  `docusaurus/packages/docusaurus-theme-classic/src/theme`; `grafana/packages/grafana-ui/src/components/EmptyState/EmptyState.mdx`;
  `supabase/packages/ui-patterns/src/{EmptyStatePresentational,FilterBar,CommandMenu}`.
- **Dados:** `npm view` (versões, datas, licenças); API do GitHub; aperto de mão com `04_recursos/ferramentas/mcp-aperto-de-mao.mjs`
  (cache do npm no scratchpad); medição com `04_recursos/ferramentas/medir-repo.py`.
- **Links:** useronboard.com (+ `/user-onboarding-teardowns/`); linear.app/method (+ `/introduction`);
  patternfly.org/components/empty-state/design-guidelines; cloudscape.design/patterns/general/empty-states/;
  fluent2.microsoft.design/content-design; saaspages.xyz; appcues.com/blog/user-onboarding-ui-ux-patterns;
  pendo.io/product-benchmarks/; design.gitlab.com/patterns/empty-states; intercom.com/blog.
- **Sites:** homes nas URLs das fichas + `notion.com/pricing`, `figma.com/pricing`, `slack.com/intl/pt-br/pricing`,
  `dropbox.com/plans`.
- **Apps:** `play.google.com/store/apps/details?id=<pacote>&hl=pt_BR&gl=BR` para `notion.id`, `com.Slack`,
  `com.figma.mirror`, `app.linear`, `com.discord`, `us.zoom.videomeetings`, `com.google.android.apps.docs.editors.docs`,
  `com.google.android.gm`, `com.microsoft.teams`, `com.trello`, `com.asana.app`, `com.realtimeboard`, `com.canva.editor`,
  `com.onepassword.android`, `com.todoist`, `com.calendly.app`, `com.atlassian.android.jira.core`, `com.hubspot.android`;
  docs: code.visualstudio.com/docs/getstarted/userinterface, support.google.com/mail/answer/2819488,
  slack.com/help/articles/201355156, linear.app/docs/conceptual-model, todoist.com/help (Quick Add),
  help.figma.com (atalhos), manual.raycast.com/action-panel, notion.com/help/keyboard-shortcuts,
  support.atlassian.com (atalhos do Jira).
- **Capturas:** `node 04_recursos/ferramentas/capturar-telas.mjs --rodada=06` (Chrome headless), 40 PNGs no Drive `capturas/`
  (nenhum bloqueio nesta rodada).
- **Produto real (só leitura):** Estudo de caso num produto real (Next + RSC; só leitura, 2026-10-23); detalhes do produto omitidos (MANIFESTO §3).

---

## 8. Lições gerais para painéis e áreas logadas (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico e abria com o
> que o produto já tinha (componentes de estado, lista de pendências, backlog). O MANIFESTO §3 proíbe estudo "para um
> cliente". Ficam as recomendações, com as marcas e os componentes citados, escritas para qualquer painel com listas,
> estados vazios, menus e uma área de gestão. Antes/depois no MD de execução da frente F.

### (a) MCPs e CLIs
1. **Nenhum MCP novo por padrão.** O Supabase MCP só faz sentido se o produto usar Supabase (confira nos manifestos de
   dependências antes). Para registro, a forma segura:
   ```json
   "supabase": {
     "command": "npx",
     "args": ["-y", "@supabase/mcp-server-supabase@0.13.0", "--read-only", "--project-ref=${SUPABASE_PROJECT_REF}"],
     "env": { "SUPABASE_ACCESS_TOKEN": "${SUPABASE_ACCESS_TOKEN}" }
   }
   ```
2. **Checagem de nomes repetidos no QA** (complementa o script de "superfície pública" do doc 25 (a)2, ~15 linhas a mais):
   em cada tela auditada, listar links e botões **com o mesmo nome acessível e destinos diferentes** (o "Select plan" 3×
   do Figma, o "Open Dialog" 6× do Webflow). O alvo típico são as tabelas com "Ver"/"Abrir" por linha — insumo direto
   para ações por linha com nome único.

### (b) Componentes e pacotes
1. **Componente de estado vazio com tipo** (`tipo="primeiro-uso" | "sem-resultados" | "sem-acesso" | "aguardando"`), um
   ícone fixo por tipo (Lucide: `Sparkles`/`SearchX`/`Lock`/`Clock`), título curto e **uma** ação:
   - `sem-resultados` traz sempre "Limpar filtros" (link para a URL sem query) — Cloudscape;
   - `sem-acesso` explica quem pode liberar ("Peça ao gestor da sua conta") — Pajamas;
   - erro nunca usa o estado vazio (já é um componente de erro).
   Sem JS, sem `style`.
2. **Não adotar:** cmdk (JS, parado), Driver.js/Shepherd (tour exige JS; Shepherd é AGPL), Novu e Liveblocks (serviço
   externo + JS), Refine/React Admin (SPA). Docusaurus fica como modelo, não como pacote.

### (c) Regras para um sistema de design
1. **Primário duplicado some com o vazio** (Grafana): se a página tem "Nova indicação" no cabeçalho e a lista está vazia
   mostrando o mesmo botão, o do cabeçalho não aparece enquanto o vazio estiver na tela. Mantém "um primário por tela".
2. **O rótulo do botão do vazio é o mesmo do botão normal** (Cloudscape): "Nova indicação" nos dois lugares, nunca
   "Comece agora" num e "Indicar" no outro.
3. **Nome acessível único em ações repetidas:** botão ou link repetido por linha ou cartão leva o objeto no nome
   ("Ver indicação de Maria Souza", com o objeto em `sr-only` se o visível for só "Ver"). Complementa o doc 25 (c)1 (objeto
   e valor no botão de envio) e prepara ações por linha.
4. **Nada direcional no texto** (Fluent 2): nunca "clique no botão abaixo", "à direita", "acima" — no celular a ordem
   muda; diga o nome do botão ou da seção.
5. **Atalho de teclado, se um dia houver** (Jira, Raycast, VS Code; WCAG 2.1.4): nunca tecla única sem modificador sem
   opção de desligar; o atalho aparece escrito ao lado da ação (com `<kbd>`); `?` não é necessário — a lista fica numa
   página de ajuda.
6. **Visões não alteram o trabalho** (Linear): filtro, ordenação e agrupamento ficam na URL e nunca mudam dado; nenhuma
   tela de lista grava preferência sem a pessoa pedir.

### (d) Padrões de grandes marcas para painéis (sem JS obrigatório, CSP estrita)
1. **"Primeiros passos" com progresso** (Appcues checklist, Driver.js 1.10, painéis de SaaS): acima da lista de
   pendências, um bloco "Primeiros passos · 2 de 5" só enquanto a ativação não terminar — cadastro completo, dados de
   recebimento validados, treinamento obrigatório, **link copiado ou QR baixado**, primeira indicação. Calculado no
   servidor; some sozinho quando chega a 5 de 5; "Ocultar" por POST se a pessoa quiser. Diferença das pendências: mostra
   também o que já foi feito, para a pessoa ver o caminho.
2. **Visões salvas da gestão** (React Admin "consultas salvas", Jira filtros, Linear views): na administração, "Salvar
   esta visão" grava nome + URL de filtros (POST); a lista "Minhas visões" vira links no topo da tabela. Sem JS, sem
   estado no cliente; depende de uma tabela no servidor.
3. **Resumo de dados no formato de rótulo** (Google Play "Segurança dos dados"; Linear "nenhum dado coletado"): no topo da
   página de Privacidade, quatro linhas fixas — o que coletamos, com quem compartilhamos, como protegemos em trânsito e
   em repouso, como pedir exclusão — com link para o texto completo. Texto apenas; complementa o "Em resumo" do doc 24
   (b)3.
4. **Novidade marcada no menu** (GitHub "Novo", Framer "New: MCP"): item de menu com selo "Novo" por 30 dias, ligado a uma
   página de novidades. Selo é texto (não só cor); some pela data no servidor.
5. **Comparação de modalidades em `<table>` com `<details>` por recurso** (Notion 17 `<details>`, Dropbox e Slack com
   `<table>`): se uma página pública de "tipos" ou "planos" crescer, comparação em tabela real (`th scope`), com a
   explicação de cada linha num `<details>`, e **um** botão por coluna com nome único ("Quero ser parceiro Indicador").
6. **Consentimento honesto, se houver cookie não essencial** (Microsoft, Netlify, Atlassian): "Rejeitar" e "Aceitar" no
   mesmo peso e no mesmo nível, banner que não cobre a dobra no celular. A regra vale para o dia em que entrar métrica
   com cookie de terceiros [NÃO CONFIRMADO: depende de cada produto estar sem cookie de terceiros em produção].

**Ordem sugerida:**
1. (c)1–(c)4 e (b)1 — texto e um componente, só front.
2. (a)2 junto do script do doc 25 e de ações por linha (nomes únicos por linha).
3. (d)1 "Primeiros passos" — depende de um campo novo na resposta do painel (link copiado, primeira indicação).
4. (d)3 resumo de dados na Privacidade e (d)4 selo "Novo".
5. (d)2 visões salvas e (d)5 comparação, quando a gestão e a página pública forem revistas.

Conceitos que generalizam estas lições: [29 — estados e retorno](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md), [31 — primeiro uso](../../03_conhecimento/design/conceitos/31-primeiro-uso.md), [32 — busca e filtros](../../03_conhecimento/design/conceitos/32-busca-e-filtros.md), [27 — ações e affordance](../../03_conhecimento/design/conceitos/27-acoes-e-affordance.md), [23 — dados densos](../../03_conhecimento/design/conceitos/23-dados-densos.md), [25 — arquitetura de informação e navegação](../../03_conhecimento/design/conceitos/25-arquitetura-de-informacao-e-navegacao.md).

---

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Ênfase e ponto focal](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../../03_conhecimento/design/conceitos/11-gestalt.md) — Design gráfico
- [Hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md) — Design gráfico
- [História e direção estética](../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md) — Design gráfico
- [Estados e retorno (vazio, carregando, sucesso, parcial)](../../03_conhecimento/design/conceitos/29-estados-e-retorno.md) — UX design
- [Primeiro uso (onboarding sem tour, ajuda puxada)](../../03_conhecimento/design/conceitos/31-primeiro-uso.md) — UX design
- [Benchmarking e repertório](../../03_conhecimento/design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
<!-- indice:fim -->
