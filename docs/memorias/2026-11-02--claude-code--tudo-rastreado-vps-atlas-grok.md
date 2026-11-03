# Tudo rastreado: Atlas ligado à VPS, VPS na frota com batimento, estado da máquina do Grok — memória do agente

- **Data:** 2026-11-02 · **Agente:** claude-code (sessão "vega-edwin-gerenciados-painel") · **Pedido do Gabriel:** "TUDO precisa ser trackeado sempre, e o jeito mais fácil e óbvio é conectar o Atlas perfeitamente às ferramentas da VPS (assim tudo que vem do VEGA e Edwin ele registra corretamente); e garantindo perfeito funcionamento dos softwares instalados nas máquinas Grok, pois se o Grok registra, ele registra tudo que vem de todo Gerente e Worker dentro dele".

## Estado em uma tela
- **Atlas → VPS pela fila.** O Atlas roda no Fly `sintetica-atlas` (conta Sintetica, org personal). No terminal dele não há `claude`, `agy`, `agent`, `gh`, `flyctl`, `docker` nem `ffmpeg` (medido). Ele usa a VPS pela fila: `pedir_a_vps` aceita o agente `atlas` e os tipos `leitura`, `plano`, `codigo`, `front`, `cursor-leitura`, `cursor-plano`, `cursor-codigo` e `comando` (bash sem IA, `services/executor-vps/src/shell.mjs`). `EXECUTOR_AGENTES=edwin,distilla,spider,atlas` em `~/.sintetica/executor-vps.env`.
- **Uso com o motor de verdade.** A migration `20261102210000_painel_fila_vps_atlas.sql` faz cada conclusão gravar em `llm_usage` o modelo real e o motor: `vps-claude-code:<tipo>`, `vps-cursor:<tipo>`, `vps-agy:front`, `vps-comando`, `vps-gpt:<tipo>`, sempre conta assinatura, com quem pediu em `tool_names`. Antes, até a CLI do Cursor e o agy viravam `claude-code-vps` / `vps-claude-code:`.
- **O uso do Atlas é dele.** `Dependencias.rotulo = "atlas"` (`services/agente/src/atlas/main.ts`) gera `atlas:chat` e `atlas:delegation`. Antes era `chat`, igual ao do Vega.
- **VPS na frota.** A migration `20261102211000_painel_vps_no_painel.sql` cadastrou `vps-sintetica` (fabrica) e, como filhos, a painel-api, a Oficina GPT (e Chrome, tela, VNC), o diretor-vps, os 4 workers do Cursor, o Spider, o node_exporter e os 12 timers; o `claude-code-vps` (executor) e o `painel-agente` também. Cada linha tem `metadata.unidade`, `escopo`, `tipo` e `uso`. O Atlas ficou `diretor`, filho do `vega-gerenciado` (o chat atlas-mcp-edwin cadastrou o mesmo slug ao mesmo tempo; as duas migrations se somam).
- **Batimento por código.** O timer `batimento-da-vps` (2 min, `scripts/vps/`) lê o systemd e chama `painel.vps_batimento`: serviço ativo = online, timer com a última execução boa = idle, falha = error. O Atlas fica pelo último uso dele, sem acordar a máquina. Na tela `/vms`, a família nova **VPS** (`metadata.via = vps`): antes a VPS caía em "Máquinas do Grok".

- **Ler o pedido no laço nativo.** `ver_pedido_na_vps` (classe read, no fim do catálogo e fora do núcleo, então adiada: não muda a digital do cache, conferida `4593623386c7fd53`) lê o pedido da fila e, com `esperar_s`, espera o fim. Antes, ela só existia no MCP (camada 2) e o Atlas lia a saída pelo psql do terminal (achado do chat atlas-mcp-edwin). O Atlas tem no mapa de ferramentas (`src/atlas/pedido.ts`, do outro chat): programa da VPS = `pedir_a_vps` agente atlas, tipo comando.

## Testes reais
| Teste | Observado |
|---|---|
| Atlas pelo MCP: `pedir_a_vps` agente atlas, tipo comando, `hostname; ffmpeg -version; rclone version; docker ps` | pedido `401100b8` feito em 168 ms na VPS (`srv2113244`, ffmpeg 6.1.1, rclone 1.60.1, contêineres); `llm_usage`: `vps-comando · bash · assinatura · {atlas}`; Atlas `atlas:chat` US$ 0,0106 |
| Atlas pelo MCP: `uptime -p; df -h /` pela fila e leitura com `ver_pedido_na_vps` (esperar_s 30) | pedido `bd743117` feito em 9 ms; saída certa (`up 3 days…`, `/dev/sda1 387G 174G 213G 45%`); 2 passos. Custo US$ 0,0725: a 1ª chamada gravou o cache da BASE do Atlas (65,7 mil tokens, US$ 0,0705) porque o deploy tinha acabado de esfriá-lo; as seguintes leram do cache (US$ 0,0011 e US$ 0,0009) |
| Migrations no banco real dentro de uma transação com ROLLBACK e, depois, aplicadas | fila, uso por motor, batimento, camadas e pais conferidos |
| Batimento em produção | 26 unidades: serviços online, timers idle com a hora da última execução, Atlas idle |
| Suítes | executor 23/23, agente 204/204, painel 779/779, `next build` verde (duas falhas intermitentes do `next/font` na VPS; a main sem a mudança e a mudança passaram em seguida) |

## Máquina do Grok (causa: conta grok-1 sem créditos)
- **Causa, pelo Gabriel (03/11):** "A conta que acabou créditos é a Grok 1". A grok-1 fica sem créditos até 05/11; os Grok Bots estão sendo levados para a conta secundária pelas sessões troca-grokbots e troca-atlas (do chat conexoes-custos-build). O que está abaixo é o que se via de fora antes de saber a causa.
- Grok Machine e bots: sem comando confirmado desde 01/11 03:26; 17 pendentes na `grok-machine` e ~50 nos outros bots; a auditoria do Spider de 02/11 21:57 ficou sem resposta.
- O ouvinte da fila (na VM `grok-bot-vm-418548245`) mandou o último batimento em 01/11 03:43 com "Falha de rede ao conectar ao Supabase (peek_commands): fetch failed" e `instalado: false` (não é serviço; morre com a sessão).
- Disparei o `webhook-ciclo-grok-machine` (cofre; automação em `api2.cursor.sh`): HTTP 200, `runUuid` 94a5a9bb, mas nenhum ack em 5 min.
- `grok.com/automations` no navegador do app pede login; não entrei (só o Gabriel faz login). A conexão `grok-bot` dá ok porque testa só a chave do Supabase.
- `infra/deploy.sh` não roda na VPS: lá o flyctl está logado na conta da IOCUS. Deploy do Fly da VPS: `flyctl deploy` direto com o env carregado; do Atlas, pelo flyctl do PC (conta Sintetica).
