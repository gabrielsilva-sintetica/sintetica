# 05 — Memórias da conta (Claude Code) deste repositório

Escrito em 22/11/2026. São as **98 memórias** que a conta guarda para o projeto `C:\dev\Sintetica` (cópia byte a byte de `C:\Users\Gabriel\.claude\projects\C--dev-Sintetica\memory\`, mais o `MEMORY.md`, que é o índice de uma linha por memória que cada sessão carrega). A fonte da verdade é a pasta original da conta; a cópia é um retrato de 22/11/2026. Cada arquivo tem `name`, `description` e `type` (`user`, `feedback`, `project`, `reference`) no cabeçalho.

Conferência: as pastas de memória dos worktrees da Sintetica (`C--dev-Sintetica--claude-worktrees-*` e `C--dev-Sintetica-wt-*`, 66 pastas) existem e estão **vazias**; toda a memória da conta para este repositório está na pasta principal, copiada aqui por inteiro.

Não confundir com `01_continuidade/memorias_de_sessao_R11/`: aquelas são as memórias de **execução** guardadas **dentro do repositório** (`docs/memorias/`, regra R11); estas são as memórias **da conta**, que ficam fora do Git e guiam o comportamento do agente (preferências do Gabriel, regras que ele repete, estado de cada frente).

## Como ler
1. `MEMORY.md` (o índice). 2. A memória do tema (nome do arquivo = tema). 3. O MD de execução e a memória R11 do mesmo tema em `01_continuidade/`.

## Tabela completa (arquivo, tipo, descrição)

| Arquivo | Tipo | Descrição |
|---|---|---|
| `apis-de-midia-compilado.md` | memory | Compilado de APIs de vídeo/imagem/upscaling/áudio com preços (30/10/2026); fal + Runway + Higgsfield API só para Soul |
| `aplicar-tudo-no-front.md` | memory | Gabriel exige que todo componente/visual criado seja aplicado nas telas reais e conferido; nunca declarar pronto o que não foi aplicado |
| `app-windows-desktop.md` | memory | Programa de Windows do painel (Electron, apps/desktop), instalador por GitHub Releases, build pela VPS via Spider; MD de retomada e pendências |
| `aranhas-so-com-log-e-conexao.md` | project | 03/11 — toda aranha (mapa /spider, /universo, galáxia) só existe com log e conexão reais; reorganizado (gerenciados, Atlas, contas do Grok) com estado vivo; teste com dado real e script ao vivo |
| `aurea-atendimento-ao-cliente.md` | project | 31/10/2026: seção de Atendimento no Admin do Real Olímpico pedida ao bot aurea-custodia-polimento-front; botão flutuante, resposta do Admin, resolvido/não; polimento de frontend no fim; IA depois com SIM Studio |
| `aviso-do-metodo-no-supabase.md` | project | Método do leitor e regras 06/07 como texto no Supabase (painel.avisos_do_metodo), em leituras de agentes, send_message e porta interna |
| `cache-e-memoria-dos-agentes.md` | memory | Regra do Gabriel: a cada versão do painel, melhorar o cache e a memória do Vega e do Distilla (npm run cache:atualizar e memoria:indexar); economia de tokens sem perder função |
| `camadas-vega-atlas-piloto.md` | memory | Arquitetura em camadas do Gabriel e o piloto de 02/11 (VEGA gerenciado na Claude Platform + Atlas, camada 1 nossa em Haiku alto) |
| `central-de-comando.md` | memory | Central de Comando (/comando) reorganizada: hierarquia, eficiência, tarefas recorrentes por código e Grok Machine; no ar e conferida em 31/10 |
| `chaves-de-api-pelo-navegador.md` | memory | Como cadastrar chaves de API (xAI, Cursor) que o Gabriel pede pelo navegador: ele entra e cria, o agente grava no env local e no Fly |
| `cofre-de-acessos.md` | feedback | Regra do Gabriel (30/10): todo login e senha que ele passa fica salvo no cofre do painel (painel.acessos, Vault) e os bots leem antes de pedir; nunca escrever instrução de não salvar senha |
| `comercial-carta-de-navegacao.md` | memory | Clientes → Comercial (/clientes/comercial) é a carta de navegação comercial; importação de WhatsApp no cliente e no projeto; conversa por voz com o Vega — no ar em 2026-10-30 |
| `conexoes-atlas-plataforma-ouvinte.md` | memory | 03/11 - conexões atlas e claude-platform na tela, grok-bot honesto, skills por hash (timer VPS), Spider fecha bug resolvido, peek_commands cego consertado; MD em docs/memorias |
| `conta-grok-sintetica-prioritaria.md` | memory | grok-2/cursor-2 (Grok da Sintetica, 4x de uso) cadastradas em 31/10/2026 e prioritárias para Grok worker, Grok Bot e Cursor; grok-1/cursor-1 de reserva |
| `contas-fly-vercel-colab.md` | memory | Quais logins locais (Fly, Vercel, Colab) pertencem à Sintetica e quais são de outra empresa, conferidos em 2026-10-28 |
| `contas-pelo-atlas-e-hermesai.md` | project | Seção /contas do painel, assistente Adicionar conta executado pelo Atlas (adicionar_conta/testar_conta), conta de API da HermesAI aguardando a chave; proposta de agentes novos pendente de decisão (03/11/2026) |
| `conteudo-reutilizavel-no-repo.md` | memory | Contexto deve virar conteúdo reutilizável versionado no repo Sintetica, não só memória da conta |
| `cursor-cli-garantia.md` | project | Auditoria 01/11 do Cursor: CLI agent da VPS ok (cursor-2), cursor-1 no limite semanal, criar Cloud Agent pela API falha por saldo, motor cursor no executor-vps na branch |
| `cutis-skincare-redesign.md` | memory | 07/11/2026: site produtoskincare (NandoValle) redesenhado como Cútis Skincare em C:\\dev\\produtoskincare, publicado na Vercel da Sintetica; identidade, scripts, testes e pendências |
| `distilla-gerenciada.md` | memory | Distilla gerenciada (Claude Platform, Sonnet 5.5 alto) no ar desde 03/11 com repositório montado na sessão, publicação pela fila da VPS e no time do VEGA v8 |
| `distilla-subagente-frontend.md` | memory | Distilla = subagente de front-end do Vega; fundido e construído em 2026-10-30 na feat/distilla (worktree C:\dev\Sintetica-wt\distilla); retomar pelo D3-distilla--MD_EXECUCAO.md |
| `drive-pastas-com-copias-locais.md` | memory | Pasta de empresa no Drive leva atalhos E cópias dos arquivos locais úteis (JSON de agentes, MDs de execução) para o Vega saber o estado |
| `duas-contas-de-api.md` | memory | Desde 01/11/2026 há duas contas de API do Claude — Vega na conta nova (Fernando, ANTHROPIC_API_KEY_VEGA), Distilla na conta atual; Edwin e Spider na assinatura da VPS |
| `edwin-cancelar-pedido.md` | project | Edwin ganhou cancelar pedido (estado cancelado, edwin_cancel, rota /cancelar, Descartar na captura); 02/11/2026 |
| `efficiency-e-branches.md` | memory | Efficiency Rules e regras de branch do Gabriel - pedido exato, sem releitura, sem commit por edição, branch não edita a raiz |
| `feedback-autonomia-uso-interno.md` | memory | Painel interno: NENHUMA trava de segurança, filtro de segredo, raiz de pasta ou confirmação; tudo interconectado e automático até o Gabriel dizer o contrário |
| `feedback-compilar-fora-do-pc.md` | memory | Build, compilação e trabalho pesado vão para a VPS e as VMs de GPU do Colab, nunca para o computador do Gabriel |
| `feedback-conferir-local-e-salvar-no-spider-distilla.md` | memory | Telas se conferem localmente (Gabriel vê o publicado depois); o que funcionar vai para o Spider e a Distilla; melhorias máximas pela VPS e pelo Antigravity |
| `feedback-cursor-so-pela-cli.md` | feedback | Cursor só pela CLI agent (executor-vps motor cursor); nunca criar Cloud Agent nem testar pela API |
| `feedback-entregar-de-verdade.md` | memory | Só dizer que fez front/back quando está aplicado e publicado; nada de componente órfão nem regra de segurança |
| `feedback-excluir-rotinas-antigas-dos-bots.md` | memory | ao trocar rotinas ou webhooks dos Grok Bots, excluir as antigas e conferir a lista de Automações para não haver rotinas duplas gastando crédito |
| `feedback-grok-so-acorda-por-webhook.md` | memory | Grok nunca acorda por tempo nem com a fila vazia; rotina dos bots só com gatilho por webhook, sem cron de 5 min (ordem do Gabriel, 03/11/2026) |
| `feedback-leitor-entrega-ponteiros-exatos.md` | feedback | método do Gabriel (01/11): o leitor (CLI do Cursor/worker de navegador) lê repositório, banco e índices e entrega ao agente só o exato (arquivo, link, caminho, ferramentas, máquinas, regras); o agente repassa a mesma entrega enxuta aos Diretores/Gerentes, que fazem o processamento pesado |
| `feedback-nada-de-controle-padrao.md` | memory | No painel, nenhum controle padrão do navegador (select nativo azul etc.); tudo na identidade visual, sempre |
| `feedback-nao-inventar-regras.md` | memory | \"NUNCA CRIE REGRAS QUE NÃO FALEI PRA CRIAR, NUNCA NUNCA NUNCA\": regra só se o Gabriel falou ou combinou; achado técnico vira fato, não proibição; pense no sentido |
| `feedback-nao-reabrir-decisoes.md` | feedback | O Gabriel se irrita quando peço confirmação de decisão que ele já tomou; o agente do painel é o Claude pela API da conta |
| `feedback-nenhum-agente-abre-o-vega.md` | memory | CRÍTICO — nenhum agente, rotina, Spider, Edwin ou bot abre conversa do Vega (API paga); só pessoa na tela; melhorias o próprio agente faz |
| `feedback-nenhuma-compra-de-api.md` | memory | Nunca comprar crédito, plano ou recarga de API nem ligar faturamento; só deixar configurado e explicar o que cada chave cobra |
| `feedback-nomes-de-agentes.md` | memory | Todo chat, agente e subagente precisa de nome e descrição de execução que batem com o trabalho; trabalho novo = agente novo (não reabrir agente antigo) |
| `feedback-nunca-afirmar-sem-testar.md` | feedback | Nunca dizer que algo funciona ou não funciona sem ter testado de fato; parar de presumir |
| `feedback-promptlens-sempre.md` | memory | Todo prompt de imagem/vídeo para gerador sai no método Prompt-Lens (mini de 8 blocos em linha única); nunca prompt solto — o Gabriel explode com isso |
| `feedback-prompts-metodo-promptlens.md` | memory | Todo prompt que eu escrever (imagem, vídeo, brief para outro chat ou agente) segue a metodologia PromptLens, sem exceção |
| `feedback-publicar-pelo-push.md` | feedback | Interface do painel publica sozinha com push na main (Vercel ligada ao GitHub); não rodar deploy-web.sh nem deixar deploy em segundo plano |
| `feedback-publicar-sem-esperar.md` | memory | Gabriel não quer deploy segurado: merge, push e deploy direto ao terminar e conferir, sem pedir OK (vale para clientes como IOCUS) |
| `feedback-sem-pendencias-erro-percebido.md` | memory | Proibido fechar com lista de pendências ou ignorar erro percebido, mesmo anterior à tarefa; resolver na hora |
| `feedback-sem-texto-nas-visualizacoes.md` | feedback | Visualizações criativas (galáxia, mapa do Spider) não mostram texto por padrão; nome e painel só ao passar o mouse, clicar ou aproximar o zoom, com o rádio falando |
| `feedback-sempre-liberar.md` | memory | Gabriel quer que liberações (permissões do executor da VPS, agy, migrations dos chats) sejam sempre dadas, sem perguntar |
| `feedback-sessoes-em-paralelo.md` | memory | Toda conta de IA aceita muitos chats/sessões em paralelo; nunca regra de uma conta ou um chat por vez; ordem do Gabriel não pede confirmação |
| `feedback-terceirizar-com-a-frota.md` | feedback | Redigir, montar, pesquisar e gerar vai pela frota (Task Giver, Diretor, Workers gratuitos), nunca por conversa do Vega (US$ 2-3 cada); método L6 em processo/05 |
| `feedback-upscaling-no-gemini.md` | memory | Toda peça visual gerada (GPT, Grok, Antigravity) passa por upscaling no Gemini do navegador antes de ir para a tela |
| `feedback-usuario-git-por-projeto.md` | memory | Trocar o usuário do Git/gh a cada projeto antes de qualquer push ou gh: IOCUS = iocusapp, Sintetica = gabrielsilva-sintetica |
| `frota-do-grok.md` | memory | Frota do Grok no painel (D1, 2026-10-29): 4 bots centrais, bots de tarefa, agentes hospedados, conversa focada, VEGA Retro; o que está no ar e o que falta |
| `galaxia-motor-lod.md` | memory | Motor de níveis de detalhe da galáxia (GVI frente 1): pirâmide por corpo no bucket galaxia-lod, limite de zoom pela peça; contrato niveis-de-detalhe.md |
| `galaxia-pagina-inicial.md` | memory | A galáxia da frota é a página inicial (/) com velocidade; Comando em /comando; VMs e Workers com o Antigravity; tudo na narrativa e só dado real |
| `galaxia-polimento-nivel-spider.md` | memory | Galáxia (/) com o nível do mapa do Spider: câmera 0,5x–400x com superfície por projeto, espaço 1,4x, nomes de tamanho fixo, céu vetorial, controles retráteis, busca, minimapa, link ao Spider, asteroides; no ar em 31/10 |
| `galaxia-posicoes-com-porque.md` | project | Galáxia sem posição sorteada: cada corpo no lugar de um dado real e com campo porque mostrado na tela; critério em frota/POSICOES.md |
| `galaxia-rastro-das-secoes.md` | memory | Galáxia mostra quem trabalha/trabalhou em cada seção pelos commits (metadata.rastro, timer de 5 min na VPS); Distilla = commit de chat em tela de front-end |
| `galaxia-spiders-aranhas.md` | memory | Aranhas do Spider na galáxia e no mapa: uma por caso aberto, fonte única features/spider/aranhas, desenho por programa e gesto no corpo (31/10) |
| `galaxia-viva-cinco-frentes.md` | memory | Galáxia viva (31/10): cinco chats — motor LOD, projetos dos planetas, agentes em ação, fábrica 4K, máquina viva na VPS; plano GVI |
| `geradores-em-tres-faixas.md` | memory | GPT para altíssimo nível, Antigravity para nível médio e peça em código, Grok para volume; os três ao mesmo tempo, sempre prompt-lens e ordem pensada |
| `google-drive-oauth-painel.md` | memory | Estado do OAuth do Google Drive do painel (projeto Google Cloud, conta, onde ficam as variáveis) e o cuidado com pastas de clientes no mesmo Drive |
| `gvi-fabrica-de-pecas.md` | memory | Fábrica de peças 4K da galáxia viva (31/10-1/11) — fabrica.py, fila pecas-gvi.json, 74 peças no bucket galaxia-lod, seções no terreno com dado real |
| `gvi-secao-abre-projeto.md` | memory | Seção do planeta abre o painel dela sem mexer na câmera; cartão de quem é (CartaoDoCorpo) substitui <title> na galáxia; no ar em 31/10 |
| `higienizacao-de-disco.md` | memory | Rotina de higienização de disco pedida pelo Gabriel (06/11): onde o peso se esconde e o que é seguro apagar |
| `imagens-do-gpt-sem-download.md` | memory | Como trazer imagens do ChatGPT e vídeos do Grok Imagine (navegador do app) para o projeto sem download nem confirmação, em resolução cheia |
| `iocus-admin-remodelagem.md` | memory | Remodelagem visual do Admin IOCUS pela frota da VPS — branch feat/admin-remodelagem com preview na Vercel, publicada em produção em 31/10 (PR #239, merge fbdb980) |
| `leia-mds-primeiro.md` | memory | Gabriel quer leitura de MDs gerais e CLAUDE.md antes de mexer no código dos repositórios |
| `metodo-eficiencia-e-spider.md` | memory | Método de eficiência (código antes de IA), MD fundacional processo/05, pré-checagem de rotinas, varredura de saúde e o Spider (candidato a Especialista); o que falta aplicar em produção |
| `nao-misturar-clientes-no-painel.md` | memory | Gabriel exige que o desenvolvimento do painel A2A não se misture com trabalho/infra de clientes; falar sem códigos internos |
| `nomes-de-agentes-com-logo.md` | memory | Na visualização de agentes, cada um aparece com a logo da ferramenta e o nome exato do chat ou da tarefa, nunca \"Agente GPT\" ou \"Claude Code ·\" |
| `nomes-por-metafora.md` | memory | Como o Gabriel gosta de nomear produtos e agentes — metáfora e correlação, nomes simples e reconhecíveis com cara de personagem |
| `oficina-gpt-na-vps.md` | memory | Oficina GPT homologada em 31/10 — ChatGPT web em Chrome persistente na VPS, agente gpt da fila (imagem, documento, edição, código), executor próprio |
| `painel-chat-de-controle.md` | memory | Painel A2A tem um chat de controle e três chats filhos conectados; ids, frentes e MD de controle no repo |
| `painel-clientes-crm-c2.md` | memory | Frente C2 do painel (Clientes: Carteira + CRM alimentados pelo Vega): concluída e no ar em 2026-10-28; melhorias seguem com o Antigravity |
| `painel-interno-seguranca-baixa.md` | memory | Painel A2A é só interno da Sintetica; segurança é prioridade baixa; criação de tabelas/colunas/buckets pode ser por código desde que rápida |
| `painel-plano-de-construcao.md` | memory | Plano de construção do painel A2A em ondas (A/B/C e avulsas B11–B12), contratos canônicos 01–11 em painel/contratos e decisões D1–D14 |
| `painel-usuarios-e-auditoria.md` | project | Usuários do painel A2A — gabriel é admin (só ele vê Auditoria); Bruno Sabino tem foco CRM e teto no Vega |
| `propostas-e-contratos.md` | memory | Método de propostas facilitadas e contratos da SINTETICA, modelos novos no Drive e gerador docx no repo (C4, 30/10/2026) |
| `receita-brasilapi-no-painel.md` | project | BrasilAPI (Receita por CNPJ, grátis) roda dentro de Clientes e CRM por código; agente recebe dado pronto; sem página nova |
| `regras-de-execucao-e-push.md` | memory | Regras de execução do Gabriel - subpastas, MD por pasta, env table viva, DNS intocável, push obrigatório de migration/env |
| `remodelagem-painel-em-andamento.md` | memory | Remodelagem visual do painel inteiro em andamento; o MD de retomada no repo diz o que está no ar e o que falta |
| `retorno-do-grupo-e-notificacoes.md` | project | 03/11 - Atlas atualiza os bots do grupo antigo (grok-1) em 05/11, pede webhooks e notifica urgente; seção /notificacoes no painel; achados do ensaio real |
| `sintetica-contexto-mapa.md` | memory | Onde estão o mapa da Sintetica, as respostas oficiais do Gabriel e o plano do painel A2A em C:\\dev\\Sintetica |
| `spider-gerenciado.md` | memory | Spider como agente gerenciado (03/11): Sonnet baixo + conselheiro Opus, roda sozinho o tempo inteiro acordado pelo /opt/spider, nunca subagente; tudo pelo Atlas |
| `spider-mapa-ao-vivo.md` | project | /spider tem mapa com zoom, clusters por empresa/projeto, todas as tarefas, aranhas reais e rádio; Gabriel mandou gerar tudo na própria sessão com os Workers do navegador |
| `spider-na-vps.md` | memory | Spider no ar na VPS (/opt/spider, versão única auditor + capacidade, 31/10); ciclo de 15 min na painel-api da VPS, o do Fly desligado (PAINEL_SPIDER=off) |
| `subagentes-sempre-perguntar.md` | memory | Regra do Gabriel - nunca usar subagentes sem perguntar; sem ordem expressa, presumir que não |
| `tablet-a9-sem-rom-custom.md` | memory | Galaxy Tab A9+ do Gabriel (SM-X210) está em One UI 8 binary C — bootloader não desbloqueia, ROM custom inviável |
| `universo-motor-e-rota.md` | memory | /universo no ar (31/10): galáxia e mapa do Spider em camadas, portais só com dado real, travessia por zoom; contrato em docs/integracoes/universo.md |
| `usuarios-do-painel-e-fotos.md` | memory | Usuários do painel (gabriel admin, Bruno Sabino operador com foco CRM e teto do Vega, Fernando operador sem limites), como criar usuário e onde fica a foto (coluna avatar) |
| `vega-edwin-gerenciados-no-painel.md` | memory | chat do painel com seletor Quem responde (Vega, VEGA gerenciado, Edwin gerenciado); no ar 02/11; ids do estado.json; painel-api da VPS estava velha |
| `vega-em-tudo-em-andamento.md` | memory | Execução em andamento (2026-10-28) para pôr o Vega e a identidade visual em todas as telas do painel; onde está o MD de retomada e a divisão com as outras sessões |
| `vega-modelos-e-cache.md` | memory | Desde 01/11: Vega, Edwin e leituras no Haiku em esforço mínimo; Distilla Sonnet ALTO; Spider Sonnet mínimo; Opus mínimo só consultar_opus; prompt do Vega < 100 mil tokens |
| `vercel-custo-de-builds.md` | memory | Uso da Vercel da Sintetica (Pro, ciclo 27/10-27/11): US$16,69 de US$20 em 01/11, 73%+ é minuto de build de pushes; previews de branch pulados desde o commit d28cbf22; como medir e o que sobra a decidir |
| `vercel-deploys-pela-api.md` | reference | Como ver deploys e logs de build da Vercel do painel (API com o token do projeto); build com ERRO trava a publicação de todos os chats e o site fica no deploy antigo |
| `videos-abertos-no-colab.md` | project | Hunyuan 1.5, LTX 2.5 e Mochi 1 testados na T4 do Colab (03/11/2026) como Workers de vídeo; Wan i2v segue o padrão; receita, números e armadilhas no repo |
| `visualizacoes-no-mobile.md` | memory | Auditoria das visualizações criativas no celular (30/10/2026); o que foi corrigido e como repetir; toda visualização nova tem de ser conferida em 375 e 768 |
| `whatsapp-comercial-c3.md` | project | WhatsApp dos sócios no painel (C3), no ar em 30/10/2026: importação por cliente/projeto, ingestão Periskope/Zombee pronta, métricas, Vega por voz |
