# Método completo de eficiência: tudo que o Gabriel definiu e tudo que está montado (01/11/2026)

> **Este MD não cria regra.** Cada item vem de uma frase do Gabriel (marcada) ou de algo que já existe no código e foi medido (marcado "medido" ou "no código"). Regras na íntegra: `06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` e `07_ORIENTACOES_DO_GABRIEL.md`. Detalhe e números: `05_METODO_DE_EFICIENCIA.md`. Texto curto para colar em prompts: `docs/integracoes/aviso-do-metodo.txt`. Quem ler isto (agente, Spider, bot, programa): **lembre e siga, sempre.**

## A. O objetivo (Gabriel, 30/10)
Tudo que puder ser script, programa nas máquinas, dado no Supabase ou consulta com índice **não é feito por IA**. A IA fica para o que o código não resolve. Cada token que entra no Vega é o mais caro do painel.

## B. O método do leitor (Gabriel, 01/11)
1. **O leitor lê tudo e entrega o exato.** Leitura pesada (repositório, banco, Spider, índices, texto, arquivos) vai para a **CLI do Cursor**, para os **workers de IA gratuitos no navegador** (DeepSeek, GPT, Grok, Gemini) e para a **API do Gemini** (busca por sentido ou sintaxe). *"não é só pra mandar resumo, é pra mandar o arquivo exato, link exato, caminho exato"*.
2. **O agente repassa o exato.** Aos próximos Diretores e Gerentes vai só o que cada um precisa, com *"o índice exato de arquivos e links e o que mais precisa ler, quais toolkits e scripts e máquinas e VMs e workers e etc etc etc usar, quais regras seguir, tudo"*. Quem recebe faz o processamento pesado.
3. **O Vega não lê em massa.** Ele decide, conversa e delega.
4. *"PRECISA REALMENTE SEGUIR ESSE MÉTODO"* e *"precisa avisar um milhão de vezes a mesma coisa"*: o método e as regras são repetidos em todo lugar (cache do agente, MDs, Supabase, programas, memória dos bots e de cada agente).

## C. Ordem de custo (do mais barato ao mais caro)
1. Consulta ao banco (função SQL, índice, `a2a`). 2. Script ou programa salvo (`scripts/`, `infra/`, cron, exe). 3. Worker gratuito (DeepSeek primeiro). 4. Haiku: Vega, Edwin, `delegar_leitura`, `delegar_redacao`. 5. Sonnet: Distilla e Spider. 6. Opus em esforço baixo (`consultar_opus`). 7. Diretor, Gerente ou Indústria (cota da assinatura). Repositório, em qualquer degrau, pelo Cloud Cursor ou Origin (L8).

## D. Modelos e esforço (Gabriel, 01/11)
Vega e Edwin: Haiku 5.5 médio. Distilla: Sonnet 5.5 médio. Spider: Sonnet 5.5 baixo. Estrategista (`consultar_opus`): Opus 5.5 baixo. Scout e worker: Haiku baixo. Opus só por `consultar_opus`. No código: `services/agente/src/camadas.ts`, `services/executor-vps/src/config.mjs`, `services/spider/src/config.mjs`; `EXECUTOR_MODELO_*` e `EXECUTOR_ESFORCO_*` trocam sem mexer no código. Duas contas de API: o Vega na conta nova (`ANTHROPIC_API_KEY_VEGA`), a Distilla na atual (`ANTHROPIC_API_KEY`); Edwin e Spider na assinatura da VPS (o Spider também por API da conta nova na revisão diária).

## E. As regras de método do Gabriel (resumo; texto em `05`, `06`, `07`)
- **L6 Terceirize com a frota.** Redigir, montar, pesquisar, resumir, transcrever, gerar peça e código simples vão para Task Giver → Diretor → Workers gratuitos (Gerentes e Indústrias na cota da assinatura); o painel retoma por código. A conversa do Vega (US$ 2 a 3) fica para decidir, conversar e delegar. Fluxo novo que usaria Vega/API para produzir conteúdo: desenhar como pedido à frota + entrega por `a2a`/RPC + passo por código (modelo: Edwin e a proposta do CRM).
- **L7 Teste sem modelo.** Fluxo com IA testa-se trocando o modelo pelo conteúdo pronto, com dados criados e apagados pelo teste. (Quando o Gabriel pede teste real do Vega, roda real, em Haiku, custo de centavos.)
- **L8 Repositório pelo Cloud Cursor e pelo Origin.** Busca, leitura de contexto (Vega, Distilla, Edwin, Diretores, Gerentes), varredura, reorganização, merge, commit e push: Cloud Cursor (a CLI é o ideal para os agentes do painel), Origin no fluxo de navegador. No painel: `repo_pelo_cursor` e `ver_agente_cursor`, conta `cursor-2` primeiro, `cursor-1` reserva.
- **Compilar e testar fora do PC:** build e trabalho pesado na VPS e nas VMs de GPU do Colab; o PC só edita, usa Git e confere tela.
- **Segmentar ao máximo:** muitas sessões e chats por conta, uma frente por chat, branch e worktree; conta "em uso" nunca bloqueia.
- **Pedido exato = pedido fechado; não reler o repositório se um MD responde; sem subagentes sem ordem; sem commit, lint ou suíte por edição; push imediato em servidor, banco, migration, env e DNS** (E1 a E12, B1 a B6, R1 a R13 em `01` a `03`).
- **Nunca afirmar sem testar (Gabriel, 01/11):** *"NUNCA, NUNCA, JAMAIS, fale que algo funciona ou não funciona sem de fato testar. Para de pressupor."* Rode o teste real e cite o que observou; sem teste, diga "não testei"; status do painel é indício, não diagnóstico.
- **R13:** nunca criar regra, proibição ou trava que o Gabriel não falou. Achado técnico é fato, não proibição.
- **R12, R11, B4, R3, R5:** nome e descrição do agente batem com o trabalho; salvar memórias em `docs/memorias/` ao fim; resposta de fechamento começa pelo estado do Git; toda pasta tem um MD; env com nomes no Git, valores no cofre.

## F. O que já está montado (código antes de IA)
- **Cache do Vega** (medido 28 a 30/10 em `llm_usage`: 66% do gasto foi em 28 chamadas frias que regravaram a BASE de ~214 mil tokens): BASE congelada e versionada em `services/agente/base/`; lista de ferramentas fixa (mudar regrava tudo); o que varia vai na mensagem, nunca no `system`; TTL de 1 h com renovador a cada ~50 min até 6 h sem uso; estado do renovador no volume do Fly; mudar o esforço não invalida a BASE; cada conta tem o seu renovador; atualizar com `npm run cache:atualizar -w @sintetica/agente`; prompt abaixo de 100 mil tokens quando possível; teto de US$ 20 por conversa. Medido em 01/11: cache lido 82 a 92% por camada.
- **Edwin (o processo que reaproveita a frota; continua valendo):** gravação no navegador em partes de 20 s no Storage → Task Giver → **Diretor (Grok Bot) → Workers (Gemini no navegador para o áudio, DeepSeek para revisar) → transcrição num Doc do Drive** → o Edwin (o Vega vestido, Haiku) só planeja os blocos → tarefa, demanda, CRM, cadastro e nota executam por código na hora; proposta, Drive, Diretor e conversa viram conversa do Vega que delega. Persona na mensagem, não no `system`; ferramentas `edwin_*` no fim do catálogo; transcrição acima de 40 mil caracteres vai por resumo e leitura em trechos; blocos aprovados juntos abrem 15 s depois do primeiro (cache quente); contexto de repositório por `repo_pelo_cursor`, um Cloud Agent por repositório, em paralelo. Detalhe: `docs/integracoes/edwin.md`.
- **Rotinas do Vega com pré-checagem em SQL** (`painel.rotina_precheck`): a conversa só abre se valer; o sensor do Drive atualiza o índice de graça.
- **Despachante** (`painel.despachar_sugestao`, `painel.lotacao`): por tipo de trabalho, quem usar, o motivo, as contas e como multiplicar.
- **Memória e índices:** `memoria` (pedaços com embedding do Gemini grátis, cota diária de ~1.000 pedidos; sem vetor ainda continua buscável por palavras), `manual_de_bordo`, `acessos` (cofre), `drive_arquivos`, `saude_checks`, `spider_casos`, `llm_usage` (com `tool_names`), índice do repositório na BASE. Onde guardar cada dado: `docs/integracoes/supabase-guia-de-uso.md`.
- **Spider** (VPS, sem IA na varredura): audita rotinas, prompts, cache e custo; checagem `repo-pelo-cursor`; revisão diária pela API. Deve **ler este MD e verificar** que o método está nos prompts e programas.
- **Vercel:** build com ERRO trava todos os chats; builds de push têm custo; mudança só em `docs/` e `services/` não precisa de deploy de front.
- **Oficina GPT** (agente `gpt` da fila, 3 abas), **Grok Bots** (Diretores, ouvinte da fila), **Cursor CLI** (leitura e plano em `--mode ask`), **Antigravity** (front), **Colab** (GPU).

## G. Como confirmar que está sendo seguido
- `llm_usage`: Vega em Haiku, `cache_read_tokens` alto, sem Opus fora de `consultar_opus`.
- Na conversa: leitura pesada vai ao leitor e volta com caminho, arquivo e link exatos; o Vega repassa o mapa, não a leitura.
- Spider: checagem diária de que `processo/08`, este MD e o aviso estão nos prompts, BASE, programas, memória dos bots e agentes.

## H. Hierarquia e terceirização (Gabriel, 30/10 e 02/11)
Quem faz o quê (Vega, Diretores, Gerentes, Indústrias, Workers, Especialistas), onde roda, quando usar e por quê, o fluxo de uma tarefa e a multiplicidade: `10_HIERARQUIA_E_TERCEIRIZACAO.md`. A regra mestra é a L6: terceirizar com a frota; o Vega só decide, conversa e delega.
