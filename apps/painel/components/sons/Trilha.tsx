'use client';

// A trilha da plataforma na tela: `TrilhaDaPlataforma` (montada no layout do painel) escolhe a área pela rota (mapa em
// lib/trilha-areas.ts: cada área toca as famílias de estilo dela) e libera o áudio no primeiro gesto; `ControleDaTrilha` é o botão
// do cabeçalho com a faixa tocando, liga e desliga, próxima e volume. A música mora em lib/trilha.ts.
import React, { useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Music2, SkipForward, VolumeX } from 'lucide-react';
import { EVENTO, trilha, type Faixa } from '../../lib/trilha';
import { AREAS_DA_TRILHA, areaDaRota } from '../../lib/trilha-areas';
import { EVENTO_DE_APROXIMACAO, EVENTO_DE_VIAGEM, type DetalheDaAproximacao, type DetalheDaViagem } from '../../lib/universo/tipos';
import { sonsLigados, tocarSom, volumeDosSons, type SomDaPlataforma } from '../../lib/sons';
import { temVoz, tocarVoz } from '../../lib/voz-gravada';
import { viagemAtiva } from '../../lib/viagem/barramento';

/** O efeito de chegada de cada área; galáxia, Spider e universo já têm o da viagem entre ambientes (lib/viagem). */
const SOM_DE_CHEGADA: Record<string, SomDaPlataforma | null> = {
  galaxia: null,
  spider: null,
  universo: null,
  comercial: 'chegadaComercial',
  comando: 'chegadaComando',
  vega: 'chegadaVega',
  conversa: 'chegadaConversa',
  frota: 'chegadaFrota',
  servidor: 'chegadaServidor',
  turno: 'chegadaTurno',
  ledger: 'chegadaLedger',
  arquivo: 'chegadaArquivo',
};
import s from './trilha.module.css';

export function TrilhaDaPlataforma() {
  const rota = usePathname();

  const areaAnterior = useRef<string | null>(null);

  useEffect(() => {
    const area = areaDaRota(rota ?? '/');
    trilha().definirArea(area);
    const antes = areaAnterior.current;
    areaAnterior.current = area.nome;
    // área nova (não a primeira tela): a assinatura sonora dela e a voz de bordo, depois do som da dobra e já na tela final
    if (antes === null || antes === area.nome || area.nome === 'geral') return;
    const espera = window.setTimeout(() => {
      const som = SOM_DE_CHEGADA[area.nome];
      if (som && !viagemAtiva()) tocarSom(som);
      const voz = `area-${area.nome}`;
      if (temVoz(voz) && sonsLigados()) {
        window.setTimeout(() => {
          tocarVoz(voz, Math.min(1, volumeDosSons() + 0.15), () => trilha().abafar(true), () => trilha().abafar(false));
        }, som ? 500 : 250);
      }
    }, 450);
    return () => window.clearTimeout(espera);
  }, [rota]);

  // dentro do /universo: atravessar um portal troca a música para a área do ambiente de destino e o comandante anuncia
  useEffect(() => {
    if (areaDaRota(rota ?? '/').nome !== 'universo') return;
    const aoViajar = (e: Event) => {
      const v = (e as CustomEvent<DetalheDaViagem>).detail;
      if (v.fase === 'inicio') trilha().aproximar(1);
      if (v.fase === 'fim') {
        trilha().aproximar(0);
        const area = AREAS_DA_TRILHA.find((a) => a.nome === v.para);
        if (area) trilha().definirArea(area);
        return;
      }
      if (v.direcao === 'saltar' || !sonsLigados()) return;
      const voz = v.direcao === 'entrar' ? 'portal-entrar' : 'portal-sair';
      if (temVoz(voz)) tocarVoz(voz, Math.min(1, volumeDosSons() + 0.15), () => trilha().abafar(true), () => trilha().abafar(false));
    };
    // a música respira com o Universo: o filtro fecha conforme o portal chega ao centro (abre ao fim da viagem e ao sair da tela)
    const aoAproximar = (e: Event) => trilha().aproximar((e as CustomEvent<DetalheDaAproximacao>).detail.progresso);
    window.addEventListener(EVENTO_DE_VIAGEM, aoViajar);
    window.addEventListener(EVENTO_DE_APROXIMACAO, aoAproximar);
    return () => {
      window.removeEventListener(EVENTO_DE_VIAGEM, aoViajar);
      window.removeEventListener(EVENTO_DE_APROXIMACAO, aoAproximar);
      trilha().aproximar(0);
    };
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
  const faixaAntes = useRef<string | null>(null);
  useEffect(() => {
    const id = faixa?.id ?? null;
    // faixa nova no meio do uso: um brilho curto de cristal (a primeira, ao abrir a tela, entra em silêncio)
    if (id && faixaAntes.current && faixaAntes.current !== id) tocarSom('faixaNova');
    if (id) faixaAntes.current = id;
  }, [faixa?.id]);
  const idVidro = useId();
  return (
    <div className={s.controle} data-ligada={ligada} data-area={area} data-sem-som>
      <svg className={s.vidro} viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={idVidro} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <rect x="0.5" y="0.5" width="199" height="33" rx="16.5" fill={`url(#${idVidro})`} />
        <path d="M14 2.5 H186" stroke="#fff" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d="M18 31.5 H182" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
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
