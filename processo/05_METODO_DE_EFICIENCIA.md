# Método de eficiência — código antes de IA

```
Projeto:     Sintetica (estrutura multi-agêntica / A2A)
Família:     Execução (fundacional; cresce a cada rodada)
Origem:      pedido do Gabriel Silva, 2026-10-30; check-up medido em docs/diario/execucoes/MET-metodo-eficiencia--MD_EXECUCAO.md
Companheiros: 01 regras (R1–R12) · 02 efficiency (E1–E12) · 03 branches (B1–B6) · 04 rituais de sessão
```

> **Princípio:** IA só onde código não resolve. Antes de abrir uma conversa, rodar um script, uma consulta ao banco ou um programa instalado **sempre custa menos, é mais rápido e dá o mesmo resultado a cada vez**. A IA é para decidir, redigir, pesquisar e consertar o que não tem regra.
> Este MD junta o que antes estava espalhado (cache, delegação, rotinas, memória, cofre, higiene). Ele **cresce**: cada rodada de melhoria entra no registro da seção 12, com número medido antes e depois.
> **Origem (R13):** pedido do Gabriel de 2026-10-30 ("mais ainda no fluxo", MD fundacional de todos os métodos de otimização, check-up de cada ponto e novas regras e eficiências). São métodos de custo, velocidade e continuidade: **nenhum limita o uso nem pede OK** (R10, R13), e o que não tiver ganho medido sai. Os números vêm de consultas ao banco de produção em 30/10 (detalhe em `MET-metodo-eficiencia--MD_EXECUCAO.md`).

## 1. Escada de decisão (de cima para baixo; pare no primeiro degrau que resolve)
| # | Degrau | Use quando | Custo | Exemplo |
|---|---|---|---|---|
| 1 | **Consulta ao banco** (função SQL, índice, `a2a`) | a resposta já está em tabela | ~0 | `a2a acesso ler`, `drive_mudancas`, `eficiencia_relatorio`, `a2a manual` |
| 2 | **Script ou programa salvo** (`scripts/`, `infra/`, exe nas máquinas, cron) | regra fixa, repetível, sem julgamento | ~0 | `varredura-de-saude.mjs`, `registrar_sessoes.py`, `gerar-indice.mjs`, sensor do Drive |
| 3 | **Worker gratuito** (DeepSeek e, homologados, Kimi, Qwen, GLM) | texto, pesquisa, resumo, JSON, código simples | cota grátis | pela frota, via Diretor |
| 4 | **Haiku** (`delegar_redacao`, `ler_por_delegacao`) | ler muito contexto ou redigir documento | centavos | proposta, e-mail, leitura de pasta |
| 5 | **Sonnet** | decidir, conversar, planejar, delegar | US$ 0,044 por chamada com cache quente | o chat do Vega |
| 6 | **Opus** (`consultar_opus`) | plano realmente complexo, arquitetura | caro: 89% do gasto de 28 a 30/10 | estratégia, decisão grande |
| 7 | **Diretor / Gerente / Indústria** | trabalho longo de repositório, GPU, imagem | cota da conta/plano | tabela de frentes (seção 6) |
Regra de bolso: se um degrau acima do atual **conseguiria**, desça só quando ele falhar, e **registre o candidato** (seção 11) para virar código.

## 2. Cache e custo (regras medidas, 28 a 30/10)
Medido em `llm_usage`: **US$ 46,07 em 3 dias; 66% (US$ 30,58) em 28 chamadas frias** que regravaram a BASE inteira (~214 mil tokens). Conversa nova com a BASE no cache: **US$ 0,044**; fria: US$ 0,84 (Sonnet) a US$ 1,50 (Opus).
- **C1.** A BASE é congelada e versionada (`services/agente/base/`). Muda **em lote e de propósito**: `npm run cache:atualizar -w @sintetica/agente` e commit. Cada mudança custa uma regravação por modelo na conversa seguinte.
- **C2.** A lista de ferramentas é fixa e só cresce no fim do catálogo, uma vez (trocar a lista regrava tudo). Mudar o `effort` não invalida o cache.
- **C3.** O que varia fica **depois** do ponto de cache (mensagem), nunca no `system`. Persona nova não vira papel novo: vira texto de mensagem.
- **C4.** Pedidos que começam juntos (rotinas no mesmo horário, blocos aprovados do Edwin) **disparam o primeiro, esperam ele responder (~15 s) e só então os outros**: com cache frio, N disparos simultâneos pagam N regravações.
- **C5.** Cache de 1 h com renovador (a cada 50 min, janela de 6 h sem uso). Conversa depois de mais de 6 h parada começa fria: **junte pedidos** em vez de abrir conversas soltas.
- **C6.** Só entra na BASE o que o Vega usa em **toda** conversa. O resto é consulta: `painel.memoria` (3.889 pedaços), ferramentas do repositório, `ver_manual_de_bordo`. A BASE cresceu de 33 mil para 214 mil tokens em 2 dias: cada 1.000 tokens novos custam ~US$ 0,004 por regravação e ~US$ 0,0003 por chamada. **Meça antes e depois** (`npm run base:contar`).
- **C7.** `ENV_E_CHAVES.md` (22,7 mil caracteres) e outros índices grandes são candidatos a sair da BASE e virar consulta (proposta, seção 11).
- **C8.** Teste de cache: duas conversas seguidas; a 2ª deve ler ~210 mil do cache e gravar menos de 1.000. `cache_read = 0` com `cache_write` alto = algo antes do system mudou (ferramentas, modelo ou BASE).

## 3. Dados e índices
- **D1.** Dado consultado mais de duas vezes vira **tabela com índice** no Supabase, não MD relido nem listagem repetida no Drive. Hoje: `memoria` (busca por palavra + vetor), `manual_de_bordo`, `acessos`, `drive_arquivos` (índice do Drive por cliente), `saude_checks` (resultados de varredura).
- **D2.** Arquivo grande, vídeo e imagem: Drive; no banco só o id e os metadados. Arquivo pequeno de agente: bucket.
- **D3.** Resultado de script vai para **tabela** (e não só para log): quem vem depois consulta em vez de refazer.
- **D4.** Embeddings são do Gemini grátis e incrementais (`npm run memoria:indexar`); falta fechar a cobertura (1.859 de 3.889 pedaços, 48% em 30/10) e agendar.
- **D5.** Leitura de Drive: o sensor da painel-api atualiza o índice de graça; a IA lê só o arquivo que o índice mostra novo (`drive_mudancas`).

## 4. Rotinas: pré-checagem por código
- **P1.** Toda rotina que a IA repete tem **pré-checagem**: um sensor (código) e uma decisão em SQL (`painel.rotina_precheck`). Sem o que fazer, **a conversa nem abre**; o motivo fica em `vega_routines.ultimo_precheck`. Piso de dias (`forcar_a_cada_dias`) garante que a rotina nunca fica parada; "rodar agora" ignora a pré-checagem.
- **P2.** Rotina cara sem pré-checagem é dívida. Medido: `clientes-diario` custou US$ 2,56 (29/10) e US$ 3,68 (30/10) por execução; `crm-follow-up`, com os passos 1 e 2 em SQL, não precisa de IA quando a esteira está em dia.
- **P3.** Rotinas e rádio já usam Workers e Diretores gratuitos quando podem: o rádio (184 falas em 17 h) é do VEGA Chat (Grok), sem custo de API Claude.

## 5. Máquinas, programas e cron
- **M1.** O que roda sem decisão roda **sem IA e sem Diretor**: cron na máquina do Grok (Debian) ou tarefa agendada: varredura de saúde a cada 15 min, relatório de custo diário, `memoria:indexar` e `cache:atualizar` quando a BASE muda (comandos em `scripts/eficiencia/README.md`).
- **M2.** Programa que o Grok Bot usa mais de uma vez vira script versionado em `scripts/` ou comando do `a2a`, não instrução de MD para a IA repetir.
- **M3.** Estado preso se conserta **por código** (agente em `busy` sem sinal, rotina travada, execução aberta); só o que pede decisão vira conversa (função `saude_consertar`, Spider).

## 6. Delegação por camada (Centro de Comando)
Sol (Vega) → Diretores (Grok Bots) → Gerentes (Claude Code, Antigravity, Codex, Cursor CLI), Indústrias (VMs: Cursor Cloud, Colab, máquina do Grok), Workers (chats de navegador) e Especialistas (Distilla, Veluna, Zombee, Prompt-Lens, **Spider**). Quem faz o quê, quanto custa e como chamar: `docs/integracoes/manual-de-bordo.md` (e `painel.manual_de_bordo`).
- **L1.** O Sol decide e delega; **não executa trabalho longo**. Diretor orquestra, não coda pesado. Gerente toca código numa worktree. Worker faz tarefa curta e grátis.
- **L2.** Pedido a Diretor leva **~22 min em média** (1.343 s, 86 concluídos): o canal é assíncrono. Por isso: **disparar tudo de uma vez**, em paralelo, e não em fila.
- **L3.** Tabela de frentes antes de abrir (frente, branch, agente, conta, pastas), no máximo de segmentação. Uma conta aceita muitas sessões; conta "em uso" nunca bloqueia. Troca só com limite atingido.
- **L4.** Várias ferramentas ao mesmo tempo, cada uma na sua cota: Claude Code (arquitetura), Cursor Cloud (módulos), DeepSeek (texto), Gemini/ChatGPT/Grok (peças), Gemini Pro (upscaling), Codex (transformação), Colab (GPU). Antes de prometer prazo: `a2a metricas --dias 14`.
- **L5.** Meça a delegação: grave a ferramenta do Worker (`agents.provider`) e `tool_names` do Vega; a proporção Worker grátis × Claude só existe se for medida (hoje não existe: 22% das mensagens de agentes citam DeepSeek).
- **L6. Terceirize com a frota, sempre.** *Origem (R13): pedido do Gabriel, 2026-10-30: "Por que caralhos iria gastar 3 dólares só pra isso ??? Tem que terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre".* Trabalho de redigir, montar, pesquisar, resumir, transcrever, gerar peça ou código simples **vai para a frota (Task Giver → Diretor → Workers gratuitos, Gerentes e Indústrias na cota da assinatura)**, e o painel retoma por código (agendador, RPC). A conversa do Vega (US$ 2 a 3 cada) fica para decidir, conversar e delegar. Antes de montar qualquer fluxo novo que usaria o Vega ou a API do Claude para produzir conteúdo, desenhe-o como **pedido à frota + entrega por `a2a`/RPC + passo por código**; o modelo de referência é o Edwin (`docs/integracoes/edwin.md`) e a proposta do CRM (`docs/comercial/propostas-e-contratos.md`, seção 3c).
- **L7. Teste sem modelo.** Teste no ar de fluxo com IA roda por script que troca o modelo pelo conteúdo pronto (`docs/comercial/modelos/ferramentas/teste_no_ar.py`, `scripts/painel/`), e cria e apaga os próprios dados. A geração real vai pela frota, não pelo Vega.

## 7. Paralelismo
Máximo de segmentação (E9, Manual de Bordo §3): uma frente = uma branch = um agente = um conjunto de pastas; Indústrias para trabalho longo (não ocupam a máquina do Grok); merge por agente separado (B1). O único limite é conflito de pasta.

## 8. Credenciais e continuidade
- **K1.** Todo login, senha, 2FA e tutorial no **cofre** (`painel.acessos`, `a2a acesso`); bot lê o cofre **antes** de pedir ao Gabriel; acesso novo entra na hora com tutorial. Valor de segredo nunca em MD nem no Git (R5): só rótulo e nome de variável. Medido: 22 acessos, 8 com senha no Vault, 0 em texto, 0 padrões de chave no Git.
- **K2.** Troca de conta só com **limite atingido** (`rodizio_contas`): salvar snapshot, trocar, retomar pelo MD de execução.
- **K3.** Continuidade: MD de execução com bloco RETOMADA (E4), `docs/memorias/` ao fim de cada execução (R11) e `a2a continuidade enviar` (`continuity_docs`; hoje só 4 documentos contra 31 memórias: usar mais).
- **K4.** Sessão nova lê, nesta ordem: CLAUDE.md, índice de `processo/`, ritual, o artigo da tarefa, MD de execução; **só depois** o repositório (E11).

## 9. Limpeza e higiene
- **H1.** Depois de merge e testes: listar worktrees e branches limpas e sem commit à frente da main, **propor a limpeza e perguntar antes de apagar** (04 §5). Logs e MDs de execução vão para a main antes (B6).
- **H2.** Antes de qualquer deploy no Fly: `git fetch origin` e `git merge origin/main` imediatamente antes (o deploy v39 tirou o Manual de Bordo do ar por sair de árvore velha; decisão do Gabriel). Medido em 30/10: o checkout principal `C:\dev\Sintetica` estava 288 commits atrás da origin/main e com 6 arquivos modificados.
- **H3.** Estado vivo preso (agentes `busy`, rotinas `running`, execuções abertas) é limpo pela varredura, não por conversa.

## 10. Como medir (sem IA)
| O quê | Como |
|---|---|
| Custo e cache por dia, conversa fria, tipo de conversa | `node scripts/eficiencia/relatorio-de-custo.mjs --dias 7` (SQL `painel.eficiencia_relatorio`) |
| Saúde de comandos, agentes, rotinas, cache, custo | `node scripts/eficiencia/varredura-de-saude.mjs [--consertar]` (SQL `painel.saude_varredura`) |
| Tamanho da BASE em tokens | `npm run base:contar -w @sintetica/agente -- --env <arquivo>` |
| Velocidade por ferramenta | `a2a metricas --dias 14` |
| Mudança no Drive de um cliente | `painel.drive_mudancas` |
| O que cada chamada do Vega usou | `llm_usage.tool_names` (grava desde a versão com MET) |

## 11. Candidatos (a IA faz hoje; poderia ser código ou consulta) — a lista cresce
| Candidato | Hoje | Proposta |
|---|---|---|
| Fontes e repositórios na rotina `clientes-diario` | IA relê site e commits todo dia | sensor de hash de página e de commit (só o Drive tem sensor; piso de 3 dias cobre o resto) |
| `ENV_E_CHAVES.md` na BASE (22,7 mil caracteres) | lido do cache em toda chamada | consulta (`a2a`/ferramenta), fora da BASE |
| Cobertura de embeddings | 48% | `memoria:indexar` agendado |
| Contagem de tarefas por Worker | não existe | evento por tarefa de Worker com a ferramenta |
| Resumo do rádio, do custo e da saúde no topo da galáxia | só por tela | leitura direta das tabelas, sem Vega |

## 12. Registro de melhorias (uma linha por rodada; sempre com número)
| Data | Melhoria | Antes | Depois |
|---|---|---|---|
| 2026-10-30 | BASE congelada e versionada; lista de ferramentas fixa (rodada anterior) | conversa nova US$ 1,55 | US$ 0,044 com cache quente |
| 2026-10-30 | Sonnet 5.5 no chat, Opus só no complexo (rodada anterior) | Opus = 89% do gasto | a medir em 7 dias |
| 2026-10-30 | **L6 e L7 (C4):** proposta do CRM pela frota (Task Giver → DeepSeek → `a2a proposta entregar`; o painel monta o .docx por código) e teste no ar sem modelo | gerar uma proposta = conversa do Vega de US$ 2 a 3 (medido: 9 a 11 rodadas a US$ 0,28 a 0,38) | geração na cota do Grok, sem crédito de API; montagem do .docx e Drive por código (US$ 0) |
| 2026-10-30 | **MET:** check-up medido, índice do Drive, pré-checagem de rotinas, relatório e varredura sem IA, `tool_names` | rotinas de US$ 2,56–3,68 por dia, sem relatório, sem varredura | rotina sem mudança = US$ 0; relatório e varredura em segundos (a medir em produção depois da migration e do deploy) |
