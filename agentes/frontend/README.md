# agentes/frontend — ligação do painel com o repositório de front-end

> Fase 1 do contrato 11 §5 (branch B12). O repositório de front-end (`gabrielsilva-sintetica/aprendizado-frontend`, local `C:\dev\aprendizado_frontend`) continua separado enquanto treina. Esta pasta leva o que ele sabe para o painel, sem mover arquivo nenhum de lá.

| Item | O que é |
|---|---|
| `importar_mapa_de_design.mjs` | lê `design/grafo.json` do front-end e grava a coleção `conhecimento-frontend` do Supabase: uma linha por família e por conceito, com caminho, ligações, tópicos (`artefatos`) e medidas |
| `test/importar.test.mjs` | teste sem rede (grafo de exemplo em `test/grafo-exemplo.json`) |

## Quando rodar
No fechamento de **cada rodada de treinamento do front-end** (fase 2 do contrato 11), depois de o mapa ser regerado lá (`node ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes`).
```bash
node agentes/frontend/importar_mapa_de_design.mjs --previa   # mostra o que mudaria, sem escrever
node agentes/frontend/importar_mapa_de_design.mjs            # grava
node --test agentes/frontend/test/importar.test.mjs          # teste sem rede
```
- Credenciais: as do CLI `a2a` (`A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no ambiente ou em `~/.a2a/env`). Outro grafo: `--grafo <caminho>` ou `A2A_FRONTEND_GRAFO`.
- **Idempotente:** a chave é `familia:<slug>` ou `conceito:<slug>`. Reimportar o mesmo grafo não muda nada.
- Conceito que saiu do grafo é marcado `removido` (com a etiqueta `removido`). Nada se apaga.
- A saída é JSON: `criar`, `atualizar`, `iguais`, `remover` e `recusados`. Com recusa, sai com código 4.

## Conexões
- Usa o cliente do CLI `a2a` (`agentes/grokbot/cli/src/client.js`, da A7). Só usa, não muda.
- Coleções no Supabase: `conhecimento-frontend` (esta pasta escreve) e `componentes` (o catálogo de peças geradas do contrato 11 §3; quem escreve é o fluxo de geração e o agente).
- Documento de integração: `docs/integracoes/frontend.md`.
