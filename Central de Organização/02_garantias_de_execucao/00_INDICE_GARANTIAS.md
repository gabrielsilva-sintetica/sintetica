# 02 — Garantias de Execução (e, na Sintetica, os planos de execução)

Escrito em 22/11/2026. Tabela completa: [TABELA_PLANOS_E_GARANTIAS.md](TABELA_PLANOS_E_GARANTIAS.md).

## Ponto de partida (dito pelo Gabriel)
O método de **Garantia de Execução** (Método Eficiente v2.2, §6: o prompt exato do Gabriel salvo em `GARANTIA_DE_EXECUCAO__<Tarefa>.md`) **ainda não foi aplicado no repositório da Sintetica**: aqui não existe nenhum arquivo `GARANTIA_*`. Por isso esta pasta junta o que cumpre o mesmo papel na Sintetica — os **planos de execução** — e o texto-fonte do **Método Eficiente v2.2**, que define como a Garantia se faz. Nada foi inventado: nenhum arquivo `GARANTIA_*` novo foi criado para a Sintetica (R13).

## Subpastas

| Subpasta | Arquivos | O que é | Ao que se liga |
|---|---|---|---|
| `planos_e_pedidos_da_sintetica/` | 10 | `painel--00_PLANO_MESTRE.md` (plano geral das ondas, contratos 01–11, D1–D14), `painel--README.md`, `distilla--PLANO_DE_RODADAS.md`, e os **pedidos exatos feitos à frota/Antigravity**: `C2e` (prompt Antigravity de Clientes), `D1c` (galáxia rodada 2), `D1e` (VMs e Workers), `D3b` (Distilla), `SPV-pedido-a-frota-*` (mapa e peças da teia do Spider), `UNI-universo-visao-e-chats` | Cada pedido está atrelado a um MD de execução com o mesmo prefixo em `01_continuidade/execucoes_do_painel/` (C2e↔C2*, D1c/D1e↔D1*, D3b↔D3, SPV↔SPV, UNI↔UNI) |
| `planos_por_branch_do_painel/` | 31 | Um prompt/plano por branch do painel (`painel/branches/`), mais `B9_PLANO_DE_ACELERACAO` | `01_continuidade/execucoes_do_painel/A*`, `B*` (mesmo ID) |
| `metodo_eficiente_v2.2/` | 1 | `00_METODO_EFICIENTE_v2.2.md`: texto do Gabriel, sem edição, e as regras de todos os níveis | Skill `metodo-eficiente-v2-2`; cópia original está fora do repositório e foi só lida |

## Cadeia do método (v2.2 §6)
`Garantia de Execução` (Controle, texto exato) → `Garantia de Execução de Branch` (`<N#>--GARANTIA_DE_EXECUCAO_DE_BRANCH.md`) → `Garantia de Execução Auditoria` (`<N#>--GARANTIA_DE_EXECUCAO_AUDITORIA.md`); pedido avulso em `PEDIDO__<assunto>.md`. A §1 (pedido do Gabriel) nunca se edita.

## Onde aplicar primeiro na Sintetica (sugestão, uma linha; não implementado)
Quando o Gabriel mandar a próxima tarefa de peso aqui, o Controle salva o prompt como `GARANTIA_DE_EXECUCAO__<Tarefa>.md` ao lado do MD de execução correspondente em `docs/diario/execucoes/`.
