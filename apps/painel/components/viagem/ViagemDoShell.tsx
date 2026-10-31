'use client';

// A camada de transição do painel. Faz três coisas:
//  1. Páginas: todo clique num link interno vira navegação do app com View Transition (a barra lateral e o topo ficam
//     parados, o conteúdo dobra; o rótulo do menu viaja até o título da tela), prefetch ao pairar e barra de carga de jogo.
//     Sem a API, ou com movimento reduzido, entra a versão calma (esmaecer curto), sem perder a navegação.
//  2. Ambientes: `viajar({de, para, foco})` toca a dobra (canvas) e navega no ponto de maior velocidade.
//  3. Sons e HUD: o som de cada fase sai de lib/sons.ts; o HUD é o HudDeAmbientes.

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { tocarSom } from '../../lib/sons';
import { Dobra } from '../../lib/viagem/dobra';
import { ambienteDe, type AmbienteId } from '../../lib/viagem/ambientes';
import { definirEstado, registrarViagem, viagemAtiva, type PedidoDeViagem } from '../../lib/viagem/barramento';
import { HudDeAmbientes } from './HudDeAmbientes';
import './viagem.css';

const EXTERNO = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const SEM_PAGINA = /^\/(api|_next)\b/;
const dormir = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const quadro = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
const suave = (x: number) => x * x * (3 - 2 * x);

const reduzirMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function carregar(src: string): Promise<HTMLImageElement | null> {
  return new Promise((ok) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });
}

/** Espera o endereço do navegador chegar no destino (a rota do Next confirma o histórico quando a tela troca). */
async function aguardar(rota: string, limite = 5000): Promise<void> {
  const alvo = new URL(rota, window.location.href);
  const inicio = performance.now();
  while (performance.now() - inicio < limite) {
    const atual = window.location;
    if (atual.pathname === alvo.pathname && (!alvo.search || atual.search === alvo.search)) break;
    await dormir(40);
  }
  await quadro();
}

export function ViagemDoShell() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const canvas = useRef<HTMLCanvasElement>(null);
  const veu = useRef<HTMLDivElement>(null);
  const dobra = useRef<Dobra | null>(null);
  const arte = useRef<{ tunel: HTMLImageElement | null; moldura: HTMLImageElement | null } | null>(null);
  const [carga, setCarga] = useState<'parada' | 'indo' | 'fim'>('parada');
  const [aviso, setAviso] = useState('');
  const [partida, setPartida] = useState<AmbienteId | null>(null);
  const [destino, setDestino] = useState<AmbienteId | null>(null);
  const pagina = useRef(false);

  const navegar = useCallback(
    async (rota: string) => {
      router.push(rota);
      await aguardar(rota);
    },
    [router],
  );

  // ------------------------------------------------------------------ viagem entre ambientes (dobra)
  const encenar = useCallback(
    async (p: Omit<PedidoDeViagem, 'de'> & { rota: string; de: AmbienteId | null }) => {
      const para = ambienteDe(p.para);
      const de = p.de ? ambienteDe(p.de) : null;
      const reduzir = reduzirMovimento();
      const elVeu = veu.current;
      const el = canvas.current;
      setPartida(de?.id ?? null);
      setDestino(para.id);
      setAviso(`Viajando para ${para.nome}`);
      definirEstado({ fase: 'partida', de: de?.id ?? null, para: para.id, foco: p.foco ?? null });
      tocarSom('viagemParte');

      if (!elVeu || !el || reduzir) {
        // versão calma: cortina que esmaece, sem túnel nem estrelas
        elVeu?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'forwards' });
        await dormir(220);
        definirEstado({ fase: 'cruzeiro', de: de?.id ?? null, para: para.id, foco: p.foco ?? null });
        await navegar(p.rota);
        tocarSom('viagemChega');
        tocarSom(para.som);
        definirEstado({ fase: 'chegada', de: de?.id ?? null, para: para.id, foco: p.foco ?? null });
        elVeu?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' });
        await dormir(320);
        definirEstado({ fase: 'parada', de: null, para: null, foco: null });
        setAviso('');
        return;
      }

      arte.current ??= { tunel: await carregar('/painel/viagem/tunel.webp'), moldura: await carregar('/painel/viagem/moldura.webp') };
      const pequena = window.innerWidth < 700;
      const d = new Dobra(el, {
        de: de?.cor ?? [120, 140, 255],
        para: para.cor,
        estrelas: pequena ? 220 : 380,
        tunel: arte.current.tunel,
        moldura: arte.current.moldura,
      });
      dobra.current = d;
      const dpr = Math.min(window.devicePixelRatio || 1, pequena ? 1.5 : 2);
      d.ajustar(window.innerWidth, window.innerHeight, dpr);
      elVeu.style.display = 'block';

      const T_PARTIDA = 760;
      const T_CHEGADA = 780;
      let pronto = false;
      let navegado: Promise<void> | null = null;
      let fase: 'partida' | 'cruzeiro' | 'chegada' = 'partida';
      let t0 = performance.now();
      let tFase = t0;
      let tClarao = -1;

      await new Promise<void>((fim) => {
        const passo = (agora: number) => {
          const dt = agora - tFase;
          let v = 0;
          let opac = 1;
          let progresso = 0;
          let clarao = 0;
          if (fase === 'partida') {
            v = suave(Math.min(1, dt / T_PARTIDA));
            opac = Math.min(1, (agora - t0) / 260);
            progresso = 0.25 * v;
            if (dt >= T_PARTIDA) {
              fase = 'cruzeiro';
              tFase = agora;
              tClarao = agora;
              tocarSom('viagemCruza');
              definirEstado({ fase: 'cruzeiro', de: de?.id ?? null, para: para.id, foco: p.foco ?? null });
              navegado = navegar(p.rota).then(() => {
                pronto = true;
              });
            }
          } else if (fase === 'cruzeiro') {
            v = 1;
            progresso = 0.25 + 0.5 * Math.min(1, dt / 900);
            if (pronto && dt >= 520) {
              fase = 'chegada';
              tFase = agora;
              tClarao = agora;
              tocarSom('viagemChega');
              window.setTimeout(() => tocarSom(para.som), 480);
              definirEstado({ fase: 'chegada', de: de?.id ?? null, para: para.id, foco: p.foco ?? null });
            }
          } else {
            const k = Math.min(1, dt / T_CHEGADA);
            v = 1 - suave(k);
            progresso = 0.75 + 0.25 * k;
            opac = 1 - suave(Math.max(0, (k - 0.35) / 0.65));
            if (k >= 1) {
              fim();
              return;
            }
          }
          if (tClarao >= 0) clarao = Math.max(0, 1 - (agora - tClarao) / 520);
          elVeu.style.opacity = String(opac);
          d.desenhar(agora, v, progresso, clarao);
          requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      });
      await navegado;
      elVeu.style.display = 'none';
      elVeu.style.opacity = '0';
      dobra.current = null;
      definirEstado({ fase: 'parada', de: null, para: null, foco: null });
      setAviso('');
      setPartida(null);
      setDestino(null);
    },
    [navegar],
  );

  useEffect(() => registrarViagem(navegar, encenar), [navegar, encenar]);

  // ------------------------------------------------------------------ páginas: View Transition e barra de carga
  const irPelaPagina = useCallback(
    async (url: string, ancora: Element | null) => {
      if (pagina.current) return;
      pagina.current = true;
      setCarga('indo');
      const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => { finished: Promise<void> } };
      const comVT = typeof doc.startViewTransition === 'function' && !reduzirMovimento();
      const raiz = document.documentElement;
      try {
        if (!comVT) {
          router.push(url);
          await aguardar(url, 6000);
          const main = document.getElementById('conteudo-principal');
          const calmo = reduzirMovimento();
          main?.animate(
            calmo
              ? [{ opacity: 0.55 }, { opacity: 1 }]
              : [
                  { opacity: 0, transform: 'translateY(10px) scale(.992)', filter: 'blur(4px)' },
                  { opacity: 1, transform: 'none', filter: 'none' },
                ],
            { duration: calmo ? 160 : 340, easing: 'cubic-bezier(.2,.8,.2,1)' },
          );
          return;
        }
        // elemento compartilhado: o rótulo do menu que viaja até o título da tela
        const origem = ancora?.querySelector<HTMLElement>('[data-viagem-compartilha]') ?? ancora?.closest<HTMLElement>('[data-viagem-compartilha]') ?? null;
        const nome = origem?.getAttribute('data-viagem-compartilha') ?? null;
        if (origem && nome) origem.style.setProperty('view-transition-name', nome);
        raiz.dataset.vt = '1';
        const t = doc.startViewTransition!(async () => {
          router.push(url);
          await aguardar(url, 1100);
          if (origem) origem.style.removeProperty('view-transition-name');
          if (nome) document.querySelector<HTMLElement>(`[data-viagem-destino="${nome}"]`)?.style.setProperty('view-transition-name', nome);
        });
        await t.finished.catch(() => undefined);
        document.querySelectorAll<HTMLElement>('[data-viagem-destino]').forEach((e) => e.style.removeProperty('view-transition-name'));
        origem?.style.removeProperty('view-transition-name');
        delete raiz.dataset.vt;
        await aguardar(url, 6000);
      } finally {
        pagina.current = false;
        setCarga('fim');
        window.setTimeout(() => setCarga('parada'), 420);
      }
    },
    [router],
  );

  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (viagemAtiva()) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-sem-viagem')) return;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || EXTERNO.test(href)) return;
      const alvo = new URL(href, window.location.href);
      if (alvo.origin !== window.location.origin || SEM_PAGINA.test(alvo.pathname)) return;
      if (alvo.pathname === window.location.pathname) return; // só filtro ou busca: a tela cuida
      e.preventDefault();
      void irPelaPagina(alvo.pathname + alvo.search, a);
    };
    const aoPairar = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      const href = a?.getAttribute('href');
      if (!a || !href || href.startsWith('#') || EXTERNO.test(href) || a.hasAttribute('data-sem-viagem')) return;
      try {
        router.prefetch(href);
      } catch {}
    };
    document.addEventListener('click', aoClicar, true);
    document.addEventListener('pointerover', aoPairar, { passive: true });
    document.addEventListener('focusin', aoPairar);
    return () => {
      document.removeEventListener('click', aoClicar, true);
      document.removeEventListener('pointerover', aoPairar);
      document.removeEventListener('focusin', aoPairar);
    };
  }, [irPelaPagina, router]);

  return (
    <>
      <div className="viagem-barra" data-estado={carga} aria-hidden="true">
        <i />
      </div>
      <div ref={veu} className="viagem-veu" aria-hidden="true" data-de={partida ?? ''} data-para={destino ?? ''}>
        <canvas ref={canvas} />
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {aviso}
      </p>
      <HudDeAmbientes pathname={pathname} />
    </>
  );
}
