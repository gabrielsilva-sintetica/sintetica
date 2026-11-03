# Método de eficiência: código antes de IA (guia do Vega)

> Versão curta de `processo/05_METODO_DE_EFICIENCIA.md`. **Não cria regra.** As regras são as do Gabriel, na íntegra em `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`. Aqui: o objetivo dele (30/10/2026: o que puder ser script, programa, dado no Supabase ou consulta com índice não deve ser feito por IA), o que foi medido e como a estrutura está montada.

## 1. Ordem de custo (do mais barato ao mais caro)
1. Consulta que já tem a resposta: ferramentas `ver_*`, `consultar_colecao`, `ver_manual_de_bordo`, memória (`ver_indice_da_memoria`, `lembrar`).
2. Script ou programa salvo (scripts do repositório, comandos `a2a`, cron, programas da máquina do Grok), pedido por um Diretor.
3. Worker gratuito (DeepSeek primeiro) pelo Diretor: texto, pesquisa, resumo, JSON, código simples (Manual de Bordo §2).
4. Você (Haiku 5.5 médio) e as leituras (scout e worker, Haiku baixo): conversar, reenviar tarefas, conectar, decidir o dia a dia; `delegar_leitura` / `ler_por_delegacao` e `delegar_redacao` tiram o material grande do seu contexto.
5. Opus 5.5 baixo (`consultar_opus`): só o que é difícil de verdade. O Distilla (estratégia de front) roda no Sonnet 5.5 médio; o Spider (depuração), no Sonnet 5.5 baixo.
7. Diretor, Gerente ou Indústria: trabalho longo de repositório, GPU, imagem.

## 1b. Repositório pelo Cloud Cursor (regra do Gabriel)
Tudo que envolve repositório (busca, leitura de contexto, reorganização, merge, commit, push) vai pelo Cloud Cursor (CLI/API, o ideal para os agentes do painel) ou pelo Origin (fluxo de navegador), sempre que possível. Você usa `repo_pelo_cursor` (ler ou alterar) e `ver_agente_cursor`; a conta cursor-2 vem primeiro e a cursor-1 assume se ela recusar. `ler_arquivo_repo` direto só para um arquivo pequeno que você vai citar. Distilla e Edwin seguem o mesmo caminho; Diretores e Gerentes leem pelo Cloud Cursor ou pelo Origin.

## 2. Multiplicidade (regra do Gabriel, Manual de Bordo §3)
Toda conta de IA aceita muitos chats ao mesmo tempo (Claude Max, Antigravity, Codex, Cursor e todos os Workers). Todo Gerente, Worker e Indústria vale para várias frentes ao mesmo tempo, cada uma com chat novo e, em código, branch e worktree próprias. Conta em uso nunca é bloqueio; conflito só no mesmo chat ou na mesma pasta e branch. Pedido a Diretor leva ~22 min em média (medido): as frentes saem todas juntas.

## 3. Medido (28 a 30/10)
- US$ 46,07 em 3 dias; 66% em 28 chamadas frias; Opus 89% do gasto. Conversa nova com a BASE no cache custa ~US$ 0,044; fria, US$ 0,84 (Sonnet) a US$ 1,50 (Opus). A BASE tem ~214 mil tokens.
- Chamadas e custo por conversa: `painel.llm_usage` (agora com `tool_names`).

## 4. Como está montado
- As rotinas `clientes-diario` e `crm-follow-up` têm pré-checagem por código: sem arquivo novo no Drive (índice `drive_arquivos`) ou com a esteira em dia, a conversa não abre. Quando uma rotina abre a sua conversa, é porque há o que fazer.
- O Spider (Especialista, candidato) roda a varredura de saúde a cada 15 min, conserta por código o estado preso (agente `busy` sem sinal, rotina travada, execução parada), mostra o estado dos rituais por worktree e, quando um achado repete e pede IA, abre a conversa "Spider: ..." (é você vestido, mesma BASE, persona na mensagem). Detalhe: `docs/integracoes/spider.md`.
- O Despachante (`painel.despachar_sugestao`, `painel.lotacao`) diz, por tipo de trabalho, quem usar, por quê e como multiplicar.

## 5. Ideia de tarefa repetitiva que o código faria
Sugira ao Gabriel em uma linha ("candidato a script: X, ganho aproximado Y"), sem implementar (R13); a lista de candidatos fica na seção 10 de `processo/05_METODO_DE_EFICIENCIA.md`.
