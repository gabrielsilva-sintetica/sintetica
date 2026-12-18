# MD de execução — `27-rodada6-repos-links-sites-apps`

```
Projeto:     aprendizado_frontend (super-repositório de front-end/UX)
Branch:      rodada-06 (git, na própria pasta)
Assignee:    Claude Code — chat orquestrador (as sessões paralelas foram recusadas pelo ambiente neste turno; ver MD 36 T5)
Packet:      instrucoes/brief-rodada-repos-links-sites-apps.md com R=6, NN=27, tema "Tecnologia e SaaS: onboarding,
             painéis e produtividade"; pedido do humano: "programe mais 3 rodadas de pesquisas (...) e some também na
             busca de cada rodada 20 sites de grandes marcas de e-commerce, tecnologia, moda ou arte, assim como 20
             apps/programas/plataformas dos mesmos setores de grande magnitude (para absorver layout, qualidade de uso, etc)"
Ref_commit:  43d5e4e (main depois da rodada 5)
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: pronta para merge
```

## Aceite
- [ ] `27_rodada6_repos_links_sites_apps.md` com 10 repositórios, 10 links, 20 sites de grandes marcas (1440 e 375 px), 20 apps (sem instalar), MCPs por aperto de mão quando houver; formato do METODO §12 (modelo: doc 25).
- [ ] Nada repetido dos docs 10–26, `05_terceiros/repos_ref/MANIFESTO.md` e `04_recursos/links/`.
- [ ] Capturas no Drive `capturas/` (`r06-*`), listadas aqui.
- [ ] Aplicações para a K2CON em (a)–(d), sem repetir o que já tem nem as listas já repassadas.
- [ ] Scratchpad limpo.

## Ler (e só isto)
- `METODO_DE_PESQUISA.md`, `PLANO_DE_RODADAS.md` (rodada 6), `instrucoes/brief-rodada-repos-links-sites-apps.md`.
- `05_terceiros/repos_ref/MANIFESTO.md`, `04_recursos/links/*.md` (não repetir); doc 25 (formato).
- K2CON, só leitura: `docs/arquitetura/DESIGN_SYSTEM.md`, backlogs `*--MELHORIAS.md`, telas do painel do Portal.

## Touch
- `27_rodada6_repos_links_sites_apps.md` (novo), este MD, clones novos em `05_terceiros/repos_ref/`, PNGs `r06-*` no Drive.

## Do not touch
- `C:\dev\K2CON\**`; docs existentes; arquivos gerais (o orquestrador mexe só no fim da rodada).

## Tópicos

### T1 — Repositórios (10)
Estado: feito
Log:
- 2026-10-23 — Clones rasos/sparse: refine (`packages/core`, `refine-ui`, `kbar`), react-admin (`ra-core`, `ra-ui-materialui`), cmdk, driver-js (inteiro), novu (`packages/js`, `react`), novel, docusaurus (`theme-classic`, `theme-search-algolia`), grafana (`packages/grafana-ui/src/components`), supabase (`apps/studio/components/{interfaces/Home,ui}`, `packages/ui-patterns`).
- 2026-10-23 — **Liveblocks sem clone:** o repositório tem um arquivo chamado `docs/pages/get-started/*.prompt.md`; o Git no Windows recusa o caminho até com `--no-checkout` + sparse. Lido pela API do GitHub (licença, componentes, `package.json`), como o plano pedia ("só leitura do padrão"). Primeiro clone apagado (o checkout tinha saído do sparse).
- 2026-10-23 — Medição com o script novo `04_recursos/ferramentas/medir-repo.py` (o mesmo critério para as próximas rodadas). npm: `driver.js` 1.10.2 (≥ 2 semanas: 1.9.0), `shepherd.js` é **AGPL-3.0** (motivo de ficar com o Driver.js), `cmdk` 1.1.1 parado desde 2025-03, `novel` 1.0.2 parado desde 2025-01, `@refinedev/core` npm 5.0.12 (main 5.2.0), `@docusaurus/core` 3.10.2 (main 4.0.0).
- 2026-10-23 — MCP: `@supabase/mcp-server-supabase@0.13.0` (a 0.14.0 tem 9 dias) com `--read-only --project-ref` e token fictício → 13 ferramentas (inclui `execute_sql`, em modo leitura). Sem MCP oficial em npm: Novu, Refine, Liveblocks, Grafana (o de Grafana é Go).

### T2 — Links (10)
Estado: feito
Log:
- 2026-10-23 — UserOnboard (67 teardowns), Linear Method, PatternFly 6.7 empty state, **Cloudscape** (substitui o Salesforce Lightning, cuja página só carrega com JS e não foi lida), Fluent 2 content design, SaaS Pages (1.200+ capturas por bloco), Appcues (padrões de onboarding, 2026-06-09), Pendo Product Benchmarks (9 KPIs, 6.800 apps), GitLab Pajamas empty states, Intercom blog (hoje quase só agentes de IA). `llms.txt`: 200 em linear.app, cloudscape, fluent2, appcues, pendo, intercom (conferir se é texto ou página).

### T3 — Sites (20) e capturas
Estado: feito
Log:
- 2026-10-23 — Trocas no plano: Linear, Stripe e Vercel (já no doc 20) → Datadog, Netlify, RD Station (Brasil). Google Store sem versão BR (estudada a dos EUA; capturas do seletor de região, que é o que um brasileiro vê).
- 2026-10-23 — Navegador embutido a 1440 px e 375 px (preset mobile), roteiro de extração em JS (landmarks, "pular", h1, CTAs, forms, campos sem rótulo, regras reduced-motion/color-scheme, autoplay, cookies, menu e `aria-expanded`, alvos < 24 px). 4 páginas de preço (Notion, Figma, Slack, Dropbox). Sem login, conta, compra; cookies não aceitos.
- 2026-10-23 — Capturas: `capturar-telas.mjs --rodada=06`, 40/40 OK (nenhum bloqueio, ao contrário da rodada 5), copiadas para `G:\Meu Drive\…\capturas`; links pelo conector (tabela abaixo). Arquivos com data 2026-10-24 (UTC).

### T4 — Apps (20)
Estado: feito
Log:
- 2026-10-23 — WebFetch não lê o Google Play (página truncada); ficha lida no navegador embutido com extrator de texto (nota, avaliações, downloads, atualização, rótulo de dados). Linear está como `app.linear` (não `com.linear`). VS Code e Raycast sem app Android → doc oficial.
- 2026-10-23 — Doc oficial: VS Code (Command Palette), Gmail (cancelar envio), Slack (notificações), Linear (modelo conceitual), Todoist (Quick Add), Figma (atalhos), Raycast (Action Panel), Notion (atalhos), Jira (atalhos). Calendly: página de ajuda 404/redirect; ficou só a loja.

### T5 — Escrever o doc 27
Estado: feito
Log:
- 2026-10-23 — `27_rodada6_repos_links_sites_apps.md`: tabela de clones, §0 (5 tabelas), fichas de links, repos, 20 sites e 20 apps, 12 padrões com contagem, erratas, fontes, aplicações (a)–(d) sem repetir o DS (main `d82ef2a`), as pendências do painel nem as listas dos docs 22–26.

## Uploads no Drive (`capturas/`, pasta `1IRifEgvY5mk6G0C7G0icibzk2pLi17iG`)
| arquivo | link |
|---|---|
| r06-airtable-375-2026-10-24.png | https://drive.google.com/file/d/1A-8felIw9GX6cBl8iZ3lwE8XPzKg19Cc/view |
| r06-airtable-desktop-2026-10-24.png | https://drive.google.com/file/d/1w1BXPwdtWScxW_Oq1HI_xvfmacCFU_GE/view |
| r06-anthropic-375-2026-10-24.png | https://drive.google.com/file/d/19I3aLY6lkywii3RX0B9Nv6p_yXFkVnZY/view |
| r06-anthropic-desktop-2026-10-24.png | https://drive.google.com/file/d/1vycBc36exsXU27tJYe50y3mPwHFQLai_/view |
| r06-apple-375-2026-10-24.png | https://drive.google.com/file/d/1nVg76UGxnm2KoQdjaYUo2H5nWyETk7A6/view |
| r06-apple-desktop-2026-10-24.png | https://drive.google.com/file/d/10otLDfJMR-_8H-gByr1uVyHdvlwrHatF/view |
| r06-atlassian-375-2026-10-24.png | https://drive.google.com/file/d/16Zk6T2JQ4qULqeM8mS-HN5uZEBH1XO8K/view |
| r06-atlassian-desktop-2026-10-24.png | https://drive.google.com/file/d/1ZY4-PP6JDyFuYcD3kItT_VJZ6m5UId7X/view |
| r06-cloudflare-375-2026-10-24.png | https://drive.google.com/file/d/1iTA3RHbK32MRPloo3KE1AXDAPbWmCkdx/view |
| r06-cloudflare-desktop-2026-10-24.png | https://drive.google.com/file/d/1dnu0snHQjP_89PoXB9Il8xl9RO9wpDzv/view |
| r06-datadog-375-2026-10-24.png | https://drive.google.com/file/d/1z0EbNH2jTuhc8c2qRCYRtC2Awwng9_Ha/view |
| r06-datadog-desktop-2026-10-24.png | https://drive.google.com/file/d/1nrl-4QKBCfsoP8_oELdYITSDde99gcCL/view |
| r06-dropbox-375-2026-10-24.png | https://drive.google.com/file/d/1mzCEEKvtk1GEZIPPEMY1ZN0u_U3MVzIn/view |
| r06-dropbox-desktop-2026-10-24.png | https://drive.google.com/file/d/1DnndnyMmEmmkMXgBPqUkJKH6NuoSKeFa/view |
| r06-figma-375-2026-10-24.png | https://drive.google.com/file/d/1anLwQQ3rcMGDl5YVUwGdF0tZdlyJZwZE/view |
| r06-figma-desktop-2026-10-24.png | https://drive.google.com/file/d/1heeLuGHvonWBffkQr7FZny5sVgzra1yW/view |
| r06-framer-375-2026-10-24.png | https://drive.google.com/file/d/1wSBPV5Bl18Yufsl5HB785tAbCujmDEny/view |
| r06-framer-desktop-2026-10-24.png | https://drive.google.com/file/d/1DwzWsYACyScjgTUvnsCF-S0Jb_XHgxl6/view |
| r06-github-375-2026-10-24.png | https://drive.google.com/file/d/1FWVVBXeYe5j_h-F5TubGux48EGbtSNJj/view |
| r06-github-desktop-2026-10-24.png | https://drive.google.com/file/d/1NqhAEJA737USY8CW4veWbnGiNz4LuiWy/view |
| r06-google-store-375-2026-10-24.png | https://drive.google.com/file/d/1VhOU0KSIVJBXxjUhjBwhLNNe3Oq2q1OU/view |
| r06-google-store-desktop-2026-10-24.png | https://drive.google.com/file/d/1pyH3apFRVBQD19HYe0TfsowjFnAkHJoi/view |
| r06-microsoft-375-2026-10-24.png | https://drive.google.com/file/d/1oi7nPJArx5ew2Ll4OrvCR14vQ0TJiGfV/view |
| r06-microsoft-desktop-2026-10-24.png | https://drive.google.com/file/d/1gFb6_W0KliBOi6USRun3FMRLq8q30f3e/view |
| r06-netlify-375-2026-10-24.png | https://drive.google.com/file/d/146M9p7GQqaDtLGgwZJELWcfyvKUAirNw/view |
| r06-netlify-desktop-2026-10-24.png | https://drive.google.com/file/d/1bl93zmKwofQq2h0jlAtzFhUptTlM2dM4/view |
| r06-notion-375-2026-10-24.png | https://drive.google.com/file/d/17-UFJd3RX_tQa_r8tDy1VhW9UExQcNvh/view |
| r06-notion-desktop-2026-10-24.png | https://drive.google.com/file/d/1BioX6wbc8byEXc3BrwBCSzGmnl3r_jWf/view |
| r06-raycast-375-2026-10-24.png | https://drive.google.com/file/d/1l4wL5DQHRdG651HheJC0CI3ykoB6_ydQ/view |
| r06-raycast-desktop-2026-10-24.png | https://drive.google.com/file/d/1Fmh2H1ePP53BOdjeUPP6nTOZaA1DR8DG/view |
| r06-rdstation-375-2026-10-24.png | https://drive.google.com/file/d/164uB2mxPiL6NPyVvxOUinU-5Q9rsuoNx/view |
| r06-rdstation-desktop-2026-10-24.png | https://drive.google.com/file/d/1VmRyl68nwyvOpbFGX7pzSXQSoV4beUSX/view |
| r06-samsung-375-2026-10-24.png | https://drive.google.com/file/d/15atLuuMyBTOT2BEnA4Mlo3UZ43LUcIq1/view |
| r06-samsung-desktop-2026-10-24.png | https://drive.google.com/file/d/14YbJFirsqhnB1mr2W8ktkLzRsD5MJNDu/view |
| r06-slack-375-2026-10-24.png | https://drive.google.com/file/d/1KHz2OUWCC_Ljna0f-vc0Co082RSZf_Ul/view |
| r06-slack-desktop-2026-10-24.png | https://drive.google.com/file/d/1PQOfTGyHhI-fp8YJV4ceLYmCEWNG5_CG/view |
| r06-superhuman-375-2026-10-24.png | https://drive.google.com/file/d/1Y-URAr6yfJUH1_4k5gXK-GzYug407Nkl/view |
| r06-superhuman-desktop-2026-10-24.png | https://drive.google.com/file/d/1PLx5WcM5aCFpmJzqRnrQHStu4mnrn1Z1/view |
| r06-webflow-375-2026-10-24.png | https://drive.google.com/file/d/1h5NcZnbghzg2D8KQPpYtcRTxiSf4NU9L/view |
| r06-webflow-desktop-2026-10-24.png | https://drive.google.com/file/d/1Yi4K1hgVpaVg5V8Q9lQ--Qm5NNz7lu5r/view |

## Sessões

### Sessão 2026-10-23
Tipo: E
Feito: T1–T5. 10 repos (9 clones + Liveblocks pela API), 10 links, 20 sites × 2 larguras + 4 páginas de preço, 20 apps (18 fichas do Google Play + 2 só doc), 1 MCP (Supabase 0.13.0, 13 ferramentas), 40 capturas no Drive.
Não feito: Salesforce Lightning (só JS) → Cloudscape; clone do Liveblocks (nome de arquivo inválido no Windows); ajuda do Calendly (404).
Bloqueios para o humano: nenhum.
Teste rodado? não se aplica (estudo); scripts novos `medir-repo.py` e `capturar-telas.mjs` rodados com sucesso.
Próximo ato (um): orquestrador integra o doc 27 no fim da rodada 6, junto do doc 28.
