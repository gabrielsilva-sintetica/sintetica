// Auditoria da máquina viva da galáxia (services/maquina-viva, GVI frente 5, 31/10): o ciclo parou de rodar, corpos com
// erro, peça presa em "gerando" ou seção que a galáxia deveria ter e a fábrica não sabe desenhar. Lê o estado.json que
// cada ciclo grava em ~/.sintetica/maquina-viva (o Spider roda com o mesmo usuário `sintetica`).
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const nome = 'maquina-viva';

/** Parte pura: estado do último ciclo → achados. `limiteMin`: o timer roda a cada 20 min e um ciclo longo dura horas. */
export function avaliar(estado, agora = Date.now(), limiteMin = 600) {
  if (!estado) return [];
  const achados = [];
  const idade = (agora - Date.parse(estado.ultimoCiclo)) / 60000;
  if (idade > limiteMin) {
    achados.push({ gravidade: 'aviso', alvo: 'maquina-viva', conserto: 'ia', detalhe: `a máquina viva não fecha um ciclo há ${Math.round(idade / 60)} h`,
      causa: 'maquina-viva.timer parado, ciclo preso esperando a fila da VPS ou a fábrica', correcao: 'systemctl --user status maquina-viva.timer maquina-viva; journalctl --user -u maquina-viva -n 80' });
  }
  for (const f of (estado.feitos || []).filter((x) => !x.ok)) {
    achados.push({ gravidade: 'aviso', alvo: f.corpo, conserto: 'ia', detalhe: `a máquina viva não conseguiu criar ${f.corpo}: ${String(f.erro).slice(0, 300)}`,
      causa: 'fábrica de peças, Oficina GPT ou pirâmide falhando', correcao: 'node services/maquina-viva/bin/maquina-viva.mjs ciclo --so <corpo>; journalctl --user -u maquina-viva' });
  }
  if ((estado.semFamilia || []).length) {
    achados.push({ gravidade: 'info', alvo: 'fabrica-de-pecas', detalhe: `corpos sem família na fábrica: ${estado.semFamilia.join(', ')}` });
  }
  return achados;
}

export async function checar() {
  const arq = path.join(process.env.MAQUINA_PASTA || path.join(os.homedir(), '.sintetica', 'maquina-viva'), 'estado.json');
  if (!existsSync(arq)) return [];
  return avaliar(JSON.parse(readFileSync(arq, 'utf8')));
}
