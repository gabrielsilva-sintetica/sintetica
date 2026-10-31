// O laço: `paralelo` vagas, cada uma reivindica um pedido, roda o Claude Code, manda batimento e devolve a saída.
import { rodarClaude } from './claude.mjs';
import { blocosDoEdwin, promptDoAgente } from './prompts.mjs';

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
export const log = (...a) => console.log(new Date().toISOString(), ...a);

/** Executa um pedido já reivindicado e o conclui na API. Nunca lança: o erro vira conclusão com erro. */
export async function executarPedido(cfg, api, pedido, vaga = 'v0') {
  const t0 = Date.now();
  const modelo = cfg.modelos[pedido.agente];
  let sessaoAtual = pedido.sessao || null;
  const bat = setInterval(() => api.batimento(pedido.id, sessaoAtual).catch((e) => log('batimento falhou:', e.message)), cfg.batimentoS * 1000);
  bat.unref?.();
  try {
    let r = null;
    if (pedido.sessao && pedido.tentativas > 1) {
      // retomada: continua a sessão que parou; se ela não existir mais, começa limpo
      r = await rodarClaude(cfg, { prompt: 'Continue de onde parou e entregue o resultado final no formato pedido.', repo: pedido.repo, modelo, retomar: pedido.sessao });
      if (!r.ok) r = null;
    }
    if (!r) r = await rodarClaude(cfg, { prompt: promptDoAgente(pedido), repo: pedido.repo, modelo });
    sessaoAtual = r.sessao;
    const corpo = {
      id: pedido.id, sessao: r.sessao, saida: r.result ?? r.parcial ?? '', erro: r.ok ? null : r.erro,
      duracao_ms: Date.now() - t0, tokens_entrada: r.tokensEntrada || 0, tokens_saida: r.tokensSaida || 0,
      custo_estimado_usd: r.custo || 0, modelo: r.modelo || modelo,
    };
    if (pedido.agente === 'edwin' && r.ok) {
      const blocos = blocosDoEdwin(r.result || '');
      if (blocos) corpo.blocos = blocos;
    }
    await api.concluir(corpo);
    log(`[${vaga}] ${pedido.agente} ${pedido.id.slice(0, 8)} ${r.ok ? 'feito' : 'erro'} em ${Math.round(corpo.duracao_ms / 1000)} s`);
    return corpo;
  } catch (e) {
    log(`[${vaga}] ${pedido.id.slice(0, 8)} falhou ao concluir:`, e.message);
    await api.concluir({ id: pedido.id, erro: String(e.message).slice(0, 1500), duracao_ms: Date.now() - t0 }).catch(() => {});
    return null;
  } finally {
    clearInterval(bat);
  }
}

export async function rodarLaco(cfg, api, { parar = { valor: false }, uma = false } = {}) {
  const vagas = Array.from({ length: cfg.paralelo }, (_, i) => (async () => {
    const nome = `${cfg.nome}/v${i}`;
    while (!parar.valor) {
      let pedido = null;
      try { pedido = await api.reivindicar(nome); } catch (e) { log(`[v${i}] reivindicar falhou:`, e.message); }
      if (!pedido) {
        if (uma) return;
        await dormir(cfg.pollS * 1000);
        continue;
      }
      log(`[v${i}] reivindicou ${pedido.agente} ${pedido.id.slice(0, 8)} (${pedido.repo}, tentativa ${pedido.tentativas}): ${pedido.titulo}`);
      await executarPedido(cfg, api, pedido, `v${i}`);
    }
  })());
  await Promise.all(vagas);
}
