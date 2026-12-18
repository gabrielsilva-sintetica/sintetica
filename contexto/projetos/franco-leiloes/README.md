# contexto/projetos/franco-leiloes

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Os 2 MDs base do projeto **Franco Leilões (cliente; estudo + laboratório)** (padrão: `processo/11_OS_DOIS_MDS_BASE_E_O_PACOTE_DE_PEDIDO_AO_WORKER.md`; modelos em `processo/base_standard_rituals_v2/templates/`). Lidos na abertura da sessão, atualizados no fechamento; anexados por código a todo pedido a Worker (`scripts/worker/pacote.mjs`).

**A fonte da verdade desses arquivos é o repositório do estudo** (`gabrielsilva-sintetica/franco-leiloes-estudo`, privado, pasta `docs/_painel/franco-leiloes/`); esta pasta é o espelho para o painel. Os caminhos `docs/...` dentro dos MDs são caminhos **desse** repositório, não deste. Para retomar o trabalho: `docs/CONTINUIDADE_GERAL.md` do repositório do estudo.

Arquivos desta pasta (R3):

- `contexto-da-empresa.md`: quem é a Franco, serviços que fazemos para ela, objetivos, marca, ponteiros, a confirmar
- `contexto-do-projeto.md`: o que é, como fazemos, em que ponto está, decisões, ponteiros exatos, armadilhas
- `indices/` (nasce quando o primeiro índice de fonte massiva voltar de um Worker)

Conexões: repositórios `gabrielsilva-sintetica/franco-leiloes-estudo` e `gabrielsilva-sintetica/leilao-lab` (privados); laboratório em Vercel (`leilao-lab`, time `sintetica-solutions`, protegida) e Supabase (`sintetica-painel`, papel `lab_app`, provisório); espelho `continuity_docs` do painel (`a2a continuidade enviar`; comandos em `docs/_painel/franco-leiloes/COMANDOS_DO_PAINEL.md` do repositório do estudo). Não há pasta no Drive ainda. As conexões do projeto estão em `docs/ambiente/MAPA_DAS_CONEXOES.md` (linha do Franco Leilões **a acrescentar** por quem mantém o mapa).
