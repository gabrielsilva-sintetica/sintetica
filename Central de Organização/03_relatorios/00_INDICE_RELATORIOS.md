# 03 — Relatórios: o que existe e a que se liga

Escrito em 22/11/2026. Tabela completa: [TABELA_RELATORIOS.md](TABELA_RELATORIOS.md).

## Relatórios da Sintetica

| Subpasta | Arquivos | O que é | Relação com repositório e tarefas |
|---|---|---|---|
| `merge_e_prontidao/` | 4 | `MERGE-onda-A--RELATORIO`, `MERGE-onda-B--RELATORIO`, `MERGE-B8-B11-B12--RELATORIO` (o que cada merge juntou, conflitos, o que ficou no ar) e `MAPA_PRONTIDAO_MERGE_ONDA_B` (o que cada branch B entregou antes do merge) | Tarefas A1–A7 e B1–B12 (`01_continuidade/execucoes_do_painel/`); publicados na `main` em 28/10/2026; `docs/memorias/2026-10-28--claude-code--painel-no-ar-e-vega.md` |
| `qa_e_testes/` | 5 | JSONs de QA do painel (`b2-qa-report` tarefas ao vivo, `qa-b3-report` telas de operação, `qa-report-B7` polimento visual, `chat-qa-report` chat, `qa-report` geral). Imagens de prova ficam em `docs/diario/execucoes/capturas/` (binários, não copiados) | Branches B2, B3, B7 e o chat do painel; produzidos pelos testes por código de cada branch (`processo/05`, L7) |
| `metodo/` | 2 | `13_RELATORIOS_padrão` (como relatório se faz no Standard Process) e o relatório de higienização de disco de 06/11 (+20,9 GB) | `processo/base_standard_rituals_v2/13_RELATORIOS.md`; método v2.2 (chat Relatórios) |

Não existem outros relatórios formais na Sintetica: o registro do que foi feito vive nos MDs de execução e nas memórias R11 (ver `../01_continuidade/`). Geradores de relatório por código existem em `scripts/eficiencia/relatorio-de-custo.mjs` e `services/spider/src/relatorio.mjs` (não copiados: são código).

