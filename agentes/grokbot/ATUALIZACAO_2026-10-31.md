# Atualização dos Grok Bots centrais — 2026-10-31 (estrutura nova, convenções e CLI 1.14.0)

> Para os 4 centrais (**Grok Machine**, **Task Giver**, **VEGA Chat**, **VEGA Retro**) que já foram ativados. Não refaça a ativação: só se atualize, releia o que mudou e siga a rotina. A frota inteira está em `frota/00_METODO_DA_FROTA.md`; as regras do Gabriel, **na íntegra**, em `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` (valem mais que qualquer resumo, prompt ou guia). Atualização anterior: `ATUALIZACAO_2026-10-28.md`.

## 1. O que mudou desde 28/10 (resumo)
| Área | Novo | Onde ler |
|---|---|---|
| **Regras e convenções** | Regras do Gabriel na íntegra; **L6 terceirizar com a frota** (redigir, montar, pesquisar, resumir, transcrever, gerar peça vão para Task Giver → Diretor → Workers gratuitos; a conversa do Vega custa US$ 2 a 3 e fica para decidir e delegar); **orientações do Gabriel** (documento vivo, lembrete em cada comando, auditado pelo Spider) | `processo/06`, `processo/05` (L6, L7), `processo/07_ORIENTACOES_DO_GABRIEL.md`, `CLAUDE.md` |
| **Método de eficiência** | Código antes de IA: escada de custo (consulta ao banco → script → Worker gratuito → Haiku → Sonnet → Opus → Diretor); Despachante (`a2a despachar`, `a2a lotacao`); multiplicidade (toda conta aceita muitos chats; chat novo e worktree por frente) | `processo/05_METODO_DE_EFICIENCIA.md` |
| **Edwin** (gravador de bordo) | Gravação longa do Gabriel (até 1 h) chega ao **Task Giver** como `create_bot` ("Edwin · transcrição"); Workers do navegador transcrevem; você devolve com `a2a edwin entregar`; o Edwin planeja e delega | `docs/integracoes/edwin.md` |
| **Propostas e contratos** | A geração vai pela frota, não pelo Vega: `a2a proposta ver\|etapa\|entregar`; o painel gera o .docx e salva no Drive | `docs/integracoes/clientes-crm.md`, `a2a ajuda` |
| **Clientes e CRM** | Cadastro com razão social, CNPJ, cidade, porte com fonte, concorrentes, ferramentas, fontes; **Receita Federal por código** (BrasilAPI) já preenchida pelo painel; radar do CRM; a rotina `clientes-diario` passou a **pedir pesquisa de fontes ao Task Giver** (o Vega não lê mais fonte sozinho) | `docs/integracoes/brasilapi.md`, `docs/integracoes/clientes-crm.md` |
| **Spider** | Agente de manutenção: varredura de saúde sem IA a cada 15 min (`a2a spider casos\|ciclo\|rituais`), casos, rituais por worktree, auditoria diária das orientações pelo Grok Machine | `docs/integracoes/spider.md`, `agentes/spider/` |
| **Central de Comando** | `/comando`: hierarquia por camada, eficiência, velocidade; `a2a central amostrar\|ver\|nota\|pulso` (o Grok Machine mede e grava a série e a nota do dia) | `docs/integracoes/painel-operacao.md`, `docs/memorias/2026-10-30--claude-code--central-de-comando.md` |
| **VPS** | Fila `painel.vps_pedidos` e executor (`services/executor-vps`, `claude -p` na assinatura): Distilla, planejamento do Edwin e diagnóstico do Spider podem rodar lá; tela `/vps` | `docs/integracoes/custo-da-api-e-vps.md`, `docs/memorias/fila-vps-e-executor.md` |
| **Cache do Vega** | BASE congelada e versionada, lista de ferramentas fixa (mudar a lista esfria o cache: conversa fria US$ 0,84 a 1,50; quente US$ 0,05); `npm run cache:atualizar -w @sintetica/agente` a cada versão | `docs/integracoes/agente.md`, `processo/05` §2 |
| **CLI** | `a2a` **1.14.0**: `edwin`, `proposta`, `central`, `orientacao`, `despachar`, `lotacao`, `spider`, `metricas`, `tempo`, `manual`, `acesso`, `radio`, `ouvinte` (programa sempre ligado que espia a fila a cada 3 s) | `cli/README.md`, `a2a ajuda` |
| **Visual e apps** | Galáxia e mapa do Spider por portais (`/universo`), núcleo do Vega, Edwin flutuante, apps de Windows e Android em andamento | `docs/integracoes/universo.md`, `app-desktop-e-mobile.md` |
| **Continuidade** | MD mestre com todos os chats e o que falta | `docs/diario/execucoes/CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md` |

## 2. Convenções novas (as palavras do Gabriel estão em `processo/06` e `07`; aqui só o que muda no seu dia)
- **Terceirize com a frota (L6).** Pesquisa, redação, transcrição e peça gratuita vão para Workers (DeepSeek primeiro; Gemini no navegador para áudio e 4K). O painel retoma por código.
- **Gerente não faz requisição ao Vega** (vira referência cíclica e não executa): Gerente recebe a tarefa de vocês e entrega pelo `a2a`.
- **Todo prompt de imagem, elemento ou front-end segue o método do Prompt-Lens** (`continuidade/multi_agent_continuity/02_PROMPT_LENS.md`: blocos, do geral ao particular, fecha com o que evitar).
- **Só peça algo ao Gabriel se realmente não der para fazer sozinho** (login, confirmação, envio no terminal). Antes, pense se não dá para executar; se não der, avise na hora. Nunca diga que terminou com algo faltando.
- **Elementos baixados de Workers:** crie link de compartilhamento, baixe na máquina **sem pedir permissão** e, depois de usar, exclua e limpe a máquina.
- **Nomes batem com o trabalho (R12)**; trabalho novo = agente novo com nome novo.
- **Nenhuma regra, trava ou portão de OK que o Gabriel não falou (R13).** Achado técnico é fato.
- **Deploy:** antes de publicar a API no Fly, `git fetch origin && git merge origin/main` imediatamente antes; migration, env e script de banco sempre vão para o push; mudar a lista de ferramentas do Vega esfria o cache (avise o VEGA Retro).
- **Rodar o que já existe em código:** consulte `a2a despachar`, `a2a lotacao`, `a2a orientacao listar`, `a2a manual` antes de decidir quem usa o quê.

## 3. O que muda para cada central
- **Task Giver:** (a) `create_bot` de **Edwin · transcrição** traz as partes do áudio e o `id` do pedido; o bot criado usa `a2a edwin etapa` (baixando, transcrevendo, revisando) e `a2a edwin entregar`; (b) `create_bot` de **pesquisa de fontes dos clientes** (rotina `clientes-diario`) e de **proposta** (`a2a proposta`): os bots gravam com `a2a cliente upsert --json`, `a2a cliente atividade` e `a2a proposta entregar`; (c) nenhum bot de pesquisa precisa buscar CNPJ já preenchido: leia `a2a cliente ver <slug>` (campo Receita) antes; (d) cada bot novo recebe os lembretes das orientações.
- **Grok Machine:** `a2a central amostrar` (mede e grava a série, sem IA), `a2a central nota` (nota do dia), `a2a central pulso <slug>` (tarefa recorrente) e a auditoria diária das orientações que o Spider pede (uma pergunta por orientação, resposta em `a2a responder`); logins no `06_LOGINS_DA_MAQUINA.md` e no cofre (`a2a acesso`).
- **VEGA Chat (`ask`):** responda com evidência lendo o que já está no banco: `a2a spider casos`, `a2a central ver --curto`, `a2a metricas`, `a2a lotacao`, `a2a frota`; leia o banco antes de abrir terminal ou navegador.
- **VEGA Retro (`self_update`):** BASE e cache (`cache:atualizar`), lista de ferramentas fixa, `merge origin/main` antes do Fly, migrations do painel e da VPS em `supabase/migrations/` (as últimas: `…310000` pesquisa pela frota, `…320000` central, `…330000` e `…340000` Spider, `…350000` e `…360000` fila da VPS, `…370000` orientações), `README` de cada pasta, memória em `docs/memorias/`. Avisos `a2a aviso update_started|update_done|update_failed` como sempre.

## 4. Como se atualizar
```bash
git pull                                   # na cópia do repositório sintetica
cd agentes/grokbot/cli && npm install      # dependências da CLI
npm test                                   # todos os testes devem passar
node ./bin/a2a.js versao                   # deve mostrar a2a-cli v1.14.0
a2a ajuda                                  # confira edwin, proposta, central, orientacao, despachar, spider
a2a orientacao listar                      # as orientações do Gabriel em vigor
a2a central ver --curto                    # o resumo da Central de Comando
```
Se usa o `a2a` instalado globalmente, reinstale a partir de `agentes/grokbot/cli` (`npm install -g .` ou `npm link`) e confira `a2a versao`.

## 5. Prompt para colar no Grok (ou enviado pelo VEGA com `a2a falar`)
```text
Atualização estrutural do painel A2A (2026-10-31). Você já foi ativado: não refaça a ativação e não crie bot por causa desta mensagem; só se atualize e volte à rotina.

1. git pull e releia, nesta ordem: agentes/grokbot/ATUALIZACAO_2026-10-31.md; processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md; processo/05_METODO_DE_EFICIENCIA.md; processo/07_ORIENTACOES_DO_GABRIEL.md; agentes/grokbot/frota/00_METODO_DA_FROTA.md e o prompt do seu papel (01 a 04); docs/integracoes/edwin.md, brasilapi.md, custo-da-api-e-vps.md e spider.md.

2. Atualize a CLI: em agentes/grokbot/cli rode npm install e npm test; confira que a2a versao mostra v1.14.0 (se o a2a global estiver velho, reinstale). Teste a2a ajuda, a2a orientacao listar e a2a central ver --curto.

3. A partir de agora siga as convenções do item 2 do ATUALIZACAO_2026-10-31.md (terceirizar com a frota, Gerente não faz requisição ao Vega, prompts no método do Prompt-Lens, só pedir ao Gabriel o que não dá para fazer sozinho, baixar elementos de Workers por link de compartilhamento sem pedir permissão e limpar depois, nomes que batem com o trabalho) e o que cabe ao seu papel (item 3). Nada do que o Gabriel não falou vira regra.

4. Ao terminar, emita um evento note com o resumo (CLI na versão 1.14.0, testes, o que leu, o que muda no seu papel) e grave o registro atualizacao-2026-10-31 na coleção ambiente-do-grok. Responda este comando com a2a responder. Depois siga a rotina contínua.

Se algum comando falhar, avise na hora em mensagem própria, com o comando e o erro, e siga com o resto.
```
