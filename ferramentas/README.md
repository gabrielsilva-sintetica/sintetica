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
| `exemplo-k2con-webkit-gaveta.mjs` | **exemplo** de checagem no WebKit (motor do Safari) via Playwright: suporte a `::details-content`, resumo oculto no desktop, campo escondido a 375 px | ver cabeçalho |

Regras: credenciais só por variável de ambiente (nunca em argumento nem em arquivo); rodar só contra ambiente local de
teste; scripts lidos antes de rodar (são código desta base, não de terceiros).
