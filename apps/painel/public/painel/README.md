# Ativos Visuais do Painel A2A (Sintetica)

Pasta contendo os arquivos finais estáticos e dinâmicos de alta fidelidade compilados para a interface web do Painel A2A (branch `assets/painel-identidade-4k`).

## Estrutura
- `login/`: Vídeos e posters da tela de entrada/login em 16:9 e 9:16 (mobile).
- `agent/`: Núcleo interativo do agente com fundo transparente em 3 estados (idle, thinking, dispatching).
- `textures/`: Grão, ruído, grades geométricas em SVG e iluminação atmosférica.
- `icons/`: Ícones em SVG minimalistas de agentes (8), status (6) e rotas (6).
- `illustrations/`: Ilustrações vetoriais geométricas para estados vazios e erros (6).
- `brand/`: Emblema oficial, favicons e imagem de compartilhamento Open Graph.
- `vega/`: Ativos do Vega (B8): camadas da Visão, sprites de luz, loops em vídeo e texturas. Inventário próprio em `vega/README.md`.
- `MANIFEST.md`: Inventário detalhado com tamanho, uso e descrição de cada arquivo.

## Conexões
- Consumido por: `apps/painel` (branches A5, B1, B2, B3).
- Metadados e prompts fonte: `assets-src/painel/*.json`.
- Guia de integração: `docs/integracoes/assets-painel.md`.
