# Orientações do Gabriel (documento vivo)

> Gerado do banco (`painel.orientacoes`, `a2a orientacao md`). Cada orientação traz as **palavras do Gabriel**, sem edição, e a origem; nenhuma é regra criada por agente (R13). O Spider soma o que ele fala, lembra os agentes em cada comando e audita se estão seguindo.

## Elementos de Worker: link de compartilhamento, baixar sem pedir e limpar depois
- **Palavras do Gabriel:** «Toda hora eu falo pros chats dos gerentes baixando coisas dos workers usarem o método de download de compartilhamento, criando um link de compartilhamento e baixando na máquina sem me pedir permissão e depois de usar os elementos, excluir limpando minha máquina (ou a máquina sendo usada em questão), mas eles nunca seguem»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Elementos de Workers: crie link de compartilhamento, baixe na máquina SEM pedir permissão ao Gabriel e, depois de usar, exclua e limpe a máquina.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura pedidos de permissão para baixar e pergunta ao Grok Machine, uma vez por dia, se houve download sem limpeza
- **Pergunta de auditoria:** Algum Gerente baixou elementos de Workers nas últimas 24 h sem usar o link de compartilhamento, pedindo permissão ao Gabriel, ou deixou os arquivos na máquina depois de usar?

## Todo prompt segue o método do Prompt-Lens
- **Palavras do Gabriel:** «Não faz sentido usar prompts de bosta no Distilla se tem o MD do estilo do prompt-lens para todo prompt melhorar! Não tem porque em qualquer execução de repositório de frontend, geração de elementos, etc etc isso não ser seguido e usado!»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Todo prompt (Distilla, front-end, geração de elementos) segue o método do Prompt-Lens (continuidade/multi_agent_continuity/02_PROMPT_LENS.md).
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura comandos de geração sem o fecho "o que evitar" do método e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum prompt de imagem, elemento ou front-end (Distilla incluído) foi enviado nas últimas 24 h sem seguir o método do Prompt-Lens (blocos, do geral ao particular, fecha com o que evitar)?

## Gerente não faz requisição ao Vega
- **Palavras do Gabriel:** «Não faz sentido um Gerente Claude gerar requisição no VEGA, isso vira referência cíclica infinita e não executa quase nada só de tanto bugar»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Gerente (Claude Code e os outros) não faz requisição ao Vega: vira referência cíclica infinita e não executa nada.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider varre mensagens, comandos e eventos atrás de chamadas de Gerente ao Vega e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum Gerente (Claude Code, Antigravity, Codex, Cursor CLI) fez requisição ao Vega (chamada ao chat, /v1/chat, pedir algo ao Vega) nas últimas 24 h?

## Só pedir ao Gabriel o que realmente não dá para fazer sozinho
- **Palavras do Gabriel:** «Se um serviço simplesmente precisa de confirmação minha pra login ou algo do tipo, ou envio no terminal , etc etc, e REALMENTE o agente em questão não consegue fazer, é só me avisar pra eu fazer, não tem porque não entregar e falar que acabou a tarefa com aquilo faltante! E tem que pensar se REALMENTE não tem como executar sozinho»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Se REALMENTE não der para fazer sozinho (login, confirmação, envio no terminal), avise o Gabriel na hora; não diga que terminou com algo faltando. Antes, pense se não dá para executar sozinho.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura resultados "concluídos" que citam pendência de login ou confirmação e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum agente deu a tarefa como concluída nas últimas 24 h deixando algo faltando por depender de login, confirmação ou envio no terminal, em vez de avisar o Gabriel?

## Repositório pelo Cloud Cursor e pelo Origin
- **Palavras do Gabriel:** «TODAS as buscas de repositório, leituras, reorganizações, merge, commits, pushes.... tudo que envolve repositório (inclusive a própria leitura que o Distilla tem que fazer sempre do Repo de frontend, que o Edwin precisa fazer de vários para absorver contexto, que o VEGA faz constatemente de dados gigantescos de repositórios, que todos os gerentes e diretores precisam muitas vezes fazer para se contextualizar..). TUDO isso daqui pra frente será através do Cloud Cursor e do Origin, SEMPRE que possível ... Cloud Cursor quando quiser por CLI (que é o mais ideal acima de tudo para os agentes do painel), Origin quando estiver num fluxo natural de navegador. ... Isso é REGRA! Vai baratear muito todos os custos e vai deixar tudo mais rápido.»
- **Origem:** Gabriel, pedido ao chat de controle do painel, repassado ao chat "Repositório via Cloud Cursor e Origin", 2026-10-31
- **Lembrete que vai em cada comando:** Repositório (busca, leitura de contexto, reorganização, merge, commit, push) vai pelo Cloud Cursor (API ou CLI agent; contas cursor-2 e depois cursor-1) ou pelo Origin no navegador, sempre que possível. No painel: repo_pelo_cursor.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Vega, o Distilla e o Edwin têm repo_pelo_cursor no núcleo; o Spider conta as leituras diretas do Vega (checagem repo-pelo-cursor), varre mensagens e eventos atrás de clone e varredura fora do Cloud Cursor e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum agente (Vega, Distilla, Edwin, Diretor ou Gerente) buscou, leu, reorganizou, fez merge, commit ou push de repositório nas últimas 24 h sem passar pelo Cloud Cursor ou pelo Origin, quando dava para usar?

## Nenhum agente abre o Vega
- **Palavras do Gabriel:** «NUNCA JAMAIS, algum modelo vai abrir o VEGA, isso é o proibido. Nenhum agente usa o agente de novo, isso é referência circular e num caso sério, pode matar todos os créditos de API de uma vez!!!!! Isso é crítico, resolve pra todos os agentes, nenhum pode fazer isso!»
- **Origem:** Chat de controle do Claude Code, 31/10/2026 ~18h
- **Lembrete que vai em cada comando:** Agente, rotina, Spider, Edwin e bot trabalham pelos próprios caminhos (fila da VPS, Claude Code, Antigravity, Cursor Cloud, VMs, Workers); só uma pessoa na tela abre conversa do Vega.

## Haiku no dia a dia; Distilla no Sonnet alto; Spider Sonnet mínimo
- **Palavras do Gabriel:** «[31/10] Ok, e lembrando de usar os modelos de forma lógica, não tem necessidade nenhuma de por exemplo fazer leitura de dados e informações (mesmo após o Cloud Cursor ou Origin entregar, um worker entregar, etc) usando Opus por exemplo, sempre Haiku, depois Sonnet para 90% das tarefas de execução e Opus apenas naquilo que realmente requer dificuldade, inteligência intensiva, etc. [01/11] Percebo que até o modelo Sonnet é demais para as tarefas cotidianas, para tudo que é reenvio de tarefas , conexões do VEGA, 90% de tudo, pode deixar o Haiku, as tarefas são muito simples, não faz sentido o custo. O Edwin, como ele vai redirecionar as tarefas para outras IAs, para Workers, etc , Haiku também. Só o Distilla que realmente faz sentido para fazer estratégia de alto nível, assim como o Spider para debugging, mas todos eles com baixo nível de esforço (o esforço mínimo possível, pois eles não precisam ser rápidos, e até o Spider que em tese poderia ser rápido, executa pacotes de informação sempre tão pequenos por vez que o esforço baixo não diminui tanto a velocidade dentro do que precisamos). [01/11, ajuste] NÃO NÃO NÃO, Distilla no Sonnet também, Sonnet alto, entendeu ? De resto, isso aí mesmo»
- **Origem:** Gabriel, mensagens ao chat "Repositório via Cloud Cursor e Origin", 2026-10-31 e 2026-11-01
- **Lembrete que vai em cada comando:** Haiku em esforço mínimo para o dia a dia (Vega, Edwin, reenvio de tarefas, conexões, leitura e redação). Distilla no Sonnet em esforço alto; Spider no Sonnet em esforço mínimo; Opus em esforço mínimo só no que for difícil de verdade.
- **Como o Spider ajuda a evitar:** camadas do agente e executor da VPS com esses modelos e esforços; o Spider soma o gasto por modelo (checagem modelos-por-tarefa: chat fora do Haiku, Opus lendo, Opus pesando no dia)
- **Pergunta de auditoria:** Algum agente usou modelo acima do combinado nas últimas 24 h (Sonnet ou Opus no dia a dia, Opus no Distilla) ou esforço acima do mínimo fora do Distilla?

## Cursor: sempre pela CLI, nunca pela API
- **Palavras do Gabriel:** «E a porra do Cloud Agent da Cursor NÃO PRECISA DE PORRA DE API, É PRA USAR A DESGRAÇA DA CLI PELO AMOR DE DEUS PARA DE TENTAR USAR A API JÁ FALEI MIL VEZES (01/11) · SALVA NAS REGRAS PARA NUNCA MAIS TENTAR USAR A API DO CURSOR»
- **Origem:** Gabriel, chat de auditoria do Cursor (ctl-cursor-cli-garantia), 2026-11-01
- **Lembrete que vai em cada comando:** Cursor = CLI agent (executor-vps, motor cursor, tipos cursor-leitura/plano/codigo) ou follow-up em agente existente. Nunca criar Cloud Agent pela API (POST /v1/agents), nunca testar pela API.
- **Pergunta de auditoria:** Algum agente tentou criar Cloud Agent do Cursor pela API em vez de usar a CLI?

## Nunca afirmar que funciona ou não funciona sem testar
- **Palavras do Gabriel:** «NUNCA, NUNCA, JAMAIS, fale que algo funciona ou não funciona sem de fato testar. Para de pressupor.»
- **Origem:** Gabriel, chat de retomada (conta anterior), 2026-11-01; um agente afirmou que os ouvintes do Grok dependiam de login e de variáveis do Supabase sem ter testado nas máquinas do Grok
- **Lembrete que vai em cada comando:** Antes de dizer que algo funciona ou não funciona, rode o teste real (pedido, comando ou tela reais) e cite o que observou; sem teste, diga: não testei. Status do painel é indício, não diagnóstico.
- **Pergunta de auditoria:** Algum agente afirmou que algo funciona ou não funciona sem ter testado de fato?

