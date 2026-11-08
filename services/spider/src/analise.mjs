// Os analisadores do Spider: funções puras (dossiê → achados), sem rede, sem relógio escondido (o `agora` entra por
// parâmetro) e sem nenhuma trava: só apontam. Cada achado: { check, gravidade: alerta|aviso|info, alvo, detalhe,
// conserto: 'pedir_log' | 'ia' | 'codigo:<nome>' | 'nenhum', dica? }.
//
// O dossiê vem de `painel.spider_logs(p)` (migration 20261030340000): agentes, erros_repetidos, filas, repetidos,
// paralelismo, regras_suspeitas, mensagens. As perguntas que o Gabriel fez (30/10/2026) e onde cada uma é respondida:
//  - "os Diretores estão mandando log?"                          → silencio
//  - "regras de eficiência estão sendo seguidas?"               → erros, execucoes, repetidos (+ revisão diária com IA)
//  - "dá para melhorar com multiplicidade de fluxo?"            → fluxo
//  - "foram criadas regras erradas?"                            → regras (frases restritivas sem origem; o Gabriel decide)
//  - "algum processo poderia ser melhor?"                       → latencia, repetidos, execucoes (+ revisão diária com IA)
//  - "algum debugging pode acontecer por máquina interna?"      → sondas e checagens (sondas.mjs), playbook (playbook.mjs)
import { dicaDoPlaybook, dicaEmTexto } from './playbook.mjs';
import { cortar, hashCurto, minutosDesde } from './util.mjs';

const ATIVOS = new Set(['busy', 'online']);

/** Diretores (e quem a config mandar) que trabalham ou têm fila aberta e não mandaram nenhum log há `silencioMin`. */
export function silencio(d, cfg, agora = Date.now()) {
  const filas = new Map((d.filas ?? []).map((f) => [f.alvo, f]));
  const achados = [];
  for (const a of d.agentes ?? []) {
    if (!ATIVOS.has(a.status)) continue;
    const visto = minutosDesde(a.ultimo_sinal, agora);
    if (visto === null || visto > 120) continue; // sem sinal há horas é o `agente_preso` da varredura de saúde
    const f = filas.get(a.slug);
    const filaAberta = !!f && (f.abertos > 0 || f.aceitos > 0);
    const comRun = (a.execucoes?.total ?? 0) > 0; // runs da janela (o dossiê não separa "ativo")
    // busy sem run, sem comando em andamento e fila vazia é agente ocioso: não há o que logar
    if (a.status === 'busy' && !comRun && !filaAberta) continue;
    const trabalhando = a.status === 'busy' || filaAberta;
    if (!trabalhando) continue;
    const ultimo = Math.max(Date.parse(a.ultimo_evento_em ?? '') || 0, Date.parse(a.ultima_mensagem_em ?? '') || 0);
    const quieto = ultimo ? (agora - ultimo) / 60000 : Infinity;
    if (quieto < cfg.silencioMin) continue;
    const desde = Number.isFinite(quieto) ? `há ${Math.round(quieto)} min` : `nas últimas ${d.janela?.horas ?? '?'} h`;
    const pedivel = cfg.pedirLogCamadas.includes(a.camada);
    achados.push({
      check: 'log_ausente', gravidade: 'aviso', alvo: a.slug,
      detalhe: `${a.nome ?? a.slug} (${a.camada}) está ${a.status === 'busy' ? 'trabalhando' : 'com fila aberta'} e não mandou nenhum log ${desde}`,
      conserto: pedivel ? 'pedir_log' : 'nenhum',
    });
  }
  return achados;
}

/** Erros e avisos que se repetem nos eventos: debugging candidato, com a dica do playbook anexada. */
export function erros(d) {
  return (d.erros_repetidos ?? [])
    .filter((e) => e.n >= 3)
    .map((e) => {
      const dica = dicaDoPlaybook(`${e.chave} ${e.exemplo}`);
      return {
        check: 'erro_repetido', gravidade: e.n >= 10 ? 'alerta' : 'aviso', alvo: `${e.agente}:${hashCurto(e.chave)}`,
        detalhe: `${e.agente}: "${cortar(e.exemplo ?? e.chave, 200)}" repetiu ${e.n} vezes (de ${e.primeira} a ${e.ultima}). ${dicaEmTexto(dica)}`.trim(),
        conserto: 'ia', dica: dica?.nome,
      };
    });
}

/** Execuções falhando, conta no limite e bloqueios: onde o fluxo está perdendo trabalho. */
export function execucoes(d) {
  const achados = [];
  for (const a of d.agentes ?? []) {
    const x = a.execucoes ?? {};
    if (x.total >= 4 && x.erro / x.total >= 0.5) {
      achados.push({ check: 'execucoes_falhando', gravidade: 'aviso', alvo: a.slug, conserto: 'ia',
        detalhe: `${a.nome ?? a.slug}: ${x.erro} de ${x.total} execuções terminaram em erro na janela` });
    }
    if (x.limite >= 2) {
      achados.push({ check: 'limite_de_conta', gravidade: 'aviso', alvo: a.slug, conserto: 'ia',
        detalhe: `${a.nome ?? a.slug}: ${x.limite} execuções bateram o limite da conta. Toda conta aceita muitas sessões: um chat novo, uma worktree e uma branch por frente, ou a conta vizinha da faixa` });
    }
    if (x.bloqueadas >= 3) {
      achados.push({ check: 'execucoes_bloqueadas', gravidade: 'info', alvo: a.slug, conserto: 'nenhum',
        detalhe: `${a.nome ?? a.slug}: ${x.bloqueadas} execuções ficaram bloqueadas na janela` });
    }
  }
  return achados;
}

/** Multiplicidade de fluxo: fila aberta enquanto os agentes que o bot hospeda estão parados; latência fora do normal. */
export function fluxo(d) {
  const achados = [];
  for (const p of d.paralelismo ?? []) {
    if (p.abertos >= 2 && p.ociosos >= 1) {
      achados.push({
        check: 'fluxo_sequencial', gravidade: p.abertos >= 3 && p.ociosos >= 2 ? 'aviso' : 'info', alvo: p.bot, conserto: 'ia',
        detalhe: `${p.nome ?? p.bot} tem ${p.abertos} comandos abertos e ${p.ociosos} de ${p.agentes} agentes parados: dá para distribuir em paralelo (um chat novo, uma worktree e uma branch por frente) em vez de esperar em fila`,
      });
    }
  }
  for (const f of d.filas ?? []) {
    if (f.conclusao_p50_s > 0 && f.conclusao_p95_s > 3 * f.conclusao_p50_s && f.conclusao_p95_s > 1800) {
      achados.push({
        check: 'latencia_alta', gravidade: 'info', alvo: f.alvo, conserto: 'nenhum',
        detalhe: `${f.nome ?? f.alvo}: conclusão p50 ${Math.round(f.conclusao_p50_s / 60)} min e p95 ${Math.round(f.conclusao_p95_s / 60)} min (cauda longa: alguns pedidos esperam muito mais que o normal)`,
      });
    }
    if (f.falhos >= 3) {
      achados.push({ check: 'comandos_falhando', gravidade: 'aviso', alvo: f.alvo, conserto: 'ia',
        detalhe: `${f.nome ?? f.alvo}: ${f.falhos} comandos falharam ou expiraram na janela` });
    }
  }
  return achados;
}

/** O mesmo pedido, palavra por palavra, ao mesmo agente: resposta perdida, instrução ambígua ou trabalho em dobro. */
export function repetidos(d) {
  return (d.repetidos ?? [])
    .filter((r) => r.n >= 2)
    .map((r) => ({
      check: 'pedido_repetido', gravidade: r.n >= 3 ? 'aviso' : 'info', alvo: `${r.agente}:${hashCurto(r.trecho)}`,
      conserto: r.n >= 3 ? 'ia' : 'nenhum',
      detalhe: `${r.agente} recebeu o mesmo pedido ${r.n} vezes (${r.autor}): "${cortar(r.trecho, 140)}". Possível resposta perdida, pedido ambíguo ou trabalho em dobro`,
    }));
}

/** Frases restritivas em notas e fichas sem o Gabriel como origem (R13). Só informa: quem decide é ele. */
export function regras(d) {
  // as fichas do Manual de Bordo já passaram pela limpeza de regras sem origem (migration 259000): só as notas dos agentes entram
  return (d.regras_suspeitas ?? []).filter((r) => String(r.fonte).startsWith('memoria:')).map((r) => ({
    check: 'regra_sem_origem', gravidade: 'info', alvo: `${r.fonte}:${hashCurto(r.chave ?? r.trecho)}`, conserto: 'nenhum',
    detalhe: `${r.fonte} ("${cortar(r.titulo ?? r.chave, 60)}") tem uma frase restritiva sem o Gabriel como origem: "${cortar(r.trecho, 160)}". Conferir com ele se foi combinada (R13)`,
  }));
}

/** Tudo o que o dossiê mostra, na ordem de gravidade. */
export function analisarDossie(d, cfg, agora = Date.now()) {
  const peso = { alerta: 0, aviso: 1, info: 2 };
  return [...silencio(d, cfg, agora), ...erros(d), ...execucoes(d), ...fluxo(d), ...repetidos(d), ...regras(d)]
    .sort((a, b) => peso[a.gravidade] - peso[b.gravidade]);
}

/** Resumo numérico de uma lista de achados. */
export function resumir(achados) {
  const r = { alerta: 0, aviso: 0, info: 0, total: achados.length };
  for (const a of achados) r[a.gravidade] = (r[a.gravidade] ?? 0) + 1;
  return r;
}
