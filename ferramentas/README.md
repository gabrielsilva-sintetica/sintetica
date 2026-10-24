# ferramentas/

Scripts pequenos que nasceram de frentes de trabalho e servem de novo. Não têm dependências próprias: usam Node 24 /
Python 3.14 da máquina e, nos exemplos de navegador, o Puppeteer/Playwright de um cache de QA (no caso da K2CON,
`~/.cache/k2con-qa`, via `scripts/qa/lib`). Evidências e contexto: [doc 19](../19_mcps_clis_skills_testados.md).

| Arquivo | Para quê | Uso |
|---|---|---|
| `mcp-aperto-de-mao.mjs` | testar um servidor MCP **stdio** antes de pôr no `.mcp.json`: manda `initialize` + `tools/list` e imprime nome, versão e ferramentas | `node mcp-aperto-de-mao.mjs "npx -y next-devtools-mcp@0.4.0"` |
| `auditoria-botoes-campos.py` | grep de usabilidade: telas com mais de um primário, campos sensíveis sem `autoComplete`/`inputMode`, inputs crus | `python -I auditoria-botoes-campos.py <pasta-do-app>` (adapte as regex ao seu design system) |
| `auditoria-tabelas-largas.py` | grep de tabelas com 7+ colunas e células com 3+ ações — candidatas a coluna secundária no celular ("Mais detalhes") ou a menu de ações | `python -I auditoria-tabelas-largas.py <pasta-do-app>` |
| `exemplo-k2con-verificar-comportamento.mjs` | **exemplo** de checagem de comportamento com Puppeteer: envio único por interceptação de POST, `<details>` de filtros no desktop × 375 px com `checkVisibility()`, `fieldset`, largura de botão, contexto anônimo para página pública | ver cabeçalho; precisa de servidor local e conta de teste por variável de ambiente |
| `exemplo-k2con-verificar-listas-e-formularios.mjs` | **exemplo** da 2ª rodada: chips de filtro (texto e URL de remoção), vazio por motivo, `th scope="row"`, coluna secundária visível só no celular, "(opcional)", ordem dica → controle com `compareDocumentPosition`, ícone no selo, `<ol>` de jornada | ver cabeçalho |
| `exemplo-k2con-verificar-validacao-e-movimento.mjs` | **exemplo** da 3ª aplicação: `:user-invalid` em três momentos (antes, digitando, ao sair) e ao corrigir; `prefers-reduced-motion` emulado (`transition-property` calculada); faixa com data e página de novidades; gaveta fechada com chip | ver cabeçalho |
| `exemplo-k2con-verificar-menu-details.mjs` | **exemplo**: menu e seções em `<details>` abrem e mostram os links depois de animar a altura; sem rolagem lateral a 375 px | ver cabeçalho |
| `gerar-manifesto-repos-ref.mjs` | gera `repos_ref/MANIFESTO.md`: URL, commit, data, sparse, licença (LICENSE × `package.json`), docs que citam, sha | `node ferramentas/gerar-manifesto-repos-ref.mjs` (na raiz; ~1 min para 113 clones) |
| `clonar-repos-ref.mjs` | reconstrói `repos_ref/` a partir do manifesto (raso, sparse; `--fixar` = commit exato) | `node ferramentas/clonar-repos-ref.mjs [--fixar] [nomes…]` |
| `conferir-links.mjs` | confere o status HTTP das tabelas de `links/*.md` (HEAD, GET de reserva, pausa) e reescreve "Conferido em"/"Status" | `node ferramentas/conferir-links.mjs [links/arquivo.md] [--pausa=800]` |
| `gerar-lista-videos.mjs` | gera `links/videos-ux.md` com todos os vídeos estudados nos docs (título, canal, data, origem do conteúdo, docs) — serve para não repetir ID | `node ferramentas/gerar-lista-videos.mjs` |
| `capturar-telas.mjs` | capturas da primeira dobra (1440×900 e 375×812) de páginas públicas com o Chrome headless, nome padrão do `DRIVE.md`; uma carga por largura, pausa, sem clique | `node ferramentas/capturar-telas.mjs --rodada=05 --saida=<scratch>/capturas lista.tsv` (Playwright de `~/.cache/k2con-qa`) |
| `medir-repo.py` | medição por grep de um repositório de front-end (mesmo critério em todas as rodadas): arquivos, `'use client'`, `style=`, reduced motion, `aria-*`, `role=`, `<label`, deps pesadas → linha Markdown | `python -I ferramentas/medir-repo.py repos_ref/<a> repos_ref/<b>` |
| `detectar-pilha.js` | detector de pilha e sinais de página: cole no console (ou rode por `javascript_tool`) numa página pública; devolve framework, plataforma, CMS, mídia, movimento, terceiros, web components, componentes (modal, carrossel, abas…), organização de scripts, h1, landmarks, "pular" com alvo ✓/✗, herói (`loading`, `fetchpriority`, `alt`), fontes e contagem de CSS moderno. Só lê DOM/CSSOM | colar o arquivo inteiro; resultado em JSON (doc 29 §0.3) |
| `inventariar-biblioteca.py` | inventário de bibliotecas de componentes: CLIs (`bin`), servidores MCP, registries shadcn, `llms.txt`, skills/AGENTS, dependências-chave e sinais de CSS moderno. Só lê texto | na VM: `python3 -I inventariar-biblioteca.py <pasta_de_clones> > inventario.json` (doc 33) |
| `gerar-mapa-de-design.mjs` | lê o cabeçalho YAML de `design/conceitos/*.md`, confere se cada tópico, doc, repositório, ferramenta e toolkit ligado existe e gera `design/mapa.md`, `design/indice-reverso.md`, `design/grafo.json`; `--rodapes` grava o bloco "Conceitos de design" em cada tópico; `--conferir` falha se houver pendência | `node ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` |
| `fichas-google-play.py` | ficha pública de apps na Google Play (instalações, nota, avaliações, atualização, anúncio/compra) sem login e sem navegador; marca quando o app veio da busca (risco de cópia) | na VM: `python3 -I fichas-google-play.py lista.tsv > apps.json` (doc 29 §0.4) |
| `yt-legendas/` | legendas, quadros de trecho e leitura visual de vídeos do YouTube com a computação na VM do Colab (sessão 7B, doc 30); a fundir com `toolkits/estudo-de-videos/` | ver `yt-legendas/README.md` |
| `exemplo-k2con-webkit-gaveta.mjs` | **exemplo** de checagem no WebKit (motor do Safari) via Playwright: suporte a `::details-content`, resumo oculto no desktop, campo escondido a 375 px | ver cabeçalho |

Regras: credenciais só por variável de ambiente (nunca em argumento nem em arquivo); rodar só contra ambiente local de
teste; scripts lidos antes de rodar (são código desta base, não de terceiros).
