// Sons da abertura (corte e sinal da logo): agenda o que deve, no instante certo, e fica mudo sem gesto do usuário.
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

interface Agendado {
  tipo: string;
  inicio: number;
}

function instalarAudioFalso(ativo: boolean) {
  const agendados: Agendado[] = [];
  const no = () => ({ connect: (d: unknown) => d ?? no(), gain: param(), frequency: param(), Q: { value: 0 }, delayTime: { value: 0 } });
  function param() {
    return { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  }
  class AudioContextFalso {
    currentTime = 10;
    sampleRate = 8000;
    state = 'running';
    destination = no();
    createOscillator() {
      const o = { ...no(), type: 'sine', start: (t: number) => agendados.push({ tipo: `osc:${o.type}`, inicio: t }), stop() {} };
      return o;
    }
    createBufferSource() {
      return { ...no(), buffer: null, start: (t: number) => agendados.push({ tipo: 'ruido', inicio: t }) };
    }
    createBuffer(_c: number, n: number) {
      return { getChannelData: () => new Float32Array(n) };
    }
    createBiquadFilter() {
      return { ...no(), type: 'bandpass' };
    }
    createGain() {
      return no();
    }
    createDelay() {
      return no();
    }
    resume() {
      return Promise.resolve();
    }
  }
  const g = globalThis as Record<string, unknown>;
  g.window = globalThis;
  g.AudioContext = AudioContextFalso;
  Object.defineProperty(globalThis, 'navigator', { value: { userActivation: { hasBeenActive: ativo } }, configurable: true });
  return agendados;
}

afterEach(() => {
  const g = globalThis as Record<string, unknown>;
  delete g.AudioContext;
  delete g.window;
});

describe('sons da abertura do Vega', () => {
  it('corte: três golpes (ruído + baque) que começam juntos com os riscos, em 160 ms', async () => {
    const agendados = instalarAudioFalso(true);
    const { tocarNaAbertura } = await import(`../src/som.ts?corte=${Date.now()}`);
    assert.equal(tocarNaAbertura('corte'), true);
    const ruidos = agendados.filter((a) => a.tipo === 'ruido').map((a) => +(a.inicio - 10).toFixed(3));
    assert.deepEqual(ruidos, [0.01, 0.09, 0.17]);
    assert.equal(agendados.filter((a) => a.tipo === 'osc:sine').length, 3);
  });

  it('logo: arpejo de 5 notas subindo e o acorde final de 4 notas, em chip (quadrada + triangular)', async () => {
    const agendados = instalarAudioFalso(true);
    const { tocarNaAbertura } = await import(`../src/som.ts?logo=${Date.now()}`);
    assert.equal(tocarNaAbertura('logo'), true);
    const quadradas = agendados.filter((a) => a.tipo === 'osc:square');
    assert.equal(quadradas.length, 9);
    const acorde = quadradas.filter((a) => Math.abs(a.inicio - quadradas[8].inicio) < 1e-9);
    assert.equal(acorde.length, 4);
  });

  it('sem gesto do usuário na página: não cria áudio nem quebra', async () => {
    const agendados = instalarAudioFalso(false);
    const { tocarNaAbertura } = await import(`../src/som.ts?mudo=${Date.now()}`);
    assert.equal(tocarNaAbertura('corte'), false);
    assert.equal(tocarNaAbertura('logo'), false);
    assert.equal(agendados.length, 0);
  });
});
