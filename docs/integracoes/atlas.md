# Atlas, a camada 1 da Sintetica

> Pedido do Gabriel (02/11/2026): "o Atlas tem que ficar como era nosso VEGA antes, no sentido de ser um agente interno nosso no Fly, com tudo conectado nativamente no nosso painel para ele ser capaz de acessar, modificar, preencher, fazer qualquer coisa no painel nativamente, sem dificuldades". Depois: "cria a identidade visual do Atlas, cadastra ele na camada certa no Painel, e cria (assim como fizemos pra Distilla no chat) a visualização no chat do VEGA, quando uma tarefa do Atlas estiver sendo executada".

## O que é
O agente do painel de sempre (`services/agente`: o mesmo laço, as mesmas ferramentas do Vega), rodando no Fly `sintetica-atlas`, sempre Claude Haiku 5.5 em esforço alto, na conta do Fernando, servido por MCP (`https://sintetica-atlas.fly.dev/mcp`, ferramenta `pedir_ao_atlas`) ao VEGA e ao Edwin gerenciados da Claude Platform. Cada pedido abre uma conversa "Atlas: …" no painel. BASE enxuta (método do Gabriel inteiro, o resto sob demanda, ~64 mil tokens). Código: `services/agente/src/atlas/`; imagem: `infra/atlas/`; contrato, ids e testes: `agentes/camadas-piloto/README.md`; conexão: `docs/ambiente/MAPA_DAS_CONEXOES.md` § `atlas-mcp`.

## Na frota (camada)
Slug `atlas`, camada **diretor**, pai `vega-gerenciado` (migration `20261102230000_painel_atlas.sql`). Por quê: no Manual de Bordo, quem fica logo abaixo do Sol e orquestra é o Diretor; o Atlas recebe os pedidos do VEGA (o Sol), executa no painel e distribui o trabalho (Spider, Distilla, fila da VPS, frota). É a mesma camada que o Edwin gerenciado já tem.

## Identidade visual
O Vega é o roxo, o Edwin é o cobre, o Distilla é o violeta da gota; **o Atlas é o azul do céu que ele carrega**.
- **A metáfora:** o titã que sustenta a esfera celeste. Sem corpo, só o gesto: as duas pernas do monograma do Vega, que abrem, viram braços erguidos e sustentam a esfera armilar (círculo, equador e meridiano), com o céu e as estrelas dentro. O corte lilás da máscara cruza a esfera: a assinatura do Vega.
- **Paleta:** traço `#F4F3F0`, brilho cobalto `#1D4ED8`, halo celeste `#60A5FA`, anéis em ouro claro `#FDE68A`, céu `#1E1B4B`, corte `#B1AAE4` (`CORES_ATLAS` em `packages/vega/src/atlas/AtlasMarca.tsx`).
- **Peça:** emblema do GPT (Oficina GPT na VPS, conceito A), remasterizado no Gemini Pro: `apps/painel/public/painel/atlas/atlas-emblema.webp` (512 px, transparente) e a fonte de 1080 px; descritor com o prompt literal em `assets-src/atlas/atlas-emblema.json`; originais em `C:\dev\_painel_assets_originais\atlas\`.
- **Vetor:** `AtlasMarca` (`@painel/vega`), de 16 a 96 px; `animado` = o meridiano gira devagar e os braços respiram (o Atlas trabalhando); sem movimento com `prefers-reduced-motion`.

## No chat do VEGA
Quando o VEGA (ou o Edwin) gerenciado chama o Atlas, a resposta mostra o cartão do Atlas, como o do Distilla:
- **Ao vivo:** o turno gerenciado (`services/agente/src/gerenciado/turno.ts` + `atlas-no-chat.ts`) emite o evento `subagent` com `agent: "atlas"`: `start` com o pedido na chamada MCP; no resultado, um par `round_start`/`round_done` por passo do Atlas (nome do passo e resumo) e `done` (ou `error`) com o resultado, o tempo e o custo.
- **Cartão:** `apps/painel/features/chat/components/AtlasCard.tsx` (+ `atlas.module.css`): emblema (vetor animado enquanto trabalha, peça parada depois), "camada 1 · executa no painel", estado ("carregando o céu", "entregue", "pede confirmação", "falhou"), o pedido, um filete de céu correndo enquanto ele trabalha, os passos e o resultado. O `SubagenteCard` passa ao `AtlasCard` quando `agent` é `atlas`.
- **Conversa reaberta:** a painel-api grava o cartão no bloco `execucoes` (os mesmos campos do Distilla), e `chat-api.ts` o lê de volta.
- O MCP só devolve no fim: enquanto o Atlas trabalha, o cartão mostra o pedido e o céu correndo; os passos aparecem quando ele termina.
