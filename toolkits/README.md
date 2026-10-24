# toolkits/ — índice dos kits, scripts e skills do repositório

O que já existe de reaproveitável, onde está e o que cada peça faz. Esta pasta **não duplica** nada: aponta para o
lugar de cada toolkit. **Quem atualiza:** o orquestrador, quando uma rodada traz kit, script ou skill novo.

## Kits de partida
| Kit | Onde | O que faz | Verificação |
|---|---|---|---|
| Vanilla | [starter_kit/vanilla/](../starter_kit/vanilla/) | HTML/CSS/JS sem build: tokens fluidos, reveal com failsafe, menu acessível, marquee, cena sticky, canvas, tema | [TESTADO.md](../starter_kit/TESTADO.md) (Chromium 152, 320–1440 px) |
| Next.js | [starter_kit/nextjs/](../starter_kit/nextjs/) | Next 15.5 + React 19 + TS strict: SEO/JSON-LD/OG, API de contato, tema sem flash | [TESTADO.md](../starter_kit/nextjs/TESTADO.md) |

## Scripts (`ferramentas/`)
| Script | Faz | Uso |
|---|---|---|
| `mcp-aperto-de-mao.mjs` | testa um MCP stdio (nome, versão, ferramentas) | `node ferramentas/mcp-aperto-de-mao.mjs "npx -y <pacote>@<versão>"` |
| `auditoria-botoes-campos.py` | grep de usabilidade: telas com mais de um primário, campos sem `autoComplete`/`inputMode` | `python -I ferramentas/auditoria-botoes-campos.py <app>` |
| `auditoria-tabelas-largas.py` | tabelas com 7+ colunas e células com 3+ ações | `python -I ferramentas/auditoria-tabelas-largas.py <app>` |
| `exemplo-k2con-*.mjs` (5) | exemplos de checagem de comportamento com Puppeteer/Playwright (envio único, `<details>`, `:user-invalid`, reduced motion, WebKit) | ver cabeçalho de cada um |
| `medir-repo.py` | grep padronizado de um repositório (sem JS, CSP, reduced motion, a11y, deps) | `python -I ferramentas/medir-repo.py repos_ref/<nome>` |
| `gerar-manifesto-repos-ref.mjs` | gera `repos_ref/MANIFESTO.md` | `node ferramentas/gerar-manifesto-repos-ref.mjs` |
| `clonar-repos-ref.mjs` | reconstrói `repos_ref/` pelo manifesto | `node ferramentas/clonar-repos-ref.mjs [--fixar] [nomes]` |
| `conferir-links.mjs` | confere o status HTTP das tabelas de `links/` | `node ferramentas/conferir-links.mjs [arquivo]` |
| `gerar-lista-videos.mjs` | gera `links/videos-ux.md` com todos os vídeos estudados | `node ferramentas/gerar-lista-videos.mjs` |
| `capturar-telas.mjs` | capturas da 1ª dobra (1440 e 375 px) com o Chrome headless, nome padrão do DRIVE.md | `node ferramentas/capturar-telas.mjs --rodada=NN --saida=<scratch> lista.tsv` |

Detalhes: [ferramentas/README.md](../ferramentas/README.md).

## Skills estudadas (para agentes)
| Skill | Origem e commit | O que faz | Risco e cuidado | Doc |
|---|---|---|---|---|
| `web-design-guidelines` | vercel-labs/agent-skills; regras em `repos_ref/web-interface-guidelines` @ `434b7f9` (MIT) | revisar UI contra as Web Interface Guidelines (191 linhas: a11y, foco, formulários, animação, tipografia…) | a original **baixa as regras a cada uso** → cópia local fixa + `SKILL.md` reescrito | 19 §2 |
| `vercel-react-best-practices` | vercel-labs/agent-skills @ `063bee9` (MIT no frontmatter) | 70 regras de desempenho React/Next em 8 categorias | nenhuma instrução de rede | 19 §0 |
| `modern-web-guidance` | GoogleChrome/modern-web-guidance @ `65e7edd` (Apache-2.0) | 192 guias de web moderna com alvo Baseline | a original manda rodar `npx …@latest` a cada tarefa e se diz obrigatória → cópia local e fixa, com a política de navegador do projeto | 19 §0, 21 §5 |
| `debug-optimize-lcp` | ChromeDevTools/chrome-devtools-mcp @ `ada7963` | depurar e otimizar LCP com o chrome-devtools-mcp | sem referência de rede [MEDIDO] | 22 §6 (a)2 |

## Toolkits de terceiros mais usados (estudo em `repos_ref/`)
- Testes: Vitest 5 browser mode + MSW 3 (doc 23), Playwright (docs 14, 19), axe (doc 14).
- Medição: web-vitals, Lighthouse/Lighthouse CI, unlighthouse, size-limit (docs 11, 14).
- Componentes e design system: shadcn/ui, Base UI, React Aria, GOV.UK Frontend, Primer, Carbon (docs 16, 17, 20).
- Lista completa com licença e commit: [repos_ref/MANIFESTO.md](../repos_ref/MANIFESTO.md).

## QA de fim de entrega
- Checklist: [topicos/29-checklist-qa-final.md](../topicos/29-checklist-qa-final.md).
- Técnicas medidas (envio único, `checkVisibility`, cascade layers, axe logado, WebKit): doc 19 §4 e tópico 35.
