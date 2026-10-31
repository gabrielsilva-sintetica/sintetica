# `scripts/frota/` — registros da frota feitos fora dos bots

| Arquivo | Para quê |
|---|---|
| `registrar_sessoes.py` | registra sessões (chats do Claude Code, workers de navegador como ChatGPT e Grok Imagine) como agentes de um projeto, pendurados num bot central, cada uma com a execução dela, pelas mesmas funções do banco que o CLI a2a (`painel.upsert_hosted_agent` e `painel.ingest_event`, pela RPC do Supabase com `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` do env privado). Pode rodar de novo: atualiza pelo slug e os eventos têm chave de idempotência |
| `sessoes-galaxia-viva.json` | os chats da galáxia viva (controle e as cinco frentes do `GVI-galaxia-viva--MD_EXECUCAO.md`); cada chat sobe `versao` e troca `resumo` a cada etapa |
| `sessoes-painel-a2a.json` | as sessões do trabalho do painel registradas no projeto Painel A2A (chat de controle, galáxia, testes da frota, voz do Vega, Drive, pesquisa de clientes, remodelagem, Vega em tudo, peças de clientes, e os workers do ChatGPT e do Grok Imagine). Para atualizar: editar `estado` e `execucao` e rodar `python scripts/frota/registrar_sessoes.py scripts/frota/sessoes-painel-a2a.json` |

Aparecem na galáxia em volta da sede da Sintetica, na tela de Agentes e na de Workers, e o Vega lê pela frota.
