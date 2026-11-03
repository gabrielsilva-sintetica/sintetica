# 2 MDs base por projeto e pacote de pedido ao Worker — memória do agente

- **Data:** 2026-11-03 · **Agente:** claude-code (sessão "dois MDs base por projeto", iniciada pelo Controle) · **Projeto/branch:** painel-a2a, `claude/feat-contexto-dois-mds-ad322c` → main (commit `01ae5660` e o seguinte)

## 1. Estado em uma tela
- **Ordem do Gabriel (03/11):** todo pedido a Worker leva contexto suficiente do projeto; para o modelo remetente gastar quase nada, cada projeto tem 2 MDs base (empresa e serviços/objetivos; projeto, como fazemos, o que resolve, em que ponto está), atualizados nos rituais; o remetente escreve só 2 a 4 parágrafos e recebe arquivo pronto, texto estruturado ou índice detalhado e contextual.
- **Feito e na main:** padrão em `processo/11_OS_DOIS_MDS_BASE_E_O_PACOTE_DE_PEDIDO_AO_WORKER.md`; modelos `processo/base_standard_rituals_v2/templates/CONTEXTO_DA_EMPRESA.md` e `CONTEXTO_DO_PROJETO.md`; rituais (04, v2 02_SESSION_START, 03_SESSION_END, 02.4) e linha no CLAUDE.md; `scripts/worker/pacote.mjs` (monta o pacote por código) e `espelhar_no_drive.py`; executor da VPS anexa os 2 MDs quando o pedido traz `ref.projeto`; `pedir_a_vps` ganhou `projeto`, `retorno`, `fonte` e o agente `gpt`; skill `metodo-dos-workers` cita o padrão.
- **18 MDs** em `contexto/projetos/<slug>/` de 9 projetos: aurea-custodia, iocus, k2con, via-permuta, fensor, painel-a2a, sintetica-site, aprendizado-frontend (Distilla), veluna. Espelhados no `continuity_docs` (18 aceitos) e no Drive, subpasta 05, dos 5 clientes com pasta (10 arquivos).
- **Diferença para o pedido:** o pedido falava em 16 projetos; `painel.projects` tem **10** (9 reais + `teste-maquina-viva`, arquivado, sem pasta). Subprodutos (Prompt-Lens, Finder, Zombee, plataformas, Máquina de Vendas, DOIZ, Standard Process) ficam dentro de `veluna/`. Se o Gabriel contava 16 incluindo esses, falta separar cada um.

- **Teste real com 1 Worker (feito):** pedido `36c01cd1-4ffc-4c30-90c8-68570e2ebd3f` ao Worker GPT (Oficina GPT da VPS) com `ref.projeto: sintetica-site`, retorno `indice`, fonte anexada. Remetente escreveu 245 tokens; o pacote com os 2 MDs que o Worker recebeu tem 4.009 (montado pelo executor, sem modelo); fonte 13.863; índice devolvido 14.789 (240 s, `feito`). O Worker usou os MDs (cruzou 776 contatos e R$ 2.734,70 do MD com o site). O índice de fonte pequena não encurtou; ver `processo/11` §7. Guardado em `contexto/projetos/sintetica-site/indices/conteudo-por-pagina.md`.

## 2. Decisões e o porquê
- Ligação no **executor da VPS** (que tem o repositório), não no Fly (a imagem do agente só leva a BASE): qualquer agente que enfileira com `ref.projeto` ganha os 2 MDs sem ler nada.
- O aviso do método sai de dentro dos MDs ao montar o pacote (já vai uma vez no começo do prompt).
- Nada inventado nos MDs: onde não havia fonte, `a confirmar` com quem confirma. FENSOR e Via Permuta têm pouco texto no repositório (o resto está no Drive).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- `painel.projects` não lê por REST (service_role sem SELECT); usar a RPC: `POST /rest/v1/rpc/list_projects` com `Content-Profile: painel` e `{"p":{}}` (chave `A2A_SUPABASE_KEY` de `~/.sintetica/painel-prod.env`).
- Enfileirar pedido sem sessão do painel: RPC `vps_pedido_criar` (mesmo corpo do `POST /v1/interno/vps/pedir`), `agente: "gpt"` exige `ref.tipo` imagem, documento, edicao ou codigo; arquivo anexo = `ref.arquivos` (caminho na VPS).
- VPS: `git pull --ff-only` em `/srv/sintetica/sintetica` e `systemctl --user restart executor-vps executor-gpt`.
- Contagem de tokens sem custo: `POST /v1/messages/count_tokens` (modelo `claude-haiku-5-5`, chave `ANTHROPIC_API_KEY_VEGA`).
- Testes: `node --test scripts/worker/pacote.test.mjs` (5), `services/executor-vps` (25, com um teste novo do pacote), `services/agente` (218) e `tsc` limpo.

## 4. Como continuar
1. No fechamento de cada sessão, atualizar os 2 MDs do projeto e reenviar: `node agentes/grokbot/cli/bin/a2a.js continuidade enviar contexto/projetos/<slug>/<arquivo>.md --projeto <slug> --repo gabrielsilva-sintetica/sintetica` e `python scripts/worker/espelhar_no_drive.py <slug>`.
2. Preencher os `a confirmar` com o Gabriel (principalmente FENSOR, Via Permuta, K2CON e Áurea: estado depois de 20–28/10).
3. Quando um índice de fonte massiva voltar de um Worker, guardar em `contexto/projetos/<slug>/indices/`.

## 5. Pendências e riscos
- Os MDs de Áurea, IOCUS, K2CON e Veluna refletem fotos de 20–28/10: reler os repositórios por `indice` (Cursor) antes de trabalho de código.
- Prospects do CRM (DOIZ, FAENOL, etc.) não são projetos do painel: sem MDs.
- Não testei o caminho por `pedir_ao_atlas` (Fly) nem a skill atualizada na Claude Platform (a skill muda quando o timer de skills da VPS roda).

## 6. Ligações
`processo/11_*`, `docs/memorias/atlas-mcp-e-edwin-gerenciado.md`, `docs/memorias/2026-10-28--claude-code--drive-clientes.md`, `agentes/camadas-piloto/skills/metodo-dos-workers/SKILL.md`.
