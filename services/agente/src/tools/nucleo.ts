// Núcleo congelado das ferramentas do Vega (2026-10-30). As ferramentas vêm ANTES do system no prefixo do cache: uma
// ferramenta normal nova, ou a descrição de uma delas mudada, faz a próxima conversa regravar a BASE inteira (~230 mil
// tokens, US$ 0,90 no Sonnet). Medido no mesmo dia: ferramenta com `defer_loading` (achada pela busca de ferramentas)
// fica FORA do prefixo; criar ou mudar uma delas não esfria nada.
// Como funciona: ferramenta nova entra no fim do CATALOGO e, sem estar nesta lista, vai adiada. Pôr no núcleo regrava o
// cache uma vez; o momento barato é junto de uma atualização da BASE (`npm run cache:atualizar`), no mesmo deploy.
export const NUCLEO_DE_FERRAMENTAS: ReadonlySet<string> = new Set([
  "listar_projetos", "listar_demandas", "listar_tarefas", "ver_tarefa", "ver_agentes", "ver_contas", "ver_execucoes_ao_vivo",
  "ver_eventos", "buscar_continuidade", "ler_md_repositorio", "ver_custos", "delegar_leitura", "classificar_e_organizar",
  "rascunhar_packet", "despachar_packet", "enviar_comando_agente", "trocar_conta", "iniciar_job_colab", "delegar_cursor",
  "cancelar_tarefa", "arquivar_projeto", "ler_arquivo_repo", "ver_commits_repo",
  "listar_colecoes", "consultar_colecao", "listar_conexoes", "ver_pendencias", "gravar_registros", "apagar_registro",
  "listar_pasta_drive", "buscar_no_drive", "ler_arquivo_drive", "salvar_texto_no_drive", "criar_pasta_drive", "terminal",
  "ver_jobs_colab", "renomear_conversa", "ver_clientes", "ver_cliente", "ver_crm", "gravar_cliente", "gravar_negocio_crm",
  "registrar_atividade_cliente", "ajustar_rotina", "ver_frota", "ver_conversa_com_agente", "falar_com_agente",
  "pedir_ao_bot_central", "avisar_painel", "ver_metricas_de_velocidade", "ver_maquinas_e_workers", "invocar_distilla",
  "atribuir_distilla", "lembrar", "memorizar", "ver_indice_da_memoria", "ler_por_delegacao", "ver_conversas_whatsapp",
  "ler_conversa_whatsapp", "buscar_no_whatsapp", "resumo_comercial", "ver_manual_de_bordo", "delegar_redacao",
  "consultar_opus", "pedir_briefing_ao_diretor",
  // 31/10: repositório pelo Cloud Cursor (regra do Gabriel), no núcleo junto do cache:atualizar do mesmo dia
  "repo_pelo_cursor", "ver_agente_cursor",
  // 31/10, rodada 3: o índice entra; listar_arvore_repo e buscar_no_repo saem do núcleo (medido: o Vega gastava 2 a 3 voltas
  // de ~US$ 0,07 cada lendo árvore e busca do GitHub em vez de uma chamada ao Cloud Cursor). Continuam no catálogo, adiadas.
  "achar_no_repo",
]);
