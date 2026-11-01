# Features do Painel A2A

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Este diretório contém os módulos de domínio de negócio e interface da aplicação do painel.

## Módulos
- `projetos/` — Gestão de projetos, demandas, saúde agregada e filtros conceituais (T1).
- `tarefas/` — Quadro Kanban interativo, lista densa, linha do tempo e detalhes de tarefas/pacotes (T2).
- `agentes/` — Monitoramento de batimento dos agentes, status de auditoria e rodízio de contas de IA (T3).
- `execucoes/` — Fluxo de eventos em tempo real (SSE), detalhamento de progresso e achados de auditoria (T4).
- `comando/` — Dados da home: agentes, execuções ativas, confirmações e custo do dia.
  (Central de Comando, `/comando`: hierarquia por camada, eficiência e velocidade, tarefas recorrentes; ver `comando/README.md`.)
- `colab/`, `continuidade/`, `conexoes/`, `custos/` — Telas de operação (B3): jobs do Colab, documentos de continuidade e rascunho de packet, saúde das conexões e custos de LLM.
- `clientes/` — Seção Clientes (C2): Carteira, página do Cliente, CRM com esteira de 5 etapas e rotinas do Vega.
- `guia/` — O Guia do painel (`/guia`): tour de cada tela, visualizações, plataforma e "Em construção", em dados versionados (ver `guia/README.md`).
- `edwin/` — O Edwin, gravador de bordo: página `/edwin` (gravação de até 1 h em partes, texto e anexos), viagens até o Diretor, blocos de ação, Edwin flutuante e atalhos.

## Regras
- Identificadores e dados em inglês `snake_case`.
- Textos de interface e documentação em PT-BR.
- Comunicação via API BFF (`/api/...`) por `lib/http.ts`; sem fallback para exemplo: erro vira estado de erro com "Tentar de novo".
- Sincronização ao vivo via `useLiveStream` (conexão única compartilhada, `lib/stream-hub.ts`).
- Dado de exemplo só em `demonstracao.ts` de cada módulo, atrás de `emDemonstracao()` (`lib/demo.ts`).
- Cada módulo tem `api.ts` (busca e mapeamento puro do formato da API) e um hook `use*.ts`.
