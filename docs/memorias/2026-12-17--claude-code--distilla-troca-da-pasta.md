# 2026-12-17 — Distilla: troca da pasta pela versão reorganizada

> **Atualização (18/12/2026):** o backup `agentes/distilla-antes-da-troca/` foi apagado. Antes, foi conferido byte a byte: 111.028 arquivos idênticos à nova pasta (inclusive os 142 clones); 324 com a versão igual à do Git (`main`); 3 diferem só no caminho dos links relativos, e o conteúdo está na nova pasta. Não restou nenhum conteúdo sem cópia. **Correção (18/12/2026):** essa frase vale só para o backup apagado. A própria reorganização tinha deixado de fora as seções 19 a 21 de `02_estudos/02_fundamentos-e-receitas/04_receitas_e_snippets.md`; elas foram restauradas a partir do histórico no merge de 18/12 (ver `2026-12-18--claude-code--distilla-merge-e-perdas.md`).

**Pasta:** `C:\dev\Sintetica\agentes\distilla\` é agora a versão reorganizada (111.470 arquivos, 82 índices, método em `01_metodo/`).
**Backup:** `C:\dev\Sintetica\agentes\distilla-antes-da-troca\` guarda a versão anterior, intacta (111.355 arquivos). Só apagar com pedido do Gabriel.

**Feito**
- Troca direta na pasta original, sem branch, como o Gabriel pediu. Nada commitado nem em stage.
- Conferência antes da troca: nenhum arquivo da versão anterior ficou sem correspondência. 327 mudaram de conteúdo (links reescritos, scripts, `MANIFESTO.md` dos clones regenerado). 115 são novos (índices, método, modelos, `webstar_raw`, vindo de `aprendizado_frontend`).
- Painel ajustado à nova estrutura:
  - `package.json`: workspace `agentes/distilla/04_recursos/toolkits` e script `distilla:kit`. `package-lock.json`: as 3 ocorrências.
  - Código do agente: `services/agente/src/distilla/base.ts`, `services/agente/scripts/indexar-memoria.ts` e `services/agente/test/distilla.test.ts`, com 24 ocorrências de caminho, todas conferidas no disco.
  - Documentos vivos: `docs/integracoes/distilla.md`, `services/agente/instrucoes/INDICE_DO_REPOSITORIO.md`, `scripts/android-na-vps/README.md`, `agentes/spider/TREINAMENTO.md`.
- Conferências: JSON válido; o workspace existe; os 24 caminhos literais do código existem no disco; `kits.test.mjs` passa 2/2; `distilla-kit` lista os kits a partir da raiz do Sintetica.

**Não feito (pendências)**
- Teste do agente (`services/agente/test/distilla.test.ts`) não rodou: não há `node_modules` nesta máquina (falta `zod`). Instalar o monorepo aqui é pesado. Rodar na VPS.
- Base congelada do agente (`services/agente/base/DISTILLA_BASE.txt`, `BASE.txt`, `DISTILLA_CONHECIMENTO.json`) ainda tem caminhos da estrutura antiga. Ela é consistente consigo mesma e muda só com `cache:atualizar`, que é a rotina de cada versão e mexe no cache do agente.
- A base do agente não inclui `01_metodo/METODO_PRINCIPAL.md`: o agente não lê hoje o método de três fases.
- Documentos históricos (`docs/memorias`, `docs/diario`) citam caminhos antigos. Não foram reescritos; os três registros de 17/12 ganharam nota no topo.
- Skill `distilla-leitura-integral` (fora do repositório) diz "os 46 .md da raiz"; hoje a raiz tem 8.

**Estado do Git:** nada commitado nem em stage. O Git mostra as remoções dos 463 arquivos rastreados e as pastas novas sem stage.
