'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AppShell, ToastProvider } from '@painel/ui';
import { VegaProvider } from '@painel/vega';
import { AlertaDeChaves } from './AlertaDeChaves';
import { DemoBanner } from './DemoBanner';
import { useLiveStream } from '../../lib/use-live-stream';
import { useEmDemonstracao } from '../../lib/use-demo';
import { VegaNoCabecalho, VegaNoPainel } from './VegaNoPainel';

export default function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string>('carregando…');
  const demonstracao = useEmDemonstracao();

  // O indicador do fluxo ao vivo mostra o estado real da conexão (a conexão é compartilhada com as telas).
  const { status } = useLiveStream({ enabled: !demonstracao, maxEvents: 1 });
  const sseStatus =
    status === 'connected' ? 'connected' : status === 'idle' ? 'idle' : status === 'error' ? 'disconnected' : 'reconnecting';

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setUserEmail(data?.user?.email ?? 'sessão não identificada');
      })
      .catch(() => setUserEmail('sessão não identificada'));
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  // O Vega acompanha todas as telas; na /vega a página tem o próprio (com abertura, simulador e preferências).
  const foraDoVega = !(pathname === '/vega' || pathname?.startsWith('/vega/'));

  return (
    <ToastProvider>
      <VegaProvider>
        <VegaNoPainel ativo={foraDoVega} aoVivo={!demonstracao} rota={pathname || '/'} />
        <AppShell
          userEmail={userEmail}
          currentPath={pathname || '/'}
          onLogout={handleLogout}
          sseStatus={sseStatus}
          cabecalhoExtra={foraDoVega ? <VegaNoCabecalho /> : undefined}
        >
          <DemoBanner />
          <AlertaDeChaves oculto={pathname === '/'} />
          {children}
        </AppShell>
      </VegaProvider>
    </ToastProvider>
  );
}
