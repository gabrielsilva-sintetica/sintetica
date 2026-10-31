// Incidente (31/10): o pooler do Supabase em modo sessão (15 vagas) lotou ("max clients reached in session mode") com a
// painel-api do Fly e da VPS segurando conexões e o mapa do Spider em rajada; o painel cancelou consultas por tempo.
// Lê `painel.saude_conexoes` e avisa antes de lotar. Só informa; nenhuma trava (R10, R13).
export const nome = 'pool-do-banco';

/** Parte pura: retrato das conexões → achados. `vagas` = tamanho do pooler em modo sessão (15 no plano atual). */
export function avaliar(c, vagas = 15) {
  if (!c) return [];
  const achados = [];
  const pooler = Number(c.pooler ?? 0);
  if (pooler >= vagas - 3) {
    achados.push({ gravidade: pooler >= vagas ? 'alerta' : 'aviso', alvo: 'pooler', conserto: 'nenhum',
      detalhe: `pooler do banco com ${pooler} de ${vagas} conexões (${c.pooler_ativas ?? 0} ativas): perto de lotar`,
      causa: `por origem: ${JSON.stringify(c.por_origem ?? {})}`,
      correcao: 'ver quem segura conexão parada (painel-api: até 6 por instância; scripts: fechar a conexão) e as leituras pesadas sem cache (painel.cache_leve)' });
  }
  if (Number(c.transacoes_paradas ?? 0) >= 3) {
    achados.push({ gravidade: 'aviso', alvo: 'transacoes_paradas', conserto: 'nenhum',
      detalhe: `${c.transacoes_paradas} transações paradas há mais de 20 s ("idle in transaction"): sinal de banco ou cliente sobrecarregado`,
      causa: 'cliente abriu transação e não terminou (PostgREST esperando, script interrompido)', correcao: 'ver saude_conexoes().por_origem' });
  }
  return achados;
}

export async function checar({ rpc }) {
  let c;
  try { c = await rpc('saude_conexoes', {}); } catch { return []; }
  return avaliar(c);
}
