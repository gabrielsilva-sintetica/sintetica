'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AppShell, ToastProvider, inicioDoPerfil, itemDaRota } from '@painel/ui';
import { VegaMarca, VegaProvider, useVega } from '@painel/vega';
import './ambiente.css';
import { AlertaDeChaves } from './AlertaDeChaves';
import { FaixaDeNotificacoes } from '../../features/notificacoes/FaixaDeNotificacoes';
import { AvisoDeAtualizacao } from '../../components/avisos/AvisoDeAtualizacao';
import { DemoBanner } from './DemoBanner';
import { useLiveStream } from '../../lib/use-live-stream';
import { useEmDemonstracao } from '../../lib/use-demo';
import { VegaNoCabecalho, VegaNoPainel } from './VegaNoPainel';
import { VegaFlutuante } from '../../components/vega/VegaFlutuante';
import { EdwinFlutuante } from '../../features/edwin/EdwinFlutuante';
import { ControleDaTrilha, TrilhaDaPlataforma } from '../../components/sons/Trilha';
import { ViagemDoShell } from '../../components/viagem/ViagemDoShell';
import { avisarVisita, useUsuario } from '../../lib/usuario';
import { TourNaTela } from '../../features/guia/TourNaTela';

/** A marca viva no estado do momento: ao lado do nome SINTETICA fica o monograma da empresa; o ícone do Vega é o rosto dele. */
function MarcaViva({ tamanho, sintetica = false }: { tamanho: number; sintetica?: boolean }) {
  return <VegaMarca modo="monograma" estado={useVega().estado} tamanho={tamanho} decorativo brilho={false} sintetica={sintetica} />;
}

export default function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string>('carregando…');
  const demonstracao = useEmDemonstracao();
  // Quem está usando: o menu mostra o que o perfil vê (Auditoria só ao Gabriel; o Bruno abre no CRM).
  const usuario = useUsuario();
  const perfil = usuario ? { admin: usuario.admin, foco: usuario.foco, creditos: usuario.creditos } : null;
  const inicio = inicioDoPerfil(perfil);

  useEffect(() => {
    if (pathname === '/' && inicio !== '/') router.replace(inicio);
  }, [pathname, inicio, router]);

  // Cada tela aberta vai para "usuários ativos" e para a auditoria.
  useEffect(() => {
    if (!pathname || demonstracao) return;
    avisarVisita(pathname, itemDaRota(pathname)?.label ?? pathname);
  }, [pathname, demonstracao]);

  // O indicador do fluxo ao vivo mostra o estado real da conexão (a conexão é compartilhada com as telas).
  const { status } = useLiveStream({ enabled: !demonstracao, maxEvents: 1 });
  const sseStatus =
    status === 'connected' ? 'connected' : status === 'idle' ? 'idle' : status === 'error' ? 'disconnected' : 'reconnecting';

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setUserEmail((atual) => (atual === 'carregando…' ? (data?.user?.email ?? 'sessão não identificada') : atual));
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
        <TrilhaDaPlataforma />
        <ViagemDoShell />
        <AppShell
          userEmail={usuario?.username || userEmail}
          userAvatar={usuario?.avatar ?? undefined}
          userTitulo={usuario?.titulo ?? undefined}
          perfil={perfil}
          currentPath={pathname || '/'}
          onLogout={handleLogout}
          sseStatus={sseStatus}
          cabecalhoExtra={
            <>
              <ControleDaTrilha />
              {foraDoVega ? <VegaNoCabecalho /> : null}
            </>
          }
          marca={<MarcaViva tamanho={30} sintetica />}
          iconeDoVega={<MarcaViva tamanho={26} />}
        >
          <DemoBanner />
          {demonstracao ? null : <AvisoDeAtualizacao />}
          <FaixaDeNotificacoes oculto={demonstracao || pathname === '/notificacoes'} />
          <AlertaDeChaves oculto={pathname === '/comando'} />
          {children}
        </AppShell>
        <EdwinFlutuante rota={pathname || '/'} />
        <TourNaTela />
        {pathname === '/chat' || pathname?.startsWith('/chat/') ? null : <VegaFlutuante rota={pathname || '/'} />}
      </VegaProvider>
    </ToastProvider>
  );
}
