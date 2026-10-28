'use client';

// Rota que não existe: a máscara do Vega e o caminho de volta ao Comando.
import React from 'react';
import Link from 'next/link';
import { LatticeCanvas } from '@painel/ui';
import { VegaMascara } from '@painel/vega';

export default function PainelNotFound() {
  return (
    <div
      className="s-palco-canvas"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--pad-md)',
        minHeight: '60vh',
        width: '100%',
        padding: 'var(--pad-lg)',
        textAlign: 'center',
      }}
    >
      <div className="s-palco-canvas__fundo">
        <LatticeCanvas />
      </div>
      <span className="s-page-eyebrow">[404 / Rota]</span>
      <VegaMascara tamanho={96} decorativo />
      <h1 className="s-page-title" style={{ fontSize: 'var(--step-3)' }}>
        Esta tela não existe
      </h1>
      <p className="s-page-lead" style={{ margin: 0 }}>
        A página pedida não existe ou ainda não foi liberada no painel.
      </p>
      <Link href="/" className="s-btn s-btn--primary s-btn--md">
        Voltar ao Comando
      </Link>
    </div>
  );
}
