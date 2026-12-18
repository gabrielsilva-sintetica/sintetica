# 2026-12-17 — Distilla: modelos dos entregáveis do método principal

> **Atualização (mesmo dia):** a pasta `C:\dev\Sintetica\agentes\distilla\` passou a ser a versão reorganizada. A versão anterior ficou em `C:\dev\Sintetica\agentes\distilla-antes-da-troca\`, e `distilla-reorganizacao` deixou de existir. Os caminhos `distilla-reorganizacao` abaixo são os de antes da troca. Ver `2026-12-17--claude-code--distilla-troca-da-pasta.md`.

**Pasta:** `C:\dev\Sintetica\agentes\distilla-reorganizacao\01_metodo\modelos\` (cópia; a original segue intacta, com 111.355 arquivos).

**Feito**
- Sete modelos, um por entregável: brandbook (1.1), benchmarking (1.2), plano de design (1.3), plano de mockups (1.4), plano de execução FrontEnd (2.1), MD de execução por página (2.2) e relatório pós-teste (3.2).
- Cada modelo abre com a seção "Exemplos reais", com caminhos de repositórios em texto (não em link, porque os repositórios ficam fora da cópia). Os exemplos vieram de IOCUS (`C:\dev\IOCUS_Park\iocus`), Real Olímpico (`C:\dev\AureaCustodiaMVP`) e Franco Leilões (`C:\dev\franco_leiloes`).
- O que foi tirado dos exemplos é só estrutura: cabeçalho de versão, registro de cada crítica, inventário de botões com estado, estado do Git, retomada, antes × depois, rodadas com prova. Nenhum dado de cliente entrou nos modelos (CNPJ, valores, nomes de pessoas, dados de lote).
- Ligados ao método principal (seção "Modelos de cada entregável"), ao índice mestre (tabela "Onde está cada etapa", cujas lacunas de modelo foram fechadas) e ao índice da pasta.
- Contagem da cópia: 111.470 arquivos, 82 índices. Links: 6.962 internos, 1 quebrado, o de antes.

**Decisões do Gabriel e pontos abertos**
- Decidido pelo Gabriel (17/12/2026): botões que gravam dado (pagamento, envio, exclusão) são testados em produção com dado de teste. Os modelos registram o dado de teste usado. Ações que enviam, pagam ou excluem algo em produção pedem o OK específico do Gabriel antes de cada clique.
- Pendente: a convenção da pasta "Identidade Visual" não existe nesta pasta; fica no projeto.
- Pendente: `DISTILLA.md`, `CARTILHA.md`, `RITUAIS.md` e a base do agente ganharam só o ponteiro ao índice mestre e ao método. A base do agente (`services/agente/base`) não foi alterada.

**Revisão final (17/12, depois da decisão dos botões)**
- Relatório pós-teste: o veredito aparece uma vez, no topo; a coluna "Clicado?" virou "Testado como" (clique, clique com dado de teste ou não testado, com o motivo); o dado de teste tem campo próprio.
- Inventário de botões do plano de mockups: a mesma regra.
- Validação: tabelas com o mesmo número de colunas, caminhos de exemplo existentes, nenhum dado de cliente, nenhum resíduo de "4 rodadas". Índices e links passam; o único link quebrado é o de antes.

**Onde retomar:** `INDICE_MESTRE.md` (seção 3.0, tabela "Onde está cada etapa") e `01_metodo/modelos/`.
