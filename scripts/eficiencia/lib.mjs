// Biblioteca mínima dos scripts de eficiência (sem dependência, Node 20+): lê as credenciais do ambiente (só nomes aqui),
// chama as funções do schema painel por RPC (a porta dos agentes) e formata o resultado em Markdown.
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Variável do ambiente ou, na falta, dos arquivos locais de credencial (~/.a2a/env e ~/.sintetica/*.env). */
export function lerVariavel(nome, { env = process.env, home = os.homedir() } = {}) {
  if (env[nome]) return env[nome];
  const arquivos = [
    path.join(env.A2A_CONFIG_DIR || path.join(home, '.a2a'), 'env'),
    path.join(home, '.sintetica', 'painel-supabase-a2.env.local'),
    path.join(home, '.sintetica', 'painel-prod.env'),
  ];
  for (const arq of arquivos) {
    if (!existsSync(arq)) continue;
    const linha = readFileSync(arq, 'utf8').split(/\r?\n/).find((l) => l.startsWith(`${nome}=`));
    if (linha) return linha.slice(nome.length + 1).trim().replace(/^["']|["']$/g, '');
  }
  return undefined;
}

/** Chama `painel.<funcao>` por RPC com a chave de serviço (a mesma do CLI a2a). Corpo: parâmetros nomeados da função. */
export async function rpc(funcao, corpo = {}, { fetchImpl = fetch, env = process.env, home = os.homedir() } = {}) {
  const url = lerVariavel('A2A_SUPABASE_URL', { env, home });
  const chave = lerVariavel('A2A_SUPABASE_KEY', { env, home });
  if (!url || !chave) throw new Error('Faltam A2A_SUPABASE_URL e A2A_SUPABASE_KEY (ambiente ou ~/.a2a/env).');
  const r = await fetchImpl(`${url.replace(/\/+$/, '')}/rest/v1/rpc/${funcao}`, {
    method: 'POST',
    headers: { apikey: chave, Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json', 'Content-Profile': 'painel', 'Accept-Profile': 'painel' },
    body: JSON.stringify(corpo),
  });
  const texto = await r.text();
  let dados;
  try { dados = texto ? JSON.parse(texto) : null; } catch { dados = texto; }
  if (!r.ok) throw new Error(`RPC ${funcao} respondeu ${r.status}: ${typeof dados === 'object' ? dados?.message ?? JSON.stringify(dados) : dados}`);
  return dados;
}

const usd = (n) => `US$ ${Number(n ?? 0).toFixed(2)}`;
const pct = (n) => (n == null ? '-' : `${Number(n).toFixed(1)}%`);

/** Relatório de custo e cache (resultado de `painel.eficiencia_relatorio`) em Markdown. */
export function relatorioEmMarkdown(r) {
  const t = r.total ?? {};
  const linhas = [];
  linhas.push(`# Custo e cache do Vega: últimos ${r.dias} dia(s)`);
  linhas.push('');
  linhas.push(`- **Total:** ${usd(t.usd)} em ${t.chamadas ?? 0} chamadas e ${t.conversas ?? 0} conversas; cache lido em ${pct(t.cache_lido_pct)} da entrada.`);
  const fracaoFrias = t.usd > 0 ? (100 * t.usd_frias) / t.usd : 0;
  linhas.push(`- **Chamadas frias** (gravaram a BASE inteira): ${t.frias ?? 0}, ${usd(t.usd_frias)} (${fracaoFrias.toFixed(0)}% do gasto).`);
  linhas.push('');
  linhas.push('## Por dia (Brasília)');
  linhas.push('| Dia | Chamadas | Conversas | US$ | Cache lido | Frias |');
  linhas.push('|---|---:|---:|---:|---:|---:|');
  for (const d of r.por_dia ?? []) linhas.push(`| ${d.dia} | ${d.chamadas} | ${d.conversas} | ${Number(d.usd).toFixed(2)} | ${pct(d.cache_lido_pct)} | ${d.frias} |`);
  linhas.push('');
  linhas.push('## Por modelo e finalidade');
  linhas.push('| Modelo | Finalidade | Chamadas | US$ |');
  linhas.push('|---|---|---:|---:|');
  for (const m of r.por_modelo ?? []) linhas.push(`| ${m.modelo} | ${m.purpose} | ${m.chamadas} | ${Number(m.usd).toFixed(2)} |`);
  linhas.push('');
  linhas.push('## Por tipo de conversa');
  linhas.push('| Tipo | Conversas | Chamadas | US$ |');
  linhas.push('|---|---:|---:|---:|');
  for (const m of r.por_tipo_de_conversa ?? []) linhas.push(`| ${m.tipo} | ${m.conversas} | ${m.chamadas} | ${Number(m.usd).toFixed(2)} |`);
  const frias = (r.conversas ?? []).filter((c) => c.fria);
  linhas.push('');
  linhas.push(`## Conversas que começaram com o cache frio (${frias.length})`);
  if (frias.length) {
    linhas.push('| Início | Conversa | Chamadas | US$ | Gravou na 1ª |');
    linhas.push('|---|---|---:|---:|---:|');
    for (const c of frias) linhas.push(`| ${c.inicio} | ${c.titulo} | ${c.chamadas} | ${Number(c.usd).toFixed(2)} | ${c.primeira_gravou} |`);
  } else {
    linhas.push('Nenhuma.');
  }
  return linhas.join('\n');
}

const ICONE = { alerta: 'ALERTA', aviso: 'aviso', info: 'info' };

/** Varredura de saúde (resultado de `painel.saude_varredura`) em Markdown. */
export function varreduraEmMarkdown(v) {
  const res = v.resumo ?? {};
  const linhas = [`# Varredura de saúde (${v.gerado_em})`, '', `${res.alerta ?? 0} alerta(s), ${res.aviso ?? 0} aviso(s), ${res.info ?? 0} informação(ões).`, ''];
  const ordem = { alerta: 0, aviso: 1, info: 2 };
  const achados = [...(v.achados ?? [])].sort((a, b) => (ordem[a.gravidade] ?? 9) - (ordem[b.gravidade] ?? 9));
  for (const a of achados) linhas.push(`- **${ICONE[a.gravidade] ?? a.gravidade}** \`${a.check}\` ${a.alvo ? `(${a.alvo}) ` : ''}${a.detalhe} → ${a.conserto === 'ia' ? 'precisa de IA ou de gente' : a.conserto}`);
  return linhas.join('\n');
}

/** Consertos por código que a varredura pode aplicar sozinha: nome do achado → ação de `painel.saude_consertar`. */
export const CONSERTOS_POR_CODIGO = {
  'codigo:marcar_offline': 'marcar_offline',
  'codigo:destravar_rotina': 'destravar_rotina',
  'codigo:encerrar_execucao_parada': 'encerrar_execucao_parada',
};

/** Ações distintas a aplicar para uma lista de achados. */
export function acoesDeConserto(achados) {
  return [...new Set((achados ?? []).map((a) => CONSERTOS_POR_CODIGO[a.conserto]).filter(Boolean))];
}
