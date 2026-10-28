# agentes/colab — a VM do Colab como recurso de todos os agentes

> Leve o trabalho pesado (mídia, conversão, bases grandes, builds de teste, GPU) para a VM do Colab, **deixando log, checkpoint e eventos no GitHub** (a VM é temporária) e o peso no Drive. Roda no **WSL/Linux** (a CLI `colab` não roda no Windows nativo). Regras e passo a passo: `LEIA_PRIMEIRO_COLAB.md`. Integração com o painel: `docs/integracoes/colab.md`.

| Item | O que é |
|---|---|
| `a2a-colab.sh` | wrapper: `unidades · sessoes · validar · iniciar · executar · estado · logs · trazer · parar` |
| `LEIA_PRIMEIRO_COLAB.md` | regras para o agente que usa a VM |
| `vm/` | o que sobe para a VM: `runner.py` (executa, loga, empurra, emite eventos, retoma), `a2a_colab.py` (ajudante dos scripts), `job_check.py` (validador); `comando_para_job.py` (comando `run_colab_job` → job) roda do lado de quem despacha |
| `jobs/` | `job.schema.json` e `exemplos/` (converter imagens, extrair quadros, transcrever, build de teste) |
| `receitas/` | scripts retomáveis que os exemplos usam |
| `templates/` | `job.md` (pedido) e `log.md` (formato do log) |
| `tests/` | CLI `colab` falsa, repositório Git falso, validação dos schemas (Ajv) e testes unitários |

Conexões: eventos seguem `painel/contratos/02_evento.schema.json`; o comando que dispara vem de `painel/contratos/03_comando.schema.json` (`run_colab_job`); o envio direto ao Supabase usa as funções de `painel/contratos/01b_funcoes_ingestao_v1.sql`; o CLI `a2a` do Grok (branch A7) é quem encaminha os eventos quando a VM não tem a chave.
