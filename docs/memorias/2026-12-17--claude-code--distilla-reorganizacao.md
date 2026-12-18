# 2026-12-17 — Distilla: reorganização na cópia e método principal

> **Atualização (mesmo dia):** a pasta `C:\dev\Sintetica\agentes\distilla\` passou a ser a versão reorganizada. A versão anterior ficou em `C:\dev\Sintetica\agentes\distilla-antes-da-troca\`, e `distilla-reorganizacao` deixou de existir. Os caminhos `distilla-reorganizacao` abaixo são os de antes da troca. Ver `2026-12-17--claude-code--distilla-troca-da-pasta.md`.

**Onde está:** `C:\dev\Sintetica\agentes\distilla-reorganizacao\` (cópia). A original, `C:\dev\Sintetica\agentes\distilla\`, não foi alterada (111.355 arquivos, igual ao início). Nada foi commitado. A cópia está como pasta não rastreada no repositório Sintetica.

**Feito**
- Cópia criada; 23 arquivos que faltavam (vindos de `aprendizado_frontend`) foram copiados para a cópia.
- Primeira etapa: documentos numerados em `02_estudos/` por tema; `01_metodo/`; índices (`INDICE.md`) em todas as pastas; `INDICE_MESTRE.md` na raiz.
- Segunda etapa: recursos e conhecimento agrupados em `03_conhecimento/`, `04_recursos/`, `05_terceiros/` e `06_agente/`. Scripts, `.gitignore` e textos atualizados. `.gitignore` aponta os clones para `05_terceiros/repos_ref/`.
- `04_recursos/ferramentas/gerar-lista-videos.mjs` estava quebrado desde a primeira etapa (lia a raiz); corrigido. Saída igual à da original: 171 vídeos.
- `05_terceiros/repos_ref/MANIFESTO.md` regenerado a partir dos clones no disco. O original estava defasado (gerado em 24/10); os commits dos clones são os mesmos nas duas pastas nas amostras conferidas.
- Método principal (três fases) incorporado: `01_metodo/METODO_PRINCIPAL.md` e seção 3.0 do índice mestre.

**Decisões do Gabriel**
- "Só a cópia": não espelhar na original.
- "Sim, agrupar": agrupar as pastas de recurso por tema e atualizar scripts.
- Método principal: Plano de Design (brandbook se faltar, benchmarking com 10 ou mais opções, plano de design, Plano de Mockups com GPT e Gemini) → Plano de Execução (Plano de Execução FrontEnd, MD por página) → Execução (criação real, teste página a página, teste final, polimento). Passos não se pulam sem aviso explícito.
- Rodadas de polimento: **5**, decisão do Gabriel em 17/12 (a descrição original do método dizia 4); igual ao `DISTILLA.md` §4.
- Aprovação: só no brandbook e no plano de design. As fases 2 e 3 não pedem aprovação. As 5 rodadas de polimento vão até o fim, sem parar entre elas.

**Pendências (não decididas)**
- `DISTILLA.md`, `RITUAIS.md` e a base do agente (`services/agente/base`) não foram alterados para refletir o método principal.
- Fora da cópia, ainda apontam para `agentes/distilla/`: o painel (workspace `@sintetica/distilla-toolkits`, base do agente) e a skill `distilla-leitura-integral`. Vem de leitura anterior, a confirmar antes de trocar a original.

**Onde retomar:** `agentes/distilla-reorganizacao/INDICE_MESTRE.md` (seções 3.0 e 10.2) e `agentes/distilla-reorganizacao/01_metodo/METODO_PRINCIPAL.md`.
