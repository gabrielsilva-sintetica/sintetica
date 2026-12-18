# scripts/worker

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Pacote de pedido ao Worker (`processo/11_OS_DOIS_MDS_BASE_E_O_PACOTE_DE_PEDIDO_AO_WORKER.md`): monta por código o pedido com os 2 MDs base do projeto + os 2 a 4 parágrafos do que extrair + o formato de retorno (`arquivo`, `texto` ou `indice`), para o modelo remetente não gastar token com o contexto.

Arquivos desta pasta (R3):

- `pacote.mjs`: `montarPacote`, `comContextoDoProjeto`, `lerContexto`; CLI `node scripts/worker/pacote.mjs --projeto <slug> --extrair-arquivo <md> [--retorno ...] [--fonte ...] [--entrega ...] [--saida ...]` e `--medir`
- `espelhar_no_drive.py`: copia os 2 MDs dos projetos com pasta no Drive para a subpasta 05 da empresa (credenciais como em `scripts/pecas/drive_subir.py`)
- `pacote.test.mjs`: testes sem rede e sem modelo (`node --test scripts/worker/pacote.test.mjs`)

Conexões: lê `contexto/projetos/<slug>/contexto-da-empresa.md` e `contexto-do-projeto.md`; usado por `services/executor-vps/src/aviso.mjs` (`comContextoDoPedido`, chamado por `gpt.mjs` e `prompts.mjs`) quando o pedido da fila traz `ref.projeto` (campo `projeto` da ferramenta `pedir_a_vps`).
