// Testes da lógica pura do Vega (B8-2, B8-3, B8-4, B8-6, B8-7 e a máquina de estados). Rodar: npm test -w packages/vega
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { ESTADOS_DE_PROGRESSO, TIPOS_DE_EVENTO, type EventoVivo } from '../src/tipos.ts';
import { reacaoDoEvento, tabelaDeReacoes, eventoDoStream } from '../src/reacoes.ts';
import { criarOrcamentoDePiada, falaDeSegredo, INTERVALO_MINIMO_MS } from '../src/piadas.ts';
import { criarMaquina, limpar, proximaRevisaoEmMs, resolver, sinalizar, PERMANENCIA_MINIMA_MS } from '../src/maquina.ts';
import { lerPreferencias, salvarPreferencias, PREFERENCIAS_PADRAO, CHAVE_DAS_PREFERENCIAS } from '../src/preferencias.ts';
import { CARGA_MS, CARGA_VAZIA, processarTecla, segredoDoGesto, type EstadoDaCarga, type Tecla } from '../src/segredos.ts';
import { tituloComPendencias } from '../src/aba.ts';

const PACOTE = path.resolve(import.meta.dirname, '..');

describe('reações aos eventos do contrato 02 (B8-2)', () => {
  // [evento, estado esperado, efeito esperado]
  const esperado: [EventoVivo, string | null, string | null][] = [
    [{ type: 'run_started' }, 'pensando', null],
    [{ type: 'progress', data: { state: 'working' } }, 'pensando', null],
    [{ type: 'progress', data: { state: 'waiting' } }, 'esperando_voce', null],
    [{ type: 'progress', data: { state: 'blocked' } }, 'esperando_voce', null],
    [{ type: 'progress', data: { state: 'idle' } }, 'repouso', null],
    [{ type: 'progress', data: { state: 'limit_reached' } }, 'erro', 'garra_caiu'],
    [{ type: 'progress', data: { state: 'error' } }, 'erro', 'garra_caiu'],
    [{ type: 'run_ended' }, 'concluido', 'golpe'],
    [{ type: 'run_ended', severity: 'error' }, 'erro', 'garra_caiu'],
    [{ type: 'error' }, 'erro', 'garra_caiu'],
    [{ type: 'blocked' }, 'esperando_voce', null],
    [{ type: 'account_limit_reached' }, 'erro', 'garra_caiu'],
    [{ type: 'account_switched' }, 'pensando', 'garra_volta'],
    [{ type: 'commit_made' }, 'concluido', null],
    [{ type: 'continuity_saved' }, null, null],
    [{ type: 'audit_finding', severity: 'warning' }, 'esperando_voce', null],
    [{ type: 'audit_finding', severity: 'info' }, null, null],
    [{ type: 'packet_claimed', data: { tool: 'grok_bot' } }, 'roteando', null],
    [{ type: 'packet_completed' }, 'concluido', 'golpe'],
    [{ type: 'packet_failed' }, 'erro', 'garra_caiu'],
    [{ type: 'cursor_run' }, 'roteando', null],
    [{ type: 'colab_job' }, 'roteando', null],
    [{ type: 'command_ack' }, null, null],
    [{ type: 'note' }, null, null],
    [{ type: 'note', severity: 'critical' }, 'erro', 'mascara'],
    [{ type: 'packet_completed', severity: 'critical' }, 'erro', 'mascara'],
  ];

  for (const [evento, estado, efeito] of esperado) {
    it(`${evento.type}${evento.data?.state ? ` · ${evento.data.state}` : ''}${evento.severity ? ` (${evento.severity})` : ''} → ${estado ?? 'nenhuma'}`, () => {
      const r = reacaoDoEvento(evento);
      assert.equal(r.estado, estado);
      assert.equal(r.efeito, efeito);
    });
  }

  it('cobre os 17 tipos e os 6 estados de progress', () => {
    const tipos = new Set(esperado.map(([e]) => e.type));
    for (const t of TIPOS_DE_EVENTO) assert.ok(tipos.has(t), `falta ${t}`);
    const estados = new Set(esperado.filter(([e]) => e.type === 'progress').map(([e]) => e.data?.state));
    for (const s of ESTADOS_DE_PROGRESSO) assert.ok(estados.has(s), `falta progress.${s}`);
    assert.equal(TIPOS_DE_EVENTO.length, 17);
    assert.equal(ESTADOS_DE_PROGRESSO.length, 6);
  });

  it('roteamento leva a ferramenta; cursor_run e colab_job têm ferramenta padrão', () => {
    assert.equal(reacaoDoEvento({ type: 'packet_claimed', data: { tool: 'antigravity' } }).ferramenta, 'antigravity');
    assert.equal(reacaoDoEvento({ type: 'cursor_run' }).ferramenta, 'cursor_cloud');
    assert.equal(reacaoDoEvento({ type: 'colab_job' }).ferramenta, 'colab');
    assert.equal(reacaoDoEvento({ type: 'packet_claimed', data: { tool: 'inventada' } }).ferramenta, null);
  });

  it('critical nunca traz frase de brincadeira', () => {
    for (const t of TIPOS_DE_EVENTO) assert.equal(reacaoDoEvento({ type: t, severity: 'critical' }).momento, null);
  });

  it('a tabela tem uma linha por tipo (progress aberto) e a regra do critical', () => {
    const tabela = tabelaDeReacoes();
    assert.equal(tabela.length, 16 + 6 + 1);
    assert.ok(tabela.every((l) => l.reacao.length > 0));
  });

  it('o embrulho do SSE vira evento quando traz o evento cru', () => {
    assert.deepEqual(eventoDoStream({ type: 'event', data: { type: 'packet_failed', summary: 'x' } }), { type: 'packet_failed', summary: 'x' });
    assert.deepEqual(eventoDoStream({ type: 'event', status: 'danger', summary: 'caiu' }), { type: 'error', summary: 'caiu' });
    assert.equal(eventoDoStream({ type: 'ping' }), null);
  });
});

describe('orçamento de piada (B8-3)', () => {
  const relogio = () => {
    let t = 1_000_000;
    return { agora: () => t, andar: (ms: number) => (t += ms) };
  };

  it('no máximo uma a cada 10 minutos', () => {
    const r = relogio();
    const o = criarOrcamentoDePiada(r.agora);
    assert.ok(o.falar('concluido'));
    o.registrarMensagemSemPiada();
    r.andar(INTERVALO_MINIMO_MS - 1);
    assert.equal(o.falar('concluido'), null);
    r.andar(1);
    assert.ok(o.falar('concluido'));
  });

  it('nunca duas seguidas, mesmo depois do intervalo', () => {
    const r = relogio();
    const o = criarOrcamentoDePiada(r.agora);
    assert.ok(o.falar('concluido'));
    r.andar(INTERVALO_MINIMO_MS * 3);
    assert.equal(o.falar('concluido'), null, 'a mensagem seguinte não pode ser piada');
    assert.ok(o.falar('concluido'), 'depois de uma mensagem sem piada, pode');
  });

  it('nenhuma em critical, em decisão sensível ou de máscara', () => {
    const r = relogio();
    const o = criarOrcamentoDePiada(r.agora);
    assert.equal(o.falar('erro_recuperavel', { severidade: 'critical' }), null);
    assert.equal(o.falar('concluido', { sensivel: true }), null);
    assert.equal(o.falar('concluido', { mascarado: true }), null);
    assert.ok(o.falar('concluido'));
  });

  it('as frases giram e os segredos respeitam só a máscara', () => {
    const r = relogio();
    const o = criarOrcamentoDePiada(r.agora);
    const a = o.falar('concluido');
    o.registrarMensagemSemPiada();
    r.andar(INTERVALO_MINIMO_MS);
    const b = o.falar('concluido');
    assert.notEqual(a, b);
    assert.equal(falaDeSegredo('rolling', true), null);
    assert.equal(falaDeSegredo('barcelona', false), 'Flying Barcelona Attack.');
  });
});

describe('máquina de estados', () => {
  it('nasce, e depois de 1,1 s vai para o repouso', () => {
    let m = criarMaquina(0);
    assert.equal(m.visivel, 'nascendo');
    m = resolver(m, 1200);
    assert.equal(m.visivel, 'repouso');
  });

  it('erro passa na frente de tudo na hora; esperando você na frente de roteando', () => {
    let m = criarMaquina(0, false);
    m = resolver(sinalizar(m, 'pensando', 0), 0);
    m = resolver(sinalizar(m, 'roteando', 100), 100);
    assert.equal(m.visivel, 'roteando');
    m = resolver(sinalizar(m, 'esperando_voce', 200, null), 200);
    assert.equal(m.visivel, 'esperando_voce');
    m = resolver(sinalizar(m, 'erro', 300, null), 300);
    assert.equal(m.visivel, 'erro');
  });

  it('não treme: para descer de prioridade espera a permanência mínima', () => {
    let m = criarMaquina(0, false);
    m = resolver(sinalizar(m, 'roteando', 0), 0);
    m = limpar(m, 'roteando');
    m = resolver(sinalizar(m, 'pensando', 100), 100);
    assert.equal(m.visivel, 'roteando');
    assert.equal(proximaRevisaoEmMs(m, 100), PERMANENCIA_MINIMA_MS - 100);
    m = resolver(m, PERMANENCIA_MINIMA_MS);
    assert.equal(m.visivel, 'pensando');
  });

  it('sinal com prazo vence sozinho; esperando você fica até limpar', () => {
    let m = criarMaquina(0, false);
    m = resolver(sinalizar(m, 'concluido', 0), 0);
    assert.equal(m.visivel, 'concluido');
    m = resolver(m, 1700);
    assert.equal(m.visivel, 'repouso');
    m = resolver(sinalizar(m, 'esperando_voce', 2000, null), 2000);
    m = resolver(m, 10_000_000);
    assert.equal(m.visivel, 'esperando_voce');
    m = resolver(limpar(m, 'esperando_voce'), 10_000_001);
    assert.equal(m.visivel, 'repouso');
  });
});

describe('preferências e máscara (B8-4)', () => {
  const memoria = () => {
    const dados = new Map<string, string>();
    return { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v), dados };
  };

  it('a máscara sobrevive a recarregar', () => {
    const arm = memoria();
    salvarPreferencias({ ...PREFERENCIAS_PADRAO, mascara: true }, arm);
    assert.ok(arm.dados.has(CHAVE_DAS_PREFERENCIAS));
    assert.equal(lerPreferencias(arm).mascara, true);
  });

  it('com localStorage bloqueado, não quebra e vale a memória da aba', () => {
    const bloqueado = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('SecurityError');
      },
    };
    assert.doesNotThrow(() => salvarPreferencias({ mascara: true, som: false, ondas: ['b'] }, bloqueado));
    const lidas = lerPreferencias(bloqueado);
    assert.equal(lidas.mascara, true);
    assert.deepEqual(lidas.ondas, ['b']);
    assert.equal(lerPreferencias(null).mascara, true);
  });

  it('lixo no armazenamento vira padrão seguro', () => {
    const arm = memoria();
    arm.setItem(CHAVE_DAS_PREFERENCIAS, '{"mascara":"sim","ondas":[1,"a"]}');
    assert.deepEqual(lerPreferencias(arm), { mascara: false, som: false, ondas: ['a'] });
  });

  it('a reação ao critical pede a máscara', () => {
    assert.equal(reacaoDoEvento({ type: 'error', severity: 'critical' }).efeito, 'mascara');
  });
});

describe('comandos secretos (B8-6)', () => {
  const rodar = (teclas: Tecla[]) => {
    let estado: EstadoDaCarga = CARGA_VAZIA;
    const disparados: string[] = [];
    for (const t of teclas) {
      const r = processarTecla(estado, t);
      estado = r.estado;
      if (r.segredo) disparados.push(r.segredo);
    }
    return disparados;
  };

  it('← segurado 2 s e → dispara o Rolling', () => {
    assert.deepEqual(
      rodar([
        { tipo: 'down', tecla: 'ArrowLeft', t: 0 },
        { tipo: 'down', tecla: 'ArrowLeft', t: 500, repeticao: true },
        { tipo: 'down', tecla: 'ArrowRight', t: CARGA_MS + 10 },
      ]),
      ['rolling'],
    );
  });

  it('↓ segurado 2 s, solto e ↑ logo depois dispara o Barcelona', () => {
    assert.deepEqual(
      rodar([
        { tipo: 'down', tecla: 'ArrowDown', t: 0 },
        { tipo: 'up', tecla: 'ArrowDown', t: CARGA_MS + 50 },
        { tipo: 'down', tecla: 'ArrowUp', t: CARGA_MS + 300 },
      ]),
      ['barcelona'],
    );
  });

  it('sem carga suficiente, ou soltando tarde, não dispara', () => {
    assert.deepEqual(rodar([{ tipo: 'down', tecla: 'ArrowLeft', t: 0 }, { tipo: 'down', tecla: 'ArrowRight', t: CARGA_MS - 1 }]), []);
    assert.deepEqual(
      rodar([
        { tipo: 'down', tecla: 'ArrowDown', t: 0 },
        { tipo: 'up', tecla: 'ArrowDown', t: CARGA_MS + 10 },
        { tipo: 'down', tecla: 'ArrowUp', t: CARGA_MS + 900 },
      ]),
      [],
    );
    assert.deepEqual(rodar([{ tipo: 'down', tecla: 'ArrowRight', t: 0 }]), []);
  });

  it('gesto: toque longo e deslizar', () => {
    assert.equal(segredoDoGesto(2100, 80, 5), 'rolling');
    assert.equal(segredoDoGesto(2100, 5, -80), 'barcelona');
    assert.equal(segredoDoGesto(900, 80, 0), null);
    assert.equal(segredoDoGesto(2100, 10, 10), null);
  });
});

describe('aba', () => {
  it('título ganha e perde o prefixo da pendência', () => {
    const com = tituloComPendencias('Vega · Painel', 2);
    assert.equal(com, '(2) Vega espera você · Vega · Painel');
    assert.equal(tituloComPendencias(com, 3), '(3) Vega espera você · Vega · Painel');
    assert.equal(tituloComPendencias(com, 0), 'Vega · Painel');
  });
});

describe('pacote (B8-7)', () => {
  it('só código e texto: nenhum arquivo de imagem, som, vídeo ou fonte', () => {
    const permitidos = new Set(['.ts', '.tsx', '.mjs', '.json', '.md', '']);
    const proibidos: string[] = [];
    const andar = (dir: string) => {
      for (const nome of readdirSync(dir)) {
        if (nome === 'node_modules' || nome === 'test-results' || nome === 'playwright-report') continue;
        const caminho = path.join(dir, nome);
        if (statSync(caminho).isDirectory()) andar(caminho);
        else if (!permitidos.has(path.extname(nome)) && nome !== '.gitignore') proibidos.push(path.relative(PACOTE, caminho));
      }
    };
    andar(PACOTE);
    assert.deepEqual(proibidos, []);
  });

  it('nenhuma referência a arquivo de mídia nem a material do jogo', () => {
    const texto = readdirSync(path.join(PACOTE, 'src'), { recursive: true, encoding: 'utf8' })
      .map((n) => path.join(PACOTE, 'src', n))
      .filter((f) => statSync(f).isFile())
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n');
    assert.ok(!/\.(png|jpe?g|gif|webp|avif|mp3|wav|ogg|m4a|woff2?|ttf|otf|mp4|webm)\b/i.test(texto));
    assert.ok(!/capcom\.com|sprite|spritesheet/i.test(texto));
    assert.ok(/new AudioContext\(\)/.test(readFileSync(path.join(PACOTE, 'src', 'som.ts'), 'utf8')));
  });

  it('movimento reduzido: sem giro, deslocamento nem golpe (regras no CSS) (B8-5)', () => {
    const css = readFileSync(path.join(PACOTE, 'src', 'estilos.tsx'), 'utf8');
    assert.ok(css.includes('.vega[data-reduzido] .vg-corpo{animation:none!important}'));
    assert.ok(css.includes('.vega[data-reduzido] .vg-b{transition:fill var(--vega-dur) ease,opacity var(--vega-dur) ease}'));
    assert.ok(css.includes('.vega-golpe[data-reduzido] line{stroke-dashoffset:0;animation:vg-lampejo'));
    assert.ok(css.includes('@media (prefers-reduced-motion:reduce)'));
  });
});

describe('estado ouvindo (voz do Vega, 2026-10-29)', () => {
  it('fica acima de esperando você e de pensando, abaixo do erro, e sai quando o microfone fecha', () => {
    let m = criarMaquina(0, false);
    m = sinalizar(m, 'esperando_voce', 0, null);
    m = sinalizar(m, 'pensando', 0);
    m = sinalizar(m, 'ouvindo', 0, null);
    m = resolver(m, 1000);
    assert.equal(m.visivel, 'ouvindo');
    m = resolver(sinalizar(m, 'erro', 2000), 3000);
    assert.equal(m.visivel, 'erro');
    m = resolver(limpar(limpar(m, 'erro'), 'ouvindo'), 4000);
    assert.equal(m.visivel, 'esperando_voce');
  });
});
