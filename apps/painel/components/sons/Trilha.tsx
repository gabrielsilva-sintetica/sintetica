'use client';

// A trilha da plataforma na tela: `TrilhaDaPlataforma` (montada no layout do painel) escolhe a área pela rota (mapa em
// lib/trilha-areas.ts: cada área toca as famílias de estilo dela) e libera o áudio no primeiro gesto; `ControleDaTrilha` é o botão
// do cabeçalho com a faixa tocando, liga e desliga, próxima e volume. A música mora em lib/trilha.ts.
import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Music2, SkipForward, VolumeX } from 'lucide-react';
import { EVENTO, trilha, type Faixa } from '../../lib/trilha';
import { areaDaRota } from '../../lib/trilha-areas';
import s from './trilha.module.css';

export function TrilhaDaPlataforma() {
  const rota = usePathname();

  useEffect(() => {
    trilha().definirArea(areaDaRota(rota ?? '/'));
  }, [rota]);

  useEffect(() => {
    const liberar = () => trilha().liberar();
    window.addEventListener('pointerdown', liberar, { once: true });
    window.addEventListener('keydown', liberar, { once: true });
    return () => {
      window.removeEventListener('pointerdown', liberar);
      window.removeEventListener('keydown', liberar);
    };
  }, []);

  return null;
}

function useEstadoDaTrilha() {
  const [estado, setEstado] = useState<{ ligada: boolean; faixa: Faixa | null; volume: number; area: string }>({ ligada: true, faixa: null, volume: 0.32, area: 'geral' });
  useEffect(() => {
    const ler = () => setEstado(trilha().estado());
    ler();
    window.addEventListener(EVENTO, ler);
    return () => window.removeEventListener(EVENTO, ler);
  }, []);
  return estado;
}

export function ControleDaTrilha() {
  const { ligada, faixa, volume, area } = useEstadoDaTrilha();
  return (
    <div className={s.controle} data-ligada={ligada} data-area={area} data-sem-som>
      <button
        type="button"
        className={s.botao}
        onClick={() => trilha().ligar(!ligada)}
        aria-pressed={ligada}
        aria-label={ligada ? `Música: ${faixa?.nome ?? 'ligada'}. Desligar a música` : 'Ligar a música'}
        title={ligada ? `${faixa?.nome ?? 'Música'} · desligar` : 'Ligar a música'}
      >
        {ligada ? <Music2 size={14} /> : <VolumeX size={14} />}
        <span className={s.nome} key={ligada ? (faixa?.id ?? 'ligada') : 'desligada'}>
          {ligada ? (faixa?.nome ?? 'Música') : 'Música desligada'}
        </span>
        {ligada ? (
          <span className={s.ondas} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : null}
      </button>
      {ligada ? (
        <button type="button" className={s.botao} onClick={() => trilha().proxima()} aria-label="Próxima faixa" title="Próxima faixa">
          <SkipForward size={13} />
        </button>
      ) : null}
      {ligada ? (
        <input
          className={s.volume}
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => trilha().volume(Number(e.target.value))}
          aria-label="Volume da música"
        />
      ) : null}
    </div>
  );
}
