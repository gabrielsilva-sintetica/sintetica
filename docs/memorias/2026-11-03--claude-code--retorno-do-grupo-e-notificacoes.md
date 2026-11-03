# Memória: retorno do grupo antigo de Grok Bots (05/11) e seção Notificações (2026-11-03)

Pedido do Gabriel: "programe no Atlas para o dia 05/11, pelas CLIs antigas da conta Grok 1, atualizar os bots com o programa novo e o fluxo novo, enviando MDs e prompts; depois pedir ao Grok o webhook e a chave das rotinas (se necessário) na mesma tarefa; se faltar execução manual minha, notificação URGENTE; daí a necessidade de uma seção de notificações no Painel."

## O que ficou pronto (main, deploys feitos: Atlas e painel-api no Fly, painel-api na VPS, Vercel)
- **Seção Notificações** (`/notificacoes`, item no menu, faixa vermelha global enquanto houver urgente aberta): tabela `painel.notificacoes` (urgência urgente|alta|normal|info, passos da ação manual, dedupe por `chave`, estados aberta|vista|resolvida), funções `notificacao_criar`, `notificacoes_listar`, `notificacao_marcar`, `notificacao_resolver_chave` (migration `20261103140000`), rotas `GET /notificacoes` e `PATCH /notificacoes/{id}` no painel-api, `apps/painel/features/notificacoes/` (README lá).
- **Atlas** (`services/agente/src/atlas/retorno-do-grupo.ts`, rotina de 5 min, sem modelo): quando uma conta Grok em `limit_reached` passa de `limit_resets_at` (grok-1: 05/11 00:00 de Brasília = 03:00 UTC) e o grupo dela não é o ativo:
  - **E1:** `talk_to_agent` a cada bot do grupo (comando na fila; a CLI `a2a` que ele já tem) com a atualização: git pull, CLI 1.17, `--so-local` e ouvinte que envia, rotinas só diária de memórias e "Observação" nos 4 centrais com webhook ligado (atualizar a "Ciclo A2A" no lugar), lista de MDs e o prompt dele; ao Grok Machine também o ouvinte e a troca dos prompts dos bots no Grok.
  - **E2** (quando o Grok Machine confirma a E1): pede conferir o webhook de cada rotina dos centrais e enviar ao cofre (`a2a acesso gravar --rotulo webhook-ciclo-<slug>`) só o que mudou ou faltar; responde `mantido|enviado|sem_chave` no ack. Só rótulo e data são lidos do cofre (`acesso_rotulos`).
  - **Fim:** conta volta a `active` (`set_account_state`), registro `retorno-<conta>-<data>` finalizado, aviso informativo. **URGENTE** se o Grok Machine não confirma em 3 h, ou se falta webhook (sem_chave, ou não chegou ao cofre) depois da resposta/2 h; some sozinho quando resolvido. Estado das etapas em `atlas_auditoria` (`retorno_grupo_e1|e2|concluido`).
  - Ensaio sem enviar: `POST /rotinas/retorno?seco=1&forcar=1&conta=grok-1` no Atlas (hoje devolve as 5 mensagens; sem `forcar` devolve lista vazia, porque é antes de 05/11). Migration `20261103140100`: `atlas_auditoria_listar`, `atlas_comandos_estado`, `acesso_rotulos`.
- Contrato e README: `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md` §4, `services/agente/src/atlas/README.md`, MAPA das conexões (seção atlas-mcp).

## Achados do ensaio real (grupo de teste `grok-teste` no banco de produção, apagado no fim)
1. `registro_tarefas.grupo` só aceita principal|secundaria: o erro derrubava a rotina depois de enviar a E1 e a E1 seria reenviada a cada 5 min → auditoria agora grava antes; registro e aviso são acompanhamento (falha vira ação `registro: falhou`, não derruba).
2. `set_account_state` tem argumentos nomeados (`p_label`, `p_state`), não o `{p}` das outras funções: o banco falso aceitava e o real não (404) → corrigido e o falso agora recusa o envelope.
3. `list_fleet` fica 10 s em cache no banco: agente recém-criado só aparece depois (afeta só ensaio).
4. Índice único `agents_papel_central_grupo_uidx`: um bot central por papel e grupo (por isso o grupo de teste não pôde ser `principal`).

## Decisões e conflitos que ficam para o Gabriel saber
- O prompt dos bots (frota/01..04, 00) diz que URL e chave de webhook NÃO passam pelo bot (a tela da rotina guarda a chave mascarada). A ordem nova dele (Atlas pede ao Grok enviar) vale sobre isso: o pedido E2 diz "se você consegue ver a chave, envie; se não, responda sem_chave", e o Atlas então notifica o Gabriel com o comando exato. Não mexi nos prompts da frota.
- Não enviei nada a bot real: o ensaio usou bots de teste (`grok_bot` com papéis centrais e sem webhook no cofre, então o ouvinte só anotaria). Também não liguei nada nas máquinas do Grok.
- O Atlas depende do `atlas-verificar.timer` da VPS (5 min) para acordar a máquina do Fly; está ligado (último ciclo conferido 02:40 BRT).

## Não testado
- Bots reais recebendo a E1 (só em 05/11); o que o Grok Machine faz com o pedido (editar prompts na interface do Grok, ligar o ouvinte); a renovação real dos créditos da grok-1.
- Fluxo concluído com `registro_tarefas` em grupo `principal` pela rotina (testei o registro isoladamente no banco, em transação revertida: criar, atualizar ponto, finalizar).
