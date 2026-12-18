# MD de execução — `22-mais-repos-links`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      22-mais-repos-links (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão filha de local_0a661db4-3973-4b69-b121-b1469d79ed3b; mesma sessão dos docs 17 e 20)
Packet:      pedido da sessão-mãe, 3ª rodada ("mais 10 repositórios e 10 links … aplicar o que for útil de
             aprendizados, MCP, componentes")
Ref_commit:  n/a (sem Git); clones em 05_terceiros/repos_ref/ trazem o próprio commit
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); sem Git, nada a mesclar
```

## Aceite

- [ ] `22_mais_repos_e_links_estudados.md` na raiz, formato dos docs 17/20: 10 repositórios + 10 links, sem repetir docs 15 §1.8, 16–21 (Lighthouse CI e pa11y já estão no doc 14; Every Layout no doc 10).
- [ ] Régua: licença, canal, compatibilidade (Next 16 + React 19.3 + Tailwind 4), sem JS e `style=` por grep, a11y, MCP/`llms.txt`, quando usar/não usar.
- [ ] Aperto de mão (`04_recursos/ferramentas/mcp-aperto-de-mao.mjs`) em cada MCP stdio candidato, com versão fixa de ≥ 2 semanas; registrar servidor, versão e ferramentas como no doc 19 §1.
- [ ] "Aplicações para a K2CON" com três listas: (a) MCPs/CLIs com JSON do `.mcp.json`; (b) componentes/pacotes; (c) regras para o DESIGN_SYSTEM. Sem repetir o main `2c05d8a`, a branch `feat/ux-parceiros-3` nem os backlogs.
- [ ] Nada em `C:\dev\K2CON` (só leitura); nenhum arquivo existente da base editado; nada global; sem subagentes; temporários no scratchpad.
- [ ] Relatório final ≤ 250 palavras.

## Ler (e só isto)

- Doc 19 (formato do aperto de mão) e `04_recursos/ferramentas/mcp-aperto-de-mao.mjs` — lidos.
- Grep dos candidatos nos docs 01–21 e tópicos — feito (ver T1).
- K2CON (só leitura): `arquivo/feat-ux-parceiros-2--MELHORIAS.md`, worktree `feat-ux-parceiros-3` (`MD_EXECUCAO`, `MELHORIAS`, `git status`), `.mcp.json`, `services/parceiros-api/src/email.rs` (cabeçalho), dependências de `apps/parceiros` e `packages/ui`.

## Touch

- `22_mais_repos_e_links_estudados.md` (novo)
- `docs/diario/execucoes/22-mais-repos-links--MD_EXECUCAO.md` (este, novo)
- `05_terceiros/repos_ref/<nome>/` (clones rasos novos)

## Do not touch

- `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md`, docs 01–21, `04_recursos/ferramentas/` (só executar) e qualquer arquivo existente.
- `C:\dev\K2CON\**`.

## Fora de escopo

- Configurar MCP na K2CON (só o JSON proposto); integração no índice (sessão-mãe).

## Tópicos

### T1 — Ler contexto e escolher
Estado: feito
Log:
- 2026-10-23 — Já cobertos na base (não contam): Lighthouse CI (doc 14 §8, doc 11), pa11y (doc 14 §9.3, só citado), Every Layout (doc 10 §4), Smashing só como canal de vídeo (doc 18). K2CON: main `2c05d8a`; worktree `feat-ux-parceiros-3` com `:user-invalid`, reduced motion que reduz, transição de `<details>`, `/novidades`, skill `modern-web-guidance`; backlog aberto B1, B2, B4/B16, B5, B7, B8, B15, B19, B20–B22, B12. `.mcp.json` já tem supabase, vercel, fly, shadcn 4.22.1, next-devtools 0.4.0, playwright 0.0.83, context7 4.3.0. E-mail sai da API Rust (`lettre`, fila `email_saida`, corpo texto); `lucide-react` 1.61.0 já em uso; upload com limite `max_upload_mb` na API.
- 2026-10-23 — Escolha: repositórios = chrome-devtools-mcp, Storybook (a11y + MCP), Style Dictionary, MJML (+ mrml), react-email, Uppy (+ tus), Typst, react-day-picker, DOMPurify (+ ammonia), Tiptap. Links = Inclusive Components, The A11Y Project, Adrian Roselli, Sara Soueidan, web.dev Patterns, MDN Learn, Smart Interface Design Patterns, UI-Patterns, Deque University, Open UI. Varredura de MCP (aperto de mão): chrome-devtools-mcp 1.10.1, a11y-mcp 1.1.0, lighthouse-mcp 0.1.17, figma-developer-mcp 0.13.2; HTTP sem aperto por stdio: Storybook MCP, Figma oficial.

### T2 — Clonar e medir
Estado: feito
Log:
- 2026-10-23 — Clones sparse: `chrome-devtools-mcp` ada7963, `storybook` d394f94 (main = 11.0.0-alpha.8; npm estável 10.6.3), `style-dictionary` 745264a (5.7.0, Node ≥ 22), `mjml` 40ddfbb (5.4.1), `react-email` e0561e1 (6.11.3), `uppy` 234a7a7 (core 6.3.0), `typst` 64c5e8c (0.15.1), `react-day-picker` a3a3cd2 (10.0.2), `dompurify` f75a84f (npm 3.4.17), `tiptap` b1f54b4 (3.30.3 no repo; npm 3.32.0).
- 2026-10-23 — Medido: chrome-devtools-mcp coleta uso por padrão (`--no-usage-statistics`) e manda URLs de trace ao CrUX (`--performance-crux=false`); 7 skills no repo. Storybook MCP = addon HTTP em `/mcp` (docs de componentes, stories, testes via addon-vitest); `@storybook/nextjs-vite` aceita Next 15/16. MJML: `lang` padrão `und`; 12 arquivos com `role="presentation"`; `mrml` (MJML em Rust) 6.0.1 no crates.io. Uppy: `@uppy/form` (melhora um `<form>` existente), locale `pt_BR`, Dashboard com 20 ocorrências de `style`. Typst: PDF marcado (tagged) por padrão, padrões PDF/A e `ua-1`. react-day-picker: 0 `'use client'`, `style` só quando a prop `styles` é passada, locale `pt-BR`. Tiptap: `@tiptap/static-renderer` (HTML sem instanciar editor) e `@tiptap/markdown`. DOMPurify: no servidor exige jsdom. Supabase Storage aceita TUS (blocos de 6 MB). Vercel: 4,5 MB por requisição em Functions/Server Actions (rewrite externo [NÃO CONFIRMADO]).
- 2026-10-23 — Teste [MEDIDO, Chrome 155 headless + `puppeteer-core` 24.10.0 no scratchpad]: com `novalidate`, `:user-invalid` passa a valer depois do clique em enviar e depois de digitar e apagar.

### T3 — Aperto de mão dos MCPs
Estado: feito
Log:
- 2026-10-23 — `chrome-devtools-mcp@1.10.1 --headless --isolated` → servidor `chrome_devtools 1.10.1`, 30 ferramentas; com `--no-usage-statistics --performance-crux=false` + `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1` → igual (30); com `--slim` → 3 (`evaluate`, `navigate`, `screenshot`). `a11y-mcp@1.1.0` → `a11y-accessibility 1.1.0`, 2 (`audit_webpage`, `get_summary`). `lighthouse-mcp@0.1.17` → `lighthouse-mcp 0.1.17`, 2 (`run_audit`, `get_performance_score`). `figma-developer-mcp@0.13.2 --stdio` (chave fictícia só para subir) → `Figma MCP Server 0.13.2`, 2 (`get_figma_data`, `download_figma_images`). Sem aperto por stdio: Storybook MCP (HTTP dentro do Storybook), MCP oficial do Figma (servidor local do app ou remoto).

### T4 — Links
Estado: feito
Log:
- 2026-10-23 — `web.dev/patterns` **404** (seção removida) → trocado por WebAIM. `llms.txt` só em Smart Interface Design Patterns e UI-Patterns (licença CC BY-NC-SA 2.5 DK). Lidos: Roselli "Avoid Default Field Validation" (2019-02-20, atualizado 2026-05-21); Soueidan focus indicators (2021, atualizado 2023-08-27); A11Y Project checklist (Apache-2.0, ©2013–2024); WebAIM Million 2026 (95,9%, 56,1 erros/página); Open UI customizable select (2026-01-22, só Chromium); Inclusive Components (11 artigos, 2017–2018); Deque University (pago + recursos); MDN Curriculum (grátis, atualizado 2025-10).

### T5 — Escrever doc 22 e as três listas
Estado: feito
Log:
- 2026-10-23 — `22_mais_repos_e_links_estudados.md` criado (331 linhas): clones; §0 resumo (repositórios, links, varredura de MCP); §1 links; §2 repositórios; §3 padrões; §4 nuances (doc 20 R1 não vale para formulário com arquivo; `novalidate` não desliga `:user-invalid`; `lighthouse_audit` no chrome-devtools-mcp; web.dev/patterns 404); §5 fontes; §6 aplicações em três listas: (a) chrome-devtools-mcp 1.10.1 com flags de privacidade (JSON pronto) + skill `debug-optimize-lcp`, e o que não instalar; (b) `mrml` + MJML, `ammonia`, HTML imprimível → Typst, Uppy + tus para o Supabase só para arquivo grande, date nativo, Tiptap só se pedirem, Lucide, Style Dictionary só com 2º consumidor, `Intl`; (c) 10 regras (novalidate com B1, upload fora de Server Action, limite dito antes, `role="status"` para sucesso, foco em `outline`, 6 checagens WebAIM, e-mail e PDF acessíveis, select personalizável só em `@supports`, telemetria de MCP).
- 2026-10-23 — K2CON: `git status` do main vazio no fim. A worktree `feat-ux-parceiros-3` estava sendo editada por outra sessão (14 → 15 linhas no `git status` durante o estudo); aqui só houve leitura.

## Sessões

### Sessão 2026-10-23 (3ª rodada)
Tipo: E
Feito: T1–T5. Doc 22 criado; 10 clones rasos novos em `05_terceiros/repos_ref/` (chrome-devtools-mcp, storybook, style-dictionary, mjml, react-email, uppy, typst, react-day-picker, dompurify, tiptap); aperto de mão de 4 MCPs stdio (6 execuções).
Não feito: nada do aceite. Para a sessão-mãe: integrar o doc 22 no `README.md`, no tópico 30 e no README de `docs/diario/execucoes/`; repassar as listas (a)/(b)/(c) do §6 ao chat principal da K2CON.
Bloqueios para o humano: nenhum.
Teste rodado? sim: apertos de mão MCP (`04_recursos/ferramentas/mcp-aperto-de-mao.mjs`) e teste de `:user-invalid` com `novalidate` no Chrome 155 headless (`puppeteer-core` 24.10.0 instalado só no scratchpad). Nada global; nada na K2CON.
Próximo ato (um): na K2CON, (c)4 `role="status"` nas variantes de sucesso/informação do `Alert` e (a)1 no patch de raiz.
