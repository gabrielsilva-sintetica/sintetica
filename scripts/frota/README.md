# `scripts/frota/` — registros da frota feitos fora dos bots

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | Para quê |
|---|---|
| `registrar_sessoes.py` | registra sessões (chats do Claude Code, workers de navegador como ChatGPT e Grok Imagine) como agentes de um projeto, pendurados num bot central, cada uma com a execução dela, pelas mesmas funções do banco que o CLI a2a (`painel.upsert_hosted_agent` e `painel.ingest_event`, pela RPC do Supabase com `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` do env privado). Pode rodar de novo: atualiza pelo slug e os eventos têm chave de idempotência |
| `sessoes-galaxia-viva.json` | os chats da galáxia viva (controle e as cinco frentes do `GVI-galaxia-viva--MD_EXECUCAO.md`); cada chat sobe `versao` e troca `resumo` a cada etapa |
| `sessoes-painel-a2a.json` | as sessões do trabalho do painel registradas no projeto Painel A2A (chat de controle, galáxia, testes da frota, voz do Vega, Drive, pesquisa de clientes, remodelagem, Vega em tudo, peças de clientes, e os workers do ChatGPT e do Grok Imagine). Para atualizar: editar `estado` e `execucao` e rodar `python scripts/frota/registrar_sessoes.py scripts/frota/sessoes-painel-a2a.json` |

Aparecem na galáxia em volta da sede da Sintetica, na tela de Agentes e na de Workers, e o Vega lê pela frota.
