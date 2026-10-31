// Configuração da máquina viva (só variáveis de ambiente; nenhum valor fica no Git). Os números são padrões de ritmo,
// todos em variável; nenhum é trava (R10, R13).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const inteiro = (v, padrao, min = 0) => {
  const n = Number.parseInt(v ?? '', 10);
  return Number.isFinite(n) && n >= min ? n : padrao;
};

/** Lê `CHAVE=valor` de um arquivo .env (sem imprimir nada). */
export function lerEnv(arquivo) {
  const v = {};
  try {
    for (const linha of fs.readFileSync(arquivo, 'utf8').split('\n')) {
      const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
      if (m) v[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
    }
  } catch { /* arquivo ausente: vale o ambiente */ }
  return v;
}

export function carregarConfig(env = process.env) {
  const casa = os.homedir();
  const arquivos = [path.join(casa, '.sintetica', 'painel-prod.env'), path.join(casa, '.sintetica', 'maquina-viva.env')];
  const e = { ...arquivos.reduce((a, f) => ({ ...a, ...lerEnv(f) }), {}), ...env };
  const raiz = e.MAQUINA_RAIZ || RAIZ;
  const pasta = e.MAQUINA_PASTA || path.join(casa, '.sintetica', 'maquina-viva');
  return {
    raiz,
    pasta,
    supabaseUrl: (e.A2A_SUPABASE_URL || '').replace(/\/+$/, ''),
    supabaseChave: e.A2A_SUPABASE_KEY || '',
    // contrato da pirâmide (docs/integracoes/niveis-de-detalhe.md): bucket público e cortador da frente motor-lod
    bucket: e.MAQUINA_BUCKET || 'galaxia-lod',
    python: e.MAQUINA_PYTHON || 'python3',
    piramide: e.MAQUINA_PIRAMIDE || path.join(raiz, 'scripts/pecas/piramide.py'),
    // linha da fábrica de peças (frente 4); a fila dela fica fora do checkout do Git
    fabrica: e.MAQUINA_FABRICA || path.join(raiz, 'scripts/pecas/fabrica.py'),
    fabricaFila: e.MAQUINA_FABRICA_FILA || path.join(pasta, 'pecas-maquina.json'),
    fabricaPasta: e.MAQUINA_FABRICA_PASTA || path.join(pasta, 'fabrica'),
    // detalhe de cada recorte do 4K: gpt (Oficina GPT, img2img guiado) ou nenhum (só o Real-ESRGAN)
    detalhe: e.MAQUINA_DETALHE || 'gpt',
    // brief: `fila` (Distilla na fila da VPS, tipo plano, assinatura) com o de código de reserva; `codigo` só o de código
    brief: e.MAQUINA_BRIEF || 'fila',
    // varredura das seções (frente projetos-dos-planetas); imprime JSON com as seções de cada projeto
    varreduraCmd: e.MAQUINA_VARREDURA_CMD ?? (fs.existsSync(path.join(raiz, 'scripts/galaxia/varrer_secoes.py'))
      ? `python3 -X utf8 ${path.join(raiz, 'scripts/galaxia/varrer_secoes.py')} --buscar --raiz ${path.join(pasta, 'repos')}` : ''),
    // ou a função do banco que lista as seções (mesma frente)
    secoesRpc: e.MAQUINA_SECOES_RPC ?? 'list_project_sections',
    // famílias que a fábrica sabe desenhar hoje; corpo de outra família fica listado como "sem família" até ela existir
    familias: (e.MAQUINA_FAMILIAS || 'estacao,planeta').split(',').map((s) => s.trim()).filter(Boolean),
    reposDir: e.MAQUINA_REPOS_DIR || path.join(pasta, 'repos'),
    githubToken: e.GITHUB_READ_TOKEN || '',
    // peças por ciclo (o resto fica para o próximo); refazer quando a semelhança do dado real cair abaixo disto
    porCiclo: inteiro(e.MAQUINA_POR_CICLO, 2, 1),
    refazerAbaixoDe: Number.parseFloat(e.MAQUINA_REFAZER_ABAIXO_DE || '0.55'),
    esperaPedidoMin: inteiro(e.MAQUINA_ESPERA_PEDIDO_MIN, 30, 1),
    fabricaTimeoutMin: inteiro(e.MAQUINA_FABRICA_TIMEOUT_MIN, 300, 1),
    // folga: mesmos padrões do Spider (carga de 5 min por núcleo e memória em uso)
    cargaAdiar: Number.parseFloat(e.MAQUINA_CARGA_ADIAR || e.SPIDER_CARGA_DELEGAR || '1.5'),
    memoriaAdiar: Number.parseFloat(e.MAQUINA_MEMORIA_ADIAR || e.SPIDER_MEMORIA_DELEGAR || '85'),
    // leitura do repositório pelo Cloud Cursor (regra do Gabriel, 31/10); `off` desliga
    leituraCursor: (e.MAQUINA_LEITURA_CURSOR || 'on') !== 'off',
    cursorEnv: { CURSOR_API_KEY_SINTETICA: e.CURSOR_API_KEY_SINTETICA, CURSOR_API_KEY: e.CURSOR_API_KEY, CURSOR_API_URL: e.CURSOR_API_URL },
    leituraEsperaS: inteiro(e.MAQUINA_LEITURA_ESPERA_S, 240, 10),
    // ampliação no Colab (receita ESRGAN.md do Estúdio Wan): `on` tenta o Colab primeiro e cai na CPU da VPS se não vier no prazo
    colab: (e.MAQUINA_COLAB || 'off') === 'on',
    colabAgente: e.MAQUINA_COLAB_AGENTE || 'colab-vm',
    colabEsperaMin: inteiro(e.MAQUINA_COLAB_ESPERA_MIN, 20, 1),
    colabPassoS: inteiro(e.MAQUINA_COLAB_PASSO_S, 30, 1),
    driveEnv: Object.fromEntries(['GOOGLE_DRIVE_CLIENT_ID', 'GOOGLE_DRIVE_CLIENT_SECRET', 'GOOGLE_DRIVE_REFRESH_TOKEN', 'GOOGLE_DRIVE_ROOT_FOLDER_ID'].filter((k) => e[k]).map((k) => [k, e[k]])),
    // arquivar chats e bots finalizados ao fim de cada ciclo (painel.frota_arquivar_finalizados); `off` desliga
    arquivar: (e.MAQUINA_ARQUIVAR || 'on') !== 'off',
    arquivarHoras: inteiro(e.MAQUINA_ARQUIVAR_HORAS, 12, 1),
    slug: e.MAQUINA_SLUG || 'maquina-viva',
    bot: e.MAQUINA_BOT || 'grok-machine',
    projetoDaMaquina: e.MAQUINA_PROJETO || 'painel-a2a',
    host: os.hostname(),
  };
}

export function faltas(cfg) {
  return [['A2A_SUPABASE_URL', cfg.supabaseUrl], ['A2A_SUPABASE_KEY', cfg.supabaseChave]].filter(([, v]) => !v).map(([k]) => k);
}
