# API do Claude: como configurar e como o chat do painel vai usá-la

> Consolidado em 2026-10-28 a partir da referência oficial da API que o Claude Code carrega. Preços e modelos são os de **2026-10-06** (cache da referência): conferir no Console antes de decidir orçamento. Nenhuma chave é registrada aqui, nunca.

## 1. A ideia central
- A **assinatura** (Claude Max 5x, Claude Code, chat) e a **API** são coisas separadas. A assinatura cobre as ferramentas da Anthropic que você usa; a **API é cobrada à parte, por token**, e é o que um programa nosso (painel, Veluna, agentes) usa para chamar o Claude.
- O painel vai conversar com o Claude por **uma chave de API** guardada **só no servidor**. Quem abre o painel nunca vê essa chave.
- Uma chave por projeto (painel, Veluna, outros): permite revogar uma sem derrubar as outras e ver o gasto de cada uma.

## 2. Passo a passo (feito por você no navegador; eu não crio contas nem chaves)
1. Entrar no **Console de desenvolvedores da Anthropic** (plataforma da API; o endereço atual aparece ao fazer login) com a conta que será a dona da API. Decidir qual conta/organização: recomendo uma organização **da Sintetica**.
2. Em **cobrança**, adicionar cartão/créditos e **definir um limite mensal de gasto**.
3. Se houver **Workspaces**, criar um por projeto (ex.: "Painel A2A", depois "Veluna"), cada um com seu limite.
4. Criar a chave do projeto com nome claro (`painel-dev`, `painel-prod`). A chave só aparece uma vez: copiar direto para o destino do passo 5, **sem colar no chat**.
5. Guardar a chave:
   - **No computador (desenvolvimento):** variável de ambiente `ANTHROPIC_API_KEY` num arquivo ignorado pelo Git (`.env.local`).
   - **No Fly (produção):** `fly secrets set ANTHROPIC_API_KEY=...` no app do painel (comando que você roda; a chave não passa por mim).
6. Avisar apenas "chave criada e guardada". Eu testo uma chamada mínima sem ver a chave.

## 3. Regras de segurança da chave
- Só no backend. **Nunca** em variável `NEXT_PUBLIC_*`, nunca no navegador, nunca no Git, nunca em MD/log/chat.
- Rotacionar se vazar (criar outra, trocar no Fly, revogar a antiga).
- Limite de gasto no Console + alerta de uso no painel.

## 4. Modelos e custo (preço por 1 milhão de tokens; referência de 2026-10-06)
| Modelo | ID | Entrada | Saída | Quando usar |
|---|---|---|---|---|
| Claude Opus 5.5 | `claude-opus-5-5` | $4 | $20 | **Padrão sugerido** para o agente do painel (decide, chama funções, raciocina) |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2 | $10 | Tarefas rotineiras de volume médio |
| Claude Haiku 5.5 | `claude-haiku-5-5` | $0,10 | $0,50 | Triagem, classificação, resumos baratos |
| Claude Fable 5.1 | `claude-fable-5-1` | $10 | $50 | Só para problemas muito difíceis; exige retenção de dados de 30 dias |
- Leituras de **cache de prompt** custam muito menos (Opus 5.5: $0,20 por milhão). Como o painel reenvia o mesmo contexto (regras, instruções), **usar cache** reduz bastante o custo.
- Nível de **esforço** (`effort`): no Opus 5.5 o padrão é `medium`; a "reflexão" não pode ser desligada nesse modelo. Subir o esforço só onde medirmos ganho.
- Usar o ID exato do modelo, sem sufixo de data.

## 5. Como o chat do painel executa funções (tool use)
1. O usuário escreve no chat. O backend envia ao Claude a conversa **mais a lista de funções** que o painel permite (ex.: `listar_packets`, `criar_packet`, `ver_status_agentes`, `enviar_comando_agente`), cada uma com nome, descrição e formato dos argumentos.
2. O Claude responde com texto ou com um **pedido de função** (`tool_use`).
3. O backend **executa a função de verdade** (consulta o Supabase, grava um packet, chama outro agente) e devolve o resultado ao Claude (`tool_result`). Vários pedidos na mesma resposta devem ser executados e devolvidos juntos.
4. Repete até o Claude terminar (`end_turn`). A resposta vai ao navegador **em streaming**, para o texto aparecer enquanto é gerado.
- **Funções que alteram algo** (enviar comando a agente, apagar, publicar) devem pedir **confirmação humana** no painel antes de executar, como já fazemos nos outros sistemas ("a IA sugere, a pessoa confirma"). Funções só de leitura podem rodar direto.
- O modelo não pode ser **forçado** a chamar uma função específica nos modelos novos (a opção `tool_choice` forçada devolve erro): orientamos pelo texto da instrução e pela definição estrita (`strict`) dos argumentos.
- Registrar no painel, a cada chamada: modelo, tokens de entrada/saída/cache, custo estimado e funções executadas.

## 6. Decisão de arquitetura (para validar quando você explicar o painel)
**Não existe SDK oficial do Claude em Rust.** SDKs oficiais: Python, TypeScript, Java, Go, Ruby, C# e PHP. Como o painel é Next.js + backend em Rust, há três caminhos:
| Opção | Como | Prós | Contras |
|---|---|---|---|
| **A. Loop do agente no TypeScript** (servidor do Next.js) com o SDK oficial | O Next.js conversa com o Claude; as funções chamam o backend Rust por HTTP | SDK oficial, executor de funções pronto, streaming simples, menos código nosso | Dois serviços no caminho do agente; o Next.js precisa rodar em servidor (Fly) |
| **B. Tudo em Rust** com chamadas HTTP diretas | O backend Rust implementa o loop e o streaming | Um serviço só, regra e chaves no mesmo lugar | Escrever e manter a integração à mão (tipos, streaming, erros); sem SDK oficial |
| **C. Misto** | Rust guarda segredos, limites e auditoria; TypeScript só orquestra a conversa | Controle central no Rust | Mais peças |
Recomendação provisória: **A**, mantendo no **Rust** a regra de negócio, os segredos de integração, a fila de packets e a auditoria. Decidir junto com a descrição do painel.

## 7. Outras superfícies do Claude (para depois)
- **Managed Agents** (beta): a Anthropic roda o laço do agente e um ambiente isolado com ferramentas (arquivos, terminal, código); sessões e agentes ficam salvos. Candidato para agentes de execução longa, não para o chat simples do painel.
- **Claude Agent SDK**: o Claude Code como biblioteca (leitura/edição de arquivos, terminal, subagentes), hospedado por nós. Relevante se um dia o painel disparar "um Claude Code" em uma máquina nossa.
- **Batches** (metade do preço, assíncrono) para trabalho em volume que não precisa de resposta imediata.

## 8. Pendências
- Qual conta/organização será a dona do Console da API.
- Limite mensal inicial de gasto.
- Opção de arquitetura (A, B ou C).
- Quais funções o agente do painel poderá executar na primeira versão e quais exigem confirmação.

## 9. Estado configurado em 2026-10-28 (executado)
- **Feito:** workspace "Painel A2A" com limite mensal de **US$ 20**; chave `painel-dev` no workspace; chave guardada em `.env.local` (ignorado pelo Git); protótipo das três camadas em `api-claude/`, testado com a API real.
- **Decisão sobre "agente ou várias chaves":** **uma chave por ambiente (workspace), não por modelo.** A escolha do modelo é regra no código: Haiku 5.5 como batedor (resposta estruturada), Sonnet 5.5 como operário, Opus 5.5 como gerente. Todo o tráfego do painel usa um workspace só, porque o cache de prompt é por workspace. Agente gerenciado da Anthropic não é necessário agora.
- **Cache de prompt:** acertou 3 de 3 camadas (base de ~13,7 mil tokens lida a 10% do custo). Detalhes, custos e como rodar: `api-claude/README.md`. Registro de chaves e limites: `api-claude/REGISTRO_DE_CHAVES.md`.
- **Pendente:** chave `painel-prod` quando o app do Fly existir; troca/rotação da `painel-dev` (o valor foi colado no chat); funções do agente e confirmação humana; arquitetura A, B ou C.
