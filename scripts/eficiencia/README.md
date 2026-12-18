# `scripts/eficiencia/` — código no lugar de IA

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Programas sem dependência (Node 20+) que respondem em segundos, sem chamar modelo, o que antes pedia uma conversa do Vega. Método e números: `processo/05_METODO_DE_EFICIENCIA.md`. Execução: `docs/diario/execucoes/MET-metodo-eficiencia--MD_EXECUCAO.md`.

| Arquivo | Para quê |
|---|---|
| `lib.mjs` | credenciais (`A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`: ambiente ou `~/.a2a/env`), chamada RPC ao schema `painel` e formatação em Markdown |
| `relatorio-de-custo.mjs` | custo e cache por dia, modelo, tipo de conversa e conversa fria (`painel.eficiencia_relatorio`). `--dias 7 [--json] [--saida arquivo.md]` |
| `varredura-de-saude.mjs` | achados de saúde sem IA (`painel.saude_varredura`): comando parado, agente preso, rotina travada ou atrasada, cache frio, custo do dia, memória sem embedding. `--consertar` aplica só os consertos por código (`painel.saude_consertar`), `--gravar` guarda em `painel.saude_checks`, `--quieto` só escreve se houver problema. Saída 0 limpo, 1 aviso, 2 alerta |
| `indexar-repos.mjs` | índice leve dos repositórios (31/10): grava em `painel.repo_arquivos` caminho, tipo, linhas, título e símbolos (funções, classes, rotas, tabelas) de cada arquivo de um clone; `painel.repo_achar` acha por nome sem IA (ferramenta `achar_no_repo` do Vega). Na VPS: timer `indice-dos-repos` a cada 10 min, só regrava quando o commit muda (2.475 arquivos em 3 s). `--dir <clone> --repo <dono/nome> [--forcar]` |
| `test/lib.test.mjs` | testes (`node --test scripts/eficiencia/test/lib.test.mjs`), sem rede |
| `verificar-rituais.mjs` e `rituais.mjs` | mede cada worktree com o git (sujo, à frente, atrás, MD de execução mexido, memória em `docs/memorias/`, mesclada) e manda para `painel.ritual_registrar`. `--sem-enviar` só mostra, `--json`, `--raiz`, `--host`. Só lê o repositório |

## Peças de banco e de API que estes scripts usam
- Migration `supabase/migrations/20261030300000_painel_metodo_de_eficiencia.sql`: `drive_arquivos`, `saude_checks`, `rotina_precheck`, `drive_indexar`, `drive_mudancas`, `eficiencia_relatorio`, `saude_varredura`, `saude_registrar`, `saude_consertar`. Teste: `bash supabase/tests/run_local.sh` (inclui `tests/eficiencia.sql`).
- O **sensor do Drive** é da `painel-api` (`services/painel-api/src/sensor.rs`): antes da rotina `clientes-diario` ele lista de graça as pastas dos clientes e grava o índice; a rotina só abre conversa se o índice mostrar arquivo novo (ou a cada 3 dias, no mínimo).
- O agente do Vega passou a gravar `tool_names` em `llm_usage` (o que cada chamada pediu).

## Agendar (nenhum agente de IA precisa decidir isto)
Na máquina do Grok (Debian), por exemplo, `crontab -e` (Brasília = UTC−3):
```
# varredura a cada 15 min; só escreve se houver problema; conserta o que é por código
*/15 * * * * cd ~/sintetica && node scripts/eficiencia/varredura-de-saude.mjs --consertar --gravar --quieto >> ~/.a2a/varredura.log 2>&1
# relatório de custo todo dia às 07:00 (10:00 UTC)
0 10 * * * cd ~/sintetica && node scripts/eficiencia/relatorio-de-custo.mjs --dias 7 --saida ~/.a2a/custo-ultimos-7-dias.md
# rituais por worktree a cada hora
0 * * * * cd ~/sintetica && node scripts/eficiencia/verificar-rituais.mjs >> ~/.a2a/rituais.log 2>&1
```
No Windows: Agendador de Tarefas, ação `node` com o argumento `scripts\eficiencia\varredura-de-saude.mjs --consertar --gravar --quieto`, repetindo a cada 15 minutos, pasta inicial na raiz do repositório.

Quando a varredura sai com 1 ou 2, quem chama IA é o Spider (`agentes/spider/`), e só para o achado que o código não conserta.

## Conexões
Banco: `docs/integracoes/supabase-guia-de-uso.md`. Cofre e credenciais: `docs/integracoes/manual-de-bordo.md` §5. Spider: `docs/integracoes/spider.md`.
