// O auditor: um ciclo reúne o que audita sozinho (prompts, BASE, custo e cache, a última caça a bugs), põe causa provável e
// correção proposta em cada achado e, quando o achado é de prompt, ficha, regra, script ou código da frota, abre UM conserto
// por ciclo (modo conserto: `claude -p` na VPS, branch `spider/<achado>`, proposta). O ciclo devolve os achados para a ronda
// entregar aos casos do painel a cada 5 min (o ciclo da painel-api resolve o caso que não é visto em 15 min, então a ronda
// precisa renovar). Código antes de IA: tudo aqui é determinístico, só o conserto usa o Claude Code (assinatura).
import { existsSync } from 'node:fs';
import { auditarBase, auditarPrompts } from './auditoria-prompts.mjs';
import { auditarCusto } from './auditoria-custo.mjs';
import { reconferirCaca } from './caca.mjs';
import { consertar, consertavel, gravarConsertos, lerConsertos, nomeDaBranch, notaDaProposta, podeAbrir, propostasPendentes } from './conserto.mjs';
import { reenviarPendentes } from './execucoes.mjs';
import { dicaDoPlaybook } from './playbook.mjs';
import { log } from './util.mjs';

/** Completa causa provável e correção a partir do playbook quando o achado ainda não as traz. */
export function enriquecer(achado) {
  if ((achado.causa && achado.correcao) || achado.tipo || /^(base_|custo_|cache_|prompt_|spider_|bug_)/.test(achado.check)) return achado;
  const dica = dicaDoPlaybook(`${achado.check} ${achado.detalhe}`);
  if (!dica) return achado;
  return { ...achado, causa: achado.causa ?? dica.causa, correcao: achado.correcao ?? dica.conserto };
}

const peso = { alerta: 0, aviso: 1, info: 2 };

export async function executarAuditor({ cfg, rpc, run, agora = Date.now(), consertarFn = consertar }) {
  const inicio = Date.now();
  const achados = [];
  const erros = [];
  const comRepo = cfg.repo && existsSync(cfg.repo);
  if (!comRepo) erros.push(`repositório da frota não encontrado em ${cfg.repo} (SPIDER_REPO)`);

  // 1. auditorias determinísticas
  if (comRepo) {
    try { achados.push(...auditarPrompts(cfg.repo), ...auditarBase(cfg.repo)); } catch (e) { erros.push(`prompts: ${String(e?.message ?? e)}`); }
  }
  try { achados.push(...auditarCusto(await rpc('eficiencia_relatorio', { p_dias: 1 }), { agora })); } catch (e) { erros.push(`custo: ${String(e?.message ?? e)}`); }
  // A falha da caça vale até passar: reconfere só o que falhou (no máximo a cada 30 min); o que passou sai e o caso fecha sozinho.
  let caca = null;
  try { caca = await reconferirCaca({ cfg, rpc, run, agora }); } catch (e) { erros.push(`caça: ${String(e?.message ?? e)}`); }
  if (caca?.vigente) achados.push(...(caca.achados ?? []));

  // 2. a fila local de execuções que não chegou ao painel
  try { await reenviarPendentes(rpc, cfg); } catch { /* segue */ }

  // 3. conserto (um por ciclo) e as notas das propostas que esperam o Gabriel
  const estado = lerConsertos(cfg);
  let conserto = null;
  const candidatos = achados.filter(consertavel).sort((a, b) => peso[a.gravidade] - peso[b.gravidade]);
  if (comRepo && !cfg.seco) {
    for (const a of candidatos) {
      const p = podeAbrir(a, estado, cfg, agora);
      if (!p.ok) continue;
      const tentativas = estado[nomeDaBranch(a)]?.tentativas ?? 0;
      log('info', 'conserto: abrindo', { check: a.check, alvo: a.alvo });
      const reg = await consertarFn(a, { cfg, rpc, run, agora, tentativasAnteriores: tentativas });
      estado[reg.branch] = reg;
      conserto = { branch: reg.branch, resultado: reg.estado };
      break;
    }
    const pendentes = comRepo ? await propostasPendentes(cfg, estado) : [];
    gravarConsertos(cfg, estado);
    achados.push(...pendentes.map(notaDaProposta));
  }

  const completos = achados.map(enriquecer).sort((a, b) => peso[a.gravidade] - peso[b.gravidade]);
  const aberta = Object.values(estado).filter((e) => e.estado === 'proposta').length;
  return { em: new Date(agora).toISOString(), achados: completos, conserto, propostasAbertas: aberta, erros, duracaoMs: Date.now() - inicio };
}
