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
    // a cada quantos segundos o executor olha o worktree para o gesto da nave na galáxia (repensar, reconstruir, pintar)
    gestoS: inteiro(env.EXECUTOR_GESTO_S, 10),
    agentes: (env.EXECUTOR_AGENTES || 'edwin,distilla,spider,gpt,atlas').split(',').map((s) => s.trim()).filter(Boolean),
    // tipo `comando` (bash sem IA): teto de minutos por comando
    comandoMin: inteiro(env.EXECUTOR_COMANDO_MIN, 10),
    reposDir: env.EXECUTOR_REPOS_DIR || '/srv/sintetica',
    claudeBin: env.EXECUTOR_CLAUDE_BIN || 'claude',
    // Os três agentes planejam e diagnosticam (entregam texto): leitura dos arquivos basta. Para ampliar, a variável.
    ferramentas: env.EXECUTOR_FERRAMENTAS || 'Read,Grep,Glob',
    claudeArgsExtras: (env.EXECUTOR_CLAUDE_ARGS || '').split(' ').filter(Boolean),
    modelos: {
      edwin: env.EXECUTOR_MODELO_EDWIN || 'haiku',
      distilla: env.EXECUTOR_MODELO_DISTILLA || 'sonnet',
      spider: env.EXECUTOR_MODELO_SPIDER || 'sonnet',
    },
    // Atlas (Fly) dorme sem uso: cada pedido reivindicado o acorda por GET /healthz; vazio desliga
    atlasUrl: (env.EXECUTOR_ATLAS_URL ?? 'https://sintetica-atlas.fly.dev').replace(/\/+$/, ''),
    nome: env.EXECUTOR_NOME || os.hostname(),
    pasta: env.EXECUTOR_PASTA || `${os.homedir()}/.sintetica/executor-vps`,
    agyBin: env.EXECUTOR_AGY_BIN || `${os.homedir()}/.local/bin/agy`,
    ferramentasCodigo: env.EXECUTOR_FERRAMENTAS_CODIGO || 'Read,Grep,Glob,Edit,Write,Bash(git:*)',
    // agy sem tela nega sozinho todo comando de terminal e devolve SUCCESS vazio (medido em 31/10): estes binários entram em
    // permissions.allow como `command(<binário>)`; ler e editar arquivo ele já faz sem regra.
    agyComandos: (env.EXECUTOR_AGY_COMANDOS || 'git,ls,cat,node,npm,npx,python3').split(',').map((s) => s.trim()).filter(Boolean),
    // modo de permissão do agy sem tela (ex.: always-proceed, liberado pelo Gabriel em 31/10); vazio = padrão do agy
    agyPermissao: env.EXECUTOR_AGY_PERMISSAO || '',
    // CLI do Cursor (`agent -p`), motor barato do executor (pedido do Gabriel, 01/11). Sem chave no ambiente ela usa o login da
    // máquina (conta da Sintetica, cursor-2); com chaves, tenta cursor-2, depois cursor-1, e por fim cai para o Claude Code.
    cursorBin: env.EXECUTOR_CURSOR_BIN || `${os.homedir()}/.local/bin/agent`,
    cursorContas: [
      { rotulo: 'cursor-2', chave: env.CURSOR_API_KEY_SINTETICA || '' },
      ...(env.CURSOR_API_KEY ? [{ rotulo: 'cursor-1', chave: env.CURSOR_API_KEY }] : []),
    ],
    cursorMolhoMin: inteiro(env.EXECUTOR_CURSOR_MOLHO_MIN, 30),
    cursorTimeoutMin: inteiro(env.EXECUTOR_CURSOR_TIMEOUT_MIN, 20),
    worktreesDir: env.EXECUTOR_WORKTREES_DIR || `${env.EXECUTOR_REPOS_DIR || '/srv/sintetica'}/pedidos`,
    esperaLimiteMin: inteiro(env.EXECUTOR_ESPERA_LIMITE_MIN, 15),
    tentativasLimite: inteiro(env.EXECUTOR_TENTATIVAS_LIMITE, 8),
    oficinaGptBin: env.EXECUTOR_OFICINA_GPT_BIN || `${env.EXECUTOR_REPOS_DIR || '/srv/sintetica'}/sintetica/services/oficina-gpt/bin/gpt.mjs`,
    gptTimeoutMin: inteiro(env.EXECUTOR_GPT_TIMEOUT_MIN, 15),
    tipos: tiposDe(env),
    // relato dos pedidos na frota do painel (galáxia): RPC do Supabase; sem as duas, o executor só não relata
    supabaseUrl: (env.A2A_SUPABASE_URL || '').replace(/\/+$/, ''),
    supabaseChave: env.A2A_SUPABASE_KEY || '',
  };
}

/** Roteador: cada tipo de pedido tem motor, modelo, esforço e teto de voltas. `ref.tipo` do pedido escolhe; sem ele vale o agente.
 *  Modelos (pedido do Gabriel, 01/11): Edwin no Haiku em esforço médio; Distilla no Sonnet 5.5 em esforço médio; Spider no
 *  Sonnet 5.5 em esforço baixo; leitura e plano no Haiku e código no Sonnet em esforço baixo (`--effort low`). `EXECUTOR_MODELO_<TIPO>` e
 *  `EXECUTOR_ESFORCO_<TIPO>` trocam sem mexer no código. */
function tiposDe(env) {
  const base = {
    edwin: { motor: 'claude', modelo: 'haiku', esforco: 'medium', voltas: 12 },
    distilla: { motor: 'claude', modelo: 'sonnet', esforco: 'medium', voltas: 30 },
    spider: { motor: 'claude', modelo: 'sonnet', esforco: 'low', voltas: 15 },
    leitura: { motor: 'claude', modelo: 'haiku', voltas: 8 },
    plano: { motor: 'claude', modelo: 'haiku', voltas: 15 },
    codigo: { motor: 'claude', modelo: 'sonnet', voltas: 40, worktree: true },
    // Cursor CLI: leitura e plano em --mode ask (o --mode plan sem tela devolve texto vazio, medido em 01/11); código com --force
    'cursor-leitura': { motor: 'cursor', modelo: 'composer-2.5-fast', modo: 'ask', voltas: 1, fallback: 'leitura' },
    'cursor-plano': { motor: 'cursor', modelo: 'composer-2.5-fast', modo: 'ask', voltas: 1, fallback: 'plano' },
    'cursor-codigo': { motor: 'cursor', modelo: 'composer-2.5-fast', voltas: 1, worktree: true, fallback: 'codigo' },
    front: { motor: 'agy', modelo: 'gemini-4-argon-medium', voltas: 20, worktree: true },
    // comando bash na VPS, sem IA (o Atlas usa para ffmpeg, rclone, docker, psql e scripts do repositório)
    comando: { motor: 'shell', modelo: 'bash', voltas: 1 },
    // agente atlas sem tipo: lê como a leitura
    atlas: { motor: 'claude', modelo: 'haiku', voltas: 8 },
  };
  for (const [k, t] of Object.entries(base)) {
    const K = k.toUpperCase().replace(/-/g, '_');
    t.modelo = env[`EXECUTOR_MODELO_${K}`] || t.modelo;
    t.voltas = inteiro(env[`EXECUTOR_VOLTAS_${K}`], t.voltas);
    t.motor = env[`EXECUTOR_MOTOR_${K}`] || t.motor;
    if (t.motor === 'claude') t.esforco = env[`EXECUTOR_ESFORCO_${K}`] || t.esforco || 'low';
  }
  return base;
}

export function tipoDoPedido(cfg, pedido) {
  // agente gpt: `ref.tipo` (documento, edicao, codigo, imagem) é o tipo da Oficina GPT, não o do roteador do Claude
  if (pedido.agente === 'gpt') return { nome: `gpt-${pedido.ref?.tipo || 'documento'}`, motor: 'gpt', modelo: 'chatgpt-web', voltas: 1 };
  const nome = pedido.ref?.tipo && cfg.tipos[pedido.ref.tipo] ? pedido.ref.tipo : pedido.agente;
  return { nome, ...(cfg.tipos[nome] || cfg.tipos.plano) };
}

export function faltas(cfg) {
  return cfg.chave ? [] : ['PAINEL_INTERNAL_KEY'];
}
