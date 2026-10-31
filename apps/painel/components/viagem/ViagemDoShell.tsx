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
import { Dobra, pintarCorpo } from '../../lib/viagem/dobra';
import { ambienteDaRota, ambienteDe, type AmbienteId } from '../../lib/viagem/ambientes';
import { definirEstado, destinoDeclarado, limparDestino, registrarViagem, viagemAtiva, viajar, type PedidoDeViagem } from '../../lib/viagem/barramento';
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

/** Versão do túnel pela largura real em pixels (1024 ou 1536); a de 2048 pesa 2,5 MB. */
const tunelParaLargura = () => {
  const px = window.innerWidth * Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 2);
  return px > 1100 ? '/painel/viagem/tunel-1536.webp' : '/painel/viagem/tunel-1024.webp';
};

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
  const canvasCorpo = useRef<HTMLCanvasElement>(null);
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
  /** O ponto de maior velocidade: navega ou, num ambiente de dentro da mesma rota, corta para o destino numa View Transition. */
  const passar = useCallback(
    async (p: Pick<PedidoDeViagem, 'trocar'> & { rota: string }) => {
      if (!p.trocar) return navegar(p.rota);
      const cortar = await p.trocar();
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { updateCallbackDone: Promise<void>; finished: Promise<void> } };
      if (typeof doc.startViewTransition !== 'function' || reduzirMovimento()) return cortar();
      const raiz = document.documentElement;
      raiz.dataset.vt = '1';
      const t = doc.startViewTransition(cortar);
      await t.updateCallbackDone.catch(() => undefined);
      void t.finished.catch(() => undefined).then(() => delete raiz.dataset.vt);
    },
    [navegar],
  );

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
        await passar(p);
        tocarSom('viagemChega');
        tocarSom(para.som);
        definirEstado({ fase: 'chegada', de: de?.id ?? null, para: para.id, foco: p.foco ?? null });
        elVeu?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' });
        await dormir(320);
        definirEstado({ fase: 'parada', de: null, para: null, foco: null });
        setAviso('');
        return;
      }

      arte.current ??= { tunel: await carregar(tunelParaLargura()), moldura: await carregar('/painel/viagem/moldura.webp') };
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
      limparDestino();
      const elCorpo = p.corpo ? canvasCorpo.current : null;
      const imgCorpo = p.corpo?.imagem ? await carregar(p.corpo.imagem) : null;
      if (elCorpo) {
        elCorpo.width = Math.round(window.innerWidth * dpr);
        elCorpo.height = Math.round(window.innerHeight * dpr);
      }
      const mix = (a: number, b: number, k: number) => a + (b - a) * k;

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
              navegado = passar(p).then(() => {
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
          if (p.corpo && elCorpo) {
            const o = p.corpo;
            const mx = window.innerWidth / 2;
            const my = window.innerHeight / 2;
            let x = o.x;
            let y = o.y;
            let r = o.r;
            let alfa = 1;
            let rastro: { x: number; y: number } | undefined;
            if (fase === 'partida') {
              const q = Math.min(1, dt / T_PARTIDA);
              const k = suave(Math.max(0, (q - 0.2) / 0.8));
              x = mix(o.x, mx, k);
              y = mix(o.y, my, k);
              r = o.r * (1 + 0.35 * Math.sin(q * Math.PI)) * (1 - 0.4 * k);
              rastro = { x: mix(o.x, x, 0.4), y: mix(o.y, y, 0.4) };
            } else if (fase === 'cruzeiro') {
              x = mx;
              y = my;
              r = o.r * 0.6 * (1 + 0.08 * Math.sin(dt / 90));
            } else {
              const dst = destinoDeclarado() ?? { x: mx, y: my, r: o.r * 1.2 };
              const q = Math.min(1, dt / T_CHEGADA);
              const k = suave(Math.min(1, q / 0.8));
              x = mix(mx, dst.x, k);
              y = mix(my, dst.y, k);
              r = mix(o.r * 0.6, dst.r, k);
              alfa = q > 0.75 ? 1 - (q - 0.75) / 0.25 : 1;
              rastro = { x: mix(mx, x, 0.5), y: mix(my, y, 0.5) };
            }
            pintarCorpo(elCorpo, { x, y, r, cor: o.cor ?? de?.cor ?? para.cor, alfa, imagem: imgCorpo, rastro });
          }
          requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      });
      await navegado;
      if (elCorpo) elCorpo.getContext('2d')?.clearRect(0, 0, elCorpo.width, elCorpo.height);
      elVeu.style.display = 'none';
      elVeu.style.opacity = '0';
      dobra.current = null;
      definirEstado({ fase: 'parada', de: null, para: null, foco: null });
      setAviso('');
      setPartida(null);
      setDestino(null);
    },
    [passar],
  );

  useEffect(() => registrarViagem(navegar, encenar), [navegar, encenar]);

  // Pré-carrega o túnel quando um portal começa a se aproximar (progresso > 0,3).
  useEffect(() => {
    const ao = (e: Event) => {
      const d = (e as CustomEvent<{ progresso?: number }>).detail;
      if (!d || (d.progresso ?? 0) <= 0.3 || arte.current?.tunel) return;
      void carregar(tunelParaLargura()); // fica no cache HTTP; a viagem reaproveita
    };
    window.addEventListener('universo:aproximando', ao);
    return () => window.removeEventListener('universo:aproximando', ao);
  }, []);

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
      const dono = a.closest<HTMLElement>('[data-viagem-corpo]');
      const ambienteAlvo = ambienteDaRota(alvo.pathname);
      const ambienteAtual = ambienteDaRota(window.location.pathname);
      if (ambienteAlvo && (dono || (ambienteAtual && ambienteAtual.id !== ambienteAlvo.id))) {
        // o item clicado (linha de tabela, cartão, agente…) é o mesmo corpo da tela seguinte: sai dali, cruza a dobra e pousa lá
        const b = dono?.getBoundingClientRect();
        const cor = dono?.getAttribute('data-viagem-cor')?.split(',').map(Number);
        void viajar({
          para: ambienteAlvo.id,
          foco: new URLSearchParams(alvo.search).get('foco'),
          rota: alvo.pathname + alvo.search,
          corpo: dono && b
            ? {
                x: b.left + b.width / 2,
                y: b.top + b.height / 2,
                r: Math.max(10, Math.min(b.width, b.height) / 2),
                cor: cor && cor.length === 3 && cor.every((n) => Number.isFinite(n)) ? (cor as [number, number, number]) : undefined,
                imagem: dono.getAttribute('data-viagem-imagem') ?? undefined,
              }
            : undefined,
        });
        return;
      }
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
        <canvas ref={canvasCorpo} className="viagem-corpo" />
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {aviso}
      </p>
      <HudDeAmbientes pathname={pathname} />
    </>
  );
}
