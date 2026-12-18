# 04_recursos/mcp/ — servidores MCP testados

> Sobe para: [índice geral](../../README.md).

MCP (Model Context Protocol) é o protocolo que dá ferramentas a um agente (abrir navegador, ler docs, buscar
componentes). Esta pasta guarda **só o que foi testado** nesta base, com versão fixa.

| Arquivo | O que é | Formato |
|---|---|---|
| [catalogo.md](catalogo.md) | servidor, versão fixada e data, licença, ferramentas medidas, flags de privacidade, para quê, doc de origem | tabela; uma linha por servidor |
| [mcp.json.exemplo](mcp.json.exemplo) | entradas prontas para o `.mcp.json` de um projeto | JSON; segredos só por `${VARIAVEL}` |

**Quem atualiza:** o orquestrador, no fim de cada rodada, a partir das seções de MCP do doc da rodada (a sessão de
pesquisa faz o aperto de mão e escreve no próprio doc). **Fonte de cada linha:** o doc citado na coluna "Doc".

**Regras:** versão com ≥ 2 semanas; aperto de mão antes (`node 04_recursos/ferramentas/mcp-aperto-de-mao.mjs "npx -y <pacote>@<versão>"`);
flags de coleta lidas e desligadas; nenhum token no arquivo; MCP contra produção com dados reais, nunca.
