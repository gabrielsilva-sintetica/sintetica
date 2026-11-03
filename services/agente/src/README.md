# src — código do serviço do agente

| Arquivo | Para quê | Conecta com |
|---|---|---|
| `main.ts` | ponto de entrada: ambiente, BASE, servidor, encerramento limpo | `config`, `claude`, `wiring`, `log` |
| `wiring.ts` | liga as peças reais (cliente HTTP do painel, armazém de conversas) | `server`, `painel/client`, `threads` |
| `server.ts` | HTTP/SSE: `POST /v1/chat/turn`, `/healthz`, `/readyz`; autenticação por chave interna | `loop`, `events` |
| `loop.ts` | **laço do agente**: turno, voltas de ferramenta, confirmação, teto de custo, sem bloqueio por conteúdo lido | `camadas`, `claude`, `tools/`, `painel/client`, `resultado`, `threads` |
| `camadas.ts` | camadas (modelo, esforço, limite), preços, custo, blocos de `system` com cache | `papeis` |
| `papeis.ts` | prompts de PAPEL (manager, worker, scout) em PT-BR | `camadas` |
| `base-build.ts` | monta a BASE cacheável em ordem fixa (usado pelo script e pelos testes) | `scripts/montar-base.ts` |
| `anexos.ts` | anexos e opções do turno: imagem e PDF por URL, texto e código como documento com citações, o resto pela Files API no contêiner (`container_upload`); web, execução de código e esforço viram as ferramentas do servidor | `loop`, `claude` |
| `claude.ts` | porta para a API do Claude (SDK), envio de arquivo à Files API (`enviarArquivo`) e tradução de erros | `loop`, `tools/delegar` |
| `events.ts` | tipos e formato dos eventos SSE | `loop`, `server` |
| `threads.ts` | estado por conversa (histórico append-only, gasto, ação pendente) | `loop` |
| `resultado.ts` | resultado de ferramenta como texto normal; só corta acima de 100 mil caracteres (o antigo `seguranca.ts` foi removido: sem envelope, sem detecção de instrução, sem validação de caminho) | `loop` |
| `config.ts` | variáveis de ambiente validadas | `main` |
| `log.ts` | log JSON com redação de segredos | todos |
| `painel/` | cliente da porta `/v1/interno/*` | `loop`, `tools/` |
| `tools/` | catálogo de ferramentas do contrato 07 | `loop` |
| `atlas/` | o Atlas (camada 1): este mesmo laço com todas as ferramentas, em Haiku 5.5 alto na conta do Vega, servido por MCP no Fly `sintetica-atlas` aos agentes gerenciados (ver `atlas/README.md`) | `loop`, `painel/client` |
| `gerenciado/` | agentes gerenciados da Claude Platform no chat (seletor "Quem responde"): VEGA gerenciado por sessão, Atlas na camada 1, uso em `llm_usage` (ver `gerenciado/README.md`) | `loop`, `painel/client` |
| `distilla/` | o Distilla, subagente de front-end: BASE e índice próprios, laço com polimento 5x, evento `subagent` (D3) | `loop`, `tools/distilla` |
