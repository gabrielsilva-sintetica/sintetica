# B4 — feat/colab-runner

```
ID: B4            Onda: B            Ferramenta: Claude Code (worker/Sonnet) em WSL/Linux
Branch: feat/colab-runner    Slug: colab-runner    ref_commit: ponta de `origin/main` depois do merge da onda A
Depende de: A7 (CLI a2a), A3 (rotas)      Libera: uso da VM por todos os agentes
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`. A CLI `colab` roda **só no WSL/Linux**, não no Windows nativo.

## Objetivo
Tornar a VM do Colab um recurso de todos os agentes: um runner que executa um job descrito em arquivo, **registra tudo em MD e log no repositório** (a VM é temporária), emite eventos ao painel e guarda o peso no Drive, nunca no Git.

## Ler (exatamente)
- `painel/contratos/02` (evento `colab_job`), `03` (comando `run_colab_job`), `06` (agent/ingest), `08`
- `a2a/referencia/01_como_conectar_colab_aos_agentes.md`, `a2a/referencia/05_limites_custos_processamento_armazenamento.md`
- `agentes/grokbot/` (CLI `a2a`: `README.md` e comandos de evento)
- Somente leitura: `C:\dev\aprendizado_frontend\toolkits\pesquisa-na-vm\vm.sh`, `toolkits\estudo-de-videos\vm.sh`, `DRIVE.md` e `C:\dev\VELUNA\agents\prompt-lens\TREINO_PL4.0\_treino\GUIA_VM_COLAB_WSL_E_RETOMADA.md`

## Touch
`agentes/colab/**` · `docs/integracoes/colab.md`.
## Do not touch
`agentes/grokbot` (use o CLI, não edite), `services/`, `apps/`, raiz.

## Invariantes
- **Uma sessão com nome próprio por frente; quem cria desliga; quem reaproveita não desliga.** Nunca mexer na sessão de outra frente.
- Toda execução deixa: MD de execução, log em MD e log estruturado em JSON **enviados ao GitHub** durante a execução (não só no fim) e eventos `colab_job` ao painel (início, a cada 5 min, fim).
- Peso (mídia, datasets, modelos) vai ao Drive com `rclone --tpslimit 8`; no Git só texto e índices em MD.
- **Nenhum segredo dentro da VM além do mínimo:** a estratégia de credencial do GitHub para a VM é decisão do Gabriel (ver pendências). Sem ela, o runner grava o log no Drive e avisa.
- **Eventos da VM:** o runner grava os eventos também em `eventos.jsonl` junto do log no repositório. Por padrão quem pediu o job (o Grok) encaminha ao Supabase; só envia direto da VM se o Gabriel puser `A2A_SUPABASE_KEY` como segredo do Colab (decisão dele).
- Falha ou queda da VM: o último checkpoint e o log já estão no repositório; o runner sabe retomar do checkpoint.

## Tópicos
- **T1** Formato do job (`job.json` validado: repositório, `ref`, script, entradas, saídas, tempo máximo, runtime, `log_path`) e modelos `templates/job.md` e `templates/log.md`.
- **T2** `a2a-colab` (bash + node): `iniciar | executar | logs | parar | sessoes`, regra de nomes, limpeza de scratch, checagem de CU restantes.
- **T3** Runner dentro da VM: clona no `ref`, executa, grava log incremental, checkpoint a cada N minutos, empurra o log, emite eventos pelo CLI `a2a`, envia artefatos ao Drive e registra os IDs.
- **T4** Receitas prontas: converter lote de imagens (AVIF/WebP), extrair quadros/áudio de vídeo, transcrição, build de teste grande. Cada uma com job de exemplo e critério de aceite.
- **T5** Testes: simulação com a CLI `colab` falsa; **um job real pequeno** na VM (depende do login do Gabriel e de uma estratégia de credencial do GitHub).
- **T6** `docs/integracoes/colab.md` (como pedir uma execução pelo painel e pelo Grok; limites; custo em CU).

## Pendências do Gabriel
Login no Colab no WSL para o teste real · estratégia de credencial do GitHub para a VM (sugestão: chave de implantação ou token restrito, só escrita em ramos `logs/*` do repositório do painel) · pasta do Drive para artefatos.

## Aceite
| id | verificação |
|---|---|
| B4-1 | Testes com CLI falsa passam (comando) |
| B4-2 | Job de exemplo gera `log.md` e `log.json` no formato do template e o evento `colab_job` válido contra o schema (arquivos) |
| B4-3 | Queda simulada no meio do job: segundo `executar` retoma do checkpoint (teste) |
| B4-4 | Nenhum arquivo > 5 MB nem binário entra no repositório; artefatos só como links do Drive (conferência) |
| B4-5 (humano) | Job real pequeno executa na VM e o log aparece no GitHub; sessão desligada no fim (`sessoes` mostra vazio) |
| B4-6 | `grep` de segredos sem achados |
