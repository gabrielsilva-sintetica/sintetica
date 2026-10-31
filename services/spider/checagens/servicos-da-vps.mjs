// Incidente: serviço da VPS parado sem ninguém ver (painel-api, agente do chat, Diretor, timers de atualização, backup e memória).
// Lê `systemctl --user` do usuário que roda o Spider (XDG_RUNTIME_DIR vem do spider.service). Só roda onde há systemctl.
import { rodar } from '../src/util.mjs';

export const nome = 'servicos-da-vps';
const SERVICOS = ['painel-api', 'painel-agente', 'diretor-vps'];
const TIMERS = ['atualizar-repos.timer', 'backup-drive.timer', 'memoria-indexar.timer', 'varredura-saude.timer', 'maquina-viva.timer'];

/** Parte pura: o texto de `systemctl --user is-active a b c` (um estado por linha) → achados. */
export function interpretar(unidades, saida) {
  const estados = String(saida ?? '').trim().split('\n');
  return unidades.map((u, i) => [u, estados[i] ?? 'desconhecido']).filter(([, e]) => e !== 'active' && e !== 'waiting')
    .map(([u, e]) => ({ gravidade: 'alerta', alvo: u, conserto: 'ia', detalhe: `${u} está "${e}" na VPS`, causa: 'unidade systemd parada ou falhando', correcao: `journalctl --user -u ${u} -n 50; systemctl --user restart ${u}` }));
}

export async function checar() {
  if (process.platform !== 'linux') return [];
  const unidades = [...SERVICOS, ...TIMERS];
  const r = await rodar('systemctl', ['--user', 'is-active', ...unidades], { timeoutMs: 15_000 });
  if (!r.saida.trim()) return []; // sem barramento de usuário (ex.: rodando em outra máquina): não é achado
  return interpretar(unidades, r.saida);
}
