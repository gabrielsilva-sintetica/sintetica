# scripts/galaxia — dados da galáxia tirados por código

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
| `varrer_secoes.py` | Varredura das seções de cada planeta (projetos de cliente) nos repositórios: grava `painel.project_sections` pela RPC `upsert_project_section`. Sem IA, idempotente; a máquina viva chama quando surge projeto novo. Uso e saída no topo do arquivo |
| `rastros_das_secoes.py` | Rastro de quem trabalhou em cada seção: commits das últimas 48 h de todas as branches, ligados à seção pelas pastas, em `project_sections.metadata.rastro` (passagens: quem, Distilla/worker/pessoa, gesto, branch, telas, arquivos, assuntos). A galáxia mostra quem trabalha agora e o rastro de quem já foi. Sem IA. Critério em `apps/painel/features/agentes/frota/POSICOES.md` ("Rastro na seção") |
| `deploy/` | Timer da VPS do rastro (`rastros-das-secoes.service` e `.timer`, a cada 5 min) e `instalar-vps.sh` |
| `secoes.json` | O mapa: repositório de cada projeto, nome, tipo e pastas de cada seção, frentes que só existem no contexto e pastas ignoradas |

Contrato: `docs/integracoes/secoes-dos-projetos.md`. Variáveis lidas (só nomes): `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `GITHUB_READ_TOKEN` (opcional, clone na VPS).
