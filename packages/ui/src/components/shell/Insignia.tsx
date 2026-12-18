'use client';

// Insígnia dos sócios: anel de luz girando em volta da foto, emblema no canto e o título na fonte de inscrição.
// Imperador = coroa imperial dourada · Rei = coroa azul-real · Diplomata = ramo de louros verde. Sem título = Operador.
import React from 'react';
import { UserRound } from 'lucide-react';

type Emblema = 'imperial' | 'coroa' | 'louros' | 'estrela';

interface Estilo {
  cores: [string, string, string];
  brilho: string;
  emblema: Emblema;
}

const ESTILOS: Record<string, Estilo> = {
  Imperador: { cores: ['#fff3bf', '#f5b72b', '#b45309'], brilho: 'rgba(251, 191, 36, 0.55)', emblema: 'imperial' },
  Rei: { cores: ['#e0e7ff', '#818cf8', '#4338ca'], brilho: 'rgba(129, 140, 248, 0.5)', emblema: 'coroa' },
  Diplomata: { cores: ['#d1fae5', '#34d399', '#0f766e'], brilho: 'rgba(52, 211, 153, 0.45)', emblema: 'louros' },
};
const PADRAO: Estilo = { cores: ['#e9d5ff', '#a855f7', '#6b21a8'], brilho: 'rgba(168, 85, 247, 0.4)', emblema: 'estrela' };

export function estiloDoTitulo(titulo?: string | null): Estilo {
  return (titulo && ESTILOS[titulo]) || PADRAO;
}

/** Desenho do emblema (24x24, usa a cor atual). */
export const Emblema: React.FC<{ tipo: Emblema; size?: number }> = ({ tipo, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {tipo === 'imperial' ? (
      <>
        <path d="M3.5 18 5 8.5l4.2 3.6L12 5.5l2.8 6.6L19 8.5 20.5 18Z" fill="currentColor" fillOpacity="0.28" />
        <path d="M3.5 20.5h17" />
        <circle cx="5" cy="7.2" r="1" fill="currentColor" />
        <circle cx="12" cy="4.2" r="1" fill="currentColor" />
        <circle cx="19" cy="7.2" r="1" fill="currentColor" />
      </>
    ) : tipo === 'coroa' ? (
      <>
        <path d="M4 18 4.8 9l4.4 3.4L12 7l2.8 5.4L19.2 9 20 18Z" fill="currentColor" fillOpacity="0.28" />
        <path d="M4 20.5h16" />
      </>
    ) : tipo === 'louros' ? (
      <>
        <path d="M12 20.5C6 18.5 4 12 6.5 5.5" />
        <path d="M12 20.5c6-2 8-8.500 5.500-15" />
        <path d="M6.600 15.500c-1.800-.4-2.800-1.500-3-3 1.700 0 2.800.7 3 3Zm.2-4.800c-1.600-.8-2.200-2.100-2-3.500 1.600.5 2.300 1.700 2 3.500Zm10.600 4.800c1.800-.4 2.800-1.500 3-3-1.700 0-2.800.7-3 3Zm-.2-4.800c1.600-.8 2.200-2.100 2-3.500-1.600.5-2.300 1.700-2 3.500Z" fill="currentColor" fillOpacity="0.35" />
        <path d="M12 20.500V23" />
      </>
    ) : (
      <path d="m12 3.500 2.600 5.500 6 .8-4.400 4.100 1.100 5.900L12 16.900l-5.300 2.900 1.100-5.900L3.400 9.800l6-.8Z" fill="currentColor" fillOpacity="0.28" />
    )}
  </svg>
);

export interface InsigniaProps {
  titulo?: string | null;
  avatar?: string;
  /** Diâmetro total, anel incluído. */
  tamanho?: number;
}

/** Foto redonda com o anel de luz do título e o emblema no canto. */
export const Insignia: React.FC<InsigniaProps> = ({ titulo, avatar, tamanho = 34 }) => {
  const e = estiloDoTitulo(titulo);
  const anel = Math.max(2, Math.round(tamanho / 12));
  const miolo = tamanho - anel * 2;
  const emblema = Math.round(tamanho * 0.42);
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: tamanho, height: tamanho, flexShrink: 0 }}>
      <span
        className="s-insignia-anel"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: `conic-gradient(from 0deg, ${e.cores[0]}, ${e.cores[1]}, ${e.cores[2]}, ${e.cores[1]}, ${e.cores[0]})`,
          boxShadow: `0 0 ${Math.round(tamanho / 3)}px ${e.brilho}`,
        }}
      />
      {avatar ? (
        <img
          src={avatar}
          alt=""
          width={miolo}
          height={miolo}
          style={{ position: 'absolute', inset: anel, width: miolo, height: miolo, borderRadius: '50%', objectFit: 'cover', border: '2px solid #0b0a10', boxSizing: 'border-box' }}
        />
      ) : (
        <span
          aria-hidden="true"
          style={{ position: 'absolute', inset: anel, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: '#16121f', color: e.cores[1] }}
        >
          <UserRound size={Math.round(miolo * 0.55)} />
        </span>
      )}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: -Math.round(tamanho * 0.08),
          bottom: -Math.round(tamanho * 0.08),
          width: emblema,
          height: emblema,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          background: '#0b0a10',
          border: `1px solid ${e.cores[1]}`,
          color: e.cores[0],
        }}
      >
        <Emblema tipo={e.emblema} size={Math.round(emblema * 0.72)} />
      </span>
    </span>
  );
};

/** O título com o emblema pequeno ao lado, na fonte de inscrição e com degradê da cor do título. */
export const TituloDoUsuario: React.FC<{ titulo?: string | null; tamanho?: number }> = ({ titulo, tamanho = 12 }) => {
  const e = estiloDoTitulo(titulo);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: e.cores[1], minWidth: 0 }}>
      <Emblema tipo={e.emblema} size={tamanho + 2} />
      <span
        style={{
          fontFamily: 'var(--font-titulo), Georgia, serif',
          fontWeight: 700,
          fontSize: `${tamanho}px`,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          backgroundImage: `linear-gradient(90deg, ${e.cores[0]}, ${e.cores[1]})`,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          whiteSpace: 'nowrap',
        }}
      >
        {titulo || 'Operador'}
      </span>
    </span>
  );
};
