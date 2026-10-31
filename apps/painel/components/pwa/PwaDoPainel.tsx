'use client';

// PWA do painel (pedido do Gabriel, 2026-10-28, no modelo do Admin da IOCUS): registra o service worker em produção,
// guarda o evento de instalação do Chrome e, no celular e no tablet, mostra o cartão "Instale o Painel A2A".
// Montado no layout raiz para não perder o `beforeinstallprompt`, que o Chrome dispara uma vez por carregamento.

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Button, Dialog } from '@painel/ui';
import { Download, MoreVertical, ShieldCheck, Share, SquarePlus, X } from 'lucide-react';
import { type VersaoDoApk, buscarVersaoDoApk, ehAndroid, formatarTamanho } from '../../lib/app/android';
import {
  type CaminhoDeInstalacao,
  type EventoDeInstalacao,
  assinar,
  caminhoDeInstalacao,
  ehCelularOuTablet,
  ehWindows,
  ehIos,
  eventoGuardado,
  guardarEvento,
  marcarInstalado,
  rodandoComoApp,
} from '../../lib/pwa/instalacao';
import { DISTRIBUICAO } from '../../lib/app/distribuicao';
import styles from './pwa.module.css';

const DISPENSADO = 'sintetica:pwa:dispensado';

function lerDispensado(): boolean {
  try {
    return sessionStorage.getItem(DISPENSADO) === '1';
  } catch {
    return false;
  }
}

export function PwaDoPainel() {
  // Service worker: só em produção; em desenvolvimento, desregistra para não atrapalhar o recarregamento.
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV === 'production') {
      void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
    } else {
      void navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => void r.unregister()));
    }
  }, []);

  // Evento de instalação e "app instalado", sem preventDefault (a oferta nativa do Chrome continua).
  useEffect(() => {
    const aoPedir = (e: Event) => guardarEvento(e as EventoDeInstalacao);
    const aoInstalar = () => marcarInstalado();
    window.addEventListener('beforeinstallprompt', aoPedir);
    window.addEventListener('appinstalled', aoInstalar);
    return () => {
      window.removeEventListener('beforeinstallprompt', aoPedir);
      window.removeEventListener('appinstalled', aoInstalar);
    };
  }, []);

  const rota = usePathname();
  const evento = useSyncExternalStore(assinar, eventoGuardado, () => null);
  const [montado, setMontado] = useState(false);
  const [movel, setMovel] = useState(false);
  const [ios, setIos] = useState(false);
  const [windows, setWindows] = useState(false);
  const [instalado, setInstalado] = useState(false);
  const [dispensado, setDispensado] = useState(true);
  const [ajuda, setAjuda] = useState<CaminhoDeInstalacao | null>(null);
  const [apk, setApk] = useState<VersaoDoApk | null>(null);
  const [versaoWindows, setVersaoWindows] = useState<{ versao: string; tamanho: number } | null>(null);

  // Android no navegador: o APK publicado é o caminho principal (o PWA fica como reserva no passo a passo).
  useEffect(() => {
    if (!ehAndroid(navigator.userAgent)) return;
    void buscarVersaoDoApk().then(setApk);
  }, []);

  // Windows no navegador: versão e tamanho vêm do /app-config.json (o servidor lê o latest.yml com cache).
  useEffect(() => {
    if (!ehWindows(navigator.userAgent)) return;
    void fetch('/app-config.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const w = d?.apps?.windows;
        if (w && typeof w.versao === 'string') setVersaoWindows({ versao: w.versao, tamanho: Number(w.tamanho ?? 0) });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const ler = () => {
      setMovel(
        ehCelularOuTablet({
          userAgent: navigator.userAgent,
          toques: navigator.maxTouchPoints ?? 0,
          ponteiroGrosso: window.matchMedia?.('(pointer: coarse)').matches ?? false,
          largura: window.innerWidth,
        }),
      );
      setIos(ehIos(navigator.userAgent, navigator.maxTouchPoints ?? 0));
      setWindows(ehWindows(navigator.userAgent));
      setInstalado(rodandoComoApp());
    };
    ler();
    setDispensado(lerDispensado());
    // Espera a abertura do Vega passar antes de oferecer a instalação.
    const t = setTimeout(() => setMontado(true), 2600);
    window.addEventListener('resize', ler);
    const fim = assinar(ler);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', ler);
      fim();
    };
  }, []);

  const noWindows = windows && !movel;
  const caminho = caminhoDeInstalacao({ instalado, temEvento: !!evento, ios, apk: !!apk, windows: noWindows });
  // No Chat o cartão cobriria o campo de digitação: lá ele não aparece.
  const noChat = rota === '/chat' || !!rota?.startsWith('/chat/');
  if (!montado || !(movel || noWindows) || dispensado || noChat || caminho === 'installed') return null;

  function instalar() {
    if (caminho === 'windows') {
      // Link direto ao instalador mais novo (GitHub Releases); o navegador baixa sem abrir página.
      window.location.assign(DISTRIBUICAO.windows.instalador);
      return;
    }
    const e = eventoGuardado();
    if (caminho === 'apk') {
      setAjuda('apk');
      return;
    }
    if (caminho === 'prompt' && e) {
      // Sem await antes do prompt: o Chrome só abre a instalação dentro do gesto.
      void e.prompt();
      void e.userChoice.then((r) => {
        if (r.outcome === 'accepted') marcarInstalado();
        else guardarEvento(null); // o evento se gasta; o próximo toque abre o passo a passo
      });
      return;
    }
    setAjuda(caminho);
  }

  function dispensar() {
    try {
      sessionStorage.setItem(DISPENSADO, '1');
    } catch {
      // armazenamento bloqueado: some só nesta tela
    }
    setDispensado(true);
  }

  return (
    <>
      <aside className={`${styles.cartao} ${noWindows ? styles.noComputador : ''}`} aria-label={noWindows ? 'Baixar o Painel A2A para Windows' : 'Instalar o Painel A2A como aplicativo'}>
        {caminho === 'apk' ? (
          <picture className={`${styles.icone} ${styles.iconeAndroid}`}>
            <source
              type="image/webp"
              srcSet="/painel/app/icone-android-128.webp 1x, /painel/app/icone-android-256.webp 2x"
            />
            <img
              src="/painel/app/icone-android-128.png"
              srcSet="/painel/app/icone-android-128.png 1x, /painel/app/icone-android-256.png 2x"
              alt=""
              width={48}
              height={48}
              decoding="async"
              className={`${styles.icone} ${styles.iconeAndroid}`}
            />
          </picture>
        ) : (
          <img src="/painel/brand/icon-192.png" alt="" width={48} height={48} className={styles.icone} />
        )}
        <div className={styles.texto}>
          <p className={styles.rotulo}>{noWindows ? 'Programa para Windows' : 'App da Sintetica'}</p>
          <p className={styles.titulo}>Instale o Painel A2A</p>
          <p className={styles.descricao}>
            {noWindows
              ? 'Janela própria, bandeja, notificações e voz, com atualização automática. O Windows pode pedir confirmação na primeira vez.' + (versaoWindows ? ` · v${versaoWindows.versao}${versaoWindows.tamanho ? ` · ${formatarTamanho(versaoWindows.tamanho)}` : ''}` : '')
              : caminho === 'apk' && apk
              ? `Aplicativo Android com voz e avisos · v${apk.versao} · ${formatarTamanho(apk.tamanho)}`
              : 'Abre em tela cheia, direto do ícone, como aplicativo.'}
          </p>
        </div>
        <Button size="md" className={styles.botao} icon={<Download size={15} />} onClick={instalar}>
          {caminho === 'windows' ? 'Baixar para Windows' : caminho === 'apk' ? 'Baixar APK' : 'Instalar'}
        </Button>
        <button type="button" className={styles.fechar} onClick={dispensar} aria-label="Agora não">
          <X size={16} />
        </button>
      </aside>

      <Dialog
        open={ajuda !== null}
        onOpenChange={(aberto) => (aberto ? undefined : setAjuda(null))}
        title="Instalar o Painel A2A"
        description={
          ajuda === 'apk'
            ? 'Aplicativo Android da Sintetica, fora da loja.'
            : ajuda === 'ios'
              ? 'No iPhone e no iPad, a instalação é pelo Safari.'
              : 'Pelo menu do navegador.'
        }
      >
        <ol className={styles.passos}>
          {ajuda === 'apk' && apk ? (
            <>
              <li>
                <Download size={16} aria-hidden="true" />
                <span>Toque em <strong>Baixar APK</strong> abaixo e abra o arquivo quando o download terminar.</span>
              </li>
              <li>
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Na primeira vez o Android pede <strong>permitir a instalação de fontes desconhecidas</strong> para o navegador: libere e volte.</span>
              </li>
              <li>
                <SquarePlus size={16} aria-hidden="true" />
                <span>Toque em <strong>Instalar</strong>. Depois o app se atualiza sozinho (ou avisa pela notificação).</span>
              </li>
            </>
          ) : ajuda === 'ios' ? (
            <>
              <li>
                <Share size={16} aria-hidden="true" />
                <span>Toque em <strong>Compartilhar</strong> na barra do Safari.</span>
              </li>
              <li>
                <SquarePlus size={16} aria-hidden="true" />
                <span>Escolha <strong>Adicionar à Tela de Início</strong>.</span>
              </li>
              <li>
                <Download size={16} aria-hidden="true" />
                <span>Toque em <strong>Adicionar</strong>: o ícone do Painel A2A aparece na tela.</span>
              </li>
            </>
          ) : (
            <>
              <li>
                <MoreVertical size={16} aria-hidden="true" />
                <span>Toque no menu <strong>⋮</strong> do Chrome.</span>
              </li>
              <li>
                <SquarePlus size={16} aria-hidden="true" />
                <span>Escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</span>
              </li>
              <li>
                <Download size={16} aria-hidden="true" />
                <span>Confirme: o painel passa a abrir pelo ícone, em tela cheia.</span>
              </li>
            </>
          )}
        </ol>
        <div className={styles.acoesDoDialogo}>
          {ajuda === 'apk' && apk ? (
            <>
              <Button size="sm" variant="secondary" onClick={() => setAjuda('manual')}>
                Instalar pelo navegador (PWA)
              </Button>
              <Button size="sm" icon={<Download size={15} />} onClick={() => window.location.assign(apk.url)}>
                Baixar APK
              </Button>
            </>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setAjuda(null)}>
              Entendi
            </Button>
          )}
        </div>
      </Dialog>
    </>
  );
}
