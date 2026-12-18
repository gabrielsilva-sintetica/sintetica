# 04_recursos/toolkits/ — índice dos kits, scripts e skills do repositório

> Sobe para: [índice geral](../../README.md).

> **Pacote do monorepo (2026-10-29, Distilla):** `@sintetica/distilla-toolkits` (workspace `agentes/distilla/toolkits`).
> `npm run distilla:kit -- listar` mostra todos os kits; `npm run distilla:kit -- <kit>/<script> [args]` roda qualquer um
> da raiz do painel (Python sempre com `-I`). Além dos kits desta pasta, entram `04_recursos/ferramentas/` (auditoria e QA) e os
> scripts de peças do painel (`pecas/`: `baixar_link_compartilhado`, `fonte_quadrada`, `alfa`, `trilha`...).
> Código: `bin/kits.mjs` (mapa e resolução) e `bin/distilla-kit.mjs` (o comando); teste: `test/kits.test.mjs`.

O que já existe de reaproveitável, onde está e o que cada peça faz. Esta pasta **não duplica** nada: aponta para o
lugar de cada toolkit. **Quem atualiza:** o orquestrador, quando uma rodada traz kit, script ou skill novo.

## Kits de partida
| Kit | Onde | O que faz | Verificação |
|---|---|---|---|
| Vanilla | [04_recursos/starter_kit/vanilla/](../starter_kit/vanilla/) | HTML/CSS/JS sem build: tokens fluidos, reveal com failsafe, menu acessível, marquee, cena sticky, canvas, tema | [TESTADO.md](../starter_kit/TESTADO.md) (Chromium 152, 320–1440 px) |
| Next.js | [04_recursos/starter_kit/nextjs/](../starter_kit/nextjs/) | Next 15.5 + React 19 + TS strict: SEO/JSON-LD/OG, API de contato, tema sem flash | [TESTADO.md](../starter_kit/nextjs/TESTADO.md) |

## Scripts (`04_recursos/ferramentas/`)
| Script | Faz | Uso |
|---|---|---|
| `mcp-aperto-de-mao.mjs` | testa um MCP stdio (nome, versão, ferramentas) | `node 04_recursos/ferramentas/mcp-aperto-de-mao.mjs "npx -y <pacote>@<versão>"` |
| `auditoria-botoes-campos.py` | grep de usabilidade: telas com mais de um primário, campos sem `autoComplete`/`inputMode` | `python -I 04_recursos/ferramentas/auditoria-botoes-campos.py <app>` |
| `auditoria-tabelas-largas.py` | tabelas com 7+ colunas e células com 3+ ações | `python -I 04_recursos/ferramentas/auditoria-tabelas-largas.py <app>` |
| `exemplo-verificar-*.mjs`, `exemplo-webkit-gaveta.mjs` (6, genéricos) | exemplos de checagem de comportamento com Playwright, configurados por JSON (envio único, `<details>`, `:user-invalid`, reduced motion, WebKit); apoio em `exemplo-qa-comum.mjs` | ver cabeçalho de cada um e [04_recursos/ferramentas/README.md](../ferramentas/README.md) |
| `medir-repo.py` | grep padronizado de um repositório (sem JS, CSP, reduced motion, a11y, deps) | `python -I 04_recursos/ferramentas/medir-repo.py 05_terceiros/repos_ref/<nome>` |
| `gerar-manifesto-repos-ref.mjs` | gera `05_terceiros/repos_ref/MANIFESTO.md` | `node 04_recursos/ferramentas/gerar-manifesto-repos-ref.mjs` |
| `clonar-repos-ref.mjs` | reconstrói `05_terceiros/repos_ref/` pelo manifesto | `node 04_recursos/ferramentas/clonar-repos-ref.mjs [--fixar] [nomes]` |
| `conferir-links.mjs` | confere o status HTTP das tabelas de `04_recursos/links/` | `node 04_recursos/ferramentas/conferir-links.mjs [arquivo]` |
| `gerar-lista-videos.mjs` | gera `04_recursos/links/videos-ux.md` com todos os vídeos estudados | `node 04_recursos/ferramentas/gerar-lista-videos.mjs` |
| `capturar-telas.mjs` | capturas da 1ª dobra (1440 e 375 px) com o Chrome headless, nome padrão do DRIVE.md | `node 04_recursos/ferramentas/capturar-telas.mjs --rodada=NN --saida=<scratch> lista.tsv` |
| `detectar-pilha.js` | colar no console (ou `javascript_tool`): framework, plataforma, CMS, mídia, movimento, terceiros, componentes, h1/landmarks/"pular", herói, fontes, CSS moderno | doc 29 §0.3 |
| `inventariar-biblioteca.py` | inventário de biblioteca de componentes: CLI, MCP, registry, llms.txt, skills, deps, CSS moderno (rodar na VM) | `python3 -I 04_recursos/ferramentas/inventariar-biblioteca.py <pasta_de_clones>` |
| `gerar-mapa-de-design.mjs` | gera `03_conhecimento/design/mapa.md`, `indice-reverso.md`, `grafo.json` e o rodapé "Conceitos de design" dos tópicos; confere ligações | `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` |
| `yt-legendas/` | legendas e quadros de vídeo do YouTube pela VM do Colab (sessão 7B; a fundir com `estudo-de-videos`) | `04_recursos/ferramentas/yt-legendas/README.md` |

Detalhes: [04_recursos/ferramentas/README.md](../ferramentas/README.md).

## Kits desta pasta (rodadas 7 e 8)
| Kit | O que faz | Testado | Doc |
|---|---|---|---|
| [direcao-de-design/](direcao-de-design/) | brief de design (princípios ordenados), espinha de tokens, taxonomia de componentes e skill `revisao-de-design` (Claude Code e Antigravity) ligados aos 17 conceitos de [03_conhecimento/design/](../../03_conhecimento/design/README.md) | modelos escritos; skill não testada em projeto | 33, 34 |
| [estudo-de-videos/](estudo-de-videos/) | estudo de vídeo com a computação na VM do Colab: busca, legendas, quadros de um trecho, ASR | legendas e quadros medidos; ASR não testado | 31 |
| [geracao-de-imagens/](geracao-de-imagens/) | três faixas de gerador, sempre na resolução máxima (Gemini 4K e animação complexa, GPT peça elaborada, Grok volume simples): Nano Banana pelo Antigravity ou API, GPT e Grok Imagine pelo navegador ([navegador.md](geracao-de-imagens/navegador.md)); pós-processo (AVIF/WebP, vetorizar, recortar fundo, vídeo); notebook de Managed Agents | pós-processo testado; API sem chave = não testada; navegador: ver `navegador.md` §6 | 30, 31 |
| [pesquisa-na-vm/](pesquisa-na-vm/) | pesquisa de sites, apps e links na VM: capturas, auditoria de imagem, `llms.txt`, aperto de mão de MCP | medido na rodada 8 | 32 |
| [sistema-de-ilustracao/](sistema-de-ilustracao/) | auditoria de SVG e prompts de ilustração consistente | medido na rodada 8 | 32 |

> [`nano-banana-antigravity/`](nano-banana-antigravity/) (sessão 7B, prompts por tipo de peça) foi absorvido por
> `geracao-de-imagens/`; fica como referência porque os docs 30 e 32 citam os prompts por arquivo.

## Skills estudadas (para agentes)
| Skill | Origem e commit | O que faz | Risco e cuidado | Doc |
|---|---|---|---|---|
| `web-design-guidelines` | vercel-labs/agent-skills; regras em `05_terceiros/repos_ref/web-interface-guidelines` @ `434b7f9` (MIT) | revisar UI contra as Web Interface Guidelines (191 linhas: a11y, foco, formulários, animação, tipografia…) | a original **baixa as regras a cada uso** → cópia local fixa + `SKILL.md` reescrito | 19 §2 |
| `vercel-react-best-practices` | vercel-labs/agent-skills @ `063bee9` (MIT no frontmatter) | 70 regras de desempenho React/Next em 8 categorias | nenhuma instrução de rede | 19 §0 |
| `modern-web-guidance` | GoogleChrome/modern-web-guidance @ `65e7edd` (Apache-2.0) | 192 guias de web moderna com alvo Baseline | a original manda rodar `npx …@latest` a cada tarefa e se diz obrigatória → cópia local e fixa, com a política de navegador do projeto | 19 §0, 21 §5 |
| `debug-optimize-lcp` | ChromeDevTools/chrome-devtools-mcp @ `ada7963` | depurar e otimizar LCP com o chrome-devtools-mcp | sem referência de rede [MEDIDO] | 22 §6 (a)2 |

## Toolkits de terceiros mais usados (estudo em `05_terceiros/repos_ref/`)
- Testes: Vitest 5 browser mode + MSW 3 (doc 23), Playwright (docs 14, 19), axe (doc 14).
- Medição: web-vitals, Lighthouse/Lighthouse CI, unlighthouse, size-limit (docs 11, 14).
- Componentes e design system: shadcn/ui, Base UI, React Aria, GOV.UK Frontend, Primer, Carbon (docs 16, 17, 20).
- Lista completa com licença e commit: [05_terceiros/repos_ref/MANIFESTO.md](../../05_terceiros/repos_ref/MANIFESTO.md).

## QA de fim de entrega
- Checklist: [03_conhecimento/topicos/29-checklist-qa-final.md](../../03_conhecimento/topicos/29-checklist-qa-final.md).
- Técnicas medidas (envio único, `checkVisibility`, cascade layers, axe logado, WebKit): doc 19 §4 e tópico 35.
- **[remodelagem-pela-vps/](remodelagem-pela-vps/README.md)** — orquestrador + 6 briefs para remodelar o front-end de um produto inteiro com a frota do Claude Code da VPS (Fundação, Ateliê, Bancada, telas em paralelo, Integração), sem perder função e com registro de reversão (IOCUS Admin, 31/10).
