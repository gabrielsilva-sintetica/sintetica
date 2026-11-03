#!/usr/bin/env node
// Spider: a aplicação executável. `spider ajuda` lista os comandos.
import { carregarConfig, faltas, problemasDaContaNova } from '../src/config.mjs';
import { carregarChecagens, sondarTudo } from '../src/sondas.mjs';
import { executarRonda } from '../src/ronda.mjs';
import { rodarDaemon } from '../src/daemon.mjs';
import { revisaoDiaria } from '../src/ia.mjs';
import { emMarkdown, gravarEstado, lerEstado } from '../src/relatorio.mjs';
import { achadosNovos, acordar } from '../src/gerenciado.mjs';
import { resumir } from '../src/analise.mjs';
import { escolherPedidos, pedirLogs, textoDoPedido } from '../src/pedidos.mjs';
import { dicaDoPlaybook, dicaEmTexto } from '../src/playbook.mjs';
import { criarRpc, log } from '../src/util.mjs';
import { TAREFAS_PESADAS, argsDoScript, delegarAoColab, escolherDestino, tipoDeConstruir } from '../src/capacidade.mjs';
import { recursosDaMaquina } from '../src/sondas.mjs';
import { spawnSync } from 'node:child_process';
import { executarAuditor } from '../src/auditor.mjs';
import { cacarBugs } from '../src/caca.mjs';
import { lerConsertos } from '../src/conserto.mjs';
import { auditarPrompts } from '../src/auditoria-prompts.mjs';
import { fileURLToPath } from 'node:url';
import { execucaoDeClaude, registrarExecucao } from '../src/execucoes.mjs';

const AJUDA = `Spider: lê os logs dos Diretores, pede o que falta, confere eficiência e fluxo e chama o agente de API Claude só no que o código não resolve.

  spider rodar                 fica no ar o tempo inteiro (sondas a cada 60 s, ronda a cada 5 min, revisão diária)
  spider ronda [--seco] [--json]
                               uma ronda agora e imprime o relatório (--seco: não grava, não pede log, não abre conversa)
  spider sondas                só as sondas dos serviços e os recursos da máquina
  spider status                o batimento da aplicação (estado.json) e a configuração em uso
  spider pedir-log <slug> [--seco]
                               pede o log de um agente agora (o texto do pedido sai com --seco)
  spider revisao [--seco]      a revisão diária com o agente de API Claude agora (--seco: mostra o tamanho do pedido)
  spider gerenciado [ronda|achado]
                               acorda o Spider gerenciado agora (Claude Platform, pelo Atlas) com a ronda dele ou os achados novos
  spider capacidade [tipo]     onde cada tarefa pesada deve rodar agora (VPS, VM do Colab ou adiar)
  spider construir-app [windows|android] [--agora]
                               constrói e publica o instalador do Windows (padrão) ou o APK do Android onde há folga (VPS; Colab se a VPS estiver cheia)
  spider auditar [--seco] [--json]
                               um ciclo do auditor agora: prompts, BASE, custo, caça; sem --seco abre UM conserto (claude -p, branch spider/*)
  spider prompts               só a auditoria de prompts (sem rede, sem conserto)
  spider caca [--seco]         roda agora os testes e linters da frota (--seco: mostra os comandos sem rodar)
  spider propostas             os consertos propostos e o estado de cada branch spider/*
  spider playbook <texto>      a linha do playbook que casa com o texto
  spider ajuda

Variáveis (só nomes; valores em /etc/spider/spider.env ou ~/.spider/env): A2A_SUPABASE_URL, A2A_SUPABASE_KEY, PAINEL_API_URL,
PAINEL_INTERNAL_KEY, SPIDER_SECO, SPIDER_JANELA_H, SPIDER_RONDA_MIN, SPIDER_SONDA_S, SPIDER_SILENCIO_MIN, SPIDER_PEDIR_LOGS,
SPIDER_PEDIR_LOG_MIN, SPIDER_PEDIR_LOG_MAX, SPIDER_PEDIR_LOG_CAMADAS, SPIDER_IA, SPIDER_REVISAO_HORA, SPIDER_SONDAS,
SPIDER_PASTA, SPIDER_CHECAGENS_DIR, SPIDER_REPO, SPIDER_AUDITOR_MIN, SPIDER_CONSERTOS, SPIDER_CONSERTO_DIR, SPIDER_CONSERTO_PUSH,
SPIDER_CONSERTO_POR_DIA, SPIDER_CONSERTO_TENTATIVAS, SPIDER_CONSERTO_MIN, SPIDER_CONSERTO_MODELO, SPIDER_CLAUDE_BIN, SPIDER_CACA, SPIDER_CACA_HORA,
ANTHROPIC_API_KEY_SPIDER, SPIDER_GERENCIADO, SPIDER_GERENCIADO_ESTADO, SPIDER_GERENCIADO_MIN, SPIDER_GERENCIADO_ACHADO_MIN,
SPIDER_GERENCIADO_TURNO_S, SPIDER_GERENCIADO_TETO_CENTAVOS.`;

const [, , comando = 'ajuda', ...args] = process.argv;
const cfg = carregarConfig();
if (args.includes('--seco')) cfg.seco = true;
const rpc = criarRpc(cfg);
const checagensPadrao = fileURLToPath(new URL('../checagens', import.meta.url));

async function main() {
  const faltando = faltas(cfg);
  if (['rodar', 'ronda', 'pedir-log', 'revisao', 'auditar', 'caca'].includes(comando) && faltando.length) {
    console.error(`Faltam credenciais: ${faltando.join(', ')} (ambiente, /etc/spider/spider.env ou ~/.spider/env).`);
    process.exit(2);
  }
  const contaNova = problemasDaContaNova(cfg);
  if (contaNova.length && comando !== 'ajuda') {
    console.error(`Trava da conta nova: ${contaNova.join('; ')}.`);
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
    case 'gerenciado': {
      // um turno agora; a ronda de código vai em modo seco (não grava casos), só para levar os achados
      const motivo = args.find((a) => !a.startsWith('--')) ?? 'ronda';
      const r = await executarRonda({ cfg: { ...cfg, seco: true }, rpc, checagens: await carregarChecagens(cfg.checagensDir ?? checagensPadrao) });
      const estado = lerEstado(cfg.pasta);
      const abertos = r.achados.filter((a) => a.gravidade === 'alerta' || a.gravidade === 'aviso');
      const t = await acordar({ cfg, rpc, estado, motivo, achados: motivo === 'achado' ? achadosNovos(r.achados, estado.gerenciado?.vistos) : abertos });
      gravarEstado(cfg.pasta, estado);
      console.log(t.seco ? t.texto : `${t.texto}\n\n[parada ${t.parada} · US$ ${t.custo_usd.toFixed(4)} · Atlas ${t.atlas.chamadas} pedido(s), US$ ${t.atlas.custo_usd.toFixed(4)} · conselheiro ${t.conselheiro ? 'sim' : 'não'} · sessão ${t.sessao}]`);
      break;
    }
    case 'revisao': {
      const r = await revisaoDiaria({ rpc, cfg });
      console.log(r.seco ? `Modo seco: o pedido teria ${r.tamanho} caracteres.\n\n${r.pedido.slice(0, 1500)}…` : `Conversa aberta: ${r.thread} (${r.tamanho} caracteres).`);
      break;
    }
    case 'capacidade':
    case 'construir-app': {
      const tipo = comando === 'construir-app' ? tipoDeConstruir(args) : args.find((a) => !a.startsWith('--'));
      const maquina = recursosDaMaquina(cfg);
      let compute = null;
      try { compute = await rpc('list_compute', { p: { kind: 'vms' } }); } catch { /* sem credenciais ou sem rede: decide só pela VPS */ }
      const tipos = tipo ? [tipo] : TAREFAS_PESADAS.map((t) => t.tipo);
      const escolhas = tipos.map((t) => escolherDestino(t, { maquina, compute }, cfg));
      const decisoes = escolhas.map((d, i) => ({ tipo: tipos[i], destino: d.destino, motivo: d.motivo }));
      if (comando === 'capacidade') { console.log(JSON.stringify({ maquina, decisoes }, null, 2)); break; }
      const d = decisoes[0];
      const inicio = Date.now();
      // Decisão e execução ficam em painel.spider_execucoes (tipo `construir-app`, achado = tarefa, alvo = destino).
      const registrar = (resultado, detalhe) => registrarExecucao(rpc, cfg, execucaoDeClaude({ tipo: 'construir-app', achado: d.tipo, alvo: d.destino, inicio, ms: Date.now() - inicio, resultado, detalhe }));
      if (d.destino.startsWith('colab:') && !args.includes('--agora')) {
        const r = await delegarAoColab(rpc, escolhas[0]);
        await registrar('delegado', d.motivo);
        console.log(`Delegado à VM do Colab (${d.destino}): ${d.motivo}. Comando ${r?.command_id ?? r?.id ?? JSON.stringify(r)}.`);
        break;
      }
      if (d.destino !== 'vps' && !args.includes('--agora')) {
        await registrar('adiado', d.motivo);
        console.error(`Não construo aqui agora: ${d.motivo}. Destino: ${d.destino}. (--agora força nesta máquina.)`);
        process.exit(3);
      }
      const tarefa = escolhas[0].tarefa;
      if (!tarefa?.script) { console.error(`Sem script de build para ${d.tipo}.`); process.exit(2); }
      const script = fileURLToPath(new URL(`../${tarefa.script}`, import.meta.url));
      const status = spawnSync('bash', [script, ...argsDoScript(tarefa, args)], { stdio: 'inherit' }).status ?? 1;
      await registrar(status === 0 ? 'ok' : 'falhou', `${d.motivo}; saída ${status}`);
      process.exit(status);
    }
    case 'auditar': {
      const r = await executarAuditor({ cfg, rpc });
      console.log(args.includes('--json') ? JSON.stringify(r, null, 2) : emMarkdown({ ...r, resumo: resumir(r.achados), sondas: [], pedidos: [], seco: cfg.seco }));
      if (r.conserto) console.log('Conserto:', JSON.stringify(r.conserto));
      if (r.erros.length) console.log('Erros do auditor:', r.erros.join('; '));
      break;
    }
    case 'prompts': {
      const a = auditarPrompts(cfg.repo);
      const NL = String.fromCharCode(10);
      console.log(a.length ? a.map((x) => [`[${x.gravidade}] ${x.check} (${x.alvo}): ${x.detalhe}`, `    causa: ${x.causa ?? '-'}`, `    correção: ${x.correcao ?? '-'}`].join(NL)).join(NL) : 'Nenhum desvio nos prompts auditados.');
      break;
    }
    case 'caca': {
      const { COMANDOS } = await import('../src/caca.mjs');
      if (cfg.seco) { console.log(COMANDOS.map((c) => `${c.pasta}: ${c.cmd} ${c.args.join(' ')}`).join(String.fromCharCode(10))); break; }
      const c = await cacarBugs({ cfg, rpc });
      console.log(JSON.stringify(c, null, 2));
      process.exit(c.achados.length ? 1 : 0);
      break;
    }
    case 'propostas': {
      const e = lerConsertos(cfg);
      console.log(Object.keys(e).length ? Object.entries(e).map(([b, x]) => `${b}: ${x.estado}${x.commit ? ' (' + x.commit + ')' : ''} — ${x.check} em ${x.alvo}`).join(String.fromCharCode(10)) : 'Nenhum conserto ainda.');
      break;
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
