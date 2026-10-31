// Incidente em potencial: o login do Claude Code da VPS cair (o modo conserto e os Diretores dependem dele; `claude -p` na assinatura).
// `claude auth status` não gasta nada: devolve JSON com `loggedIn`. Só roda se o programa existir.
import { rodar } from '../src/util.mjs';

export const nome = 'claude-code-logado';

/** Parte pura: a saída de `claude auth status` → achado ou null. */
export function interpretar(saida, codigo = 0) {
  let j = null;
  try { j = JSON.parse(saida); } catch { /* texto: cai no código de saída */ }
  const logado = j ? j.loggedIn === true : true; // sem JSON não dá para afirmar: não acusa
  return logado ? null : { gravidade: 'alerta', alvo: 'claude-code', conserto: 'nenhum', detalhe: 'o Claude Code da VPS não está logado: o modo conserto e os Diretores param',
    causa: 'sessão da conta Claude expirada ou revogada', correcao: 'entrar na VPS (ssh, tmux attach -t diretor) e rodar `claude` para refazer o login (só o Gabriel pode autorizar a conta)' };
}

export async function checar({ cfg }) {
  const r = await rodar(cfg.claudeBin ?? 'claude', ['auth', 'status'], { timeoutMs: 20_000 });
  if (r.codigo === 127 || /ENOENT/.test(r.erro)) return []; // sem Claude Code nesta máquina
  const a = interpretar(r.saida, r.codigo);
  return a ? [a] : [];
}
