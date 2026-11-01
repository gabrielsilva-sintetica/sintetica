// O daemon: roda o tempo inteiro. Três relógios independentes, cada um com o próprio tratamento de erro (um que falha
// nunca derruba os outros) e recuo crescente quando a rede cai:
//  - sondas (SPIDER_SONDA_S, 60 s): serviços no ar? Se um serviço virar de ok para fora, a ronda sai na hora;
//  - ronda (SPIDER_RONDA_MIN, 5 min): logs, achados, pedidos de log, casos e histórico;
//  - revisão diária (SPIDER_REVISAO_HORA, Brasília): o agente de API Claude lê o dossiê de 24 h e responde as seis perguntas;
//  - auditor (SPIDER_AUDITOR_MIN, 30 min): prompts, BASE, custo e cache; abre UM conserto por ciclo (claude -p na VPS, branch spider/*);
//  - caça a bugs (SPIDER_CACA_HORA, 04:30): testes e linters da frota; falha vira achado e, se tem conserto, proposta.
// Encerra limpo com SIGTERM/SIGINT (systemd, Docker). O batimento fica em estado.json (`spider status`).
import { carregarChecagens, sondarTudo } from './sondas.mjs';
import { executarRonda } from './ronda.mjs';
import { deveRevisar, revisaoDiaria } from './ia.mjs';
import { emMarkdown, gravarEstado, guardarRelatorio, lerEstado } from './relatorio.mjs';
import { fileURLToPath } from 'node:url';
import { executarAuditor } from './auditor.mjs';
import { cacarBugs, deveCacar } from './caca.mjs';
import { emBrasilia, log } from './util.mjs';

export async function rodarDaemon({ cfg, rpc, fetchImpl = fetch, parar = new AbortController() }) {
  const checagens = await carregarChecagens(cfg.checagensDir ?? fileURLToPath(new URL('../checagens', import.meta.url)));
  let estado = lerEstado(cfg.pasta);
  estado.iniciouEm = new Date().toISOString();
  let ultimasSondas = [];
  let falhasSeguidas = 0;
  let rondaEmCurso = false;
  const achadosRecentes = [];
  let doAuditor = { achados: [] }; // o que o auditor achou no último ciclo: a ronda renova nos casos a cada 5 min
  let auditorEmCurso = false;

  const salvar = () => gravarEstado(cfg.pasta, estado);
  const rodarRonda = async (motivo) => {
    if (rondaEmCurso) return;
    rondaEmCurso = true;
    try {
      const r = await executarRonda({ cfg, rpc, checagens, fetchImpl, sondas: ultimasSondas.length ? ultimasSondas : null, extras: doAuditor.achados });
      guardarRelatorio(cfg.pasta, emMarkdown(r));
      achadosRecentes.unshift(...r.achados.filter((a) => a.gravidade !== 'info'));
      achadosRecentes.length = Math.min(achadosRecentes.length, 60);
      estado = { ...estado, rondas: (estado.rondas ?? 0) + 1, ultimaRondaEm: r.em, ultimoResumo: r.resumo, ultimaDuracaoMs: r.duracaoMs, ultimosPedidos: r.pedidos.map((p) => p.alvo) };
      falhasSeguidas = 0;
      log('info', 'ronda', { motivo, ...r.resumo, pedidos: r.pedidos.length, casos: r.casos, ms: r.duracaoMs });
      if (deveRevisar(estado, cfg)) {
        try {
          const rev = await revisaoDiaria({ rpc, cfg, achadosRecentes, fetchImpl });
          estado.ultimaRevisaoDia = emBrasilia().dia;
          estado.ultimaRevisaoThread = rev.thread ?? null;
          log('info', rev.api ? 'revisão diária feita pela API (conta nova)' : 'revisão diária aberta', { thread: rev.thread, tamanho: rev.tamanho, custo_usd: rev.custo });
        } catch (e) {
          log('erro', 'revisão diária falhou', { erro: String(e?.message ?? e) });
        }
      }
    } catch (e) {
      falhasSeguidas += 1;
      log('erro', 'ronda falhou', { erro: String(e?.message ?? e), falhasSeguidas });
    } finally {
      rondaEmCurso = false;
      salvar();
    }
  };

  const relogioDasSondas = async () => {
    while (!parar.signal.aborted) {
      try {
        const antes = new Map(ultimasSondas.map((s) => [s.nome, s.ok]));
        ultimasSondas = await sondarTudo(cfg, fetchImpl);
        const caiu = ultimasSondas.filter((s) => !s.ok && antes.get(s.nome) === true);
        estado = { ...estado, ultimaSondaEm: new Date().toISOString(), sondas: ultimasSondas.map((s) => ({ nome: s.nome, ok: s.ok, ms: s.ms })) };
        if (caiu.length) { log('erro', 'serviço caiu', { servicos: caiu.map((s) => s.nome) }); void rodarRonda('serviço caiu'); }
      } catch (e) {
        log('erro', 'sondas falharam', { erro: String(e?.message ?? e) });
      }
      await esperar(cfg.sondaSeg * 1000, parar.signal);
    }
  };

  const relogioDaRonda = async () => {
    await rodarRonda('início');
    while (!parar.signal.aborted) {
      const recuo = Math.min(falhasSeguidas, 5) * 60_000; // rede ruim: espera um minuto a mais por falha, até 5
      await esperar(cfg.rondaMin * 60_000 + recuo, parar.signal);
      if (!parar.signal.aborted) await rodarRonda('relógio');
    }
  };

  const rodarAuditor = async () => {
    if (auditorEmCurso) return;
    auditorEmCurso = true;
    try {
      doAuditor = await executarAuditor({ cfg, rpc });
      estado = { ...estado, ultimoAuditorEm: doAuditor.em, auditor: { achados: doAuditor.achados.length, propostasAbertas: doAuditor.propostasAbertas, conserto: doAuditor.conserto, erros: doAuditor.erros } };
      log('info', 'auditor', { achados: doAuditor.achados.length, propostasAbertas: doAuditor.propostasAbertas, conserto: doAuditor.conserto, erros: doAuditor.erros, ms: doAuditor.duracaoMs });
    } catch (e) {
      log('erro', 'auditor falhou', { erro: String(e?.message ?? e) });
    } finally { auditorEmCurso = false; salvar(); }
  };

  const relogioDoAuditor = async () => {
    await esperar(20_000, parar.signal); // deixa a primeira ronda sair antes
    while (!parar.signal.aborted) {
      await rodarAuditor();
      await esperar(cfg.auditorMin * 60_000, parar.signal);
    }
  };

  const relogioDaCaca = async () => {
    while (!parar.signal.aborted) {
      try {
        if (deveCacar(cfg)) {
          const c = await cacarBugs({ cfg, rpc });
          estado = { ...estado, ultimaCacaEm: c.em, caca: { ok: c.resultados.filter((r) => r.ok).length, falhou: c.achados.length } };
          log('info', 'caça a bugs', { comandos: c.resultados.length, falhas: c.achados.length, ms: c.ms });
          salvar();
          void rodarAuditor(); // falha da caça vira achado e, se tem conserto, proposta
        }
      } catch (e) { log('erro', 'caça a bugs falhou', { erro: String(e?.message ?? e) }); }
      await esperar(60_000, parar.signal);
    }
  };

  log('info', 'Spider no ar', { janelaH: cfg.janelaHoras, rondaMin: cfg.rondaMin, sondaS: cfg.sondaSeg, seco: cfg.seco, ia: cfg.ia, pedirLogs: cfg.pedirLogs, repo: cfg.repo, consertos: cfg.consertos, auditorMin: cfg.auditorMin, cacaHora: cfg.cacaHora, checagens: checagens.map((c) => c.nome) });
  salvar();
  await Promise.all([relogioDasSondas(), relogioDaRonda(), relogioDoAuditor(), relogioDaCaca()]);
  log('info', 'Spider encerrado');
  salvar();
}

/** Espera `ms`, mas acorda na hora se pedirem para parar. */
function esperar(ms, sinal) {
  return new Promise((resolve) => {
    if (sinal.aborted) return resolve();
    const t = setTimeout(resolve, ms);
    sinal.addEventListener('abort', () => { clearTimeout(t); resolve(); }, { once: true });
  });
}

