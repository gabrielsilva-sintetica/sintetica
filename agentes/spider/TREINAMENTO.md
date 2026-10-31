# Treinamento do Spider: playbook de debugging e plano de cache

> Cada linha vem de um incidente ou medição real do repositório (fonte entre parênteses). Fato técnico, não proibição (R13). **Ao resolver um erro novo, acrescente a linha** (sintoma, causa, checagem, conserto, fonte e data). Ordem: tente o código antes de abrir IA.

## 1. Como diagnosticar (ordem)
1. `node scripts/eficiencia/varredura-de-saude.mjs` (SQL, segundos): o que está preso, atrasado, frio ou fora do normal.
2. Cada achado tem `conserto`: `codigo:*` o script aplica com `--consertar`; `ia` vem para quem está lendo.
3. Ler o estado antes de mexer (`a2a ...`, SQL de leitura). Fato medido: o modo automático costuma negar escrita em produção ("Production Deploy"); quando acontecer, avisar o Gabriel na hora com o comando pronto (R7).
4. Registrar o que resolveu aqui e em `docs/memorias/` (R11).

## 2. Catálogo de falhas conhecidas
### Cache e custo do Vega
| Sintoma | Causa provável | Checagem | Conserto |
|---|---|---|---|
| Conversa nova com `cache_read = 0` e `cache_write` ~200 mil | algo antes do system mudou: lista de ferramentas, modelo ou BASE | `llm_usage` da 1ª chamada; `tools` da chamada; `BASE.meta.json` | restaurar a lista fixa de ferramentas; mudar BASE só em lote (`npm run cache:atualizar -w @sintetica/agente`) (memória 2026-10-30 cache-e-modelos-do-vega) |
| Várias conversas frias seguidas depois de deploy | primeiro uso regrava a BASE; disparos simultâneos regravam N vezes | contar chamadas com `cache_write > 100000` na mesma hora | disparar o primeiro, esperar ~15 s, disparar os outros (nota do Edwin, 30/10) |
| Conversa fria logo depois de um deploy que criou ferramenta | ferramenta nova fora do núcleo sem `defer_loading`, ou descrição de uma ferramenta do núcleo mudada (medido em 30/10: 5 conversas frias em 4 h, US$ 4,35, uma por deploy) | `services/agente/src/tools/nucleo.ts`: a ferramenta nova está fora da lista? `ferramentasParaApi()` marca `defer_loading` nela? | ferramenta nova fica fora do núcleo (adiada, achada pela busca); mudança no núcleo só junto de `cache:atualizar` |
| Ligar a web mudou o custo | lista de ferramentas diferente por conversa | ferramentas de `anexos.ts` e `loop.ts` | web e código sempre declarados; opção vai como `<opcoes_da_mensagem>` na mensagem |
| `cache_read` cai a 0 depois de horas sem uso | TTL de 1 h; renovador só até 6 h sem uso | `cache-do-vega.json` no volume do Fly | juntar pedidos; conversa depois de 6 h parada começa fria |
| Esforço mudou e o cache continuou | esforço não invalida o cache da BASE | (medido 30/10) | nada a fazer |
### Deploy e produção
| Sintoma | Causa provável | Checagem | Conserto |
|---|---|---|---|
| Manual de Bordo sumiu do ar depois de deploy | deploy a partir de árvore velha (v39) | `git log origin/main..HEAD`; versão no Fly | `git fetch origin` e `git merge origin/main` imediatamente antes do deploy |
| `infra/deploy.sh` responde `unauthorized` | `FLY_API_TOKEN` exportado (token de app não lista apps) | `env \| grep FLY` | `unset FLY_API_TOKEN` e usar o login do flyctl |
| Aplicar migration sem a senha | — | `~/.sintetica/painel-prod.env` | `npx supabase@2.121.0 db push --db-url "$PAINEL_DATABASE_URL" --yes` |
| SDK recusa chamada sem streaming com `max_tokens` alto | limite do SDK (~21 mil) | erro no log do agente | `max_tokens` do estrategista em 16 mil |
### Fila e Grok Bots
| Sintoma | Causa provável | Checagem | Conserto |
|---|---|---|---|
| Comando some, bot não vê | `pull_commands` marca `delivered`: quem só observa roubou o comando | status do comando | quem observa usa `peek_commands`; reenfileirar |
| Bot não acorda na hora | rotina do Grok tem mínimo de 5 min; não há API da xAI para mandar mensagem | ouvinte da fila (`a2a ouvinte`) | webhook nos Diretores e no Cobaia; ouvinte acorda os bots de tarefa |
| Agente em `busy` sem sinal há horas | sessão importada em lote como retrato (início = fim) ou bot que parou | `saude_varredura` (`agente_preso`) | `--consertar` (marcar offline); retrato < 5 s não conta como execução |
| Pedido a Diretor demora | latência média 22 min (canal assíncrono) | `a2a metricas --dias 14` | paralelizar, não esperar em fila |
| Cursor Cloud em incidente | `status.x.ai` | página de status | Cursor CLI na máquina do Grok |
### Rotinas do Vega
| Sintoma | Causa provável | Checagem | Conserto |
|---|---|---|---|
| Rotina `running` para sempre | reinício da máquina durante o turno | `last_run_at` > 2 h | `--consertar` (destravar) |
| Rotina não rodou | `PAINEL_ROTINAS=off` ou sem `AGENTE_URL` | log do agendador | ligar a variável; "rodar agora" |
| Rotina "ok" sem conversa nova | pré-checagem decidiu não rodar | `ultimo_precheck` | é o esperado; piso de dias garante a volta |
### Ambiente
| Sintoma | Causa provável | Conserto |
|---|---|---|
| RPC responde 42501 `permission denied for table` | `service_role` não tem SELECT direto: as tabelas só se leem por função | usar a função `painel.*` (o Spider lê logs por `spider_logs`) ou criar uma por migration (30/10, Spider na VPS) |
| `supabase db push` negado pelo modo automático ("Production Deploy") | classificador do modo automático | avisar o Gabriel na hora com o comando pronto (R7); não contornar |
| Dois chats pegam o mesmo número de migration | cada um escolhe o próximo número sem olhar o remoto | `supabase migration list --db-url "$PAINEL_DATABASE_URL"` antes de numerar (aconteceu com a 330000, 30/10) |
| Heredoc grande no Bash falha com aspas e acentos | quoting do shell | para arquivos usar a ferramenta de escrita |
| `GET /v1/environments` do Cursor diz "Legacy" | defeito do endpoint | ignorar |
| PostgREST responde 500 para erro de regra | códigos SQL que ele não mapeia (ex.: P0002) | ler a mensagem; não é queda do banco |
| Mensagem do agente recusada: `message.text: Too big` (20.000) mesmo com os dados cortados | `String.replace(texto, json)` interpreta `$&` e `$'` do JSON como padrão de troca e infla o texto | trocar com função: `.replace('{dados}', () => json)`; cortar o pedido final em 19.900 (31/10, revisão diária) |
| `node --test test/` quebra com `Cannot find module '.../test'` no Node 24 | pasta como argumento é tratada como módulo | `node --test` sem argumento (descobre `test/`) ou o padrão `"test/**/*.test.ts"` (31/10, caça a bugs) |
| Prompt do Vega com dois itens "14." | item acrescentado sem renumerar (`papeis.ts`, MANAGER) | auditoria de prompts do Spider (`prompt_numeracao`); conserto proposto na branch `spider/prompt-numeracao-*`; mudar o system esfria o cache uma vez: aplicar em lote com outras mudanças de prompt (31/10) |
| Conversa fria depois de deploys em rajada | o boot muda `ferramentas_sha`, `base_sha` ou o `cache_ttl` (a VPS estava em "5m") | checagem `cache-do-agente` lê `agente_no_ar` do journal e atribui a causa; deploys do agente: um por hora, em lote (31/10) |
| Caso do Spider abre conversa de API toda vez que repete | o ciclo da painel-api abre conversa para todo caso com 2 repetições | achado que o Spider conserta na VPS usa `conserto = 'spider-vps'` (a migration 365000 tira esses casos do filtro): o conserto vai pelo Claude Code da VPS, não pela API (31/10) |

## 3. Plano de cache do Spider
- O Spider **não tem system próprio**: é conversa do Vega (mesma BASE, mesmas ferramentas, Sonnet, esforço médio); persona e achado vão na mensagem (`prompts/pedido-de-conserto.md`, ~600 tokens).
- Nada do Spider entra na BASE além da menção no guia `METODO_DE_EFICIENCIA.md`. Este playbook vai na mensagem **só quando o assunto é erro** e só a seção pertinente.
- Meça: `painel.llm_usage` das conversas `Spider:%`: a 1ª chamada deve ler ~210 mil do cache. Se gravar, algo antes do system mudou.
- Achados parecidos na mesma hora entram na mesma conversa.
