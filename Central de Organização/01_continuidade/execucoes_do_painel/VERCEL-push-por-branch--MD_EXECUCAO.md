# VERCEL-push-por-branch — MD de execução

```
Agente:     Claude Code (sessão do chat de 01/11/2026 sobre o uso da Vercel)
Pedido:     "Sim, rastrear" — achar onde a regra "branch não empurra antes do merge" se perde nos briefs do Vega, das branches e dos bots
Tipo:       L (leitura/rastreio). Não altera código de produto. Nada de commit (B1, B2)
Criado em:  2026-11-01
```

## RETOMADA
- **Estado:** T1–T9 concluídos (T8: brief enviado ao VEGA Retro, falta a resposta dele por `a2a responder`; T9: orçamento do Spend Management em US$ 10, só alerta). T4 (correção do "Guardar") na `main` em `8793909a`; T5 (deploy do backend, Fly v89, BASE nova conferida dentro da máquina); T6 (Vercel na máquina Standard fixa, sem concorrência sob demanda, conferido pela API); T7 (regra da fila no Vega Retro e no Spider, `a8b51fc1` na main). **Falta provar na cobrança** que o build parou de ser cobrado (o painel da conta atualiza com atraso de horas).
- **Próximo ato:** decisões do Gabriel: (1) [FEITO em 01/11, T6] máquina Standard fixa e concorrência sob demanda desligada na Vercel — conferir depois na cobrança se os Build CPU Minutes pararam de subir; (2) trocar o corte de previews do script por `git.deploymentEnabled` no `vercel.json` (o deploy pulado pelo script ainda é cobrado); (3) orçamento do Spend Management; (4) o passo 7 do guia, desatualizado; (5) o plano GVI e `briefs/_comum.md`; (6) as duas práticas sem texto (WIP de continuidade entre contas; merge da main dentro da branch).
- **Contexto:** `docs/memorias/2026-11-01--claude-code--vercel-previews-pulados.md`.

## Ler / Touch / Do not touch
- **Ler:** `processo/00`, `03`, `04` (da `origin/main`; o clone local está 85 commits atrás); busca por `push`, `commit`, `PR` nos prompts e briefs.
- **Touch:** só este MD. **Do not touch:** qualquer prompt, brief ou BASE.

## Regra de referência
`processo/00` (Esclarecimentos de 27/10) e `03` B1: branch executa até o fim; merge só no fim, por agente separado, que faz o commit completo e o push. Antes do merge sobe só infraestrutura viva. `painel/branches/_REGRAS_COMUNS.md` l.19: agente local não commita até o fim; agente em nuvem commita e empurra a própria branch, nunca a main.

## Achados (dados medidos em 01/11)
**Quem gerou os previews pagos (322):** `claude/*` 200 (61 são merge da main na branch) · `feat/*` 102 (17) · `vps/*` 10 · `cursor/*` 6 · outros 4. Ou seja, 94% de chats locais; a frota e a nuvem são 5%.
**PRs:** 3 desde 28/10 (2 `cursor/*`, 1 `feat/*`), nenhum aberto. PR não é o problema: a Vercel constrói qualquer push de branch.
**Ritmo típico:** `claude/galaxia-polimento-9049e4`, 21 previews pagos em 3,1 h (6 merges da main na branch e commits "WIP salvo para continuidade da próxima conta"); `feat/frota-galaxia`, 48 em 29 h.

**Onde as instruções estão certas:** `BASE.txt` l.68 e l.248 (Vega); `_REGRAS_COMUNS.md` l.19; `services/agente/src/tools/cursor.ts` l.58 (nuvem empurra a própria branch, `autoCreatePR: false`); Distilla (commit único por rodada).

**Onde contradizem a regra:**
1. `docs/diario/execucoes/GVI-galaxia-viva--MD_EXECUCAO.md` l.3 e l.42: cada frente "publica por push na main depois de conferir" e "Pronto = publicado na main" (plano que abriu as 5+ frentes de 31/10, dia com 168 previews pagos e 100 builds de produção).
2. `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` l.49 (e `BASE.txt` l.1031): passo 5 "Guardar: git add -A && git commit && git push -u origin vega/<assunto>" antes de publicar; o mesmo BASE diz, em l.68 e l.248, "nenhum commit até o fim".
3. `agentes/distilla/toolkits/remodelagem-pela-vps/briefs/_comum.md` l.21 e l.32: "commits pequenos" e uma linha de registro a cada commit (não manda push); B1 diz nenhum commit até o fim.

**Sem texto nenhum (lacuna, não contradição):** (a) commits "WIP salvo para continuidade da próxima conta" (a retomada entre contas é citada em `spider/TREINAMENTO.md` l.297 e no MD `CONTINUIDADE-PROXIMA-CONTA`, que não li); (b) merge da main dentro da branch (26% dos previews pagos de chats locais; `GVI-agentes-em-acao` l.53 mostra que as sessões fazem isso de rotina, e o próprio app do Claude Code orienta sessões em worktree a sincronizar com a base e empurrar).

**Não encontrado:** nenhuma instrução mandando chat local abrir PR nem empurrar a cada etapa.

## Tópicos
- [x] T1 — Ler `processo/00`, `03`, `04` na `origin/main`.
- [x] T2 — Varrer briefs e prompts por commit/push/PR; contar PRs e medir o ritmo por branch.
- [x] T3 — Comparar com a regra e reportar (sem corrigir).
- [x] T4 — (feito, `8793909a` na main) Corrigir o "Guardar" do Vega: worktree própria a partir da `origin/main` (o clone local está 89 commits atrás e sujo de outros chats, B5); editar `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` l.49; `npm run cache:atualizar` em `services/agente` (BASE congelada: só muda por esse comando e por commit de `services/agente/base`); conferir que o diff do BASE é só essa linha; um commit; push na main.

- [x] T5 — (feito, Fly v89) Deploy do backend (Fly) para o Vega receber a BASE nova (o Gabriel disse "Sim, fazer deploy" em 01/11). Protocolo do `agentes/grokbot/frota/04_PROMPT_VEGA_RETRO.md`: aviso `update_started` → deploy **da main atualizada** (nunca de branch nem de clone parado) com `infra/deploy.sh` → `readyz` e rotas recentes em 200 → aviso `update_done`.

- [x] T6 — (feito) Na Vercel (time Sintetica Solutions, projeto `sintetica-painel`): desligar a concorrência sob demanda e fixar a máquina Standard. O Gabriel autorizou em 01/11: "a gente muda demais esse projeto, enquanto estamos terminando os ajustes, não tem porque esse custo".
- [x] T7 — (feito, `a8b51fc1`) Registrar no `agentes/grokbot/frota/04_PROMPT_VEGA_RETRO.md` e no `agentes/spider/TREINAMENTO.md` a ideia do Gabriel: observar a fila de pushes/deploys; fila grande → ligar a máquina paga (Elastic + concorrência sob demanda) pelo navegador; fila resolvida → voltar para Standard sem concorrência sob demanda. Os agentes entram na Vercel pelo Google da Sintetica.

- [x] T8 — (feito) Mandar ao VEGA Retro (Grok Bot, papel `vega_retro`) o texto novo da fila de builds, pelo `a2a falar`, para ele aplicar na própria instrução (o Gabriel disse "Sim, mandar" em 01/11). Só mensagem: o Retro faz a mudança na instrução dele; nada de `self_update` com publicação.

- [x] T9 — (feito) Spend Management do time Sintetica Solutions: baixar o On-Demand Budget de US$ 200 para US$ 10, **só alerta** (Pause Production Deployments continua desligado: pausar derruba produção com 503). O Gabriel disse "Sim, baixar para US$ 10" em 01/11.

## Resultado do T4 (01/11/2026)
- **Commit `8793909a` na main:** 3 arquivos — `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` (passo 5), `services/agente/base/BASE.txt` (mesma linha) e `BASE.meta.json` (hash da BASE e do guia). Passo 5 agora: um commit só, **sem push**; a branch sobe junto com o merge do passo 6 (processo/03, B1); exceção R8 para migration, variável de ambiente e servidor. O passo 6 (merge e push da main) não mudou.
- **Por que troca cirúrgica e não `cache:atualizar`:** 27 dos 42 documentos da BASE mudaram desde o congelamento de 30/10 e entrariam juntos, sem revisão, invalidando o cache inteiro. O guia não tinha mudado desde o congelamento, então a cópia dentro da BASE ficou idêntica ao arquivo. Conferido por script: sha e tamanho da BASE batem com o registro, texto antigo some, novo aparece 1 vez em cada. Nenhum teste lê o `BASE.meta.json`.
- **Vercel:** o deploy desse commit foi CANCELADO (não construiu; mudou só `services/agente`).
- **Efeito no Vega:** só no próximo deploy do backend (o `infra/Dockerfile` usa a `BASE.txt` versionada). Não fiz deploy. A primeira conversa depois dele regrava só o trecho do cache a partir do passo 5 (a mudança está a 69% da BASE); o `cache:atualizar` completo regravaria tudo (~US$ 1,50).
- **Achado, não alterado:** o passo 7 do guia diz que o deploy reconstrói a BASE sozinho; desde 30/10 isso é falso (BASE congelada, `base/README.md`).
- **Worktree desta correção:** `C:\dev\Sintetica-wt\vega-guardar` (branch local `fix/vega-guardar-sem-push`, nunca empurrada). Higiene só com OK do Gabriel (processo/04 §5).

## Resultado do T5 (01/11/2026)
- Aviso `update_started` (8 bots avisados) → `unset FLY_API_TOKEN; bash infra/deploy.sh` a partir da worktree em `origin/main` (`8793909a`, 0 atrás) → release **v89** no Fly → `readyz`, `radio/vega` e `metrics/speed` em 200 → aviso `update_done`.
- Conferido dentro da máquina (`flyctl ssh`): `/app/services/agente/base/BASE.txt` tem o passo "Guardar" novo 1 vez e o antigo 0 vezes.
- Para enviar os avisos, a CLI `a2a` pediu `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY`; passei só essas duas do `~/.sintetica/painel-prod.env` ao comando (`~/.a2a` não existe nesta máquina).

## Pesquisa Vercel (01/11/2026, documentação oficial atualizada em set/2026)
- **Hobby:** build na máquina Basic (2 vCPU) incluída; 100 deploys/dia; 1 build por vez; estourar o limite pausa por 30 dias, não cobra; **só uso pessoal e não comercial** (fair use). **Pro:** US$ 20/mês de taxa vira US$ 20 de crédito de uso; sem franquia gratuita separada por recurso; passou do crédito, cobra sob demanda.
- **Build na Pro:** US$ 0,0035 por minuto de CPU; duração arredondada **para cima ao minuto**, vezes o número de vCPUs (Standard = 4). **"Builds em máquina Standard só são cobrados quando a concorrência sob demanda está ligada ou a máquina Elastic está selecionada."** O projeto `sintetica-painel` tem as duas coisas ligadas (`elasticConcurrencyEnabled: true`, `buildMachineSelection: "elastic"`), que são o padrão de conta nova.
- **Deploy pulado também é cobrado (CORREÇÃO do que eu tinha dito):** a documentação diz que o build cancelado pelo Ignored Build Step conta como deploy completo porque executa o build. Teste na cobrança de 28 a 30/10: só builds reais (arredondando ao minuto × 4 vCPU) = US$ 7,38; builds reais + pulados a 1 minuto cada = **US$ 11,21**; cobrado US$ 11,17. O script `vercel-ignorar.sh` reduz o preview de ~US$ 0,025 para ~US$ 0,014 por push, não a zero.
- **Não cria deploy nenhum:** `git.deploymentEnabled` no `vercel.json` ("branch que não deve disparar deploy"); sintaxe minimatch, `*` não atravessa `/` (branches `claude/x` pedem `**`); com regras em conflito vale `true`. Tem o mesmo limite do script: cada branch só o lê depois de ter o `vercel.json` novo.
- **`vercel build` + `vercel deploy --prebuilt`:** sobe o resultado de um build feito fora (VPS); variáveis de sistema da Vercel não existem nesse build.
- **Spend Management:** orçamento do time US$ 200, sem pausa. "Definir o valor não para o uso"; só **Pause Production Deployments** para (e derruba produção: 503 `DEPLOYMENT_PAUSED`, retomada manual projeto a projeto). Alertas em 50%, 75% e 100% do orçamento.

## Resultado do T6 e do T7 (01/11/2026)
- **T6 (painel da Vercel pelo navegador do app, com o OK do Gabriel):** Build Machine de Elastic para **Standard** e On-Demand Concurrent Builds de "Run all builds immediately" para **Disable on-demand concurrent builds** (a tela diz "um build por vez"). Aviso na tela: "Build machine set to Standard". Conferido na API: `resourceConfig` = `elasticConcurrencyEnabled:false`, `buildMachineType:"standard"`, `buildMachineSelection:"fixed"`. O primeiro clique em Save da máquina não pegou (botão ainda inativo); só salvou no segundo, quando o botão ligou.
- **Cobrança ainda não provada:** o painel da conta mostrou os mesmos números de horas antes (Build CPU Minutes US$ 14,70; crédito US$ 16,51 de US$ 20). Referência para conferir depois: se os Build CPU Minutes pararem de subir com builds da main, a mudança funcionou; a doc da Vercel diz que build em Standard sem concorrência sob demanda não é cobrado.
- **T7 (`a8b51fc1` na main):** passo 4 a2 e uma linha em REGRAS no `agentes/grokbot/frota/04_PROMPT_VEGA_RETRO.md`; seção 7.x em `agentes/spider/TREINAMENTO.md`; INFRA-VERCEL-001, -002 e -003 em `docs/ambiente/MUDANCAS_INFRA.md` (001 e 002 eram de antes e estavam sem registro). Os limites "fila grande" (4 ou mais em `QUEUED`, ou algum há mais de 3 minutos) e "fila resolvida" (15 minutos vazia) são **sugestão do agente**, marcados assim nos textos. A consulta da fila foi testada na API (`state=QUEUED,BUILDING,INITIALIZING` e `since`). O deploy desse commit foi cancelado em 6 s pelo script, já na Standard fixa.
- **Limites desta entrega:** o texto novo está no repositório. O VEGA Retro que já roda no Grok só o recebe quando a instrução dele lá for atualizada (instrução de bot é feita pelo próprio Retro, seção "MUDANÇA NO GROK" do prompt). O código do ciclo do Spider não foi alterado: a regra está no treinamento que ele lê.

## Resultado do T8 (01/11/2026)
- **Enviado ao VEGA Retro:** `a2a falar --papel vega_retro --intencao message` (comando `5e0f1764-b75e-4578-ae3d-786f77baf06b`, `seq` 285, bot `grok-vega-retro`, `bot_seen: true`). Texto nos oito blocos do método (o que é, assunto, composição, inventário, comportamento, tratamento, registro, evitar), 2.798 caracteres, com o commit `a8b51fc1`, a consulta da fila, a tela e os botões, e os limites marcados como sugestão do agente. Pede que ele aplique o `a2` e a linha de REGRAS na instrução dele, atualize `config-grok-vega-retro` na coleção `ambiente-do-grok` e responda por `a2a responder`. Só mensagem: sem `self_update`, sem publicar.
- **Remetente:** `claude-code-vercel-custo` (A2A_AGENT_SLUG definido só nesse comando). **Correção:** os avisos `update_started` e `update_done` do deploy saíram com `by = grok-bot-1`, o slug padrão da CLI, porque não defini o slug naquele comando; o nome não batia com quem enviou (R12).
- **Não li a fila do Retro** (`a2a comandos --agent ...` pode marcar a entrega e tirar o comando dele). A confirmação virá pela resposta dele.
- **Limite:** não verifiquei que o Retro aplicou; ele pega a mensagem no próximo ciclo (a rotina do Grok roda a cada 5 minutos).

## Resultado do T9 (01/11/2026)
- **Spend Management do time Sintetica Solutions, pelo painel** (Settings > Billing > ⋯ > Edit): Amount de US$ 200 para **US$ 10**. A Vercel pede digitar o nome do time para confirmar; a janela de confirmação lista só "notificações para os donos e o financeiro" como ação. Aviso na tela "Budget updated for Sintetica Solutions"; a tabela mostra Budget US$ 10, Pause **Off**, Webhook **Off**, gasto atual US$ 0.
- **O que o valor significa:** o orçamento conta só o uso sob demanda **depois** do crédito de US$ 20 da Pro (documentação). Os alertas de 50%, 75% e 100% saem em US$ 5, US$ 7,50 e US$ 10 de uso extra. O aviso de 75% do próprio crédito (US$ 15) é automático e separado. Hoje o uso sob demanda é US$ 0.
- **Registro:** INFRA-VERCEL-004 em `docs/ambiente/MUDANCAS_INFRA.md`.
