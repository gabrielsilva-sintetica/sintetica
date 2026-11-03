# `continuidade/grok/` — memórias diárias dos Grok Bots

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Um arquivo por bot (`<slug>.md`, por exemplo `grok-machine-b.md`), reescrito uma vez por dia pela rotina "Memórias diárias <slug>" (`agentes/grokbot/frota/07_ROTINA_DIARIA_DE_MEMORIAS.md`): projetos e tarefas em curso (com o id de `registro_tarefas`), chats e links de Workers, decisões, próximo ato. O Atlas lê esta pasta por `ler_md_repositorio` (espelho a cada 10 min) na troca de contas. Contrato: `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`. Sem valores de chaves.
