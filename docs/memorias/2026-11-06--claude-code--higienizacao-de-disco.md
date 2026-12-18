# Higienização de disco — 06/11/2026

Pedido do Gabriel: "HIGIENIZAÇÃO" em todos os repositórios da conta (worktrees soltas, cache de Rust etc.) porque o disco estava pesado. Resultado: C: foi de 55,1 GB livres para 76,0 GB (+20,9 GB).

## O que foi feito
- **Log de 5,1 GB** em `%TEMP%\claude\...\tasks\*.output` (loop de erro do Python REPL numa sessão de 01/11). Apagado. Procurar por esse tipo de arquivo primeiro quando o Temp pesar.
- **Worktrees apagadas** (limpas e com o HEAD já num branch remoto; os branches ficam): Sintetica `.claude/worktrees/{feat-aranhas, feat-contexto-dois-mds, feat-secao-contas-atlas, gvi-fabrica-de-pecas, gvi-motor-lod}`, `Sintetica-wt/{integracao-vps, sem-vega, vega-guardar}`, Maquina_de_Vendas `.data/worktrees/{faixa-b, faixa-c, integracao}`.
- **Pastas órfãs** (sem `.git`, sobras de worktrees removidas): 7 em `Sintetica/.claude/worktrees` e `Sintetica-wt/painel-agente-v2`. Antes de apagar, conferido por hash que o conteúdo já existia no histórico do git (única exceção: um `processo/00_INDICE.md` antigo, já superado pela versão da main).
- **Cache de build**: todos os `.next` e `__pycache__` de `C:\dev`; `node_modules` dos repositórios parados desde outubro (aprendizado_frontend, IOCUS_Park, Maquina_de_Vendas, sintetica_site, Veluna-Plataforma, Zombee-Plataforma; reinstala pelo lockfile).
- **Ferramentas**: `~/.cargo/registry` (Rust; não havia nenhuma pasta `target` em `C:\dev`), `~/.gradle/caches`, `npm-cache\_npx`, cache do pip, Playwright de versões antigas, Puppeteer, Temp com mais de 2 dias, scratchpads de sessões com mais de 5 dias.
- **Docker**: build cache, imagens sem uso e volumes anônimos órfãos (~9 GB por dentro). Volumes nomeados (`supabase_db_iocus`, `supabase_storage_iocus`, `supabase_edge_runtime_iocus`, `datastore-volume`) e os containers parados de Postgres de desenvolvimento ficaram.

## Ficou de propósito
- `K2CON/.claude/worktrees/lps-gustavo-brasil-5357ea`: servidores `next` rodando (portas 3005 e 3011).
- Maquina_de_Vendas `copilot-worktrees/.../gabrielsilva-sintetica-congenial-robot` (scoop): commits só locais e um relatório sem commit.
- `VELUNA-wt-main` (5 arquivos alterados) e `sintetica_site_assets` (commits só locais).
- `node_modules` de Sintetica, K2CON, AureaCustodiaMVP e RealOlimpico (repos em uso).

## Compactação do Docker (feita)
O `docker_data.vhdx` não encolhe sozinho após o prune. Sem elevação o `Optimize-VHD` é recusado; o agente abriu um PowerShell elevado com `Start-Process -Verb RunAs` (o Gabriel clicou Sim no UAC) rodando `wsl --shutdown` e `Optimize-VHD -Mode Full`. Resultado: 21,2 → 14,4 GB; C: com 83,7 GB livres. O restante (~9 GB de imagens do Supabase local e Postgres) está em uso pelos containers.

## Candidatos a próxima higienização (decisão dele)
`C:\dev\_painel_assets_originais` (6,7 GB), `aprendizado_frontend/repos_ref` (clones de referência), `~/.cache/huggingface` (2,1 GB) e `codex-runtimes` (2,5 GB), `anaconda3` (11 GB), histórico de conversas do app (5,6 GB, em Claude-Data; só pelo Settings › Storage).
