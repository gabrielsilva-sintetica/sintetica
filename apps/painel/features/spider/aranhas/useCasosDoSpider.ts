'use client';

// Os casos do Spider ao vivo (`GET spider/casos`, a cada 30 s, o mesmo ritmo da página /spider): é o que põe as aranhas
// fora da estação na galáxia. Falha sozinho: sem a rota, a lista fica como estava (ou vazia) e as aranhas ficam em casa.
import { useEffect, useState } from 'react';
import { buscarCasos, type CasoDoSpider } from '../api';

export const INTERVALO_DOS_CASOS_MS = 30_000;

export function useCasosDoSpider(ligado = true): CasoDoSpider[] | null {
  const [casos, setCasos] = useState<CasoDoSpider[] | null>(null);
  useEffect(() => {
    if (!ligado) return;
    let emCurso: AbortController | null = null;
    const buscar = () => {
      emCurso?.abort();
      const c = new AbortController();
      emCurso = c;
      buscarCasos(c.signal)
        .then((d) => {
          if (!c.signal.aborted) setCasos(d);
        })
        .catch(() => undefined);
    };
    buscar();
    const t = window.setInterval(buscar, INTERVALO_DOS_CASOS_MS);
    return () => {
      window.clearInterval(t);
      emCurso?.abort();
    };
  }, [ligado]);
  return casos;
}
