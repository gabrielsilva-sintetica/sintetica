# Vercel: previews de branch pulados e custo de builds (01/11/2026)

**Pedido do Gabriel:** a conta Vercel da Sintetica avisou US$15 de US$20 usados; ele só usa a Vercel para deploy. "Sim, pule os previews".

**Diagnóstico (API de cobrança + painel da Vercel, time `sintetica-solutions`, Pro, ciclo 27/10–27/11):**
- Em 01/11: US$16,69 / US$20 de crédito; Build CPU Minutes US$14,70; cobrança extra US$0.
- O painel rodando (funções, memória, tráfego) soma ~US$1,7. O gasto é build disparado por push.
- 28/10 a 01/11: previews por dia 13, 45, 90, 168; production por dia 25, 31, 77, 100; cerca de US$0,025 por build; 27% dos builds eram commits de merge da main em branch.

**Feito:** `apps/painel/scripts/vercel-ignorar.sh` pula qualquer branch que não seja `main`; README da pasta atualizado. Commit `d28cbf22` direto na `main` (montado sobre a `origin/main` sem mexer na árvore local). Testado: 6 cenários locais e uma branch descartável na Vercel (log "preview pulado", deploy cancelado, branch apagada).

**Fica de olho:**
- O script roda do checkout da branch e o `ignoreCommand` do `vercel.json` da branch vale mais que a configuração do projeto: branches antigas só pulam depois de mergear a main.
- Production na main: ~77–100 builds/dia (~US$2–2,5/dia). O crédito de US$20 ainda acaba em 1–2 dias; o excedente é cobrado no cartão. Spend Management do time: orçamento US$200, sem pausa.
- Ideia não executada: construir na VPS e publicar com `--prebuilt` (sem minuto de build na Vercel).

**Rastreio e correção do Vega (mesmo dia, `docs/diario/execucoes/VERCEL-push-por-branch--MD_EXECUCAO.md`):** dos 322 previews pagos, 94% vieram de chats locais (`claude/*`, `feat/*`); só 3 PRs desde 28/10. Contradiziam o `processo/03`: o plano `GVI-galaxia-viva` ("cada frente publica por push na main"), o passo "Guardar" do guia do Vega (push de `vega/<assunto>`) e `briefs/_comum.md` (commits pequenos). O "Guardar" foi corrigido na `main` em `8793909a` (guia, `BASE.txt` e `BASE.meta.json`, troca cirúrgica: 27 de 42 docs da BASE derivaram desde o congelamento). O Vega só recebe no próximo deploy do backend. Decisões do Gabriel em aberto: deploy do backend, passo 7 do guia (diz que o deploy reconstrói a BASE; falso desde 30/10), plano GVI, `briefs/_comum.md`, WIP de continuidade entre contas e merge da main dentro da branch.

**Máquina Standard e fila de builds (mesmo dia, OK do Gabriel):** o projeto `sintetica-painel` foi para a máquina Standard fixa com concorrência sob demanda desligada (conferido na API: `elasticConcurrencyEnabled:false`, `buildMachineType:"standard"`, `buildMachineSelection:"fixed"`). A regra da ideia dele — observar a fila de deploys e ligar a máquina paga (Elastic + Run all builds immediately) só com fila grande — está no `agentes/grokbot/frota/04_PROMPT_VEGA_RETRO.md` (passo 4 a2) e em `agentes/spider/TREINAMENTO.md` §7.x (`a8b51fc1`), com os limites marcados como sugestão do agente. Registro em `docs/ambiente/MUDANCAS_INFRA.md` (INFRA-VERCEL-001 a 003). Falta provar na cobrança que o build parou de subir (painel atrasa horas); o VEGA Retro vivo no Grok ainda precisa receber o texto novo.

**Spend Management:** orçamento do time baixado de US$ 200 para US$ 10 (OK do Gabriel), só alerta: Pause Production Deployments e Webhook desligados. Conta só o uso sob demanda depois do crédito de US$ 20. Registro INFRA-VERCEL-004.

**Como medir de novo:** `GET /v1/billing/charges` com o token de `~/.sintetica/painel-prod.env` (somar `EffectiveCost` por `ServiceName`) e `/v6/deployments` paginado. O navegador do app está logado na conta Sintetica; o MCP da Vercel vê só a Áurea.
