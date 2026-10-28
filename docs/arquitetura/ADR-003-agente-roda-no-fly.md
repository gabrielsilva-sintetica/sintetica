# ADR-003 — O laço do agente de chat roda no Fly, em TypeScript

**Status:** decidida (plano mestre, 2026-10-28). **Data:** 2026-10-28. **Origem:** D3.

## Contexto
O chat chama a API do Claude, escolhe a camada (Haiku, Sonnet ou Opus), usa ferramentas e mantém cache de prompt. Esse laço é longo e com estado, e o painel precisa de um "maquinário sempre ligado". A Vercel hospeda a interface.

## Decisão
- O agente do painel **é o Claude, usado pela API da conta da Sintetica** (camadas Haiku, Sonnet e Opus). Esta decisão não escolhe o modelo: define só **onde o código dele roda**.
- O laço roda em **`services/agente`**, TypeScript com o SDK oficial da Anthropic, **no Fly**, ao lado de `painel-api`: **um app Fly só, com os dois processos** (API e agente), de preferência na mesma máquina, porque um servidor só custa menos.
- A Vercel hospeda só a interface (Next.js) e o BFF.
- O agente fala com a API do painel por rotas internas protegidas por `PAINEL_INTERNAL_KEY`.
- Camadas: scout (Haiku), worker (Sonnet), manager (Opus). Todo custo vai para `llm_usage`; há teto por conversa.

## Consequências
- Mais uma peça para operar no Fly (processo do agente), em troca de não depender de limite de tempo de função serverless.
- Substitui a recomendação anterior de rodar o agente em função da Vercel.
- A chave da Anthropic vive só no Fly (`fly secrets`) e no `.env.local` de desenvolvimento; nunca no navegador nem na Vercel.
