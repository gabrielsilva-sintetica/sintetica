# 2026-12-17 — Distilla: auditoria de alcance e de referências (cópia)

> **Atualização (mesmo dia):** a pasta `C:\dev\Sintetica\agentes\distilla\` passou a ser a versão reorganizada. A versão anterior ficou em `C:\dev\Sintetica\agentes\distilla-antes-da-troca\`, e `distilla-reorganizacao` deixou de existir. Os caminhos `distilla-reorganizacao` abaixo são os de antes da troca. Ver `2026-12-17--claude-code--distilla-troca-da-pasta.md`.

**Pasta:** `C:\dev\Sintetica\agentes\distilla-reorganizacao\` (a original segue intacta).

**Resultado da varredura**
- Os 430 documentos (sem os clones) são alcançados a partir do índice mestre em até 2 saltos. Nenhum fica sem link de entrada.
- Os 118 arquivos não-Markdown estão citados pelo nome no índice da própria pasta. Nenhum índice ficou sem arquivo.
- As descrições genéricas ("arquivo sem descrição automática") foram eliminadas: 15 arquivos ganharam descrição escrita à mão, no dicionário `DESCRICAO` de `04_recursos/ferramentas/gerar-indices.mjs`.
- Os documentos de entrada (`DISTILLA.md`, `CARTILHA.md`, `RITUAIS.md`) passaram a apontar para o índice mestre e para o método principal. Antes, só CLAUDE.md, AGENTS.md e README.md apontavam.
- O Prompt-Lens completo deixou de ser caminho escrito e virou link (`../../continuidade/multi_agent_continuity/02_PROMPT_LENS.md`).
- A seção 3.0 do índice mestre ganhou a tabela "Onde está cada etapa", com caminhos verificados por existência e por link.

**Lacunas em aberto**
- Não há modelos para os entregáveis do método: brandbook em PDF, documento de benchmarking, Plano de Design, Plano de Mockups, Plano de Execução FrontEnd, MD por página e relatório pós-teste. Ficam como "lacuna" na tabela.
- Não há convenção da pasta "Identidade Visual" nesta pasta (ela é do projeto).
- Não há teste automático que percorra todas as páginas e clique em todos os botões. Existem exemplos de interação com Playwright e uma auditoria só de leitura.
- A pasta `04_recursos/cli/` é um guia de comandos (um README e um índice), sem ferramentas próprias.

**Pendência de decisão**
- Nove documentos (11 ocorrências) ainda citam `agentes/distilla/`, o caminho da original. Só deve ser trocado se a cópia substituir a original.
