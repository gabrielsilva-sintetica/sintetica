# Repositório pelo Cloud Cursor e pelo Origin — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code (chat "Repositório via Cloud Cursor e Origin") · **Projeto/branch:** painel-a2a, `claude/repo-via-cloud-cursor-385880` (já na main por fast-forward)

## 1. Estado em uma tela
- Regra do Gabriel (31/10) gravada na íntegra em `processo/06`, como L8 em `processo/05`, no método da frota §7, nos prompts 01 a 05 dos bots, no Manual de Bordo §2, em `docs/integracoes/cursor.md` §7, no `DISTILLA.md` §8, em `docs/integracoes/edwin.md` e nas instruções do Vega (`instrucoes/METODO_DE_EFICIENCIA.md` §1b, `FROTA_DO_GROK.md`).
- Vega e Distilla: `repo_pelo_cursor` (modo ler/alterar) e `ver_agente_cursor` em `services/agente/src/tools/cursor.ts`, no núcleo de ferramentas; papéis do Vega (itens 11, 15, 17) e papel do Distilla dizem para ler repositório por elas.
- Supabase: orientação `repositorio-pelo-cloud-cursor` (lembrete em todo comando, detectores, pergunta diária), fichas `cursor-cloud` e `origin` do Manual atualizadas, função `painel.repo_pelo_cursor_uso` (migration 20261031230000, aplicada), eventos do agente `claude-code-repo-via-cloud-cursor`.
- Spider: checagem `services/spider/checagens/repo-pelo-cursor.mjs`. Medido na aplicação: 22 leituras diretas do Vega em 7 dias, 0 pelo Cloud Cursor.
- BASE do Vega e do Distilla regeradas (`cache:atualizar`) e memória indexada (233 pedaços novos, só palavras: a cota grátis do Gemini recusou os vetores).
- Conta cursor-1: Cloud Agent de leitura real `FINISHED` em 16,5 s e 22 s no Fly. Conta cursor-2: chave criada e salva em todos os lugares, mas o Cloud Agent volta 400 `usage_limit_exceeded` (saldo pré-pago US$ 0) e a conta não vê repositórios (GitHub sem conexão).

## 2. Decisões e o porquê
- A ferramenta chama a API do Cursor direto do agente (mesmo processo no Fly, mesmas variáveis), sem rota nova na painel-api: menos peças.
- Ordem das contas: `CURSOR_API_KEY_SINTETICA` (cursor-2) e depois `CURSOR_API_KEY` (cursor-1); troca em 400/401/402/403/429/5xx. 404 não troca (é erro do pedido).
- `ler_arquivo_repo` e companhia continuam existindo ("sempre que possível", palavras dele): ficam para um arquivo pequeno que o Vega vai citar.
- Critério do aviso do Spider (meu, ajustável): leitura direta maior que pelo Cloud Cursor em 24 h.

## 3. O que aprendi
- **Caminho sem saldo (cursor-2):** worker do Cursor na VPS (`agent worker`, "Enable my machines" ligado na conta, CLI logada por `agent login` e sem `CURSOR_API_KEY` no ambiente) + agentes criados na tela + follow-up `POST /v1/agents/{id}/runs`. Criar agente pela API cobra saldo pré-pago, mesmo com `env: {type: "machine", name: "vps-sintetica"}`. `agent -p "& …"` não vai à nuvem.
- O run do Cloud Agent traz a resposta final em `result` (`GET /v1/agents/{id}/runs/{runId}`); `GET /v1/agents/{id}` dá `latestRunId`. Não existe `/conversation`.
- Mesmo em modo leitura o Cursor cria um nome de branch `cursor/…` no run; sem commit, nada sobe.
- **A VM do Cloud Agent nasce do snapshot do ambiente do Cursor e pode estar atrás do GitHub**: leu a main antiga. A ferramenta agora começa com `git fetch origin <ref> && git checkout --detach FETCH_HEAD` (testado: leu a main atual em 26 s).
- `a2a orientacao md` reescreve o `processo/07` sem o rodapé: recolocar.
- `sync_with_base_branch` do app recusa este repositório (a URL do `origin` tem credencial); o merge da main foi feito com git.
- `a2a progresso --state` aceita só working, waiting, blocked, idle, limit_reached, error.

## 4. Como continuar
1. (Feito em 31/10: chave criada e salva.) Falta: saldo e GitHub na cursor-2. Antes era: quando o Gabriel criar a chave da conta cursor-2 (painel do Grok da Sintetica → API keys, tipo Cursor): gravar `CURSOR_API_KEY_SINTETICA` em `~/.sintetica/painel-prod.env`, `flyctl secrets set` no `sintetica-painel`, no cofre (`a2a acesso gravar --rotulo cursor-2`, só completando), e testar um Cloud Agent de leitura com ela.
2. Conferir o Privacy Mode da cursor-2 (precisa ser "Privacy Mode (no training)"; o Legacy dá 400 nos Cloud Agents).
3. Em 7 dias, ler `painel.repo_pelo_cursor_uso` e o achado do Spider para medir a troca.

## 5. Pendências e riscos
- Chave da cursor-2 e Privacy Mode dela: dependem do Gabriel no navegador.
- Agente da VPS só pega a ferramenta quando atualizar a árvore e reiniciar (timer `atualizar-repos`).

## 6. Ligações
MD de execução `docs/diario/execucoes/RCC-repo-via-cloud-cursor--MD_EXECUCAO.md`; `docs/integracoes/cursor.md` §7; `[[frota-do-grok]]`, `[[metodo-eficiencia-e-spider]]`.

## 7. Rodadas de otimização (31/10, noite)
- **Não testar pelo chat do Vega:** orientações `gerente-nao-chama-o-vega` e `nenhum-agente-usa-o-vega`. Medir por `painel.leitura_repo_comparativo`, `painel.cursor_execucoes_resumo`, Cloud Cursor direto e índice.
- O custo de uma pergunta ao Vega é o número de voltas (cada volta relê a BASE: ~US$ 0,047 com 420 mil caracteres, ~US$ 0,032 com 282 mil).
- Pool do banco: `painel.cache_leve` nas leituras pesadas (`spider_teia` 1,6 s → 20 ms), painel-api com 6 conexões; o modo transação do pooler quebra o sqlx (comandos preparados): não ligar.
- Índice: `painel.repo_achar` / `achar_no_repo`, timer `indice-dos-repos` na VPS. BASE: lista `SOB_DEMANDA` em `services/agente/src/base-build.ts`.
- Origin: codebase `gabriel-silva-sintetica1` na cursor-2 (9 repositórios; o `sintetica` está no Origin da cursor-1).

## 8. Rodada 5
- Orientação `modelos-por-tarefa`: Haiku lê (inclusive entregas do Cloud Cursor), Sonnet executa, Opus só no difícil. `condensar.ts` no agente.
- cursor-1 na VPS: login da CLI em `/srv/sintetica/cursor-1-home` (com `.ssh` ligado ao do usuário), workers `vps1-*`; Grok VM: `grok-vm-*` (4 agentes). Não apagar logins: o Gabriel pediu.
- Bots usam `a2a repo achar` e `a2a cursor ler|alterar`.
- Comando ao Grok Machine pode ficar `done` sem resultado mesmo tendo sido feito: conferir o efeito.

## 9. Rodada 6 (01/11)
- Vega, Edwin, scout e worker: Haiku em esforço mínimo. Distilla e estrategista: Opus em esforço mínimo. Spider (conserto e diagnóstico) e código da fila: Sonnet em esforço mínimo. Executor: `EXECUTOR_MODELO_<TIPO>` e `EXECUTOR_ESFORCO_<TIPO>`; Spider: `SPIDER_CONSERTO_MODELO` e `SPIDER_CONSERTO_ESFORCO`.
- O Haiku cobra 5x acima de 100 mil tokens de prompt: o prompt do Vega ficou em 98.352 (BASE 186 mil caracteres, 20 ferramentas no núcleo; as adiadas não contam, medido). Ferramenta nova no núcleo ou documento novo na BASE empurra para cima: conferir com `npm run base:contar -w @sintetica/agente -- --env ~/.sintetica/painel-prod.env` (contagem gratuita).
- Ajuste do Gabriel no mesmo dia: **Distilla no Sonnet em esforço alto** (não Opus). Estrategista (`consultar_opus`) continua Opus em esforço mínimo.
