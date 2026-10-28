# Núcleo do Agente (Agent Core)

Renderizações dinâmicas da órbita luminosa do agente com fundo transparente (canal alfa), representando os três estados operacionais.

## Arquivos
- `agent-core-idle.webm`: Estado ocioso/parado com respiração e pulso calmo.
- `agent-core-thinking.webm`: Estado pensando/processando com rotação acelerada de anéis.
- `agent-core-dispatching.webm`: Estado despachando com ejeção radial de partículas e energia.
- `agent-core-*.webp`, `agent-core-*.png`, `agent-core-*.avif`: Fallbacks em alta definição para ambientes sem suporte a vídeo WebM alfa.

## Conexões
- Consumido pelo chat e painel superior de agentes (`apps/painel`).
- Registros fonte: `assets-src/painel/agent-core-idle.json`, `thinking.json`, `dispatching.json`.
