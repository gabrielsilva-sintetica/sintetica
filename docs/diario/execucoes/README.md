# docs/diario/execucoes/

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Um MD de execução por branch (`<ID>-<slug>--MD_EXECUCAO.md`) e um relatório por merge de onda (`MERGE-onda-<X>--RELATORIO.md`). Cada MD de execução traz: retomada, aceite com evidência, Ler / Touch / Do not touch, tópicos e sessões. Sem segredo.

Os MDs da onda A foram copiados para cá no merge, com os caminhos já corrigidos para o caminho principal (`C:\dev\Sintetica`).

## Arquivos
| Arquivo | O que é |
|---|---|
| `A1-painel-fundacao--MD_EXECUCAO.md` | Fundação do monorepo, pacote de contratos, ADRs e docs de ambiente |
| `A2-painel-supabase--MD_EXECUCAO.md` | Banco do painel no Supabase (migrations, testes, projeto criado) |
| `A3-painel-api-rust--MD_EXECUCAO.md` | API em Rust (`crates/a2a-core`, `services/painel-api`) |
| `A4-painel-agente-chat--MD_EXECUCAO.md` | Agente do chat (API do Claude), `services/agente` |
| `A5-painel-ui-base--MD_EXECUCAO.md` | Sistema de design, login e centro de comando (`packages/ui`, `apps/painel`) |
| `A6-painel-identidade-4k--MD_EXECUCAO.md` | Ativos visuais (`apps/painel/public/painel/`, `assets-src/painel/`) |
| `A7-grokbot-kit--MD_EXECUCAO.md` | Kit do Grok Bot e CLI `a2a` (`agentes/grokbot`) |
| `P1-painel-api-porta-interna--MD_EXECUCAO.md` | Correção pós-merge: porta interna da API conforme o contrato 06, mapeamento ferramenta → comando e repasse do chat |
| `P2-supabase-uso-rapido--MD_EXECUCAO.md` | Correção pós-merge: formato RPC do CLI, coleções e funções de organização, CLI de dados, buckets e guias dos agentes |
| `B1-painel-chat-ui--MD_EXECUCAO.md` | Tela do chat (interface) |
| `B2-painel-tarefas-ao-vivo--MD_EXECUCAO.md` | Projetos, tarefas, agentes e execuções (interface) |
| `B3-painel-telas-operacao--MD_EXECUCAO.md` | Colab, continuidade, conexões e custos (interface) |
| `B4-colab-runner--MD_EXECUCAO.md` | Runner do Colab, jobs e logs no GitHub (`agentes/colab`) |
| `B5-cursor-delegacao--MD_EXECUCAO.md` | Delegação ao Cursor por packet (`agentes/cursor`) |
| `B6-painel-drive--MD_EXECUCAO.md` | Conector do Google Drive (`crates/conector-drive`), com as correções da auditoria |
| `B7-painel-polimento-visual--MD_EXECUCAO.md` | Acabamento visual e responsivo (`packages/ui`, shell, login) |
| `B10-painel-agente-v2--MD_EXECUCAO.md` | Agente v2: repositório vivo, coleções, piloto automático |
| `B8-painel-vega--MD_EXECUCAO.md` | O Vega, personagem do agente (`packages/vega`, página `/vega`), em quatro passadas, com os ativos gerados |
| `B11-geracao-multimodelo--MD_EXECUCAO.md` | Kit de geração em três faixas (Gemini, GPT, Grok), aqui e no repositório de front-end |
| `B12-painel-frontend-ligado--MD_EXECUCAO.md` | Agente lê o repositório de front-end; contrato 11 na BASE; coleções no Supabase |
| `MERGE-B8-B11-B12--RELATORIO.md` | Relatório do merge da B8, B11 e B12 |
| `MAPA_PRONTIDAO_MERGE_ONDA_B.md` | Histórico: mapa de prontidão que o Antigravity escreveu antes do merge da B8 (estado das branches da onda B naquele momento) |
| `MERGE-onda-B--RELATORIO.md` | Relatório do merge da onda B |
| `MERGE-onda-A--RELATORIO.md` | Relatório do merge da onda A (costuras, testes, pendências, próximo ato) |
| `capturas/` | Capturas de tela da A5 (375, 768 e 1440 px) e da B8 (`B8-vega-*`, `site-*` e o vídeo `B8-vega-video.webm`) |
| `qa-report.json` | Resultado do QA da A5 (axe, viewports, SSE, orçamento de bundle) |
| `qa-report-B7.json` · `chat-qa-report.json` · `b2-qa-report.json` | QA do B7, do B1 e do B2 |
| `MET-metodo-eficiencia--MD_EXECUCAO.md` | Método de eficiência (código antes de IA): check-up medido (cache, rotinas, delegação, dados, máquinas, credenciais, processo), MD fundacional `processo/05`, melhorias de código e o Spider (spec, espaço e identidade) |

## Conexões
Regras de execução e fechamento: `processo/` e `painel/branches/_REGRAS_COMUNS.md`. Índice geral do diário: `../README.md`.
