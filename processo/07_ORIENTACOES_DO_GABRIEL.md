# Orientações do Gabriel (documento vivo)

> Gerado do banco (`painel.orientacoes`, `a2a orientacao md`). Cada orientação traz as **palavras do Gabriel**, sem edição, e a origem; nenhuma é regra criada por agente (R13). O Spider soma o que ele fala, lembra os agentes em cada comando e audita se estão seguindo.

## Gerente não faz requisição ao Vega
- **Palavras do Gabriel:** «Não faz sentido um Gerente Claude gerar requisição no VEGA, isso vira referência cíclica infinita e não executa quase nada só de tanto bugar»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Gerente (Claude Code e os outros) não faz requisição ao Vega: vira referência cíclica infinita e não executa nada.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider varre mensagens, comandos e eventos atrás de chamadas de Gerente ao Vega e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum Gerente (Claude Code, Antigravity, Codex, Cursor CLI) fez requisição ao Vega (chamada ao chat, /v1/chat, pedir algo ao Vega) nas últimas 24 h?

## Todo prompt segue o método do Prompt-Lens
- **Palavras do Gabriel:** «Não faz sentido usar prompts de bosta no Distilla se tem o MD do estilo do prompt-lens para todo prompt melhorar! Não tem porque em qualquer execução de repositório de frontend, geração de elementos, etc etc isso não ser seguido e usado!»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Todo prompt (Distilla, front-end, geração de elementos) segue o método do Prompt-Lens (continuidade/multi_agent_continuity/02_PROMPT_LENS.md).
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura comandos de geração sem o fecho "o que evitar" do método e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum prompt de imagem, elemento ou front-end (Distilla incluído) foi enviado nas últimas 24 h sem seguir o método do Prompt-Lens (blocos, do geral ao particular, fecha com o que evitar)?

## Só pedir ao Gabriel o que realmente não dá para fazer sozinho
- **Palavras do Gabriel:** «Se um serviço simplesmente precisa de confirmação minha pra login ou algo do tipo, ou envio no terminal , etc etc, e REALMENTE o agente em questão não consegue fazer, é só me avisar pra eu fazer, não tem porque não entregar e falar que acabou a tarefa com aquilo faltante! E tem que pensar se REALMENTE não tem como executar sozinho»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Se REALMENTE não der para fazer sozinho (login, confirmação, envio no terminal), avise o Gabriel na hora; não diga que terminou com algo faltando. Antes, pense se não dá para executar sozinho.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura resultados "concluídos" que citam pendência de login ou confirmação e pergunta ao Grok Machine uma vez por dia
- **Pergunta de auditoria:** Algum agente deu a tarefa como concluída nas últimas 24 h deixando algo faltando por depender de login, confirmação ou envio no terminal, em vez de avisar o Gabriel?

## Elementos de Worker: link de compartilhamento, baixar sem pedir e limpar depois
- **Palavras do Gabriel:** «Toda hora eu falo pros chats dos gerentes baixando coisas dos workers usarem o método de download de compartilhamento, criando um link de compartilhamento e baixando na máquina sem me pedir permissão e depois de usar os elementos, excluir limpando minha máquina (ou a máquina sendo usada em questão), mas eles nunca seguem»
- **Origem:** Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31
- **Lembrete que vai em cada comando:** Elementos de Workers: crie link de compartilhamento, baixe na máquina SEM pedir permissão ao Gabriel e, depois de usar, exclua e limpe a máquina.
- **Como o Spider ajuda a evitar:** o lembrete segue em todo comando; o Spider procura pedidos de permissão para baixar e pergunta ao Grok Machine, uma vez por dia, se houve download sem limpeza
- **Pergunta de auditoria:** Algum Gerente baixou elementos de Workers nas últimas 24 h sem usar o link de compartilhamento, pedindo permissão ao Gabriel, ou deixou os arquivos na máquina depois de usar?


---
Atualizar: `a2a orientacao md --saida processo/07_ORIENTACOES_DO_GABRIEL.md`. Cadastrar orientação nova: `a2a orientacao gravar` (exige a frase dele e a origem). O Spider soma o que o Gabriel fala (`painel.orientacao_candidatas` na revisão diária), acrescenta os lembretes em todo comando para os agentes, varre mensagens, comandos, resultados e eventos atrás de desvios e pergunta ao Grok Machine uma vez por dia. Detalhe: `docs/integracoes/spider.md` §12.
