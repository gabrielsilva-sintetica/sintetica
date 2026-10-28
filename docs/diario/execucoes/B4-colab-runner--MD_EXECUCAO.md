# B4 — feat/colab-runner — MD de execução

## RETOMADA
- **Estado:** T1 a T6 concluídos. Aceite **B4-1 a B4-6 passaram** (B4-5 em 2026-10-28, job real no Colab com log no GitHub). **Pronta para o merge da onda B.**
- **Próximo ato:** (1) agente de merge: levar `agentes/colab/` e `docs/integracoes/colab.md` à main (atualizar a "Decisão pendente" de `colab.md`: o token fino foi criado e está em uso); (2) depois do merge, apontar os jobs de exemplo para o `ref` definitivo; (3) renovar o token `a2a-colab-logs` até 2026-11-27.
- **Git:** worktree `C:\dev\Sintetica-wt\colab-runner`, branch `feat/colab-runner`, base `origin/main` `b17c048`, 0 commits à frente. Nada commitado (agente local); nada tocou migration, variável de ambiente, servidor ou deploy.
- **Adiantada antes da onda B** a pedido do Gabriel; pastas disjuntas das demais branches.
- **Agente:** Claude Code local (Sonnet 5.5), na sessão do orquestrador. Não apaga o worktree.

## Aceite
| id | verificação | estado |
|---|---|---|
| B4-1 | Testes com a CLI `colab` falsa passam | **passou** |
| B4-2 | Job de exemplo gera `log.md` e `log.json` no formato do template e os eventos validam no schema 02 | **passou** |
| B4-3 | Queda simulada no meio do job: segundo `executar` retoma do checkpoint | **passou** |
| B4-4 | Nenhum arquivo > 5 MB nem binário; artefatos só como caminhos/links | **passou** |
| B4-5 (humano) | Job real pequeno na VM, log no GitHub, sessão desligada no fim | **passou** (2026-10-28): job real na VM do Colab, clone do repositório privado, log no ramo `logs/colab` do GitHub, sessão desligada. Retomada após queda: só provada com a CLI falsa (B4-3) |
| B4-6 | `grep` de segredos sem achados | **passou** |

### Evidência do job real (2026-10-28, CPU, sem token do GitHub)
- Login do Colab no WSL: `colab sessions` responde "No active sessions found on server" (autenticado). CLI 0.7.4.
- Job mínimo `b4-teste-real` (`run.command`, sem repositório): `executar` criou a sessão, o runner terminou com `state=succeeded exit=0` em 5 s (`A2A_RUNNER_DONE`), `log_pushed=False` (esperado sem `GITHUB_TOKEN`: o wrapper avisou).
- `trazer --saida` baixou `log.md`, `log.json`, `eventos.jsonl` e `stdout.log` (saída da VM: `B4_TESTE_REAL_OK`, `Linux-6.6.159+-x86_64`, 2 CPUs, `FIM`). `parar` desligou só a sessão criada; `colab sessions` depois: nenhuma ativa.
- **Segundo job real, com token** (`b4-teste-github`, `repo` privado + `run.command`): clone na VM, `state=succeeded exit=0`, `log_pushed=true`. No GitHub: ramo `logs/colab` com `eventos.jsonl`, `log.json`, `log.md` e `stdout.log` (pasta `logs/colab/b4-teste-github`); o `stdout.log` mostra o `git log -1` do `main` clonado. Busca do token (30 primeiros caracteres) nos 4 arquivos: 0 achados. `main` do repositório intacta. Sessão desligada; nenhuma ativa depois.
- **Credencial usada:** token fino `a2a-colab-logs` (só o repositório `sintetica`, Contents leitura e escrita, expira em 2026-11-27), guardado em `~/.config/a2a/colab.env` no WSL (modo 600), carregado no ambiente de quem dispara (`set -a; . ~/.config/a2a/colab.env; set +a`). O token não protege a `main` por regra de ramo: um token fino do dono age como o dono. Reforço opcional: repositório separado só de logs. **Renovar o token até 2026-11-27.**

### Evidência (2026-10-28, sobre `b17c048`)
- **B4-1:** `python -m unittest discover -s agentes/colab/tests` → 5 de 5; `tests/test_integracao.sh` no WSL (Ubuntu, Python 3.14.4, git 2.53, CLI falsa + repositório Git local no lugar do GitHub) → **21 verificações, 0 falhas** (cenário A execução completa, B queda da VM e retomada, C falha do job). `node tests/validar.mjs` → **25 ok, 0 falha** (schema do job × validador Python concordam nos 12 casos; 4 jobs de exemplo válidos; 17 eventos validados no schema 02 real; 3 `log.json`).
- **B4-2:** eventos exportados de 3 execuções (`tests/_tmp/saida`, ignorada pelo Git) validam contra `painel/contratos/02_evento.schema.json` (Ajv 2020, modo estrito): `run_started`, `colab_job` (running → succeeded/failed), `progress`, `run_ended`. `log.json` com `schema a2a.colab-log.v1`, `state`, `resumed_items`, `items_done`, `artifacts[]` (nome, tamanho, sha256).
- **B4-3:** o script processa item1 e item2 e dorme; o teste espera o `checkpoint.json` (2 itens) aparecer no repositório falso, mata o runner e o script com `kill -9` e apaga a "VM"; um novo `executar` em VM nova busca o checkpoint do ramo `logs/colab`: a saída mostra `PULANDO item1`, `PULANDO item2`, `PROCESSADO item3…5` e **não** `PROCESSADO item1`; `log.json` com `resumed_items: 2`, `items_done: 5`.
- **B4-4:** 38 arquivos novos, o maior tem 23 KB; nenhum byte nulo; nenhum CRLF.
- **B4-6:** busca com o padrão do contrato 08 (chave da Anthropic, tokens do GitHub, chave AWS/Google, chave privada, JWT) nos arquivos novos: 0 achados. O teste prova que o token (valor falso) não aparece em nenhum arquivo do ramo de logs, é apagado da VM (`.env`) e não chega ao script do job.

## Ler / Touch / Do not touch
- **Ler (feito):** `CLAUDE.md`, `painel/branches/_REGRAS_COMUNS.md` e `B4_feat-colab-runner.md`, contratos 02, 03, 08 e 01b, `a2a/referencia/01_como_conectar_colab_aos_agentes.md`, `C:\dev\aprendizado_frontend\toolkits\pesquisa-na-vm\vm.sh` (somente leitura), ajuda da CLI `colab` 0.7.4.
- **Touch:** `agentes/colab/**`, `docs/integracoes/colab.md` (respeitado).
- **Do not touch:** `agentes/grokbot`, `services/`, `apps/`, raiz (respeitado; criei `agentes/colab/package.json` e `.gitignore` próprios só para os testes).

## Tópicos
- **T1** Formato do job (`jobs/job.schema.json`, `vm/job_check.py`, modelos `templates/job.md` e `templates/log.md`) — `[x]` (a comparação schema × validador achou uma regra faltando no schema: "script exige repositório"; corrigida)
- **T2** `a2a-colab.sh` (`unidades · sessoes · validar · iniciar · executar · estado · logs · trazer · parar`) — `[x]`
- **T3** Runner (`vm/runner.py`, `vm/a2a_colab.py`) — `[x]`; **extra:** `vm/comando_para_job.py` liga o comando `run_colab_job` do painel ao job
- **T4** Receitas (converter imagens, extrair quadros, transcrever) + 4 jobs de exemplo (inclui build de teste) — `[x]` receitas **não testadas** fora de uma VM
- **T5** Testes com CLI falsa e repositório Git falso — `[x]`; job real — pendente (B4-5)
- **T6** `docs/integracoes/colab.md` e README em cada pasta — `[x]`

## Decisões e dependências (justificativa de uma linha)
- Tudo em biblioteca padrão (bash + Python): nada para instalar em VM efêmera.
- Segredos para a VM por arquivo temporário `0600` apagado na leitura, não por linha de comando (apareceria em `ps`); o token também não vai ao script do job.
- Log no ramo `logs/colab` (não na `main`); token por variável de ambiente do git (`http.extraheader`), nunca na URL nem em `.git/config`.
- Dependências só nos testes (`agentes/colab/package.json`): `ajv` 8.20.0 e `ajv-formats` 3.0.1 (mesmas versões da A1). Receitas fixam `pillow==12.3.0` (2026-07-01), `pillow-avif-plugin==1.6.0` (2026-07-22) e `faster-whisper==1.2.1` (2025-10-31): todas com mais de 2 semanas no PyPI (consultado em 2026-10-28).

## Para o Gabriel decidir / fazer
1. **Login do Colab no WSL** (`wsl -e bash -lc 'colab sessions'`) para o job real.
2. **Credencial do GitHub para a VM:** token fino (escrita só no repositório do painel) + regra de ramo que bloqueie push direto na `main`; ou sem token (então a retomada após queda não existe). Detalhe em `docs/integracoes/colab.md`.
3. Pasta do Drive para artefatos (hoje `outputs.drive_copy_to` está previsto, **não confirmado**).

## Sessões
### Sessão 1 — 2026-10-28 (Claude Code, camada worker; orquestrador)
- **Feito:** T1 a T6; 38 arquivos; bateria de testes acima.
- **Não feito e por quê:** job real na VM (precisa de login e credencial do Gabriel); teste das 3 receitas (pacotes só existem na VM); `drivemount`/cópia ao Drive (sem teste real).
- **Teste rodado:** os três comandos acima, uma vez ao fim.
- **Próximo ato:** merge da onda B (agente de merge) e fechamento do B4-5 pelo Gabriel.
