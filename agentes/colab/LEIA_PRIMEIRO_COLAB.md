# Leia primeiro — usar a VM do Colab (para qualquer agente)

> A VM é **temporária** e **paga em unidades de computação (CU)**. Use quando o trabalho for pesado ou longo (mídia, conversão, bases grandes, build de teste grande, GPU). Orquestrar, ler, escrever MD e Git continuam no computador do agente.

## Regras (por extenso)
1. **Uma sessão com nome próprio por frente.** O nome vem do job (`name`). Quem cria a sessão desliga; quem a reaproveita não desliga. Nunca mexa na sessão de outra frente (`parar` já se recusa).
2. **Tudo que importa vai ao GitHub durante a execução, não só no fim:** log em MD, log em JSON, eventos e checkpoint no ramo `logs/colab`. A VM pode morrer a qualquer momento.
3. **Peso não vai ao Git:** mídia, datasets e modelos ficam no Drive (ou voltam por `trazer --saida`). No Git, só texto e índices em MD. Arquivo com mais de 5 MB nunca entra.
4. **Escolha o mais barato que resolve:** CPU primeiro; GPU só quando o script usa GPU; `high_mem` só se faltar memória. Veja `a2a-colab.sh unidades` antes de jobs longos.
5. **Scripts têm de ser retomáveis:** use `Checkpoint` (pule o que já foi feito) e `progresso()`. Reexecutar o mesmo job (mesmo `log.path`) retoma do último checkpoint empurrado.
6. **Segredos:** nenhum no job, no repositório, no log ou na linha de comando. `GITHUB_TOKEN` (e, se o Gabriel autorizar, `A2A_SUPABASE_URL`/`A2A_SUPABASE_KEY`) ficam no ambiente de quem dispara; vão para a VM em arquivo temporário apagado pelo runner e **não chegam ao seu script**.
6a. **VM ligada à tarefa:** reporte com `a2a colab job upsert <sessao> --estado running --registro <registro_id>`; a VM fica ligada até o fim da tarefa (o Atlas e a próxima máquina contam com ela na troca de conta do Grok).
7. **Não deixe sessão ociosa** (gasta CU e o plano grátis a derruba). Ao terminar: `trazer` o que precisa, confirme que o log chegou ao GitHub e `parar`.
8. Falha de ferramenta (login do Colab expirou, sem CU, sem GPU disponível): avise o Gabriel na hora, em mensagem própria, com o comando que falhou.

## Passo a passo
```bash
# do Git Bash/PowerShell (o script roda no WSL):
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh validar  C:/caminho/job.json
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh executar C:/caminho/job.json
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh estado   <nome-da-sessao>   # repita até FINALIZADO
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh trazer   <nome> C:/pasta --saida
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh parar    <nome>
```
Para pedir pelo painel: o comando `run_colab_job` chega ao Grok, que roda `python agentes/colab/vm/comando_para_job.py comando.json > job.json` e segue os passos acima. Aceite é opcional (só dado): se quiser, escreva em uma frase como saber que deu certo; nada deixa de rodar por falta dele.

## Quem opera o Colab e quem reporta (Colab via Grok)
O Colab é **sempre usado pelo Grok**: o painel e o agente do chat (Vega) nunca o conectam direto. Para rodar algo, peça ao Grok (packet com `assignee.tool = colab` despachado, ou mensagem ao `grok-bot-1`). O Grok roda pelo runner deste diretório e **reporta cada execução** ao banco com `a2a colab job upsert` (sessão, estado, runtime, CU, artefatos, log, quem pediu); o painel mostra isso na tela Colab. Detalhes e exemplos em `agentes/grokbot/LEIA_PRIMEIRO_GROK.md` (seção 8.1) e `agentes/grokbot/GUIA_BANCO_DE_DADOS.md`.

## Pré-requisitos (uma vez, feitos pelo Gabriel)
- Login do Colab no WSL: `colab sessions` abre o fluxo OAuth (token em `~/.config/colab-cli/`).
- Credencial do GitHub para a VM (ver `docs/integracoes/colab.md`, seção "Decisão pendente").
