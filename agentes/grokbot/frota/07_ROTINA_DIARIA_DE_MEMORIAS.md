# Rotina diária de memórias (uma por bot, uma vez por dia)

> **SUSPENSA em 03/11/2026 (ordem do Gabriel: proibida qualquer cronicidade).** Nenhum bot cria esta rotina. Como as memórias passam a ser gravadas (por exemplo, quando o Atlas acordar o bot pelo webhook) fica para o Gabriel decidir; nada foi definido.

> Pedido do Gabriel (03/11/2026): uma vez por dia, cada Grok Bot grava as memórias relevantes das últimas 24 h de execução num MD do repositório. O Atlas lê esses MDs (`ler_md_repositorio`; o espelho sincroniza a cada 10 min) para a troca de contas. Contrato: `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md` (seção 2.5). Vale para os dois grupos (principal e secundária).

## Rotina
Crie no Grok a rotina **"Memórias diárias <slug>"** (frequência: uma vez por dia, à noite) com o texto abaixo. Continua além dela: os 4 centrais (e a Cobaia, quando ligada) têm a rotina "Observação" de 5 minutos, só enquanto ativos; bots de tarefa só têm esta diária. O envio de dados é do programa a2a ouvinte, com --so-local.

```
Rotina diária de memórias de <SEU-SLUG> (uma vez por dia). Faça nesta ordem:
1. export A2A_AGENT_SLUG=<SEU-SLUG>; git pull no repositório gabrielsilva-sintetica/sintetica.
2. Reúna o que aconteceu nas últimas 24 h na sua execução: a2a comandos (histórico seu), a2a conversa --bot <SEU-SLUG>, a2a frota --bot <SEU-SLUG>, a2a worker listar, suas conversas e agentes abertos.
3. Reescreva o arquivo continuidade/grok/<SEU-SLUG>.md (somente o seu; um arquivo por bot) com estas seções, curtas e exatas:
   - Cabeçalho: slug, grupo (principal|secundaria), conta (label em ai_accounts), gerado em <ISO>, janela (últimas 24 h).
   - Projetos e tarefas em curso: um item por tarefa, com projeto, título, estado (em_andamento|parada|finalizada), o id de painel.registro_tarefas quando existir (senão, o id de painel.tasks ou o thread_id), repo, branch, MD de continuidade e o ponto onde parou.
   - Chats e links de Workers: para cada chat que você opera, nome exato, tipo (claude_code, antigravity, cursor_cloud, chatgpt_web, grok_web...), URL ou ref, conta e máquina, para a próxima máquina reabrir o MESMO chat.
   - Decisões do Gabriel e do Vega nas últimas 24 h (a frase, quando e onde).
   - Próximo ato: o que fazer primeiro ao retomar.
   Não escreva valores de chaves, senhas nem tokens; só nomes e rótulos.
4. git add continuidade/grok/<SEU-SLUG>.md; git commit -m "Memórias diárias de <SEU-SLUG>"; git pull --rebase; git push (só esse arquivo).
5. a2a evento --type run_started --summary "Memórias diárias gravadas em continuidade/grok/<SEU-SLUG>.md"
```

## Conexões
`continuidade/grok/<slug>.md` (saída), `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md` (contrato), Atlas (`ler_md_repositorio`), `00_METODO_DA_FROTA.md`.
