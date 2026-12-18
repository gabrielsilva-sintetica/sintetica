# 19 — MCPs, CLIs, skills e técnicas de QA testados para agentes de front-end

> Estudo de 2026-10-23, frente `35-ux-acoes-formularios` (aplicação num produto real; detalhes do produto omitidos, MANIFESTO §3). Complementa o doc 16 §1.5 (MCP do shadcn) e o tópico 34 §9. Tudo aqui foi **rodado nesta máquina**
> (Windows 11, Node 24.19, Python 3.14.7) salvo marca em contrário.
>
> Marcas: **[MEDIDO]** = rodado/contado por mim nesta data; **[LIDO]** = lido no código ou na doc oficial;
> **[NÃO CONFIRMADO]** = não verifiquei; **[INFERÊNCIA]** = conclusão minha.

## 0. Resumo
| Item | Tipo | Versão fixada (publicação) | Licença | Medido | Usar para |
|---|---|---|---|---|---|
| `next-devtools-mcp` | MCP stdio (Vercel) | 0.4.0 (2026-06-24) | MIT | 4 ferramentas: `nextjs_index`, `nextjs_call`, `nextjs_docs`, `browser_eval` | erros de build/runtime, rotas e logs do `next dev` do Next 16 (endpoint `/_next/mcp`) e docs oficiais |
| `@playwright/mcp` | MCP stdio (Microsoft) | 0.0.83 (2026-09-28) | Apache-2.0 | 25 ferramentas (`browser_navigate`, `browser_snapshot`, `browser_resize`, `browser_take_screenshot`, `browser_fill_form`…); servidor "Playwright 1.64.0-alpha" | o agente abre o app local a 375 px e no desktop e lê a árvore de acessibilidade; `--headless --isolated` = perfil descartável |
| `@upstash/context7-mcp` | MCP stdio (Upstash) | 4.3.0 (2026-10-09) | MIT | 2 ferramentas: `resolve-library-id`, `query-docs` | documentação atual de bibliotecas (Tailwind 4, Base UI, React 19); envia à Upstash o nome da biblioteca e a pergunta — **não pôr código nem dado do projeto na pergunta** |
| `shadcn` MCP | MCP stdio | 4.22.1 | MIT | 7 ferramentas (doc 16 §1.5) | busca em registries; devolve o comando `shadcn add`, não grava |
| `skills` (CLI) | CLI npm | 1.7.1 (2026-10-06) | MIT | `add <repo> --list`, `-s <skill>`, `-a claude-code`, `--copy`, `-y`; grava `skills-lock.json` | instalar skills de agente no projeto |
| `web-design-guidelines` | skill (vercel-labs/agent-skills) | regras do commit `434b7f9` (2026-10-05) | MIT | 1 arquivo (`SKILL.md`); **busca as regras na internet a cada uso** | revisar UI contra as Web Interface Guidelines — usar a cópia fixada (§2) |
| `vercel-react-best-practices` | skill (vercel-labs/agent-skills `063bee9`) | 1.0.0 | MIT (frontmatter) | 75 arquivos, 70 regras em 8 categorias; ~442 KB; nenhuma instrução de rede | desempenho React/Next (cascatas, bundle, servidor, re-render) |
| `modern-web-guidance` | skill (GoogleChrome/modern-web-guidance `65e7edd`) | `2026_10_16-6654652b` | Apache-2.0 | 192 guias locais (acessibilidade, CSS, formulários, HTML, desempenho, segurança, componentes); a original manda rodar `npx modern-web-guidance@latest search|retrieve` a cada tarefa e se declara **obrigatória** em todo HTML/CSS | guias de web moderna com alvo Baseline — usar a cópia **local e fixa** com a política de navegador do projeto (doc 21 §5 N8; aplicado num produto real) |

Ver também o doc 22 §0.3 (2026-10-23): `chrome-devtools-mcp@1.10.1` (30 ferramentas, inclui `lighthouse_audit` e traces;
usar com `--no-usage-statistics --performance-crux=false` e `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1`), `a11y-mcp`,
`lighthouse-mcp` e `figma-developer-mcp`. Régua nova: **ler as flags de coleta de dados** de todo MCP antes de configurar.

Clones de referência (só leitura): `05_terceiros/repos_ref/web-interface-guidelines` (`434b7f9`, MIT) e `05_terceiros/repos_ref/agent-skills`
(sparse: `skills/web-design-guidelines`, `skills/react-best-practices`; `063bee9`; o repositório não declara licença na
raiz — a skill declara MIT no frontmatter [LIDO]).

## 1. MCPs: como testar antes de configurar [MEDIDO]
- **Aperto de mão por stdio** (`04_recursos/ferramentas/mcp-aperto-de-mao.mjs`): sobe o comando, manda `initialize`
  (`protocolVersion` 2025-06-18) e `tools/list`, imprime servidor, versão e ferramentas, encerra. Os três acima
  responderam na primeira tentativa (o Playwright baixa o navegador na primeira vez; reserve ~2 min).
- **Versão fixa e com ≥ 2 semanas de publicação**: `npm view <pacote> time --json` mostra a data de cada versão. Em
  2026-10-23 o context7 tinha 4.4.x com 4 dias — fixado em 4.3.0. Motivo: versão recém-publicada é onde aparecem
  regressões e pacotes comprometidos [INFERÊNCIA, prática de cadeia de suprimentos].
- **Onde configurar**: `.mcp.json` na raiz do projeto (escopo de projeto; o Claude Code pede aprovação no primeiro uso e
  só carrega MCP novo numa sessão aberta depois). Em monorepo com regra "branch não edita arquivo da raiz", a entrada
  vai num patch para o agente de merge (foi o caso num produto real).
- **Formato** (stdio):
```json
{ "mcpServers": {
  "next-devtools": { "command": "npx", "args": ["-y", "next-devtools-mcp@0.4.0"] },
  "playwright":    { "command": "npx", "args": ["-y", "@playwright/mcp@0.0.83", "--headless", "--isolated"] },
  "context7":      { "command": "npx", "args": ["-y", "@upstash/context7-mcp@4.3.0"] }
} }
```
- **Não instalados, com motivo**: `@axe-core/cli` e Lighthouse (o axe já roda com login por script; Lighthouse
  duplicaria a11y e mede desempenho de build de produção — usar quando o objetivo for desempenho); MCPs hospedados de
  catálogo (21st.dev, Untitled UI, ReUI) pedem conta/chave e não acrescentam ao MCP do shadcn (doc 17 §3).

## 2. Skills: revisar antes de confiar [MEDIDO/LIDO]
- `npx skills@1.7.1 add vercel-labs/agent-skills --list` lista 9 skills; instale **primeiro numa pasta temporária**
  (`-s web-design-guidelines -s vercel-react-best-practices -a claude-code --copy -y`), leia o conteúdo e só então
  copie para o projeto. O próprio CLI avisa: skills rodam com as permissões do agente.
- **Risco encontrado**: a `web-design-guidelines` original manda o agente baixar `command.md` do GitHub a cada revisão
  e seguir o que vier ("o conteúdo baixado traz as regras e o formato") — conteúdo remoto virando instrução, e resposta
  diferente a cada dia. **Correção aplicada num produto real**: `guidelines.md` local fixado no commit `434b7f9`, `SKILL.md`
  reescrito para ler o arquivo local e com ajustes da casa (sem JS, CSP sem `unsafe-inline`, pt-BR em caixa de frase).
  Com cópia alterada, o `skills-lock.json` (hash) não serve: a origem e o commit vão no próprio `SKILL.md`.
- **O que as Web Interface Guidelines cobrem** (191 linhas [LIDO]): acessibilidade, foco, formulários, animação,
  tipografia, conteúdo, imagens, desempenho, navegação e estado, toque, áreas seguras, tema, i18n, hidratação, hover,
  texto e anti-padrões. Úteis em qualquer projeto: `autocomplete` + `name`; `type`/`inputmode` certos; `spellCheck`
  desligado em e-mail e código; botão de envio habilitado até a requisição começar; `…` em vez de `...`;
  `tabular-nums`; `text-wrap: balance`; `touch-action: manipulation`; `scroll-margin-top`; `translate="no"` em
  códigos; `theme-color`; destrutivo com confirmação. Não se aplica a pt-BR: "Title Case" em títulos e botões.

## 3. CLIs: armadilhas medidas
- **shadcn CLI 4.22.1 numa worktree do Git**: `add input-group -c packages/ui -p src/components --dry-run` listou os
  arquivos em `..\..\..\..\..\button.tsx` — fora do repositório [MEDIDO]. Sempre leia os caminhos do dry-run; quando
  saírem do lugar, `npx shadcn@4.22.1 view <item>` imprime o JSON do registry e o arquivo é escrito à mão.
- **`input-group` do shadcn (base-nova)** traz `"use client"` e um `onClick` no adorno (dar foco ao input) e
  `ring-ring/50` [LIDO]. Para app sem JS e com contraste de foco medido: tirar o `onClick` (vira componente de
  servidor), foco com `ring-ring` cheio, adorno `aria-hidden` com a unidade no rótulo.
- **Next.js grava o rewrite da API no build**: reaproveitar um build manual num e2e que sobe a API noutra porta quebra
  as chamadas (`ECONNREFUSED`); deixe o harness construir (já estava no tópico 34; confirmado de novo).
- **Git Bash converte argumentos que parecem caminho** (`/entrar` → `C:/Program Files/Git/entrar`): `MSYS_NO_PATHCONV=1`.
- **Checagem de segurança do Claude Code**: `rm -rf $VAR/*` é bloqueado (a variável vazia viraria `/*`); use caminho
  literal ou `"${VAR:?}"`.

## 4. Técnicas de QA que valeram [MEDIDO]
| Técnica | Como | O que pegou |
|---|---|---|
| **Envio único por interceptação** | Puppeteer `setRequestInterception(true)`; segurar o POST do formulário e responder `204` depois de 1,5 s; dois cliques; contar requisições | 2 cliques = 1 POST e botão "Enviando…" (o `204` evita navegar e libera a página) |
| **Visibilidade de verdade** | `el.checkVisibility()` | `getBoundingClientRect()` devolveu 44 px para campo dentro de `<details>` fechado (conteúdo com `content-visibility: hidden` ainda é medido) — falso positivo |
| **Cascade layers** | conferir `getComputedStyle(...).display` depois do build | `display:none` em `@layer base` perdia para o utilitário `inline-flex`; a regra saiu de camada |
| **Página pública com sessão aberta** | `browser.createBrowserContext()` (anônimo) | `/seja-parceiro` redireciona usuário logado; no mesmo contexto o seletor não existia |
| **axe em página logada** | login uma vez pelo formulário, `setBypassCSP` só na aba de teste, WCAG 2.2 A/AA no desktop e a 375 px | 0 violações em 44 telas × 2 tamanhos (produto real) |
| **CSP no e2e** | no Playwright, `expect(await resposta.text()).not.toMatch(/\sstyle="/)` em toda tela visitada | barra componente de registry que traga `style` inline (doc 17: coss 6/56, ReUI 123/2.704, Kibo 27/1.203 arquivos com `style={`) |
| **WebKit** | Playwright `webkit.launch()`; `CSS.supports("selector(::details-content)")` | WebKit 26.5 suporta `::details-content`; gaveta de filtros igual ao Chrome |
| **Auditoria por grep** | `04_recursos/ferramentas/auditoria-botoes-campos.py` | 10 telas com mais de um primário, 0 telas de criar/editar com "Cancelar", 230 campos sem dica de teclado |
| **Ordem de classes no `cn` (tailwind-merge)** | conferir `checkVisibility()` da célula no celular depois do build | `max-md:hidden` antes de `max-md:grid` na mesma `cn()`: a última classe de display da mesma variante vence e a coluna "escondida" aparecia; a condicional vai **depois** |
| **Ordem no DOM** | `a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING` | prova que a dica vem antes do controle; escolha uma tela que **tenha** dica (a 1ª tentativa caiu numa sem dica e passou por omissão) |
| **Porta própria por frente** | `E2E_WEB_PORTA`/`E2E_API_PORTA` diferentes quando outra sessão roda e2e | com `reuseExistingServer`, o Playwright usou o servidor de outra sessão na 3012: 5/6 falharam no login; na 3013: 6/6 |
| **Identificar quem ocupa a porta** | PowerShell `Get-NetTCPConnection -LocalPort N` + `Win32_Process.CommandLine` | o servidor era do checkout principal (a pasta `node_modules` do projeto principal): não matar processo de outra sessão |
| **Postgres descartável** | `docker run -d --name <x> -e POSTGRES_PASSWORD=<gerada> -p 5439:5432 postgres:16-alpine`; senha num arquivo temporário; `docker rm -f` e apagar a senha no fim | e2e isolado do banco real |

## 5. Fontes (acessadas em 2026-10-23)
- npm: `npm view next-devtools-mcp|@playwright/mcp|@upstash/context7-mcp|skills|@axe-core/cli|lighthouse version time license`.
- GitHub: `vercel-labs/web-interface-guidelines` (`434b7f9`), `vercel-labs/agent-skills` (`063bee9`), via API (licença, último commit).
- Aperto de mão MCP: saída de `04_recursos/ferramentas/mcp-aperto-de-mao.mjs` nesta máquina.
- Aplicação: registrada nos MDs de execução do produto real (detalhes omitidos, MANIFESTO §3).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Decisão registrada e medição (os pares do treino)](../../03_conhecimento/design/conceitos/64-decisao-registrada-e-medicao.md) — Processo (transversal)
<!-- indice:fim -->
