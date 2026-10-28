'use client';

import React from 'react';
import { Skeleton, Card } from '@painel/ui';

export default function PainelLoading() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)', width: '100%' }}>
      {/* Esqueleto do PageHeader */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--pad-md)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Skeleton width="260px" height="34px" />
          <Skeleton width="420px" height="18px" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--pad-sm)' }}>
          <Skeleton width="140px" height="28px" borderRadius="var(--radius-xl)" />
        </div>
      </div>

      {/* Esqueleto dos 4 Cartões KPI */}
      <div className="s-kpi-grid">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} style={{ padding: 'var(--pad-lg)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Skeleton width="110px" height="16px" />
              <Skeleton width="60px" height="18px" borderRadius="var(--radius-xl)" />
            </div>
            <Skeleton width="140px" height="36px" />
            <Skeleton width="180px" height="14px" />
          </Card>
        ))}
      </div>

      {/* Esqueleto da Grade Principal de 2 Colunas */}
      <div className="s-comando-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--pad-xl)' }}>
          <Card style={{ padding: 'var(--pad-lg)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Skeleton width="180px" height="22px" />
              <Skeleton width="100px" height="16px" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--pad-sm)' }}>
              {[1, 2, 3, 4].map((j) => (
                <Skeleton key={j} width="100%" height="80px" borderRadius="var(--radius-md)" />
              ))}
            </div>
          </Card>

          <Card style={{ padding: 'var(--pad-lg)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Skeleton width="200px" height="22px" />
            <Skeleton width="100%" height="160px" borderRadius="var(--radius-md)" />
          </Card>
        </div>

        <div>
          <Card style={{ padding: 'var(--pad-lg)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Skeleton width="160px" height="22px" />
            <Skeleton width="100%" height="320px" borderRadius="var(--radius-md)" />
          </Card>
        </div>
      </div>
    </div>
  );
}
