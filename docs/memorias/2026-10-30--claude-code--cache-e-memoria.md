# Cache das duas APIs e memória por projeto (Vega e Distilla) — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** sintetica / `feat/distilla`

## 1. Estado em uma tela
- **Cache:** BASE do Vega em 3 camadas (estável, média, volátil) e a do Distilla em 2, cada uma com ponto de cache; histórico das voltas e contexto do Distilla em cache; scout com TTL de 5 min; renovador mantém as BASES vivas até 3 h depois do último uso. Medido: Distilla com 91–100% de leitura do cache e 2–4 tokens fora dele por chamada.
- **Índices na BASE:** índice gerado de todo o conhecimento do Distilla, CARTILHA (caminhos, banco, design, copy, UX, React/CSS, workers), índice do repositório mais fundo para o Vega, acessos prontos no guia do banco (§6.1).
- **Memória:** `painel.memoria` (pgvector) com `lembrar`, `memorizar`, `ver_indice_da_memoria`, `ler_por_delegacao` nos dois agentes; o Distilla grava a memória de cada execução. Indexador `npm run memoria:indexar` (incremental, prioridade por projeto, cota diária do Gemini gratuito).
- **Console da Anthropic:** limite do workspace Painel A2A removido (era US$ 20/mês); vale o da organização (US$ 500).

## 2. Decisões e o porquê
- Camadas pela frequência de mudança em 7 dias: o custo pesado era regravar a BASE inteira a cada deploy (Vega US$ 1,49, Distilla US$ 0,92 a frio).
- Embeddings no Gemini gratuito (nenhuma compra); sem cota, a memória ainda busca por palavra.
- Leitura pesada vai ao Haiku (`ler_por_delegacao`); o Distilla mantém `buscar_conhecimento`/`ler_conhecimento` (o repositório de componentes é a função dele).

## 3. O que aprendi
- "You have reached your specified workspace API usage limits" = limite do **workspace** no Console (Limites de gastos), não o saldo.
- O proxy da Vercel corta o ao vivo em 5 min: turno longo segue no servidor; o chat agora acompanha.
- Mesmo número de migration em duas sessões: o remoto acusa; renomear a sua e trazer a cópia idêntica da outra para o histórico bater.
- Heredoc com `'''` e `\` no bash do Windows quebra: escrever o script num arquivo.

## 4. Como continuar
1. Rodar `npm run memoria:indexar` (em `services/agente`) a cada versão: completa os embeddings que faltam e indexa o que mudou.
2. `npm run cache:atualizar` a cada versão (índices e BASES).
3. Rodar de novo o polimento 5x do chat quando o Gabriel liberar.

## 5. Pendências e riscos
- Antigravity (D3b) e o loop do emblema no Grok ainda não feitos.

## 6. Ligações
`docs/diario/execucoes/D3-distilla--MD_EXECUCAO.md`, `docs/integracoes/distilla.md`, `services/agente/src/cache.ts`, `services/agente/src/memoria.ts`.
