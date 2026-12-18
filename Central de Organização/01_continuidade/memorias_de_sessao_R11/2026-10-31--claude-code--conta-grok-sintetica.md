# Conta do Grok da Sintetica (grok-2 / cursor-2), prioritária — 31/10/2026

- O Gabriel cadastrou uma conta do Grok com o e-mail da Sintetica Solutions (`gabrielsilva@sinteticasolutions.com.br`), com desconto e 4x de uso. Ela libera Grok na web (worker), Grok Bot e Cursor.
- Pedido dele: **prioridade no uso desta conta** em todo chat que usa Grok como worker. A `grok-1` (SuperGrok do Gabriel) e a `cursor-1` ficam de reserva.
- Onde está:
  - cofre do painel: rótulos `grok-2` e `cursor-2` (`a2a acesso ler --rotulo grok-2`), login = o do `google-sintetica` (vault 2126264), perfil "Your Chrome";
  - Supabase: `painel.ai_accounts` com `grok-2` e `cursor-2` em `failover_order` 1 (migration `20261031210000_painel_conta_grok_sintetica`, aplicada em produção por SQL em transação e registrada no histórico, porque o `db push` trava com migrations de outros chats);
  - `painel.manual_de_bordo`: fichas `grok-web` e `origin` com a conta nova;
  - repositório: `agentes/grokbot/frota/06_LOGINS_DA_MAQUINA.md`, `docs/integracoes/manual-de-bordo.md`, `services/agente/instrucoes/FROTA_DO_GROK.md`;
  - `.env` locais da frota (`agentes/grokbot/.env.grok*`): bloco "Contas do Grok e do Cursor" (`GROK_CONTA_PRIORITARIA`, `GROK_CONTA_RESERVA`, `CURSOR_CONTA_PRIORITARIA`, `CURSOR_CONTA_RESERVA`, `LOGIN_GROK_SINTETICA_EMAIL`, `LOGIN_GROK_SINTETICA_VAULT_ID`).
- Grok Machine e Task Giver avisados pela fila (`a2a falar`): o Grok Machine grava no vault do Grok Bot, em `~/.grok-machine/LOGINS.md` e nos `~/.sintetica/grok-bots/.env.*`.
- A `cursor-2` ainda não tem chave de API própria; o chat "Repositório sempre via Cloud Cursor e Origin" cuida disso com o Gabriel.
- A BASE do Vega está congelada: não foi regenerada por esta mudança (o Vega lê o manual de bordo pela ferramenta).
