// Avisar o Supabase: a máquina viva é um agente da frota (Indústria, kind cloud_vm, pendurado no Grok Machine) e cada
// ciclo e cada peça são execuções dela (painel.ingest_event: run_started, progress, run_ended | error). A execução de uma
// peça leva o projeto da peça, para a galáxia mostrar a máquina agindo no planeta certo.
import crypto from 'node:crypto';

export function criarFrota(cfg, sb, { seco = false, log = () => {} } = {}) {
  let seq = 0;
  let registrado = null;

  async function registrarAgente(status, descricao) {
    const agente = {
      bot: cfg.bot, kind: 'cloud_vm', name: 'Máquina viva da galáxia', slug: cfg.slug, project: cfg.projetoDaMaquina, status,
      description: descricao || 'Serviço da VPS que percebe projeto ou seção nova e cria os corpos da galáxia: brief, fábrica de peças, pirâmide e manifesto.',
      external_ref: `${cfg.host}:maquina-viva.timer`, metadata: { servico: 'services/maquina-viva', host: cfg.host },
    };
    if (seco) return log('frota.agente', agente);
    return sb.rpc('upsert_hosted_agent', agente);
  }

  /** Abre uma execução e devolve funções para avançar e fechar. */
  function execucao({ projeto, resumo, dados = {} }) {
    const run = crypto.randomUUID();
    const enviar = async (type, summary, extra = {}) => {
      // o agente precisa existir antes do primeiro evento (ingest_event recusa agente desconhecido)
      registrado ??= registrarAgente('busy').catch((e) => log('frota.agente.falhou', { erro: e.message }));
      await registrado;
      seq += 1;
      const ev = {
        schema: 'a2a.event.v1', type, agent: cfg.slug, project: projeto || cfg.projetoDaMaquina, run_id: run,
        reporter: { agent: cfg.slug, host: cfg.host }, summary: String(summary).slice(0, 280),
        idempotency_key: `${cfg.slug}:${run}:${type}:${seq}`,
        data: { tool: 'cloud_vm', servico: 'maquina-viva', state: 'working', ...dados, ...extra }, ...(type === 'error' ? { severity: 'error' } : {}),
      };
      if (seco) return log('frota.evento', ev);
      try { await sb.rpc('ingest_event', ev); } catch (e) { log('frota.falhou', { type, erro: e.message }); }
    };
    return {
      run,
      comecar: () => enviar('run_started', resumo),
      progresso: (texto, extra) => enviar('progress', texto, extra),
      fim: (texto, extra) => enviar('run_ended', texto, extra),
      erro: (texto, extra) => enviar('error', texto, { state: 'error', ...extra }),
    };
  }

  return { registrarAgente, execucao };
}
