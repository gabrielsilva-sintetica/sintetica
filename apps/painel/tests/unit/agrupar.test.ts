// Agrupador de atualizações do chat: a primeira sai na hora, as seguintes viram uma só por janela, e o fim entrega o resto.
import { describe, expect, it } from 'vitest';
import { criarAgrupador } from '../../features/chat/lib/agrupar';

function relogio() {
  let t = 1000;
  const fila: { em: number; fn: () => void; id: number }[] = [];
  let seq = 0;
  return {
    agora: () => t,
    agendar: (fn: () => void, ms: number) => {
      const id = ++seq;
      fila.push({ em: t + ms, fn, id });
      return id;
    },
    cancelar: (id: unknown) => {
      const i = fila.findIndex((x) => x.id === id);
      if (i >= 0) fila.splice(i, 1);
    },
    avancar(ms: number) {
      t += ms;
      for (const x of fila.filter((f) => f.em <= t).sort((a, b) => a.em - b.em)) {
        fila.splice(fila.indexOf(x), 1);
        x.fn();
      }
    },
    pendentes: () => fila.length,
  };
}

describe('agrupador de atualizações do chat', () => {
  it('a primeira sai na hora; uma rajada vira uma atualização por janela', () => {
    const r = relogio();
    let n = 0;
    const g = criarAgrupador(() => n++, 100, r.agora, r.agendar, r.cancelar);
    g.pedir();
    expect(n).toBe(1);
    for (let i = 0; i < 50; i++) { r.avancar(1); g.pedir(); }
    expect(n).toBe(1); // 50 pedaços em 50 ms: nenhuma atualização nova
    r.avancar(60);
    expect(n).toBe(2); // fecha a janela de 100 ms: uma só, com o estado mais recente
    r.avancar(500);
    expect(n).toBe(2);
    g.pedir();
    expect(n).toBe(3); // janela livre: sai na hora de novo
  });

  it('descarregar entrega o que ficou esperando e cancela o temporizador', () => {
    const r = relogio();
    let n = 0;
    const g = criarAgrupador(() => n++, 100, r.agora, r.agendar, r.cancelar);
    g.pedir();
    r.avancar(10);
    g.pedir();
    expect(r.pendentes()).toBe(1);
    g.descarregar();
    expect(n).toBe(2);
    expect(r.pendentes()).toBe(0);
    g.descarregar(); // nada esperando: não repete
    expect(n).toBe(2);
  });
});
