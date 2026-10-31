// Configuração do executor (só variáveis de ambiente; nenhum valor fica no Git).
import os from 'node:os';

const inteiro = (v, padrao, min = 1) => {
  const n = Number.parseInt(v ?? '', 10);
  return Number.isFinite(n) && n >= min ? n : padrao;
};

export function carregarConfig(env = process.env) {
  return {
    apiUrl: (env.PAINEL_API_URL || 'http://127.0.0.1:8080').replace(/\/+$/, ''),
    chave: env.PAINEL_INTERNAL_KEY || '',
    paralelo: inteiro(env.EXECUTOR_PARALELO, 3),
    timeoutMin: inteiro(env.EXECUTOR_TIMEOUT_MIN, 60),
    pollS: inteiro(env.EXECUTOR_POLL_S, 5),
    batimentoS: inteiro(env.EXECUTOR_BATIMENTO_S, 30),
    agentes: (env.EXECUTOR_AGENTES || 'edwin,distilla,spider').split(',').map((s) => s.trim()).filter(Boolean),
    reposDir: env.EXECUTOR_REPOS_DIR || '/srv/sintetica',
    claudeBin: env.EXECUTOR_CLAUDE_BIN || 'claude',
    // Os três agentes planejam e diagnosticam (entregam texto): leitura dos arquivos basta. Para ampliar, a variável.
    ferramentas: env.EXECUTOR_FERRAMENTAS || 'Read,Grep,Glob',
    claudeArgsExtras: (env.EXECUTOR_CLAUDE_ARGS || '').split(' ').filter(Boolean),
    modelos: {
      edwin: env.EXECUTOR_MODELO_EDWIN || 'sonnet',
      distilla: env.EXECUTOR_MODELO_DISTILLA || 'opus',
      spider: env.EXECUTOR_MODELO_SPIDER || 'sonnet',
    },
    nome: env.EXECUTOR_NOME || os.hostname(),
  };
}

export function faltas(cfg) {
  return cfg.chave ? [] : ['PAINEL_INTERNAL_KEY'];
}
