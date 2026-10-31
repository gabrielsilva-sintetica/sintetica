// Incidente (30/10): o agente da VPS subiu com `cache_ttl` "5m": a BASE expirava 5 min depois de cada conversa e a seguinte pagava ~US$ 0,57.
// Lê as linhas `agente_no_ar` do `painel-agente` (journal do usuário, 24 h) e confere: (1) cache_ttl diferente de "1h"; (2) `base_sha` ou
// `ferramentas_sha` que mudou de um boot para o outro (a próxima conversa grava a BASE de novo); (3) deploys em rajada (mais de 3 boots em 1 h)
// com conversa fria no mesmo dia, atribuindo a causa sozinho (ferramentas, BASE ou TTL). Só informa; nenhuma trava (R10, R13).
// O Fly não é lido aqui (o Spider da VPS não tem o flyctl): a comparação Fly × VPS fica para quem tiver os dois logs.
import { rodar } from '../src/util.mjs';

export const nome = 'cache-do-agente';

/** Parte pura: texto do journal → boots (`agente_no_ar`) em ordem de tempo. */
export function lerBoots(texto) {
  const boots = [];
  for (const l of String(texto ?? '').split('\n')) {
    const i = l.indexOf('{');
    if (i < 0 || !l.includes('agente_no_ar')) continue;
    try {
      const j = JSON.parse(l.slice(i));
      if (j.msg === 'agente_no_ar') boots.push({ ts: Date.parse(j.ts), ttl: j.cache_ttl, base: j.base_sha, ferramentas: j.ferramentas_sha });
    } catch { /* linha cortada */ }
  }
  return boots.filter((b) => Number.isFinite(b.ts)).sort((a, b) => a.ts - b.ts);
}

/** Parte pura: boots + nº de conversas frias nas últimas 24 h → achados. */
export function avaliar(boots, frias = 0) {
  const achados = [];
  if (!boots.length) return achados;
  const ultimo = boots[boots.length - 1];
  if (ultimo.ttl && ultimo.ttl !== '1h') {
    achados.push({ gravidade: 'aviso', alvo: 'cache_ttl', conserto: 'nenhum', detalhe: `o agente do chat está com cache_ttl "${ultimo.ttl}" (o padrão do método é 1h)`,
      causa: 'variável de cache do agente fora do padrão na VPS: a BASE expira minutos depois de cada conversa e a seguinte regrava (~US$ 0,57)', correcao: 'ajustar a variável de TTL do painel-agente para 1h e reiniciar (o env fica em ~/.sintetica/painel-prod.env)' });
  }
  const mudancas = [];
  for (let i = 1; i < boots.length; i++) {
    const a = boots[i - 1], b = boots[i];
    const o = [b.base && a.base && b.base !== a.base && 'BASE', b.ferramentas && a.ferramentas && b.ferramentas !== a.ferramentas && 'ferramentas', b.ttl !== a.ttl && 'TTL'].filter(Boolean);
    if (o.length) mudancas.push({ ts: b.ts, o });
  }
  if (mudancas.length) {
    const quais = [...new Set(mudancas.flatMap((m) => m.o))];
    achados.push({ gravidade: 'info', alvo: 'boot_do_agente', conserto: 'nenhum', detalhe: `entre boots do agente nas últimas 24 h mudou: ${quais.join(', ')}. A próxima conversa depois de cada mudança grava a BASE de novo`,
      causa: `${quais.join(' e ')} diferente entre dois boots`, correcao: 'agrupar mudanças de BASE e de ferramentas em um deploy só (cache:atualizar em lote)' });
  }
  let rajada = false;
  for (let i = 0; i < boots.length; i++) if (boots.filter((b) => b.ts >= boots[i].ts && b.ts < boots[i].ts + 3600e3).length > 3) rajada = true;
  if (rajada && frias > 0) {
    const causa = mudancas.some((m) => m.o.includes('ferramentas')) ? 'a lista de ferramentas mudou' : mudancas.some((m) => m.o.includes('BASE')) ? 'a BASE mudou'
      : ultimo.ttl && ultimo.ttl !== '1h' ? `o TTL é "${ultimo.ttl}" e expira entre conversas` : 'reinícios sem mudança de BASE ou ferramentas: o cache de 1 h deveria segurar, então foi o TTL (1 h sem uso) ou o renovador parado';
    achados.push({ gravidade: 'aviso', alvo: 'deploys_em_rajada', conserto: 'nenhum', detalhe: `mais de 3 boots do agente em 1 h e ${frias} conversa(s) fria(s) nas últimas 24 h. Causa atribuída: ${causa}`,
      causa, correcao: 'juntar os deploys do agente em um só por hora e conferir `cache_ttl` e o renovador (linha de TREINAMENTO sobre cache frio)' });
  }
  return achados;
}

export async function checar({ rpc }) {
  if (process.platform !== 'linux') return [];
  const r = await rodar('journalctl', ['--user', '-u', 'painel-agente', '--since', '24 hours ago', '--no-pager', '-o', 'cat'], { timeoutMs: 20_000 });
  const boots = lerBoots(r.saida);
  if (!boots.length) return [];
  let frias = 0;
  try { frias = ((await rpc('eficiencia_relatorio', { p_dias: 1 }))?.conversas ?? []).filter((c) => c.fria).length; } catch { /* sem o relatório: só as duas primeiras regras */ }
  return avaliar(boots, frias);
}
