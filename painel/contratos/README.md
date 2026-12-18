# painel/contratos/ — contratos do painel A2A (fonte canônica)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

> Se o código precisa divergir de um contrato, a branch **para e avisa**; ninguém muda contrato por conta própria. Mudança de contrato: Gabriel decide, vale para todas as branches, e é registrada num ADR.

| Arquivo | Conteúdo | Quem consome |
|---|---|---|
| `01_schema_supabase_v1.sql` | Banco (20 tabelas, schema `painel`, RLS ligada) | A2 (migration), A3 (testes) |
| `01b_funcoes_ingestao_v1.sql` | Funções por RPC que o Grok usa direto no Supabase (ingestão, comandos, packets, contas), gatilhos de aviso e permissões | A2, A3, A7 |
| `02_evento.schema.json` | Evento ao vivo (17 tipos; `progress` a cada 5 min) | A1, A3, A7, B4, B5 |
| `03_comando.schema.json` | Comando painel → agente (10 tipos) e `ack` | A1, A3, A7, B4, B5 |
| `04_task_packet.schema.json` | Task Packet | A1, A3, A4, B5 |
| `05_continuidade.schema.json` | Versão estruturada dos MDs de continuidade | A1, A3, A7 |
| `06_api_rest_endpoints.md` | Rotas, credenciais, SSE, long polling, erros | A3, A4, A5, A7, B1–B3 |
| `07_agente_do_chat_ferramentas_e_roteamento.md` | Camadas, ferramentas, confirmação humana, roteamento | A4, B1, B5 |
| `08_seguranca_acesso_e_segredos.md` | Login, tokens, segredos (só nomes), regras | todas |
| `09_identidade_visual_e_front.md` | Tokens da marca, stack e telas | A5, A6, B1–B3 |
| `10_vega_personagem_e_voz.md` | O agente Vega: quem é (monograma, estrela secundária, garra, máscara), voz, brincadeira, estados, abertura e conexões com o A2A; entra na BASE do agente | o agente (via contrato 07), B8 e B8-2, B1–B3 e B7 na adoção |
| `11_geracao_de_midia_e_frontend.md` | Qual gerador para quê (Gemini, GPT, Grok), do gerado ao código, catálogo `componentes` e as fases da ligação com o repositório de front-end (ligado, alimentado, absorvido); entra na BASE do agente | o agente (via contrato 07), B11, B12, toda branch de ativo |

Conexões: parte de `a2a/api-claude/` (camadas), `a2a/02_referencia_stack_k2con_para_o_painel.md` (stack) e `C:\dev\sintetica_site\app\globals.css` (tokens).
