# 01 — Continuidade: onde está cada MD de continuidade e de execução

Escrito em 22/11/2026. Tabela completa e automática (cópia → original → título → relação): [TABELA_CONTINUIDADE.md](TABELA_CONTINUIDADE.md). As cópias são retratos; **a fonte da verdade é o original**, no caminho de sempre (rode `node "Central de Organização/gerar-copias.mjs"` na raiz para atualizar).

## O que é "continuidade" na Sintetica
É o conjunto de arquivos que deixa qualquer agente (ou outra conta) retomar uma tarefa sem perguntar nada: o **MD de execução** da branch (`<ID>-<tema>--MD_EXECUCAO.md`, com o bloco `RETOMADA`: onde parou, o que fez, próximo ato, ler/touch/do_not_touch), a **memória de sessão** (R11, `docs/memorias/`) e as **regras e memórias da conta Claude** (`continuidade/multi_agent_continuity/`). Regras: `processo/01` (R3, R11), `02` (E4: MD no ato 1 e atualizado a cada tópico), `04_RITUAL_DE_SESSAO.md`.

## Subpastas

| Subpasta | Arquivos | O que tem | Original |
|---|---|---|---|
| `execucoes_do_painel/` | 77 | Um MD de execução por tarefa do painel A2A e do ecossistema: ondas A/B (fundação e telas), C2–C4 (Clientes, CRM, WhatsApp, propostas), D1–D3 (frota Grok, Vega voz, Distilla), GVI/GAL/UNI (galáxia, universo, Spider), EDWIN, FILA-VPS, GPT, VERCEL, WIN/AND (apps), IOCUS-ADMIN-REMODELAGEM e os de controle (`CONTROLE-PAINEL`, `CONTINUIDADE-PROXIMA-CONTA`) | `docs/diario/execucoes/` |
| `execucoes_do_distilla/` | 30 | MDs de execução das rodadas do subagente de front-end Distilla (repositórios, sites, vídeos de UX, bibliotecas, orquestração, geração multimodelo, índices A–G) | `agentes/distilla/docs/diario/execucoes/` |
| `memorias_de_sessao_R11/` | 82 | Uma memória por execução (`AAAA-MM-DD--agente--tema.md`), escrita ao fim de cada sessão para o Vega e o próximo agente continuarem | `docs/memorias/` |
| `continuidade_da_conta/` | 9 | Regras gerais de execução, PromptLens, Zombee, Finder, estado de 15/10, memórias da conta, "VM nunca desligar em parada", merge das branches finalizadas | `continuidade/multi_agent_continuity/` |

## O que está em execução agora (22/11/2026, pelo `git status` e pelo que está aberto)
Na Sintetica o painel A2A foi construído em outubro e está no ar; o trabalho vivo é pequeno: `IOCUS-ADMIN-REMODELAGEM--MD_EXECUCAO.md` (modificado, ainda sem commit), `VERCEL-push-por-branch--MD_EXECUCAO.md` (novo, T1–T9 feitos; falta provar na cobrança da Vercel que o build parou de ser cobrado), as memórias `2026-11-01 vercel-previews-pulados`, `2026-11-06 higienizacao-de-disco`, `2026-11-07 cutis-skincare`, `2026-10-31 aurea-atendimento-ao-cliente` (novas, sem commit) e o upscale de fidelidade do Colab (`agentes/colab/receitas/upscale_fidelidade.py`, `assets-src/lps-gustavo-brasil/`). Os chats que tocavam essas frentes estão descritos em `../04_chats_da_sintetica/`.

## Como ler uma tarefa (ordem)
1. O MD de execução da tarefa (`RETOMADA` primeiro). 2. A memória de sessão do mesmo tema (mesmo nome, data na frente). 3. O plano/pedido em `../02_garantias_de_execucao/`. 4. O relatório em `../03_relatorios/` se houver. 5. Só então o código.
