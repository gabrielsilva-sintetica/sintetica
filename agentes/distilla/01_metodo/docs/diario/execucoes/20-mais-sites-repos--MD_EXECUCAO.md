# MD de execução — `20-mais-sites-repos`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      20-mais-sites-repos (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão filha de local_0a661db4-3973-4b69-b121-b1469d79ed3b; mesma sessão do doc 17)
Packet:      pedido da sessão-mãe, 2ª rodada ("mais 10 repositórios, mais 10 sites modernos … e melhora o K2CON")
Ref_commit:  n/a (sem Git); clones em 05_terceiros/repos_ref/ trazem o próprio commit
Aberta em:   2026-10-23
Atualizada em: 2026-10-23
Estado da branch: concluída (2026-10-23); sem Git, nada a mesclar
```

## Aceite

- [ ] `20_mais_sites_e_repos_estudados.md` na raiz, no formato do doc 17: 10 repositórios + 10 sites **sem repetir** docs 15 §1.8, 16 e 17; foco em back-office/área logada (formulários robustos, tabelas, filtros, dashboards, navegação, sem JS / melhoria progressiva).
- [ ] Para cada um: licença, canal de entrega, compatibilidade Next 16 + React 19.3 + Tailwind 4, funcionamento sem JS e atributo `style` (grep quando houver código), a11y, MCP/`llms.txt`, quando usar/não usar.
- [ ] Seção final "Aplicações para a K2CON" só com o que falta (o main `7bd557d` já tem o doc 17 aplicado), ligada ao backlog `feat-ux-parceiros--MELHORIAS.md`.
- [ ] Nada alterado em `C:\dev\K2CON`; nenhum arquivo existente da base editado; nada global; sem subagentes; temporários no scratchpad.
- [ ] Relatório final ≤ 250 palavras com as 5 recomendações mais fortes.

## Ler (e só isto)

- Doc 17 e este formato (já conhecidos nesta sessão).
- K2CON (só leitura): `docs/diario/execucoes/arquivo/feat-ux-parceiros--MELHORIAS.md`, `arquivo/feat-design-system-polimento--MELHORIAS.md`, `docs/arquitetura/DESIGN_SYSTEM.md` (trechos novos), lista de `packages/ui/src/components/`.
- Sites e docs oficiais dos 20 itens; clones rasos em `05_terceiros/repos_ref/` medidos por grep.

## Touch

- `20_mais_sites_e_repos_estudados.md` (novo)
- `docs/diario/execucoes/20-mais-sites-repos--MD_EXECUCAO.md` (este, novo)
- `05_terceiros/repos_ref/<nome>/` (clones rasos novos)

## Do not touch

- `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md`, docs 01–19 e qualquer arquivo existente da base.
- `C:\dev\K2CON\**` (só leitura).

## Fora de escopo

- Vídeos de UX (doc 21, outra sessão); integração no índice (sessão-mãe); implementar na K2CON.

## Tópicos

### T1 — Ler backlog e estado da K2CON
Estado: feito
Log:
- 2026-10-23 — K2CON main `7bd557d` ("Merge feat/ux-parceiros"). Backlog lido: B1 (P0) erro por campo vindo do servidor + resumo; B2 (P0) CNPJ alfanumérico (API); B3 tabela no celular por tarefa; B4 painel com limiares; B5 rastreador de status; B6 erro acima do campo no celular; B7 ações por linha em `<details>`; B8 `popover`/`<dialog>` declarativos; B9 `@container`; B10 processos longos com `<progress>`; B11 roteiro NVDA; B13–B18 restos do doc 17 (button-group/item/kbd, chips de filtro, contrato de URL, painel SVG, `CSPProvider`, vazio por motivo); polimento 9 (ordenação na API), 11 (escala tipográfica), 12 (marca), 17 (portal). Componentes no pacote: 34 (inclui `input-group`, `nesta-pagina`; `estilo.zonaPerigo`, `estilo.chips`).
- 2026-10-23 — Escolha: repositórios = govuk-frontend, moj-frontend, uswds, conform, TanStack Form, TanStack Table, nuqs, primer/react, carbon, visx. Não escolhidos (medido pela API do GitHub): Polaris React **arquivado** (`Shopify/polaris-react-archive`), cmdk movido para `dip/cmdk` sem push desde 2025-10-29, vaul sem push desde 2025-10-03; react-day-picker e Ariakit ativos, mas fora do foco sem JS. Sites = GOV.UK? não (código entra como repositório) → Atlassian, Polaris, Material 3, Apple HIG, Linear, Stripe, Vercel Geist, Mobbin/Refero/Page Flows, Baymard, NN/g.

### T2 — Clonar e medir os 10 repositórios
Estado: feito
Log:
- 2026-10-23 — Clones rasos sparse em `05_terceiros/repos_ref/`: `govuk-frontend` 69b59f5 (v6.6.0), `moj-frontend` c35075a, `uswds` 029d6d7 (v3.14.0), `conform` 363289a (1.21.2), `tanstack-form` 2216fde (1.33.5), `tanstack-table` c14e022 (9.3.1), `nuqs` 3d19541 (npm 2.10.2), `primer-react` 190fafd (38.43.0 + `@primer/mcp` 1.1.2), `carbon` a16813e (`@carbon/react` 1.119.0), `visx` 485c035 (4.0.0).
- 2026-10-23 — Medido: GOV.UK 39 componentes, 13 com JS, 0 `style=` em template e 0 `.style.` em JS; mensagem de erro **entre a dica e o campo** (`input/template.njk`); resumo de erros com `role="alert"` e foco por JS. MOJ 36 componentes, 13 com JS, 0 `style=`; `filter` com filtros selecionados como links "Remove this filter" + "Clear filters"; `progress-bar` (`<ol>` + `aria-current`) e `timeline` (`<time datetime>`) sem JS. USWDS 74 pacotes, 21 com JS; `combo-box` melhora um `<select>` nativo; `step-indicator` com "completed/not completed" para leitor. Conform: "progressive enhancement first", `getZodConstraint` gera `required`/`minLength`/`pattern`; guia Next ainda usa `useFormState`. TanStack Form: `createServerValidate` + `mergeForm`, sem promessa de funcionar sem JS. TanStack Table 9.3.1: 17 features, adaptador React com `'use client'`. nuqs: `nuqs/server` exporta parsers, `createLoader`, `createSerializer` (`clearOnDefault`, `urlKeys`). Primer: 441 arquivos, 4 `'use client'`, 46 `style={`, 204 CSS Modules; MCP com 20 ferramentas (componentes, padrões, tokens, `lint_css`, `review_alt_text`); DataTable com contrato de a11y (`scope="row"`, `colgroup`). Carbon: 147 componentes (Tearsheet, SidePanel, ConditionBuilder, BigNumber, EditInPlace), 0 `'use client'`, Sass obrigatório. visx 4.0: `@visx/registry` (registry GitHub com 16 gráficos, todos com tabela escondida de fallback, mas 17/23 `'use client'` e 17 `style={`), `@visx/a11y` com entrada `server` (`generateDataTableHTML`, `generateChartDescription`, `getChartAriaProps`), `@visx/shape` 51 arquivos e 0 `style={`.

### T3 — Pesquisar os 10 sites
Estado: feito
Log:
- 2026-10-23 — `llms.txt` (scratchpad `dl20/`): 200 em Atlassian (+ `llms-full` 576 KB), Linear, Stripe (docs), Vercel, Mobbin, Refero, Baymard, Carbon, USWDS; 404 em GOV.UK, Primer, Material, Apple, NN/g, Page Flows, Geist (`/geist/llms.txt`); Polaris devolve HTML.
- 2026-10-23 — Lidos: GOV.UK validação ("Error: " no título, resumo com foco, validar no envio, `novalidate` e sem `required`, manter valores); Polaris React **descontinuado** no npm (13.9.5) e repo arquivado; Material Web "maintenance mode" (README); Apple HIG "Charting data" pelo JSON da doc; Linear filtros na URL + MCP `mcp.linear.app`; Stripe Apps: chip sugerido × ativo, toast ≤ 30 caracteres × banner; Geist: `@vercel/geistcn` fora do npm público, Empty State em 4 tipos, StatusDot com `label`; Mobbin (Pro US$ 10–15/mês, MCP pago, 60 req/min), Refero (MCP pago); Baymard (mensagens adaptativas 2023-12-14; inline 2024-01-09); NN/g (tabelas 2022-04-03; erros 2023-05-14); Carbon (status indicators, dashboards, MCP hospedado); ADS MCP (`npx -y @atlaskit/ads-mcp`).
- 2026-10-23 — Baseline (`web-features` 3.44.0): `dialog` amplo; `popover` recente 2025-01-27; invoker commands recente **2025-12-12** (Chrome 135, Firefox 144, Safari 26.2); `::details-content` 2025-09-16; `details name` 2024-09-03; `field-sizing` 2026-06-16; select personalizável e anchor positioning **não** Baseline.

### T4 — Escrever doc 20
Estado: feito
Log:
- 2026-10-23 — `20_mais_sites_e_repos_estudados.md` criado (378 linhas): clones, §0 resumo (repositórios, sites, Baseline), §1 sites, §2 repositórios, §3 padrões, §4 nuances (doc 14 §1.5 × GOV.UK sobre validação nativa; doc 17 P2 confirmado por `::details-content`; doc 17 §2.11 acrescido), §5 fontes, §6 aplicações. Conferido na K2CON (só leitura, grep): `tabela-dados.tsx:72` só `scope="col"`; `campo.tsx` `Rodape` põe descrição e erro depois do controle. `git status` da K2CON vazio ao final.

### T5 — Aplicações para a K2CON
Estado: feito
Log:
- 2026-10-23 — §6 do doc 20, ligado ao backlog: R1 (B1) Server Action intermediária + `useActionState` + padrão GOV.UK; R2 (B6) erro entre dica e campo; R3 (B15+B14) `nuqs/server` com `urlKeys` em português e chips; R4 (B5) MOJ progress-bar/timeline + regras de status da Carbon; R5 (B4+B16) SVG no servidor com `@visx/shape` + `@visx/a11y/server`; R6 (B3+B7) `scope="row"`, `<details>` de ações, lote com `form=`; R7 (B8) Baseline medido; R8 (B18) Geist + toast × banner; R9 detalhes de formulário (opcional explícito, B2 sem apagar letras, inline só depois de R1, combo box USWDS); R10 agentes.

## Sessões

### Sessão 2026-10-23 (2ª rodada)
Tipo: E
Feito: T1–T5. Doc 20 criado; 10 clones rasos novos em `05_terceiros/repos_ref/` (govuk-frontend, moj-frontend, uswds, conform, tanstack-form, tanstack-table, nuqs, primer-react, carbon, visx).
Não feito: nada do aceite. Para a sessão-mãe: integrar o doc 20 no `README.md`, no tópico 30 (tabela, nuances do §4, mapa §2, confiança §4) e no README de `docs/diario/execucoes/`; listar os 10 clones novos.
Bloqueios para o humano: nenhum.
Teste rodado? só medições: grep por script nos clones, consultas ao npm, à API do GitHub e ao `web-features`; nada instalado nem compilado; K2CON só lida.
Próximo ato (um): na K2CON, R2 (mover o erro para entre a dica e o campo no `campo.tsx`) e, em seguida, o spike de R1 com uma tela e o e2e sem JS.
