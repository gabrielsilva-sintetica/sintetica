# assets-src/clientes — descritores das peças da seção Clientes (branch C2d)

Um `.json` por peça, nos campos do contrato 11 §3, com o pedido completo no método Prompt-Lens (`pedido_compilado`). Cada peça também está na coleção `componentes` do Supabase com a chave `painel-clientes-<nome>`.

| Descritor | Gerador | Destino |
|---|---|---|
| `selos-marca-a.json`, `selos-marca-b.json` | GPT (ChatGPT Images) | ativo: `public/painel/clientes/marcas/` |
| `empty-clients.json`, `empty-pipeline.json`, `empty-activities.json`, `empty-research.json` | Grok Imagine | ativo: `public/painel/clientes/vazios/` |
| `icones-esteira.json` | Grok Imagine | código (referência dos SVG de `public/painel/clientes/icones/`) |
