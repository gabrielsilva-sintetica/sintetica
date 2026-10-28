'use client';

// Peças que as telas adotam:
// - VegaAoVivo: monograma ligado ao provedor
// - VegaAvatar: botão com monograma e menu (máscara com ícone, som, sobre)
// - VegaFala: fala do momento
// - VegaGarraCaida: aviso de erro recuperável com "Pegar a garra" (ou "Tentar de novo")
// - VegaGrade: cerca em losangos com garra escalando
// - VegaLifeBar: medidor em 3 barras da marca com contador numérico
// - VegaSequencia e VegaRodada: badges informativos

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useVega } from './contexto';
import { VegaMarca } from './VegaMarca';
import { VegaMascara } from './VegaMascara';
import { VegaEstilos } from './estilos';
import { useMovimentoReduzido } from './movimento';
import { CORES } from './geometria';

export function VegaAoVivo({
  tamanho = 48,
  className,
  style,
}: {
  tamanho?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const vega = useVega();
  return (
    <VegaMarca
      modo={vega.modo}
      estado={vega.estado}
      tamanho={tamanho}
      className={className}
      style={style}
    />
  );
}

export function VegaFala({ className }: { className?: string }) {
  const { fala } = useVega();
  if (!fala) return null;
  return (
    <span key={fala.id} className={className ? `vega-fala ${className}` : 'vega-fala'}>
      {fala.texto}
    </span>
  );
}

export function VegaAvatar({
  tamanho = 32,
  linkSobre = '/vega',
}: {
  tamanho?: number;
  linkSobre?: string;
}) {
  const vega = useVega();
  const [aberto, setAberto] = useState(false);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pressionouEm = useRef(0);
  const idDoMenu = useId();
  const dispararRef = useRef(vega.dispararSegredo);
  dispararRef.current = vega.dispararSegredo;

  useEffect(() => {
    const botao = botaoRef.current;
    if (!botao) return;
    let vivo = true;
    let desligar: (() => void) | undefined;
    void import('./segredos').then((modulo) => {
      if (vivo) desligar = modulo.ligarGestoDeCarga(botao, (s) => dispararRef.current(s));
    });
    return () => {
      vivo = false;
      desligar?.();
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    menuRef.current?.querySelector<HTMLElement>('button, a')?.focus();
    const fora = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !botaoRef.current?.contains(e.target as Node)) {
        setAberto(false);
      }
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAberto(false);
        botaoRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', tecla);
    };
  }, [aberto]);

  return (
    <span className="vega-avatar">
      <button
        ref={botaoRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={aberto ? idDoMenu : undefined}
        aria-label="Vega: opções"
        onPointerDown={() => {
          pressionouEm.current = performance.now();
        }}
        onClick={() => {
          if (performance.now() - pressionouEm.current > 600 && pressionouEm.current > 0) return;
          setAberto((a) => !a);
        }}
      >
        <VegaMarca modo={vega.modo} estado={vega.estado} tamanho={tamanho} decorativo />
      </button>
      {aberto ? (
        <div ref={menuRef} id={idDoMenu} role="menu" className="vega-menu" aria-label="Vega">
          <button
            type="button"
            role="menuitem"
            onClick={() => vega.definirMascara(!vega.mascarado)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <VegaMascara tamanho={18} decorativo />
            <span>{vega.mascarado ? 'Tirar a máscara' : 'Pôr a máscara (modo sério)'}</span>
          </button>
          <button type="button" role="menuitem" onClick={() => vega.definirSom(!vega.som)}>
            {vega.som ? 'Desligar o som' : 'Ligar o som'}
          </button>
          <a role="menuitem" href={linkSobre}>
            Sobre o Vega
          </a>
        </div>
      ) : null}
    </span>
  );
}

export function VegaGarraCaida({ resumo, onPegar }: { resumo: string; onPegar?: () => void }) {
  const vega = useVega();
  const brinca = vega.brincadeira;
  return (
    <div className="vega-garra-caida" role="alert">
      <VegaMarca modo={brinca ? 'garra' : 'monograma'} estado="erro" tamanho={48} decorativo orbita={false} />
      <p>
        {resumo}
        {brinca ? ' A garra caiu.' : ''}
      </p>
      <button
        type="button"
        className="vega-botao"
        onClick={() => {
          vega.pegarGarra();
          onPegar?.();
        }}
      >
        {brinca ? 'Pegar a garra' : 'Tentar de novo'}
      </button>
    </div>
  );
}

const CERCA_PASSO = 24;

export function VegaGrade({ acao }: { acao?: ReactNode }) {
  const vega = useVega();
  const reduzido = useMovimentoReduzido();
  const [volta, setVolta] = useState(0);

  // Grade de arame em losango com perspectiva suave
  const linhas: ReactNode[] = [];
  for (let i = -180; i <= 280; i += CERCA_PASSO) {
    linhas.push(<line key={`a${i}`} x1={i} y1={160} x2={i + 140} y2={0} />);
    linhas.push(<line key={`b${i}`} x1={i} y1={0} x2={i + 140} y2={160} />);
  }

  return (
    <div className="vega-grade" data-reduzido={reduzido ? '' : undefined}>
      <VegaEstilos />
      <svg
        viewBox="0 0 240 160"
        aria-hidden="true"
        focusable="false"
        style={{ perspective: '300px', transformStyle: 'preserve-3d' }}
      >
        <defs>
          <clipPath id="vega-grade-recorte">
            <rect x="0" y="0" width="240" height="160" rx="10" />
          </clipPath>
        </defs>
        <g className="vg-cerca" clipPath="url(#vega-grade-recorte)" opacity="0.4">
          {linhas}
        </g>
        <g
          key={volta}
          className="vg-escalador"
          style={{ animationPlayState: vega.mascarado ? 'paused' : undefined }}
        >
          <g transform="translate(100 110)">
            <VegaMarca modo="garra" estado="repouso" tamanho={36} decorativo />
          </g>
        </g>
      </svg>
      <p style={{ margin: 0, fontFamily: 'var(--font-mono, monospace)', fontSize: '13px' }}>
        {vega.brincadeira ? 'Nada na fila. Fui escalar a grade.' : 'Nada na fila.'}
      </p>
      {vega.brincadeira ? (
        <button type="button" className="vega-botao" onClick={() => setVolta((v) => v + 1)}>
          Escalar de novo
        </button>
      ) : null}
      {acao}
    </div>
  );
}

export function VegaLifeBar({
  valor,
  teto,
  rotulo,
  formatar = (n: number) => String(n),
}: {
  valor: number;
  teto: number;
  rotulo: string;
  formatar?: (n: number) => string;
}) {
  const proporcao = teto > 0 ? Math.max(0, valor / teto) : 0;
  const nivel = proporcao >= 1 ? 'fim' : proporcao >= 0.8 ? 'perto' : 'ok';
  return (
    <div
      className="vega-vida"
      data-nivel={nivel}
      role="meter"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={teto}
      aria-valuenow={Math.min(valor, teto)}
      aria-valuetext={`${formatar(valor)} de ${formatar(teto)}`}
    >
      <VegaEstilos />
      <div className="vega-vida-rotulo">
        <span>{rotulo}</span>
        <span style={{ fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)', fontVariantNumeric: 'tabular-nums' }}>
          {formatar(valor)} de {formatar(teto)}
        </span>
      </div>
      <div className="vega-vida-barras" aria-hidden="true">
        {[0, 1, 2].map((i) => {
          const cheio = Math.max(0, Math.min(1, proporcao * 3 - i));
          return (
            <div key={i} className="vega-vida-seg">
              <span
                style={{
                  transform: `scaleX(${cheio})`,
                  background:
                    nivel === 'fim'
                      ? CORES.erro
                      : nivel === 'perto'
                      ? CORES.decisao
                      : CORES.vega,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VegaSequencia() {
  const { sequencia, brincadeira } = useVega();
  if (!brincadeira || sequencia < 2) return null;
  return (
    <span className="vega-selo" aria-label={`${sequencia} tarefas concluídas em sequência, sem erro`}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <g fill="currentColor">
          <rect x="0" y="1" width="12" height="2" rx="1" />
          <rect x="0" y="5" width="12" height="2" rx="1" />
          <rect x="0" y="9" width="12" height="2" rx="1" />
        </g>
      </svg>
      {sequencia} seguidas
    </span>
  );
}

export function VegaRodada({ tentativa }: { tentativa: number }) {
  const { brincadeira } = useVega();
  if (tentativa < 2) return null;
  return (
    <span className="vega-selo">
      {brincadeira ? `Rodada ${tentativa}` : `Tentativa ${tentativa}`}
    </span>
  );
}
