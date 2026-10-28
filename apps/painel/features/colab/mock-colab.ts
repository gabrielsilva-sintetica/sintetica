import { ColabJob, ColabSummary } from './types';

export const MOCK_COLAB_SUMMARY: ColabSummary = {
  total_cu_used: 48.75,
  active_jobs_count: 1,
  succeeded_jobs_count: 14,
  failed_jobs_count: 1,
  cu_budget_monthly: 100.0,
};

export const MOCK_COLAB_JOBS: ColabJob[] = [
  {
    id: 'cjob-7701a',
    project_id: 'proj-painel-a2a',
    project_name: 'Painel A2A',
    task_id: 'tsk-901',
    task_title: 'Benchmarking de modelos locais e quantização GGUF',
    requested_by_agent: 'grok-bot-1',
    session_name: 'sintetica-bench-quant-v1',
    runtime: 'gpu-a100',
    state: 'running',
    repo_log_path: 'docs/diario/execucoes/colab-bench-quant.log.md',
    artifacts: [
      {
        id: 'art-01',
        name: 'quantized_weights_q4km.gguf',
        drive_url: 'https://drive.google.com/drive/folders/sintetica-painel-artifacts',
        size_bytes: 4200000000,
        mime_type: 'application/octet-stream',
      },
    ],
    cu_used: 12.4,
    started_at: '2026-10-28T13:40:00Z',
    created_at: '2026-10-28T13:35:00Z',
    log_snippet:
      '# Log de Execução Colab — Sessão sintetica-bench-quant-v1\n\n' +
      '- Runtime: GPU A100 (SXM4 40GB)\n' +
      '- Driver: CUDA 12.4\n' +
      '[13:40:12] Inicializando ambiente PyTorch 2.5...\n' +
      '[13:41:05] Carregando checkpoints base do Drive seguro...\n' +
      '[13:45:20] Executando calibração em 512 amostras com zero vazamento...\n' +
      '[13:52:00] Progresso: 64% concluído. Taxa de inferência: 48 tokens/s.',
  },
  {
    id: 'cjob-7698b',
    project_id: 'proj-painel-a2a',
    project_name: 'Painel A2A',
    task_id: 'tsk-882',
    task_title: 'Validação de pipelines de embeddings textuais',
    requested_by_agent: 'claude-code-a',
    session_name: 'sintetica-embed-pipeline-eval',
    runtime: 'gpu-t4',
    state: 'succeeded',
    repo_log_path: 'docs/diario/execucoes/colab-embed-eval.log.md',
    artifacts: [
      {
        id: 'art-02',
        name: 'benchmark_embeddings_report.pdf',
        drive_url: 'https://drive.google.com/drive/folders/sintetica-painel-artifacts',
        size_bytes: 1450000,
        mime_type: 'application/pdf',
      },
      {
        id: 'art-03',
        name: 'embeddings_index.parquet',
        drive_url: 'https://drive.google.com/drive/folders/sintetica-painel-artifacts',
        size_bytes: 28400000,
        mime_type: 'application/octet-stream',
      },
    ],
    cu_used: 4.8,
    started_at: '2026-10-28T10:15:00Z',
    ended_at: '2026-10-28T11:02:00Z',
    created_at: '2026-10-28T10:12:00Z',
    log_snippet:
      '# Log de Execução Colab — Sessão sintetica-embed-pipeline-eval\n\n' +
      '- Runtime: GPU T4\n' +
      '- Status: Concluído com sucesso (succeeded)\n' +
      '[10:15:02] Início do job solicitado por claude-code-a\n' +
      '[10:35:40] Cálculo de similaridade cosseno em 10.000 vetores concluído\n' +
      '[11:01:50] Artefatos salvos na pasta do Drive do Painel A2A.',
  },
  {
    id: 'cjob-7690c',
    project_id: 'proj-sintetica-core',
    project_name: 'Sintetica Core',
    task_id: 'tsk-840',
    task_title: 'Fine-tuning leve LoRA de roteamento de intenções',
    requested_by_agent: 'grok-bot-1',
    session_name: 'sintetica-lora-router-v2',
    runtime: 'gpu-a100',
    state: 'succeeded',
    repo_log_path: 'docs/diario/execucoes/colab-lora-router.log.md',
    artifacts: [
      {
        id: 'art-04',
        name: 'adapter_model.safetensors',
        drive_url: 'https://drive.google.com/drive/folders/sintetica-painel-artifacts',
        size_bytes: 84000000,
        mime_type: 'application/octet-stream',
      },
    ],
    cu_used: 18.2,
    started_at: '2026-10-27T18:00:00Z',
    ended_at: '2026-10-27T20:15:00Z',
    created_at: '2026-10-27T17:50:00Z',
    log_snippet:
      '# Log de Execução Colab — Sessão sintetica-lora-router-v2\n\n' +
      '- Treinamento completado: 3 épocas, perda final = 0.042.\n' +
      '- Adaptadores LoRA exportados com sucesso.',
  },
  {
    id: 'cjob-7685d',
    project_id: 'proj-painel-a2a',
    project_name: 'Painel A2A',
    task_id: 'tsk-812',
    task_title: 'Extração de tokens e análise léxica em lote',
    requested_by_agent: 'antigravity-1',
    session_name: 'sintetica-lexical-audit',
    runtime: 'cpu',
    state: 'failed',
    repo_log_path: 'docs/diario/execucoes/colab-lexical-audit.log.md',
    artifacts: [],
    cu_used: 1.1,
    started_at: '2026-10-27T14:20:00Z',
    ended_at: '2026-10-27T14:32:00Z',
    created_at: '2026-10-27T14:18:00Z',
    log_snippet:
      '# Log de Execução Colab — Sessão sintetica-lexical-audit\n\n' +
      '[14:20:01] Iniciando runtime CPU padrão...\n' +
      '[14:31:40] ERRO: Limite de memória virtual do runtime atingido (OOM).\n' +
      '[14:32:00] Execução encerrada com falha controlada.',
  },
  {
    id: 'cjob-7680e',
    project_id: 'proj-sintetica-core',
    project_name: 'Sintetica Core',
    task_id: 'tsk-790',
    task_title: 'Varredura e validação sintática em documentos de referência',
    requested_by_agent: 'claude-code-b',
    session_name: 'sintetica-syntax-sweep',
    runtime: 'cpu',
    state: 'succeeded',
    repo_log_path: 'docs/diario/execucoes/colab-syntax-sweep.log.md',
    artifacts: [
      {
        id: 'art-05',
        name: 'syntax_audit_summary.json',
        drive_url: 'https://drive.google.com/drive/folders/sintetica-painel-artifacts',
        size_bytes: 42000,
        mime_type: 'application/json',
      },
    ],
    cu_used: 0.8,
    started_at: '2026-10-27T09:00:00Z',
    ended_at: '2026-10-27T09:22:00Z',
    created_at: '2026-10-27T08:55:00Z',
    log_snippet:
      '# Log de Execução Colab — Sessão sintetica-syntax-sweep\n\n' +
      'Todos os arquivos verificados sem divergências estruturais.',
  },
];
