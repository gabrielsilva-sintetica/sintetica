# services/agente/instrucoes — instruções em MD que entram na BASE do agente

| Arquivo | Para quê |
|---|---|
| `FROTA_DO_GROK.md` | método da frota do Grok: os 4 bots centrais e os de tarefa, a ordem do fluxo (VEGA Chat → Grok Machine → Task Giver → bot da tarefa), a conversa focada num agente, os modelos do que mandar a cada bot, os nomes (R12), a ida e volta pelo Supabase, o protocolo de atualização do VEGA Retro e o Cursor Cloud. Seções "## 2" e "## 4" obrigatórias no build |
| `GUIA_DO_BANCO.md` | como o agente do chat lê e preenche o banco com as ferramentas que tem hoje (leituras, `classificar_e_organizar`, `rascunhar_packet`), convenções, o que ele não pode fazer e a seção "Ainda não existe" (coleções e buckets, para ele não inventar ferramenta) |
| `METODO_DE_EFICIENCIA.md` | versão curta de `processo/05_METODO_DE_EFICIENCIA.md` para o Vega: escada de decisão (consulta, script, Worker, Haiku, Sonnet, Opus, Diretor), regras de cache, rotinas com pré-checagem, delegação e o Spider. Entra na BASE (camada volátil, antes do índice do repositório); medido: +4,3 mil caracteres na BASE |

## Regras
- O `GUIA_DO_BANCO.md` entra na **BASE cacheável** (`src/base-build.ts`, lista `ARQUIVOS_DA_BASE`, depois do contrato 07). O build (`npm run base:build`) **falha** se faltarem as seções "## 5. O que você não pode fazer" e "## 6. Ainda não existe".
- Mudar o texto muda os bytes da BASE e esfria o cache de prompt uma vez. Não ponha data, id ou nome de pessoa.
- Escreva só o que as ferramentas do catálogo (`src/tools/catalog.ts`) realmente fazem. Quando uma ferramenta nova chegar (por exemplo coleções), atualize este guia **junto** com o catálogo e o contrato 07.
- Acessos: o rótulo do cofre do painel (`painel.acessos`); login e senha ficam lá.
- O Dockerfile copia este arquivo para o build (`services/agente/Dockerfile` e `Dockerfile.dockerignore`).

## Conexões
Lido por `src/base-build.ts` e `scripts/montar-base.ts` (build da BASE). Referência para pessoas e outros agentes: `docs/integracoes/supabase-guia-de-uso.md`. O guia do Grok é `agentes/grokbot/GUIA_BANCO_DE_DADOS.md`.
