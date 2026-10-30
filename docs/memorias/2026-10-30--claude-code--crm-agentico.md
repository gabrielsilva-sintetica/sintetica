# CRM agêntico, radar e pesquisa de mercado (C2i) — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code (chat "Painel | Clientes: cadastro, CRM agêntico e polimento", continuado na sessão "Painel | CRM agêntico, radar, sons e publicação") · **Projeto/branch:** painel-a2a, `claude/clientes-campos-702c87` até `63caebc`, depois `claude/recursing-stonebraker-b8706d` (juntada na `main`)

## 1. Estado em uma tela
- **No ar e conferido com o login do Gabriel** (desktop 1440 e celular 375). Capturas em `docs/diario/execucoes/capturas/c2i-no-ar/`.
- **Radar do CRM** (`features/clientes/RadarDoCrm.tsx`, topo da tela CRM): próximo passo vencido, parados há 14 dias, tarefas vencidas e sem quem decide. Cada empresa abre a gaveta. "Rascunhar follow-ups" roda a rotina `crm-follow-up`; "Mapear quem decide" abre uma conversa do Vega por negócio.
- **Ações do Vega na gaveta:** seis ações por `POST /v1/painel/crm/deals/{id}/vega?acao=`:
  - `pesquisa` (padrão), `follow_up`, `reuniao`, `proposta`, `referencia`, `decisor`;
  - cada uma abre a conversa "Vega: <ação> <Nome>";
  - o Vega só rascunha: nunca envia mensagem, e-mail nem proposta.
  - Testado no ar: o follow-up da FAENOL gravou as versões A e B, a tarefa do dia e o próximo passo.
- **Banco:** migration `20261030281500` (`INFRA-C2i-001`).
  - `list_crm` devolve `last_activity_at` e `overdue_tasks` por negócio.
  - Rotinas novas: `crm-follow-up` (diária, 08:30; a primeira roda em 31/10) e `crm-noticias` (sexta, 09:00; a primeira em 06/11).
- **Pesquisa de mercado** dos 7 prospects: seção "Mercado e oportunidades (pesquisa de 30/10/2026)" na aba Pesquisa, fontes no cadastro e uma tarefa comercial por empresa (`tarefa-c2i-*`), pelo modo `mercado` de `supabase/scripts/clientes_crm_dados.py`.
- **Sons novos** em `lib/sons.ts`: `acaoVega`, `radar` (só quando aparece negócio novo no radar), `carimbo` (ficha salva).
- **Animações:** entrada escalonada, varredura do radar, pulso do atraso e brilho do potencial, todas desligadas com `prefers-reduced-motion`.
- **Check-up:** as 17 telas abrem. O único erro comum de console era o `navigator.vibrate` antes do primeiro gesto, corrigido em `packages/vega/src/som.ts`.

## 2. Decisões e o porquê
- **Ações por `?acao=` na rota que já existia:** sem ação, a rota continua fazendo a pesquisa de antes, então nada do que já chamava quebrou.
- **O Vega rascunha, o Gabriel envia:** isso não é trava. É o combinado de quem fala com o cliente.
- **"Oportunidade de expansão" ficou fora:** o formato ainda não foi escolhido pelo Gabriel.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **`db push` em produção:** o modo automático pede o OK do Gabriel no chat ("Production Deploy"). Peça com o comando pronto e siga com o resto enquanto espera.
- **`run_local.sh` e `verifica.sql`** quebram a cada migration de outro chat (contagem de tabelas, lista de funções). Atualize as contagens no mesmo commit.
- **Suíte inteira do front:** com a compilação Rust em paralelo, 9 testes de outras telas estouram o tempo. Sozinhos passam.
- **Conflito no `INDICE_DO_REPOSITORIO.md` (gerado):** fique com o da main e rode `npm run cache:atualizar -w @sintetica/agente`.
- **Python com `\r` dentro de string normal** vira quebra de linha no arquivo. Use `chr(92)` ou string crua para escrever caminho do Windows.
- **Conferir uma ação nova antes do Fly é perigoso:** a API antiga ignora `?acao=` e roda a pesquisa (gasta Vega). Teste a ação só depois do deploy.

## 4. Como continuar (próximos passos exatos)
1. Conferir em 31/10 a primeira `crm-follow-up` (conversa "Rotina: CRM, follow-up dos parados" no Chat).
2. Nova rodada de mercado: editar `MERCADO` no script e rodar `python -X utf8 supabase/scripts/clientes_crm_dados.py mercado > mercado.sql`. A seção é trocada, nunca duplicada.

## 5. Pendências e riscos
- `memoria:indexar` não grava enquanto o Gemini recusar o lote de embeddings (nível gratuito).
- Cada clique em "Mapear quem decide" abre uma conversa por negócio. Hoje são 6, e isso entra no teto do Vega.

## 6. Ligações
`[[2026-10-30--claude-code--clientes-campos]]`, `docs/diario/execucoes/C2i-crm-agentico--MD_EXECUCAO.md`, `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` §9, `docs/ambiente/MUDANCAS_INFRA.md` (INFRA-C2i-001 e 002).
