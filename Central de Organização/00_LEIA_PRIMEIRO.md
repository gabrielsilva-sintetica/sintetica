# Central de Organização — LEIA PRIMEIRO (para o chat/conta que está começando)

Criada em 22/11/2026 no repositório `C:\dev\Sintetica`. Tudo aqui é **cópia**: nenhum original foi movido, renomeado ou apagado. A fonte da verdade é o original, no caminho de sempre. Para atualizar as cópias e as tabelas: `node "Central de Organização/gerar-copias.mjs"` na raiz (só Node, sem build).

## O que existe aqui (e o que cada coisa explica)

| Caminho | Conteúdo | Índice explicativo |
|---|---|---|
| `01_continuidade/` | 198 cópias: 77 MDs de execução do painel, 30 do Distilla, 82 memórias de sessão (R11), 9 de continuidade da conta | `01_continuidade/00_INDICE_CONTINUIDADE.md`, `TABELA_CONTINUIDADE.md` |
| `02_garantias_de_execucao/` | 42 cópias: planos e pedidos da Sintetica (10), planos por branch do painel (31) e o texto do Método v2.2 (1). A Sintetica **ainda não aplicou** o método de Garantia, então valem os planos de execução | `02_garantias_de_execucao/00_INDICE_GARANTIAS.md`, `TABELA_PLANOS_E_GARANTIAS.md` |
| `03_relatorios/` | 11 cópias: relatórios de merge das ondas, mapa de prontidão, JSONs de QA, método de relatórios | `03_relatorios/00_INDICE_RELATORIOS.md`, `TABELA_RELATORIOS.md` |
| `04_chats_da_sintetica/` | Os 27 chats da conta neste repositório: hierarquia (controle → filhos → netos), o que cada um fazia, como recriar todos em outra conta, cruzamento com o Método Eficiente v2.2 | `04_chats_da_sintetica/00_CHATS_E_COMO_RECRIAR.md` |
| `05_memorias_da_conta/` | As 98 memórias da conta para este repositório (+ `MEMORY.md`): preferências e regras do Gabriel, estado de cada frente | `05_memorias_da_conta/00_INDICE_MEMORIAS.md` |
| `06_chats_reais_por_transcricao/` | **[conta 158f8af9, 22/11]** Os 37 chats reais lidos das transcrições `.jsonl` (o 04 vem dos MDs e cita 27) | `06_chats_reais_por_transcricao/00_CHATS_REAIS_POR_TRANSCRICAO.md` |
| `07_INDICE_DA_MINHA_CONTA.md` | **[conta 158f8af9]** Quais entradas vieram desta conta/sessão e o que foi só conferido | — |
| `09_INDICE_DA_SESSAO_66992bcf.md` | **[sessão 66992bcf]** Conferência por cmp e o que faltava (1 cópia R11, 2 chats da própria Central no 06) | — |
| `gerar-copias.mjs` | Gera as cópias e as três tabelas | — |

## O que você (outra seção/conta) deve fazer, nesta ordem

1. **Leia TODOS os arquivos acima sem exceção, incluindo o 06 e o 07** antes de continuar: os cinco índices, as três tabelas e, do que for da sua tarefa, o original completo (bloco `RETOMADA` primeiro). Não afirme leitura que não fez; se algo não abrir, avise.
2. **Use a skill `metodo-eficiente-v2-2`** (texto-fonte em `02_garantias_de_execucao/metodo_eficiente_v2.2/00_METODO_EFICIENTE_v2.2.md`) e siga o que ela manda: salvar o pedido exato do Gabriel em `GARANTIA_DE_EXECUCAO__<Tarefa>.md`; plano hiperdetalhado cruzado com as Garantias antes de agir; só dizer "feito" depois de cruzar de novo; chats nomeados `<SEÇÃO> | <TEMA> | <PAPEL>`, em ignorar permissões, nunca build local, sem subagente; rotinas de 5/3/15/30 min; Tester em 375/768/1280. Atenção: o v2.2 manda pasta completa sem worktree; a Sintetica trabalhou com um worktree por chat (ver cruzamento em `04`) — pergunte ao Gabriel qual vale aqui.
3. Leia o processo da Sintetica: `CLAUDE.md` da raiz, `processo/00_INDICE.md`, `04_RITUAL_DE_SESSAO.md`, `06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`, `07_ORIENTACOES_DO_GABRIEL.md`. Regras que mais pegam: R13 (nunca criar regra que o Gabriel não falou), L6 (terceirizar com a frota), E12 (sem subagente sem pedido), R12 (chat novo = nome novo), resposta de fechamento começa pelo estado do Git, memória R11 em `docs/memorias/` ao fim.
4. Para recriar os chats como estavam, siga `04_chats_da_sintetica/00_CHATS_E_COMO_RECRIAR.md` (§3). Os ids `local_…` são da conta antiga: abrir chats novos com nomes novos.
5. Em dúvida que muda o resultado: pergunte ao Gabriel. O resto, faça.

## Estado em 22/11/2026 (verificado, não suposto)
- Painel A2A no ar desde 28/10; trabalho vivo é pequeno: `IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md` (modificado), `VERCEL-push-por-branch--MD_EXECUCAO.md` (falta provar na cobrança), memórias novas e o upscale de fidelidade do Colab, tudo sem commit. Nada desta Central foi commitado.
- **Lacunas honestas:** nenhum chat desta conta está aberto com `cwd` em `C:\dev\Sintetica` além deste; a lista dos 27 vem de `CONTROLE-PAINEL` e `CONTINUIDADE-PROXIMA-CONTA` (31/10), não do histórico das conversas.
