// Ampliação das peças no Colab (T4), pedida pela máquina viva (receita agentes/colab/receitas/ESRGAN.md, do Estúdio Wan):
// medido em 31/10, 11,8 s e 13,3 s por peça de 1080 para 4096 na T4, contra ~6 min na CPU da VPS (que chegou a carga 27 com várias
// juntas). Troca pelo Drive do painel: a VPS sobe `pecas-ampliacao/entrada/<id>.png`, pede ao `colab-vm` (talk_to_agent,
// intent machine_job) que o operador rode o script, e espera `pecas-ampliacao/saida/<id>.png`. Sem resposta no prazo, o
// chamador amplia na CPU como antes. O script de rodada roda no computador do operador (Git Bash + WSL com o CLI colab).
import fs from 'node:fs';
import path from 'node:path';
import { rodar } from './linha.mjs';

export const PASTA_ENTRADA = 'pecas-ampliacao/entrada';
export const PASTA_SAIDA = 'pecas-ampliacao/saida';
export const PEDIDO_AO_COLAB = 'Ampliar as peças da galáxia que estão em pecas-ampliacao/entrada do Drive: bash agentes/colab/receitas/ampliar_pelo_drive.sh 4096 (receita agentes/colab/receitas/ESRGAN.md). Ao terminar, registre com a2a colab job upsert ampliar-pecas.';

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Envia a vista ao Colab e espera a ampliada. Devolve { ok, arquivo, segundos } ou { ok: false, erro } (o chamador cai na CPU).
 * `executar` e `dormirImpl` existem para os testes.
 */
export async function ampliarNoColab({ cfg, sb, id, vista, destino, lado = 4096, log = () => {}, executar = rodar, dormirImpl = dormir }) {
  const inicio = Date.now();
  const tmp = path.join(cfg.pasta, 'colab', id);
  fs.mkdirSync(tmp, { recursive: true });
  const entrada = path.join(tmp, `${id}.png`);
  fs.copyFileSync(vista, entrada);
  const env = cfg.driveEnv;
  const drive = (script, args, min = 10) => executar(cfg.python, ['-X', 'utf8', path.join(cfg.raiz, 'scripts/pecas', script), ...args], { env, timeoutMin: min, cwd: cfg.raiz });

  const sobe = await drive('drive_subir.py', [PASTA_ENTRADA, entrada]);
  if (!sobe.ok) return { ok: false, erro: `Drive (subir): ${(sobe.err || sobe.out).trim().slice(-200)}` };
  try {
    await sb.rpc('talk_to_agent', {
      agent: cfg.colabAgente, intent: 'machine_job', author: cfg.slug, text: PEDIDO_AO_COLAB,
      context: { origem: cfg.slug, tarefa: 'pecas-da-galaxia', peca: id, lado },
    });
  } catch (e) {
    return { ok: false, erro: `pedido ao ${cfg.colabAgente}: ${e.message}` };
  }
  log('colab.pedido', { id, agente: cfg.colabAgente });

  const fim = Date.now() + cfg.colabEsperaMin * 60_000;
  const saida = path.join(tmp, 'saida');
  fs.mkdirSync(saida, { recursive: true });
  while (Date.now() < fim) {
    await dormirImpl(cfg.colabPassoS * 1000);
    const b = await drive('drive_baixar.py', [PASTA_SAIDA, saida, '--nomes', `${id}.png`]);
    const arq = path.join(saida, `${id}.png`);
    if (b.ok && fs.existsSync(arq) && fs.statSync(arq).size > 0) {
      fs.copyFileSync(arq, destino);
      return { ok: true, arquivo: destino, segundos: Math.round((Date.now() - inicio) / 1000) };
    }
  }
  return { ok: false, erro: `o Colab não devolveu ${id}.png em ${cfg.colabEsperaMin} min (entrada fica no Drive para a próxima rodada)` };
}
