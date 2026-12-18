# Cache da BASE entre conversas, Sonnet no chat e Distilla pelo Diretor — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** painel-a2a, `claude/nervous-feynman-dec2df` (na `main` em `98352f1`)

## 1. Estado em uma tela
- **Cache:** toda chamada do Vega manda a MESMA lista de ferramentas: o catálogo mais `code_execution`, `web_search` e `web_fetch` (`FERRAMENTAS_DO_SERVIDOR` em `services/agente/src/anexos.ts`, `FERRAMENTAS` em `src/loop.ts`). As opções do composer (web, código) viram o bloco `<opcoes_da_mensagem>` no fim da mensagem do usuário. O renovador e a retomada usam a mesma lista (uma entrada só, `vega-manager`).
- **Modelos:** manager (o chat) = `claude-sonnet-5-5`, esforço `high`; scout e worker = `claude-haiku-5-5`; `estrategista` = `claude-opus-5-5` alto, só pela ferramenta `consultar_opus`; `distilla` = `claude-opus-5-5` médio. No `llm_usage`, estrategista e Distilla gravam `layer = manager` (o banco só aceita scout/worker/manager) com `purpose = estrategista` ou `distilla` e o modelo real.
- **Ferramentas novas** (no fim do catálogo): `delegar_redacao` (Haiku escreve documento, proposta, e-mail, mensagem), `consultar_opus`, `pedir_briefing_ao_diretor`.
- **Distilla:** não lê o repositório nem executa. Vega → `pedir_briefing_ao_diretor` (o Diretor Grok manda os gerentes do repositório absorverem e devolverem o briefing) → `invocar_distilla` com `briefing` e `diretor` → entrega com `frentes` (no mínimo duas fora da consulta: branch, gerente, workers, VM, pastas, onde buscar no índice, pedido) → o plano vai sozinho ao Diretor por `agents/talk`. Ferramentas emprestadas só de memória e frota.

- **Conferido no ar (release v41, 30/10, 20:31 UTC):** duas conversas novas seguidas, web ligada na 1ª e desligada na 2ª. 1ª: gravou 210.763 tokens (primeiro uso do Sonnet depois do deploy), US$ 0,84. 2ª: leu 210.364 do cache, gravou 399, US$ 0,044. Antes: US$ 1,55 em toda conversa nova.

- **Núcleo congelado (31/10, release v61):** `src/tools/nucleo.ts` lista as 67 ferramentas de então; as outras (Edwin, propostas e as que vierem) vão com `defer_loading` e o Vega acha pela busca (`tool_search_tool_regex`). Medido: ferramenta adiada nova ou mudada não entra no prefixo do cache. Conferido: duas conversas novas logo depois do deploy leram 227.855 do cache, US$ 0,047 cada. Custo da API e o que vai para a VPS: `docs/integracoes/custo-da-api-e-vps.md`.

- **2ª rodada (31/10, 02h40):** o chat passou para o agente da VPS (corte da Vercel, 22h40), que subiu com cache de 5 min e sem renovador. O padrão do agente virou `1h` (`src/config.ts`) e o log `agente_no_ar` ganhou `ferramentas_sha`; o conserto na VPS ficou com o chat da VPS. Catálogo de softwares e sugestões por chat: `docs/integracoes/vps-catalogo-de-softwares.md` (enviado à VPS, à fila, ao Spider auditor, ao método, ao Edwin e às propostas).

## 2. Decisões e o porquê
- Lista de ferramentas fixa — medido com prefixo pequeno no Opus 5.5 e no Sonnet 5.5 (30/10): trocar a lista (ligar a web) regrava todo o prefixo; mudar o `effort` NÃO invalida o cache da BASE. As duas conversas frias de 19:12 e 19:18 UTC rodaram na mesma release (v34) e na mesma BASE: a diferença estava nas ferramentas.
- A outra causa (deploy de documentação remontando a BASE) foi resolvida em paralelo por outra sessão: BASE congelada e versionada (`services/agente/base/`, `727bf6b`). As duas correções se somam.
- Sonnet 5.5 alto no chat, Opus só no complexo, Haiku para documentos, leituras e envios — pedido do Gabriel, 30/10.
- Distilla: Opus 5.5 médio; leitura é dos gerentes, execução é da frota em várias frentes — pedido do Gabriel, 30/10.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- `cache_read = 0` com `cache_write` ~190 mil numa conversa nova = algo ANTES do system mudou (ferramentas ou modelo) ou a BASE mudou. Confira `tools` primeiro.
- O SDK TypeScript recusa chamada sem streaming com `max_tokens` alto (acima de ~21 mil): o estrategista (`complete`) fica em 16 mil.
- `infra/deploy.sh` falha com `unauthorized` se o `FLY_API_TOKEN` do env estiver exportado (token de app não lista apps): rode com o login do flyctl (`unset FLY_API_TOKEN`).
- Teste em produção sem navegador: conversa criada em `painel.chat_threads` e `POST http://127.0.0.1:8081/v1/chat/turn` de dentro da máquina (`flyctl ssh console`), com a chave interna do ambiente da máquina.
- Variáveis usadas (só nomes): `ANTHROPIC_API_KEY`, `PAINEL_DATABASE_URL`, `PAINEL_INTERNAL_KEY`.

## 4. Como continuar
1. Ver o custo no `llm_usage` (`purpose`, `model`, `cache_read_tokens`) depois de um dia de uso; a 1ª chamada de conversa nova deve ler a BASE do cache.
2. Ao mudar um MD que entra na BASE: `npm run cache:atualizar` e commit da BASE congelada (custa uma regravação).

## 5. Pendências e riscos
- Nenhuma do pedido. A web e a execução de código agora estão sempre declaradas; o modelo usa a web só quando a pessoa liga a opção ou pede (instrução no papel do manager, item 18).

## 6. Ligações
`docs/integracoes/agente.md` (camadas e cache), `services/agente/base/README.md`, `services/agente/src/distilla/README.md`, contrato 07 (tabela de camadas), `docs/ambiente/MUDANCAS_INFRA.md` (INFRA-VEGA-CACHE-001).
