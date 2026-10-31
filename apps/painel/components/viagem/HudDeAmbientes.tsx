'use client';

// HUD de ambientes: a bússola das telas criativas. Um disco no meio da borda esquerda que recolhe e abre; aberto, mostra
// um botão por ambiente (o atual com anel de luz e, se houver `?foco=`, um ponto que pulsa). Sem texto fixo: o nome sai só
// ao pairar ou focar (title e aria-label). Atalhos de jogo: Alt+1…3 viaja direto; Alt+H abre e recolhe o HUD.

import { useEffect, useState } from 'react';
import { tocarSom, zumbirAproximacao } from '../../lib/sons';
import { EVENTO_DE_APROXIMACAO, type DetalheDaAproximacao } from '../../lib/universo/tipos';
import { AMBIENTES, ambienteDaRota, ambienteDe, type AmbienteId } from '../../lib/viagem/ambientes';
import { anfitriaoDeAmbientes, viagemAtiva, viajar } from '../../lib/viagem/barramento';

const CHAVE = 'sintetica:hud-viagem';

function Glifo({ id }: { id: AmbienteId }) {
  const p = { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (id === 'galaxia')
    return (
      <svg {...p}>
        <circle cx="12" cy="12" r="2.2" fill="currentColor" fillOpacity=".4" />
        <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)" />
        <circle cx="19.4" cy="8" r="1" fill="currentColor" />
      </svg>
    );
  if (id === 'spider')
    return (
      <svg {...p}>
        <path d="M12 9.5 6.2 6.2 3 9.4M12 11.2l-6.8 1.2L2.8 16M12 12.8l-5.6 4.8L5 21M12 9.5l5.8-3.3L21 9.4M12 11.2l6.8 1.2 2.4 3.6M12 12.8l5.6 4.8L19 21" />
        <circle cx="12" cy="11" r="2.4" fill="currentColor" fillOpacity=".4" />
      </svg>
    );
  return (
    <svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

export function HudDeAmbientes({ pathname }: { pathname: string }) {
  const daRota = ambienteDaRota(pathname);
  const [aberto, setAberto] = useState(false);
  const [foco, setFoco] = useState<string | null>(null);
  const [viajando, setViajando] = useState(false);
  // numa rota que hospeda vários ambientes (o /universo), o atual é o de dentro
  const [interno, setInterno] = useState<AmbienteId | null>(null);
  const atual = interno ? ambienteDe(interno) : daRota;

  useEffect(() => {
    try {
      setAberto(localStorage.getItem(CHAVE) === '1');
    } catch {}
  }, []);

  useEffect(() => {
    const ler = () => {
      setFoco(new URLSearchParams(window.location.search).get('foco'));
      setInterno(anfitriaoDeAmbientes()?.atual() ?? null);
    };
    ler();
    const quadro = requestAnimationFrame(ler); // o anfitrião se registra no efeito da página, depois deste
    return () => cancelAnimationFrame(quadro);
  }, [pathname]);

  useEffect(() => {
    const ao = () => {
      setViajando(viagemAtiva());
      setInterno(anfitriaoDeAmbientes()?.atual() ?? null);
      setFoco(new URLSearchParams(window.location.search).get('foco'));
    };
    window.addEventListener('sintetica:viagem', ao);
    return () => window.removeEventListener('sintetica:viagem', ao);
  }, []);

  // aproximação de um portal: o glifo do ambiente de destino acende com a intensidade do progresso e o zumbido cresce junto
  const [aprox, setAprox] = useState<{ id: AmbienteId; p: number } | null>(null);
  useEffect(() => {
    const ao = (e: Event) => {
      const d = (e as CustomEvent<DetalheDaAproximacao>).detail;
      if (!d) return;
      zumbirAproximacao(d.progresso);
      setAprox(d.progresso < 0.05 ? null : { id: d.portal.b.ambiente as AmbienteId, p: d.progresso });
    };
    window.addEventListener(EVENTO_DE_APROXIMACAO, ao);
    return () => {
      window.removeEventListener(EVENTO_DE_APROXIMACAO, ao);
      zumbirAproximacao(0);
    };
  }, []);

  const alternar = () => {
    setAberto((a) => {
      const n = !a;
      tocarSom(n ? 'hudAbre' : 'hudFecha');
      try {
        localStorage.setItem(CHAVE, n ? '1' : '0');
      } catch {}
      return n;
    });
  };

  const ir = (id: AmbienteId) => {
    if (viagemAtiva() || atual?.id === id) return;
    const anf = anfitriaoDeAmbientes();
    if (anf?.hospeda(id)) return anf.ir(id);
    if (daRota?.id === id) return;
    void viajar({ de: atual?.id, para: id });
  };

  useEffect(() => {
    if (!atual) return;
    const aoTecla = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.isContentEditable || ['input', 'textarea', 'select'].includes(alvo?.tagName?.toLowerCase() ?? '')) return;
      if (e.code === 'KeyH') {
        e.preventDefault();
        alternar();
        return;
      }
      const a = AMBIENTES.find((x) => x.pronto && e.code === `Digit${x.tecla}`);
      if (a) {
        e.preventDefault();
        ir(a.id);
      }
    };
    window.addEventListener('keydown', aoTecla);
    return () => window.removeEventListener('keydown', aoTecla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atual?.id]);

  if (!atual) return null;
  const luz = atual.cor.join(',');

  return (
    <div className="hud-amb" data-aberto={aberto ? '1' : '0'} data-viajando={viajando ? '1' : '0'} style={{ ['--hud-luz' as string]: luz }} data-aproximando={aprox ? '1' : '0'}>
      <button type="button" className="hud-amb__disco" onClick={alternar} aria-expanded={aberto} aria-label={aberto ? 'Recolher ambientes' : 'Abrir ambientes (Alt+H)'} title={aberto ? 'Recolher (Alt+H)' : 'Ambientes (Alt+H)'} data-sem-som>
        <Glifo id={atual.id} />
        {aprox ? <i className="hud-amb__aprox" style={{ ['--item-luz' as string]: ambienteDe(aprox.id)?.cor.join(','), ['--aprox' as string]: aprox.p }} /> : null}
        {foco ? <i className="hud-amb__foco" /> : null}
      </button>
      <div className="hud-amb__lista" role="group" aria-label="Viajar entre ambientes" hidden={!aberto}>
        {AMBIENTES.filter((a) => a.pronto).map((a) => (
          <button
            key={a.id}
            type="button"
            className="hud-amb__item"
            aria-current={a.id === atual.id || a.id === daRota?.id ? 'page' : undefined}
            aria-label={`Viajar para ${a.nome} (Alt+${a.tecla})`}
            title={a.id === atual.id && foco ? `${a.nome}: ${foco}` : `${a.nome} (Alt+${a.tecla})`}
            data-aproximando={aprox?.id === a.id ? '1' : undefined}
            style={{ ['--item-luz' as string]: a.cor.join(','), ...(aprox?.id === a.id ? { ['--aprox' as string]: aprox.p } : {}) }}
            onClick={() => ir(a.id)}
            data-sem-som
          >
            <Glifo id={a.id} />
          </button>
        ))}
      </div>
    </div>
  );
}
