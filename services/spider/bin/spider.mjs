#!/usr/bin/env node
// Spider: a aplicação executável. `spider ajuda` lista os comandos.
import { carregarConfig, faltas } from '../src/config.mjs';
import { carregarChecagens, sondarTudo } from '../src/sondas.mjs';
import { executarRonda } from '../src/ronda.mjs';
import { rodarDaemon } from '../src/daemon.mjs';
import { revisaoDiaria } from '../src/ia.mjs';
import { emMarkdown, lerEstado } from '../src/relatorio.mjs';
import { escolherPedidos, pedirLogs, textoDoPedido } from '../src/pedidos.mjs';
import { dicaDoPlaybook, dicaEmTexto } from '../src/playbook.mjs';
import { criarRpc, log } from '../src/util.mjs';
import { TAREFAS_PESADAS, escolherDestino } from '../src/capacidade.mjs';
import { recursosDaMaquina } from '../src/sondas.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AJUDA = `Spider: lê os logs dos Diretores, pede o que falta, confere eficiência e fluxo e chama o agente de API Claude só no que o código não resolve.

  spider rodar                 fica no ar o tempo inteiro (sondas a cada 60 s, ronda a cada 5 min, revisão diária)
  spider ronda [--seco] [--json]
                               uma ronda agora e imprime o relatório (--seco: não grava, não pede log, não abre conversa)
  spider sondas                só as sondas dos serviços e os recursos da máquina
  spider status                o batimento da aplicação (estado.json) e a configuração em uso
  spider pedir-log <slug> [--seco]
                               pede o log de um agente agora (o texto do pedido sai com --seco)
  spider revisao [--seco]      a revisão diária com o agente de API Claude agora (--seco: mostra o tamanho do pedido)
  spider capacidade [tipo]     onde cada tarefa pesada deve rodar agora (VPS, VM do Colab ou adiar)
  spider construir-app [--agora]
                               constrói e publica o instalador do Windows onde há folga (VPS; Colab se a VPS estiver cheia)
  spider playbook <texto>      a linha do playbook que casa com o texto
  spider ajuda

Variáveis (só nomes; valores em /etc/spider/spider.env ou ~/.spider/env): A2A_SUPABASE_URL, A2A_SUPABASE_KEY, PAINEL_API_URL,
PAINEL_INTERNAL_KEY, SPIDER_SECO, SPIDER_JANELA_H, SPIDER_RONDA_MIN, SPIDER_SONDA_S, SPIDER_SILENCIO_MIN, SPIDER_PEDIR_LOGS,
SPIDER_PEDIR_LOG_MIN, SPIDER_PEDIR_LOG_MAX, SPIDER_PEDIR_LOG_CAMADAS, SPIDER_IA, SPIDER_REVISAO_HORA, SPIDER_SONDAS,
SPIDER_PASTA, SPIDER_CHECAGENS_DIR.`;

const [, , comando = 'ajuda', ...args] = process.argv;
const cfg = carregarConfig();
if (args.includes('--seco')) cfg.seco = true;
const rpc = criarRpc(cfg);
const checagensPadrao = fileURLToPath(new URL('../checagens', import.meta.url));

async function main() {
  const faltando = faltas(cfg);
  if (['rodar', 'ronda', 'pedir-log', 'revisao'].includes(comando) && faltando.length) {
    console.error(`Faltam credenciais: ${faltando.join(', ')} (ambiente, /etc/spider/spider.env ou ~/.spider/env).`);
    process.exit(2);
  }
  switch (comando) {
    case 'rodar': {
      const parar = new AbortController();
      for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { log('info', `recebi ${s}, encerrando`); parar.abort(); });
      await rodarDaemon({ cfg, rpc, parar });
      break;
    }
    case 'ronda': {
      const r = await executarRonda({ cfg, rpc, checagens: await carregarChecagens(cfg.checagensDir ?? checagensPadrao) });
      console.log(args.includes('--json') ? JSON.stringify({ ...r, dossie: undefined }, null, 2) : emMarkdown(r));
      process.exit(r.resumo.alerta ? 2 : r.resumo.aviso ? 1 : 0);
      break;
    }
    case 'sondas': {
      const { recursosDaMaquina, achadosDasSondas, achadosDosRecursos } = await import('../src/sondas.mjs');
      const sondas = await sondarTudo(cfg);
      const maquina = recursosDaMaquina(cfg);
      console.log(JSON.stringify({ sondas, maquina, achados: [...achadosDasSondas(sondas), ...achadosDosRecursos(maquina, cfg)] }, null, 2));
      break;
    }
    case 'status': {
      console.log(JSON.stringify({ estado: lerEstado(cfg.pasta), config: { ...cfg, supabaseKey: cfg.supabaseKey ? '(definida)' : '(falta)', chaveInterna: cfg.chaveInterna ? '(definida)' : '(falta)' } }, null, 2));
      break;
    }
    case 'pedir-log': {
      const slug = args.find((a) => !a.startsWith('--'));
      if (!slug) { console.error('Uso: spider pedir-log <slug do agente> [--seco]'); process.exit(2); }
      const alvo = { check: 'log_ausente', gravidade: 'aviso', alvo: slug, conserto: 'pedir_log', detalhe: `Pedido manual de log para ${slug}` };
      if (cfg.seco) { console.log(textoDoPedido(alvo)); break; }
      console.log(JSON.stringify(await pedirLogs([alvo], rpc, cfg), null, 2));
      break;
    }
    case 'revisao': {
      const r = await revisaoDiaria({ rpc, cfg });
      console.log(r.seco ? `Modo seco: o pedido teria ${r.tamanho} caracteres.\n\n${r.pedido.slice(0, 1500)}…` : `Conversa aberta: ${r.thread} (${r.tamanho} caracteres).`);
      break;
    }
    case 'capacidade':
    case 'construir-app': {
      const tipo = comando === 'construir-app' ? 'build-app-windows' : args.find((a) => !a.startsWith('--'));
      const maquina = recursosDaMaquina(cfg);
      let compute = null;
      try { compute = await rpc('list_compute', { p: { kind: 'vms' } }); } catch { /* sem credenciais ou sem rede: decide só pela VPS */ }
      const tipos = tipo ? [tipo] : TAREFAS_PESADAS.map((t) => t.tipo);
      const decisoes = tipos.map((t) => { const d = escolherDestino(t, { maquina, compute }, cfg); return { tipo: t, destino: d.destino, motivo: d.motivo }; });
      if (comando === 'capacidade') { console.log(JSON.stringify({ maquina, decisoes }, null, 2)); break; }
      const d = decisoes[0];
      if (d.destino !== 'vps' && !args.includes('--agora')) {
        console.error(`Não construo aqui agora: ${d.motivo}. Destino: ${d.destino}. (--agora força nesta máquina.)`);
        process.exit(3);
      }
      const script = fileURLToPath(new URL('../deploy/construir-app.sh', import.meta.url));
      process.exit(spawnSync('bash', [script, ...(args.includes('--colab') ? ['--colab'] : [])], { stdio: 'inherit' }).status ?? 1);
    }
    case 'playbook': {
      const dica = dicaDoPlaybook(args.join(' '));
      console.log(dica ? `${dica.nome}: ${dicaEmTexto(dica)}` : 'Nada no playbook casa com esse texto (acrescente a linha em src/playbook.mjs e em agentes/spider/TREINAMENTO.md).');
      break;
    }
    default:
      console.log(AJUDA);
  }
}

main().catch((e) => { log('erro', 'falha', { erro: String(e?.message ?? e) }); process.exit(2); });
