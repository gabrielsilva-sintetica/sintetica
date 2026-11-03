// Configuração do Spider: tudo vem do ambiente ou de arquivos de credencial fora do Git (só os NOMES aparecem aqui).
// Ordem de busca de cada variável: ambiente > $SPIDER_ENV_FILE > /etc/spider/spider.env > ~/.spider/env > ~/.a2a/env >
// ~/.sintetica/painel-supabase-a2.env.local > ~/.sintetica/painel-prod.env (os dois últimos existem na máquina do Gabriel).
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function arquivosDeCredencial({ env = process.env, home = os.homedir() } = {}) {
  return [
    env.SPIDER_ENV_FILE,
    '/etc/spider/spider.env',
    path.join(home, '.spider', 'env'),
    path.join(home, '.a2a', 'env'),
    path.join(home, '.sintetica', 'painel-supabase-a2.env.local'),
    path.join(home, '.sintetica', 'painel-prod.env'),
  ].filter(Boolean);
}

/** Variável do ambiente ou, na falta, do primeiro arquivo de credencial que a tenha. */
export function lerVariavel(nome, { env = process.env, home = os.homedir(), ler = (a) => (existsSync(a) ? readFileSync(a, 'utf8') : null) } = {}) {
  if (env[nome] !== undefined && env[nome] !== '') return env[nome];
  for (const arq of arquivosDeCredencial({ env, home })) {
    const texto = ler(arq);
    if (!texto) continue;
    const linha = texto.split(/\r?\n/).find((l) => l.startsWith(`${nome}=`));
    if (linha) return linha.slice(nome.length + 1).trim().replace(/^["']|["']$/g, '');
  }
  return undefined;
}

const LIGADO = new Set(['1', 'true', 'sim', 'on', 'yes']);
const DESLIGADO = new Set(['0', 'false', 'nao', 'não', 'off', 'no']);

/** `nome=url` separados por vírgula → [{nome, url}]. */
export function lerSondas(texto) {
  if (!texto) return [];
  return texto
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const i = x.indexOf('=');
      return i > 0 ? { nome: x.slice(0, i).trim(), url: x.slice(i + 1).trim() } : { nome: x, url: x };
    });
}

export function carregarConfig({ env = process.env, home = os.homedir(), ler } = {}) {
  const opcoes = { env, home, ...(ler ? { ler } : {}) };
  const v = (nome, padrao) => lerVariavel(nome, opcoes) ?? padrao;
  const num = (nome, padrao) => {
    const x = Number(v(nome));
    return Number.isFinite(x) && x > 0 ? x : padrao;
  };
  const ligado = (nome, padrao) => {
    const t = String(v(nome, padrao ? 'on' : 'off')).toLowerCase();
    return LIGADO.has(t) ? true : DESLIGADO.has(t) ? false : padrao;
  };
  const supabaseUrl = v('A2A_SUPABASE_URL');
  const painelApi = String(v('PAINEL_API_URL', 'https://sintetica-painel.fly.dev')).replace(/\/+$/, '');
  const painelWeb = String(v('SPIDER_PAINEL_WEB', 'https://sintetica-painel-olive.vercel.app')).replace(/\/+$/, '');
  const sondasExtras = lerSondas(v('SPIDER_SONDAS'));
  return {
    supabaseUrl,
    supabaseKey: v('A2A_SUPABASE_KEY'),
    painelApi,
    painelWeb,
    chaveInterna: v('PAINEL_INTERNAL_KEY'),
    /** modo seco: lê e analisa, mas não grava, não pede log e não abre conversa */
    seco: ligado('SPIDER_SECO', false),
    janelaHoras: num('SPIDER_JANELA_H', 6),
    rondaMin: num('SPIDER_RONDA_MIN', 5),
    sondaSeg: num('SPIDER_SONDA_S', 60),
    /** agente trabalhando sem nenhum log há tantos minutos → o Spider pede o log */
    silencioMin: num('SPIDER_SILENCIO_MIN', 45),
    pedirLogs: ligado('SPIDER_PEDIR_LOGS', true),
    pedirLogMin: num('SPIDER_PEDIR_LOG_MIN', 120),
    pedirLogPorRonda: num('SPIDER_PEDIR_LOG_MAX', 3),
    pedirLogCamadas: String(v('SPIDER_PEDIR_LOG_CAMADAS', 'diretor')).split(',').map((x) => x.trim()).filter(Boolean),
    ia: ligado('SPIDER_IA', true),
    /** Chave da conta nova da API (Fernando) para a análise do próprio Spider (revisão diária). Sem ela, a revisão vai pela fila da VPS. */
    apiChave: v('ANTHROPIC_API_KEY_SPIDER'),
    /** Trava de boot: com `SPIDER_EXIGE_CONTA_VEGA=1`, o Spider só roda com a chave da conta nova e nunca cai no Vega nem na conta da Distilla. */
    exigeContaNova: ligado('SPIDER_EXIGE_CONTA_VEGA', false),
    /** chave da conta da Distilla (a atual), só para conferir que a do Spider é outra */
    apiChaveDistilla: v('ANTHROPIC_API_KEY'),
    apiModelo: String(v('SPIDER_API_MODELO', 'claude-sonnet-5-5')),
    /** esforço do modelo (os modelos novos não têm orçamento de pensamento: `output_config.effort`); médio, como a conversa do Spider sempre foi */
    apiEsforco: String(v('SPIDER_API_ESFORCO', 'low')),
    /** hora (Brasília) da revisão diária de eficiência e fluxo com o agente de API Claude */
    revisaoHora: String(v('SPIDER_REVISAO_HORA', '07:15')),
    pasta: v('SPIDER_PASTA', path.join(home, '.spider')),
    discoPct: num('SPIDER_DISCO_PCT', 90),
    memoriaPct: num('SPIDER_MEMORIA_PCT', 92),
    cargaDelegar: num('SPIDER_CARGA_DELEGAR', 1.5),
    memoriaDelegar: num('SPIDER_MEMORIA_DELEGAR', 85),
    sondas: [
      { nome: 'painel-web', url: `${painelWeb}/login` },
      { nome: 'painel-api', url: `${painelApi}/readyz` },
      ...(supabaseUrl ? [{ nome: 'supabase', url: `${String(supabaseUrl).replace(/\/+$/, '')}/rest/v1/`, cabecalhos: 'supabase' }] : []),
      ...sondasExtras,
    ],
    checagensDir: v('SPIDER_CHECAGENS_DIR'),
    // ---- auditor constante (repositório da frota na VPS, modo conserto, caça a bugs). Todos são padrões de ritmo, em variável.
    repo: v('SPIDER_REPO', '/srv/sintetica/sintetica'),
    auditorMin: num('SPIDER_AUDITOR_MIN', 30),
    /** modo conserto: `claude -p` na VPS (assinatura) numa branch spider/<achado>; o resultado é proposta, nunca merge */
    consertos: ligado('SPIDER_CONSERTOS', true),
    consertoDir: v('SPIDER_CONSERTO_DIR', '/srv/sintetica/spider-consertos'),
    consertoPush: ligado('SPIDER_CONSERTO_PUSH', true),
    consertoPorDia: num('SPIDER_CONSERTO_POR_DIA', 6),
    consertoTentativas: num('SPIDER_CONSERTO_TENTATIVAS', 2),
    consertoMin: num('SPIDER_CONSERTO_MIN', 25),
    // Spider = depuração (pedido do Gabriel, 01/11): Sonnet em esforço mínimo; sem a variável, o Claude Code caía no Opus
    consertoModelo: v('SPIDER_CONSERTO_MODELO') || 'sonnet',
    consertoEsforco: v('SPIDER_CONSERTO_ESFORCO') || 'low',
    claudeBin: v('SPIDER_CLAUDE_BIN', 'claude'),
    /** caça a bugs: hora (Brasília) em que roda testes e linters da frota */
    cacaHora: String(v('SPIDER_CACA_HORA', '04:30')),
    caca: ligado('SPIDER_CACA', true),
    // ---- Spider gerenciado (Claude Platform, conta do Fernando), acordado por este daemon (03/11). Padrões de ritmo, em variável.
    gerenciado: ligado('SPIDER_GERENCIADO', true),
    gerenciadoEstado: v('SPIDER_GERENCIADO_ESTADO', path.join(v('SPIDER_REPO', '/srv/sintetica/sintetica'), 'agentes', 'camadas-piloto', 'estado.json')),
    /** a ronda do agente gerenciado (minutos); a ronda de código (5 min) o acorda antes quando acha algo novo */
    gerenciadoMin: num('SPIDER_GERENCIADO_MIN', 240),
    /** achados novos da ronda de código esperam tanto para irem juntos ao agente (minutos) */
    gerenciadoAchadoMin: num('SPIDER_GERENCIADO_ACHADO_MIN', 15),
    gerenciadoTurnoS: num('SPIDER_GERENCIADO_TURNO_S', 300),
    /** orçamento da sessão do dia na plataforma, em centavos de dólar */
    gerenciadoTetoCentavos: num('SPIDER_GERENCIADO_TETO_CENTAVOS', 300),
  };
}

/** Trava `SPIDER_EXIGE_CONTA_VEGA=1`: problemas que impedem o Spider de subir (lista vazia = ok). */
export function problemasDaContaNova(cfg) {
  if (!cfg.exigeContaNova) return [];
  const p = [];
  if (!cfg.apiChave) p.push('SPIDER_EXIGE_CONTA_VEGA=1 mas ANTHROPIC_API_KEY_SPIDER está ausente');
  else if (cfg.apiChaveDistilla && cfg.apiChave === cfg.apiChaveDistilla) p.push('SPIDER_EXIGE_CONTA_VEGA=1 mas ANTHROPIC_API_KEY_SPIDER é igual à chave da Distilla (ANTHROPIC_API_KEY)');
  return p;
}

/** Falta alguma credencial indispensável? (devolve a lista de nomes) */
export function faltas(cfg) {
  const f = [];
  if (!cfg.supabaseUrl) f.push('A2A_SUPABASE_URL');
  if (!cfg.supabaseKey) f.push('A2A_SUPABASE_KEY');
  return f;
}
