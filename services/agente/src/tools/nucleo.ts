// Núcleo congelado das ferramentas do Vega (2026-10-30). As ferramentas vêm ANTES do system no prefixo do cache: uma
// ferramenta normal nova, ou a descrição de uma delas mudada, faz a próxima conversa regravar a BASE inteira (~230 mil
// tokens, US$ 0,90 no Sonnet). Medido no mesmo dia: ferramenta com `defer_loading` (achada pela busca de ferramentas)
// fica FORA do prefixo; criar ou mudar uma delas não esfria nada.
// Como funciona: ferramenta nova entra no fim do CATALOGO e, sem estar nesta lista, vai adiada. Pôr no núcleo regrava o
// cache uma vez; o momento barato é junto de uma atualização da BASE (`npm run cache:atualizar`), no mesmo deploy.
// 02/11: ler_md_repositorio entrou no núcleo (21 ferramentas): adiada, o Vega caía em ler_arquivo_repo para MDs (teste real); o espelho de MDs agora cobre o repo todo.
// 01/11 (Vega no Haiku): o Haiku cobra 5x mais acima de 100 mil tokens de prompt. Medido: BASE + papel = 89,6 mil; as 68
// ferramentas do antigo núcleo somavam 31 mil (as adiadas não contam). O núcleo ficou com as 20 que o Vega usa no dia a dia
// (uso real de 14 dias em llm_usage.tool_names); as outras continuam no catálogo, achadas pela busca de ferramentas.
export const NUCLEO_DE_FERRAMENTAS: ReadonlySet<string> = new Set([
  "terminal", "falar_com_agente", "ver_conversa_com_agente", "ver_frota", "pedir_ao_bot_central", "ver_agentes",
  "lembrar", "memorizar", "consultar_colecao", "listar_projetos", "listar_tarefas", "ver_tarefa", "renomear_conversa",
  "repo_pelo_cursor", "ver_agente_cursor", "achar_no_repo", "ler_arquivo_repo", "ler_md_repositorio", "ler_por_delegacao", "delegar_redacao",
  "consultar_opus",
]);
