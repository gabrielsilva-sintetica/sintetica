# vm/ — o que roda na VM (e o conversor de comando)

| Arquivo | Para quê |
|---|---|
| `runner.py` | lê o job, clona no `ref`, instala, executa com tempo limite; a cada batimento grava `progress`; a cada checkpoint empurra log+checkpoint ao ramo `logs/colab`; ao subir de novo, retoma do checkpoint; no fim coleta artefatos (nome, tamanho, sha256) e fecha |
| `a2a_colab.py` | `Checkpoint` (itens concluídos), `progresso()` (passo/percentual) e `pasta_de_saida()` para os scripts |
| `job_check.py` | validador do job (mesmas regras do `jobs/job.schema.json`; os testes provam a concordância) |
| `comando_para_job.py` | transforma o comando `run_colab_job` do painel em job (roda no computador do Grok, não na VM) |

Segredos entram por `.env` temporário (apagado na leitura) e **não são repassados** ao script do job.
