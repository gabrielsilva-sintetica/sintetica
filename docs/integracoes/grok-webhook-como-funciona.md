# Como funciona o webhook do Grok (pesquisa de 03/11/2026)

> Pergunta do Gabriel: dá para mandar informação a um Grok Bot **sem criar rotina com cronicidade**? E, na próxima conta (`grok-3`), **nenhuma rotina de qualquer tipo** no Grok Bot. Marcas: **[VISTO]** = li a página oficial nesta data; **[TERCEIROS]** = relato de blog/fórum; **[NÃO TESTEI]** = não rodei. Nada abaixo foi testado em conta real (o navegador do app não está logado no Grok).
> Fontes: Grok Bot, rotinas (cursor.com/help/grok-bot/routines.md); xAI, webhooks das Automações (docs.x.ai/grok/automations/webhooks); relato de quem controla o Grok Bot por código (dev.to, "How I Have Claude Code Control Grok Bot (There Is No API)"); memória `2026-10-30--claude-code--ouvinte-da-fila-do-grok.md`.

## 1. O que o webhook é
- **[VISTO]** O webhook **não é um endereço do chat nem do bot**: é um **gatilho de uma rotina**. Cada gatilho salvo tem sua própria URL e chave. Quem manda é o seu código (HTTP POST); o bot só roda se existir uma rotina com esse gatilho.
- **[VISTO]** Para criar: pedir ao Bot que "adicione um gatilho de webhook à rotina"; a URL (**POST to**), a **key** e o **header** aparecem na tela da rotina, **no app desktop** (o bot não as enxerga).
- **[VISTO]** Grok Bot: `Authorization: Bearer <key>`; resposta **200 = a execução começou** (não que terminou); qualquer outra resposta = não começou. Corpo JSON opcional.
- **[VISTO]** Automações do grok.com (produto parecido, doc diferente): assinatura **Standard Webhooks** (HMAC-SHA256 sobre `webhook-id.timestamp.corpo`; cabeçalhos `webhook-id`, `webhook-timestamp`, `webhook-signature`), resposta **202**, corpo máximo **1 MiB**, erros 400/401/413/429/503, segredo mostrado só ao criar ou rotacionar. **Não sei qual das duas docs vale para o nosso bot**: a frota usa o esquema `Bearer` (cofre `webhook-ciclo-<slug>`), que é o do Grok Bot.
- **[NÃO CONFIRMADO]** Como o **corpo** chega ao prompt da rotina: as duas docs não explicam. O desenho da frota **não depende do corpo**: o webhook só acorda, e o que fazer vem de `a2a comandos`.

## 2. Limites do Grok Bot [VISTO]
- Agendamento: intervalo mínimo de **5 minutos** (é daí que vinha o ciclo de 5 min). "A página não fixa mínimo para gatilhos de evento."
- **300 execuções por hora** somadas e **200 por rotina por hora**; passou, falha com `Automation run rate limit exceeded`.
- Até **50 rotinas por Bot**; o app guarda as **20** execuções mais recentes de cada rotina. Apagar rotina não desfaz e para as execuções futuras.
- Rotina nova **não roda ao ser criada**; o botão **Test** roda na hora (manual, na tela).

## 3. Dá para mandar informação sem rotina?
- **[VISTO/TERCEIROS]** Não há outra via documentada. Um relato (dev.to) chama o webhook de "a única forma documentada de código próprio iniciar uma execução de bot". Gatilhos de evento (Slack, GitHub, Linear, Sentry, PagerDuty, e-mail para o endereço do Bot) **também são gatilhos de rotina**: não servem de canal sem rotina.
- **[TERCEIROS]** O mesmo relato achou um tratador `grokbot://` e uma porta RPC interna, **não documentados** (e a nossa memória de 30/10 registra que a máquina do Grok não tem o tratador): não usar.
- **Rotina só com webhook (sem agenda)**: a doc do Grok Bot diz que a rotina roda "por agenda **ou** quando algo acontece"; o relato de terceiro criou uma rotina "só com esse gatilho". Isso é o **mínimo possível**: **sem cron e sem intervalo**, executa só quando alguém bate na URL. **[NÃO TESTEI]**; o app pode exigir agendamento para salvar.
- **Sem nenhuma rotina:** o bot só trabalha quando uma pessoa escreve no chat dele (ou clica **Test**). Não há como o painel ou o Atlas lhe mandar informação sozinho.

## 4. Consequência para a conta `grok-3` (ordem do Gabriel: nenhuma rotina de qualquer tipo)
- Sem rotina não existe webhook (o gatilho mora na rotina) e, portanto, **não há acordar por código**. Isso inclui as "Memórias diárias" (também são rotinas).
- Opções (decisão do Gabriel): **(a)** conta `grok-3` só como Worker de chat (uso por navegador, sem Grok Bot nenhum); **(b)** Grok Bot sem rotinas, que só age quando alguém escreve nele; **(c)** abrir **uma única** rotina só com webhook, sem agenda, em cada bot que precise ser acordado pelo ouvinte/Atlas (exceção à ordem; fica por conta dele).
- Enquanto não decidir, a vaga `grok-3` não cria bot nem rotina.

## 5. Tudo pelo programa instalado (ouvinte) e envio de webhook; e ligar sem webhook? (ordem do Gabriel, 03/11/2026)
**Entendido:** toda comunicação passa pelo software instalado na máquina do Grok (o `a2a ouvinte`, que espia a fila e agora também envia dados ao Supabase) e pelo **envio** do webhook; nada de rotina por tempo, e na conta nova nenhuma rotina.

**O que o ouvinte já faz sem Grok (código, zero crédito):** espia a fila a cada 3 s; coleta máquina, bots vivos, commits e registro de tarefas (`coleta.js`); envia ao Supabase o que o bot soltou em `~/.a2a/outbox` (idempotente, com reenvio). Esse é o caminho para **tirar trabalho mecânico dos bots**: se é coleta, envio ou registro, o programa faz; o Grok só entra quando precisa **pensar**.

**Ligar o bot sem o webhook dele:**
- **O que sei [VISTO no repositório]:** a investigação do Grok Machine (30/10, `00_METODO_DA_FROTA.md`, "Quem acorda quem") concluiu que **não há como acordar um Grok Bot de dentro da máquina**: sem CLI, socket ou tratador do `grokbot://` no box. O ouvinte envia dados **para o Supabase** (saída); nenhum dado enviado ou gravado localmente **inicia uma execução** do bot. Uma execução só começa por webhook de rotina, por uma pessoa escrevendo no chat ou pelo botão **Test**.
- **Ideia a testar [NÃO TESTEI]:** uma execução que fica **aberta e bloqueada** esperando comando (`a2a comandos --esperar`), iniciada uma vez por uma pessoa. Não vira rotina nem ciclo por tempo. **Duvidas reais:** o `--esperar` atual **nunca termina** (laço de 10 s dentro do comando, `cli/bin/a2a.js:349`), então o bot teria de ler a saída de um processo em andamento, e cada leitura gasta tokens; a execução pode ser cortada por limite de tempo da ferramenta; e a saída que volta ao contexto cresce. Só vale se medido.
- **Teste proposto (leitura, sem criar rotina):** pedir ao Grok Machine B, uma vez, o inventário do box e as respostas abaixo; ele não cria nada.

### Mensagem de inventário (para o Grok Machine B; cole abaixo da linha)
---
> Mensagem do Gabriel (03/11/2026). **Não crie nenhuma rotina, automação ou webhook; só leia e responda.** Objetivo: saber se existe, nesta máquina, algum jeito de iniciar uma execução de bot a partir de um programa local, sem webhook e sem rotina. Rode e cole o resultado (sem segredos): 1) `ps aux | grep -i -E "grok|bot"` e a lista de processos do app do Grok Bot; 2) `ss -ltnp` (portas locais abertas e o processo de cada uma); 3) `ls ~ ~/.grok* ~/.config 2>/dev/null` e `which -a grok grokbot grok-bot 2>/dev/null`; 4) `xdg-mime query default x-scheme-handler/grokbot` e se `xdg-open "grokbot://"` tem tratador (não abra nada); 5) existe pasta que o bot **observa sozinho** (arquivo novo que vira mensagem ou execução)? 6) o Grok Bot tem execução local ("local execution") nesta máquina e em que modo? 7) um processo em segundo plano (`nohup ... &`) sobrevive ao fim da execução do bot, e por quanto tempo? 8) qual o tempo máximo de uma ferramenta de shell numa execução? Responda com `a2a responder` e diga, para cada item, "vi: <o que apareceu>" ou "não consegui".
---
