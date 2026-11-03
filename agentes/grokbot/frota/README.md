# `agentes/grokbot/frota/` — frota do Grok (D1)

O que o Gabriel entrega a cada Grok Bot central da seção **"Painel de Controle VEGA"**, e o que os bots leem. Daqui para a frente, qualquer bot novo nasce pelo Task Giver; não é preciso gerar prompt à mão.

| Arquivo | Para quê |
|---|---|
| `00_METODO_DA_FROTA.md` | o método inteiro: os 4 centrais, o fluxo, a ida e volta pelo Supabase, os nomes, os agentes de navegador, o Cursor Cloud e as regras. Todo bot lê primeiro |
| `01_PROMPT_GROK_MACHINE.md` | instrução do Grok Machine (máquina, atualizações, logins, chaves novas) |
| `02_PROMPT_TASK_GIVER.md` | instrução do Task Giver, com a explicação completa da frota (cria os bots de tarefa) |
| `03_PROMPT_VEGA_CHAT.md` | instrução do VEGA Chat (responde ao Vega sobre o que acontece na máquina) |
| `04_PROMPT_VEGA_RETRO.md` | instrução do VEGA Retro (muda o Vega, o painel e os agentes; avisa antes e depois do deploy) |
| `05_MODELO_DO_BOT_DE_TAREFA.md` | instrução que o Task Giver preenche para cada bot de tarefa |
| `06_LOGINS_DA_MAQUINA.md` | lista de logins que o Grok Machine confere todo dia |
| `07_ROTINA_DIARIA_DE_MEMORIAS.md` | rotina diária única de cada bot: grava as memórias das últimas 24 h em `continuidade/grok/<slug>.md` (o Atlas lê na troca de contas) |
| `secundaria/<slug>-b.md` | prompts de ativação do grupo secundário (conta `grok-2`, slugs com `-b`), gerados por `../scripts/gerar-prompts-secundaria.mjs` a partir de `01` a `04` e do prompt do Cobaia |

## Arquivos de ambiente (fora do Git)
Um `.env` por bot central, já com o slug dele e a `CURSOR_API_KEY`:
- `agentes/grokbot/.env.grok-machine`
- `agentes/grokbot/.env.grok-task-giver`
- `agentes/grokbot/.env.grok-vega-chat`
- `agentes/grokbot/.env.grok-vega-retro`

Ficam no `C:\dev\Sintetica` do Gabriel, com cópia em `~/.sintetica/grok-bots/`, e são ignorados pelo `.gitignore` (`.env.*`). O `.env.grok` (base) também recebeu a `CURSOR_API_KEY`.

## Conexões
- Banco: migration `supabase/migrations/20261029230000_painel_frota_grok.sql` (funções `register_grok_bot`, `upsert_hosted_agent`, `list_fleet`, `talk_to_agent`, `post_agent_message`, `list_agent_messages`, `post_system_notice`, `list_system_notices`).
- CLI: `../cli/src/comandos-frota.js` (`a2a bot`, `frota`, `responder`, `conversa`, `falar`, `aviso`, `avisos`).
- Vega: `services/agente/instrucoes/FROTA_DO_GROK.md` (o mesmo método, do lado do Vega) e `services/agente/src/tools/frota.ts`.
- Painel: tela Agentes (por projeto e constelação, com chat focado), `services/painel-api/src/rotas/frota.rs`.

**Aviso do método (01/11/2026):** todo prompt desta pasta (`01` a `05`) abre com o bloco canônico `docs/integracoes/aviso-do-metodo.txt`; a seção 7h de `00_METODO_DA_FROTA.md` diz onde mais ele vive.
